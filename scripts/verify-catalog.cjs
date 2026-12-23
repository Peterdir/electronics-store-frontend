/* Chạy bằng: node --test scripts/verify-catalog.cjs. Không cần backend. */
const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { QueryClient, QueryObserver } = require("@tanstack/react-query");

const root = path.resolve(__dirname, "..");

function createLoader(mocks = {}) {
  const cache = new Map();
  function load(specifier, parent = path.join(root, "src", "index.ts")) {
    const resolved = specifier.startsWith("@/")
      ? path.join(root, "src", specifier.slice(2))
      : specifier.startsWith(".") ? path.resolve(path.dirname(parent), specifier) : null;
    if (Object.hasOwn(mocks, specifier)) return mocks[specifier];
    if (!resolved) return require(specifier);
    const alias = "@/" + path.relative(path.join(root, "src"), resolved).split(path.sep).join("/");
    if (Object.hasOwn(mocks, alias)) return mocks[alias];
    const filename = [resolved + ".ts", resolved + ".tsx", resolved].find(fs.existsSync);
    if (!filename) throw new Error("Cannot load " + specifier);
    if (cache.has(filename)) return cache.get(filename).exports;
    const module = { exports: {} };
    cache.set(filename, module);
    const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2023,
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText;
    new Function("require", "module", "exports", output)(
      (name) => load(name, filename), module, module.exports,
    );
    return module.exports;
  }
  return load;
}

function compareFixture(saved, mocks = {}) {
  const middleware = require("zustand/middleware");
  let value = saved ? JSON.stringify({ state: saved, version: 0 }) : null;
  const storage = {
    getItem: () => value,
    setItem: (_key, next) => { value = next; },
    removeItem: () => { value = null; },
  };
  const load = createLoader({
    ...mocks,
    "zustand/middleware": {
      ...middleware,
      createJSONStorage: () => middleware.createJSONStorage(() => storage),
    },
  });
  const { useCompare } = load("@/features/catalog/compare.store");
  return { load, store: useCompare, saved: () => JSON.parse(value).state };
}

test("So sánh giữ sản phẩm cùng danh mục, xóa khi đổi danh mục và không khôi phục khi quay lại", () => {
  const { store, saved } = compareFixture();
  const { add, setCategory, clear } = store.getState();
  setCategory("Điện thoại");
  for (const id of ["1", "2", "3", "4"]) assert.equal(add(id, "Điện thoại"), true);
  assert.equal(add("1", "Điện thoại"), false);
  assert.equal(add("5", "Điện thoại"), false);
  setCategory("Điện thoại");
  assert.deepEqual(store.getState().compareIds, ["1", "2", "3", "4"]);
  setCategory("Laptop");
  assert.deepEqual(store.getState().compareIds, []);
  assert.deepEqual(saved(), { compareIds: [], categoryName: "Laptop" });
  setCategory("Điện thoại");
  assert.deepEqual(store.getState().compareIds, []);
  add("1", "Điện thoại");
  assert.equal(add("5", "Laptop"), true);
  assert.deepEqual(store.getState().compareIds, ["5"]);
  assert.equal(store.getState().categoryName, "Laptop");
  clear();
  assert.deepEqual(saved(), { compareIds: [], categoryName: null });
});

test("Khôi phục so sánh kèm danh mục; xóa dữ liệu cũ không xác định được danh mục", () => {
  const restored = compareFixture({ compareIds: ["1", "1", "bad", "2"], categoryName: "Laptop" });
  assert.deepEqual(restored.store.getState().compareIds, ["1", "2"]);
  restored.store.getState().setCategory("Laptop");
  assert.deepEqual(restored.store.getState().compareIds, ["1", "2"]);
  restored.store.getState().setCategory("Điện thoại");
  assert.deepEqual(restored.store.getState().compareIds, []);
  for (const categoryName of [undefined, null, "", " ", 123]) {
    assert.deepEqual(compareFixture({ compareIds: ["1", "2"], categoryName }).store.getState().compareIds, []);
  }
});

