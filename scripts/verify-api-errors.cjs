const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../src/shared/api/errors.ts'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2023 },
}).outputText;
const loaded = { exports: {} };
new Function('require', 'module', 'exports', compiled)(require, loaded, loaded.exports);
const { normalizeError } = loaded.exports;

test('connection failures explain recovery without claiming the user is offline', async () => {
  const error = await normalizeError({ isAxiosError: true, code: 'ERR_NETWORK' });
  assert.equal(error.status, 0);
  assert.match(error.message, /Không thể kết nối đến cửa hàng/);
  assert.match(error.message, /thử lại/);
});

test('proxy failures hide technical response bodies and preserve status', async () => {
  for (const status of [502, 503]) {
    for (const data of ['', '<html>Bad Gateway</html>', { message: 'connect ECONNREFUSED' }]) {
      const error = await normalizeError({ isAxiosError: true, response: { status, data } });
      assert.equal(error.status, status);
      assert.equal(error.message, 'Cửa hàng đang tạm thời gián đoạn. Vui lòng thử lại sau ít phút.');
    }
  }
});

test('network and gateway timeouts explain slow responses', async () => {
  for (const details of [
    { code: 'ECONNABORTED' }, { code: 'ETIMEDOUT' },
    { response: { status: 408 } }, { response: { status: 504 } },
  ]) {
    const error = await normalizeError({ isAxiosError: true, ...details });
    assert.match(error.message, /Máy chủ phản hồi quá lâu/);
  }
});

test('business messages and validation details remain available', async () => {
  const validationErrors = { quantity: 'Số lượng vượt quá tồn kho.' };
  const error = await normalizeError({ isAxiosError: true, response: {
    status: 400, data: { message: 'Sản phẩm đã hết hàng.', validationErrors },
  } });
  assert.equal(error.message, 'Sản phẩm đã hết hàng.');
  assert.deepEqual(error.fieldErrors, validationErrors);
  const unknown = await normalizeError({ isAxiosError: true, response: { status: 418 } });
  assert.equal(unknown.message, 'Không thể thực hiện yêu cầu. Vui lòng thử lại sau.');
});
