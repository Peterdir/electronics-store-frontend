/* Customer coupon API, account isolation, eligibility and checkout selection. */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.resolve(__dirname, '..', 'src');
function loader(mocks = {}) {
  const cache = new Map();
  function load(name, parent = path.join(root, 'index.ts')) {
    const resolved = name.startsWith('@/') ? path.join(root, name.slice(2)) : name.startsWith('.') ? path.resolve(path.dirname(parent), name) : null;
    const alias = resolved ? '@/' + path.relative(root, resolved).split(path.sep).join('/') : name;
    if (Object.hasOwn(mocks, alias)) return mocks[alias];
    if (!resolved) return require(name);
    const filename = [resolved + '.ts', resolved + '.tsx', resolved].find(fs.existsSync);
    if (cache.has(filename)) return cache.get(filename).exports;
    const module = { exports: {} }; cache.set(filename, module);
    const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2023, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
    new Function('require', 'module', 'exports', output)(name => load(name, filename), module, module.exports);
    return module.exports;
  }
  return load;
}
const coupon = { id: '1850000000000009001', code: 'SAVE10', discountType: 'PERCENTAGE', discountValue: 10,
  minOrderValue: 200000, startDate: '2020-01-01T00:00:00Z', endDate: '2099-01-01T00:00:00Z',
  available: true, remainingUses: 5, collectedAt: '2026-01-01T00:00:00Z' };

test('Eligibility respects minimum, availability and start/end dates including boundaries', () => {
  const { canUseCoupon } = loader()('@/features/coupons/types');
  assert.equal(canUseCoupon(coupon, 200000), true);
  assert.equal(canUseCoupon(coupon, 199999), false);
  assert.equal(canUseCoupon({ ...coupon, available: false }, 300000), false);
  assert.equal(canUseCoupon(coupon, 300000, Date.parse(coupon.startDate) - 1), false);
  assert.equal(canUseCoupon(coupon, 300000, Date.parse(coupon.endDate) + 1), false);
  assert.equal(canUseCoupon(coupon, 300000, Date.parse(coupon.endDate)), true);
});

test('API separates public offers from authenticated collection, preserves Long IDs and rejects invalid input', async () => {
  const calls = [];
  const api = loader({ '@/shared/api/client': { api: {
    get: async (...args) => { calls.push(['get', ...args]); return { data: [coupon] }; },
    post: async (...args) => { calls.push(['post', ...args]); return { data: coupon }; },
  } } })('@/features/coupons/api');
  await api.getAvailableCoupons();
  await api.getCollectedCoupons('token');
  assert.equal((await api.collectCoupon(coupon.id, 'token')).id, coupon.id);
  assert.deepEqual(calls.map(call => call.slice(0, 2)), [
    ['get', '/api/coupon-offers'], ['get', '/api/coupons/mine'], ['post', `/api/coupons/${coupon.id}/collect`],
  ]);
  assert.equal(calls[0][2].headers['X-Skip-Auth'], '1');
  assert.deepEqual(calls[1][2].meta, { authToken: 'token', noPublicRetry: true });
  assert.deepEqual(calls[2][3].meta, { authToken: 'token', noPublicRetry: true });
  await assert.rejects(api.collectCoupon('0', 'token'));
  await assert.rejects(api.collectCoupon('9223372036854775808', 'token'));
  assert.equal(calls.length, 3);
});

test('Personal cache keys isolate sessions; collection refuses changed sessions and ignores late responses', async () => {
  const state = { user: { id: '7' }, token: 'one' };
  const useSession = Object.assign(select => select(state), { getState: () => state });
  const invalidations = [];
  let requests = 0, release;
  const hooks = loader({
    '@/shared/auth/session.store': { useSession },
    '@/shared/auth/jwt': { isExpired: () => false },
    '@/features/coupons/api': {
      getCollectedCoupons: async () => [coupon],
      collectCoupon: async () => { requests++; return new Promise(resolve => { release = resolve; }); },
    },
    '@tanstack/react-query': { useQuery: options => options, useMutation: options => options,
      useQueryClient: () => ({ invalidateQueries: async options => invalidations.push(options) }) },
  })('@/features/coupons/queries');
  const first = hooks.useCollectedCoupons();
  state.user = { id: '8' }; state.token = 'two';
  assert.notDeepEqual(first.queryKey, hooks.useCollectedCoupons().queryKey);
  await assert.rejects(first.queryFn({}), /đăng nhập/);
  const action = hooks.useCollectCoupon();
  await assert.rejects(action.mutationFn({ id: coupon.id, userId: '7', token: 'one' }));
  assert.equal(requests, 0);
  const variables = { id: coupon.id, userId: '8', token: 'two' };
  const pending = action.mutationFn(variables);
  state.user = { id: '9' }; state.token = 'three'; release(coupon);
  await assert.rejects(pending, /thay đổi/);
  await action.onSuccess(coupon, variables);
  assert.deepEqual(invalidations, []);
});