test("Trang danh sách dọn so sánh khi đổi danh mục qua URL hoặc mở lại trang; giữ khi đổi bộ lọc", () => {
  const effects = [];
  let params = new URLSearchParams("categoryId=10&page=1");
  let categoriesReady = true;
  const { load, store } = compareFixture(undefined, {
    react: { ...React, useEffect: (effect) => effects.push(effect) },
    "react-router": { useSearchParams: () => [params, () => {}] },
    "@/features/catalog/queries": {
      useGetCategories: () => ({ isSuccess: categoriesReady, isPending: !categoriesReady, data: categoriesReady ? [
        { id: "10", name: "Điện thoại", status: "ACTIVE" },
        { id: "20", name: "Laptop", status: "ACTIVE" },
      ] : undefined }),
      useGetBrands: () => ({ isSuccess: false }),
      useGetProducts: () => ({ isPending: true }),
    },
    "@/features/catalog/components/ProductFilters": { ProductFilters: () => null },
    "@/features/catalog/components/ProductGrid": { ProductGrid: () => null },
    "@/shared/components/Pagination": { Pagination: () => null },
    "@/components/ui/button": { Button: () => null },
  });
  const { ProductListPage } = load("@/features/catalog/pages/ProductListPage");
  function render() {
    renderToStaticMarkup(React.createElement(ProductListPage));
    effects.splice(0).forEach((effect) => effect());
  }
  render();
  store.getState().add("1", "Điện thoại");
  params = new URLSearchParams("categoryId=10&page=2&brandId=3&sort=PRICE_ASC&minPrice=1000&q=test");
  render();
  assert.deepEqual(store.getState().compareIds, ["1"]);
  params = new URLSearchParams("categoryId=20");
  categoriesReady = false;
  render();
  assert.deepEqual(store.getState().compareIds, ["1"]);
  categoriesReady = true;
  render();
  assert.deepEqual(store.getState().compareIds, []);
  store.getState().add("2", "Laptop");
  params = new URLSearchParams("categoryId=10");
  render();
  assert.deepEqual(store.getState().compareIds, []);
});

test("Tìm kiếm toàn bộ sản phẩm không tự gán danh mục; bộ lọc chỉ thu hẹp khi người dùng chọn", () => {
  let params = new URLSearchParams("q=MacBook&page=1");
  let request, enabled, filterProps;
  const effects = [];
  const load = createLoader({
    react: { ...React, useEffect: effect => effects.push(effect) },
    "react-router": { useSearchParams: () => [params, updater => { params = updater(params); }] },
    "@/features/catalog/compare.store": { useCompare: () => () => {} },
    "@/features/catalog/queries": {
      useGetCategories: () => ({ isSuccess: true, data: [
        { id: "10", name: "Điện thoại", status: "ACTIVE" },
        { id: "20", name: "Laptop", status: "ACTIVE" },
      ] }),
      useGetBrands: () => ({ isSuccess: true, data: [{ id: "3", name: "Apple" }] }),
      useGetProducts: (payload, ready) => { request = payload; enabled = ready; return { isPending: true }; },
    },
    "@/features/catalog/components/ProductFilters": { ProductFilters: props => { filterProps = props; return null; } },
    "@/features/catalog/components/ProductGrid": { ProductGrid: () => null },
    "@/shared/components/Pagination": { Pagination: () => null },
    "@/components/ui/button": { Button: () => null },
  });
  const { ProductListPage } = load("@/features/catalog/pages/ProductListPage");
  function render() {
    renderToStaticMarkup(React.createElement(ProductListPage));
    effects.splice(0).forEach(effect => effect());
  }
  render();
  assert.equal(enabled, true);
  assert.equal(request.keyword, "MacBook");
  assert.equal(request.categoryId, undefined);
  assert.equal(params.has("categoryId"), false);
  filterProps.onChange({ categoryId: "20", sort: "NEWEST" });
  render();
  assert.equal(request.categoryId, "20");
  assert.equal(request.keyword, "MacBook");
  filterProps.onChange({ brandId: "3", minPrice: 1000, sort: "PRICE_ASC" });
  render();
  assert.equal(request.categoryId, undefined);
  assert.equal(request.brandId, "3");
  assert.equal(request.minPrice, 1000);
  assert.equal(params.has("categoryId"), false);
  params = new URLSearchParams("q=MacBook&categoryId=999&page=1");
  render();
  assert.equal(params.get("q"), "MacBook");
  assert.equal(params.has("categoryId"), false);
  params = new URLSearchParams();
  render();
  assert.equal(request.categoryId, undefined);
  assert.equal(enabled, true);
  assert.equal(params.has("categoryId"), false);
});

