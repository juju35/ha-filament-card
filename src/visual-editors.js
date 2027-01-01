// ---------------------------------------------------------------------------
// Visual editors (ha-form)
// ---------------------------------------------------------------------------
import { BAMBU_TABS, LANGUAGES, TABS } from "./core.js";
import { discoverAMS, inventoryOptions } from "./entity-discovery.js";
import { asList, lang, list, shadeName, t } from "./helpers.js";

export const DEFAULTS = {
  low_threshold: 10,
  compact_stock: true,
  illustration: true,
  animations: true,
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
    return ["illustration", "animations", "show_title", "show_subtitle", "show_summary", "show_printers", "show_idle_printers", "show_tabs"];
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
    if (name.startsWith("ams_name_")) {
      const unit = discoverAMS(this._hass).find((u) => u.alias === name);
      if (unit) return `${t(this._hass, this._config, "ams_name")} · ${unit.parentName} · ${unit.title}`;
    }
    return t(this._hass, this._config, name);
  }

  _schema() {
    const tr = (key) => t(this._hass, this._config, key === "tab_ams" ? "ams" : key);
    const inventory = this._config.bambu_inventory;
    const tabs = inventory ? BAMBU_TABS : TABS;
    // The printer rows belong to the add-on: an inventory sensor has none.
    const toggles = this.constructor.toggles.filter((name) => !inventory || !name.includes("printers"));
    if (inventory) toggles.push("compact_stock");
    const sources = inventoryOptions(this._hass).slice();
    // A sensor of the YAML that is not (yet) discovered stays selectable.
    if (inventory && !sources.some((option) => option.value === inventory)) sources.push({ value: inventory, label: inventory });
    return [
      { name: "title", selector: { text: {} } },
      { name: "bambu_inventory", selector: { select: { mode: "dropdown", options: [{ value: "", label: "Filament Manager" }, ...sources] } } },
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
      ...(inventory ? this._inventoryFields(inventory, tr) : this._managerFields()),
      { name: "language", selector: { select: { mode: "dropdown", options: [{ value: "", label: tr("lang_auto") }, ...LANGUAGES.map(([value, label]) => ({ value, label }))] } } },
    ];
  }

  // The options of the Filament Manager add-on.
  _managerFields() {
    return [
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
    ];
  }

  // The options of a Bambu Lab inventory sensor: the stock alerts, the watches, then the AMS printer and names.
  _inventoryFields(inventory, tr) {
    const rows = list(this._hass.states[inventory]?.attributes?.spools).filter((row) => row?.type);
    // The values of the inventory, plus the ones already in the YAML (a watch on a color not in stock stays listed).
    const watch = (name, values) => ({
      name,
      selector: {
        select: {
          multiple: true,
          mode: "dropdown",
          options: [...new Set([...values, ...asList(this._config[name])])].sort().map((value) => ({ value, label: value })),
        },
      },
    });
    const units = discoverAMS(this._hass);
    const printers = [...new Map(units.map((unit) => [unit.parent, unit.parentName]))].map(([value, label]) => ({ value, label }));
    const shown = units.filter((unit) => !this._config.ams_printer || unit.parent === this._config.ams_printer);
    const choosePrinter = printers.length > 1 || this._config.ams_printer;
    return [
      { name: "low_threshold", selector: { number: { min: 1, max: 100, step: 1, mode: "box", unit_of_measurement: "%" } } },
      watch(
        "watch_materials",
        rows.map((row) => row.type),
      ),
      watch("watch_colors", rows.map(shadeName)),
      ...(choosePrinter ? [{ name: "ams_printer", selector: { select: { mode: "dropdown", options: [{ value: "", label: tr("all_printers") }, ...printers] } } }] : []),
      ...shown.map((unit) => ({ name: unit.alias, selector: { text: {} } })),
    ];
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        const next = cleanConfig({ ...ev.detail.value });
        // Switching the source: only the tabs both sources have are kept ("ams" and "prints" are not shared).
        if (Boolean(next.bambu_inventory) !== Boolean(this._config.bambu_inventory)) {
          if (next.tabs) next.tabs = list(next.tabs).filter((tab) => ["alerts", "stock"].includes(tab));
          if (!next.tabs?.length) delete next.tabs;
          if (["ams", "prints"].includes(next.default_tab)) delete next.default_tab;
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
    if (k === "tabs" && JSON.stringify(v) === JSON.stringify(BAMBU_TABS)) delete config[k];
    if (v === "" || v === undefined || v === null || (Array.isArray(v) && !v.length) || (k in DEFAULTS && JSON.stringify(v) === JSON.stringify(DEFAULTS[k]))) delete config[k];
  }
  return config;
};

// The full card's options too: the detail button shows the full card's content with this same configuration.
export class FilamentMiniCardEditor extends FilamentCardEditor {
  static get toggles() {
    return ["illustration", "animations", "show_title", "show_subtitle", "zoom", "show_summary", "show_printers", "show_idle_printers", "show_tabs"];
  }
}
