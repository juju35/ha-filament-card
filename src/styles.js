// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

export const BASE_STYLE = `
  :host { --fc-ok: var(--success-color, #2b8a3e); --fc-warn: var(--warning-color, #e8890c); --fc-alert: var(--error-color, #c92a2a);
          --fc-info: var(--info-color, #1c7ed6); --fc-idle: var(--secondary-text-color, #9e9e9e); --fc-accent: #e8590c;
          display: block; min-width: 0; --fc-natural-width: 400px; }
  /* A size container has no width of its own content: this empty grid gives the card a natural width without a minimum. */
  :host::before { content: ""; display: grid; grid-template-columns: minmax(0, var(--fc-natural-width)); height: 0; }
  ha-card { overflow: hidden; container: fc-card / inline-size; }
  .icon { width: 18px; height: 18px; fill: currentColor; flex: none; }
  .clickable { cursor: pointer; }
  [role="button"]:focus-visible, button:focus-visible, a:focus-visible { outline: 2px solid var(--primary-color, var(--fc-accent)); outline-offset: 2px; border-radius: 6px; }
  /* Status tints (--c): green ok, amber running low or printing, red alert, blue to confirm, grey idle. */
  .s-ok { --c: var(--fc-ok); } .s-warn { --c: var(--fc-warn); } .s-alert { --c: var(--fc-alert); }
  .s-info { --c: var(--fc-info); } .s-idle { --c: var(--fc-idle); }
  .header { display: flex; align-items: center; gap: 10px; padding: 12px 12px 0; }
  .type-icon { position: relative; width: 40px; height: 40px; border-radius: 50%; display: flex; flex: none; align-items: center; justify-content: center;
               background: color-mix(in srgb, var(--c, var(--fc-accent)) 16%, transparent); transition: background-color .3s ease; }
  .type-icon .icon { width: 24px; height: 24px; fill: color-mix(in srgb, var(--c, var(--fc-accent)) 75%, var(--primary-text-color)); }
  .titles { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
  :host([hide-title]) .titles .name, :host([hide-subtitle]) .titles > .sub { display: none; }
  .name { font-size: 16px; font-weight: 500; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sub { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .titles .sub { color: color-mix(in srgb, var(--c, var(--fc-idle)) 70%, var(--primary-text-color)); font-weight: 500; }
  .chip { display: inline-flex; align-items: center; gap: 4px; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; white-space: nowrap;
          background: color-mix(in srgb, var(--c) 15%, transparent);
          color: color-mix(in srgb, var(--c) 60%, var(--primary-text-color)); flex: none; box-sizing: border-box; }
  .chip .dot { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--c); }
  .chip-text { white-space: nowrap; }
  /* The status pill: on the title row, 8 px after the title, only when the whole title and the pill's whole label
     fit there; otherwise on its own line under the subtitle. Its dot alone when the banner has no room left for its
     label (pill-dot): the label stays in its title and for screen readers. Measured after each render (_fitPill). */
  .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .trow .name { flex: 0 1 auto; min-width: 0; }
  .titles.pill-below .trow { display: contents; }
  .titles.pill-below .sub { order: 1; }
  .titles.pill-below .chip { order: 2; align-self: flex-start; margin-top: 2px; }
  .titles.pill-dot .chip { padding: 4px; }
  .titles.pill-dot .chip-text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .warning { padding: 16px; color: var(--secondary-text-color); }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }
  .bar { height: 6px; border-radius: 3px; background: var(--divider-color, rgba(127,127,127,.25)); overflow: hidden; }
  .bar > div { height: 100%; border-radius: 3px; background: var(--c, var(--fc-accent)); }
  .zoom { all: unset; flex: none; cursor: pointer; width: 24px; height: 24px; margin: -4px -4px -4px 0; border-radius: 50%;
          display: grid; place-items: center; color: var(--secondary-text-color); }
  .zoom .icon { width: 16px; height: 16px; }
  .zoom:hover { background: color-mix(in srgb, var(--fc-idle) 16%, transparent); color: var(--primary-text-color); }
  @container fc-card (max-width: 200px) {
    .chip { padding: 4px; }
    .chip-text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  }
`;

