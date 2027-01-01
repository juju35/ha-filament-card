# ha-filament-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-filament-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-filament-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-filament-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-filament-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-filament-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-filament-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-filament-card)](https://github.com/juju35/ha-filament-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-filament-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/images/icon.svg" alt="Filament Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-filament-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://github.com/cgradl/filament-manager"><img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/images/filament_manager.png" alt="Filament Manager" width="64"></a>
</p>

Lovelace cards for Home Assistant for the **Filament Manager** add-on: your spool stock, the spools running low, the AMS trays with no matching spool, the prints whose filament usage waits for confirmation, the status of your printers and the log of your prints, with their weight, cost and energy.

The cards read the sensors the add-on pushes to Home Assistant (`sensor.filament_manager_*`): they are **found automatically**, with nothing to set up.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-filament-card&category=plugin)

| Filament Card | Filament Mini Card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/card.png" alt="filament card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/mini-card.png" alt="filament mini card" width="400"> |

## Features

- Two cards: a full **Filament Card** (`custom:filament-card`) and a compact **Filament Mini Card** (`custom:filament-mini-card`)
- **Summary tiles**: spools in stock, spools running low, AMS trays with no matching spool and prints to confirm, each with a status badge
- **Printers**: one strip per printer (printing first), with its status, the progress, the time left and the file being printed
- **Tabs**:
  - **Alerts**: the AMS trays to link to a spool, the prints whose usage waits for confirmation and the spools under the low-stock threshold, with **Assign** / **Review** buttons that open the add-on's page
  - **Stock**: the spools in stock per material (a bar and a list), with the empty ones next to them; with many materials, the most stocked ones by name and the rest gathered in one row
  - **Prints**: the last print (weight, cost, energy, duration, finished or failed), the weight, cost and energy of the last days with a bar per day, and the previous prints
- `default_tab: auto` opens the **Alerts** when there is something to check, the **Stock** otherwise
- **Illustrated header** (90 px), quiet unless a printer prints: a workshop with a pegboard of spools in the colors of the materials you stock and a 3D printer; at rest the printer is off, with an amber badge on the nearly empty spool when spools run low; while printing, the spool in use turns slowly and feeds its strand to the lit printer, and a light runs along the strip filled with the print's progress (see [Animations](#animations)). Night with Home Assistant's dark theme; `illustration_theme` forces day or night, `illustration: false` brings back the classic header
- Header icon and status pill in the color of the most urgent status: red for a tray to link, blue for usage to confirm, amber for low stock or a print in progress, green when all is fine
- **Mini card**: the header alone (title, status, print progress), with a detail button (top right) that shows the full card and back; a click anywhere outside the card brings the compact view back
- Click a tile, a printer or the last print to open its Home Assistant history (more-info dialog)
- Visual editor in the dashboard UI for both cards (no YAML needed)
- Light and dark mode, English, French, German, Spanish, Serbian (Cyrillic and Latin), Italian, Dutch, European Portuguese, Polish, Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek
- Single file, no external dependency

## Supported integrations

| Integration | What the cards read |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/images/filament_manager.png" alt="" width="16"> [Filament Manager](https://github.com/cgradl/filament-manager) (add-on, Bambu Lab printers) | `sensor.filament_manager_pending_usages` (prints to confirm), `_low_stock_spools` (spools under the threshold), `_ams_unmatched` (trays with no matching spool), `_total_spools` and `_consumed_spools` (by material), `_last_print` (last print, and its history for the log) and `sensor.filament_manager_printer_<name>_status` (one per printer) |
| Bambu Lab (`bambu_lab`) | Select the filament inventory **count** sensor with a `spools` attribute for stock and low-stock alerts |
| Any other entity | Set `entities` (YAML) to sensors of your own with the same states and attributes (templates…) |

The add-on writes its sensors through Home Assistant's States API: they are not in the entity registry and come back about 30 seconds after a restart of Home Assistant. The add-on sends no spool color to Home Assistant: the cards color each material themselves (PLA orange, PETG blue, TPU purple, ABS grey…). Details in [How it works](#how-it-works).

