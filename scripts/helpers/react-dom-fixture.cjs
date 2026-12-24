// Minimal host DOM for lifecycle regression tests; no layout or event simulation.
function installDom() {
  const previous = ["window", "document"].map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  class Element {
    constructor(tagName, ownerDocument) {
      this.nodeType = 1; this.tagName = tagName.toUpperCase(); this.nodeName = this.tagName;
      this.ownerDocument = ownerDocument; this.namespaceURI = "http://www.w3.org/1999/xhtml";
      this.childNodes = []; this.style = {}; this.attributes = {};
    }
    appendChild(child) { this.childNodes.push(child); child.parentNode = this; return child; }
    removeChild(child) { this.childNodes.splice(this.childNodes.indexOf(child), 1); child.parentNode = null; return child; }
    insertBefore(child, before) { this.childNodes.splice(this.childNodes.indexOf(before), 0, child); child.parentNode = this; }
    addEventListener() {} removeEventListener() {}
    setAttribute(name, value) { this.attributes[name] = String(value); }
    removeAttribute(name) { delete this.attributes[name]; }
    set textContent(value) { this._text = value; this.childNodes = []; }
    get textContent() { return this._text || this.childNodes.map(child => child.textContent).join(""); }
  }
  const document = {
    nodeType: 9, addEventListener() {}, removeEventListener() {},
    createElement(tag) { return new Element(tag, this); },
    createElementNS(ns, tag) { const el = new Element(tag, this); el.namespaceURI = ns; return el; },
    createTextNode(text) { return { nodeType: 3, nodeValue: text, textContent: text, ownerDocument: this }; },
  };
  document.documentElement = document.createElement("html");
  document.body = document.createElement("body"); document.activeElement = document.body;
  const window = { document, HTMLElement: Element, HTMLIFrameElement: class {}, addEventListener() {}, removeEventListener() {} };
  document.defaultView = window;
  globalThis.window = window; globalThis.document = document;
  return {
    document,
    restore() { for (const [name, descriptor] of previous) { if (descriptor) Object.defineProperty(globalThis, name, descriptor); else delete globalThis[name]; } },
  };
}
module.exports = { installDom };
