// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
import { MATERIAL_COLORS, OTHER_COLORS } from "./core.js";
import { STRINGS } from "./i18n/strings.js";

export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const lang = (hass, config) => {
  const l = config?.language || (hass && (hass.locale?.language || hass.language)) || "en";
  return STRINGS[l] ? l : STRINGS[l.split("-")[0]] ? l.split("-")[0] : "en";
};

// Locale for Intl: the card's language, with HA's region when it matches (pt-BR, de-CH); a bare "pt" is European.
export const intlLocale = (hass, config) => {
  const l = lang(hass, config);
  const src = config?.language || (hass && (hass.locale?.language || hass.language)) || "";
  const out = src && src.split("-")[0] === l.split("-")[0] ? src : l;
  return out === "pt" ? "pt-PT" : out;
};

export const t = (hass, config, key, vars = {}) =>
  String(STRINGS[lang(hass, config)][key] ?? STRINGS.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

export const valid = (s) => !!s && !["unknown", "unavailable", ""].includes(s.state);

export const num = (v) => {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

export const svgIcon = (path, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

// The color of a material: the common ones by name ("PLA", "PLA Matte", "PETG-CF"), any other one picked from a
// fixed list by its name, so that it keeps its color from one render to the next.
export const materialColor = (name) => {
  const key = String(name ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .trim();
  const first = key.split(" ")[0];
  if (MATERIAL_COLORS[first]) return MATERIAL_COLORS[first];
  if (!key || key === "UNKNOWN") return "#adb5bd";
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return OTHER_COLORS[h % OTHER_COLORS.length];
};

// The colors of the materials of one card: the common ones keep their own; the others, in alphabetical order, take
// the colors of OTHER_COLORS not used yet, so that two materials of the card never share one (up to twelve others;
// beyond, the color picked from the name). The same materials always get the same colors.
export const materialPalette = (names) => {
  const out = new Map();
  const used = new Set();
  const others = [];
  for (const n of [...new Set(names)].sort()) {
    const first = String(n).toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim().split(" ")[0];
    if (MATERIAL_COLORS[first] || !first || first === "UNKNOWN") {
      out.set(n, materialColor(n));
      used.add(out.get(n));
    } else others.push(n);
  }
  const free = OTHER_COLORS.filter((c) => !used.has(c));
  for (const [i, n] of others.entries()) out.set(n, free[i] ?? materialColor(n));
  return out;
};

// A list attribute of the add-on: an array, or nothing.
export const list = (v) => (Array.isArray(v) ? v.filter((x) => x !== null && x !== undefined && x !== "") : []);

// "Bambu Lab PETG Basic Blue (140g)" → { name: "Bambu Lab PETG Basic Blue", grams: 140 }.
export const parseSpool = (text) => {
  if (text && typeof text === "object") return { name: String(text.name ?? [text.brand, text.material, text.color_name].filter(Boolean).join(" ")), grams: num(text.grams ?? text.current_weight_g) };
  const m = String(text ?? "").match(/^(.*?)\s*\((\d+(?:[.,]\d+)?)\s*g\)\s*$/);
  return m ? { name: m[1].trim(), grams: num(m[2]) } : { name: String(text ?? "").trim(), grams: null };
};

// "X1 Carbon:A4 (ABS)" → { printer: "X1 Carbon", slot: "A4", material: "ABS" }. The printer's name may hold a
// colon too: the slot is what follows the last one.
export const parseTray = (text) => {
  if (text && typeof text === "object") return { printer: String(text.printer ?? ""), slot: String(text.slot ?? text.tray ?? ""), material: String(text.material ?? "") };
  const s = String(text ?? "").trim();
  const m = s.match(/^(.*):([^:()]+?)\s*(?:\(([^()]*)\))?$/);
  if (!m) return { printer: "", slot: s, material: "" };
  return { printer: m[1].trim(), slot: m[2].trim(), material: (m[3] || "").trim() };
};

// Counts by material, most first (then by name): [[material, count], …].
export const byMaterial = (obj) =>
  Object.entries(obj && typeof obj === "object" ? obj : {})
    .map(([k, v]) => [k, num(v) ?? 0])
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

// Bambu Lab exposes structured spools on the inventory count sensor, not the weight sensor.
export const bambuStock = (sensor) => {
  const rows = sensor?.attributes?.spools;
  if (!valid(sensor) || !Array.isArray(rows) || num(sensor.state) !== rows.length) return null;
  const counts = new Map();
  const weights = new Map();
  const threshold = 10;
  const spools = [];
  for (const row of rows) {
    if (!row || typeof row !== "object") return null;
    const type = String(row.type || "—");
    counts.set(type, (counts.get(type) ?? 0) + 1);
    const grams = num(row.remaining_g);
    const pct = num(row.remaining_pct);
    const previous = weights.get(type) ?? 0;
    weights.set(type, grams === null || grams < 0 ? NaN : previous + grams);
    if (pct !== null && pct >= 0 && pct < threshold) {
      spools.push({ name: [row.vendor, row.name || type].filter(Boolean).join(" "), grams: grams < 0 ? null : grams });
    }
  }
  return {
    total: { count: rows.length, by: byMaterial(Object.fromEntries(counts)), weights },
    low: { count: spools.length, threshold, spools },
  };
};

export const UNIT_FMT = {};
export const fmtUnit = (v, unit, locale) => (UNIT_FMT[`${locale}|${unit}`] ??= new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "short" })).format(v);

// A duration in minutes: "1 hr 12 min", "12 min".
export const fmtMinutes = (minutes, locale) => {
  const total = Math.max(0, Math.round(minutes));
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h ? `${fmtUnit(h, "hour", locale)} ${fmtUnit(m, "minute", locale)}` : fmtUnit(m, "minute", locale);
};

export const fmtMoney = (v, currency, locale, digits = 2) => {
  if (v === null || v === undefined) return "—";
  try {
    return Number(v).toLocaleString(locale, { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits });
  } catch (_err) {
    return `${Number(v).toFixed(digits)} ${currency}`;
  }
};

export const fmtNum = (v, digits, locale) => (v === null || v === undefined ? "—" : Number(v).toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }));

export const fmtGrams = (v, locale) => (v === null || v === undefined ? "—" : fmtUnit(Math.round(v), "gram", locale));

// When a print ended: the time today, else the day and the time.
export const fmtWhen = (ms, now, tz, locale) => {
  if (!Number.isFinite(ms)) return "";
  const opts = { hour: "numeric", minute: "2-digit" };
  const day = (x) => new Date(x).toLocaleDateString("en-CA", { timeZone: tz });
  try {
    if (day(ms) === day(now)) return new Date(ms).toLocaleTimeString(locale, { ...opts, timeZone: tz });
    return new Date(ms).toLocaleString(locale, { ...opts, weekday: "short", day: "numeric", month: "short", timeZone: tz });
  } catch (_err) {
    return new Date(ms).toLocaleString(locale);
  }
};

// The calendar day (YYYY-MM-DD) of an instant in a time zone.
export const dayKey = (ms, tz) => {
  try {
    return new Date(ms).toLocaleDateString("en-CA", { timeZone: tz });
  } catch (_err) {
    return new Date(ms).toISOString().slice(0, 10);
  }
};

// Short weekday of a calendar day (YYYY-MM-DD).
export const fmtWeekday = (key, locale) => {
  const [y, mo, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, mo - 1, d, 12)).toLocaleDateString(locale, { timeZone: "UTC", weekday: "narrow" });
};
