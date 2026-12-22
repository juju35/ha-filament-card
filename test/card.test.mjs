import assert from "node:assert/strict";
import { test } from "node:test";
import { AFTERNOON, allGood, states } from "../scripts/mock-states.mjs";
import { load, makeHass } from "./load.mjs";

const tick = () => new Promise((r) => setTimeout(r, 10));
const html = (card) => card.shadowRoot.innerHTML;
const plain = (o) => JSON.parse(JSON.stringify(o));

const newCard = async (config = {}, { now = AFTERNOON, overrides = {}, hass = {}, mini = false } = {}) => {
  const fc = load({ now });
  const card = new (mini ? fc.FilamentMiniCard : fc.FilamentCard)();
  card.setConfig(config);
  card.hass = makeHass(overrides, hass);
  card.connectedCallback();
  await tick();
  return { fc, card };
};
const click = (card, dataset, detail = 1) => card.shadowRoot.listeners.click({ composedPath: () => [{ dataset }, card], stopPropagation() {}, detail });

const fc = load();

test("both pickers preselect only an unambiguous inventory without add-on sensors", () => {
  const id = "sensor.renamed";
  const inventory = { state: "1", attributes: { spools: [{ type: "PLA", remaining_g: 200 }] } };
  const hass = { states: { [id]: inventory, "sensor.weight": { state: "200", attributes: {} } } };
  for (const Card of [fc.FilamentCard, fc.FilamentMiniCard]) {
    assert.deepEqual(plain(Card.getStubConfig(hass)), { bambu_inventory: id });
    assert.deepEqual(plain(Card.getStubConfig(makeHass(hass.states))), {});
    assert.deepEqual(plain(Card.getStubConfig({ states: { ...hass.states, "sensor.second": inventory } })), {});
  }
});

test("the inventory dropdown includes empty Bambu inventories but not other spool sensors", () => {
  const empty = { state: "0", attributes: { spools: [], friendly_name: "Workshop" } };
  const editor = new fc.FilamentCardEditor();
  editor.hass = makeHass({ "sensor.shop": empty, "sensor.other": empty }, {
    entities: { "sensor.shop": { platform: "bambu_lab" }, "sensor.other": { platform: "other" } },
  });
  editor.setConfig({});
  const field = editor._form.schema.find((f) => f.name === "bambu_inventory");
  assert.deepEqual(plain(field.selector.select.options), [
    { value: "", label: "Filament Manager" },
    { value: "sensor.shop", label: "Workshop" },
  ]);
});

test("Bambu inventory replaces add-on data and sums remaining grams by material", async () => {
  const id = "sensor.my_inventory";
  const spools = [
    { type: "PLA", name: "<Red>", remaining_g: 45, remaining_pct: 9 },
    { type: "PLA", remaining_g: 100, remaining_pct: 10 },
    { type: "ABS", remaining_g: 500 },
  ];
  const overrides = { [id]: { state: "3", attributes: { spools } } };
  const { card } = await newCard({ bambu_inventory: id }, { overrides });
  assert.deepEqual(plain(card._model().total.by), [["PLA", 2], ["ABS", 1]]);
  assert.equal(card._model().alerts, 1);
  assert.match(html(card), /&lt;Red&gt;/);
  assert.doesNotMatch(html(card), /data-tab="prints"|data-key="unmatched"|data-key="pending"/);
  click(card, { action: "tab", tab: "stock" });
  await tick();
  assert.match(html(card), /145\s*g/);
  assert.match(html(card), /645\s*g/);
  assert.doesNotMatch(html(card), /Open Filament Manager/);
});

