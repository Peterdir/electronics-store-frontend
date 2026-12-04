/* Regression checks for pointer selection in search suggestions. */
const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const filename = path.resolve(__dirname, "../src/features/catalog/components/SearchSuggestDropdown.tsx");
const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const loaded = { exports: {} };
new Function("require", "module", "exports", output)(
  name => name === "@/lib/format" ? { formatVND: value => `${value} ₫` } : require(name),
  loaded, loaded.exports,
);
const { SearchSuggestDropdown } = loaded.exports;
const suggestions = [
  { id: "1", name: "MacBook Air", basePrice: 25000000, imageUrl: null },
  { id: "2", name: "MacBook Pro", basePrice: 40000000, imageUrl: null },
];

test("Hover highlights a suggestion; leaving removes the active target and highlight", () => {
  let activeIndex = -1;
  const render = () => SearchSuggestDropdown({
    id: "suggestions", suggestions, activeIndex,
    onActiveIndexChange: index => { activeIndex = index; }, onSelect() {},
  }).props.children;
  render()[0].props.onMouseEnter();
  assert.equal(render()[0].props["aria-selected"], true);
  assert.match(render()[0].props.className, /bg-accent\/70/);
  render()[0].props.onMouseLeave();
  assert.equal(activeIndex, -1);
  assert.ok(render().every(item => item.props["aria-selected"] === false));
  assert.doesNotMatch(render()[0].props.className, /bg-accent\/70/);
  render()[1].props.onMouseEnter();
  assert.equal(render()[1].props["aria-selected"], true);
  assert.equal(render()[0].props["aria-selected"], false);
});

test("Selecting a suggestion preserves input focus on mouse down and chooses the correct product", () => {
  let prevented = false, selected;
  const items = SearchSuggestDropdown({
    id: "suggestions", suggestions, activeIndex: -1,
    onActiveIndexChange() {}, onSelect: item => { selected = item; },
  }).props.children;
  items[1].props.onMouseDown({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  items[1].props.onClick();
  assert.equal(selected, suggestions[1]);
});