test("SearchBar tìm mới trên toàn bộ sản phẩm kể cả khi đang có bộ lọc danh mục", () => {
  let submit, destination;
  const load = createLoader({
    "react-router": {
      useLocation: () => ({ pathname: "/products", search: "?categoryId=10&brandId=3&minPrice=100000&sort=PRICE_ASC&page=4" }),
      useMatch: () => ({}),
      useNavigate: () => url => { destination = url; },
      Link: ({ children }) => React.createElement("a", null, children),
      NavLink: ({ children }) => React.createElement("a", null, typeof children === "function" ? children({ isActive: false }) : children),
    },
    "@/features/cart/useCart": { useCart: () => ({ totalItems: 0 }) },
    "@/shared/motion": { SPRING_INDICATOR: {}, SPRING_SNAPPY: {} },
    "@/features/auth/components/UserMenu": { UserMenu: () => null },
    "@/features/catalog/components/SearchBar": { SearchBar: ({ onSearch }) => { submit = onSearch; return null; } },
  });
  const { StorefrontHeader } = load("@/app/layouts/StorefrontHeader");
  renderToStaticMarkup(React.createElement(StorefrontHeader));
  submit("MacBook");
  assert.equal(destination, "/products?q=MacBook&page=1");
  submit("");
  assert.equal(destination, "/products?page=1");
});

test("Mở chi tiết sản phẩm khác danh mục cũng dọn so sánh sau khi tải thành công", () => {
  const effects = [];
  let categoryName = "Điện thoại";
  let ready = true;
  const { load, store } = compareFixture(undefined, {
    react: { ...React, useEffect: (effect) => effects.push(effect) },
    "react-router": {
      useParams: () => ({ id: "2" }),
      useLocation: () => ({ key: "detail", hash: "" }),
      Link: ({ children }) => React.createElement("a", null, children),
    },
    "@/features/catalog/queries": {
      useGetProductDetails: () => ({
        isSuccess: ready, isPending: !ready,
        data: ready ? { id: "2", name: "Sản phẩm", categoryName, averageRating: null } : undefined,
      }),
      useGetCategories: () => ({ data: [] }),
    },
    "@/features/catalog/components/ProductGallery": { ProductGallery: () => null },
    "@/features/catalog/components/SpecTable": { SpecTable: () => null },
    "@/features/catalog/components/ProductPurchaseOptions": { ProductPurchaseOptions: () => null },
    "@/features/catalog/components/CompareToggleButton": { CompareToggleButton: () => null },
    "@/features/reviews/components/ProductReviews": { ProductReviews: () => null },
    "@/features/reviews/publicQueries": { useProductReviews: () => ({ data: undefined }) },
    "@/features/wishlist": { WishlistToggleButton: () => null },
  });
  const { ProductDetailPage } = load("@/features/catalog/pages/ProductDetailPage");
  function render() {
    renderToStaticMarkup(React.createElement(ProductDetailPage));
    effects.splice(0).forEach((effect) => effect());
  }
  store.getState().add("1", "Điện thoại");
  render();
  assert.deepEqual(store.getState().compareIds, ["1"]);
  categoryName = "Laptop";
  ready = false;
  render();
  assert.deepEqual(store.getState().compareIds, ["1"]);
  ready = true;
  render();
  assert.deepEqual(store.getState().compareIds, []);
});

