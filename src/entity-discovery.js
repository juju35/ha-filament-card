// ---------------------------------------------------------------------------
// Entity discovery
// ---------------------------------------------------------------------------
import { amsTray, PREFIX, PRINTER_RE, SENSORS } from "./core.js";
import { num } from "./helpers.js";

const BAMBU_PLATFORM = "bambu_lab";
const INVENTORY_CACHE_MS = 10000;
const AMS_CACHE_MS = 30000;

// The inventory count sensors: their state is the number of spools, listed in the `spools` attribute. Translated and
// renamed sensors need not have a predictable entity ID, so the attributes identify them.
const inventoryCandidates = (hass) => {
  const options = [];
  for (const [id, state] of Object.entries(hass?.states ?? {})) {
    const rows = state.attributes?.spools;
    if (!id.startsWith("sensor.") || !Array.isArray(rows)) continue;
    const platform = hass.entities?.[id]?.platform;
    if (platform && platform !== BAMBU_PLATFORM) continue;
    if (num(state.state) !== rows.length) continue;
    // With no spool to recognise, only the platform or the usual entity ID tells an empty inventory.
    const recognised = rows.length ? rows.some((row) => row?.type && "remaining_g" in row) : platform === BAMBU_PLATFORM || id.includes("filament_inventory");
    if (recognised) options.push({ value: id, label: state.attributes.friendly_name || id });
  }
  return options;
};

// The entity registry changes when devices are renamed, and MQTT sensors come late: rescan every 10 s, or at once
// when a listed sensor lost its `spools`.
const inventoryCache = new WeakMap();
export const inventoryOptions = (hass) => {
  if (!hass?.states) return [];
  const key = hass.entities || hass.states;
  const cached = inventoryCache.get(key);
  if (cached && Date.now() < cached.until && cached.options.every((o) => hass.states[o.value]?.attributes?.spools)) return cached.options;
  const options = inventoryCandidates(hass);
  inventoryCache.set(key, { options, until: Date.now() + INVENTORY_CACHE_MS });
  return options;
};

// The sensors of an AMS unit besides its trays. The integration names them in English or French, so a sensor is
// found by its entity ID, else among the sensors of the same device by its name or its device class.
const AMS_METRICS = {
  temp: { domain: "sensor", names: ["temperature"], deviceClass: "temperature" },
  rh: { domain: "sensor", names: ["humidite", "humidity"], deviceClass: "humidity" },
  dry: { domain: "binary_sensor", names: ["sechage", "drying"] },
  left: { domain: "sensor", names: ["temps_de_sechage_restant", "remaining_drying_time", "drying_time_remaining"] },
};
const slugOf = (id, attributes) =>
  `${id} ${attributes.friendly_name || ""}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ /g, "_");
const findMetric = (hass, unit, peerIds, { domain, names, deviceClass }) => {
  const byId = names.map((name) => `${domain}.${unit.prefix}_${name}`).find((id) => hass.states[id]);
  if (byId) return byId;
  return peerIds?.find((id) => {
    if (!id.startsWith(`${domain}.`)) return false;
    const attributes = hass.states[id].attributes || {};
    const slug = slugOf(id, attributes);
    if (names.some((name) => slug.endsWith(`_${name}`))) return true;
    return Boolean(deviceClass) && attributes.device_class === deviceClass && !/dry|sech|target|indice|index/.test(slug);
  });
};

// The AMS units: the tray sensors, grouped by device (else by entity ID prefix), with their printer, temperature,
// humidity and drying sensors. Cached 30 s, or until the devices change.
const amsCache = new WeakMap();
export const discoverAMS = (hass) => {
  const cacheKey = hass.entities || hass.states;
  const cached = amsCache.get(cacheKey);
  if (cached && cached.devices === hass.devices && Date.now() < cached.until) return cached.units;
  const found = new Map();
  const peers = new Map();
  for (const [id, state] of Object.entries(hass.states)) {
    if (!/^(binary_)?sensor\./.test(id)) continue;
    const registered = hass.entities?.[id];
    if (registered?.platform && registered.platform !== BAMBU_PLATFORM) continue;
    const device = hass.devices?.[registered?.device_id];
    const attributes = state.attributes || {};
    if (registered?.device_id) {
      if (!peers.has(registered.device_id)) peers.set(registered.device_id, []);
      peers.get(registered.device_id).push(id);
    }
    const match = amsTray.exec(id);
    const isTray = match || (attributes.slot != null && ("tray_uuid" in attributes || /AMS/i.test(device?.model || "")));
    if (!isTray) continue;
    const prefix = match?.[1] || "";
    const key = registered?.device_id || prefix || id;
    if (!found.has(key)) {
      const number = match?.[2] || /ams[_ -]+(\d+)/i.exec(device?.name || attributes.friendly_name)?.[1];
      // The printer: the parent device, else the two last words before "_ams_<n>" of the entity ID.
      const parent = device?.via_device_id || prefix.replace(/_ams_\d+$/i, "").replace(/^.*?([^_]+_[^_]+)$/, "$1") || key;
      const printer = hass.devices?.[parent];
      found.set(key, {
        key,
        prefix,
        parent,
        parentName: printer?.name_by_user || printer?.name || parent,
        title: device?.name_by_user || (number ? `AMS ${number}` : device?.name || "AMS"),
        alias: `ams_name_${key}`,
        slots: [],
        metrics: {},
      });
    }
    const unit = found.get(key);
    if (!unit.prefix && prefix) unit.prefix = prefix;
    unit.slots.push(id);
  }
  const units = [...found.values()].sort((a, b) => a.parent.localeCompare(b.parent) || a.title.localeCompare(b.title, undefined, { numeric: true }));
  for (const unit of units) {
    const slotNumber = (id) => Number(hass.states[id].attributes?.slot ?? amsTray.exec(id)?.[3]);
    unit.slots.sort((a, b) => slotNumber(a) - slotNumber(b));
    for (const [name, spec] of Object.entries(AMS_METRICS)) unit.metrics[name] = findMetric(hass, unit, peers.get(unit.key), spec);
  }
  amsCache.set(cacheKey, { devices: hass.devices, until: Date.now() + AMS_CACHE_MS, units });
  return units;
};

// The add-on's sensors: the ones given in `entities` (YAML), else the entity ids the add-on writes. An entity that
// is not in hass.states counts as missing. `printers`: the printer status sensors, the ones of the `printers` option
// in its order, else every sensor.filament_manager_printer_<name>_status, by name. With `bambu_inventory`, the one
// inventory sensor stands for the stock and the low stock, and there is no printer.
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