test("Bambu watches separate depleted, unknown and low stock without counting RFID checks", async () => {
  const id = "sensor.inventory";
  const spools = [
    { type: "PLA", name: "Matte", remaining_g: 120, total_g: 1000, color: "#FFFFFFFF" },
    { type: "PLA", name: "Basic", remaining_g: 10, total_g: 1000, color: "#FFFFFFFF" },
    { type: "ABS", remaining_g: null },
    { type: "PETG", remaining_g: 0 },
  ];
  const { card } = await newCard({
    bambu_inventory: id, low_threshold: 15, watch_materials: ["ABS", "PETG"],
    watch_colors: ["PLA · #FFFFFF", "PLA · #000000"],
  }, { overrides: { [id]: { state: "4", attributes: { spools } } } });
  const m = card._model();
  assert.deepEqual(plain(m.missing), ["PETG", "PLA · #000000"]);
  assert.deepEqual(plain(m.low.spools.map((s) => s.pct)), [1, 12]);
  assert.equal(m.alerts, 4);
  assert.equal(m.total.count, 2);
  assert.equal(m.unknown.length, 1);
  assert.match(html(card), /RFID checks/);
  click(card, { action: "counter", key: "empty" });
  await tick();
  assert.match(html(card), /PETG/);
  assert.doesNotMatch(html(card), /data-action="alert-detail"/);
});

test("AMS matches by UUID, keeps weight and percentage consistent and survives inventory loss", async () => {
  const id = "sensor.inventory";
  const tray = "sensor.example_ams_1_tray_1";
  const slot = { state: "PLA", attributes: { slot: 1, tray_uuid: "ABC", remain: 80 } };
  const spools = [{ type: "PLA", remaining_g: 50, total_g: 1000, rfid: "abc" }];
  const { card } = await newCard({ bambu_inventory: id, default_tab: "ams" }, {
    overrides: { [id]: { state: "1", attributes: { spools } }, [tray]: slot },
  });
  assert.match(html(card), /50\s*g/);
  assert.match(html(card), /5 %/);
  assert.doesNotMatch(html(card), /80 %/);
  card.hass = makeHass({ [id]: { state: "unavailable", attributes: {} }, [tray]: slot });
  await tick();
  assert.match(html(card), /Inventory unavailable/);
  assert.match(html(card), /80 %/);
});

test("mini card distinguishes missing Bambu data from an empty inventory and follows updates", async () => {
  const id = "sensor.my_inventory";
  const { card } = await newCard({ bambu_inventory: id }, { mini: true });
  assert.match(html(card), /class="warning"/);
  card.hass = makeHass({ [id]: { state: "0", attributes: { spools: [] } } });
  await tick();
  assert.match(html(card), /0 spools/);
  card.hass = makeHass({ [id]: { state: "unavailable", attributes: { spools: [] } } });
  await tick();
  assert.match(html(card), /class="warning"/);
});

test("the add-on's texts are read: low spools, unmatched trays, materials", () => {
  assert.deepEqual(plain(fc.parseSpool("Bambu Lab PETG Basic Blue (140g)")), { name: "Bambu Lab PETG Basic Blue", grams: 140 });
  assert.deepEqual(plain(fc.parseSpool("Sunlu PLA (12.5 g)")), { name: "Sunlu PLA", grams: 12.5 });
  assert.deepEqual(plain(fc.parseSpool("No weight")), { name: "No weight", grams: null });
  assert.deepEqual(plain(fc.parseTray("X1 Carbon:A4 (ABS)")), { printer: "X1 Carbon", slot: "A4", material: "ABS" });
  assert.deepEqual(plain(fc.parseTray("Lab: P1S:ext (PETG HF)")), { printer: "Lab: P1S", slot: "ext", material: "PETG HF" });
  assert.deepEqual(plain(fc.byMaterial({ PLA: 12, ABS: 2, PETG: 7, X: 0 })), [["PLA", 12], ["PETG", 7], ["ABS", 2]]);
  assert.equal(fc.materialColor("PLA Matte"), fc.materialColor("PLA"));
  assert.equal(fc.materialColor("Exotic CF"), fc.materialColor("Exotic CF"));
  assert.notEqual(fc.materialColor("PETG"), fc.materialColor("PLA"));
});

test("objects in the add-on's lists are read too, should it send them some day", () => {
  assert.deepEqual(plain(fc.parseSpool({ brand: "Sunlu", material: "PLA", color_name: "Red", current_weight_g: 80 })), { name: "Sunlu PLA Red", grams: 80 });
  assert.deepEqual(plain(fc.parseTray({ printer: "P1S", slot: "B2", material: "ASA" })), { printer: "P1S", slot: "B2", material: "ASA" });
});

