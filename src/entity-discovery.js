// ---------------------------------------------------------------------------
// Entity discovery
// ---------------------------------------------------------------------------
import { amsTray, PREFIX, PRINTER_RE, SENSORS } from "./core.js";
import { num } from "./helpers.js";

// Translated and renamed inventory sensors need not have a predictable entity ID.
const inventoryCandidates = (hass) => Object.entries(hass?.states ?? {})
  .filter(([id, state]) => {
    if (!id.startsWith("sensor.") || !Array.isArray(state.attributes?.spools)) return false;
    const platform = hass.entities?.[id]?.platform;
    if (platform && platform !== "bambu_lab") return false;
    const rows = state.attributes.spools;
    return num(state.state) === rows.length && (rows.length
      ? rows.some((row) => row?.type && "remaining_g" in row)
      : platform === "bambu_lab" || id.includes("filament_inventory"));
  })
  .map(([value, state]) => ({ value, label: state.attributes.friendly_name || value }));

// Registry identity changes when devices are renamed. Periodically retry for late MQTT sensors.
const inventoryCache = new WeakMap();
export const inventoryOptions = h => {
  if (!h?.states) return [];
  const key = h.entities || h.states;
  const cached = inventoryCache.get(key);
  if (cached && Date.now()<cached.until && cached.options.every(o=>h.states[o.value]?.attributes?.spools)) return cached.options;
  const options = inventoryCandidates(h);
  inventoryCache.set(key,{options,until:Date.now()+10000});
  return options;
};
const amsCache = new WeakMap();
export const discoverAMS = (h) => {
  const cacheKey = h.entities || h.states;
  const old = amsCache.get(cacheKey);
  if (old && old.devices === h.devices && Date.now() < old.until) return old.units;
  const found = new Map(), peers = new Map();
  for (const [id,state] of Object.entries(h.states)) {
    if (!/^(binary_)?sensor\./.test(id)) continue;
    const reg = h.entities?.[id];
    if (reg?.platform && reg.platform !== "bambu_lab") continue;
    const device = h.devices?.[reg?.device_id];
    const a = state.attributes || {};
    if (reg?.device_id) {
      if (!peers.has(reg.device_id)) peers.set(reg.device_id,[]);
      peers.get(reg.device_id).push(id);
    }
    const match = amsTray.exec(id);
    if (!match && !(a.slot != null && ("tray_uuid" in a || /AMS/i.test(device?.model || "")))) continue;
    const prefix = match?.[1] || "";
    const key = reg?.device_id || prefix || id;
    const number = match?.[2] || /ams[_ -]+(\d+)/i.exec(device?.name || a.friendly_name)?.[1];
    if (!found.has(key)) {
      const parent = device?.via_device_id || prefix.replace(/_ams_\d+$/i,"").replace(/^.*?([^_]+_[^_]+)$/,"$1") || key;
      const printer = h.devices?.[parent];
      found.set(key,{ key, prefix, parent, parentName:printer?.name_by_user || printer?.name || parent,
        title:device?.name_by_user || (number ? `AMS ${number}` : device?.name || "AMS"),
        alias:`ams_name_${key}`, slots:[], metrics:{} });
    }
    const unit = found.get(key);
    if (!unit.prefix && prefix) unit.prefix=prefix;
    unit.slots.push(id);
  }
  const units = [...found.values()].sort((a,b) => a.parent.localeCompare(b.parent) || a.title.localeCompare(b.title,undefined,{numeric:true}));
  for (const u of units) {
    const slot = id => Number(h.states[id].attributes?.slot ?? amsTray.exec(id)?.[3]);
    u.slots.sort((a,b) => slot(a)-slot(b));
    const pick = (domain,names,cls) => names.map(n=>`${domain}.${u.prefix}_${n}`).find(id=>h.states[id]) ||
      peers.get(u.key)?.find(id=>{
        const a=h.states[id].attributes || {};
        const name = `${id} ${a.friendly_name || ""}`.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ /g,"_");
        return id.startsWith(domain+".") && (names.some(n=>name.endsWith("_"+n)) ||
          (cls && a.device_class===cls && !/dry|sech|target|indice|index/.test(name)));
      });
    u.metrics.temp=pick("sensor",["temperature"],"temperature");
    u.metrics.rh=pick("sensor",["humidite","humidity"],"humidity");
    u.metrics.dry=pick("binary_sensor",["sechage","drying"]);
    u.metrics.left=pick("sensor",["temps_de_sechage_restant","remaining_drying_time","drying_time_remaining"]);
  }
  amsCache.set(cacheKey,{devices:h.devices,until:Date.now()+30000,units});
  return units;
};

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
