// Evaluates the bundled card source (test/source.mjs) (a classic script, bundled as is by scripts/build.mjs) in a sandbox with minimal DOM
// stand-ins and returns the names the tests need. No dependency, no browser.
import vm from "node:vm";
import { entities, hassConfig, history, panels, states } from "../scripts/mock-states.mjs";
import { source } from "./source.mjs";


const fakeRoot = () => ({
  innerHTML: "",
  listeners: {},
  activeElement: null,
  addEventListener(type, fn) {
    this.listeners[type] = fn;
  },
  querySelector() {
    return null;
  },
  querySelectorAll() {
    return [];
  },
});

const fakeNode = (tag) => ({
  tagName: String(tag).toUpperCase(),
  children: [],
  listeners: {},
  appendChild(child) {
    this.children.push(child);
    return child;
  },
  addEventListener(type, fn) {
    this.listeners[type] = fn;
  },
});

// `now`: the instant the cards live at (Date.now and new Date() without argument), an ISO string or ms.
export const load = ({ now = "2026-12-12T15:42:00+01:00" } = {}) => {
  const registry = new Map();
  const fixed = typeof now === "number" ? now : Date.parse(now);
  class FixedDate extends Date {
    constructor(...args) {
      super(...(args.length ? args : [fixed]));
    }
    static now() {
      return fixed;
    }
  }
  class HTMLElement {
    attachShadow() {
      this.shadowRoot = fakeRoot();
      return this.shadowRoot;
    }
    dispatchEvent(ev) {
      (this.events ||= []).push(ev);
    }
    appendChild() {}
    toggleAttribute(name, on) {
      (this.attrs ||= new Set())[on ? "add" : "delete"](name);
    }
  }
  class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  }
  const listeners = {};
  const sandbox = {
    HTMLElement,
    CustomEvent,
    Intl,
    Date: FixedDate,
    Promise,
    console: { info() {}, warn() {} },
    customElements: { get: (t) => registry.get(t), define: (t, c) => registry.set(t, c) },
    document: {
      createElement: (t) => (registry.has(t) ? new (registry.get(t))() : fakeNode(t)),
      addEventListener(type, fn) {
        (listeners[type] ||= new Set()).add(fn);
      },
      removeEventListener(type, fn) {
        listeners[type]?.delete(fn);
      },
    },
    fire: (type, ev) => {
      for (const fn of [...(listeners[type] || [])]) fn(ev);
    },
    setTimeout,
    clearTimeout,
    setInterval: () => 0,
    clearInterval() {},
  };
  sandbox.history = { pushState: (...args) => (sandbox.pushed ||= []).push(args[2]) };
  sandbox.dispatchEvent = (ev) => (sandbox.windowEvents ||= []).push(ev.type);
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  return vm.runInContext(
    `${source}
    ({ parseSpool, parseTray, byMaterial, materialColor, materialPalette, sourcesOf, managerPath, cleanConfig, STRINGS, LANGUAGES, TABS,
       FilamentCard: customElements.get("filament-card"), FilamentMiniCard: customElements.get("filament-mini-card"),
       FilamentCardEditor: customElements.get("filament-card-editor"), FilamentMiniCardEditor: customElements.get("filament-mini-card-editor"), window, document, fire })`,
    sandbox,
  );
};

// A hass with the mock data; `overrides` patch states ({ id: { state, attributes } }, null removes one), `answer`
// answers the history query.
export const makeHass = (overrides = {}, { answer = history, ...extra } = {}) => {
  const st = { ...states };
  for (const [id, o] of Object.entries(overrides)) {
    if (o === null) delete st[id];
    else st[id] = { ...(st[id] || { entity_id: id, attributes: {} }), ...o };
  }
  const calls = [];
  return {
    states: st,
    entities,
    language: "en",
    locale: { language: "en" },
    config: hassConfig,
    panels,
    themes: {},
    calls,
    callWS: async (msg) => {
      calls.push(msg);
      if (answer instanceof Error) throw answer;
      return answer;
    },
    callService() {},
    ...extra,
  };
};