export const FULL_STYLE = `
  .content { padding: 12px; display: flex; flex-direction: column; gap: 10px; }
  .tile { position: relative; display: flex; flex-direction: column; gap: 2px; padding: 10px; border-radius: 10px; min-width: 0;
          background: var(--secondary-background-color, rgba(127,127,127,.08)); box-sizing: border-box; }
  .badge { position: absolute; top: 8px; right: 8px; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
  .summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .summary.inventory { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .summary .v { font-size: 18px; font-weight: 700; line-height: 1.25; }
  .summary .k { font-size: 12px; font-weight: 500; color: color-mix(in srgb, var(--c) 75%, var(--primary-text-color));
                white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 8px; }
  .printer { flex-direction: row; align-items: center; gap: 10px; }
  .pic { width: 32px; height: 32px; border-radius: 50%; flex: none; display: grid; place-items: center;
         background: color-mix(in srgb, var(--c) 16%, transparent); }
  .pic .icon { width: 16px; height: 16px; fill: color-mix(in srgb, var(--c) 75%, var(--primary-text-color)); }
  .ptext { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; padding-right: 12px; }
  .prow { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; min-width: 0; }
  .prow .pn { font-weight: 700; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .prow .ps { color: color-mix(in srgb, var(--c) 75%, var(--primary-text-color)); font-weight: 600; }
  .prow .pt { color: var(--secondary-text-color); white-space: nowrap; flex: none; }
  .ptext .bar { height: 5px; }
  .file { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tabs { display: flex; border-bottom: 1px solid var(--divider-color, rgba(127,127,127,.25)); margin: 0 -2px; }
  .tab { all: unset; flex: 1; box-sizing: border-box; min-height: 44px; padding: 0 6px; text-align: center; cursor: pointer;
         font-size: 14px; font-weight: 600; color: var(--secondary-text-color); border-bottom: 2px solid transparent; margin-bottom: -1px;
         white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tab:hover { color: var(--primary-text-color); }
  .tab[aria-selected="true"] { color: var(--primary-text-color); border-bottom-color: var(--fc-accent); }
  .panel { display: flex; flex-direction: column; gap: 8px; }
  .row { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; min-width: 0;
         background: var(--secondary-background-color, rgba(127,127,127,.08)); }
  .row .dot, .lines .dot { width: 10px; height: 10px; border-radius: 50%; flex: none; background: var(--c); }
  .row .rt { flex: 1; min-width: 0; }
  .row .rn, .lines .ln { font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .row .rs { font-size: 12px; font-weight: 600; color: color-mix(in srgb, var(--c) 75%, var(--primary-text-color)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .act { all: unset; box-sizing: border-box; flex: none; display: inline-flex; align-items: center; height: 36px; padding: 0 14px; border-radius: 18px; cursor: pointer;
         font-size: 13px; font-weight: 600; color: color-mix(in srgb, var(--c) 80%, var(--primary-text-color));
         box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 45%, transparent); }
  .act:hover { background: color-mix(in srgb, var(--c) 10%, transparent); }
  .lines { display: flex; flex-direction: column; padding: 2px 12px; border-radius: 10px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
  .lines > div { display: flex; align-items: center; gap: 10px; padding: 8px 0; min-width: 0; }
  .lines > div + div { border-top: 1px solid var(--divider-color, rgba(127,127,127,.25)); }
  .lines .ln { flex: 1; font-weight: 400; }
  .lines .shade-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(99px,100%),1fr)); gap: 5px;
    border: 0; padding: 0 0 10px; }
  .shade-grid .shade { display: flex; align-items: center; gap: 4px; padding: 5px; font-size: 11px;
    font-variant-numeric: tabular-nums; background: var(--ha-card-background,var(--card-background-color)); border-radius: 10px; }
  .shade-grid .sample { display: grid; place-items: center; flex: none; width: 18px; height: 18px; border-radius: 50%;
    background: var(--shade),repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0 0/8px 8px;
    box-shadow: inset 0 0 0 1px #0003, 0 0 0 1px #8884; color: #333; font-weight: bold; }
  .shade-grid .mass { margin-inline-start: auto; color: var(--secondary-text-color); white-space: nowrap; }
  .ams-unit { display: grid; gap: 8px; padding: 11px; border-radius: 10px; background: var(--secondary-background-color,#8881); }
  .ams-head, .ams-dry { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 4px; font-size: 12px; color: var(--secondary-text-color); }
  .ams-head b { color: var(--primary-text-color); font-size: 14px; }
  .ams-slots { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(62px,100%),1fr)); gap: 5px; }
  .ams-slot { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; color: inherit; font: inherit; font-size: 12px; cursor: pointer; padding: 7px 2px; border: 0; border-radius: 10px; background: var(--ha-card-background,var(--card-background-color)); }
  .ams-slot:disabled { cursor: default; opacity: .65; }
  .ams-slot:is(:hover,:focus-visible,[aria-expanded=true]):enabled { outline: 2px solid var(--primary-color); outline-offset: -2px; }
  .ams-slot b { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ams-slot small { font-size: 11px; color: var(--secondary-text-color); }
  .ams-slot.loaded { box-shadow: inset 0 0 0 2px var(--success-color,#219653); }
  .ams-slot.loaded small { color: var(--success-color,#219653); font-weight: 700; }
  .ams-slot .reel { width: 32px; height: 32px; border-radius: 50%; box-shadow: inset 0 0 0 1px #8887;
    background:radial-gradient(circle,#aaa 13%,#ddd 14% 25%,#8887 26% 28%,transparent 29%),
      linear-gradient(var(--fil),var(--fil)),repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0 0/8px 8px; }
  .ams-slots.single .ams-slot { flex-direction: row; justify-content: space-evenly; flex-wrap: wrap; }
  .shade-grid button.shade { font-family: inherit; color: inherit; cursor: pointer; border: 0; min-height: 44px; font-size: 12px; position: relative; }
  .fc-group { padding: 0 10px; background: var(--secondary-background-color,#8881); border-radius: 10px; }
  .fc-group .shade-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(103px,100%),1fr)); gap: 6px; grid-auto-flow: row dense; padding-bottom: 10px; }
  .fc-group .shade-grid .sample { width: 21px; height: 21px; }
  .fc-group .shade-grid .mass { color: var(--primary-text-color); font-weight: 500; }
  .fc-group .in-ams::after { content: ""; position: absolute; left: 19px; top: 24px; width: 7px; height: 7px; background: var(--success-color,#219653); border: 2px solid var(--card-background-color,#fff); border-radius: 50%; }
  .fc-material,.fc-link,.fc-filter,.inventory button.tile { font: inherit; color: inherit; cursor: pointer; border: 0; text-align: start; }
  .fc-material,.fc-link,.fc-filter { background: none; display: flex; align-items: center; gap: 7px; min-height: 44px; padding: 3px 0; font-size: 13px; }
  .fc-material { width: 100%; min-height: 54px; }
  .fc-material > span:first-child { width: 9px; height: 9px; border-radius: 50%; flex: none; }
  .fc-material span:nth-child(2) { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .fc-material small { display: block; font-size: 12px; color: var(--secondary-text-color); margin-top: 2px; }
  .fc-material b { font-size: 14px; }
  .fc-material strong { white-space: nowrap; font-variant-numeric: tabular-nums; }
  .fc-link { color: var(--primary-text-color); font-weight: 600; justify-content: center; width: 100%; }
  .fc-filter { padding: 4px 9px; border-radius: 10px; background: var(--secondary-background-color,#8881); }
  .fc-filter[aria-pressed=true] { box-shadow: inset 0 0 0 2px var(--primary-color); }
  .fc-actions { display: flex; flex-wrap: wrap; gap: 5px; }
  .fc-group ha-icon,.fc-link ha-icon,.ams-unit ha-icon { --mdc-icon-size: 18px; vertical-align: middle; }
  .fc-detail { grid-column: 1/-1; padding: 6px; background: var(--divider-color,#8882); border-radius: 10px; }
  .fc-detail .fc-link { justify-content: space-between; padding: 0 6px; }
  .spool-list { display: grid; gap: 6px; }
  .spool-list small { display: block; margin-top: 6px; color: var(--secondary-text-color); font-size: 12px; }
  .ams-unit .fc-meter { display: block; border-radius: 6px; height: 5px; width: 80%; background: var(--divider-color,#8882); overflow: hidden; }
  .ams-unit .fc-meter i { display: block; height: 100%; background: var(--primary-color); }
  .ams-unit .single .fc-meter { width: 16%; }
  .ams-unit .fc-running { color: var(--warning-color,#ed9500); font-weight: 700; }
  .fc-alert { display: flex; text-align: left; align-items: center; gap: 9px; font: inherit; font-size: 13px;
    color:inherit; padding:10px; min-height:48px; background:var(--secondary-background-color,#8881); border-radius:10px; border:0; cursor:pointer; }
  .fc-alert span:nth-child(2) { flex: 1; overflow-wrap: anywhere; }
  .fc-alert small { display: block; font-size: 12px; color: var(--secondary-text-color); margin-top: 3px; }
  .fc-alert .fc-swatch { flex: none; width: 22px; height: 22px; border-radius: 50%; box-shadow: inset 0 0 0 1px #8887;
    background:linear-gradient(120deg,var(--colors)),repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0 0/8px 8px; }
  .fc-alert[aria-expanded=true] { outline: 2px solid var(--primary-color); outline-offset: -2px; }
  .fc-issue { padding: 10px; border-left: 3px solid var(--warning-color,#eb9400); font-size: 13px; overflow-wrap: anywhere; }
  .fc-check { font-size: 13px; line-height: 1.55; padding: 6px; overflow-wrap: anywhere; }
  .fc-check summary { cursor: pointer; padding: 12px 0; font-weight: 600; }
  .inventory button.tile:hover, .fc-material:hover, .fc-link:hover { filter: brightness(.94); }
  .inventory button.tile:focus-visible, .fc-material:focus-visible, .fc-link:focus-visible, .fc-alert:focus-visible, .fc-filter:focus-visible { outline: 2px solid var(--primary-color); }
  .ams-unit .ams-slot b { white-space: normal; overflow-wrap: anywhere; }
  .ams-unit .ams-head b { overflow-wrap: anywhere; }
  .ams-unit .ams-slot small { font-size: 12px; }
  .ams-unit .reel { outline: 2px solid #8885; outline-offset: 2px; margin: 4px; }
  @container fc-card (max-width: 330px) { .ams-unit .ams-slots:not(.single) { grid-template-columns: 1fr 1fr; } }
  .shade-grid button.shade:is(:hover,:focus-visible,[aria-expanded=true]) { outline: 2px solid var(--primary-color); outline-offset: -1px; }
  .shade-grid .spool-list { grid-column: 1 / -1; display: grid; gap: 5px; }
  .spool-list article { padding: 9px 10px; background: var(--ha-card-background,var(--card-background-color)); border-radius: 10px; font-size: 13px; overflow-wrap: anywhere; }
  .spool-list .spool-info { display: flex; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
  .spool-list .spool-data { font-size: 12px; color: var(--secondary-text-color); }
  .spool-list .level { margin: 7px 0; height: 5px; border-radius: 6px; background: var(--divider-color,#8883); overflow: hidden; }
  .spool-list .level span { display: block; height: 100%; background: var(--primary-color); }
  .lines .ln.more, .row .rs.more { color: var(--secondary-text-color); font-weight: 500; }
  .lines .lv { font-size: 13px; white-space: nowrap; color: var(--secondary-text-color); }
  .lines .lv.strong { color: color-mix(in srgb, var(--c) 75%, var(--primary-text-color)); font-weight: 600; }
  .lines .le { font-size: 13px; color: var(--secondary-text-color); white-space: nowrap; min-width: 64px; text-align: right; }
  .empty { display: flex; align-items: center; gap: 8px; padding: 14px 12px; border-radius: 10px; font-size: 14px; font-weight: 500;
           background: color-mix(in srgb, var(--fc-ok) 10%, transparent); color: color-mix(in srgb, var(--fc-ok) 75%, var(--primary-text-color)); }
  .empty .icon { fill: var(--fc-ok); }
  .head { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; margin-bottom: 8px; }
  .head b { font-weight: 700; } .head span { color: var(--secondary-text-color); text-align: right; }
  .split { display: flex; height: 10px; border-radius: 5px; overflow: hidden; gap: 2px; }
  .split > div { min-width: 3px; }
  .last .lk { font-size: 12px; color: var(--secondary-text-color); }
  .last .lt { font-size: 15px; font-weight: 700; margin: 2px 0 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .figs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  .figs .v { font-size: 17px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .figs .k { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .figs .k.st { color: color-mix(in srgb, var(--c) 75%, var(--primary-text-color)); font-weight: 600; }
  .chart { display: flex; align-items: flex-end; gap: 6px; height: 48px; }
  .chart > div { flex: 1; border-radius: 3px 3px 0 0; background: color-mix(in srgb, var(--fc-warn) 40%, transparent); min-height: 2px; }
  .chart > div.today { background: var(--fc-warn); }
  .chart > div.none { background: var(--divider-color, rgba(127,127,127,.25)); }
  .days { display: flex; gap: 6px; font-size: 11px; color: var(--secondary-text-color); margin-top: 4px; }
  .days span { flex: 1; text-align: center; }
  @container fc-card (max-width: 360px) {
    .summary { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .figs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container fc-card (max-width: 260px) {
    .act { padding: 0 10px; }
    .lines .le { display: none; }
  }
`;