test("no two materials of a card share a color, and the same materials keep the same colors", () => {
  const names = ["PLA", "PETG", "Wood", "Silk", "Marble", "Glow", "CF-X", "Metal", "Rubber", "Glass", "Stone", "Clay", "Foam", "Paper"];
  const pal = fc.materialPalette(names);
  assert.equal(new Set([...pal.values()]).size, names.length);
  assert.equal(pal.get("PLA"), fc.materialColor("PLA"));
  assert.deepEqual(plain([...fc.materialPalette([...names].reverse())].sort()), plain([...pal].sort()));
});

test("the sensors are found by the entity ids the add-on writes, printers sorted; the options take precedence", () => {
  const s = fc.sourcesOf(makeHass(), {});
  assert.equal(s.pending, "sensor.filament_manager_pending_usages");
  assert.equal(s.last_print, "sensor.filament_manager_last_print");
  assert.deepEqual(plain(s.printers), ["sensor.filament_manager_printer_p1s_status", "sensor.filament_manager_printer_x1_carbon_status"]);
  const hass = makeHass({ "sensor.my_pending": { state: "1", attributes: {} } });
  const o = fc.sourcesOf(hass, { entities: { pending: "sensor.my_pending", total: "sensor.missing" }, printers: ["sensor.filament_manager_printer_x1_carbon_status"] });
  assert.equal(o.pending, "sensor.my_pending");
  assert.equal(o.total, null);
  assert.deepEqual(plain(o.printers), ["sensor.filament_manager_printer_x1_carbon_status"]);
});

test("the add-on's page is found among the panels, or taken from manager_path", () => {
  assert.equal(fc.managerPath(makeHass(), {}), "/a0d7b954_filament_manager");
  assert.equal(fc.managerPath(makeHass(), { manager_path: "hassio/ingress/x_filament_manager" }), "/hassio/ingress/x_filament_manager");
  assert.equal(fc.managerPath(makeHass(), { manager_path: "" }), null);
  assert.equal(fc.managerPath(makeHass(), { manager_path: "//example.com/x" }), null);
  assert.equal(fc.managerPath(makeHass(), { manager_path: "https://example.com" }), null);
  assert.equal(fc.managerPath(makeHass({}, { panels: {} }), {}), null);
});

test("the full card: summary, printers, and the alerts tab first when there are alerts", async () => {
  const { card } = await newCard();
  const h = html(card);
  assert.match(h, /aria-label="In stock: 24"/);
  assert.match(h, /aria-label="Low: 3"/);
  assert.match(h, /aria-label="AMS: 1"/);
  assert.match(h, /aria-label="To confirm: 2"/);
  assert.match(h, /X1 Carbon · <span class="ps">Printing · 64 %<\/span>/);
  assert.match(h, /1 hr 12 min/);
  assert.match(h, /cable_clip_v3/);
  assert.match(h, /P1S · <span class="ps">Idle<\/span>/);
  assert.match(h, /data-tab="alerts" aria-selected="true"[^>]*>Alerts · 6</);
  assert.match(h, /AMS · X1 Carbon · A4/);
  assert.match(h, /ABS · no matching spool/);
  assert.match(h, /Desk organizer[\s\S]*Usage to confirm/);
  assert.match(h, /Below 20 %/);
  assert.match(h, /Sunlu TPU 95A Purple<\/span><span class="lv strong">60 g/);
  assert.match(h, /data-action="open" data-path="\/a0d7b954_filament_manager">Assign</);
  // The pill counts the alerts; the subtitle follows the print.
  assert.match(h, /class="chip s-alert"[^>]*aria-label="6 alerts"/);
  assert.match(h, /Printing · 64 % · 1 hr 12 min/);
});

test("nothing to check: the stock tab opens first, the pill says all is fine", async () => {
  const { card } = await newCard({}, { overrides: allGood });
  const h = html(card);
  assert.match(h, /data-tab="stock" aria-selected="true"/);
  assert.match(h, />Alerts</);
  assert.match(h, /aria-label="All good"/);
  assert.match(h, /24 spools/);
  assert.match(h, /<b>PLA<\/b><\/span><span class="lv">12 in stock<\/span><span class="le">9 empty/);
  assert.match(h, /Open Filament Manager/);
  click(card, { action: "tab", tab: "alerts" });
  assert.match(html(card), /Nothing to check/);
});

