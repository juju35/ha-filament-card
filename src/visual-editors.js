// ---------------------------------------------------------------------------
// Visual editors (ha-form)
// ---------------------------------------------------------------------------
import { BAMBU_TABS, LANGUAGES, TABS } from "./core.js";
import { discoverAMS, inventoryOptions } from "./entity-discovery.js";
import { lang, list, shadeName, t } from "./helpers.js";

export const DEFAULTS = {
  low_threshold: 10,
  compact_stock: true,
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
    if (name.startsWith("ams_name_")) {
      const u = discoverAMS(this._hass).find(unit=>unit.alias===name);
      if (u) return `${t(this._hass,this._config,"fcAMS")} · ${u.parentName} · ${u.title}`;
    }
    return t(this._hass, this._config, name);
  }

  _schema() {
    const id = this._config.bambu_inventory;
    const tabs = id ? BAMBU_TABS : TABS;
    const toggles = this.constructor.toggles.filter(k=>!id || !k.includes("printers"));
    if (id) toggles.push("compact_stock");
    const options = inventoryOptions(this._hass).slice();
    const units = id ? discoverAMS(this._hass) : [];
    const parents = [...new Map(units.map(u=>[u.parent,u.parentName]))].map(([value,label])=>({value,label}));
    if (id && !options.some(o=>o.value===id)) options.push({value:id,label:id});
    const rows = id ? list(this._hass.states[id]?.attributes?.spools).filter(r=>r?.type) : [];
    const multi = (name,values) => ({name,selector:{select:{multiple:true,mode:"dropdown",
      options:[...new Set([...values,...list(this._config[name])])].sort().map(value=>({value,label:value}))}}});
    const tr = (k) => k === "tab_ams" ? "AMS" : t(this._hass, this._config, k);
    return [
      { name: "title", selector: { text: {} } },
      { name: "bambu_inventory", selector: { select: { mode: "dropdown", options: [
        { value: "", label: "Filament Manager" }, ...options,
      ] } } },
      { type: "grid", name: "", schema: toggles.map((name) => ({ name, selector: { boolean: {} } })) },
      {
        name: "illustration_theme",
        selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: tr(`theme_${value}`) })) } },
      },
      // The mini card too: its detail button shows the full card's content with this same configuration.
      {
        name: "tabs",
        selector: { select: { multiple: true, mode: "list", options: tabs.map((value) => ({ value, label: tr(`tab_${value}`) })) } },
      },
      {
        name: "default_tab",
        selector: { select: { mode: "dropdown", options: ["auto", ...tabs].map((value) => ({ value, label: tr(value === "auto" ? "tab_auto" : `tab_${value}`) })) } },
      },
      ...(id ? [
        {name:"low_threshold",selector:{number:{min:1,max:100,step:1,mode:"box",unit_of_measurement:"%"}}},
        multi("watch_materials",rows.map(r=>r.type)),
        multi("watch_colors",rows.map(shadeName)),
        ...(parents.length>1 || this._config.ams_printer ? [{name:"ams_printer",selector:{select:{mode:"dropdown",options:[{value:"",label:tr("fcAllPrinters")},...parents]}}}] : []),
        ...units.filter(u=>!this._config.ams_printer||u.parent===this._config.ams_printer).map(u=>({name:u.alias,selector:{text:{}}})),
      ] : [{
        type: "grid",
        name: "",
        schema: [
          { name: "days", selector: { number: { min: 1, max: 31, mode: "box" } } },
          { name: "max_items", selector: { number: { min: 1, max: 20, mode: "box" } } },
        ],
      },
      { name: "printers", selector: { entity: { domain: "sensor", multiple: true } } },
      { name: "manager_path", selector: { text: {} } },
      { name: "currency", selector: { text: {} } }]),
      { name: "language", selector: { select: { mode: "dropdown", options: [{ value: "", label: tr("lang_auto") }, ...LANGUAGES.map(([value, label]) => ({ value, label }))] } } },
    ];
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        const next = cleanConfig({ ...ev.detail.value });
        if (!!next.bambu_inventory !== !!this._config.bambu_inventory) {
          if (next.tabs) next.tabs = list(next.tabs).filter(k=>["alerts","stock"].includes(k));
          if (!next.tabs?.length) delete next.tabs;
          if (["ams","prints"].includes(next.default_tab)) delete next.default_tab;
        }
        this._config = next;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    const data = { ...DEFAULTS, tabs: this._config.bambu_inventory ? BAMBU_TABS : TABS, ...this._config };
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
    if (k === "tabs" && JSON.stringify(v)===JSON.stringify(BAMBU_TABS)) delete config[k];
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
