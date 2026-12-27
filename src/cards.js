// ---------------------------------------------------------------------------
// Cards
// ---------------------------------------------------------------------------
import { amsTray, amsUid, BAMBU_TABS, DEFAULT_DAYS, DEFAULT_MAX_ITEMS, HISTORY_TTL, ICONS, OTHERS_COLOR, TABS } from "./core.js";
import {
  massLabel,
  quantity,
  shadesOf,
  spoolReading,
  stockThreshold,
  bambuStock,
  byMaterial,
  dayKey,
  esc,
  fmtGrams,
  fmtMinutes,
  fmtMoney,
  fmtNum,
  fmtWeekday,
  fmtWhen,
  intlLocale,
  list,
  materialColor,
  materialPalette,
  num,
  parseSpool,
  parseTray,
  svgIcon,
  t,
  valid,
} from "./helpers.js";
import { discoverAMS, found, inventoryOptions, managerPath, sourcesOf } from "./entity-discovery.js";
import { BANNER_STYLE, BASE_STYLE, FULL_STYLE, MINI_STYLE, fitScene, sceneSvg } from "./styles.js";
import { rcMorph } from "./in-place-redraw.js";


// Elements a click acts on, and how one is told from the others across renders (focus kept by keyboard users).
export const FOCUS_SELECTOR = "[data-action], [data-entity]";
export const focusKey = (el) => {
  const data = Object.entries({ ...el.dataset });
  return data.length ? `${el.tagName}|${JSON.stringify(data)}` : "";
};
export const DIALOG_TAGS = new Set(["HA-MORE-INFO-DIALOG", "HA-DIALOG", "DIALOG"]);
export const isOutside = (card, ev) => {
  const path = ev.composedPath();
  return !path.includes(card) && !path.some((n) => DIALOG_TAGS.has(n.tagName));
};

// "A click elsewhere" is caught on the pointer, not only on the click event: on iOS (Safari and the companion app)
// a tap on something that is not clickable (the background, an empty spot, a card with no action) sends no click to
// the page. It counts when the press and the release are both outside the card (a slider dragged out of the card
// does not fold it), and a scroll does not count (the browser cancels the pointer). Keyboard clicks still go through
// the click event.
export const watchOutside = (card, handler) => {
  let downOutside = false;
  const onDown = (ev) => {
    downOutside = isOutside(card, ev);
  };
  const onUp = (ev) => {
    if (downOutside && isOutside(card, ev)) handler(ev);
    downOutside = false;
  };
  const onClick = (ev) => {
    if (ev.detail === 0 && isOutside(card, ev)) handler(ev);
  };
  return {
    on() {
      document.addEventListener("pointerdown", onDown, true);
      document.addEventListener("pointerup", onUp, true);
      document.addEventListener("click", onClick, true);
    },
    // A tap (press and release at the same spot), for the tests.
    tap(ev) {
      onDown(ev);
      onUp(ev);
    },
    off() {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("pointerup", onUp, true);
      document.removeEventListener("click", onClick, true);
    },
  };
};

// No rewrite of the card between a press and its click: Home Assistant updates the card several times a second, and a
// rewrite under the pointer replaces the element pressed, so that the click lands on the card itself and does nothing
// (a button or a row that does not react). While a press is in progress (`_pressing`), a render is left pending
// (`_dirty`): it is done at the click, or right after the release when no click follows (a drag, a scroll).
// `_byPointer` tells a mouse or touch use from the keyboard: after a rewrite, the focus is put back only for the
// keyboard (no focus ring after a click), and always in a text field.
export const holdUnderPress = (card, render) => {
  const root = card.shadowRoot;
  card._onPressEnd = () => {
    window.removeEventListener?.("pointerup", card._onPressEnd, true);
    window.removeEventListener?.("pointercancel", card._onPressEnd, true);
    setTimeout(() => card._endPress(), 0);
  };
  card._endPress = () => {
    card._pressing = false;
    if (!card._dirty) return;
    card._dirty = false;
    render();
  };
  // Left in the middle of a press (see disconnectedCallback).
  card._dropPress = () => {
    card._pressing = false;
    card._dirty = false;
    window.removeEventListener?.("pointerup", card._onPressEnd, true);
    window.removeEventListener?.("pointercancel", card._onPressEnd, true);
  };
  root.addEventListener?.("pointerdown", () => {
    card._byPointer = true;
    card._pressing = true;
    window.addEventListener?.("pointerup", card._onPressEnd, true);
    window.addEventListener?.("pointercancel", card._onPressEnd, true);
  });
  root.addEventListener?.("keydown", () => {
    card._byPointer = false;
  });
  // At the click (capture: before the card acts on it) the press is over, and what the click changes is drawn at once.
  card._pressClick = (ev) => {
    card._pressing = false;
    if (ev.detail === 0) card._byPointer = false;
  };
  root.addEventListener?.("click", card._pressClick, true);
};

// Whether the focus goes back to `el` after a rewrite (see holdUnderPress).
export const keepsFocus = (card, el) => !card._byPointer || typeof el?.selectionStart === "number";

// Night picture: forced by illustration_theme, else Home Assistant's dark theme alone (a light theme keeps the day picture after sunset).
export const isNight = (hass, config) => {
  const theme = config?.illustration_theme;
  if (theme === "night") return true;
  if (theme === "day") return false;
  return !!hass?.themes?.darkMode;
};

export let fcUid = 0;

// The banner's ground strip (the wooden floor), that the title block keeps clear of, and the gap between the title and the
// status pill on its row (.trow).
export const PILL_GROUND_PX = 10;
export const PILL_GAP_PX = 8;

// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
export const fcTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};


const PRINTING = new Set(["running", "paused"]);

export class FilamentCard extends HTMLElement {
  constructor() {
    super();
    this._uid = ++fcUid;
    this.attachShadow({ mode: "open" });
    this._html = "";
    holdUnderPress(this, () => this._update());
    this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
    // Enter / Space on an element with the button role acts as a click, as on a <button>.
    this.shadowRoot.addEventListener("keydown", (ev) => {
      // The tab bar: only the selected tab is in the Tab order; the arrows, Home and End move to the others.
      if (ev.target?.getAttribute?.("role") === "tab" && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(ev.key)) {
        ev.preventDefault();
        const tabs = this._tabs();
        const i = tabs.indexOf(ev.target.dataset?.tab);
        const next = { ArrowLeft: tabs[(i - 1 + tabs.length) % tabs.length], ArrowRight: tabs[(i + 1) % tabs.length], Home: tabs[0], End: tabs.at(-1) }[ev.key];
        this._tab = next;
        this._stockMode = "total";
        this._update();
        this.shadowRoot.querySelector?.(`.tab[data-tab="${next}"]`)?.focus?.({ preventScroll: true });
        return;
      }
      if ((ev.key !== "Enter" && ev.key !== " ") || ev.target?.getAttribute?.("role") !== "button") return;
      ev.preventDefault();
      ev.target.click();
    });
  }

  static getConfigElement() {
    return document.createElement("filament-card-editor");
  }

  static getStubConfig(hass) {
    const options = inventoryOptions(hass);
    return options.length === 1 && !found(sourcesOf(hass)) ? { bambu_inventory: options[0].value } : {};
  }

