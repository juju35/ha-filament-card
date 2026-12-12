// The README screenshots (PNG) and animations (GIF) rendered by scripts/screenshots.mjs.
// Every capture has a twin in the other theme ("-dark" for a light capture, "-light" for a dark one)
// that shows exactly the same state: only the theme differs (checked by test/screenshots.test.mjs).
// `now` is the instant the page lives at (Playwright clock), so dates and the print log stay the same on every run.
import { AFTERNOON, allGood, lowOnly, printing } from "./mock-states.mjs";

const full = (file, theme, extra = {}) => ({ file, type: "filament-card", theme, width: 460, now: AFTERNOON, config: {}, ...extra });
const mini = (file, theme, extra = {}) => ({ file, type: "filament-mini-card", theme, width: 400, now: AFTERNOON, config: {}, ...extra });
const tab = (name) => [`.tab[data-tab="${name}"]`];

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

// One looping GIF per distinct animation of the banner (each plays different keyframes):
//   printing — a print in progress: the spool in use turns and feeds its strand, the low-stock badge pings
//   low      — nothing printing, spools running low: the low-stock badge pings alone
// Each one is followed by its twin in the other theme.
export const gifs = [
  mini("printing", "light", { overrides: printing }),
  mini("printing-dark", "dark", { overrides: printing }),
  mini("low", "dark", { overrides: lowOnly }),
  mini("low-light", "light", { overrides: lowOnly }),
];
