// ---------------------------------------------------------------------------
// Entity discovery
// ---------------------------------------------------------------------------
import { PREFIX, PRINTER_RE, SENSORS } from "./core.js";
import { num } from "./helpers.js";

// Translated and renamed inventory sensors need not have a predictable entity ID.
export const inventoryOptions = (hass) =>
  Object.entries(hass?.states ?? {})
    .filter(([id, state]) => {
      const rows = state?.attributes?.spools;
      if (!id.startsWith("sensor.") || !Array.isArray(rows) || num(state.state) !== rows.length) return false;
      const platform = hass.entities?.[id]?.platform;
      if (platform && platform !== "bambu_lab") return false;
      return rows.length
        ? rows.some((row) => row?.type && "remaining_g" in row)
        : platform === "bambu_lab" || id.includes("filament_inventory");
    })
    .map(([value, state]) => ({ value, label: state.attributes.friendly_name || value }));

// The add-on's sensors: the ones given in `entities` (YAML), else the entity ids the add-on writes. An entity that
// is not in hass.states counts as missing. `printers`: the printer status sensors, the ones of the `printers` option
// in its order, else every sensor.filament_manager_printer_<name>_status, by name.
export const sourcesOf = (hass, config = {}) => {
  if (config.bambu_inventory) {
    const id = config.bambu_inventory;
    return { total: id, low_stock: id, printers: [] };
  }
  const given = config.entities && typeof config.entities === "object" ? config.entities : {};
  const out = {};
  for (const [key, suffix] of Object.entries(SENSORS)) {
    const id = given[key] || `${PREFIX}${suffix}`;
    out[key] = hass?.states?.[id] ? id : null;
  }
  const picked = Array.isArray(config.printers) ? config.printers : config.printers ? [config.printers] : null;
  out.printers = picked ? picked.filter((id) => hass?.states?.[id]) : printerIds(hass?.states);
  return out;
};

export const printerIds = (states = {}) =>
  Object.keys(states)
    .filter((id) => PRINTER_RE.test(id))
    .sort();

// Whether the add-on is there at all: one of its sensors at least.
export const found = (s) => Object.keys(SENSORS).some((k) => s[k]) || s.printers.length > 0;

// The add-on's page in Home Assistant (its ingress panel, "Filament Manager" in the sidebar): `manager_path` when
// given ("" or false hides the links), else the panel whose path ends with filament_manager.
export const managerPath = (hass, config = {}) => {
  if (config.manager_path === false || config.manager_path === "") return null;
  // A path of this Home Assistant only: no other site ("//host", "https:…"), which history.pushState refuses.
  if (typeof config.manager_path === "string") {
    const path = config.manager_path.startsWith("/") ? config.manager_path : `/${config.manager_path}`;
    return /^\/[\w-]/.test(path) && !path.includes(":") ? path : null;
  }
  const panels = hass?.panels || {};
  const key = Object.keys(panels).find((k) => /(^|_)filament_manager$/.test(panels[k]?.url_path || k));
  return key ? `/${panels[key]?.url_path || key}` : null;
};