  // Masonry rows of 50 px: the drawn height once the card is on the page, 8 before it is.
  getCardSize() {
    const h = this.shadowRoot?.querySelector("ha-card")?.offsetHeight;
    return h > 0 ? Math.max(2, Math.ceil(h / 50)) : 8;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this._config = { ...config };
    this.toggleAttribute?.("hide-title", config.show_title === false);
    this.toggleAttribute?.("hide-subtitle", config.show_subtitle === false);
    this._html = "";
    this._lastDeps = null;
    this._history = null;
    this._tab = null;
    this._shade = null;
    this._amsSlot = null;
    this._stockMode = "total";
    this._expanded = new Map();
    this._showAll = new Set();
    this._range = "";
    this._alertKey = null;
    this._stockCache = null;
    this._update();
  }

  // Home Assistant pushes a new hass on every state change: the card is rebuilt only when what it shows changed.
  set hass(hass) {
    this._hass = hass;
    const deps = this._deps();
    const prev = this._lastDeps;
    if (deps && prev && deps.length === prev.length && deps.every((d, i) => d === prev[i])) return;
    this._lastDeps = deps;
    this._update();
  }

  get hass() {
    return this._hass;
  }

  // The sensors read, found once per hass and config (the deps and the render of one update share them).
  _sources() {
    if (this._srcHass !== this._hass || this._srcConfig !== this._config) {
      this._srcHass = this._hass;
      this._srcConfig = this._config;
      this._src = sourcesOf(this._hass, this._config);
    }
    return this._src;
  }

  _deps() {
    const h = this._hass;
    if (!h || !this._config) return null;
    const s = this._sources();
    const ids = [s.pending, s.low_stock, s.unmatched, s.last_print, s.total, s.consumed, ...s.printers];
    if (this._config.bambu_inventory) ids.push(...this._amsUnits().flatMap((u) => [...u.slots, ...Object.values(u.metrics)].filter(Boolean)));
    return [h.language, h.locale, h.themes?.darkMode, h.config?.time_zone, h.panels, this._history, ids.join(","), ...ids.map((id) => id && h.states[id])];
  }

  connectedCallback() {
    this._watchPill();
    // Back on the page after leaving it: rendered again in its default state.
    if (this._hass && this._config) this._update();
  }

