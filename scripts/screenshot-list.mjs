// The README screenshots (PNG) and animations (GIF) rendered by scripts/screenshots.mjs.
// Every capture has a twin in the other theme ("-dark" for a light capture, "-light" for a dark one)
// that shows exactly the same state: only the theme differs (checked by test/screenshots.test.mjs).
// `now` is the instant the page lives at (Playwright clock), so dates and the print log stay the same on every run.
import { AFTERNOON, allGood, inventory, inventorySensor, printing } from "./mock-states.mjs";

const full = (file, theme, extra = {}) => ({ file, type: "filament-card", theme, width: 460, now: AFTERNOON, config: {}, ...extra });
const mini = (file, theme, extra = {}) => ({ file, type: "filament-mini-card", theme, width: 400, now: AFTERNOON, config: {}, ...extra });
const tab = (name) => [`.tab[data-tab="${name}"]`];
// A Bambu Lab inventory sensor with its AMS, in place of the add-on; one watch shows an out-of-stock material.
const bambu = (file, theme, extra = {}) => full(file, theme, { overrides: inventory, config: { bambu_inventory: inventorySensor, watch_materials: ["ABS"] }, ...extra });

export const shots = [
  // The full card opens on the alerts when there are some (default_tab: auto).
  full("card", "light"),
  full("card-dark", "dark"),
  full("card-stock", "light", { clicks: tab("stock") }),
  full("card-stock-dark", "dark", { clicks: tab("stock") }),
  full("card-prints", "light", { clicks: tab("prints") }),
  full("card-prints-dark", "dark", { clicks: tab("prints") }),
  // Nothing to check: the stock tab opens first.
  full("card-all-good", "light", { overrides: allGood }),
  full("card-all-good-dark", "dark", { overrides: allGood }),
  // A Bambu Lab inventory without the add-on: stock, AMS and alerts tabs.
  bambu("inventory-stock", "light", { config: { bambu_inventory: inventorySensor, default_tab: "stock", watch_materials: ["ABS"] } }),
  bambu("inventory-stock-dark", "dark", { config: { bambu_inventory: inventorySensor, default_tab: "stock", watch_materials: ["ABS"] } }),
  bambu("inventory-ams", "light", { clicks: tab("ams") }),
  bambu("inventory-ams-dark", "dark", { clicks: tab("ams") }),
  bambu("inventory-alerts", "light", { clicks: tab("alerts") }),
  bambu("inventory-alerts-dark", "dark", { clicks: tab("alerts") }),
  mini("mini-card", "light"),
  mini("mini-card-dark", "dark"),
  mini("mini-card-zoom", "light", { width: 460, clicks: [".zoom"] }),
  mini("mini-card-zoom-dark", "dark", { width: 460, clicks: [".zoom"] }),
  // Narrow cards: the full card at 6 of 12 columns of a phone's Sections view, the mini card at 3.
  full("card-narrow", "light", { width: 260 }),
  full("card-narrow-dark", "dark", { width: 260 }),
  mini("mini-card-narrow", "light", { width: 180 }),
  mini("mini-card-narrow-dark", "dark", { width: 180 }),
];

// One looping GIF per distinct animation of the banner. At rest the shelf stands still: the only animation is
//   printing — a print in progress: the big spool turns and feeds its strand, a light runs along the progress strip
// followed by its twin in the other theme.
export const gifs = [
  mini("printing", "light", { overrides: printing }),
  mini("printing-dark", "dark", { overrides: printing }),
];
