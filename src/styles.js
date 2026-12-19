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

// The illustrated header, quiet unless a printer prints.
// At rest: a workshop shelf with four spools of the most stocked materials, each as full as it shows — a full one, one
// used a little, a nearly empty one (a still amber badge on it when spools run low), and an empty one (dashed, when
// spools were used up, otherwise half full). Nothing moves.
// While printing: one big spool in the color of the most stocked material turns slowly and feeds its strand to the
// right, and a light runs along the ground strip, filled with the print's progress. Every animation loops in 2.4 s
// (the spool turns a quarter turn, its spokes in a cross), so the README GIFs loop seamlessly.
export const spoolSvg = (x, color, fill) => {
  const r = 7 + Math.max(0, Math.min(1, fill)) * 13;
  const body =
    fill > 0
      ? `<circle class="fil" cx="0" cy="0" r="${r.toFixed(1)}" fill="${color}"/><path class="wind" d="M${(-r * 0.7).toFixed(1)} ${(-r * 0.35).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(r * 0.7).toFixed(1)} ${(-r * 0.35).toFixed(1)}"/>`
      : "";
  return `<g class="spool" transform="translate(${x} 40)"><circle class="flange" r="22"/>${body}<circle class="hub" r="7"/><circle class="hole" r="3"/></g>`;
};

export const shelfSvg = (c, low, empty) =>
  '<rect class="board" x="0" y="64" width="220" height="5" rx="2"/>' +
  '<rect class="bracket" x="20" y="69" width="4" height="9"/><rect class="bracket" x="196" y="69" width="4" height="9"/>' +
  spoolSvg(30, c[0], 1) +
  spoolSvg(80, c[1], 0.75) +
  spoolSvg(130, c[2], 0.15) +
  (low ? '<circle class="lb" cx="146" cy="24" r="5"/>' : "") +
  (empty
    ? '<g class="spool empty" transform="translate(180 40)"><circle class="flange" r="22"/><circle class="hub" r="7"/><circle class="hole" r="3"/></g>'
    : spoolSvg(180, c[0], 0.5));

// The big spool, on the right of the box (a narrow card shows its right part only).
export const bigSpoolSvg = (color, low) =>
  '<g transform="translate(180 37)"><circle class="flange" r="33"/>' +
  `<circle class="fil" r="27" fill="${color}"/><path class="wind" d="M-19 -13A23 23 0 0 1 19 -13"/>` +
  '<g class="spin"><circle class="hub" r="10"/><circle class="hole" r="3.5"/><path class="spoke" d="M0 -10V-5M0 5V10M-10 0H-5M5 0H10"/></g></g>' +
  `<path class="strand" d="M204 60C212 72 222 76 240 77" stroke="${color}"/>` +
  (low ? '<circle class="lb" cx="203" cy="10" r="5"/>' : "");

export const sceneSvg = ({ colors = [], printing = false, low = false, empty = false } = {}) => {
  const c = [...colors, "#e8590c", "#1c7ed6", "#7048e8", "#868e96"].slice(0, 3);
  return `<svg class="shelf-art" viewBox="0 0 220 80" aria-hidden="true">${printing ? bigSpoolSvg(c[0], low) : shelfSvg(c, low, empty)}</svg>`;
};

