const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const axios = require("axios");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const router = require("react-router");

const orderId = "9007199254740993";
const order = () => ({
  id: orderId, recipientName: "Nguyễn Văn A", recipientPhone: "0901234567", shippingAddress: "12 Nguyễn Huệ",
  subtotal: 100000, shippingFee: 30000, discountAmount: 0, totalPrice: 130000, couponCode: null,
  orderStatus: "PENDING", paymentStatus: "UNPAID", paymentMethod: "COD", cancelReason: null, cancelledAt: null,
  createdAt: "2026-12-05T08:00:00Z", updatedAt: "2026-12-05T08:00:00Z", canCancel: true, canPay: true, canBuyAgain: false,
  items: [{ id: "9007199254740995", variantId: "9007199254740997", productName: "Tai nghe", variantSku: "SKU", thumbnailUrl: null, unitPrice: 100000, quantity: 1, subtotal: 100000 }],
});
function fixture({ detail = { data: order() }, id, overrides = {} } = {}) {
  const state = { token: `x.${Buffer.from(JSON.stringify({ exp: Date.now() / 1000 + 3600 })).toString("base64url")}.x`, user: { id: "1" }, clear() { throw new Error("Guest API must not clear the account session"); } };
  const useSession = Object.assign(selector => selector(state), { getState: () => state });
  const mocks = {
    "@/shared/auth/session.store": { useSession },
    "@/shared/config/env": { env: { API_BASE_URL: "https://backend.test", BACKEND_ORIGIN: "https://backend.test" } },
    "@tanstack/react-query": {
      useQuery: () => ({ isPending: false, isError: false, isFetching: false, ...detail }),
      useQueryClient: () => ({}),
      useMutation: () => ({ isPending: false }),
    },
    "react-router": { ...router, useParams: () => ({ orderId: id }) },
    ...overrides,
  };
  const root = path.resolve(__dirname, "../src");
  const cache = new Map();
  function load(name, parent = path.join(root, "main.tsx")) {
    if (mocks[name]) return mocks[name];
    const base = name.startsWith("@/") ? path.join(root, name.slice(2)) : name.startsWith(".") ? path.resolve(path.dirname(parent), name) : null;
    if (!base) return require(name);
    const file = [base + ".ts", base + ".tsx"].find(fs.existsSync);
    if (cache.has(file)) return cache.get(file).exports;
    const mod = { exports: {} }; cache.set(file, mod);
    const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), { fileName: file,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2023, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } });
    new Function("require", "module", "exports", "window", outputText)(specifier => load(specifier, file), mod, mod.exports, { location: { origin: "https://store.test" } });
    return mod.exports;
  }
  return { load, state };
}

test("Lookup validates long IDs/email and tokens only come from a single valid fragment parameter", () => {
  const { load } = fixture();
  const { guestLookupSchema, readGuestLinkToken } = load("@/features/guest-orders/schemas");
  assert.deepEqual(guestLookupSchema.parse({ orderId: ` ${orderId} `, email: " guest@example.com " }), { orderId, email: "guest@example.com" });
  for (const id of ["0", "-1", "1e3", "9223372036854775808", "../orders"]) assert.equal(guestLookupSchema.safeParse({ orderId: id, email: "guest@example.com" }).success, false);
  assert.equal(guestLookupSchema.safeParse({ orderId, email: "bad" }).success, false);
  const token = "a".repeat(43);
  assert.equal(readGuestLinkToken(`#token=${token}`), token);
  assert.equal(readGuestLinkToken(`#token=${token}&token=${token}`), null);
  assert.equal(readGuestLinkToken("#token=bad"), null);
});

test("Guest hooks route each operation to its API and retain cookie-session query policies", async () => {
  const queries = [];
  const mutations = [];
  const calls = [];
  const mounted = { current: true };
  const client = {
    cancelQueries: async (options) => calls.push(["cancelQueries", options]),
    setQueryData: (...args) => calls.push(["setQueryData", ...args]),
    removeQueries: (options) => calls.push(["removeQueries", options]),
  };
  const { load } = fixture({ overrides: {
    "@tanstack/react-query": {
      useQuery: (options) => { queries.push(options); return options; },
      useMutation: (options) => { mutations.push(options); return options; },
      useQueryClient: () => client,
    },
    "../utils": { useMounted: () => mounted },
    "./utils": { useMounted: () => mounted },
    "./api": Object.fromEntries([
      "requestGuestOrderLink", "exchangeGuestOrderLink", "getGuestOrder",
      "cancelGuestOrder", "payGuestOrder", "logoutGuestOrder",
    ].map(name => [name, async (...args) => { calls.push([name, ...args]); return order(); }])),
  } });
  const hooks = load("@/features/guest-orders/queries");
  hooks.useRequestGuestOrderLink();
  hooks.useExchangeGuestOrderLink();
  hooks.useCancelGuestOrder(orderId);
  hooks.usePayGuestOrder(orderId);
  hooks.useLogoutGuestOrder(orderId);
  const detail = hooks.useGuestOrderDetail(orderId);
  const queryKey = ["guestOrders", "detail", orderId];
  assert.deepEqual(detail.queryKey, queryKey);
  assert.equal(detail.retry, false);
  assert.equal(detail.gcTime, 0);
  assert.equal(detail.refetchInterval({ state: { error: null } }), 30_000);
  assert.equal(detail.refetchInterval({ state: { error: new Error("Expired") } }), false);
  assert.equal(queries.length, 1);
  for (const mutation of mutations) {
    assert.equal(mutation.retry, false);
    assert.equal(mutation.networkMode, "always");
  }

  const input = { orderId, email: "guest@example.com" };
  const signal = new AbortController().signal;
  await mutations[0].mutationFn(input);
  await mutations[1].mutationFn("a".repeat(43));
  await mutations[2].mutationFn("Changed mind");
  await mutations[3].mutationFn();
  await mutations[4].mutationFn();
  await detail.queryFn({ signal });
  assert.deepEqual(calls.splice(0), [
    ["requestGuestOrderLink", input], ["exchangeGuestOrderLink", "a".repeat(43)],
    ["cancelGuestOrder", orderId, "Changed mind"], ["payGuestOrder", orderId],
    ["logoutGuestOrder", orderId], ["getGuestOrder", orderId, signal],
  ]);

  const cancelled = { ...order(), orderStatus: "CANCELLED", canCancel: false };
  await mutations[2].onSuccess(cancelled);
  assert.deepEqual(calls.splice(0), [
    ["cancelQueries", { queryKey, exact: true }], ["setQueryData", queryKey, cancelled],
  ]);
  mounted.current = false;
  await mutations[2].onSuccess(cancelled);
  assert.equal(calls.length, 0);
  await mutations[4].onSuccess();
  assert.deepEqual(calls, [
    ["cancelQueries", { queryKey, exact: true }], ["removeQueries", { queryKey, exact: true }],
  ]);
});

