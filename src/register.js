// ---------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------
import { pickerDefine } from "./card-picker.js";
import { VERSION } from "./core.js";
import { FilamentCard, FilamentMiniCard } from "./cards.js";
import { FilamentCardEditor, FilamentMiniCardEditor } from "./visual-editors.js";

export const define = (name, cls) => {
  if (!customElements.get(name)) pickerDefine(name, cls);
};
define("filament-card", FilamentCard);
define("filament-mini-card", FilamentMiniCard);
define("filament-card-editor", FilamentCardEditor);
define("filament-mini-card-editor", FilamentMiniCardEditor);

window.customCards = window.customCards || [];
for (const card of [
  {
    type: "filament-card",
    name: "Filament Card",
    description: "Filament Manager: spool stock, spools running low, AMS trays to link, usage to confirm, printers and print log.",
  },
  {
    type: "filament-mini-card",
    name: "Filament Mini Card",
    description: "Compact Filament Manager overview: stock, alerts and the print in progress.",
  },
]) {
  if (!window.customCards.some((c) => c.type === card.type))
    window.customCards.push({ ...card, preview: true, documentationURL: "https://github.com/juju35/ha-filament-card" });
}

console.info(`%c FILAMENT-CARD %c v${VERSION} `, "color: white; background: #e8590c; font-weight: 700;", "color: #e8590c; background: white; font-weight: 700;");
