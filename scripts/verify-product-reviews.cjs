const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { QueryClient } = require("@tanstack/react-query");

function load(file, mocks) {
  const source = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const module = { exports: {} };
  new Function("require", "module", "exports", outputText)(
    (name) => mocks[name] ?? require(name), module, module.exports,
  );
  return module.exports;
}

test("public query isolates caches, keeps Long IDs and sends cancellable pagination", async () => {
  const requests = [];
  const reviewApi = load("src/features/reviews/api.ts", {
    "@/shared/api/pagination": { normalizePage: (data) => ({ items: data.content, totalItems: data.page.totalElements, totalPages: data.page.totalPages }) },
    "@/shared/api/client": { api: { get: async (url, config) => {
      requests.push({ url, config });
      return { data: { content: [{ id: "9007199254740993", rating: 4.5 }], page: { totalElements: 11, totalPages: 2 }, averageRating: 4.5 } };
    } } },
  });
  const { useProductReviews } = load("src/features/reviews/publicQueries.ts", {
    "@tanstack/react-query": { useQuery: (options) => options },
    "@/shared/api/queryKeys": { qk: { products: ["products"] } },
    "@/shared/types/common": { isPositiveLongId: (id) => /^[1-9]\d*$/.test(id) },
    "./api": reviewApi,
  });
  const client = new QueryClient();
  try {
    const first = useProductReviews("12", 0);
    const second = useProductReviews("12", 1);
    assert.notDeepEqual(first.queryKey, second.queryKey);
    assert.notDeepEqual(first.queryKey, useProductReviews("13", 0).queryKey);
    assert.equal(useProductReviews("", 0).enabled, false);
    const result = await client.fetchQuery(second);
    assert.equal(result.items[0].id, "9007199254740993");
    assert.equal(result.averageRating, 4.5);
    assert.equal(requests[0].url, "/api/products/12/reviews");
    assert.deepEqual(requests[0].config.params, { page: 1, size: 10 });
    assert.ok(requests[0].config.signal instanceof AbortSignal);
    assert.equal(requests[0].config.meta, undefined);
  } finally { client.clear(); }
});

test("public review UI renders loading, errors, empty state, image, reply and escapes user text", () => {
  let state;
  const { ProductReviews } = load("src/features/reviews/components/ProductReviews.tsx", {
    "@/lib/format": { formatDateTime: (value) => value },
    "@/shared/components/Pagination": { Pagination: () => null },
    "@/shared/motion/SkeletonShimmer": { SkeletonBlock: () => null },
    "../publicQueries": { useProductReviews: () => state },
  });
  const render = () => renderToStaticMarkup(React.createElement(ProductReviews, { productId: "12" }));
  state = { isPending: true };
  assert.match(render(), /Đang tải đánh giá/);
  state = { isError: true };
  assert.match(render(), /Thử lại/);
  state = { data: { items: [], totalItems: 0, totalPages: 0, averageRating: 0 } };
  assert.match(render(), /chưa có đánh giá/);
  state = { data: { items: [{ id: "1", customerName: "Nguyễn Văn A", rating: 4.5, createdAt: "2026-12-02", reviewText: "<script>alert(1)</script>", imageUrl: "/uploads/reviews/photo.png", adminReply: "Cảm ơn bạn" }], totalItems: 1, totalPages: 1, averageRating: 4.5 } };
  const html = render();
  assert.match(html, /Nguyễn Văn A/);
  assert.match(html, /4.5/);
  assert.match(html, /Phản hồi từ cửa hàng/);
  assert.match(html, /Cảm ơn bạn/);
  assert.match(html, /photo.png/);
  assert.ok(!html.includes("<script>"));
});