test("Chi tiết giữ ảnh chung cùng ảnh biến thể, ưu tiên ảnh chính và loại URL trùng/rỗng", () => {
  let galleryImages;
  const firstVariant = {
    id: "11", status: "ACTIVE", imageUrl: "/primary.jpg", images: [
      { imageUrl: "/detail.jpg", isPrimary: false, displayOrder: 2 },
      { imageUrl: "/primary.jpg", isPrimary: true, displayOrder: 1 },
      { imageUrl: "/side.jpg", isPrimary: false, displayOrder: 0 },
    ],
  };
  let product = {
    id: "2", name: "Sản phẩm", averageRating: null,
    images: ["/primary.jpg", "/shared.jpg", " /shared.jpg ", "", "   "],
    variants: [{ id: "10", status: "INACTIVE", imageUrl: "/inactive.jpg" }, firstVariant],
  };
  const load = createLoader({
    "react-router": {
      useParams: () => ({ id: "2" }),
      useLocation: () => ({ key: "detail", hash: "" }),
      Link: ({ children }) => React.createElement("a", null, children),
    },
    "@/features/catalog/compare.store": { useCompare: () => () => {} },
    "@/features/catalog/queries": {
      useGetProductDetails: () => ({ isSuccess: true, data: product }),
      useGetCategories: () => ({ data: [] }),
    },
    "@/features/catalog/components/ProductGallery": { ProductGallery: ({ images }) => { galleryImages = images; return null; } },
    "@/features/catalog/components/SpecTable": { SpecTable: () => null },
    "@/features/catalog/components/ProductPurchaseOptions": { ProductPurchaseOptions: () => null },
    "@/features/catalog/components/CompareToggleButton": { CompareToggleButton: () => null },
    "@/features/reviews/components/ProductReviews": { ProductReviews: () => null },
    "@/features/reviews/publicQueries": { useProductReviews: () => ({ data: undefined }) },
    "@/features/wishlist": { WishlistToggleButton: () => null },
  });
  const { ProductDetailPage } = load("@/features/catalog/pages/ProductDetailPage");
  const render = () => renderToStaticMarkup(React.createElement(ProductDetailPage));
  render();
  assert.deepEqual(galleryImages, ["/primary.jpg", "/side.jpg", "/detail.jpg", "/shared.jpg"]);
  assert.deepEqual(firstVariant.images.map(image => image.imageUrl), ["/detail.jpg", "/primary.jpg", "/side.jpg"]);

  // Seed: ba ảnh chung, một ảnh riêng trùng với ảnh chung đầu tiên.
  product = { ...product, images: ["/front.jpg", "/back.jpg", "/angle.jpg"], variants: [
    { ...firstVariant, imageUrl: "/front.jpg", images: [{ imageUrl: "/front.jpg", isPrimary: true, displayOrder: 0 }] },
  ] };
  render();
  assert.deepEqual(galleryImages, ["/front.jpg", "/back.jpg", "/angle.jpg"]);

  for (const images of [null, [], [{ imageUrl: "   ", displayOrder: 0 }]]) {
    product = { ...product, variants: [{ ...firstVariant, imageUrl: "/variant.jpg", images }] };
    render();
    assert.deepEqual(galleryImages, ["/variant.jpg", "/front.jpg", "/back.jpg", "/angle.jpg"]);
  }
  product = { ...product, variants: [] };
  render();
  assert.deepEqual(galleryImages, ["/front.jpg", "/back.jpg", "/angle.jpg"]);
  product = { ...product, images: null };
  render();
  assert.deepEqual(galleryImages, []);
});