  disconnectedCallback() {
    this._unwatchPill();
    this._dropPress();
    // Left (another dashboard view, a conditional card hidden): back to the default tab.
    this._tab = null;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  _measurePill() {
    for (const t of this.shadowRoot?.querySelectorAll?.(".titles") || []) {
      const row = t.querySelector?.(".trow");
      const name = row?.querySelector(".name");
      const chips = row ? [...row.children].filter((n) => n.classList.contains("chip")) : [];
      if (!name?.getBoundingClientRect || !chips.length) continue;
      t.classList.remove("pill-below", "pill-dot");
      // The title's whole width (fractional, see fcTextWidth).
      const need = chips.reduce((w, c) => w + PILL_GAP_PX + c.getBoundingClientRect().width, fcTextWidth(name));
      if (need <= row.getBoundingClientRect().width + 0.05) continue;
      t.classList.add("pill-below");
      const banner = t.closest(".banner");
      if (!banner) continue;
      const box = banner.getBoundingClientRect();
      const ground = box.bottom - PILL_GROUND_PX;
      const right = t.getBoundingClientRect().right;
      const out = [name, ...t.querySelectorAll(".sub"), ...chips].some((n) => {
        const r = n.getBoundingClientRect();
        return r.height > 0 && (r.top < box.top - 0.5 || r.bottom > ground + 0.5 || r.right > right + 0.5);
      });
      if (out) t.classList.add("pill-dot");
    }
    fitScene(this.shadowRoot, ".htext :is(.name, .sub, .chip)", 0.6);
  }

  _watchPill() {
    if (typeof ResizeObserver !== "function") return;
    this._pillResize ??= new ResizeObserver((entries) => {
      // The exact width: a CSS breakpoint crossed by a fraction of a pixel changes the header too.
      const w = entries.at(-1).contentRect.width;
      if (w === this._pillWidth) return;
      this._pillWidth = w;
      cancelAnimationFrame(this._pillFrame);
      this._pillFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._pillResize.observe(this);
    document.fonts?.ready?.then(() => this._fitPill());
  }

  _unwatchPill() {
    this._pillResize?.disconnect();
    this._pillWidth = null;
  }


  _now() {
    return Date.now();
  }

  _tz() {
    return this._hass?.config?.time_zone || "UTC";
  }

  _t(key, vars) {
    return t(this._hass, this._config, key, vars);
  }

  _locale() {
    return intlLocale(this._hass, this._config);
  }

  _update() {
    if (!this._hass || !this._config) return;
    // Held under a press (see holdUnderPress), drawn after its click.
    if (this._pressing) {
      this._dirty = true;
      return;
    }
    this._dirty = false;
    const html = this._render();
    if (html === this._html) return;
    const kept = this._focusedSpot();
    this._html = html;
    // In place (see rcMorph): the nodes stay, so the card keeps its height, its animations and its focus.
    const auditOpen = this.shadowRoot.querySelector?.(".fc-check")?.open;
    rcMorph(this.shadowRoot, html);
    const audit = this.shadowRoot.querySelector?.(".fc-check");
    if (audit && auditOpen) audit.open = true;
    this._fitPill();
    if (kept) this._focusables(kept.key)[kept.index]?.focus({ preventScroll: true });
  }

  _focusedSpot() {
    const el = this.shadowRoot.activeElement;
    if (!el?.dataset || !keepsFocus(this, el)) return null;
    const key = focusKey(el);
    const index = key ? this._focusables(key).indexOf(el) : -1;
    return index < 0 ? null : { key, index };
  }

  _focusables(key) {
    return [...this.shadowRoot.querySelectorAll(FOCUS_SELECTOR)].filter((n) => focusKey(n) === key);
  }


  _onClick(ev) {
    const el = ev.composedPath().find((n) => n.dataset && (n.dataset.entity || n.dataset.action));
    if (!el) return;
    ev.stopPropagation();
    const { action, entity } = el.dataset;
    if (action === "alert-detail") {
      this._alertKey = this._alertKey === el.dataset.key ? null : el.dataset.key;
      this._update();
      this.dispatchEvent(new CustomEvent("iron-resize", { bubbles: true, composed: true }));
      return;
    }
    if (["counter", "material", "all-colors", "close-shade", "range"].includes(action)) {
      const { key } = el.dataset;
      if (action === "counter") {
        this._tab = key === "low" ? "alerts" : "stock";
        this._stockMode = key === "low" ? "total" : key;
        this._shade = null;
      }
      if (action === "material") this._expanded.set(key, el.getAttribute("aria-expanded") !== "true");
      if (action === "all-colors") {
        if (this._showAll.has(key)) {
          this._showAll.delete(key);
          this._shade = null;
        } else this._showAll.add(key);
      }
      if (action === "close-shade") this._shade = null;
      if (action === "range") this._range = key;
      this._update();
      this.dispatchEvent(new CustomEvent("iron-resize", { bubbles: true, composed: true }));
      return;
    }
    if (action === "ams-slot") {
      this._amsSlot = this._amsSlot === el.dataset.slot ? null : el.dataset.slot;
      this._update();
      this.dispatchEvent(new CustomEvent("iron-resize", { bubbles: true, composed: true }));
      return;
    }
    if (action === "shade") {
      this._range = "";
      this._shade = this._shade === el.dataset.shade ? null : el.dataset.shade;
      this._update();
      (globalThis.requestAnimationFrame || setTimeout)(() => {
        this.shadowRoot.querySelector(".fc-detail .fc-link")?.scrollIntoView?.({ block: "nearest" });
        this.dispatchEvent(new CustomEvent("iron-resize", { bubbles: true, composed: true }));
      });
      return;
    }
    if (action === "zoom") return this._toggleZoom(ev);
    if (action === "tab") {
      this._stockMode = "total";
      this._tab = el.dataset.tab;
      this._update();
      if (ev.detail === 0) this.shadowRoot.querySelector(`.tab[data-tab="${this._tab}"]`)?.focus?.({ preventScroll: true });
      return this.dispatchEvent(new CustomEvent("iron-resize", { bubbles: true, composed: true }));
    }
    if (action === "open") return this._navigate(el.dataset.path);
    if (entity) this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: entity }, bubbles: true, composed: true }));
  }

  // Home Assistant's own navigation: the URL changes and the frontend shows the panel, without reloading the page.
  _navigate(path) {
    if (!path) return;
    window.history?.pushState?.(null, "", path);
    window.dispatchEvent?.(new CustomEvent("location-changed", { detail: { replace: false } }));
  }

  _toggleZoom() {}

  _zoomButton() {
    return "";
  }

  // Everything the cards show, read once per render.
  _model() {
    const h = this._hass;
    const c = this._config;
    const s = this._sources();
    const st = (id) => (id && valid(h.states[id]) ? h.states[id] : null);
    const count = (id) => num(st(id)?.state) ?? 0;
    const attrs = (id) => st(id)?.attributes || {};
    const order = (p) => (PRINTING.has(p.state) ? 0 : p.state === "offline" ? 2 : 1);
    const printers = s.printers.map((id) => {
      const a = h.states[id]?.attributes || {};
      const state = String(h.states[id]?.state ?? "offline").toLowerCase();
      return {
        id,
        name: a.printer || String(a.friendly_name || id).replace(/^Filament Manager:\s*/, ""),
        state: ["running", "idle", "paused", "finished", "failed", "offline"].includes(state) ? state : "offline",
        pct: num(a.mc_percent),
        remaining: num(a.mc_remaining_time),
        file: a.subtask_name || "",
      };
    });
    // The printers printing first, then the others, the offline ones last.
    printers.sort((a, b) => order(a) - order(b));
    const m = {
      s,
      found: found(s),
      pending: { count: count(s.pending), jobs: list(attrs(s.pending).print_jobs) },
      low: { count: count(s.low_stock), threshold: num(attrs(s.low_stock).threshold_pct), spools: list(attrs(s.low_stock).spools).map(parseSpool) },
      unmatched: { count: count(s.unmatched), trays: list(attrs(s.unmatched).trays).map(parseTray) },
      total: { count: count(s.total), by: byMaterial(attrs(s.total).by_material) },
      consumed: { count: count(s.consumed), by: byMaterial(attrs(s.consumed).by_material) },
      last: st(s.last_print) && h.states[s.last_print].state !== "–" ? { name: h.states[s.last_print].state, ...attrs(s.last_print) } : null,
      printers,
      printing: printers.filter((p) => PRINTING.has(p.state)),
      currency: c.currency || h.config?.currency || "EUR",
      manager: c.bambu_inventory ? null : managerPath(h, c),
    };
    if (c.bambu_inventory) {
      const current = st(s.total);
      if (!this._stockCache || this._stockCache.state !== current) this._stockCache = { state: current, stock: bambuStock(current, c) };
      const stock = this._stockCache.stock;
      if (!stock) return { found: false, offline: true };
      Object.assign(m, stock);
    }
    m.colors = materialPalette([...m.total.by, ...m.consumed.by].map(([k]) => k));
    m.color = (k) => m.colors.get(k) ?? materialColor(k);
    m.alerts = m.unmatched.count + m.pending.count + m.low.count + (m.missing?.length || 0);
    m.status = m.unmatched.count ? "alert" : m.pending.count ? "info" : m.low.count ? "warn" : m.printing.length ? "warn" : "ok";
    if (m.missing?.length) m.status = "alert";
    return m;
  }

  _tabs() {
    const c = this._config.tabs;
    const available = this._config.bambu_inventory ? BAMBU_TABS : TABS;
    const want = Array.isArray(c) ? c : c ? [c] : available;
    const out = available.filter((x) => want.includes(x));
    return out.length ? out : available;
  }

  // The tab shown: the one picked, else `default_tab`; "auto" (the default) opens the alerts when there is one,
  // the stock otherwise.
  _currentTab(m) {
    const tabs = this._tabs();
    if (this._tab && tabs.includes(this._tab)) return this._tab;
    const d = this._config.default_tab;
    if (d && d !== "auto" && tabs.includes(d)) return d;
    if (m.alerts && tabs.includes("alerts")) return "alerts";
    return tabs.includes("stock") ? "stock" : tabs[0];
  }

  _render() {
    const m = this._model();
    if (!m.found) {
      const warning = this._config.bambu_inventory ? `Bambu Lab · ${this._t("inventory_unavailable")}` : this._t("no_entity");
      // The AMS trays are local readings: they stay visible while the inventory is unavailable.
      if (m.offline && this._amsUnits().length)
        return `<style>${BASE_STYLE}${FULL_STYLE}</style><ha-card><div class="content"><div class="warning">${esc(warning)}</div>${this._amsPanel()}</div></ha-card>`;
      return `<style>${BASE_STYLE}</style><ha-card><div class="warning">${esc(warning)}</div></ha-card>`;
    }
    const c = this._config;
    const parts = [];
    if (c.show_summary !== false) parts.push(this._summary(m));
    if (c.show_printers !== false) parts.push(...m.printers.filter((p) => c.show_idle_printers !== false || PRINTING.has(p.state)).map((p) => this._printer(p)));
    if (c.show_tabs !== false) parts.push(this._tabsBlock(m));
    return `<style>${BASE_STYLE}${FULL_STYLE}${this._bannerStyle()}</style>
      <ha-card>
        ${this._header(m)}
        <div class="content">${parts.filter(Boolean).join("")}</div>
      </ha-card>`;
  }

  _illustrated() {
    return this._config.illustration !== false;
  }

  _bannerStyle() {
    return this._illustrated() ? BANNER_STYLE : "";
  }

  // What the status pill says: the number of things to check, else the printing, else that all is fine.
  _pill(m) {
    if (m.alerts) return this._t(m.alerts === 1 ? "alert_one" : "alerts", { n: m.alerts });
    if (m.printing.length) return this._t(m.printing[0].state === "paused" ? "paused" : "printing");
    return this._t("all_good");
  }

  _subtitle(m) {
    const locale = this._locale();
    const p = m.printing[0];
    if (p) {
      const pct = p.pct !== null ? ` · ${fmtNum(p.pct, 0, locale)} %` : "";
      const left = p.remaining !== null && p.state === "running" ? ` · ${fmtMinutes(p.remaining, locale)}` : "";
      return `${this._t(p.state === "paused" ? "paused" : "printing")}${pct}${left}`;
    }
    const registered = m.rows?.length ?? m.total.count;
    const spools = this._t(registered === 1 ? "spool_one" : "spools", { n: fmtNum(registered, 0, locale) });
    if (m.rows)
      return `${spools} · ${m.unknown.length ? "≥ " : ""}${massLabel(
        [...m.total.weights.values()].reduce((a, b) => a + b, 0),
        locale,
      )}`;
    return m.low.count ? `${spools} · ${this._t("low_n", { n: fmtNum(m.low.count, 0, locale) })}` : spools;
  }

  _header(m) {
    const c = this._config;
    const status = m.status;
    const pillStatus = m.alerts ? (m.unmatched.count || m.missing?.length ? "alert" : m.pending.count ? "info" : "warn") : m.printing.length ? "warn" : "ok";
    const icon = `<div class="type-icon s-${status}">${svgIcon(ICONS.nozzle)}</div>`;
    const sub = this._subtitle(m);
    const subDiv = sub ? `<div class="sub s-${status}" title="${esc(sub)}">${esc(sub)}</div>` : "";
    const label = this._pill(m);
    const pill = `<span class="chip s-${pillStatus}" title="${esc(label)}" aria-label="${esc(label)}"><span class="dot"></span><span class="chip-text">${esc(label)}</span></span>`;
    const titles = `<div class="titles s-${status}"><div class="trow"><div class="name">${esc(c.title || this._t("card_title"))}</div>${pill}</div>${subDiv}</div>`;
    const zoom = this._zoomButton();
    if (!this._illustrated()) return `<div class="header">${icon}${titles}${zoom}</div>`;
    const night = isNight(this._hass, c) ? " night" : "";
    const p = m.printing[0];
    const progress = p && p.pct !== null ? `<div${p.state === "running" ? ' class="run"' : ""} style="width:${Math.max(0, Math.min(100, p.pct))}%"></div>` : "";
    const art = sceneSvg({
      colors: m.total.by.map(([mat]) => m.color(mat)),
      printing: p?.state === "running",
      low: m.low.count > 0,
      empty: m.consumed.count > 0,
      night: !!night,
    });
    return `
      <div class="banner${night}${zoom ? " zoomable" : ""}"><div class="fc-art">${art}</div><div class="fc-ground">${progress}</div>
        <div class="htext">${icon}${titles}</div>
        ${zoom}
      </div>`;
  }

  _summary(m) {
    const locale = this._locale();
    const tile = (key, value, status, entity, label) => {
      const attrs = entity ? ` clickable" role="button" tabindex="0" data-entity="${esc(entity)}` : "";
      const name = `${label}: ${fmtNum(value, 0, locale)}`;
      const interactive = m.rows && this._config.show_tabs !== false && this._tabs().includes(key === "low" ? "alerts" : "stock");
      const tag = interactive ? "button" : "div";
      return `<${tag} class="tile s-${status}${interactive ? '" type="button" data-action="counter' : attrs}" aria-label="${esc(name)}" data-key="${key}"><span class="badge"></span><span class="v">${esc(fmtNum(value, 0, locale))}</span><span class="k">${esc(label)}</span></${tag}>`;
    };
    const stock = tile("total", m.total.count, "ok", m.s.total, this._t("in_stock")) + tile("low", m.low.count, m.low.count ? "warn" : "idle", m.s.low_stock, this._t("low"));
    if (m.total.weights) {
      const label = this._t("spools_empty");
      const empty = tile("empty", m.consumed.count, "idle", m.s.total, label.charAt(0).toUpperCase() + label.slice(1));
      return `<div class="summary inventory">${stock}${empty}</div>`;
    }
    return `<div class="summary">${stock}${tile(
      "unmatched",
      m.unmatched.count,
      m.unmatched.count ? "alert" : "idle",
      m.s.unmatched,
      this._t("ams"),
    )}${tile("pending", m.pending.count, m.pending.count ? "info" : "idle", m.s.pending, this._t("to_confirm"))}</div>`;
  }

  _printerState(p) {
    return { running: "warn", paused: "warn", finished: "ok", idle: "ok", failed: "alert", offline: "idle" }[p.state];
  }

  _printer(p) {
    const locale = this._locale();
    const status = this._printerState(p);
    const pct = p.pct !== null && PRINTING.has(p.state) ? ` · ${fmtNum(p.pct, 0, locale)} %` : "";
    const stateText = `${this._t(`state_${p.state}`)}${pct}`;
    const left = p.state === "running" && p.remaining !== null ? fmtMinutes(p.remaining, locale) : "";
    const bar = PRINTING.has(p.state) && p.pct !== null ? `<div class="bar"><div style="width:${Math.max(0, Math.min(100, p.pct))}%"></div></div>` : "";
    const file = PRINTING.has(p.state) && p.file ? `<div class="file">${esc(p.file)}</div>` : "";
    return `<div class="tile printer s-${status} clickable" role="button" tabindex="0" data-entity="${esc(p.id)}" aria-label="${esc(`${p.name}: ${stateText}`)}"><span class="badge"></span><div class="pic">${svgIcon(
      ICONS.nozzle,
    )}</div><div class="ptext"><div class="prow"><span class="pn">${esc(p.name)} · <span class="ps">${esc(stateText)}</span></span>${left ? `<span class="pt">${esc(left)}</span>` : ""}</div>${bar}${file}</div></div>`;
  }

  _tabsBlock(m) {
    const tabs = this._tabs();
    const cur = this._currentTab(m);
    const label = (x) => (x === "ams" ? this._t("ams") : x === "alerts" && m.alerts ? `${this._t("tab_alerts")} · ${fmtNum(m.alerts, 0, this._locale())}` : this._t(`tab_${x}`));
    const bar =
      tabs.length > 1
        ? `<div class="tabs" role="tablist">${tabs
            .map(
              (x) =>
                `<button class="tab" role="tab" data-action="tab" data-tab="${x}" aria-selected="${x === cur}" tabindex="${x === cur ? 0 : -1}">${esc(label(x))}</button>`,
            )
            .join("")}</div>`
        : "";
    const body = cur === "alerts" ? this._alertsPanel(m) : cur === "stock" ? this._stockPanel(m) : cur === "ams" ? this._amsPanel() : this._printsPanel(m);
    return `${bar}<div class="panel" role="tabpanel" data-key="panel-${cur}">${body}</div>`;
  }

  _max() {
    return Math.max(1, num(this._config.max_items) ?? DEFAULT_MAX_ITEMS);
  }

  _action(label, status) {
    if (!this._managerPath) return "";
    return `<button class="act s-${status}" data-action="open" data-path="${esc(this._managerPath)}">${esc(label)}</button>`;
  }

  _inventoryAlerts(m) {
    const locale = this._locale();
    const positions = this._locations();
    const sections = [];
    for (const name of m.missing) sections.push(`<div class="fc-issue"><b>${esc(this._t("out_of_stock"))}</b> · ${esc(name)}</div>`);
    if (m.low.count) sections.push(`<b>${esc(this._t("below", { pct: m.low.threshold }))}</b>`);
    for (const [i, { row, pct, grams }] of m.low.spools.entries()) {
      const shades = shadesOf(row);
      const colors = shades.length > 1 ? shades : [shades[0] || "transparent", shades[0] || "transparent"];
      const label = [row.vendor, row.name || row.type].filter(Boolean).join(" ");
      const key = String(row.id ?? `${label}-${i}`);
      const open = this._alertKey === key;
      const location = positions.get(amsUid(row.rfid));
      const info = [fmtGrams(grams, locale), location].filter(Boolean).join(" · ");
      sections.push(`<button type="button" class="fc-alert" data-action="alert-detail" data-key="${esc(key)}" aria-expanded="${open}">
        <span class="fc-swatch" style="--colors:${colors.join(",")}"></span><span>${esc(label)}<small>${esc(info)}</small></span><strong>${esc(fmtNum(pct, Number.isInteger(pct) ? 0 : 1, locale))} %</strong></button>`);
      if (open) sections.push(this._spoolList([row], row.type, locale));
    }
    if (!sections.length) sections.push(`<div class="empty">${svgIcon(ICONS.check)}${esc(this._t("nothing_to_check"))}</div>`);
    const known = new Set(m.rows.map((r) => amsUid(r.rfid)).filter(Boolean));
    const untagged = m.rows.filter((r) => quantity(r.remaining_g) > 0 && !amsUid(r.rfid));
    const unmatched = [];
    for (const u of this._amsUnits())
      for (const id of u.slots) {
        const state = this._hass.states[id],
          a = state?.attributes;
        if (valid(state) && !a.empty && !a.unknown && !known.has(amsUid(a.tray_uuid))) unmatched.push(`${u.parentName} · ${this._config[u.alias] || u.title} · ${a.slot}`);
      }
    if (untagged.length || unmatched.length) {
      const groups = new Map();
      for (const r of untagged) {
        const key = `${r.name || r.type} · ${shadesOf(r).join(" / ") || "?"}`;
        groups.set(key, (groups.get(key) || 0) + 1);
      }
      const lines = [...groups].map(([key, n]) => `<div>${esc(key)} ×${n}</div>`).join("");
      sections.push(`<details class="fc-check"><summary>${esc(this._t("rfid_checks"))} · ${untagged.length + unmatched.length}</summary>
        <b>${esc(this._t("unmatched_ams_slots"))} · ${unmatched.length}</b>${unmatched.map((s) => `<div>${esc(s)}</div>`).join("")}
        <b>${esc(this._t("rfid_none"))} · ${untagged.length}</b>${lines}</details>`);
    }
    return sections.join("");
  }

  _alertsPanel(m) {
    if (m.rows) return this._inventoryAlerts(m);
    this._managerPath = m.manager;
    const locale = this._locale();
    const rows = [];
    const max = this._max();
    const row = (status, name, sub, action, entity) =>
      `<div class="row s-${status}${entity ? ` clickable" role="button" tabindex="0" data-entity="${esc(entity)}` : ""}"><span class="dot"></span><div class="rt"><div class="rn">${esc(name)}</div><div class="rs">${esc(sub)}</div></div>${action}</div>`;
    const trays = m.unmatched.trays.length ? m.unmatched.trays : m.unmatched.count ? [{ printer: "", slot: this._t("ams_trays", { n: m.unmatched.count }), material: "" }] : [];
    const extra = (n, status) => (n > 0 ? `<div class="row s-${status}"><span class="dot"></span><div class="rt"><div class="rs more">${esc(this._t("more_n", { n }))}</div></div></div>` : "");
    for (const tr of trays.slice(0, max)) {
      const name = [this._t("ams"), tr.printer, tr.slot].filter(Boolean).join(" · ");
      const sub = tr.material ? this._t("no_spool_for", { material: tr.material }) : this._t("no_spool");
      rows.push(row("alert", name, sub, this._action(this._t("assign"), "alert"), this._managerPath ? null : m.s.unmatched));
    }
    rows.push(extra(trays.length - max, "alert"));
    const jobs = m.pending.jobs.length ? m.pending.jobs : m.pending.count ? [this._t("prints_n", { n: m.pending.count })] : [];
    for (const job of jobs.slice(0, max)) rows.push(row("info", job, this._t("usage_to_confirm"), this._action(this._t("review"), "info"), this._managerPath ? null : m.s.pending));
    rows.push(extra(jobs.length - max, "info"));
    const spools = m.low.spools.length ? m.low.spools : m.low.count ? [{ name: this._t("spools", { n: m.low.count }), grams: null }] : [];
    const more = (n) => (n > 0 ? `<div class="s-idle"><span class="ln more">${esc(this._t("more_n", { n }))}</span></div>` : "");
    const low = spools
      .slice(0, max)
      .map(
        (sp) =>
          `<div class="s-warn"><span class="dot"></span><span class="ln">${esc(sp.name)}</span>${sp.grams !== null ? `<span class="lv strong">${esc(fmtGrams(sp.grams, locale))}</span>` : ""}</div>`,
      )
      .join("") + more(spools.length - max);
    if (low) {
      const head = m.low.threshold !== null ? `<div class="head"><b>${esc(this._t("below", { pct: fmtNum(m.low.threshold, 0, locale) }))}</b><span></span></div>` : "";
      rows.push(`<div class="low-block">${head}<div class="lines${m.s.low_stock ? ` clickable" role="button" tabindex="0" data-entity="${esc(m.s.low_stock)}` : ""}">${low}</div></div>`);
    }
    if (!rows.join("")) return `<div class="empty">${svgIcon(ICONS.check)}<span>${esc(this._t("nothing_to_check"))}</span></div>`;
    return rows.join("");
  }

  _amsUnits() {
    const units = discoverAMS(this._hass);
    return this._config.ams_printer ? units.filter((u) => u.parent === this._config.ams_printer) : units;
  }

  _amsPanel() {
    const units = this._amsUnits();
    const states = this._hass.states;
    const locale = this._locale();
    if (!units.length) return `<div class="empty">${esc(this._t("no_ams"))}</div>`;
    const byTag = new Map();
    for (const row of this._stockCache?.stock?.rows || []) {
      const key = amsUid(row.rfid);
      if (key) byTag.set(key, byTag.has(key) ? null : row);
    }
    const measure = (id) => {
      const state = states[id];
      const n = num(state?.state);
      return n === null ? "—" : `${fmtNum(n, 1, locale)} ${state.attributes.unit_of_measurement || ""}`;
    };
    const multi = new Set(units.map((u) => u.parent)).size > 1;
    return units
      .map(({ title, parentName, slots, metrics, alias }) => {
        let details = "";
        const drying = states[metrics.dry]?.state;
        const left = states[metrics.left];
        const remaining = num(left?.state);
        const time = remaining > 0 ? fmtMinutes(remaining * ({ h: 60, min: 1, s: 1 / 60 }[left.attributes.unit_of_measurement] ?? 1), locale) : "";
        const status = drying === "on" ? [this._t("drying_on"), time].filter(Boolean).join(" · ") : drying === "off" ? this._t("drying_off") : "—";
        const buttons = slots
          .map((id) => {
            const state = states[id];
            const a = state?.attributes || {};
            const slot = a.slot ?? amsTray.exec(id)?.[3] ?? "—";
            const present = valid(state) && !a.empty && !a.unknown;
            const row = present && byTag.get(amsUid(a.tray_uuid));
            const active = present && a.active === true;
            const color = [row?.color, a.color].find((v) => /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v)) || "transparent";
            const material = present ? row?.type || a.type || this._t("spool_unidentified") : this._t(!valid(state) ? "slot_unavailable" : a.empty ? "slot_empty" : "spool_unidentified");
            const reading = row ? spoolReading(row) : null;
            const { grams, pct } =
              reading?.grams != null
                ? reading
                : spoolReading({
                    remaining_g: a.remaining_weight_g,
                    total_g: a.tray_weight,
                    remaining_pct: a.remain_enabled === false ? null : a.remain,
                  });
            const mass = present ? fmtGrams(grams, locale) : "—";
            const percent = present && pct !== null && pct >= 0 && pct <= 100 ? `${fmtNum(pct, 0, locale)} %` : "—";
            const open = present && this._amsSlot === id;
            if (open)
              details = row
                ? this._spoolList([reading.grams === null ? { ...row, remaining_g: grams, remaining_pct: pct, total_g: a.tray_weight } : row], material, locale)
                : `<div class="spool-data">${esc(a.name || material)} · ${esc(this._t("rfid_no_match"))}</div>`;
            const badge = active ? this._t("tray_active") : present && a.in_extruder ? this._t("tray_loaded") : "";
            return `<button type="button" class="ams-slot${active ? " loaded" : ""}" data-action="ams-slot" data-slot="${esc(id)}" aria-expanded="${open}" ${present ? "" : "disabled"}>
          <small>${esc(slot)}${badge ? ` · ${esc(badge)}` : ""}</small>
          <span class="reel" style="--fil:${present ? color : "transparent"}"></span><b>${esc(material)}</b><span>${esc(mass)}</span>
          ${present && pct !== null ? `<span class="fc-meter"><i style="width:${pct}%"></i></span>` : ""}<small>${esc(percent)}</small></button>`;
          })
          .join("");
        return `<section class="ams-unit"><div class="ams-head"><b>${esc((multi ? parentName + " · " : "") + (this._config[alias] || title))}</b><span><ha-icon icon="mdi:thermometer"></ha-icon>${esc(measure(metrics.temp))} · <ha-icon icon="mdi:water-percent"></ha-icon>${esc(measure(metrics.rh))}</span></div>
        <div class="ams-slots${slots.length === 1 ? " single" : ""}">${buttons}</div>${details}
        <div class="ams-dry${drying === "on" ? " fc-running" : ""}"><span><ha-icon icon="mdi:heat-wave"></ha-icon> ${esc(this._t("drying"))}</span><b>${esc(status)}</b></div></section>`;
      })
      .join("");
  }

  _locations() {
    const locations = new Map();
    const units = this._amsUnits();
    const multi = new Set(units.map((u) => u.parent)).size > 1;
    for (const unit of units)
      for (const id of unit.slots) {
        const state = this._hass.states[id];
        if (!valid(state)) continue;
        const a = state.attributes;
        const key = amsUid(a.tray_uuid);
        if (a.empty || a.unknown || !key) continue;
        const location = `${multi ? unit.parentName + " · " : ""}${this._config[unit.alias] || unit.title} · ${a.slot}`;
        locations.set(key, locations.has(key) ? null : location);
      }
    return locations;
  }

  _spoolList(rows, type, locale) {
    const locations = this._locations();
    return `<section class="spool-list" aria-live="polite">${rows
      .map((row, i) => {
        const { grams, full, pct } = spoolReading(row);
        const known = pct !== null && pct >= 0 && pct <= 100;
        const level = known ? `<div class="level"><span style="width:${pct}%;${pct < stockThreshold(this._config) ? "background:var(--warning-color,#ed9500)" : ""}"></span></div>` : "";
        const mass = `${fmtGrams(grams < 0 ? null : grams, locale)} / ${fmtGrams(full > 0 ? full : null, locale)}`;
        const name = [row.vendor, row.name || row.type || type].filter(Boolean).join(" ");
        const location = locations.get(amsUid(row.rfid)) || `${this._t("ams")} —`;
        const tag = this._t(amsUid(row.rfid) ? "rfid_detected" : "rfid_none");
        return `<article><div class="spool-info"><b>${rows.length > 1 ? `${i + 1}. ` : ""}${esc(name)}</b><strong>${known ? esc(fmtNum(pct, Number.isInteger(pct) ? 0 : 1, locale)) + " %" : "—"}</strong></div>${level}<div class="spool-info spool-data"><span>${esc(mass)}</span><span>${esc(location)}</span></div><small>${esc(tag)} · ${esc(row.color || "—")}</small></article>`;
      })
      .join("")}</section>`;
  }

  _inventoryPanel(m) {
    const locale = this._locale();
    const compact = this._config.compact_stock !== false;
    const locations = this._locations();
    const link = (action, key, label) => `<button type="button" class="fc-link" data-action="${action}" data-key="${esc(key)}">${esc(label)}</button>`;
    if (this._stockMode === "empty" || this._stockMode === "unknown") {
      const empty = this._stockMode === "empty";
      const rows = empty ? m.depleted : m.unknown;
      return (
        link("counter", "total", `‹ ${this._t("all_materials")}`) +
        `<b>${esc(this._t(empty ? "spools_empty" : "weight_unknown"))} · ${rows.length}</b>` +
        (rows.length ? this._spoolList(rows, "", locale) : esc(this._t("no_spools_here")))
      );
    }
    const groups = new Map(m.total.by);
    const empty = new Map(m.consumed.by);
    for (const type of empty.keys()) if (!groups.has(type)) groups.set(type, 0);
    const parts = [];
    if (m.unknown.length) parts.push(link("counter", "unknown", `${this._t("weight_unknown")} · ${m.unknown.length}`));
    if (!groups.size) return parts.join("") || `<div class="empty">${esc(this._t("no_spools"))}</div>`;
    const weight = (g) => massLabel(g, locale);
    const split = m.total.by.map(([type, n]) => `<div style="flex:${n};background:${m.color(type)}" title="${esc(type)} · ${n}"></div>`).join("");
    if (split)
      parts.push(
        `<div class="tile"><div class="head"><b>${esc(this._t("in_stock_by_material"))}</b><span>${esc(this._t("spools", { n: m.total.count }))}</span></div><div class="split">${split}</div></div>`,
      );
    const first = m.total.by[0]?.[0];
    for (const [type, n] of groups) {
      const open = this._expanded.get(type) ?? (!compact || type === first);
      const items = [...(m.total.swatches.get(type)?.values() || [])].sort((a, b) => b.count - a.count || b.grams - a.grams);
      const more = compact && items.length > 6;
      const full = !more || this._showAll.has(type);
      const info = [this._t("n_in_stock", { n }), empty.has(type) ? this._t("n_empty", { n: empty.get(type) }) : ""].filter(Boolean).join(" · ");
      const head = `<button type="button" class="fc-material" data-action="material" data-key="${esc(type)}" aria-expanded="${open}">
        <span style="background:${m.color(type)}"></span><span><b>${esc(type)}</b><small>${esc(info)}</small></span><strong>${esc(weight(m.total.weights.get(type) ?? 0))}</strong>
        <ha-icon icon="mdi:chevron-${open ? "up" : "down"}"></ha-icon></button>`;
      let inner = "";
      if (open && items.length) {
        inner = `<div class="shade-grid">${items
          .slice(0, full ? items.length : 6)
          .map(({ key, shades, count, grams, rows }) => {
            const colors = shades.length > 1 ? shades : [shades[0] || "transparent", shades[0] || "transparent"];
            const token = JSON.stringify([type, key]);
            const selected = this._shade === token;
            const positions = rows.map((r) => locations.get(amsUid(r.rfid))).filter(Boolean);
            const ranges = [...new Set(rows.map((r) => r.name || type))];
            const label = esc([type, key, `×${count}`, weight(grams), ...ranges, ...positions].join(" · "));
            const button = `<button type="button" class="shade${positions.length ? " in-ams" : ""}" data-action="shade" data-shade="${esc(token)}" aria-expanded="${selected}" aria-label="${label}" title="${label}">
            <span class="sample" style="--shade:linear-gradient(120deg,${colors.join(",")})">${shades.length ? "" : "?"}</span><b>×${count}</b><span class="mass">${esc(weight(grams))}</span></button>`;
            if (!selected) return button;
            const filter = ranges.includes(this._range) ? this._range : "";
            const choices =
              ranges.length < 2
                ? ""
                : `<div class="fc-actions" role="group" aria-label="${esc(this._t("product_range"))}">${["", ...ranges].map((r) => `<button type="button" class="fc-filter" data-action="range" data-key="${esc(r)}" aria-pressed="${filter === r}">${esc(r || this._t("all_ranges"))}</button>`).join("")}</div>`;
            const detail = this._spoolList(
              rows.filter((r) => !filter || (r.name || type) === filter),
              type,
              locale,
            );
            return button + `<div class="fc-detail">${link("close-shade", type, `${type} · ${key}   × ${this._t("close")}`)}${choices}${detail}</div>`;
          })
          .join("")}</div>`;
        if (more) inner += link("all-colors", type, full ? this._t("show_fewer_colors") : this._t("show_all_colors", { n: items.length }));
      } else if (open)
        inner = this._spoolList(
          m.depleted.filter((r) => (r.type || "—") === type),
          type,
          locale,
        );
      parts.push(`<section class="fc-group" data-key="${esc(type)}">${head}${inner}</section>`);
    }
    return parts.join("");
  }

  _stockPanel(m) {
    if (m.rows) return this._inventoryPanel(m);
    this._managerPath = m.manager;
    const locale = this._locale();
    const empty = new Map(m.consumed.by);
    const mats = [...m.total.by.map(([k]) => k), ...m.consumed.by.map(([k]) => k).filter((k) => !m.total.by.some(([x]) => x === k))];
    if (!mats.length && !m.total.count) return `<div class="empty">${svgIcon(ICONS.check)}<span>${esc(this._t("no_spools"))}</span></div>`;
    const inStock = new Map(m.total.by);
    // Many materials: the most stocked ones by name, the rest gathered in one "others" segment and row.
    const max = this._max();
    const shown = mats.slice(0, mats.length > max ? max - 1 : max);
    const rest = mats.slice(shown.length);
    const sum = (map, keys) => keys.reduce((n, k) => n + (map.get(k) ?? 0), 0);
    const restStock = sum(inStock, rest);
    const segs = m.total.by.filter(([k]) => shown.includes(k));
    const split = m.total.by.length
      ? `<div class="split">${segs.map(([k, v]) => `<div style="flex:${v};background:${m.color(k)}" title="${esc(`${k} · ${v}`)}"></div>`).join("")}${
          restStock ? `<div style="flex:${restStock};background:${OTHERS_COLOR}" title="${esc(this._t("others_n", { n: rest.length }))}"></div>` : ""
        }</div>`
      : "";
    const head = `<div class="head"><b>${esc(this._t("in_stock_by_material"))}</b><span>${esc(this._t(m.total.count === 1 ? "spool_one" : "spools", { n: fmtNum(m.total.count, 0, locale) }))}</span></div>`;
    const line = (dot, name, stock, emptyN) =>
      `<div><span class="dot" style="background:${dot}"></span><span class="ln"><b>${esc(name)}</b></span><span class="lv">${esc(
        this._t("n_in_stock", { n: fmtNum(stock, 0, locale) }),
      )}</span><span class="le">${esc(this._t("n_empty", { n: fmtNum(emptyN, 0, locale) }))}</span></div>`;
    const lines =
      shown.map((k) => line(m.color(k), k, inStock.get(k) ?? 0, empty.get(k) ?? 0)).join("") +
      (rest.length ? line(OTHERS_COLOR, this._t("others_n", { n: rest.length }), restStock, sum(empty, rest)) : "");
    const open = this._managerPath ? `<div>${this._action(this._t("open_manager"), "info")}</div>` : "";
    return `<div class="tile${m.s.total ? ` clickable" role="button" tabindex="0" data-entity="${esc(m.s.total)}` : ""}">${head}${split}</div>${lines ? `<div class="lines">${lines}</div>` : ""}${open}`;
  }

  _days() {
    return Math.max(1, Math.min(31, num(this._config.days) ?? DEFAULT_DAYS));
  }

  // The prints of the last days, read from the history of the last print sensor (its state is the name of the last
  // finished print, its attributes its figures): [{ name, printer, finished, success, grams, cost, kwh, duration,
  // materials }], newest first, one per finished print. null until loaded.
  _prints(m) {
    const id = m.s.last_print;
    if (!id) return [];
    const now = this._now();
    const days = this._days();
    const key = `${id}|${days}`;
    const fresh = this._history && this._history.key === key && now - this._history.at < HISTORY_TTL;
    if (!fresh && !this._historyLoading) this._loadHistory(id, key, days, now);
    const seen = new Map();
    const add = (name, a) => {
      const finished = Date.parse(a?.finished_at);
      if (!name || name === "–" || !Number.isFinite(finished)) return;
      // One print per end time and printer: a print renamed in the add-on afterwards is still one print (its last name).
      seen.set(`${finished}|${a.printer || ""}`, {
        name,
        printer: a.printer || "",
        finished,
        success: a.success !== false,
        grams: num(a.total_grams),
        cost: num(a.total_cost),
        kwh: num(a.energy_kwh),
        duration: num(a.duration_seconds),
        materials: list(a.materials),
      });
    };
    for (const e of this._history?.key === key ? this._history.rows : []) add(e.s ?? e.state, e.a ?? e.attributes);
    if (m.last) add(m.last.name, m.last);
    return [...seen.values()].sort((a, b) => b.finished - a.finished);
  }

  _loadHistory(id, key, days, now) {
    if (typeof this._hass.callWS !== "function") return;
    this._historyLoading = true;
    Promise.resolve(
      this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(now - days * 86400000).toISOString(),
        end_time: new Date(now + 60000).toISOString(),
        entity_ids: [id],
        minimal_response: false,
        no_attributes: false,
        significant_changes_only: false,
      }),
    )
      .then(
        (data) => {
          this._history = { key, at: now, rows: data?.[id] || [] };
        },
        () => {
          // A failed read keeps what was read before; a first read that fails shows the last print alone.
          this._history = this._history?.key === key ? { ...this._history, at: now } : { key, at: now, rows: [] };
        },
      )
      .finally(() => {
        this._historyLoading = false;
        this._update();
      });
  }

  _printsPanel(m) {
    const locale = this._locale();
    const tz = this._tz();
    const now = this._now();
    const prints = this._prints(m);
    const last = prints[0];
    if (!last) return `<div class="empty">${svgIcon(ICONS.prints)}<span>${esc(this._t("no_prints"))}</span></div>`;
    const status = last.success ? "ok" : "alert";
    const dur = last.duration !== null ? fmtMinutes(last.duration / 60, locale) : "—";
    const fig = (v, k, cls = "") => `<div><div class="v">${esc(v)}</div><div class="k${cls}">${esc(k)}</div></div>`;
    const lastTile = `<div class="tile last s-${status}${m.s.last_print ? ` clickable" role="button" tabindex="0" data-entity="${esc(m.s.last_print)}` : ""}"><div class="lk">${esc(
      [this._t("last_print"), last.printer].filter(Boolean).join(" · "),
    )}</div><div class="lt">${esc(last.name)}</div><div class="figs">${fig(fmtGrams(last.grams, locale), last.materials.join(", ") || this._t("filament"))}${fig(
      fmtMoney(last.cost, m.currency, locale),
      this._t("cost"),
    )}${fig(last.kwh !== null ? fmtNum(last.kwh, 2, locale) : "—", "kWh")}${fig(dur, this._t(last.success ? "finished" : "failed"), " st")}</div></div>`;
    // Totals and grams per day over the window.
    const days = this._days();
    const keys = Array.from({ length: days }, (_, i) => dayKey(now - (days - 1 - i) * 86400000, tz));
    const perDay = new Map(keys.map((k) => [k, 0]));
    let grams = 0;
    let cost = 0;
    let kwh = 0;
    for (const p of prints) {
      const k = dayKey(p.finished, tz);
      if (!perDay.has(k)) continue;
      perDay.set(k, perDay.get(k) + (p.grams ?? 0));
      grams += p.grams ?? 0;
      cost += p.cost ?? 0;
      kwh += p.kwh ?? 0;
    }
    const peak = Math.max(...perDay.values());
    const bars = keys
      .map((k, i) => {
        const v = perDay.get(k);
        const h = peak > 0 && v > 0 ? Math.max(6, Math.round((v / peak) * 100)) : 0;
        return `<div class="${i === keys.length - 1 ? "today" : ""}${v > 0 ? "" : " none"}" style="height:${h ? `${h}%` : "2px"}" title="${esc(fmtGrams(v, locale))}"></div>`;
      })
      .join("");
    const labels = days <= 14 ? `<div class="days">${keys.map((k) => `<span>${esc(fmtWeekday(k, locale))}</span>`).join("")}</div>` : "";
    const totals = [fmtGrams(grams, locale), fmtMoney(cost, m.currency, locale), `${fmtNum(kwh, 1, locale)} kWh`].join(" · ");
    const week = `<div class="tile"><div class="head"><b>${esc(this._t("last_days", { n: days }))}</b><span>${esc(totals)}</span></div><div class="chart">${bars}</div>${labels}</div>`;
    // A print whose usage is not confirmed yet has no grams nor cost: it says so instead.
    const waiting = (p) => !p.grams && m.pending.jobs.includes(p.name);
    const older = prints
      .slice(1, 1 + this._max())
      .map((p) => {
        const st = waiting(p) ? "info" : p.success ? "ok" : "alert";
        const name = st === "alert" ? `${p.name} · ${this._t("failed").toLowerCase()}` : p.name;
        const figs = waiting(p) ? this._t("to_confirm") : [fmtGrams(p.grams, locale), p.cost !== null ? fmtMoney(p.cost, m.currency, locale) : null].filter(Boolean).join(" · ");
        return `<div class="s-${st}"><span class="dot"></span><span class="ln">${esc(name)}</span><span class="lv${st === "info" ? " strong" : ""}">${esc(figs)}</span><span class="le">${esc(
          fmtWhen(p.finished, now, tz, locale),
        )}</span></div>`;
      })
      .join("");
    return `${lastTile}${week}${older ? `<div class="lines">${older}</div>` : ""}`;
  }
}

// The mini card is the banner of the full card alone: its detail button (top right, `zoom: false` removes it)
// switches it to the full card's content and back, and a click anywhere else on the page brings the compact view back.
export class FilamentMiniCard extends FilamentCard {
  constructor() {
    super();
    this._unzoom = watchOutside(this, () => {
      if (this._zoomed) this._setZoom(false);
    });
  }

  static getConfigElement() {
    return document.createElement("filament-mini-card-editor");
  }

  connectedCallback() {
    super.connectedCallback();
    this._unzoom.on();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unzoom.off();
    // Back to the compact view once off the screen.
    this._zoomed = false;
  }

  getCardSize() {
    return this._zoomed ? super.getCardSize() : 2;
  }

  getGridOptions() {
    return { ...(this._zoomed ? super.getGridOptions() : { columns: 6, min_columns: 3 }), rows: "auto" };
  }

  _zoomButton() {
    if (this._config.zoom === false) return "";
    const z = this._zoomed;
    const label = esc(this._t(z ? "zoom_out" : "zoom_in"));
    return `<button class="zoom" data-action="zoom" title="${label}" aria-label="${label}">${svgIcon(z ? ICONS.collapse : ICONS.expand)}</button>`;
  }

  _setZoom(on) {
    this._zoomed = on;
    this._update();
    // getCardSize()/getGridOptions() changed: the view re-measures the card.
    this.dispatchEvent(new CustomEvent("iron-resize", { bubbles: true, composed: true }));
  }

  _toggleZoom(ev) {
    this._setZoom(!this._zoomed);
    if (ev.detail === 0) this.shadowRoot.querySelector(".zoom")?.focus({ preventScroll: true });
  }

  _render() {
    if (this._zoomed) return super._render();
    const m = this._model();
    if (!m.found) return super._render();
    // The banner alone; with the classic header, the header alone (its subtitle says the same).
    const style = this._illustrated() ? `${BASE_STYLE}${MINI_STYLE}${BANNER_STYLE}` : `${BASE_STYLE}${MINI_STYLE}.header { padding-bottom: 12px; }`;
    return `<style>${style}</style>
      <ha-card>
        ${this._header(m)}
      </ha-card>`;
  }
}
