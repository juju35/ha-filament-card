// ---------------------------------------------------------------------------
// Visual editors (ha-form)
// ---------------------------------------------------------------------------
import { LANGUAGES, TABS } from "./core.js";
import { inventoryOptions } from "./entity-discovery.js";
import { lang, t } from "./helpers.js";

export const DEFAULTS = {
  illustration: true,
  illustration_theme: "auto",
  show_title: true,
  show_subtitle: true,
  show_summary: true,
  show_printers: true,
  show_idle_printers: true,
  show_tabs: true,
  zoom: true,
  default_tab: "auto",
  tabs: TABS,
  days: 7,
  max_items: 5,
};

export class FilamentCardEditor extends HTMLElement {
  static get toggles() {
    return ["illustration", "show_title", "show_subtitle", "show_summary", "show_printers", "show_idle_printers", "show_tabs"];
  }

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  _label(name) {
    if (name === "bambu_inventory") return "Bambu Lab – Filament Inventory";
    return t(this._hass, this._config, name);
  }

  _schema() {
    const tr = (k) => t(this._hass, this._config, k);
    return [
      { name: "title", selector: { text: {} } },
      {
        name: "bambu_inventory",
        selector: { select: { mode: "dropdown", options: [{ value: "", label: "Filament Manager" }, ...inventoryOptions(this._hass)] } },
      },
      { type: "grid", name: "", schema: this.constructor.toggles.map((name) => ({ name, selector: { boolean: {} } })) },
      {
        name: "illustration_theme",
        selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: tr(`theme_${value}`) })) } },
      },
      // The mini card too: its detail button shows the full card's content with this same configuration.
      {
        name: "tabs",
        selector: { select: { multiple: true, mode: "list", options: TABS.map((value) => ({ value, label: tr(`tab_${value}`) })) } },
      },
      {
        name: "default_tab",
        selector: { select: { mode: "dropdown", options: ["auto", ...TABS].map((value) => ({ value, label: tr(value === "auto" ? "tab_auto" : `tab_${value}`) })) } },
      },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "days", selector: { number: { min: 1, max: 31, mode: "box" } } },
          { name: "max_items", selector: { number: { min: 1, max: 20, mode: "box" } } },
        ],
      },
      { name: "printers", selector: { entity: { domain: "sensor", multiple: true } } },
      { name: "manager_path", selector: { text: {} } },
      { name: "currency", selector: { text: {} } },
      { name: "language", selector: { select: { mode: "dropdown", options: [{ value: "", label: tr("lang_auto") }, ...LANGUAGES.map(([value, label]) => ({ value, label }))] } } },
    ];
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        this._config = cleanConfig({ ...ev.detail.value });
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    const data = { ...DEFAULTS, ...this._config };
    this._form.hass = this._hass;
    if (this._dataFor !== this._config) {
      this._dataFor = this._config;
      this._form.data = data;
    }
    // The schema carries translated labels: it is set again when they change too, e.g. once the language's translations
    // have loaded after a first render in English, with new label functions so that the field names follow.
    const schema = this._schema();
    const key = JSON.stringify([lang(this._hass, this._config), schema, this._label("title"), this._label("zoom")]);
    if (this._schemaKey !== key) {
      this._schemaKey = key;
      this._form.computeLabel = (s) => this._label(s.name);
      this._form.computeHelper = (s) => (["zoom", "manager_path", "printers", "days"].includes(s.name) ? t(this._hass, this._config, `${s.name}_helper`) : undefined);
      this._form.schema = schema;
    }
  }
}

// Keeps the YAML minimal: no empty value, no option left at its default. `entities` (YAML only) is kept as given.
export const cleanConfig = (value) => {
  const config = { ...value };
  for (const [k, v] of Object.entries(config)) {
    if (k === "entities") continue;
    if (v === "" || v === undefined || v === null || (Array.isArray(v) && !v.length) || (k in DEFAULTS && JSON.stringify(v) === JSON.stringify(DEFAULTS[k]))) delete config[k];
  }
  return config;
};

// The full card's options too: the detail button shows the full card's content with this same configuration.
export class FilamentMiniCardEditor extends FilamentCardEditor {
  static get toggles() {
    return ["illustration", "show_title", "show_subtitle", "zoom", "show_summary", "show_printers", "show_idle_printers", "show_tabs"];
  }
}