test("many materials: the most stocked by name, the rest gathered; long lists say how many more", async () => {
  const by = { PLA: 12, PETG: 7, TPU: 3, ABS: 2, ASA: 2, PC: 1, PA: 1, "PLA-CF": 1 };
  const many = Array.from({ length: 8 }, (_, i) => `Brand PLA Color ${i + 1} (${50 + i}g)`);
  const { card } = await newCard(
    { default_tab: "stock" },
    {
      overrides: {
        "sensor.filament_manager_total_spools": { state: "29", attributes: { by_material: by } },
        "sensor.filament_manager_low_stock_spools": { state: "8", attributes: { threshold_pct: 20, spools: many } },
      },
    },
  );
  const h = html(card);
  for (const k of ["PLA", "PETG", "TPU", "ABS"]) assert.match(h, new RegExp(`<b>${k}</b>`));
  assert.doesNotMatch(h, /<b>PC<\/b>/);
  assert.match(h, /<b>4 other materials<\/b><\/span><span class="lv">5 in stock/);
  assert.equal((h.match(/class="split"[\s\S]*?<\/div><\/div>/)[0].match(/flex:/g) || []).length, 5);
  click(card, { action: "tab", tab: "alerts" });
  assert.match(html(card), /\+ 3 more/);
  const { card: few } = await newCard({ default_tab: "stock", max_items: 20 }, { overrides: { "sensor.filament_manager_total_spools": { state: "29", attributes: { by_material: by } } } });
  assert.match(html(few), /<b>PLA-CF<\/b>/);
  assert.doesNotMatch(html(few), /other materials/);
});

test("the tabs switch, default_tab and tabs choose what is shown, leaving the page goes back to the default", async () => {
  const { card } = await newCard();
  click(card, { action: "tab", tab: "stock" });
  assert.match(html(card), /data-tab="stock" aria-selected="true"/);
  assert.equal(card.events.at(-1).type, "iron-resize");
  card.disconnectedCallback();
  card.connectedCallback();
  assert.match(html(card), /data-tab="alerts" aria-selected="true"/);
  const { card: c2 } = await newCard({ default_tab: "prints", tabs: ["stock", "prints"] });
  assert.doesNotMatch(html(c2), /data-tab="alerts"/);
  assert.match(html(c2), /data-tab="prints" aria-selected="true"/);
  const { card: c3 } = await newCard({ tabs: ["stock"] });
  assert.doesNotMatch(html(c3), /role="tablist"/);
  assert.match(html(c3), /In stock by material/);
});

test("the prints tab reads the week from the history of the last print sensor", async () => {
  const { card } = await newCard({ default_tab: "prints" });
  const call = card._hass.calls[0];
  assert.equal(call.type, "history/history_during_period");
  assert.deepEqual(plain(call.entity_ids), ["sensor.filament_manager_last_print"]);
  assert.equal(Date.parse(call.end_time) - Date.parse(call.start_time), 7 * 86400000 + 60000);
  assert.equal(call.no_attributes, false);
  const h = html(card);
  assert.match(h, /Last print · X1 Carbon/);
  assert.match(h, /<div class="lt">Desk organizer</);
  assert.match(h, /86 g/);
  assert.match(h, /€1\.94/);
  assert.match(h, /0\.42/);
  assert.match(h, /2 hr 5 min/);
  // The week: 341 g, €7.63, 2.3 kWh; the failed print says so.
  assert.match(h, /Last 7 days<\/b><span>341 g · €7\.63 · 2\.3 kWh/);
  assert.match(h, /Planter · failed/);
  assert.match(h, /class="chart"/);
  // Read once, kept for a while.
  card.hass = makeHass({ "sensor.filament_manager_pending_usages": { state: "1" } });
  await tick();
  assert.equal(card._hass.calls.length, 0);
});

