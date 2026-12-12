// Mock Home Assistant data for the screenshots and the tests: the sensors the Filament Manager add-on pushes through
// the States API (they are not in the entity registry), on Saturday 12 December 2026, with one Bambu Lab printer
// printing and a second one idle, a tray of the AMS with no matching spool, two prints whose usage waits for
// confirmation and three spools under the 20 % threshold. Neutral names only.
const sensor = (entity_id, state, attributes = {}) => ({ entity_id, state: String(state), attributes });

export const states = {};
export const entities = {};
const add = (s) => {
  states[s.entity_id] = s;
};

add(sensor("sensor.filament_manager_pending_usages", 2, { friendly_name: "Filament Manager: Pending Usages", icon: "mdi:scale", unit_of_measurement: "jobs", print_jobs: ["Desk organizer", "Hinge test"] }));
add(
  sensor("sensor.filament_manager_low_stock_spools", 3, {
    friendly_name: "Filament Manager: Low Stock Spools",
    unit_of_measurement: "spools",
    threshold_pct: 20,
    spools: ["Bambu Lab PETG Basic Blue (140g)", "Bambu Lab PLA Matte White (95g)", "Sunlu TPU 95A Purple (60g)"],
  }),
);
add(sensor("sensor.filament_manager_ams_unmatched", 1, { friendly_name: "Filament Manager: Unmatched AMS Trays", unit_of_measurement: "trays", trays: ["X1 Carbon:A4 (ABS)"] }));
add(sensor("sensor.filament_manager_total_spools", 24, { friendly_name: "Filament Manager: Total Spools", unit_of_measurement: "spools", by_material: { ABS: 2, PETG: 7, PLA: 12, TPU: 3 } }));
add(sensor("sensor.filament_manager_consumed_spools", 17, { friendly_name: "Filament Manager: Consumed Spools", unit_of_measurement: "spools", by_material: { ABS: 1, PETG: 5, PLA: 9, TPU: 2 } }));

// The prints of the week, oldest first: the history of sensor.filament_manager_last_print (its state is the name of
// the last finished print, its attributes the figures of that print).
const PRINTS = [
  ["Cable clips x20", "2026-12-06T18:20:00+01:00", 3720, true, 48, 1.08, 0.31, ["PLA"]],
  ["Planter", "2026-12-07T21:05:00+01:00", 5400, false, 31, 0.7, 0.4, ["PLA"]],
  ["Phone stand", "2026-12-08T19:40:00+01:00", 6000, true, 64, 1.42, 0.46, ["PETG"]],
  ["Drawer handles", "2026-12-10T08:55:00+01:00", 7900, true, 112, 2.49, 0.58, ["PLA", "PETG"]],
  ["Hinge test", "2026-12-11T17:30:00+01:00", 1500, true, 0, 0, 0.09, []],
  ["Desk organizer", "2026-12-12T14:32:00+01:00", 7500, true, 86, 1.94, 0.42, ["PLA", "PETG"]],
];
const lastPrint = ([name, finished, duration, success, grams, cost, kwh, materials]) => ({
  friendly_name: "Filament Manager: Last Print",
  icon: "mdi:printer-3d",
  printer: "X1 Carbon",
  started_at: new Date(Date.parse(finished) - duration * 1000).toISOString(),
  finished_at: new Date(Date.parse(finished)).toISOString(),
  duration_seconds: duration,
  success,
  total_grams: grams,
  total_cost: cost,
  energy_kwh: kwh,
  url: null,
  materials,
});
add(sensor("sensor.filament_manager_last_print", PRINTS.at(-1)[0], lastPrint(PRINTS.at(-1))));
// history/history_during_period answer, in Home Assistant's compressed form (s: state, a: attributes, lu: seconds).
export const history = {
  "sensor.filament_manager_last_print": PRINTS.map((p) => ({ s: p[0], a: lastPrint(p), lu: Date.parse(p[1]) / 1000 })),
};

const printer = (slug, name, state, extra = {}) =>
  add(
    sensor(`sensor.filament_manager_printer_${slug}_status`, state, {
      friendly_name: `Filament Manager: ${name}`,
      icon: "mdi:printer-3d-nozzle",
      printer: name,
      mc_percent: null,
      mc_remaining_time: null,
      subtask_name: null,
      gcode_state: state.toUpperCase(),
      ...extra,
    }),
  );
printer("x1_carbon", "X1 Carbon", "running", { mc_percent: 64, mc_remaining_time: 72, subtask_name: "cable_clip_v3", gcode_state: "RUNNING" });
printer("p1s", "P1S", "idle", { gcode_state: "IDLE" });

export const hassConfig = { time_zone: "Europe/Paris", currency: "EUR" };
// The add-on's ingress panel ("Filament Manager" in the sidebar).
export const panels = { a0d7b954_filament_manager: { component_name: "custom", url_path: "a0d7b954_filament_manager", title: "Filament Manager" } };

// Instant of the captures (Paris time): mid-afternoon, a print in progress.
export const AFTERNOON = "2026-12-12T15:42:00+01:00";

// Overrides of the animated states, one per animation.
// printing — a print in progress, stock running low: the spool in use turns and feeds the strand, the low badge pings
export const printing = {};
// idle — nothing printing, all good: still shelf, no badge (no animation: a still capture)
export const allGood = {
  "sensor.filament_manager_pending_usages": { state: "0", attributes: { ...states["sensor.filament_manager_pending_usages"].attributes, print_jobs: [] } },
  "sensor.filament_manager_low_stock_spools": { state: "0", attributes: { ...states["sensor.filament_manager_low_stock_spools"].attributes, spools: [] } },
  "sensor.filament_manager_ams_unmatched": { state: "0", attributes: { ...states["sensor.filament_manager_ams_unmatched"].attributes, trays: [] } },
  "sensor.filament_manager_printer_x1_carbon_status": { state: "idle", attributes: { ...states["sensor.filament_manager_printer_x1_carbon_status"].attributes, mc_percent: null, mc_remaining_time: null, subtask_name: null } },
};
// low — nothing printing, spools running low: the low badge pings alone
export const lowOnly = {
  ...allGood,
  "sensor.filament_manager_low_stock_spools": states["sensor.filament_manager_low_stock_spools"],
};
