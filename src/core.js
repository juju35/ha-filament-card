/*
 * Filament Card for Home Assistant
 * https://github.com/juju35/ha-filament-card
 *
 * Lovelace cards for the Filament Manager add-on (https://github.com/cgradl/filament-manager): spool stock, spools
 * running low, AMS trays with no matching spool, print usage to confirm, printer status and the print log.
 * The add-on pushes its sensors to Home Assistant through the States API (sensor.filament_manager_*): they are not
 * in the entity registry, so the card finds them by their entity ids, or takes the ones given in the options.
 */

export const VERSION = "__VERSION__";

// Entity ids the add-on writes (filament_manager/backend/app/ha_publisher.py).
export const PREFIX = "sensor.filament_manager_";
export const SENSORS = {
  pending: "pending_usages",
  low_stock: "low_stock_spools",
  unmatched: "ams_unmatched",
  last_print: "last_print",
  total: "total_spools",
  consumed: "consumed_spools",
};
export const PRINTER_RE = /^sensor\.filament_manager_printer_(.+)_status$/;

export const TABS = ["alerts", "stock", "prints"];
export const BAMBU_TABS = ["stock", "ams", "alerts"];
export const amsTray = /^sensor\.(.+_ams_(\d+))_(?:emplacement|tray|slot)_(\d+)$/i;
export const amsUid = (v) => {
  const key = String(v ?? "")
    .trim()
    .toLowerCase();
  return /^(0+|unknown|unavailable|none|null)$/.test(key) ? "" : key;
};
export const HISTORY_TTL = 5 * 60000;

export const DEFAULT_DAYS = 7;
export const DEFAULT_MAX_ITEMS = 5;

// Colors of the common materials (the add-on sends no spool color to Home Assistant): the stock bars, the dots and
// the spools of the illustration take the color of their material.
export const MATERIAL_COLORS = {
  PLA: "#e8590c",
  PETG: "#1c7ed6",
  TPU: "#7048e8",
  ABS: "#868e96",
  ASA: "#0ca678",
  PA: "#f59f00",
  NYLON: "#f59f00",
  PC: "#15aabf",
  PVA: "#e64980",
  HIPS: "#74b816",
};
// The "others" of a long list of materials.
export const OTHERS_COLOR = "#adb5bd";
// Colors of the other materials, handed out in turn (see materialPalette): none twice in one card up to twelve.
export const OTHER_COLORS = ["#ae3ec9", "#f76707", "#1098ad", "#5c940d", "#c2255c", "#495057", "#3b5bdb", "#d6336c", "#2f9e44", "#f08c00", "#0b7285", "#862e9c"];

export const ICONS = {
  // mdi:printer-3d-nozzle
  nozzle: "M7,2H17V8H19V13H16.5L13,17H11L7.5,13H5V8H7V2M10,22H2V20H10A1,1 0 0,0 11,19V18H13V19A3,3 0 0,1 10,22Z",
  // mdi:alert-circle-outline
  alert: "M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z",
  // mdi:package-variant
  stock: "M2,10.96C1.5,10.68 1.35,10.07 1.63,9.59L3.13,7C3.24,6.8 3.41,6.66 3.6,6.58L11.43,2.18C11.59,2.06 11.79,2 12,2C12.21,2 12.41,2.06 12.57,2.18L20.47,6.62C20.66,6.72 20.82,6.88 20.91,7.08L22.36,9.6C22.64,10.08 22.47,10.69 22,10.96L21,11.54V16.5C21,16.88 20.79,17.21 20.47,17.38L12.57,21.82C12.41,21.94 12.21,22 12,22C11.79,22 11.59,21.94 11.43,21.82L3.53,17.38C3.21,17.21 3,16.88 3,16.5V10.96C2.7,11.13 2.32,11.14 2,10.96M12,4.15V4.15L12,10.85V10.85L17.96,7.5L12,4.15M5,15.91L11,19.29V12.58L5,9.21V15.91M19,15.91V12.69L14,15.59C13.67,15.77 13.3,15.76 13,15.6V19.29L19,15.91M13.85,13.36L20.13,9.73L19.55,8.72L13.27,12.35L13.85,13.36Z",
  // mdi:history
  prints: "M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",
  // mdi:check
  check: "M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",
  chevron_down: "M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse: "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
};

export const LANGUAGES = [
  ["en", "English"],
  ["fr", "Français"],
  ["de", "Deutsch"],
  ["es", "Español"],
  ["sr", "Српски"],
  ["sr-Latn", "Srpski (latinica)"],
  ["it", "Italiano"],
  ["nl", "Nederlands"],
  ["pt", "Português (Portugal)"],
  ["pl", "Polski"],
  ["ro", "Română"],
  ["da", "Dansk"],
  ["sv", "Svenska"],
  ["bg", "Български"],
  ["ru", "Русский"],
  ["uk", "Українська"],
  ["hu", "Magyar"],
  ["sk", "Slovenčina"],
  ["cs", "Čeština"],
  ["sl", "Slovenščina"],
  ["lv", "Latviešu"],
  ["el", "Ελληνικά"],
];