test("All guest requests omit account Authorization, include cookies/action header and never retry 401", async () => {
  const { load, state } = fixture();
  const originalToken = state.token;
  const { api } = load("@/shared/api/client");
  const guest = load("@/features/guest-orders/api");
  const calls = [];
  api.defaults.adapter = async config => {
    calls.push(config.url);
    assert.equal(config.headers.get("Authorization"), undefined);
    assert.equal(config.headers.get("X-Skip-Auth"), undefined);
    assert.equal(config.headers.get("X-Guest-Order-Action"), "1");
    assert.equal(config.withCredentials, true);
    assert.equal(config.meta.noPublicRetry, true);
    const data = config.url.endsWith("/session") ? { orderId }
      : config.url.endsWith("/pay") ? { orderId, paymentUrl: `/api/payments/vnpay/create?orderId=${orderId}` }
      : config.url.endsWith("/access-links") || config.url.endsWith("/logout") ? {} : order();
    return { data, status: 200, headers: {}, config };
  };
  await guest.requestGuestOrderLink({ orderId, email: "guest@example.com" });
  assert.equal(await guest.exchangeGuestOrderLink("a".repeat(43)), orderId);
  assert.equal((await guest.getGuestOrder(orderId, new AbortController().signal)).id, orderId);
  await guest.cancelGuestOrder(orderId, "Changed mind");
  assert.equal(await guest.payGuestOrder(orderId), `https://backend.test/api/payments/vnpay/create?orderId=${orderId}`);
  await guest.logoutGuestOrder(orderId);
  assert.equal(calls.length, 6);
  let attempts = 0;
  api.defaults.adapter = async config => {
    attempts++;
    throw new axios.AxiosError("Denied", "ERR_BAD_REQUEST", config, null, { status: 401, data: { message: "Expired" }, headers: {}, config });
  };
  await assert.rejects(guest.exchangeGuestOrderLink("a".repeat(43)), { status: 401 });
  assert.equal(attempts, 1); assert.equal(state.token, originalToken);
});

test("Guest detail/payment reject responses for another order and unsafe payment destinations", async () => {
  const { load } = fixture(); const { api } = load("@/shared/api/client");
  const guest = load("@/features/guest-orders/api");
  api.defaults.adapter = async config => ({ data: { ...order(), id: "42" }, status: 200, headers: {}, config });
  await assert.rejects(guest.getGuestOrder(orderId, new AbortController().signal), /không hợp lệ/);
  for (const paymentUrl of ["https://attacker.test/pay", "/api/payments/vnpay/create?orderId=42", `/api/payments/vnpay/create?orderId=${orderId}&orderId=42`]) {
    api.defaults.adapter = async config => ({ data: { orderId, paymentUrl }, status: 200, headers: {}, config });
    await assert.rejects(guest.payGuestOrder(orderId), /không hợp lệ/);
  }
  await assert.rejects(guest.cancelGuestOrder(orderId, " "));
});

test("Lookup and email confirmation stay public; expired sessions hide cached personal data", () => {
  function render(options, url) {
    const { load } = fixture(options);
    const { GuestOrderPage } = load("@/features/guest-orders/pages/GuestOrderPage");
    return renderToStaticMarkup(React.createElement(router.MemoryRouter, { initialEntries: [url] }, React.createElement(GuestOrderPage)));
  }
  assert.match(render({}, "/track-order"), /Gửi liên kết tra cứu/);
  const token = "a".repeat(43);
  const confirm = render({}, `/track-order#token=${token}`);
  assert.match(confirm, /Xác nhận xem đơn hàng/); assert.ok(!confirm.includes(token));
  const view = render({ id: orderId }, `/track-order/${orderId}`);
  assert.match(view, /Nguyễn Văn A/); assert.match(view, /Xác nhận hủy đơn/);
  const expired = render({ id: orderId, detail: { isError: true, error: new Error("Phiên đã hết hạn"), data: order() } }, `/track-order/${orderId}`);
  assert.match(expired, /Phiên đã hết hạn/); assert.ok(!expired.includes("Nguyễn Văn A"));
});