## Prerequisites

Home Assistant 2024.8 or later, with the [Filament Manager](https://github.com/cgradl/filament-manager) add-on or a Bambu Lab filament inventory sensor. The print log needs the add-on and recorder (on by default).

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-filament-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-filament-card` — Type: **Dashboard**
3. Open **Filament Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace adds the resource `/local/community/ha-filament-card/filament-card.js` for you.

### Manual

1. Download `filament-card.js` and the `filament-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-filament-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/filament-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Card types

| Card | Type |
|---|---|
| Filament Card | `custom:filament-card` |
| Filament Mini Card | `custom:filament-mini-card` |

### Visual editor

Edit a dashboard, click **Add card** and search for **Filament Card** or **Filament Mini Card**. The add-on's sensors are found by themselves; pick the parts to show, the tabs and the one opened first, the days of the print log, the printers and the language. The preview updates live, and options left at their default are kept out of the generated YAML.

### Minimal

```yaml
type: custom:filament-card
```

```yaml
type: custom:filament-mini-card
```

### Bambu Lab inventory without the add-on

In either card's editor, **Bambu Lab – Filament Inventory** lists compatible inventory count sensors, excluding weight sensors. When adding a card, a single inventory is preselected if no Filament Manager sensors are detected. With several inventories, choose one from the list. In YAML, replace the example ID with yours:

```yaml
type: custom:filament-card
bambu_inventory: sensor.my_filament_inventory
```

Select **Filament Manager** to return to add-on discovery. Both cards support the inventory sensor. The full card and expanded mini card offer three tabs:

- **Stock** separates available, empty and unknown-weight spools. The header counts all records and sums known weights. Use the counters to navigate, expand a material, then select a color to inspect individual spools or filter by product range. A green dot indicates an AMS match.
- **AMS** discovers tray sensors, groups them by printer when device metadata is available and shows fill levels, active/loaded status, temperature, humidity and drying time where reported. Select a tray to see its spool. Matching uses `tray_uuid` and inventory `rfid`, not color. Local AMS readings remain available in the full view if the inventory goes offline. The editor supports printer selection and custom AMS names.
- **Alerts** lists low spools by increasing percentage. Remaining and total grams take precedence over the reported percentage when both give a valid reading. Optional watches report missing materials or material/color combinations. Unknown weights do not trigger a stockout for that combination. RFID checks are separate and do not increase the alert count.

The editor offers these settings without requiring YAML. Example:

```yaml
type: custom:filament-card
bambu_inventory: sensor.my_filament_inventory
default_tab: stock
compact_stock: true
low_threshold: 10
watch_materials:
  - PETG
watch_colors:
  - "PLA · #FFFFFF"
```

`compact_stock` initially previews six colors in the first material. Set it to `false` to expand all materials and colors. `low_threshold` is an exclusive percentage (1–100, default 10). Watches are empty by default. Choose colors in the editor to use the exact inventory values. Alerts are displayed on the card only.

### Full options

```yaml
type: custom:filament-card
title: Filament
show_summary: true
show_printers: true
show_idle_printers: true
show_tabs: true
tabs:
  - alerts
  - stock
  - prints
default_tab: auto
days: 7
max_items: 5
printers:
  - sensor.filament_manager_printer_x1_carbon_status
manager_path: a0d7b954_filament_manager
currency: EUR
language: fr
entities:
  pending: sensor.filament_manager_pending_usages
  low_stock: sensor.filament_manager_low_stock_spools
  unmatched: sensor.filament_manager_ams_unmatched
  last_print: sensor.filament_manager_last_print
  total: sensor.filament_manager_total_spools
  consumed: sensor.filament_manager_consumed_spools
```

```yaml
type: custom:filament-mini-card
zoom: true
default_tab: prints
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `title` | both | `Filament` (translated) | Card title |
| `illustration` | both | `true` | Illustrated header (a workshop with its spools and its printer, the spool in use turning while printing); `false` shows the classic header |
| `animations` | both | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `show_title` | both | `true` | Show the title in the header |
| `show_subtitle` | both | `true` | Show the subtitle (print in progress, or spools in stock and running low) |
| `zoom` | mini | `true` | Detail button at the top right of the mini card: it shows the full card's content (with the same options, so every option below can be set on the mini card too, in YAML or in its visual editor) and switches back; a click outside the card also brings the compact view back. `false` removes the button |
| `show_summary` | both | `true` | Summary tiles |
| `show_printers` | both | `true` | Printer strips |
| `show_idle_printers` | both | `true` | Strips of the printers that are not printing too |
| `show_tabs` | both | `true` | Tabs (alerts, stock, prints; stock, AMS, alerts with `bambu_inventory`) |
| `tabs` | both | all | Tabs shown, among `alerts`, `stock` and `prints` (`stock`, `ams` and `alerts` with `bambu_inventory`); with one alone, no tab bar |
| `default_tab` | both | `auto` | Tab opened first: `auto` (alerts when there are some, stock otherwise), `alerts`, `stock`, `prints` (or `ams` with `bambu_inventory`) |
| `days` | both | `7` | Days of the print log (1 to 31), read from the history of the last print sensor |
| `max_items` | both | `5` | Rows per list (trays, prints to confirm, low spools, previous prints, materials of the stock). Beyond it, the stock gathers the least stocked materials in one *N other materials* row (and bar segment) and the other lists end with *+ N more* |
| `printers` | both | All | Printer status sensors to show, in this order |
| `manager_path` | both | Found | Path of the add-on's page in Home Assistant for the **Assign**, **Review** and **Open Filament Manager** buttons (its sidebar panel, found by itself); `""` hides the buttons, and the rows then open their sensor |
| `currency` | both | Home Assistant's | Currency of the costs (ISO 4217 code) |
| `entities` | both | The add-on's | *YAML only.* Sensors to read instead of the add-on's: `pending`, `low_stock`, `unmatched`, `last_print`, `total`, `consumed` |
| `bambu_inventory` | both | – | Entity ID of a Bambu Lab filament inventory count sensor, read instead of the add-on (see [Bambu Lab inventory without the add-on](#bambu-lab-inventory-without-the-add-on)) |
| `low_threshold` | both | `10` | `bambu_inventory` only: a spool is low under this percentage (1 to 100) |
| `compact_stock` | both | `true` | `bambu_inventory` only: preview six colors in the first material; `false` expands every material |
| `watch_materials` | both | – | `bambu_inventory` only: materials reported when none is left (a single value works too) |
| `watch_colors` | both | – | `bambu_inventory` only: material and color pairs reported when none is left, as `"PLA · #FFFFFF"` |
| `ams_printer` | both | All | `bambu_inventory` only: the printer whose AMS units are shown |
| `ams_name_<unit>` | both | – | `bambu_inventory` only: a name for an AMS unit (set from the editor) |
| `language` | both | Auto | Force language: `fr`, `en`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings) |

## Screenshots

### Animations

The header moves only while a printer prints; at rest the workshop stands still. Every animation honours `prefers-reduced-motion`.

A print in progress: the big spool, in the color of the most stocked material, turns slowly and feeds its strand, and a light runs along the strip filled with the print's progress:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/printing.gif" alt="printing animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/printing-dark.gif" alt="printing animation dark" width="400"> |

### Filament Card

Alerts first (two printers, one printing; a tray to link, two prints to confirm, three spools running low):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/card.png" alt="filament card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/card-dark.png" alt="filament card dark" width="400"> |

The stock tab:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/card-stock.png" alt="filament card stock tab" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/card-stock-dark.png" alt="filament card stock tab dark" width="400"> |

The prints tab (last print and the week, from the history):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/card-prints.png" alt="filament card prints tab" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/card-prints-dark.png" alt="filament card prints tab dark" width="400"> |

Nothing to check: the stock tab opens first and the pill says so:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/card-all-good.png" alt="filament card all good" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/card-all-good-dark.png" alt="filament card all good dark" width="400"> |

### Bambu Lab inventory

A Bambu Lab inventory sensor in place of the add-on (`bambu_inventory`): the stock by material and color, the AMS units with their trays and drying, and the alerts (spools under the threshold, a watched material out of stock; one spool without RFID tag and one tray with no match are listed under the RFID checks).

The stock tab:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/inventory-stock.png" alt="Bambu Lab inventory stock tab" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/inventory-stock-dark.png" alt="Bambu Lab inventory stock tab dark" width="400"> |

The AMS tab:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/inventory-ams.png" alt="Bambu Lab inventory AMS tab" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/inventory-ams-dark.png" alt="Bambu Lab inventory AMS tab dark" width="400"> |

The alerts tab:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/inventory-alerts.png" alt="Bambu Lab inventory alerts tab" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/inventory-alerts-dark.png" alt="Bambu Lab inventory alerts tab dark" width="400"> |

### Filament Mini Card

The header alone; the detail button (top right) opens the full card's content:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/mini-card.png" alt="filament mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/mini-card-dark.png" alt="filament mini card dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/mini-card-zoom.png" alt="filament mini card detailed" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/mini-card-zoom-dark.png" alt="filament mini card detailed dark" width="400"> |

### Narrow cards

The full card at 6 of 12 columns of a phone's Sections view (the picture keeps the printer, the tiles go two by two) and the mini card at 3 columns:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/card-narrow.png" alt="narrow filament card" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/card-narrow-dark.png" alt="narrow filament card dark" width="260"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/mini-card-narrow.png" alt="narrow filament mini card" width="180"> | <img src="https://raw.githubusercontent.com/juju35/ha-filament-card/main/screenshots/mini-card-narrow-dark.png" alt="narrow filament mini card dark" width="180"> |

## How it works

Every 30 seconds, and at once when a print ends or a spool changes, the add-on writes its sensors into Home Assistant: the counts are their states, the lists their attributes (`print_jobs`, `spools` with their weight left, `trays` as `printer:slot (material)`, `by_material`). The cards read them as they are.

### Print log

The last print sensor's state is the name of the last finished print and its attributes its figures (`total_grams`, `total_cost`, `energy_kwh`, `duration_seconds`, `success`, `materials`). The **Prints** tab reads its history over the last `days` (`history/history_during_period`, refreshed every five minutes): every finished print is one change of the sensor, so the log lists them with their weight, cost and energy, and sums them per day. A print whose usage is not confirmed yet weighs nothing until you confirm it in the add-on; the log says *To confirm* instead. The history only holds what the recorder keeps (10 days by default).

### Buttons

The **Assign**, **Review** and **Open Filament Manager** buttons open the add-on's page (its sidebar panel) in Home Assistant: assigning a spool to a tray and confirming a print's usage are done there, the add-on offering no Home Assistant service for them.

## Development

```bash
npm install
npm run build        # bundles src/ into dist/filament-card.js (+ one translation file per language)
npm run check        # builds and checks the card (run in CI)
npm test             # unit tests (node:test, no browser needed)
npm run screenshots  # renders the cards (and one GIF per animated state, needs ffmpeg) with mock data into screenshots/
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from.

### Releasing

1. Bump `version` in `package.json`
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-filament-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `filament-card.js` and its translation files

## Translations

The cards auto-detect the language from your Home Assistant settings. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (European; also used for `pt-BR`) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## Credits

Filament Manager is developed by Christian Gradl ([cgradl/filament-manager](https://github.com/cgradl/filament-manager), MIT); its logo is used to show the add-on the cards work with. Bambu Lab and AMS are trademarks of their owner. This project is not affiliated with Filament Manager or Bambu Lab.

## License

[MIT](https://github.com/juju35/ha-filament-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