test("a print renamed in the add-on afterwards stays one print, under its last name", async () => {
  const { history } = await import("../scripts/mock-states.mjs");
  const rows = history["sensor.filament_manager_last_print"];
  const renamed = { ...rows[1], s: "Planter v2", a: { ...rows[1].a } };
  const answer = { "sensor.filament_manager_last_print": [...rows.slice(0, 2), renamed, ...rows.slice(2)] };
  const { card } = await newCard({ default_tab: "prints" }, { hass: { answer } });
  const h = html(card);
  assert.match(h, /Planter v2 · failed/);
  assert.doesNotMatch(h, />Planter · failed/);
});

test("a history that cannot be read shows the last print alone", async () => {
  const { card } = await newCard({ default_tab: "prints" }, { hass: { answer: new Error("no recorder") } });
  const h = html(card);
  assert.match(h, /<div class="lt">Desk organizer</);
  assert.match(h, /Last 7 days<\/b><span>86 g · €1\.94 · 0\.4 kWh/);
  assert.doesNotMatch(h, /Planter/);
});

test("a click on a tile opens its sensor; an action opens the add-on's page", async () => {
  const { fc: f, card } = await newCard();
  click(card, { entity: "sensor.filament_manager_total_spools" });
  assert.equal(card.events.at(-1).type, "hass-more-info");
  assert.equal(card.events.at(-1).detail.entityId, "sensor.filament_manager_total_spools");
  click(card, { action: "open", path: "/a0d7b954_filament_manager" });
  assert.deepEqual(plain(f.window.pushed), ["/a0d7b954_filament_manager"]);
  assert.deepEqual(plain(f.window.windowEvents), ["location-changed"]);
});

test("no page for the add-on: no action button, the rows open their sensor", async () => {
  const { card } = await newCard({}, { hass: { panels: {} } });
  const h = html(card);
  assert.doesNotMatch(h, /data-action="open"/);
  assert.match(h, /data-entity="sensor.filament_manager_ams_unmatched"/);
});

test("the tab bar is used with the arrows, Home and End", async () => {
  const { card } = await newCard();
  const key = (k, tab) => card.shadowRoot.listeners.keydown({ key: k, target: { getAttribute: (a) => (a === "role" ? "tab" : null), dataset: { tab } }, preventDefault() {} });
  key("ArrowRight", "alerts");
  assert.match(html(card), /data-tab="stock" aria-selected="true" tabindex="0"/);
  key("ArrowLeft", "stock");
  key("ArrowLeft", "alerts");
  assert.match(html(card), /data-tab="prints" aria-selected="true"/);
  key("Home", "prints");
  assert.match(html(card), /data-tab="alerts" aria-selected="true"/);
  key("End", "alerts");
  assert.match(html(card), /data-tab="prints" aria-selected="true"/);
});

test("parts can be hidden, idle printers too", async () => {
  const { card } = await newCard({ show_summary: false, show_idle_printers: false, show_tabs: false });
  const h = html(card);
  assert.doesNotMatch(h, /class="summary"/);
  assert.doesNotMatch(h, /P1S/);
  assert.match(h, /X1 Carbon/);
  assert.doesNotMatch(h, /role="tablist"/);
});

test("no sensor of the add-on: a message says what to install", async () => {
  const overrides = Object.fromEntries(Object.keys(states).map((id) => [id, null]));
  const { card } = await newCard({}, { overrides });
  assert.match(html(card), /No Filament Manager sensor found/);
});

test("the mini card is the banner alone and switches to the full card and back", async () => {
  const { fc: f, card } = await newCard({}, { mini: true });
  assert.match(html(card), /class="banner zoomable"/);
  assert.doesNotMatch(html(card), /class="summary"/);
  assert.equal(card.getCardSize(), 2);
  click(card, { action: "zoom" });
  assert.match(html(card), /class="summary"/);
  // A tap elsewhere brings the compact view back.
  f.fire("pointerdown", { composedPath: () => [] });
  f.fire("pointerup", { composedPath: () => [] });
  assert.doesNotMatch(html(card), /class="summary"/);
  const { card: plainMini } = await newCard({ zoom: false, illustration: false }, { mini: true });
  assert.doesNotMatch(html(plainMini), /class="zoom"/);
  assert.match(html(plainMini), /class="header"/);
});

