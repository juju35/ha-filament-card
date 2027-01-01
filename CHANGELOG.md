# Changelog

## 1.4.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.3.1 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.

## 1.3.0 - 2026-12-22

### Features
- The illustrated header is redrawn as a workshop: a pegboard of ten spools in the colors of the materials in stock, and a 3D printer on its workbench.
- While a printer prints, the spool in use turns and feeds its strand to the lit printer, and the light still runs along the progress on the floor. At rest the printer is off and nothing moves; the low stock badge and the empty spool are kept.
- The picture fades in right of the text, whatever the length of the title and the width of the card.

## 1.2.0 - 2026-12-19

### Features
- Both cards can use a Bambu Lab filament inventory sensor directly for stock by material, remaining weight and low-stock alerts.
- Browse collapsible color groups, filter by product range and inspect spool weights and AMS locations.
- View AMS trays and drying data by printer, including local readings during inventory outages.
- Configure low-stock thresholds and material/color watches, with RFID checks listed separately.

## 1.1.0 - 2026-12-13

### Features
- Quieter header: at rest, the shelf of spools stands still (the low-stock badge no longer pings); while a printer prints, one big spool in the color of the most stocked material turns slowly and feeds its strand, and a light runs along the progress strip.

## 1.0.0 - 2026-12-12

### Features
- First release: **Filament Card** (`custom:filament-card`) and **Filament Mini Card** (`custom:filament-mini-card`) for the [Filament Manager](https://github.com/cgradl/filament-manager) add-on.
- Summary tiles (spools in stock, running low, AMS trays with no matching spool, usage to confirm) and one strip per printer (status, progress, time left, file).
- Tabs: **Alerts** (trays to link, prints to confirm, spools under the threshold, with buttons to the add-on's page), **Stock** (spools in stock and empty per material) and **Prints** (last print, grams, cost and energy of the last days from the history, previous prints). `default_tab: auto` opens the alerts when there are some.
- Illustrated header: a shelf of spools in the colors of the stocked materials; the spool in use turns while printing, a badge pings when spools run low, the shelf's strip fills with the print's progress. Night with a dark theme.
- Many filaments: the stock shows the most stocked materials by name and gathers the rest in one *N other materials* row and bar segment; long alert lists end with *+ N more* (`max_items`, 5 by default).
- Mini card: the header alone, with a detail button that shows the full card.
- Visual editor, light and dark mode, 22 languages.