test("Thanh so sánh tải tên/ảnh/giá từng sản phẩm và chỉ mở so sánh từ hai sản phẩm", () => {
  const state = { compareIds: ["1"], categoryName: "Điện thoại", remove() {}, clear() {} };
  let status = "success";
  const load = createLoader({
    "react-router": { Link: ({ to, children, ...props }) => React.createElement("a", { ...props, href: to }, children) },
    "@/features/catalog/compare.store": { useCompare: (selector) => selector(state) },
    "@/features/catalog/queries": { useGetProductDetails: (id) => ({
      isPending: status === "loading", isError: status === "error", refetch() {},
      data: status === "success" ? {
        id, name: "Điện thoại " + id, basePrice: 9950000, images: ["/fallback.jpg"],
        variants: [{ status: "ACTIVE", imageUrl: "/variant.jpg", images: [
          { imageUrl: "/secondary.jpg", isPrimary: false, displayOrder: 0 },
          { imageUrl: "/primary.jpg", isPrimary: true, displayOrder: 1 },
        ] }],
      } : undefined,
    }) },
  });
  const { CompareTray } = load("@/features/catalog/components/CompareTray");
  const render = () => renderToStaticMarkup(React.createElement(CompareTray));
  const single = render();
  assert.match(single, /Điện thoại 1/);
  assert.match(single, /9\.950\.000/);
  assert.match(single, /src="\/primary\.jpg"/);
  assert.match(single, /Chọn thêm 1 sản phẩm để so sánh/);
  assert.match(single, /disabled=""/);
  assert.doesNotMatch(single, /href="\/compare/);
  state.compareIds.push("2");
  assert.match(render(), /href="\/compare\?ids=1,2"/);
  status = "loading";
  assert.match(render(), /Đang tải thông tin sản phẩm/);
  assert.match(render(), /aria-busy="true"/);
  status = "error";
  assert.match(render(), /Tải lại thông tin/);
  assert.match(render(), /Bỏ Sản phẩm #1 khỏi danh sách so sánh/);
  state.compareIds = [];
  assert.equal(render(), "");
});

test("URL so sánh trực tiếp không hiển thị bảng cho các sản phẩm khác danh mục", () => {
  let products = [
    { id: "1", categoryName: "Điện thoại" },
    { id: "2", categoryName: "Laptop" },
  ];
  const load = createLoader({
    "react-router": {
      useSearchParams: () => [new URLSearchParams("ids=1,2"), () => {}],
      Link: ({ children }) => React.createElement("a", null, children),
    },
    "@/features/catalog/queries": { useGetProductCompare: () => ({ data: products, isSuccess: true }) },
    "@/features/catalog/components/CompareTable": { CompareTable: () => React.createElement("table", null) },
  });
  const { ComparePage } = load("@/features/catalog/pages/ComparePage");
  const mixed = renderToStaticMarkup(React.createElement(ComparePage));
  assert.match(mixed, /Chỉ có thể so sánh các sản phẩm cùng danh mục/);
  assert.doesNotMatch(mixed, /<table/);
  products = products.map((product) => ({ ...product, categoryName: "Laptop" }));
  assert.match(renderToStaticMarkup(React.createElement(ComparePage)), /<table/);
});

test("Giá tính theo đồng: nhận 99.500đ, số 0, bỏ trống; chặn giá sai", () => {
  const { parsePriceRange } = createLoader()("@/features/catalog/priceFilters");
  assert.deepEqual(parsePriceRange("99500", "450000"), {
    valid: true, minPrice: 99500, maxPrice: 450000,
  });
  assert.deepEqual(parsePriceRange("0", ""), {
    valid: true, minPrice: 0, maxPrice: undefined,
  });
  assert.deepEqual(parsePriceRange("", ""), {
    valid: true, minPrice: undefined, maxPrice: undefined,
  });
  for (const [min, max] of [["500", "100"], ["-1", ""], ["1.5", ""], ["abc", ""], ["9007199254740992", ""]]) {
    assert.equal(parsePriceRange(min, max).valid, false);
  }
});

test("Khoảng checkbox thích ứng với giá danh mục và không trùng/hở tại ranh giới", () => {
  const { buildCategoryPriceRanges } = createLoader()("@/features/catalog/priceFilters");
  const accessories = buildCategoryPriceRanges({ minPrice: 25000, maxPrice: 495000 });
  const laptops = buildCategoryPriceRanges({ minPrice: 8000000, maxPrice: 45000000 });
  assert.ok(accessories[0].maxPrice < laptops[0].maxPrice);

  for (const bounds of [
    { minPrice: 0, maxPrice: 1 },
    { minPrice: 99500, maxPrice: 500000 },
    { minPrice: 8000000, maxPrice: 45000000 },
  ]) {
    const ranges = buildCategoryPriceRanges(bounds);
    assert.ok(ranges.length >= 2 && ranges.length <= 6);
    const prices = new Set([bounds.minPrice, bounds.maxPrice]);
    for (const range of ranges) {
      if (range.minPrice !== undefined) prices.add(range.minPrice);
      if (range.maxPrice !== undefined) {
        prices.add(range.maxPrice);
        prices.add(range.maxPrice + 1);
      }
    }
    for (const price of prices) {
      const matches = ranges.filter((range) =>
        (range.minPrice === undefined || price >= range.minPrice) &&
        (range.maxPrice === undefined || price <= range.maxPrice));
      assert.equal(matches.length, 1, "Giá " + price + " phải thuộc đúng một khoảng");
    }
  }
  assert.deepEqual(buildCategoryPriceRanges({ minPrice: 99500, maxPrice: 99500 }), []);
});

function backendPage(items) {
  return { data: { content: items, page: { number: 0, size: 1, totalElements: items.length, totalPages: items.length ? 1 : 0 } } };
}

test("Mốc giá lấy toàn bộ danh mục bằng hai truy vấn, không mang theo lọc giá/thương hiệu", async () => {
  const requests = [];
  const load = createLoader({
    "@/shared/api/client": { api: { get: async (url, { params }) => {
      requests.push({ url, params });
      return backendPage([{ basePrice: params.sort === "PRICE_ASC" ? 99500 : 950000 }]);
    } } },
  });
  const { getCategoryPriceBounds } = load("@/features/catalog/api");
  assert.deepEqual(await getCategoryPriceBounds("123"), { minPrice: 99500, maxPrice: 950000 });
  assert.deepEqual(requests.map(({ url, params }) => ({ url, ...params })), [
    { url: "/api/products", categoryId: "123", sort: "PRICE_ASC", page: 0, size: 1 },
    { url: "/api/products", categoryId: "123", sort: "PRICE_DESC", page: 0, size: 1 },
  ]);
});

test("Danh mục trống trả null thay vì tạo mốc giá giả bằng 0", async () => {
  const load = createLoader({ "@/shared/api/client": { api: { get: async () => backendPage([]) } } });
  assert.equal(await load("@/features/catalog/api").getCategoryPriceBounds("123"), null);
});

test("Truy vấn có thể tạm dừng; cache mốc giá tách toàn bộ sản phẩm và từng danh mục", async () => {
  let calls = 0;
  const load = createLoader({
    "@tanstack/react-query": { ...require("@tanstack/react-query"), useQuery: (options) => options },
    "@/shared/api/client": { api: { get: async (_url, { params }) => {
      calls++;
      return backendPage([{ basePrice: Number(params.categoryId ?? 1) * 1000 }]);
    } } },
  });
  const queries = load("@/features/catalog/queries");
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const observer = new QueryObserver(client, queries.useGetProducts({ page: 0, size: 12 }, false));
  const unsubscribe = observer.subscribe(() => {});
  try {
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(calls, 0);
    const all = queries.useCategoryPriceBounds();
    const first = queries.useCategoryPriceBounds("123");
    const second = queries.useCategoryPriceBounds("456");
    assert.notDeepEqual(first.queryKey, second.queryKey);
    assert.notDeepEqual(first.queryKey, all.queryKey);
    assert.deepEqual(await client.fetchQuery(all), { minPrice: 1000, maxPrice: 1000 });
    assert.deepEqual(await client.fetchQuery(first), { minPrice: 123000, maxPrice: 123000 });
    assert.deepEqual(await client.fetchQuery(second), { minPrice: 456000, maxPrice: 456000 });
    assert.deepEqual(client.getQueryData(first.queryKey), { minPrice: 123000, maxPrice: 123000 });
  } finally {
    unsubscribe();
    client.clear();
  }
});

test("Chuyển trang giữ kết quả cũ, đổi danh mục không hiện sản phẩm của danh mục trước", () => {
  const load = createLoader({
    "@tanstack/react-query": { ...require("@tanstack/react-query"), useQuery: (options) => options },
    "@/shared/api/client": { api: {} },
  });
  const { useGetProducts } = load("@/features/catalog/queries");
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const initial = { ...useGetProducts({ categoryId: "123", page: 0, size: 12 }), staleTime: Infinity };
  const firstPage = { items: [{ id: "1", basePrice: 99500 }], totalPages: 2 };
  client.setQueryData(initial.queryKey, firstPage);
  const observer = new QueryObserver(client, initial);
  const unsubscribe = observer.subscribe(() => {});
  try {
    observer.setOptions({
      ...useGetProducts({ categoryId: "123", page: 1, size: 12 }),
      queryFn: () => new Promise(() => {}),
    });
    assert.equal(observer.getCurrentResult().isPlaceholderData, true);
    assert.deepEqual(observer.getCurrentResult().data, firstPage);
    observer.setOptions({
      ...useGetProducts({ categoryId: "456", page: 0, size: 12 }),
      queryFn: () => new Promise(() => {}),
    });
    assert.equal(observer.getCurrentResult().isPlaceholderData, false);
    assert.equal(observer.getCurrentResult().data, undefined);
  } finally {
    unsubscribe();
    client.clear();
  }
});

test("Bộ lọc hiện giá mặc định/giá URL bằng đồng và không còn nút Áp dụng", () => {
  const load = createLoader({
    "@/features/catalog/queries": {
      useGetBrands: () => ({ data: [], isPending: false, isError: false }),
      useCategoryPriceBounds: () => ({ data: { minPrice: 99500, maxPrice: 950000 }, isSuccess: true }),
    },
    "@/components/ui/button": { Button: ({ children, ...props }) => React.createElement("button", props, children) },
  });
  const { ProductFilters } = load("@/features/catalog/components/ProductFilters");
  const props = {
    values: { categoryId: "123", sort: "NEWEST" },
    categories: [{ id: "123", name: "Phụ kiện", status: "ACTIVE" }],
    onChange() {},
  };
  const html = renderToStaticMarkup(React.createElement(ProductFilters, props));
  assert.match(html, /value="99\.500"/);
  assert.match(html, /value="950\.000"/);
  assert.match(html, /type="checkbox"/);
  assert.doesNotMatch(html, /Áp dụng|\.000 ₫/);
  assert.match(html, /Tất cả danh mục/);
  const restored = renderToStaticMarkup(React.createElement(ProductFilters, {
    ...props, values: { ...props.values, minPrice: 123500, maxPrice: 800000 },
  }));
  assert.match(restored, /value="123\.500"/);
  assert.match(restored, /value="800\.000"/);
});

test("Điều hướng quay lại từ chi tiết sản phẩm giữ đúng danh mục và bộ lọc đã chọn", () => {
  const load = createLoader();
  const {
    buildProductListReturnState,
    parseProductReturnTo,
    resolveProductBackLink,
  } = load("@/features/catalog/navigation");
  const categories = [
    { id: "10", name: "Điện thoại", status: "ACTIVE" },
    { id: "20", name: "Laptop", status: "ACTIVE" },
  ];

  const fromCategory = buildProductListReturnState(
    "/products",
    "?categoryId=10&brandId=3&page=2",
    "Điện thoại",
  );
  assert.deepEqual(fromCategory, {
    returnTo: "/products?categoryId=10&brandId=3&page=2",
    categoryName: "Điện thoại",
  });
  assert.equal(buildProductListReturnState("/", ""), undefined);

  assert.deepEqual(
    resolveProductBackLink(fromCategory, "Điện thoại", categories),
    { to: "/products?categoryId=10&brandId=3&page=2", label: "Quay lại Điện thoại" },
  );

  // Mở trực tiếp hoặc từ trang khác: vẫn quay về danh mục của sản phẩm.
  assert.deepEqual(
    resolveProductBackLink(null, "Laptop", categories),
    { to: "/products?categoryId=20", label: "Quay lại Laptop" },
  );

  // Từ danh sách chung không có danh mục: quay về đúng trang danh sách chung.
  assert.deepEqual(
    resolveProductBackLink({ returnTo: "/products?page=3" }, "Laptop", categories),
    { to: "/products?page=3", label: "Quay lại danh sách sản phẩm" },
  );

  // Chặn URL không hợp lệ.
  assert.equal(parseProductReturnTo({ returnTo: "https://evil.test/products" }), null);
  assert.equal(parseProductReturnTo({ returnTo: "//evil.test" }), null);
  assert.equal(parseProductReturnTo({ returnTo: "/admin/products" }), null);
});

test("ProductDetailPage giữ link quay về danh mục và chọn sẵn biến thể từ query variantId", () => {
  let receivedVariantId;
  const load = createLoader({
    "react-router": {
      useParams: () => ({ id: "2" }),
      useLocation: () => ({
        key: "detail",
        pathname: "/products/2",
        search: "?variantId=12",
        hash: "",
        state: { returnTo: "/products?categoryId=10&page=2", categoryName: "Điện thoại" },
      }),
      Link: ({ to, children, ...props }) => React.createElement("a", { ...props, href: to }, children),
    },
    "@/features/catalog/compare.store": { useCompare: () => () => {} },
    "@/features/catalog/queries": {
      useGetProductDetails: () => ({
        isSuccess: true,
        data: {
          id: "2",
          name: "iPhone 16",
          categoryName: "Điện thoại",
          brandName: "Apple",
          averageRating: null,
          variants: [
            { id: "11", status: "ACTIVE", stock: 5, price: 20000000 },
            { id: "12", status: "ACTIVE", stock: 3, price: 22000000 },
          ],
        },
      }),
      useGetCategories: () => ({
        data: [{ id: "10", name: "Điện thoại", status: "ACTIVE" }],
      }),
    },
    "@/features/catalog/components/ProductGallery": { ProductGallery: () => null },
    "@/features/catalog/components/SpecTable": { SpecTable: () => null },
    "@/features/catalog/components/ProductPurchaseOptions": {
      ProductPurchaseOptions: ({ selectedVariantId }) => {
        receivedVariantId = selectedVariantId;
        return null;
      },
    },
    "@/features/catalog/components/CompareToggleButton": { CompareToggleButton: () => null },
    "@/features/reviews/components/ProductReviews": { ProductReviews: () => null },
    "@/features/reviews/publicQueries": { useProductReviews: () => ({ data: undefined }) },
    "@/features/wishlist": { WishlistToggleButton: () => null },
  });
  const { ProductDetailPage } = load("@/features/catalog/pages/ProductDetailPage");
  const html = renderToStaticMarkup(React.createElement(ProductDetailPage));
  assert.match(html, /href="\/products\?categoryId=10&amp;page=2"/);
  assert.match(html, /Quay lại Điện thoại/);
  assert.match(html, /href="\/products\?categoryId=10"/);
  assert.equal(receivedVariantId, "12");
});

test("ProductCard truyền state danh mục vào link chi tiết và không có nút Thêm vào giỏ hàng", () => {
  const linkStates = [];
  const load = createLoader({
    "react-router": {
      useLocation: () => ({ pathname: "/products", search: "?categoryId=10&page=2" }),
      Link: ({ to, state, children, ...props }) => {
        linkStates.push({ to, state });
        return React.createElement("a", { ...props, href: to }, children);
      },
    },
    "@/shared/motion": { SpotlightCard: ({ children, ...props }) => React.createElement("article", props, children) },
    "@/features/catalog/components/CompareToggleButton": { CompareToggleButton: () => null },
    "@/features/wishlist": { WishlistToggleButton: () => null },
  });
  const { ProductCard } = load("@/features/catalog/components/ProductCard");
  const html = renderToStaticMarkup(React.createElement(ProductCard, {
    product: {
      id: "5",
      name: "Tai nghe Pro",
      basePrice: 1250000,
      primaryImageUrl: "/img.jpg",
      categoryName: "Phụ kiện",
      brandName: "Sony",
      averageRating: 4.8,
      status: "ACTIVE",
    },
  }));
  assert.doesNotMatch(html, /Thêm vào giỏ/);
  assert.equal(linkStates.length >= 2, true);
  assert.deepEqual(linkStates[0], {
    to: "/products/5",
    state: { returnTo: "/products?categoryId=10&page=2", categoryName: "Phụ kiện" },
  });
});