test("the banner: the workshop still at rest, the spool in use turning only while printing, a still badge when spools run low", async () => {
  const { card } = await newCard();
  const h = html(card);
  // Printing: the spool in use in the color of the most stocked material (PLA), its strand, the light on the progress.
  assert.match(h, /<g class="spin">/);
  assert.match(h, /class="strand" d="[^"]*" stroke="#e8590c"/);
  assert.match(h, /<circle class="fil" r="9.7" fill="#e8590c"/);
  assert.match(h, /class="lb"/);
  assert.match(h, /class="fc-ground"><div class="run" style="width:64%"><\/div>/);
  assert.match(h, /class="printer on"/);
  assert.doesNotMatch(h, /banner night/);
  // At rest: the printer off, nothing that moves.
  const { card: idle } = await newCard({}, { overrides: allGood });
  const i = html(idle);
  assert.match(i, /class="printer"/);
  assert.match(i, /class="spool empty"/);
  assert.doesNotMatch(i, /class="spin"|class="strand"|class="lb"|class="run"/);
  const { card: low } = await newCard({}, { overrides: { ...allGood, "sensor.filament_manager_low_stock_spools": states["sensor.filament_manager_low_stock_spools"] } });
  assert.match(html(low), /<circle class="lb" cx="304"/);
  // Paused: the progress stays, without the light, and the spool stands still.
  const { card: paused } = await newCard({}, { overrides: { "sensor.filament_manager_printer_x1_carbon_status": { state: "paused" } } });
  assert.match(html(paused), /class="fc-ground"><div style="width:64%">/);
  assert.match(html(paused), /class="printer"/);
  const { card: dark } = await newCard({}, { hass: { themes: { darkMode: true } } });
  assert.match(html(dark), /class="banner night/);
  const { card: day } = await newCard({ illustration_theme: "day" }, { hass: { themes: { darkMode: true } } });
  assert.doesNotMatch(html(day), /banner night/);
  const { card: classic } = await newCard({ illustration: false });
  assert.doesNotMatch(html(classic), /class="banner/);
  assert.match(html(classic), /class="header"/);
});

test("the header icon tells the most urgent status", async () => {
  const icon = async (overrides) => html((await newCard({}, { overrides })).card).match(/class="type-icon s-(\w+)"/)[1];
  assert.equal(await icon({}), "alert");
  assert.equal(await icon({ "sensor.filament_manager_ams_unmatched": { state: "0" } }), "info");
  assert.equal(await icon(allGood), "ok");
  assert.equal(await icon({ ...allGood, "sensor.filament_manager_low_stock_spools": { state: "2" } }), "warn");
});

test("the cards are translated", async () => {
  const { card } = await newCard({ language: "fr" });
  assert.match(html(card), /Alertes · 6/);
  assert.match(html(card), /En stock/);
  assert.match(html(card), /Associer/);
});

test("every language has every text, and the editor lists them all", () => {
  const keys = Object.keys(fc.STRINGS.en).sort();
  for (const [l, table] of Object.entries(fc.STRINGS)) assert.deepEqual(plain(Object.keys(table).sort()), keys, l);
  assert.deepEqual(plain(fc.LANGUAGES.map(([l]) => l).sort()), Object.keys(fc.STRINGS).sort());
  assert.equal(Object.keys(fc.STRINGS).length, 22);
});

test("the editor keeps the YAML minimal", () => {
  const out = fc.cleanConfig({ title: "", show_summary: true, show_tabs: false, tabs: ["alerts", "stock", "prints"], default_tab: "auto", days: 7, max_items: 3, printers: [], entities: { pending: "sensor.x" } });
  assert.deepEqual(plain(out), { show_tabs: false, max_items: 3, entities: { pending: "sensor.x" } });
});

test("the editors: the mini card's lists the full card's options its detail view uses", () => {
  const names = (Cls) => {
    const ed = new Cls();
    ed.hass = makeHass();
    ed.setConfig({});
    return ed._form.schema.flatMap((f) => (f.type === "grid" ? f.schema.map((x) => x.name) : [f.name]));
  };
  const full = names(fc.FilamentCardEditor);
  const mini = names(fc.FilamentMiniCardEditor);
  for (const name of full) assert.ok(mini.includes(name), name);
  assert.ok(mini.includes("zoom"));
  assert.ok(full.includes("default_tab") && full.includes("tabs"));
  assert.equal(fc.FilamentCard.getConfigElement().constructor, fc.FilamentCardEditor);
  assert.equal(fc.FilamentMiniCard.getConfigElement().constructor, fc.FilamentMiniCardEditor);
});

test("visual editor: schema and labels set again once the language's translations are in", () => {
  const t = load();
  const fr = { ...t.STRINGS.fr };
  for (const k of Object.keys(fr)) t.STRINGS.fr[k] = t.STRINGS.en[k];
  const ed = new t.FilamentCardEditor();
  const config = { type: "custom:filament-card", language: "fr" };
  ed.hass = makeHass();
  ed.setConfig(config);
  const form = ed._form;
  const [schema, label] = [form.schema, form.computeLabel];
  assert.equal(label({ name: "show_summary" }), t.STRINGS.en.show_summary);
  Object.assign(t.STRINGS.fr, fr);
  ed.setConfig(config);
  assert.notEqual(form.schema, schema);
  assert.equal(form.computeLabel({ name: "show_summary" }), fr.show_summary);
});

test("no rewrite under a press: drawn after its release, and at once by its click", async () => {
  const { card } = await newCard();
  const before = html(card);
  card._pressing = true;
  card._tab = "stock";
  card._update();
  assert.equal(html(card), before, "no rewrite under the pointer");
  card._onPressEnd();
  await tick();
  assert.match(html(card), /data-tab="stock" aria-selected="true"/, "drawn right after the release");
  card.disconnectedCallback();
  assert.equal(card._pressing, false);
});

test("mock states carry no personal name", () => {
  assert.ok(Object.keys(states).every((id) => id.startsWith("sensor.filament_manager_")));
});

test("charter: no filled button, tiles with a 10 px radius", async () => {
  const { card } = await newCard();
  const css = html(card).match(/<style>([\s\S]*?)<\/style>/g).join("\n");
  const rule = (sel) => css.match(new RegExp(`(?:^|[}\\s])${sel.replace(/[.()]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  assert.doesNotMatch(rule(".act"), /background:/);
  assert.doesNotMatch(rule(".tab"), /background:/);
  assert.match(rule(".tile"), /border-radius: 10px/);
  assert.match(rule(".row"), /border-radius: 10px/);
});

test("Bambu watches given as a single YAML value count as a list of one", async () => {
  const id = "sensor.inventory";
  const spools = [{ type: "PLA", remaining_g: 500, total_g: 1000 }];
  const { card } = await newCard({ bambu_inventory: id, watch_materials: "PETG", watch_colors: "PLA · #000000" }, { overrides: { [id]: { state: "1", attributes: { spools } } } });
  assert.deepEqual(plain(card._model().missing), ["PETG", "PLA · #000000"]);
});

test("Bambu alerts tab carries the alert count and the offline warning reads the same with or without AMS", async () => {
  const id = "sensor.inventory";
  const spools = [{ type: "PLA", remaining_g: 20, total_g: 1000 }];
  const { card } = await newCard({ bambu_inventory: id }, { overrides: { [id]: { state: "1", attributes: { spools } } } });
  assert.match(html(card), /Alerts · 1/);
  const tray = "sensor.example_ams_1_tray_1";
  const slot = { state: "PLA", attributes: { slot: 1, tray_uuid: "ABC", remain: 80 } };
  card.hass = makeHass({ [id]: { state: "unavailable", attributes: {} } });
  await tick();
  assert.match(html(card), /Bambu Lab · Inventory unavailable/);
  card.hass = makeHass({ [id]: { state: "unavailable", attributes: {} }, [tray]: slot });
  await tick();
  assert.match(html(card), /Bambu Lab · Inventory unavailable/);
});

test("every translation table has the Bambu inventory keys, in snake_case", () => {
  for (const key of ["bambu_inventory", "inventory_unavailable", "out_of_stock", "rfid_checks", "unmatched_ams_slots", "all_printers"]) {
    for (const [lang, table] of Object.entries(fc.STRINGS)) assert.ok(table[key], `${lang}: ${key}`);
  }
  assert.deepEqual(Object.keys(fc.STRINGS.en).filter((k) => /^fc[A-Z]/.test(k)), []);
});