test('Checkout offers saved codes and disables ineligible codes; guests see the offers link', () => {
  let user = { id: '7' };
  const load = loader({
    '@/shared/auth/session.store': { useSession: select => select({ user }) },
    '@/features/coupons/queries': { useCollectedCoupons: () => ({ isSuccess: true, data: [coupon, { ...coupon, id: '2', code: 'EXPIRED', available: false }] }) },
    'react-router': { Link: ({ to, children }) => React.createElement('a', { href: to }, children) },
  });
  const { CollectedCouponPicker } = load('@/features/coupons/components/CollectedCouponPicker');
  let html = renderToStaticMarkup(React.createElement(CollectedCouponPicker, { subtotal: 200000, value: 'SAVE10', onChange() {} }));
  assert.match(html, /value="SAVE10" selected=""/);
  assert.match(html, /value="EXPIRED" disabled=""/);
  html = renderToStaticMarkup(React.createElement(CollectedCouponPicker, { subtotal: 100000, value: '', onChange() {} }));
  assert.match(html, /value="SAVE10" disabled=""/);
  user = null;
  html = renderToStaticMarkup(React.createElement(CollectedCouponPicker, { subtotal: 200000, value: '', onChange() {} }));
  assert.match(html, /Khám phá mã giảm giá/);
  assert.doesNotMatch(html, /<select/);
});

test('Coupon notices are visible only to the account and token that created them', () => {
  let state = { user: { id: '7' }, token: 'one' };
  const notice = { userId: '7', token: 'one', message: 'Đã lưu mã vào tài khoản của bạn.' };
  const load = loader({
    react: { ...React, useState: initial => [typeof initial === 'function' ? Date.now() : notice, () => {}] },
    '@/shared/auth/session.store': { useSession: select => select(state) },
    '@/shared/auth/jwt': { isExpired: () => false },
    '@/features/coupons/queries': {
      useAvailableCoupons: () => ({ isSuccess: true, data: [] }),
      useCollectedCoupons: () => ({ isSuccess: true, data: [] }),
      useCollectCoupon: () => ({}),
    },
    'react-router': { Link: ({ to, children }) => React.createElement('a', { href: to }, children) },
  });
  const { CouponsPage } = load('@/features/coupons/pages/CouponsPage');
  const render = () => renderToStaticMarkup(React.createElement(CouponsPage));
  assert.match(render(), /Đã lưu mã vào tài khoản của bạn/);
  state = { user: { id: '8' }, token: 'one' };
  assert.doesNotMatch(render(), /Đã lưu mã vào tài khoản của bạn/);
  state = { user: { id: '7' }, token: 'two' };
  assert.doesNotMatch(render(), /Đã lưu mã vào tài khoản của bạn/);
  state = { user: null, token: null };
  assert.doesNotMatch(render(), /Đã lưu mã vào tài khoản của bạn/);
});

test('Coupon discount preview recalculates percentage/fixed discounts and enforces eligibility rules', () => {
  const { calculateCouponDiscount, previewCouponDiscount } = loader()('@/features/coupons/types');
  const fixedCoupon = {
    ...coupon,
    id: '1850000000000009002',
    code: 'GIAM50K',
    discountType: 'FIXED_AMOUNT',
    discountValue: 50000,
    minOrderValue: 100000,
  };
  const expiredCoupon = { ...coupon, id: '1850000000000009003', code: 'EXPIRED', available: false };
  const allCoupons = [coupon, fixedCoupon, expiredCoupon];

  assert.equal(calculateCouponDiscount(coupon, 500000), 50000);
  assert.equal(calculateCouponDiscount(fixedCoupon, 30000), 30000);
  assert.equal(calculateCouponDiscount(fixedCoupon, 0), 0);

  assert.equal(previewCouponDiscount('', 500000, allCoupons).status, 'none');

  const appliedPercent = previewCouponDiscount(' save10 ', 500000, allCoupons);
  assert.equal(appliedPercent.status, 'applied');
  assert.equal(appliedPercent.code, 'SAVE10');
  assert.equal(appliedPercent.discountAmount, 50000);

  const appliedFixed = previewCouponDiscount('GIAM50K', 250000, allCoupons);
  assert.equal(appliedFixed.status, 'applied');
  assert.equal(appliedFixed.discountAmount, 50000);

  const minNotMet = previewCouponDiscount('SAVE10', 150000, allCoupons);
  assert.equal(minNotMet.status, 'min-order-not-met');
  assert.equal(minNotMet.discountAmount, 0);

  const unavailable = previewCouponDiscount('EXPIRED', 500000, allCoupons);
  assert.equal(unavailable.status, 'unavailable');
  assert.equal(unavailable.discountAmount, 0);

  const unverified = previewCouponDiscount('SECRET99', 500000, allCoupons);
  assert.equal(unverified.status, 'unverified');
  assert.equal(unverified.discountAmount, 0);

  const loading = previewCouponDiscount('SECRET99', 500000, allCoupons, { isLoading: true });
  assert.equal(loading.status, 'loading');
  assert.equal(loading.discountAmount, 0);
});

test('OrderSummaryPanel subtracts coupon discount and updates estimated total immediately', () => {
  const { OrderSummaryPanel } = loader()('@/features/checkout/components/OrderSummaryPanel');
  const withoutDiscount = renderToStaticMarkup(
    React.createElement(OrderSummaryPanel, { subtotal: 500000, shippingFee: 30000 }),
  );
  assert.match(withoutDiscount, /530\.000/);
  assert.doesNotMatch(withoutDiscount, /Giảm giá/);

  const withDiscount = renderToStaticMarkup(
    React.createElement(OrderSummaryPanel, {
      subtotal: 500000,
      shippingFee: 30000,
      discountAmount: 50000,
      couponCode: 'SAVE10',
    }),
  );
  assert.match(withDiscount, /Giảm giá \(SAVE10\)/);
  assert.match(withDiscount, /50\.000/);
  assert.match(withDiscount, /480\.000/);
  assert.match(withDiscount, /530\.000/);
});