export const MINI_STYLE = `
  :host { --fc-natural-width: 340px; }
  .content { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 8px; }
  .mini-line { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--secondary-text-color); min-width: 0; }
  .mini-line span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;

// The illustrated header, quiet unless a printer prints: a workshop, 230 × 80 (x 200 to 430), with a pegboard of ten spools
// in the colors of the materials in stock and a 3D printer on the workbench.
// At rest: the printer is off and nothing moves; the spools show from full to nearly empty (a still amber badge on that one
// when spools run low), the last one empty (dashed) when spools were used up.
// While printing: the spool in use, in the color of the most stocked material, turns slowly and feeds its strand to the lit
// printer, and a light runs along the ground strip, filled with the print's progress. Every animation loops in 2.4 s
// (the spool turns a quarter turn, its spokes in a cross), so the README GIFs loop seamlessly.
export const spoolSvg = (x, y, r, color, fill, inside = "") => {
  const hub = r * 0.4;
  const fil = hub + Math.max(0, Math.min(1, fill)) * (r * 0.84 - hub);
  return `<g class="spool${fill > 0 ? "" : " empty"}" transform="translate(${x} ${y})"><circle class="flange" r="${r}"/>${
    fill > 0 ? `<circle class="fil" r="${fil.toFixed(1)}" fill="${color}"/><circle class="wind" r="${((fil + hub) / 2).toFixed(1)}"/>` : ""
  }${inside || `<circle class="hub" r="${hub.toFixed(1)}"/><circle class="hole" r="${(r * 0.17).toFixed(1)}"/>`}</g>`;
};

// The other spools of the pegboard: their place, and how full each one is.
export const SPOOLS = [[234, 16, 1], [254.5, 16, 0.8], [275, 16, 1], [295.5, 16, 0.55], [316, 16, 0.9], [234, 41, 0.7], [254.5, 41, 1], [295.5, 41, 0.12], [316, 41, 0.45]];

export const sceneSvg = ({ colors = [], printing = false, low = false, empty = false, night = false } = {}) => {
  const k = (day, dark) => (night ? dark : day);
  const c = colors.length ? colors : ["#e8590c", "#1c7ed6", "#7048e8", "#2f9e44", "#f2b03d"];
  const spools = SPOOLS.map(([x, y, fill], i) => spoolSvg(x, y, 9.3, c[(i + 1) % c.length], i === 8 && empty ? 0 : fill)).join("");
  const spin = '<g class="spin"><circle class="hub" r="4.6"/><circle class="hole" r="2"/><path class="spoke" d="M0 -4.6V-2M0 2V4.6M-4.6 0H-2M2 0H4.6"/></g>';
  const holes = Array.from({ length: 36 }, (_, i) => `<circle cx="${230 + (i % 9) * 11.5}" cy="${9 + Math.floor(i / 9) * 13}" r=".8"/>`).join("");
  return `<svg class="shelf-art" viewBox="200 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <rect x="222" y="2" width="106" height="54" fill="${k("#e3c49a", "#5b4636")}" rx="1.5"/><g fill="${k("#b98f63", "#33261c")}">${holes}</g>
    ${spools}
    ${printing ? `<circle cx="275" cy="41" r="16" fill="${c[0]}" opacity=".2"/>` : ""}${spoolSvg(275, 41, 11.5, c[0], 1, printing ? spin : "")}
    <rect x="214" y="62" width="216" height="4" fill="${k("#a87447", "#6b4d35")}" rx="1"/>
    <rect x="222" y="66" width="8" height="14" fill="${k("#8a5a34", "#4f3827")}"/>
    <rect x="414" y="66" width="8" height="14" fill="${k("#8a5a34", "#4f3827")}"/>
    <rect x="236" y="57" width="26" height="5" fill="#ffc531" rx="0.8"/>
    <rect x="238" y="53" width="18" height="4" fill="#3fb8e8" rx="0.8"/>
    <g class="printer${printing ? " on" : ""}"><rect x="340" y="6" width="76" height="56" fill="#24303d" rx="4"/><rect x="345" y="11" width="66" height="43" rx="1.5" fill="${printing ? "#ffe6ad" : "#6a7789"}"/>
    <path d="M345 24H411" stroke="#7b8794" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="368" y="19" width="17" height="12" fill="#3d4854" rx="1.5"/>
    <path d="M373 31h7l-2.5 4.5h-2Z" fill="#8b98a8"/>
    <rect x="351" y="50" width="54" height="2.5" fill="#59636f" rx="1"/>
    ${printing ? `<path d="M362 50V42h6v-4h17v4h5v8Z" fill="${c[0]}"/><path d="M362 47h28M362 44.5h28M368 41.5h17" stroke="#000" stroke-width="0.6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".25"/>` : ""}
    <rect x="358" y="56" width="24" height="4" fill="#14191f" rx="1"/><rect x="359.5" y="57" width="13.5" height="2" fill="${printing ? "#ff9d2e" : "#8b98a8"}" rx="0.8"/><circle cx="406" cy="58" r="1.5" fill="#2fb457"/><path d="M390 6V2h16v4Z" fill="#59636f"/></g>
    ${printing ? `<path class="strand" d="M286 36Q312 -2 356 4Q376 7 376.5 19" stroke="${c[0]}"/>` : ""}
    ${low ? '<circle class="lb" cx="304" cy="33" r="5"/><path d="M304 30.2v3.2M304 35.4v.1" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>' : ""}
  </svg>`;
};

// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
export const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".fc-art")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};

export const BANNER_STYLE = `
  .banner { position: relative; overflow: hidden; height: var(--fc-banner-h, 90px); color: #2b2118; background: linear-gradient(#fdeee2, #f7d3b8); }
  .banner.night { color: #fff; background: linear-gradient(#33261e, #46342a); }
  /* The workshop stands on the strip and fades in after the text; --fc-art-w is the width the text leaves it. */
  .fc-art { position: absolute; right: 0; bottom: var(--fc-ground-h, 10px); width: 230px; height: 80px;
            -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); }
  .shelf-art { display: block; width: 100%; height: 100%; }
  .shelf-art .flange { fill: #fff; stroke: #8b98a8; stroke-width: .8; }
  .shelf-art .hub { fill: #fff; } .shelf-art .hole { fill: #59636f; }
  .shelf-art .wind { fill: none; stroke: rgba(0,0,0,.18); stroke-width: .8; }
  .shelf-art .spoke { stroke: #59636f; stroke-width: 1.2; stroke-linecap: round; }
  .shelf-art .empty .flange { fill: none; stroke-width: 1.2; stroke-dasharray: 3 2.4; }
  .shelf-art .spin { animation: fc-spin 9.6s linear infinite; transform-box: fill-box; transform-origin: center; }
  .shelf-art .strand { fill: none; stroke-width: 2; stroke-linecap: round; stroke-dasharray: 6 5; animation: fc-feed 1.2s linear infinite; }
  .shelf-art .lb { fill: var(--fc-warn); stroke: #fff; stroke-width: 1.2; }
  .night .shelf-art .flange { fill: #aeb8c6; } .night .shelf-art .hub { fill: #c4cdd8; }
  .night .shelf-art .empty .flange { fill: none; stroke: #aeb8c6; }
  /* The ground strip: the wooden floor, filled from the left with the print's progress. */
  .fc-ground { position: absolute; left: 0; right: 0; bottom: 0; height: var(--fc-ground-h, 10px); background: linear-gradient(#b98a5c, #b98a5c) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #dcb077 0 40px, #c79a5f 40px 41px); }
  .night .fc-ground { background: linear-gradient(#6b5335, #6b5335) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #5b4630 0 40px, #4a3825 40px 41px); }
  .fc-ground > div { height: 100%; background: var(--fc-warn); }
  /* While printing, a light runs along the filled part. */
  .fc-ground > div.run { background-image: linear-gradient(90deg, transparent, rgba(255,255,255,.6), transparent); background-size: 60px 100%;
                         background-repeat: no-repeat; animation: fc-shine 2.4s linear infinite; }
  .htext { position: absolute; z-index: 1; left: 12px; top: 0; bottom: var(--fc-ground-h, 10px); right: calc(var(--fc-art-w, 226px) + 16px);
           display: flex; align-items: center; gap: 10px; min-width: 0; }
  .htext .titles { flex: 1 1 auto; min-width: 0; gap: 1px; justify-content: center; }
  .banner .name { font-weight: 600; }
  .banner .type-icon { background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.7)); }
  .banner.night .type-icon { background: color-mix(in srgb, var(--c) 28%, rgba(255,255,255,.06)); }
  .banner .titles .sub { color: color-mix(in srgb, var(--c) 70%, #2b2118); }
  .banner.night .titles .sub { color: color-mix(in srgb, var(--c) 55%, #ffffff); }
  .banner .chip { line-height: 16px; background: color-mix(in srgb, var(--c) 16%, rgba(255,255,255,.8)); color: color-mix(in srgb, var(--c) 65%, #2b2118); }
  .banner.night .chip { background: color-mix(in srgb, var(--c) 30%, rgba(20,14,8,.55)); color: color-mix(in srgb, var(--c) 40%, #ffffff); }
  .banner.zoomable .fc-art { right: 26px; --sf2: 14px; } .banner.zoomable .htext { right: calc(var(--fc-art-w, 226px) + 40px); }
  .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; margin: 0; color: #5c4630; background: rgba(255,255,255,.55);
                  box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); }
  .banner.night .zoom { color: #f1e6da; background: rgba(0,0,0,.28); box-shadow: inset 0 0 0 1px rgba(255,255,255,.12); }
  @container fc-card (max-width: 420px) { .banner { --fc-art-w: 120px; } }
  @container fc-card (max-width: 330px) { .fc-art { width: 172px; height: 60px; } }
  @container fc-card (max-width: 300px) { .banner { --fc-art-w: 66px; } .fc-art { width: 126px; height: 44px; } }
  @container fc-card (max-width: 220px) { .banner { --fc-art-w: 0px; } .fc-art { display: none; } }
  @keyframes fc-spin { to { transform: rotate(360deg); } }
  @keyframes fc-feed { to { stroke-dashoffset: -22; } }
  @keyframes fc-shine { from { background-position: -60px 0; } to { background-position: calc(100% + 60px) 0; } }
`;