export const BANNER_STYLE = `
  .banner { position: relative; overflow: hidden; height: var(--fc-banner-h, 90px); color: #2b2118; background: #fff5ec; }
  .banner.night { color: #fff; background: #231c15; }
  /* The shelf (viewBox 220 × 80, 82 px high) stands on the strip; the box shows its right part only on a narrow card. */
  .fc-art { position: absolute; right: 8px; bottom: var(--fc-ground-h, 6px); height: 82px; width: var(--fc-art-w, 226px); overflow: hidden; }
  .shelf-art { position: absolute; right: 0; bottom: 0; height: 100%; width: 226px; display: block; overflow: visible; }
  .shelf-art .board { fill: #c9a27e; } .shelf-art .bracket { fill: #b08a67; }
  .shelf-art .flange { fill: #f4e6d8; stroke: #c9a27e; stroke-width: 2; }
  .shelf-art .hub { fill: #fff5ec; stroke: #c9a27e; stroke-width: 2; } .shelf-art .hole { fill: #c9a27e; }
  .shelf-art .wind { fill: none; stroke: rgba(255,255,255,.35); stroke-width: 1.5; stroke-linecap: round; }
  .shelf-art .spoke { stroke: #c9a27e; stroke-width: 1.5; stroke-linecap: round; }
  .shelf-art .empty .flange { fill: none; stroke-dasharray: 4 4; }
  .shelf-art .spin { animation: fc-spin 9.6s linear infinite; transform-box: fill-box; transform-origin: center; }
  .shelf-art .strand { fill: none; stroke-width: 2.2; stroke-linecap: round; stroke-dasharray: 6 5; animation: fc-feed 1.2s linear infinite; }
  .shelf-art .lb { fill: var(--fc-warn); stroke: #fff5ec; stroke-width: 2; }
  .night .shelf-art .board { fill: #7a5c40; } .night .shelf-art .bracket { fill: #6a4f37; }
  .night .shelf-art .flange { fill: #3a2e22; stroke: #7a5c40; }
  .night .shelf-art .hub { fill: #231c15; stroke: #7a5c40; } .night .shelf-art .hole, .night .shelf-art .spoke { fill: #7a5c40; stroke: #7a5c40; }
  .night .shelf-art .lb { stroke: #231c15; }
  .night .shelf-art .empty .flange { fill: none; }
  /* The ground strip: the shelf's wood, filled from the left with the print's progress. */
  .fc-ground { position: absolute; left: 0; right: 0; bottom: 0; height: var(--fc-ground-h, 6px); background: #d9b48f; }
  .night .fc-ground { background: #8a6a4b; }
  .fc-ground > div { height: 100%; background: var(--fc-warn); }
  /* While printing, a light runs along the filled part. */
  .fc-ground > div.run { background-image: linear-gradient(90deg, transparent, rgba(255,255,255,.6), transparent); background-size: 60px 100%;
                         background-repeat: no-repeat; animation: fc-shine 2.4s linear infinite; }
  .htext { position: absolute; z-index: 1; left: 12px; top: 0; bottom: var(--fc-ground-h, 6px); right: calc(var(--fc-art-w, 226px) + 16px);
           display: flex; align-items: center; gap: 10px; min-width: 0; }
  .htext .titles { flex: 1 1 auto; min-width: 0; gap: 1px; justify-content: center; }
  .banner .name { font-weight: 600; }
  .banner .type-icon { background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.7)); }
  .banner.night .type-icon { background: color-mix(in srgb, var(--c) 28%, rgba(255,255,255,.06)); }
  .banner .titles .sub { color: color-mix(in srgb, var(--c) 70%, #2b2118); }
  .banner.night .titles .sub { color: color-mix(in srgb, var(--c) 55%, #ffffff); }
  .banner .chip { line-height: 16px; background: color-mix(in srgb, var(--c) 16%, rgba(255,255,255,.8)); color: color-mix(in srgb, var(--c) 65%, #2b2118); }
  .banner.night .chip { background: color-mix(in srgb, var(--c) 30%, rgba(20,14,8,.55)); color: color-mix(in srgb, var(--c) 40%, #ffffff); }
  .banner.zoomable .fc-art { right: 32px; } .banner.zoomable .htext { right: calc(var(--fc-art-w, 226px) + 40px); }
  .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; margin: 0; color: #5c4630; background: rgba(255,255,255,.55);
                  box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); }
  .banner.night .zoom { color: #f1e6da; background: rgba(0,0,0,.28); box-shadow: inset 0 0 0 1px rgba(255,255,255,.12); }
  @container fc-card (max-width: 420px) { .banner { --fc-art-w: 120px; } }
  @container fc-card (max-width: 300px) { .banner { --fc-art-w: 66px; } }
  @container fc-card (max-width: 220px) { .banner { --fc-art-w: 0px; } }
  @keyframes fc-spin { to { transform: rotate(360deg); } }
  @keyframes fc-feed { to { stroke-dashoffset: -22; } }
  @keyframes fc-shine { from { background-position: -60px 0; } to { background-position: calc(100% + 60px) 0; } }
`;
