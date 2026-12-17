var ln=String.raw`
  --smap-d-paper: #fbfaf5; --smap-d-ink: #1f2633; --smap-d-line: #e3e0d4;
  --wb-marker: #2453d4; --wb-marker-soft: rgba(36, 83, 212, .12);
  --wb-red: #c9302a; --wb-red-soft: rgba(201, 48, 42, .1);
  --wb-green: #1d8a4b; --wb-green-soft: rgba(29, 138, 75, .12);
  --wb-amber: #a86f12; --wb-amber-soft: rgba(214, 150, 20, .14); --wb-hl: #ffd84d;
  --wb-tint-blue: rgba(36, 83, 212, .18); --wb-tint-green: rgba(29, 138, 75, .2); --wb-tint-amber: rgba(214, 150, 20, .24);
  --wb-tint-red: rgba(201, 48, 42, .16); --wb-tint-grey: rgba(31, 38, 51, .14);
  --wb-sticky: #fff3a8; --wb-sticky-ink: #3b3417;
  --wb-shadow: 0 10px 30px rgba(31, 38, 51, .12), 0 2px 6px rgba(31, 38, 51, .08);`,ts=String.raw`
  --smap-d-paper: #1a1d21; --smap-d-ink: #ece8dc; --smap-d-line: #353a42;
  --wb-marker: #86a8ff; --wb-marker-soft: rgba(134, 168, 255, .14);
  --wb-red: #ff7c6e; --wb-red-soft: rgba(255, 124, 110, .12);
  --wb-green: #63d293; --wb-green-soft: rgba(99, 210, 147, .13);
  --wb-amber: #f0b44c; --wb-amber-soft: rgba(240, 180, 76, .14); --wb-hl: #8a7215;
  --wb-tint-blue: rgba(134, 168, 255, .24); --wb-tint-green: rgba(99, 210, 147, .22); --wb-tint-amber: rgba(240, 180, 76, .24);
  --wb-tint-red: rgba(255, 124, 110, .2); --wb-tint-grey: rgba(236, 232, 220, .13);
  --wb-sticky: #4a4220; --wb-sticky-ink: #f6edc4;
  --wb-shadow: 0 10px 30px rgba(0, 0, 0, .45), 0 2px 6px rgba(0, 0, 0, .3);`;var dn=String.raw`
.smap {${ln}
  --wb-paper: var(--smap-paper, var(--smap-d-paper)); --wb-ink: var(--smap-ink, var(--smap-d-ink)); --wb-line: var(--smap-line, var(--smap-d-line));
  --wb-paper-2: color-mix(in srgb, var(--wb-ink) 6%, var(--wb-paper)); --wb-dot: color-mix(in srgb, var(--wb-ink) 16%, var(--wb-paper));
  --wb-ink-2: color-mix(in srgb, var(--wb-ink) 74%, var(--wb-paper)); --wb-ink-3: color-mix(in srgb, var(--wb-ink) 55%, var(--wb-paper));
  --wb-card: color-mix(in srgb, var(--wb-ink) 3%, var(--wb-paper));
  --hand: ${'"Shantell Sans", ui-rounded, system-ui, sans-serif'}; --smap-sans: ${'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'};
  display: grid; grid-template-rows: auto auto auto auto; background: var(--wb-paper); color: var(--wb-ink); font: 14px/1.45 var(--smap-sans); min-width: 0; border-radius: inherit; overflow: hidden;
}
@media screen and (prefers-color-scheme: dark) { :root:not([data-theme="light"]):not([data-print]) .smap {${ts} } }
@media screen { :root[data-theme="dark"]:not([data-print]) .smap {${ts} } }
.smap button { font: inherit; color: inherit; }
.smap-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding: 8px 12px; border-bottom: 1px solid var(--wb-line); min-width: 0; }
.smap-crumbs { display: none; align-items: center; gap: 6px; font-size: 13px; color: var(--wb-ink-3); white-space: nowrap; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.smap.focused > .smap-bar .smap-crumbs, .smap.leveled > .smap-bar .smap-crumbs { display: flex; }
.smap-crumbs button { background: none; border: 0; padding: 0; cursor: pointer; color: var(--wb-marker); font-weight: 600; }
.smap-crumbs b { color: var(--wb-ink); font-weight: 650; }
.smap-chips { display: flex; flex-wrap: wrap; gap: 6px; flex: 1 1 220px; min-width: 0; padding: 2px 0; }
.smap-chip { border: 1.5px solid var(--wb-line); background: transparent; border-radius: 999px; padding: 4px 12px; max-width: 100%; white-space: normal; text-align: left; cursor: pointer; font-size: 13px; font-weight: 500; color: var(--wb-ink-2); }
.smap-chip:hover { border-color: var(--wb-ink-3); color: var(--wb-ink); }
.smap-chip[aria-pressed="true"] { background: var(--wb-ink); color: var(--wb-paper); border-color: var(--wb-ink); }
.smap-chip.ok::before, .smap-chip.fail::before, .smap-chip.wait::before { content: ""; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--wb-red); margin-right: 7px; vertical-align: 1px; }
.smap-chip.ok::before { background: var(--wb-green); }
.smap-chip.wait::before { background: none; box-shadow: inset 0 0 0 1.5px var(--wb-ink-3); }
.smap-tools { flex: none; display: flex; gap: 6px; margin-left: auto; }
.smap-tools button { height: 30px; min-width: 32px; border-radius: 9px; border: 1px solid var(--wb-line); background: var(--wb-card); cursor: pointer; font-weight: 600; padding: 0 10px; box-shadow: 0 1px 2px rgba(0, 0, 0, .06); }
.smap-tools button:hover, .smap-open:hover { border-color: var(--wb-ink-3); }
.smap-canvas { position: relative; min-width: 0; height: 360px; max-height: var(--smap-max-h, 80vh); overflow: hidden; touch-action: pan-y; }
.smap.dialog > .smap-canvas { height: auto; max-height: none; touch-action: none; }
.smap.inline-fit > .smap-canvas { max-height: none; }
.smap.compact > .smap-canvas { touch-action: auto; }
.smap-canvas svg { width: 100%; height: 100%; display: block; cursor: grab; user-select: none; -webkit-user-select: none; }
.smap-canvas svg.dragging { cursor: grabbing; }
.smap.compact > .smap-canvas svg { cursor: pointer; }
.smap:not(.compact).cut > .smap-canvas svg { -webkit-mask-image: linear-gradient(to right, transparent, #000 var(--fl, 0px), #000 calc(100% - var(--fr, 0px)), transparent), linear-gradient(to bottom, transparent, #000 var(--ft, 0px), #000 calc(100% - var(--fb, 0px)), transparent); -webkit-mask-composite: source-in; mask-image: linear-gradient(to right, transparent, #000 var(--fl, 0px), #000 calc(100% - var(--fr, 0px)), transparent), linear-gradient(to bottom, transparent, #000 var(--ft, 0px), #000 calc(100% - var(--fb, 0px)), transparent); mask-composite: intersect; }
.smap.compact.cut > .smap-canvas svg { -webkit-mask-image: linear-gradient(to right, #000 86%, transparent), linear-gradient(to bottom, #000 82%, transparent); -webkit-mask-composite: source-in; mask-image: linear-gradient(to right, #000 86%, transparent), linear-gradient(to bottom, #000 82%, transparent); mask-composite: intersect; }
.smap.compact > .smap-bar, .smap.compact > .smap-readout { display: none; }
.smap.compact > .smap-canvas svg .lanes, .smap.compact > .smap-canvas svg .lab, .smap.compact > .smap-canvas svg .spine { display: none; }
.smap-glimpse { display: none; flex-wrap: wrap; align-items: center; gap: 6px; padding: 8px 12px 10px; border-top: 1px solid var(--wb-line); }
.smap.compact > .smap-glimpse { display: flex; }
.smap-open { border: 1.5px solid var(--wb-ink); background: var(--wb-ink); color: var(--wb-paper) !important; border-radius: 999px; padding: 4px 14px; cursor: pointer; font-size: 13px; font-weight: 650; white-space: nowrap; }
.smap-readout { padding: 7px 12px 9px; border-top: 1px solid var(--wb-line); font-size: 13px; line-height: 1.5; color: var(--wb-ink-2); min-height: 1.5em; overflow-wrap: anywhere; }
.smap-readout b { color: var(--wb-ink); font-weight: 650; }
.smap-deeper { margin-left: 6px; border: 1px solid var(--wb-marker); background: var(--wb-marker-soft); color: var(--wb-marker) !important; border-radius: 999px; padding: 1px 10px; cursor: pointer; font-size: 12.5px; font-weight: 650; white-space: nowrap; }
.smap-deeper:hover { background: var(--wb-marker); color: var(--wb-paper) !important; }
.smap-readout ol { display: inline; margin: 0; padding: 0; list-style: none; }
.smap-readout li { display: inline; margin-right: 12px; }
.smap-readout li .n { display: inline-block; min-width: 18px; height: 18px; border-radius: 9px; background: var(--wb-marker); color: var(--wb-paper); font: 700 11px/18px var(--smap-sans); text-align: center; margin-right: 5px; vertical-align: 1px; }
.smap-readout li.risk .n { background: var(--wb-red); }
.smap-readout li.stop .n { background: var(--wb-ink-2); }
.smap-hint .pan, .smap.cut .smap-hint .click { display: none; }
.smap.cut .smap-hint .pan { display: inline; color: var(--wb-ink-2); font-weight: 600; }
.smap-pathline, .smap-storyline { display: none; margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--wb-line); }
.smap-readout > :is(.smap-pathline, .smap-storyline):first-child, .smap-readout > .smap-hint:first-child + :is(.smap-pathline, .smap-storyline) { margin-top: 0; padding-top: 0; border-top: 0; }
.smap-story-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 6px; vertical-align: 1px; background: var(--wb-ink-3); }
.smap-story-dot.ok { background: var(--wb-green); }
.smap-story-dot.fail { background: var(--wb-red); }
.smap-story-dot.pending { background: var(--wb-amber); }
.smap-problems { padding: 12px 14px; color: var(--wb-red); font-size: 13px; }
.smap-problems ul { margin: 6px 0 0; padding-left: 18px; }
.smap-dialog { padding: 0; margin: 0; border: 0; width: 100vw; height: 100vh; height: 100dvh; max-width: 100vw; max-height: 100dvh; background: var(--wb-paper, #fbfaf5); overflow: hidden; }
.smap-dialog::backdrop { background: rgba(20, 22, 26, .5); }
.smap.printing { break-inside: avoid; }
.smap.printing > .smap-canvas { max-height: none; }
.smap.printing .smap-chrome, .smap.printing .smap-hint { display: none !important; }
.smap.printing .smap-pathline, .smap.printing .smap-storyline { display: block; }
.smap.printing > .smap-readout:not(:has(> :not(.smap-hint))) { display: none; }
.smap-dialog > .smap { height: 100%; grid-template-rows: auto minmax(0, 1fr) auto auto; border-radius: 0; }
.smap svg text { font-family: var(--hand); fill: var(--wb-ink); }
.smap svg .t-ink2 { fill: var(--wb-ink-2); }
.smap svg .t-ink3 { fill: var(--wb-ink-3); }
.smap svg .t-red { fill: var(--wb-red); }
.smap svg .t-green { fill: var(--wb-green); }
.smap svg .t-marker { fill: var(--wb-marker); }
.smap svg .t-amber { fill: var(--wb-amber); }
.smap svg .t-sticky { fill: var(--wb-sticky-ink); }
.smap svg .t-paper { fill: var(--wb-paper); }
.smap svg .t-sans { font-family: var(--smap-sans); font-variant-numeric: tabular-nums; }
.smap svg .t-caps { font-family: var(--smap-sans); text-transform: uppercase; letter-spacing: .08em; }
.smap svg .halo { paint-order: stroke; stroke: var(--wb-paper); stroke-width: 7px; stroke-linejoin: round; }
.smap svg .k-ink path { stroke: var(--wb-ink); }
.smap svg .k-ink2 path { stroke: var(--wb-ink-2); }
.smap svg .k-ink3 path { stroke: var(--wb-ink-3); }
.smap svg .k-red path { stroke: var(--wb-red); }
.smap svg .k-green path { stroke: var(--wb-green); }
.smap svg .k-marker path { stroke: var(--wb-marker); }
.smap svg .k-amber path { stroke: var(--wb-amber); }
.smap svg .k-hl path { stroke: var(--wb-hl); }
.smap svg .f-blue path { stroke: var(--wb-tint-blue); }
.smap svg .f-green path { stroke: var(--wb-tint-green); }
.smap svg .f-amber path { stroke: var(--wb-tint-amber); }
.smap svg .f-red path { stroke: var(--wb-tint-red); }
.smap svg .f-grey path { stroke: var(--wb-tint-grey); }
.smap svg .f-sticky path { fill: var(--wb-sticky); stroke: none; }
.smap svg .fh-ink { fill: var(--wb-ink); }
.smap svg .fh-ink2 { fill: var(--wb-ink-2); }
.smap svg .fh-ink3 { fill: var(--wb-ink-3); }
.smap svg .fh-marker { fill: var(--wb-marker); }
.smap svg .fh-red { fill: var(--wb-red); }
.smap svg .dotgrid circle { fill: var(--wb-dot); }
.smap svg .paper { fill: var(--wb-paper); }
.smap svg .paper2 { fill: var(--wb-paper-2); }
.smap svg .paper.box { fill: transparent; }
.smap svg .disc { fill: var(--wb-marker); }
.smap svg .disc.risk { fill: var(--wb-red); }
.smap svg .disc.stop { fill: var(--wb-ink-2); }
.smap svg .bd .base { fill: var(--wb-paper); }
.smap svg .bd .face { fill: var(--wb-paper); stroke: var(--wb-ink-3); stroke-width: 1.2; }
.smap svg .bd.fail .face { fill: var(--wb-red-soft); stroke: var(--wb-red); }
.smap svg .bd.warn .face { fill: var(--wb-amber-soft); stroke: var(--wb-amber); }
.smap svg .bd.wait .face { fill: var(--wb-paper-2); }
.smap svg .bub path { fill: var(--wb-paper); stroke: var(--wb-ink-2); stroke-width: 1.3; }
.smap svg .pill rect { fill: none; stroke: var(--wb-ink-3); stroke-width: 1.1; }
.smap svg .pill.warn rect { stroke: var(--wb-amber); }
.smap svg .overview, .smap svg .inside-layer { transition: opacity .35s; }
.smap svg .inside-layer { opacity: 0; pointer-events: none; }
.smap.inside > .smap-canvas svg .overview { opacity: 0; pointer-events: none; }
.smap.inside > .smap-canvas svg .inside-layer { opacity: 1; pointer-events: auto; }
.smap svg .block { cursor: pointer; transition: opacity .35s; outline: none; }
.smap svg .block .hit { fill: transparent; }
.smap svg .block:hover .ring, .smap svg .block:focus-visible .ring, .smap svg .block.sel .ring { opacity: 1; }
.smap svg .ring { opacity: 0; transition: opacity .2s; }
.smap svg .link, .smap svg .lab, .smap svg .spine, .smap svg .frame, .smap svg .lanes, .smap svg .thesis { transition: opacity .35s; }
.smap svg .dim { opacity: .25; }
.smap svg .gone { opacity: 0; pointer-events: none; }
.smap svg .step { cursor: pointer; }
.smap svg .step .hl { opacity: 0; transition: opacity .2s; }
.smap svg .step.hot .hl { opacity: .7; }
.smap svg .part { cursor: pointer; outline: none; }
.smap svg .part .sel { opacity: 0; }
.smap svg .part.on .sel, .smap svg .part:focus-visible .sel { opacity: 1; }
.smap svg .ghostcard { cursor: pointer; opacity: .78; }
.smap svg .ghostcard:hover { opacity: 1; }
.smap svg .sibcard { cursor: pointer; }
.smap svg .sibcard:hover .paper { fill: var(--wb-paper-2); }
.smap svg .overview .rec:not(.lit) { display: none; }
.smap svg .edge .hit { stroke: transparent; fill: none; stroke-width: 16; }
.smap svg .edge, .smap svg .elab { transition: opacity .15s; }
.smap svg .edge.faint { opacity: 0; pointer-events: none; }
.smap svg .elab.faint { opacity: 0; pointer-events: none; }
.smap svg .edge.faint.hov, .smap svg .edge.faint.on, .smap svg .elab.faint.hov, .smap svg .elab.faint.on { opacity: 1; }
.smap svg .inside-art.hovering .edge:not(.hov), .smap svg .inside-art.hovering .elab:not(.hov) { opacity: .28; }
.smap svg .inside-art.picked .edge:not(.on), .smap svg .inside-art.picked .elab:not(.on) { opacity: .4; }
.smap.still svg, .smap.still svg * { transition: none !important; }
@media print {
  .smap-chrome, .smap-hint { display: none !important; }
  .smap-pathline, .smap-storyline { display: block; }
  .smap-readout:not(:has(> :not(.smap-hint))) { display: none; }
}
:root[data-print] .smap .smap-chrome, :root[data-print] .smap .smap-hint { display: none !important; }
:root[data-print] .smap .smap-pathline, :root[data-print] .smap .smap-storyline { display: block; }
:root[data-print] .smap > .smap-readout:not(:has(> :not(.smap-hint))) { display: none; }
.smap.clean { --smap-d-paper: #fbfbfc; --smap-d-ink: #172033; --smap-d-line: #e2e5eb; --wb-marker: #2f5bd8; --wb-marker-soft: rgba(47, 91, 216, .13); --wb-sticky: #fff4c2; --wb-sticky-ink: #3d3412; --wb-amber: #9a6a14; }
@media screen and (prefers-color-scheme: dark) { :root:not([data-theme="light"]):not([data-print]) .smap.clean { --smap-d-paper: #16191e; --smap-d-ink: #e8eaee; --smap-d-line: #30353d; --wb-marker: #8aa9ff; --wb-marker-soft: rgba(138, 169, 255, .16); --wb-sticky: #463f22; --wb-sticky-ink: #f4ebc3; } }
@media screen { :root[data-theme="dark"]:not([data-print]) .smap.clean { --smap-d-paper: #16191e; --smap-d-ink: #e8eaee; --smap-d-line: #30353d; --wb-marker: #8aa9ff; --wb-marker-soft: rgba(138, 169, 255, .16); --wb-sticky: #463f22; --wb-sticky-ink: #f4ebc3; } }
.smap.clean svg text { font-family: var(--smap-sans); }
.smap.clean svg .dotgrid circle { fill: color-mix(in srgb, var(--wb-ink) 8%, var(--wb-paper)); }
.smap.clean svg .block { filter: drop-shadow(0 1px 1.5px rgba(16, 24, 40, .09)); }
.smap.clean svg .f-blue path { fill: var(--wb-tint-blue); stroke: none; opacity: .5; }
.smap.clean svg .f-green path { fill: var(--wb-tint-green); stroke: none; opacity: .7; }
.smap.clean svg .f-amber path { fill: var(--wb-tint-amber); stroke: none; }
.smap.clean svg .f-red path { fill: var(--wb-tint-red); stroke: none; }
.smap.clean svg .f-grey path { fill: var(--wb-tint-grey); stroke: none; }
.smap.clean svg .k-hl path { stroke: var(--wb-marker-soft); }
.smap.clean svg .note { filter: drop-shadow(0 1px 2px rgba(16, 24, 40, .16)); }
.smap.clean svg .note .k-ink3 path { stroke: color-mix(in srgb, var(--wb-sticky-ink) 18%, var(--wb-sticky)); }
.smap.clean .smap-chip { border-width: 1px; font-weight: 550; }
.smap.clean .smap-tools button { border-radius: 8px; box-shadow: none; }
`,rs={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},hn={...rs,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},cs={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:12.5,weight:650,lh:15,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:12,weight:700,lh:15,sans:!0},tag:{size:11,weight:700,lh:13,sans:!0},lane:{size:11.5,weight:650,lh:14,sans:!0},disc:{size:12,weight:700,lh:15,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},pn={...cs,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},es={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},un={sketch:{ty:rs,glimpse:hn,ly:es,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:cs,glimpse:pn,ly:{...es,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var fn={main:0,background:1,control:2},Ae=["Main path","Background","Control"],mn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},gn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},ss={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},bn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},ns=new Set(["service","worker","app"]),he=new Set(["store","log"]),wn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},ye={ok:"✓",fail:"✗",warn:"!",info:""},xn={ok:"ok",fail:"fail",pending:"wait"},ut=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),bt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},pe=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),St=(t,e,s)=>Math.max(e,Math.min(s,t)),it=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),ve=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),oe=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),kn=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),$e=null,Se=new Map,ct=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Se.has(s))$e=$e||document.createElement("canvas").getContext("2d"),$e.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Se.set(s,$e.measureText(t).width);return Se.get(s)},yn=(t,e,s)=>{if(ct(t,s)<=e)return[t];let n=[],a="";for(let o of t.split(/(?<=[/_.:-])/))for(let i of ct(o,s)>e?[...o]:[o])if(a&&ct(a+i,s)>e)n.push(a),a=i;else a+=i;if(a)n.push(a);return n},lt=(t,e,s)=>{let n=[],a="";for(let o of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>yn(i,e,s))){let i=a?`${a} ${o}`:o;if(!a||ct(i,s)<=e)a=i;else n.push(a),a=o}if(a)n.push(a);return n},vn=(t,e,s,n=!1)=>{let a=lt(t,e,s),o=e;if(!n&&a.length>2){let r=lt(t,e*1.3,s);if(r.length<a.length)a=r,o=e*1.3}if(a.length<2)return a;let i=Math.min(o,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((r)=>ct(r,s)))),c=o;while(c-i>2){let r=(i+c)/2;if(lt(t,r,s).length<=a.length)c=r;else i=r}return lt(t,c,s)},ls=0,je=new Set,ue=!1,$n=()=>ue||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,os=!1,Mn=()=>{if(os)return;os=!0;let t=()=>{for(let e of je)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{ue=!0,t()}),addEventListener("afterprint",()=>{ue=!1,t()})},Oe=null,Sn=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},Ln=()=>{if(!Oe){let t=Sn().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));Oe=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Se.clear(),ls+=1})}return Oe},En=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=dn,(s?e:document.head).append(n)},Rn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Tn=()=>{let t=(n,a)=>{let o=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",a.fill||"none"),i.setAttribute("stroke",a.stroke||"#000"),i.setAttribute("stroke-width",a.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),a.strokeLineDash)i.setAttribute("stroke-dasharray",a.strokeLineDash.join(" "));return o.append(i),o},e=(n,a)=>`M ${n.map(([o,i])=>`${o} ${i}`).join(" L ")}${a?" Z":""}`,s=(n,a,o,i)=>`M ${n-o/2} ${a} A ${o/2} ${i/2} 0 1 0 ${n+o/2} ${a} A ${o/2} ${i/2} 0 1 0 ${n-o/2} ${a} Z`;return{line:(n,a,o,i,c)=>t(`M ${n} ${a} L ${o} ${i}`,c),linearPath:(n,a)=>t(e(n,!1),a),polygon:(n,a)=>t(e(n,!0),a),path:(n,a)=>t(n,a),circle:(n,a,o,i)=>t(s(n,a,o,o),i),ellipse:(n,a,o,i,c)=>t(s(n,a,o,i),c),rectangle:(n,a,o,i,c)=>{let r=Math.max(0,Math.min(8,o/4,i/4));return t(`M ${n+r} ${a} H ${n+o-r} Q ${n+o} ${a} ${n+o} ${a+r} V ${a+i-r} Q ${n+o} ${a+i} ${n+o-r} ${a+i} H ${n+r} Q ${n} ${a+i} ${n} ${a+i-r} V ${a+r} Q ${n} ${a} ${n+r} ${a} Z`,c)}}};function as(t,e,s,n){let a=Object.entries(t),o=n||[],i=(f,d,b,p,m,w)=>{let L=Math.min(f,b),T=Math.max(f,b),A=Math.min(d,p),C=Math.max(d,p);return T>m.x-w&&L<m.x+m.w+w&&C>m.y-w&&A<m.y+m.h+w},c=(f,d,b)=>{for(let p=0;p<f.length-1;p++){let[m,w]=f[p],[L,T]=f[p+1];for(let[A,C]of a){if(A===d&&p===0||A===b&&p===f.length-2)continue;if(i(m,w,L,T,C,7))return!0}}return!1},r=(f)=>f.slice(1).reduce((d,b,p)=>d+Math.abs(b[0]-f[p][0])+Math.abs(b[1]-f[p][1]),0),u=(f,d)=>{let b=0;for(let p=0;p<f.length-1;p++){let[m,w]=f[p],[L,T]=f[p+1];for(let A of d)for(let C=0;C<A.length-1;C++){let[z,y]=A[C],[x,$]=A[C+1],R=w===T;if(R===(y===$)){if(R&&Math.abs(w-y)<6&&Math.min(m,L)<Math.max(z,x)&&Math.min(z,x)<Math.max(m,L))b+=2;if(!R&&Math.abs(m-z)<6&&Math.min(w,T)<Math.max(y,$)&&Math.min(y,$)<Math.max(w,T))b+=2;continue}let[I,j,D]=R?[m,L,w]:[z,x,y],[q,Q,H]=R?[z,y,$]:[m,w,T];if(q>Math.min(I,j)&&q<Math.max(I,j)&&D>Math.min(Q,H)&&D<Math.max(Q,H))b+=1}}return b},h=(f,d)=>{let b=t[f],p=t[d],m=[],w=b.x+b.w/2,L=b.y+b.h/2,T=p.x+p.w/2,A=p.y+p.h/2,C=Math.max(b.y,p.y),z=Math.min(b.y+b.h,p.y+p.h);if(z-C>=22){let H=(C+z)/2;if(b.x+b.w<=p.x)m.push({pts:[[b.x+b.w,H],[p.x,H]],straight:!0});else if(p.x+p.w<=b.x)m.push({pts:[[b.x,H],[p.x+p.w,H]],straight:!0})}let y=Math.max(b.x,p.x),x=Math.min(b.x+b.w,p.x+p.w);if(x-y>=22){let H=(y+x)/2;if(b.y+b.h<=p.y)m.push({pts:[[H,b.y+b.h],[H,p.y]],straight:!0});else if(p.y+p.h<=b.y)m.push({pts:[[H,b.y],[H,p.y+p.h]],straight:!0})}let $=St(A,b.y+14,b.y+b.h-14),R=St(L,p.y+14,p.y+p.h-14),B=St(T,b.x+14,b.x+b.w-14),I=St(w,p.x+14,p.x+p.w-14),j=(H,X)=>X>H.x+H.w?H.x+H.w:H.x,D=(H,X)=>X>H.y+H.h?H.y+H.h:H.y,q=(H,X)=>X>=H.x+H.w||X<=H.x,Q=(H,X)=>X>=H.y+H.h||X<=H.y;if(Q(p,$)&&q(b,I))m.push({pts:[[j(b,I),$],[I,$],[I,D(p,$)]]});if(q(p,B)&&Q(b,R))m.push({pts:[[B,D(b,R)],[B,R],[j(p,B),R]]});for(let H of e){if(!q(b,H)||!q(p,H))continue;if(Math.abs($-R)<1)m.push({pts:[[j(b,H),$],[j(p,H),R]],straight:!0,via:!0});else m.push({pts:[[j(b,H),$],[H,$],[H,R],[j(p,H),R]],gut:["v",H]})}for(let H of s){if(!Q(b,H)||!Q(p,H))continue;if(Math.abs(B-I)<1)continue;m.push({pts:[[B,D(b,H)],[B,H],[I,H],[I,D(p,H)]],gut:["h",H]})}return m},l=(f,d,b)=>{let p=0;for(let m=0;m<f.length-1;m++){let[w,L]=f[m],[T,A]=f[m+1];for(let[C,z]of a){if(C===d&&m===0||C===b&&m===f.length-2)continue;if(i(w,L,T,A,z,7))p+=1}}return p},g=(f,d)=>{let b=t[f],p=t[d],m=b.y+b.h/2,w=p.y+p.h/2,L=b.x+b.w/2,T=p.x+p.w/2,A=($,R)=>R>=$.x+$.w||R<=$.x,C=($,R)=>R>=$.y+$.h||R<=$.y,z=($,R)=>R>$.x+$.w?$.x+$.w:$.x,y=($,R)=>R>$.y+$.h?$.y+$.h:$.y,x=[];for(let $ of s){for(let R of e){if(!A(b,R))continue;for(let B of e){if(!A(p,B))continue;x.push({pts:[[z(b,R),m],[R,m],[R,$],[B,$],[B,w],[z(p,B),w]]})}if(C(p,$))x.push({pts:[[z(b,R),m],[R,m],[R,$],[T,$],[T,y(p,$)]]})}if(C(b,$)){for(let R of e)if(A(p,R))x.push({pts:[[L,y(b,$)],[L,$],[R,$],[R,w],[z(p,R),w]]})}}return x.map(($)=>({...$,pts:$.pts.filter((R,B,I)=>B===0||R[0]!==I[B-1][0]||R[1]!==I[B-1][1])}))};return(f,d,b)=>{let p=null,m=(w)=>r(w.pts)+(w.pts.length-2)*48+u(w.pts,b)*36+o.reduce((L,T)=>L+w.pts.slice(1).filter((A,C)=>i(w.pts[C][0],w.pts[C][1],A[0],A[1],T,2)).length,0)*400;for(let w of[...h(f,d),...g(f,d)]){if(w.via)continue;if(c(w.pts,f,d))continue;let L=m(w);if(!p||L<p.score)p={...w,score:L}}if(p)return p;for(let w of[...h(f,d),...g(f,d)]){if(w.via)continue;let L=l(w.pts,f,d)*2000+m(w);if(!p||L<p.score)p={...w,score:L,loose:!0}}return p}}function is(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[a,o]=s.gut,[i,c]=[s.pts[n],s.pts[n+1]],r=a==="v"?Math.min(i[1],c[1]):Math.min(i[0],c[0]),u=a==="v"?Math.max(i[1],c[1]):Math.max(i[0],c[0]),h=`${a}${Math.round(o)}`;if(!e.has(h))e.set(h,[]);e.get(h).push({r:s,kind:a,lo:r,hi:u})});for(let s of e.values()){let n=[];for(let a of s){let o=0;for(let c of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((r)=>r.off===c&&r.lo<a.hi+14&&a.lo<r.hi+14)){o=c;break}n.push({off:o,lo:a.lo,hi:a.hi});let i=a.kind==="v"?0:1;a.r.pts[1][i]+=o,a.r.pts[2][i]+=o}}}function ze(t,e=null){let s=t.map((f)=>({...f})),n=[],a=(f)=>e?Math.max(0,e.x0-f.x)+Math.max(0,f.x+f.w-e.x1):0,o=(f,[[d,b],[p,m]])=>{let w=Math.ceil(Math.hypot(p-d,m-b)/3);for(let L=0;L<=w;L++){let T=d+(p-d)*L/w,A=b+(m-b)*L/w;if(T>f.x&&T<f.x+f.w&&A>f.y&&A<f.y+f.h)return!0}return!1},i=(f)=>s.every((d)=>!(f.x<d.x+d.w&&d.x<f.x+f.w&&f.y<d.y+d.h&&d.y<f.y+f.h))&&!n.some((d)=>o(f,d)),c=(f,d)=>{for(let b=0;b<f.length-1;b++){let[p,m]=f[b],[w,L]=f[b+1];if(Math.max(p,w)>d.x&&Math.min(p,w)<d.x+d.w&&Math.max(m,L)>d.y&&Math.min(m,L)<d.y+d.h)return!0}return!1},r=(f,d,b)=>[[St(d,f.x,f.x+f.w),St(b,f.y,f.y+f.h)],[d,b]],u=(f,[d,b],[p,m])=>{let w=(p-d)**2+(m-b)**2,L=w?St(((f.x+f.w/2-d)*(p-d)+(f.y+f.h/2-b)*(m-b))/w,0.15,0.85):0.5;return r(f,d+(p-d)*L,b+(m-b)*L)},h=([[f,d],[b,p]])=>{let m=Math.ceil(Math.hypot(b-f,p-d)/4);for(let w=1;w<m;w++){let L=f+(b-f)*w/m,T=d+(p-d)*w/m;if(s.some((A)=>L>A.x&&L<A.x+A.w&&T>A.y&&T<A.y+A.h))return!0}return!1},l=(f,d,b,p,m,w,L,T)=>{let A=null;for(let C=30;C<=(w||520);C+=14){let z=null;for(let y=0;y<24;y++){let x=y/24*Math.PI*2,$={x:d+Math.cos(x)*C-f.w/2,y:b+Math.sin(x)*C-f.h/2,w:f.w,h:f.h};if(!i($))continue;let R=p.filter((q)=>c(q,$)).length,B=L?L($):null;if(m&&(m==="clear"&&R||!B))continue;let I=B?p.filter((q)=>q!==T&&c(q,{x:Math.min(B[0][0],B[1][0]),y:Math.min(B[0][1],B[1][1]),w:Math.max(1,Math.abs(B[1][0]-B[0][0])),h:Math.max(1,Math.abs(B[1][1]-B[0][1]))})).length:0,j=a($),D=R*4000+j*8+I*14+C*0.4;if(!z||D<z.score)z={r:$,cost:R,ox:j,lc:I,score:D}}if(z){if(!A||z.score<A.score)A=z;if(!z.cost&&!z.ox&&!z.lc)return z.r}}return A?A.r:null},g=(f,d,b,p)=>{let m=[];for(let j=0;j<d.length-1;j++)m.push([d[j],d[j+1],Math.abs(d[j+1][0]-d[j][0])+Math.abs(d[j+1][1]-d[j][1])]);m.sort((j,D)=>D[2]-j[2]);let w=null;if(m.forEach(([j,D,q],Q)=>{if(q<10)return;let H=Math.abs(j[1]-D[1])<Math.abs(j[0]-D[0]),X=Math.min(90,Math.ceil(q/12)),kt=e&&!H&&q>120?Array.from({length:X},(mt,rt)=>(rt+0.5)/X):[0.5,0.38,0.62,0.26,0.74,0.14,0.86],Lt=e?[5,13,24,38,52,68]:[5,13,24,38];for(let mt of kt){let rt=j[0]+(D[0]-j[0])*mt,at=j[1]+(D[1]-j[1])*mt;for(let Bt of Lt){let jt=H?[[rt-f.w/2,at-f.h-Bt],[rt-f.w/2,at+Bt]]:[[rt+Bt,at-f.h/2],[rt-f.w-Bt,at-f.h/2]];for(let[Ht,xt]of jt){let Et={x:Ht,y:xt,w:f.w,h:f.h};if(!i(Et))continue;let At=b.filter((Dt)=>c(Dt,Et)).length,Pt=a(Et),Wt=Math.abs(mt-0.5)*30+Bt*1.1+Q*8+At*4000+Pt*8;if(!w||Wt<w.cost)w={r:Et,cost:Wt,n:At,ox:Pt}}}}}),w&&!w.n&&!w.ox)return s.push(w.r),{r:w.r,leader:null};let[L,T]=m[0]||[d[0],d[d.length-1]],A=(L[0]+T[0])/2,C=(L[1]+T[1])/2,z=p?(j)=>u(j,L,T):(j)=>r(j,A,C),y=(j)=>m.flatMap(([D,q])=>[0.5,0.3,0.7,0.15,0.85].map((Q)=>r(j,D[0]+(q[0]-D[0])*Q,D[1]+(q[1]-D[1])*Q))).find((D)=>!h(D))||null,x=(j)=>{let D=z(j);return h(D)?y(j):D},$=l(f,A,C,b,"clear",e?360:140,x,d);if(w&&!w.n&&(!$||a($)>=w.ox))return s.push(w.r),{r:w.r,leader:null};let R=$||l(f,A,C,b,"clear",520,x,d);if(w&&!R)return s.push(w.r),{r:w.r,leader:null};let B=R||l(f,A,C,b,"tied",520,x,d)||l(f,A,C,b,null,520,null,d);if(!B)return null;let I=x(B);if(s.push(B),I)n.push(I);return{r:B,leader:I}};return g.around=(f,d,b,p)=>{let m=[];for(let C of[12,26,44])m.push([d.x+d.w+C,d.y+d.h-f.h+8],[d.x+d.w+C,d.y-4],[d.x+d.w-f.w+20,d.y+d.h+C],[d.x,d.y+d.h+C],[d.x+d.w-f.w,d.y-f.h-C],[d.x-f.w-C,d.y+d.h-f.h],[d.x-f.w-C,d.y]);let w=(C)=>p?Math.max(0,p.x-C.x)+Math.max(0,C.x+C.w-p.x-p.w)+Math.max(0,p.y-C.y)+Math.max(0,C.y+C.h-p.y-p.h):0,L=(C)=>b.filter((z)=>c(z,C)).length,T=null;if(m.forEach(([C,z],y)=>{let x={x:C,y:z,w:f.w,h:f.h};if(!i(x))return;let $=L(x),R=a(x),B=y+$*4000+w(x)*0.6+R*8;if(!T||B<T.cost)T={r:x,cost:B,n:$,ox:R}}),T&&(T.n||T.ox)){let C=d.x+d.w/2,z=d.y+d.h/2;for(let y of[!1,!0])for(let x=30;x<=260&&(T.n||T.ox&&!y);x+=14)for(let $=0;$<24;$++){let R=$/24*Math.PI*2,B={x:C+Math.cos(R)*x-f.w/2,y:z+Math.sin(R)*x-f.h/2,w:f.w,h:f.h};if(i(B)&&!L(B)&&(!e||!a(B)||y&&T.n)&&(y||!w(B))){T={r:B,n:0,ox:a(B)};break}}}let A=T?T.r:l(f,d.x+d.w/2,d.y+d.h/2,b);if(A)s.push(A);return A},g.add=(f)=>s.push(f),g.free=i,g}var Me=(t,e)=>{let s=t.slice(1).map((n,a)=>{let o=t[a],i=Math.abs(n[1]-o[1])<Math.abs(n[0]-o[0]);return{h:i,off:e*(i?Math.sign(n[0]-o[0]):Math.sign(n[1]-o[1]))}});return t.map(([n,a],o)=>{let i=n,c=a;for(let r of o===0?[s[0]]:o===t.length-1?[s[s.length-1]]:[s[o-1],s[o]])if(r.h)c=a+r.off;else i=n-r.off;return[i,c]})};function Pe(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],a=t.links||[],o=t.stories||[],i=t.path&&t.path.steps||[],c={},r={},u=(p,m)=>{if(Object.hasOwn(c,p))s.push(`id "${p}" is used twice; ids are unique across groups, blocks, parts and stories`);else c[p]=m};for(let p of n)u(p.id,"group");for(let p of t.blocks){u(p.id,"block"),r[p.id]=p.id;for(let m of p.parts||[])u(m.id,"part"),r[m.id]=p.id}for(let p of o)u(p.id,"story");let h=pe(n);for(let p of n)if((p.kind||"zone")==="process"){if(!p.in)s.push(`group "${p.id}": a process group needs "in" naming the machine group it runs on`);else if(!h[p.in]||h[p.in].kind!=="machine")s.push(`group "${p.id}": "in" names "${p.in}", which is not a machine group`)}else if(p.in)s.push(`group "${p.id}": only a process group takes "in"`);let l=(p,m,w)=>{if(c[w]!=="block"&&c[w]!=="part")s.push(`${p}: "${m}" names "${w}", which is not a block or part`)};for(let p of t.blocks){if(p.group&&c[p.group]!=="group")s.push(`block "${p.id}": "group" names "${p.group}", which is not a group`);let m=he.has(p.kind);if(m&&!p.medium)s.push(`block "${p.id}": a ${p.kind} block needs a "medium"`);if(!m){for(let w of["medium","tag","contents"])if(p[w]!=null)s.push(`block "${p.id}": only store and log blocks take "${w}"`)}for(let w of p.parts||[]){if(w.shape==="store"&&!w.medium)s.push(`part "${w.id}": a store part needs a "medium"`);if(w.shape!=="store"){for(let L of["medium","tag"])if(w[L]!=null)s.push(`part "${w.id}": only a store part takes "${L}"`)}}}a.forEach((p,m)=>{if(l(`link ${m+1}`,"from",p.from),l(`link ${m+1}`,"to",p.to),p.from===p.to)s.push(`link ${m+1}: joins "${p.from}" to itself`);else if(r[p.from]&&r[p.from]===r[p.to]&&(p.from===r[p.from]||p.to===r[p.to]))s.push(`link ${m+1}: joins block "${r[p.from]}" to one of its own parts`)}),i.forEach((p,m)=>{if(l(`path step ${m+1}`,"from",p.from),l(`path step ${m+1}`,"to",p.to),p.waitsFor!=null&&!(Number.isInteger(p.waitsFor)&&p.waitsFor>=1&&p.waitsFor<=m))s.push(`path step ${m+1}: "waitsFor" is ${p.waitsFor}, which is not an earlier step`);else if(p.waitsFor!=null&&r[p.from]&&r[p.from]===r[p.to])s.push(`path step ${m+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${r[p.from]}"`);if(p.mark!=null)s.push(`path step ${m+1}: "mark" belongs only on story steps`)});let g=new Set;for(let p of o){if(g.has(p.label))s.push(`story label "${p.label}" is used twice`);g.add(p.label),(p.steps||[]).forEach((m,w)=>{if(l(`story "${p.id}" step ${w+1}`,"from",m.from),l(`story "${p.id}" step ${w+1}`,"to",m.to),m.waitsFor!=null)s.push(`story "${p.id}" step ${w+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((p,m)=>{if(p.link==null){l(`note ${m+1}`,"on",p.on);return}if(p.on!=null)s.push(`note ${m+1}: give "on" or "link", not both`);if(l(`note ${m+1}`,"link.from",p.link.from),l(`note ${m+1}`,"link.to",p.link.to),!a.some((w)=>w.from===p.link.from&&w.to===p.link.to||w.from===p.link.to&&w.to===p.link.from))s.push(`note ${m+1}: no link joins "${p.link.from}" and "${p.link.to}"`)});let f=t.start||{};if(f.story!=null&&c[f.story]!=="story")s.push(`start: "story" names "${f.story}", which is not a story`);if(f.block!=null){let p=t.blocks.find((m)=>m.id===f.block);if(!p)s.push(`start: "block" names "${f.block}", which is not a block`);else if(!(p.parts||[]).length&&!(p.contents||[]).length)s.push(`start: block "${p.id}" has no parts to open`)}if(e.derived)return s;let d=new Set([...a,...i,...o.flatMap((p)=>p.steps||[])].flatMap((p)=>[p.from,p.to]));for(let p of t.blocks)for(let m of p.parts||[])if(!d.has(m.id))s.push(`part "${m.id}" in block "${p.id}" is in no link or step`);let b=new Set(a.filter((p)=>r[p.from]&&r[p.to]&&r[p.from]!==r[p.to]).map((p)=>`${[r[p.from],r[p.to]].sort().join("|")}|${p.style||"sync"}`));if(b.size>12)s.push(`the links roll up to ${b.size} arrows between blocks; keep it to 12`);return s}function Cn(t){let e={};for(let m of t.blocks){e[m.id]=m.id;for(let w of m.parts||[])e[w.id]=m.id}let s={},n=[],a=t.blocks.map((m,w)=>{let L=he.has(m.kind),T=m.parts||[],A=[];if(L||!T.length)s[m.id]={id:m.id,label:m.name,type:L?"store":m.kind==="actor"?"actor":"component",status:m.status||"live",what:m.about||"",medium:m.medium,tag:m.tag,holds:m.contents||[],badges:[]},A.push(m.id);for(let C of T)s[C.id]={id:C.id,label:C.name,type:C.shape==="store"?"store":"component",status:C.status||"live",what:C.about||"",medium:C.medium,tag:C.tag,holds:[],badges:C.badges||[]},n.push({part:C.id,shape:C.shape,role:C.role}),A.push(C.id);return{id:m.id,kind:m.kind,name:m.name,role:m.role,what:m.about||"",frame:m.group||null,members:A,medium:m.medium,tag:m.tag,status:m.status||"live",critical:!!m.critical,badges:m.badges||[],lane:m.lane||null,open:T.length>0||(m.contents||[]).length>0,index:w}}),o=pe(t.blocks),i=(m)=>{if(s[m])return m;let w=o[m].parts;return(w.find((L)=>L.shape!=="store")||w[0]).id},c={},r=[];(t.links||[]).forEach((m,w)=>{let L=m.style||"sync",T={id:`l${w}`,src:m.from,dst:m.to,from:i(m.from),to:i(m.to),label:m.label||"",kind:L,mode:L==="sync"||L==="control"?"sync":"async",critical:!1,hidden:!!m.hidden};c[T.id]=T;let A=e[m.from],C=e[m.to];if(A===C)return;let z=`${[A,C].sort().join("|")}|${L}`,y=r.find((x)=>x.key===z);if(!y)y={key:z,from:A,to:C,kind:L,label:"",flows:[],hidden:!0},r.push(y);if(!y.label)y.label=T.label;y.flows.push(T.id),y.hidden=y.hidden&&T.hidden});let u=Object.values(c),h=(m)=>{let w=e[m.from],L=e[m.to],T=u.filter((A)=>A.src===m.from&&A.dst===m.to||A.src===m.to&&A.dst===m.from);if(!T.length&&w!==L){if(T=u.filter((A)=>e[A.src]===w&&e[A.dst]===L),!T.length)T=u.filter((A)=>e[A.src]===L&&e[A.dst]===w)}return{from:w,to:L,at:[m.from,m.to],say:m.say,flows:T.map((A)=>A.id)}},l=t.path||{title:"",steps:[]},g={title:l.title,steps:l.steps.map((m)=>({...h(m),waitsFor:m.waitsFor||null}))};for(let m of g.steps)for(let w of m.flows)c[w].critical=!0;let f=(t.stories||[]).map((m)=>({id:m.id,label:m.label,title:m.title||m.label,tone:m.tone||null,steps:m.steps.map((w)=>({...h(w),stop:w.mark==="stop",risk:w.mark==="risk"}))})),d=(m)=>{let w=new Map;return m.forEach((L,T)=>{for(let A of L.flows)if(!w.has(A))w.set(A,T+1)}),w},b={"":d(g.steps)};for(let m of f)b[m.id]=d(m.steps);let p=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((m)=>({id:m.id,scope:m.kind||"zone",label:m.label,parent:m.in||null})),blocks:a,parts:n,items:s,owner:e,flows:c,links:r.map(({key:m,...w})=>w),spine:g,paths:f,walks:b,callouts:(t.notes||[]).map((m)=>m.link?{block:null,link:[m.link.from,m.link.to],text:m.text,source:null}:{block:e[m.on],text:m.text,source:m.on}),lanes:[p.main||Ae[0],p.background||Ae[1],p.control||Ae[2]],start:t.start||null}}var Bn=0;class He{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=un[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++Bn,this.st={layout:null,stack:!1,cols:0,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Tn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((a)=>{this.markReady=a}),this.interactions(),je.add(this),Mn(),this.ro=new ResizeObserver(()=>{let a=this.canvas.getBoundingClientRect(),o=`${Math.round(a.width)}x${s.dialog?Math.round(a.height):0}`;if(o===this.sized)return;this.sized=o,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),Ln().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=pe(t.blocks),this.F=pe(t.frames),this.P=pe(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return xn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(he.has(t.kind))return ss[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return he.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=bn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(ct(t.name,this.ty.name)+e.g,this.o.compact?0:ct(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>ct(s,this.ty.name)))+e.g+e.l+e.r+4}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,a=lt(t.name,n-s.g,this.ty.name),o=this.o.compact?[]:lt(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.unbuilt(t)||!this.o.compact&&(this.tagOf(t)||t.kind==="log")?26:0,c=this.o.compact?[]:this.stripOf(t),r=this.o.compact?[]:this.heapOf(t).map((h)=>{let l=this.shapeOf(h);return{m:h,lines:lt(l&&l.role?l.role:this.labelOf(h),e-76,this.T.heap)}}),u=r.reduce((h,l)=>h+Math.max(46,l.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:a,role:o,foot:i,strip:c,heaps:r,h:s.t+a.length*this.ty.name.lh+4+o.length*this.T.role.lh+(c.length?44:0)+(u?u+6:0)+i+s.b}}heapOf(t){return ns.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!ns.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,a)=>a===e.path.findIndex((o)=>e.depth[o]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((a,o)=>{if(a.from===a.to){s.push(o);return}let i=this.linkFor(a.from,a.to,!0);if(i>=0){(e[i]=e[i]||[]).push(o);return}let c=this.linkFor(a.to,a.from,!0);if(c>=0){n.push({i:o,link:c});return}s.push(o)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,a=(i,c)=>{let r=n.map((u,h)=>u.from===i&&u.to===c?h:-1).filter((u)=>u>=0);return r.find((u)=>n[u].kind==="sync")??r[0]??-1},o=a(t,e);return o>=0||s?o:a(e,t)}rowsOf(t,e,s){let n=!s&&this.st.stack&&this.frameW()>0&&this.frameW()<340,a=n?Math.min(this.L.labelW,92):s||this.L.labelW,o=t.map((i)=>{let c=i.text?vn(i.text,a,e,n):[],r=(c.length?Math.max(...c.map((u)=>ct(u,e))):0)+(i.n!=null?28:0);return{...i,lines:c,w:r,h:Math.max(i.n!=null?22:0,c.length*e.lh)}});return{rows:o,w:Math.max(...o.map((i)=>i.w))+8,h:o.reduce((i,c)=>i+c.h,0)+(o.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((v,E)=>{for(let O of[v.from,v.to])if(!Object.hasOwn(n,O))n[O]=E});let a={};t.links.forEach((v,E)=>{for(let O of[v.from,v.to])if(!Object.hasOwn(a,O))a[O]=E});let o=new Set(Object.keys(n)),i=t.spine.steps.length>0,c=(v)=>t.links.filter((E)=>E.from===v||E.to===v).map((E)=>E.from===v?E.to:E.from),r={};for(let v of t.blocks){let E=t.links.filter((O)=>O.from===v.id||O.to===v.id);if(v.lane)r[v.id]=fn[v.lane];else if(o.has(v.id)||E.some((O)=>O.kind==="sync"&&o.has(O.from===v.id?O.to:O.from)))r[v.id]=0;else if(E.length&&E.every((O)=>O.kind==="control")||v.medium==="keys")r[v.id]=2;else r[v.id]=i?1:0}let u=(v)=>{let E=v.frame&&this.F[v.frame];return!E?null:E.scope==="process"?E.parent:E.id},h=[],l=null;for(let v of t.blocks){let E=u(v);if(!E){if(!l)l={id:null,list:[]},h.push(l);l.list.push(v);continue}l=null;let O=h.find((S)=>S.id===E);if(!O)O={id:E,list:[]},h.push(O);O.list.push(v)}let g=(v)=>Math.min(99,...v.map((E)=>n[E.id]??99)),f=!e&&this.st.cols>0?this.st.cols:0,d={},b={},p=0,m=0;for(let v of h){let E=v.id&&this.F[v.id],O=E&&E.scope==="machine"?[...t.frames.filter((_)=>_.scope==="process"&&_.parent===E.id).map((_,Y)=>({list:v.list.filter((U)=>U.frame===_.id),i:Y})).filter((_)=>_.list.length).sort((_,Y)=>g(_.list)-g(Y.list)||_.i-Y.i).map((_)=>_.list),v.list.filter((_)=>_.frame===E.id)].filter((_)=>_.length):[v.list],S=[],N=0;for(let _ of O){let Y={},U=new Set;for(let Z of[0,1,2]){let J=0;for(let ot of _.filter((ht)=>r[ht.id]===Z)){let ht=c(ot.id).filter((qt)=>Object.hasOwn(Y,qt)).map((qt)=>Y[qt]),Be=Z===0||!ht.length?J:Math.min(...ht),ke=Be;for(let qt=0;qt<99;qt++){let Xe=[Be+qt,Be-qt].find((Je)=>Je>=0&&!U.has(`${Z},${Je}`));if(Xe!=null){ke=Xe;break}}U.add(`${Z},${ke}`),Y[ot.id]=ke,J=ke+1}}let K=Math.max(...Object.values(Y))+1;S.push({list:_,rel:Y,off:N,width:K}),N+=K}if(f&&v.id&&p>0&&p+N>f)m+=1,p=0;for(let{list:_,rel:Y,off:U}of S)for(let K of _){let Z=p+U+Y[K.id];if(f&&!v.id)b[K.id]=m+Math.floor(Z/f),d[K.id]=Z%f;else b[K.id]=m,d[K.id]=Z}if(f&&!v.id)m+=Math.floor((p+N)/f),p=(p+N)%f;else p+=N}let w={};for(let v of t.blocks)w[v.id]=e?[r[v.id]&&!this.st.stack?1:0,d[v.id]]:[d[v.id],(b[v.id]||0)*3+r[v.id]];let L=(v)=>{let E=[...new Set(t.blocks.map((O)=>w[O.id][v]))].sort((O,S)=>O-S);return Object.fromEntries(E.map((O,S)=>[O,S]))},T=L(0),A=L(1),C={},z={};for(let v of t.blocks)C[v.id]=T[w[v.id][0]],z[v.id]=A[w[v.id][1]];let y=Object.keys(T).length,x=Object.keys(A).length,$=Object.fromEntries(Object.entries(A).map(([v,E])=>[E,Number(v)])),R=Object.fromEntries(Object.entries(T).map(([v,E])=>[E,Number(v)])),B=(v)=>[r[v],n[v]??99,a[v]??99,this.K[v].index],I=(v,E)=>{let O=B(v),S=B(E);for(let N=0;N<O.length;N++)if(O[N]!==S[N])return O[N]-S[N];return 0},j={};for(let v of t.blocks)(j[`${C[v.id]},${z[v.id]}`]=j[`${C[v.id]},${z[v.id]}`]||[]).push(v.id);for(let v of Object.keys(j))j[v].sort(I);let D=Array(y).fill(e?this.L.phone:this.L.minW);for(let v of t.blocks)D[C[v.id]]=Math.max(D[C[v.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(v))),Math.ceil(this.wordW(v)));let q={},Q={};for(let v of t.blocks)q[v.id]=this.blockText(v,D[C[v.id]]),Q[v.id]=q[v.id].h;this.SM=this.spineMap();let H=(v,E)=>{let O=null;return t.links.forEach((S,N)=>{if(S.from===v&&S.to===E||S.from===E&&S.to===v){let _=this.linkLabel(N);if(_)O=!O||_.w>O.w?_:O}}),O},X=(v,E)=>{let O=null;for(let S of this.SM.rails){let N=t.links[S.link];if(N.from===v&&N.to===E||N.from===E&&N.to===v){let _=this.rowsOf([{n:S.i,text:t.spine.steps[S.i].say,tone:"marker"}],this.T.step);O=!O||_.w>O.w?_:O}}return O},[kt,Lt]=e?this.L.phoneGutter:this.L.gutter,mt=Array(Math.max(0,y-1)).fill(kt),rt=Array(Math.max(0,x-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),at={},Bt=(v)=>{let E=v.frame&&this.F[v.frame];return!E?[]:E.parent?[E.id,E.parent]:[E.id]},jt=(v,E)=>{let O=Bt(v),S=Bt(E);return(O.filter((N)=>!S.includes(N)).length+S.filter((N)=>!O.includes(N)).length)*this.L.frame},Ht=(v,E)=>t.links.some((O,S)=>(O.from===v&&O.to===E||O.from===E&&O.to===v)&&[...this.SM.on[S]||[],...this.SM.rails.filter((N)=>N.link===S).map((N)=>N.i)].some((N)=>t.spine.steps[N].waitsFor));if(!s)for(let v of t.blocks)for(let E of t.blocks){if(v.id>=E.id)continue;let O=H(v.id,E.id),S=X(v.id,E.id);if(!O&&!S)continue;let N=Math.max(O?O.w:0,S?S.w:0),_=Math.max(O?O.h:0,S?S.h:0),Y=jt(v,E)+(Ht(v.id,E.id)?36:0);if(z[v.id]===z[E.id]&&Math.abs(C[v.id]-C[E.id])===1){let U=Math.min(C[v.id],C[E.id]);mt[U]=St(Math.max(mt[U],N+18+Y),kt,Lt+Y)}if(C[v.id]===C[E.id]&&Math.abs(z[v.id]-z[E.id])===1){let U=Math.min(z[v.id],z[E.id]);rt[U]=St(Math.max(rt[U],_+20+Y),rt[U],130+Y)}if(C[v.id]===C[E.id]&&z[v.id]===z[E.id]){let U=j[`${C[v.id]},${z[v.id]}`],K=U.indexOf(v.id),Z=U.indexOf(E.id);if(Math.abs(K-Z)===1)at[U[Math.max(K,Z)]]=Math.max(at[U[Math.max(K,Z)]]||0,_+16)}}if(!s)for(let v of this.SM.free){let E=t.spine.steps[v];if(!E.waitsFor)continue;if(z[E.from]===z[E.to]&&Math.abs(C[E.from]-C[E.to])===1){let O=Math.min(C[E.from],C[E.to]);mt[O]=Math.max(mt[O],(this.waitSize(E.waitsFor,80).w+14)/0.7)}if(C[E.from]===C[E.to]&&Math.abs(z[E.from]-z[E.to])===1){let O=Math.min(z[E.from],z[E.to]);rt[O]=Math.max(rt[O],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let xt=this.frameW(),Et=!s&&this.st.stack&&xt>0&&xt<460;if(Et){let v=Math.max(0,...t.links.map((E,O)=>this.linkLabel(O)?.h||0));if(v)for(let E=0;E<rt.length;E++)rt[E]=Math.max(rt[E],v+24)}let At={};if(Et){let v=Math.max(96,Math.min(D[0],xt-24)-24);(t.callouts||[]).forEach((E,O)=>{if(E.link||!E.block)return;let S=lt(E.text,v,this.T.note),N=Math.max(...S.map((Y)=>ct(Y,this.T.note)))+24,_=S.length*this.T.note.lh+18;(At[E.block]=At[E.block]||[]).push({ci:O,c:E,lines:S,w:N,h:_})})}let Pt=(v)=>At[v]?At[v].reduce((E,O)=>E+O.h+10,0):0;for(let v of Object.values(j))for(let E=1;E<v.length;E++){let O=Pt(v[E-1]);if(O)at[v[E]]=Math.max(at[v[E]]||0,O+12)}let Wt=(v,E)=>E===0?0:Math.max(this.L.stack,at[v]||0),Dt=(v)=>v.reduce((E,O,S)=>E+Q[O]+Wt(O,S),0),It={};for(let v of Object.values(j)){let E=0;v.forEach((O,S)=>{E+=Wt(O,S),It[O]=E,E+=Q[O]})}for(let v of Object.values(j)){let E=v[0];if(this.K[E].kind!=="service")continue;let O=c(E).filter((S)=>z[S]===z[E]&&C[S]!==C[E]&&this.K[j[`${C[S]},${z[S]}`][0]].kind!=="service").map((S)=>It[S]+Math.min(Q[S],80));Q[E]=Math.max(Q[E],...O)}let zt=Array(x).fill(0),_t=Array(x).fill(0);for(let[v,E]of Object.entries(j)){let O=Number(v.split(",")[1]);zt[O]=Math.max(zt[O],Dt(E)),_t[O]=Math.max(_t[O],Pt(E[E.length-1]))}let Rt=i&&!s&&new Set(Object.values(e?R:$).map((v)=>v%3)).size>1,$t=this.L.margin+(!e&&Rt?this.L.lane:0),Gt=[],ee=$t;for(let v=0;v<y;v++)Gt[v]=ee,ee+=D[v]+(v<y-1?mt[v]:0);let se=ee,Ft=se-$t,Ce=xt?Math.min(Math.max(Ft,300),xt):Math.max(Ft,300),Qt=s?[]:lt(t.thesis,Ce,this.ty.thesis),Ot=this.L.margin,Zt=Ot+Qt.length*this.ty.thesis.lh,Yt=Zt+(s?14:e&&Rt?64:62),Nt=[],M=Yt;for(let v=0;v<x;v++)Nt[v]=M,M+=zt[v]+_t[v]+(v<x-1?rt[v]:0);let P=M,W={};for(let[v,E]of Object.entries(j)){let[O,S]=v.split(",").map(Number),N=Nt[S];E.forEach((_,Y)=>{N+=Wt(_,Y),W[_]={x:Gt[O],y:N,w:D[O],h:Q[_]},N+=Q[_]})}let V=new Map,F={};for(let[v,E]of Object.entries(At)){let O=W[v];if(!O)continue;let S=O.y+O.h+10;for(let N of E){let _={x:O.x+Math.max(0,(O.w-N.w)/2),y:S,w:N.w,h:N.h},Y=it(_,4);V.set(N.ci,{r:Y,inner:_,lines:N.lines,text:N.c.text}),F[`__note_${N.ci}`]=Y,S+=N.h+10}}let tt=(v,E)=>{let O=v.map((U)=>W[U]),S=Math.min(...O.map((U)=>U.x)),N=Math.min(...O.map((U)=>U.y)),_=Math.max(...O.map((U)=>U.x+U.w)),Y=Math.max(...v.map((U)=>W[U].y+W[U].h+(this.sil(this.K[U])==="chip"?8:0)));return{x:S-E,y:N-E,w:_-S+E*2,h:Y-N+E*2}},et=(v)=>{let E=Math.min(...v.map((S)=>S.x)),O=Math.min(...v.map((S)=>S.y));return{x:E,y:O,w:Math.max(...v.map((S)=>S.x+S.w))-E,h:Math.max(...v.map((S)=>S.y+S.h))-O}},nt=[],dt={};for(let v of t.frames){if(v.scope==="machine")continue;let E=t.blocks.filter((S)=>S.frame===v.id).map((S)=>S.id);if(!E.length)continue;let O=tt(E,this.L.frame);if(v.scope==="process")dt[v.id]=O;nt.push({f:v,rect:O})}for(let v of t.frames.filter((E)=>E.scope==="machine")){let E=t.blocks.filter((S)=>S.frame===v.id).map((S)=>S.id),O=[...E.length?[tt(E,this.L.frame)]:[],...t.frames.filter((S)=>S.parent===v.id&&dt[S.id]).map((S)=>it(dt[S.id],this.L.inset))];if(O.length)nt.push({f:v,rect:et(O)})}nt.sort((v,E)=>(v.f.scope==="machine"?0:1)-(E.f.scope==="machine"?0:1));let pt=Qt.length?Math.max(...Qt.map((v)=>ct(v,this.ty.thesis)))+6:0,yt=[...t.blocks.map((v)=>it(W[v.id],v.critical&&!s?14:2)),...Object.values(F),...t.blocks.map((v)=>this.marksZone(v.id,W[v.id])).filter(Boolean),...pt?[{x:$t,y:Ot,w:pt,h:Zt-Ot+8}]:[]],Mt=[...yt];for(let v of nt){let E=ct(v.f.label,this.ty.frame)+10,O=this.ty.frame.lh+2,S=v.rect,N={x:S.x+14,y:S.y-O/2,w:E,h:O},_={x:S.x+14,y:S.y+S.h-O/2,w:E,h:O},Y=v.f.scope==="process"?[_,{..._,x:S.x+S.w-14-E},N]:[N,{...N,x:S.x+S.w-14-E}],U=(J)=>Mt.filter((ot)=>ve(it(J,2),ot)),K=(J)=>!U(J).length,Z=Y.find(K);if(!Z&&v.f.scope!=="process"){let J={...N,y:Math.min(...U(N).map((ht)=>ht.y))-O-3},ot=J.y+O/2;if(S.y-ot<=40&&K(J))Z=J,v.rect={...S,y:ot,h:S.h+S.y-ot}}if(!Z&&s){v.label=null;continue}if(!Z)Z=[...Y,_,{..._,x:S.x+S.w-14-E}].map((J)=>[J,Mt.reduce((ot,ht)=>ot+ve(J,ht),0)]).sort((J,ot)=>J[1]-ot[1])[0][0];v.label=Z,Mt.push(it(Z,3))}let Xt=[];if(Rt&&e)for(let v=0;v<y;v++){let E=t.blocks.filter((S)=>C[S.id]===v).map((S)=>r[S.id]),O=R[v]===0?t.lanes[0]:E.every((S)=>S===2)?t.lanes[2]:t.lanes[1];Xt.push({text:O,x:Gt[v],y:Yt-40,w:D[v],vertical:!1})}else if(Rt)for(let v=0;v<x;v++)Xt.push({text:t.lanes[$[v]%3],x:this.L.margin-6,y:Nt[v],h:zt[v],vertical:!0});let Ye=[...Object.values(W),...Object.values(F),...nt.flatMap((v)=>v.label?[v.rect,v.label]:[v.rect]),...Qt.length?[{x:$t,y:Ot,w:Math.max(Ft,pt),h:Zt-Ot}]:[]],xe=et(Ye),le=this.st.stack&&y===1?22:40,de=[Gt[0]-le,...Gt.slice(0,-1).map((v,E)=>v+D[E]+mt[E]/2),se+le],ne=[Yt-26,...Nt.slice(0,-1).map((v,E)=>v+zt[E]+_t[E]+rt[E]/2),P+40];return{box:W,text:q,frames:nt,lanes:Xt,thesis:{x:$t,y:Ot,lines:Qt,w:pt},vg:de,hg:ne,ext:xe,colX:Gt,colW:D,rowY:Nt,rowH:zt,gx:C,gy:z,col:d,fixed:yt,noteSpots:V,noteObs:F}}route(){let t=this.G,e=this.B,s=as({...t.box,...t.noteObs},t.vg,t.hg,t.frames.map((u)=>u.label).filter(Boolean)),n=e.links.map((u,h)=>h).sort((u,h)=>(this.SM.on[h]?1:0)-(this.SM.on[u]?1:0)||(this.rec.has(u)?1:0)-(this.rec.has(h)?1:0)||(e.links[u].kind==="sync"?0:1)-(e.links[h].kind==="sync"?0:1)||u-h),a=[],o=[],i={};for(let u of n){let h=e.links[u],l=s(h.from,h.to,a),g=[h.from,h.to].sort().join("|"),f=i[g]=(i[g]||0)+1;if(f>1&&l.straight){let d=(f%2===0?1:-1)*Math.ceil((f-1)/2)*10,b=l.pts[0][1]===l.pts[1][1]?1:0;for(let p of l.pts)p[b]+=d}o[u]=l,a.push(l.pts)}is(o),this.spread(o);let c=[...o.filter(Boolean).map((u)=>u.pts),...this.SM.rails.map((u)=>Me([...o[u.link].pts].reverse(),-13))],r=(u)=>c.some((h)=>this.crossesRect(h,it(u,3)));for(let u of t.frames){let h=u.label;if(!h||!r(h))continue;let l=[...t.fixed,...t.frames.filter((b)=>b!==u&&b.label).map((b)=>it(b.label,3))],g=(b)=>!r(b)&&l.every((p)=>!ve(b,p)),d=[...new Set([h.y,u.rect.y-h.h/2,u.rect.y+u.rect.h-h.h/2])].flatMap((b)=>Array.from({length:Math.max(0,Math.floor((u.rect.w-h.w-28)/12)+1)},(p,m)=>({...h,x:u.rect.x+14+m*12,y:b}))).find(g);if(d)Object.assign(h,d)}this.go=s,this.taken=a,this.routes=o}spread(t){let e=new Map,s=this.B;t.forEach((a,o)=>{if(!a||a.loose)return;let i=s.links[o];[[0,i.from],[a.pts.length-1,i.to]].forEach(([c,r])=>{let u=a.pts[c],h=this.G.box[r],l=Math.abs(u[0]-h.x)<1?"l":Math.abs(u[0]-h.x-h.w)<1?"r":Math.abs(u[1]-h.y)<1?"t":"b",g=`${r}:${l}`;if(!e.has(g))e.set(g,[]);e.get(g).push({r:a,pi:c,ax:l==="l"||l==="r"?1:0,bx:h})})});let n=(a,o)=>{if(a.r.straight)for(let i of a.r.pts)i[a.ax]+=o;else{a.r.pts[a.pi][a.ax]+=o;let i=a.pi===0?1:a.pi-1;a.r.pts[i][a.ax]+=o}};for(let a of e.values()){if(a.length<2)continue;a.sort((o,i)=>o.r.pts[o.pi][o.ax]-i.r.pts[i.pi][i.ax]);for(let o=1;o<a.length;o++){let i=a[o-1].r.pts[a[o-1].pi][a[o-1].ax],c=a[o],r=c.r.pts[c.pi][c.ax];if(r-i>=16)continue;let u=c.ax===1?c.bx.y+c.bx.h-8:c.bx.x+c.bx.w-8;n(c,Math.min(i+16,u)-r)}}for(let[a,o]of e){if(!a.endsWith(":t"))continue;let i=o[0].bx,c=this.marksZone(a.slice(0,-2),i);if(!c)continue;let r=c.x-10;for(let u of[...o].sort((h,l)=>l.r.pts[l.pi][0]-h.r.pts[h.pi][0])){let h=u.r.pts[u.pi][0];if(h<=r){r=h-16;continue}if(r<i.x+8)break;n(u,r-h),r-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>it(s,3));for(let s of Object.values(t.noteObs||{}))e.push(it(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,a]=t[s],[o,i]=t[s+1];if(Math.max(n,o)>e.x&&Math.min(n,o)<e.x+e.w&&Math.max(a,i)>e.y&&Math.min(a,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[a,o]of Object.entries(e||{}))if(o!=null)n.setAttribute(a,o);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,a,o,i){let c=this.el("text",{x:e,y:s,"font-size":a.size,"font-weight":a.weight,class:`${a.sans?"t-sans ":""}${o||""}`,"text-anchor":i||"start"},t);return n.forEach((r,u)=>{let h=this.el("tspan",{x:e,dy:u===0?0:a.lh},c);h.textContent=r}),c}render(){this.G=this.arrange(),this.route();let t=this.G;if(this.band=this.frameBand(),this.band&&t.thesis.lines.length)t.thesis.x=St(t.thesis.x,this.band.x0,Math.max(this.band.x0,this.band.x1-t.thesis.w)),t.ext=this.union([...Object.values(t.box),...Object.values(t.noteObs),...t.frames.flatMap((o)=>o.label?[o.rect,o.label]:[o.rect]),{x:t.thesis.x,y:t.thesis.y,w:t.thesis.w,h:t.thesis.lines.length*this.ty.thesis.lh}]);this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let a=this.el("g",{class:"overview"},this.svg);this.layers={ov:a,frames:this.el("g",{},a),lanes:this.el("g",{class:"lanes"},a),links:this.el("g",{},a),captions:this.el("g",{},a),spineRing:this.el("g",{class:"spine"},a),pathRing:this.el("g",{},a),blocks:this.el("g",{},a),spine:this.el("g",{class:"spine"},a),labels:this.el("g",{},a),notes:this.el("g",{},a),path:this.el("g",{class:"pathlayer"},a),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let o of this.B.blocks)this.drawBlock(o);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,a)=>{if(n&&!this.rec.has(a))for(let[o,i]of n.pts)t.push({x:o-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=bt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((a)=>ct(a,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=gn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=bt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let a=t.label;if(a)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),a.x+5,a.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),a=ct(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],o=this.text(this.layers.lanes,t.x,s,a,this.T.lane,"t-caps t-ink3","middle");o.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),o.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(l,g,f)=>this.R(l,g,f),s=(l)=>this.O(l);return{gear:(l,g,f,d)=>{e("k-ink2",t.circle(g,f,d*2,s({strokeWidth:1.6})),l),e("k-ink2",t.circle(g,f,d*0.8,s({strokeWidth:1.3})),l);for(let b=0;b<8;b++){let p=b*Math.PI/4;e("k-ink2",t.line(g+Math.cos(p)*d,f+Math.sin(p)*d,g+Math.cos(p)*(d+4),f+Math.sin(p)*(d+4),s({strokeWidth:2,roughness:0.6})),l)}},person:(l,g,f,d,b)=>{let p=b||"k-ink2";e(p,t.circle(g,f,16*d,s({strokeWidth:1.6})),l),e(p,t.line(g,f+8*d,g,f+30*d,s({strokeWidth:1.6})),l),e(p,t.line(g-11*d,f+16*d,g+11*d,f+16*d,s({strokeWidth:1.6})),l),e(p,t.line(g,f+30*d,g-9*d,f+44*d,s({strokeWidth:1.6})),l),e(p,t.line(g,f+30*d,g+9*d,f+44*d,s({strokeWidth:1.6})),l)},key:(l,g,f,d,b)=>{let p=b||"k-ink2";e(p,t.circle(g,f,34*d,s({strokeWidth:1.8})),l),e(p,t.circle(g,f,10*d,s({strokeWidth:1.4})),l),e(p,t.line(g+17*d,f,g+78*d,f,s({strokeWidth:2})),l),e(p,t.line(g+60*d,f,g+60*d,f+13*d,s({strokeWidth:2})),l),e(p,t.line(g+72*d,f,g+72*d,f+10*d,s({strokeWidth:2})),l)},cycle:(l,g,f,d,b,p)=>{let m=b||"k-ink2",w=p||1.8,L=-0.3,T=Math.PI*1.65,A=(R)=>[g+Math.cos(R)*d,f+Math.sin(R)*d],[C,z]=A(-0.3),[y,x]=A(T);e(m,t.path(`M ${C} ${z} A ${d} ${d} 0 1 1 ${y} ${x}`,s({strokeWidth:w})),l);let $=Math.atan2(Math.cos(T),-Math.sin(T));e(m,t.line(y,x,y-Math.cos($-0.5)*7,x-Math.sin($-0.5)*7,s({strokeWidth:w})),l),e(m,t.line(y,x,y-Math.cos($+0.5)*7,x-Math.sin($+0.5)*7,s({strokeWidth:w})),l)},plug:(l,g,f)=>{e("k-ink2",t.rectangle(g-8,f-4,16,12,s({strokeWidth:1.6})),l),e("k-ink2",t.line(g-4,f-4,g-4,f-11,s({strokeWidth:1.8})),l),e("k-ink2",t.line(g+4,f-4,g+4,f-11,s({strokeWidth:1.8})),l),e("k-ink2",t.line(g,f+8,g,f+14,s({strokeWidth:1.6})),l)},shield:(l,g,f)=>e("k-ink2",t.path(`M ${g} ${f-9} L ${g+8} ${f-6} L ${g+7} ${f+3} Q ${g+4} ${f+8} ${g} ${f+10} Q ${g-4} ${f+8} ${g-7} ${f+3} L ${g-8} ${f-6} Z`,s({strokeWidth:1.5})),l),prompt:(l,g,f)=>{e("k-ink2",t.linearPath([[g-7,f-5],[g-1,f],[g-7,f+5]],s({strokeWidth:1.6})),l),e("k-ink2",t.line(g+1,f+6,g+8,f+6,s({strokeWidth:1.6})),l)},sheet:(l,g,f)=>{e("k-ink2",t.polygon([[g-7,f-9],[g+3,f-9],[g+7,f-5],[g+7,f+9],[g-7,f+9]],s({strokeWidth:1.4})),l)}}}glyph(t,e,s,n,a,o){let i=this.rc,c=o||"k-ink2",r=a/44,u=Math.max(1.1,1.7*Math.min(1,r*1.15)),h=(y)=>this.O({strokeWidth:u,roughness:0.7,bowing:0.6,...y}),l=(y)=>s+y*r,g=(y)=>n+y*r,f=(y)=>this.R(c,y,e),d=(y,x,$,R,B)=>f(i.line(l(y),g(x),l($),g(R),h(B))),b=(y,x)=>f(i.linearPath(y.map(([$,R])=>[l($),g(R)]),h(x))),p=(y,x)=>f(i.polygon(y.map(([$,R])=>[l($),g(R)]),h(x))),m=(y,x,$,R)=>f(i.circle(l(y),g(x),$*r,h(R))),w=(y,x,$,R,B)=>f(i.rectangle(l(y),g(x),$*r,R*r,h(B))),L=(y,x,$,R,B)=>f(i.ellipse(l(y),g(x),$*r,R*r,h(B))),T=(y,x)=>f(i.path(y.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,($,R,B)=>`${l(+R)} ${g(+B)}`),h(x))),A=(y,x,$)=>{b([[y-Math.cos($-0.55)*6,x-Math.sin($-0.55)*6],[y,x],[y-Math.cos($+0.55)*6,x-Math.sin($+0.55)*6]])},C=(y,x,$,R)=>{d(y,x,$,R),A($,R,Math.atan2(R-x,$-y))},z={relay:()=>{d(-20,-7,20,-7),d(-20,7,20,7),C(-14,-1,10,-1),C(14,13,-10,13),b([[-20,-15],[-20,15]]),b([[20,-15],[20,15]])},gate:()=>{d(-20,20,20,20),d(0,2,0,20,{strokeWidth:u*1.4}),m(0,-2,9),d(4,-2,22,-2),d(-2,2,-11,17),d(-2,-6,-11,-21),w(-6,16,12,4)},router:()=>{d(-21,0,-6,0),C(-6,0,18,-15),C(-6,0,20,0),C(-6,0,18,15),m(-6,0,5)},guard:()=>{p([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),b([[-7,0],[-2,6],[8,-7]],{strokeWidth:u*1.3})},queue:()=>{for(let y of[-13,0,13])d(-21,y+6,8,y+6,{strokeWidth:u*0.7}),w(-19,y-4,7,8),w(-9,y-4,7,8);d(12,-19,12,19,{strokeWidth:u*1.6}),C(13,0,22,0)},pool:()=>{w(-12,-19,30,22),w(-16,-12,30,22),w(-20,-5,30,22),m(-5,6,8),d(-5,1,-5,6),d(-5,6,-1,8)},log:()=>{for(let y=0;y<4;y++)w(-21+y*10,-3,9,12);d(19,-3,19,9,{strokeLineDash:[2,3]}),C(14,-20,14,-7)},recovery:()=>{L(0,-2,16,6),d(-8,-2,-8,8),d(8,-2,8,8),T("M -8,8 Q 0,12 8,8"),T("M 13,-14 A 18 18 0 1 1 -14,-13"),A(-14,-13,-2.3)},handoff:()=>{w(-22,-9,14,18,{strokeLineDash:[4,3]}),w(8,-9,14,18),C(-6,0,6,0),p([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{T("M -21,0 Q 0,-20 21,0"),T("M -21,0 Q 0,20 21,0"),m(0,0,13),m(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{m(-10,0,18),m(-10,0,6),d(-1,0,21,0),d(15,0,15,7),d(20,0,20,5)},budget:()=>{T("M -19,8 A 19 19 0 0 1 19,8");for(let y of[-160,-125,-90,-55,-20]){let x=y*Math.PI/180;d(Math.cos(x)*15,8+Math.sin(x)*15,Math.cos(x)*19,8+Math.sin(x)*19)}C(0,8,11,-5),d(-21,13,21,13)},timer:()=>{m(0,0,38),d(0,0,0,-12),d(0,0,9,5);for(let[y,x]of[[0,-16],[16,0],[0,16],[-16,0]])d(y*0.85,x*0.85,y,x)},uploader:()=>{T("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),C(0,20,0,-6),d(-12,20,12,20)},codec:()=>{T("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),T("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),d(-3,-3,3,-3),d(-3,4,3,4)},compactor:()=>{for(let y of[-9,0,9])d(-6,y,6,y,{strokeWidth:u*1.3});C(-21,0,-10,0),C(21,0,10,0),d(-21,-14,-21,14),d(21,-14,21,14)},sweeper:()=>{d(16,-20,-2,4,{strokeWidth:u*1.3}),p([[-2,2],[5,8],[-6,20],[-18,12]]);for(let y of[0.3,0.6])d(-2+7*y,2+6*y,-18+18*y,12+8*y);m(12,16,2.5),m(18,12,2)},cache:()=>{p([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{m(0,0,36),d(-6,-9,-6,4,{strokeWidth:u*1.5}),d(6,-9,6,4,{strokeWidth:u*1.5}),d(0,10,0,16)},ui:()=>{w(-21,-15,42,30),d(-21,-7,21,-7);for(let y=0;y<3;y++)m(-16+y*6,-11,3);w(-15,-2,14,11),d(4,0,15,0),d(4,6,12,6)},tool:()=>{w(-21,-15,42,30),b([[-13,-6],[-5,0],[-13,6]],{strokeWidth:u*1.3}),d(-1,7,11,7,{strokeWidth:u*1.3})},docs:()=>{p([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),b([[6,-20],[6,-11],[15,-11]]);for(let y of[-4,3,10])d(-8,y,9,y,{strokeWidth:u*0.8})},sdk:()=>{p([[-15,-6],[5,-6],[5,16],[-15,16]]),p([[-15,-6],[-6,-16],[14,-16],[5,-6]]),p([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{m(0,0,22),m(0,0,8);for(let y=0;y<8;y++){let x=y*Math.PI/4;d(Math.cos(x)*11,Math.sin(x)*11,Math.cos(x)*16,Math.sin(x)*16,{strokeWidth:u*1.4})}}};(z[t]||z.module)()}storeGlyph(t,e,s,n,a,o){let i=a/44,c={x:s-20*i,y:n-16*i,w:40*i,h:30*i},r=ss[t]||"pages";if(r==="key"){this.glyph("keys",e,s,n,a,o);return}this.outline(r,e,c,{cls:o||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let a=this.rc,o=(p,m)=>this.R(p,m,e),{mini:i,cls:c,...r}=n,u=(p)=>this.O({...r,...p}),{x:h,y:l,w:g,h:f}=s,d=c||"k-ink",b=i||1;if(t==="cylinder"){let p=10*b;o(d,a.ellipse(h+g/2,l+p,g,p*2,u())),o(d,a.line(h,l+p,h,l+f-p,u())),o(d,a.line(h+g,l+p,h+g,l+f-p,u())),o(d,a.path(`M ${h} ${l+f-p} A ${g/2} ${p} 0 0 0 ${h+g} ${l+f-p}`,u()));return}if(t==="bucket"){let p=13*b,m=Math.min(16*b,g*0.08);o(d,a.ellipse(h+g/2,l+p,g,p*2,u())),o(d,a.line(h,l+p,h+m,l+f,u())),o(d,a.line(h+g,l+p,h+g-m,l+f,u())),o(d,a.path(`M ${h+m} ${l+f} Q ${h+g/2} ${l+f+9*b} ${h+g-m} ${l+f}`,u()));return}if(t==="key"||t==="external"){let p=12*b;o(d,a.path(`M ${h+p} ${l} L ${h+g-p} ${l} Q ${h+g} ${l} ${h+g} ${l+p} L ${h+g} ${l+f-p} Q ${h+g} ${l+f} ${h+g-p} ${l+f} L ${h+p} ${l+f} Q ${h} ${l+f} ${h} ${l+f-p} L ${h} ${l+p} Q ${h} ${l} ${h+p} ${l} Z`,u()));return}if(t==="page"){o(d,a.polygon([[h,l],[h+g-18,l],[h+g,l+18],[h+g,l+f],[h,l+f]],u())),o(d,a.polygon([[h+g-18,l],[h+g-18,l+18],[h+g,l+18]],u({strokeWidth:1.4})));return}if(o(d,a.rectangle(h,l,g,f,u())),t==="service")o(d,a.line(h+6,l+4,h+6,l+f-4,u({strokeWidth:1.4})));if(t==="app"){o(d,a.line(h,l+20,h+g,l+20,u({strokeWidth:1.6})));for(let p=0;p<3;p++)o("k-ink2",a.circle(h+13+p*12,l+10,6,u({strokeWidth:1.2})))}if(t==="package")o(d,a.line(h,l+14,h+g,l+14,u({strokeWidth:1.4}))),o("k-ink2",a.line(h+g/2,l,h+g/2,l+14,u({strokeWidth:1.4})));if(t==="pages")o("k-ink3",a.linearPath([[h+6,l],[h+6,l-6],[h+g+6,l-6],[h+g+6,l+f-6],[h+g,l+f-6]],u({strokeWidth:1.3})));if(t==="chip")for(let p=0;p<7;p++){let m=h+(p+0.5)*g/7;o(d,a.line(m,l+f,m,l+f+8*b,u({strokeWidth:1.8*Math.max(b,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],a=n.k,o=this.sil(t),{x:i,y:c,w:r,h:u}=s;this.seed=bt(`block-${t.id}`);let h=!!this.o.compact,l=this.el("g",{class:"block","data-block":t.id,tabindex:h?null:0,role:h?null:"button","aria-label":h?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:c-8,width:r+16,height:u+16},l);let g=this.el("g",{class:"ring"},l);this.R("k-hl",this.rc.rectangle(i-7,c-7,r+14,u+14,this.O({strokeWidth:5,roughness:1.8})),g),this.el("rect",{class:"paper",x:i+2,y:c+2,width:r-4,height:u-4,rx:6},l);let f=this.doodle(),d=this.unbuilt(t),b={strokeWidth:2.3,...d?{strokeLineDash:[9,6],roughness:1.5}:{}};if(o==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,c+u-15,r-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),l);if(this.outline(o,l,s,b),l.addEventListener("click",(A)=>{if(this.dragMoved)return;A.stopPropagation(),this.pickShape(t.id)}),l.addEventListener("keydown",(A)=>{if(A.key==="Enter"||A.key===" ")A.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:l,box:s},h){if(this.text(l,i+a.l,c+a.t+this.ty.name.size-3,n.name,this.ty.name,""),d)this.pill(l,i+a.l,c+u-a.b-19,t.status,"warn");this.drawBadges(t,l);return}if(o==="actor")f.person(l,i+r-22,c+16,0.62),this.R("k-ink2",this.rc.rectangle(i+r-44,c+22,11,19,this.O({strokeWidth:1.3})),l);if(o==="service")f.gear(l,i+r-21,c+25,7);if(o==="worker")f.cycle(l,i+r-21,c+25,8);if(o==="external")f.plug(l,i+r-21,c+25);if(o==="key")f.key(l,i+r-42,c+28,0.38);if(t.kind==="log")for(let A=0;A<4;A++)this.R("k-ink2",this.rc.rectangle(i+r-a.r-68+A*17,c+u-a.b-15,13,9,this.O({strokeWidth:1.1,roughness:0.7})),l);let p=c+a.t+this.ty.name.size-3;this.text(l,i+a.l,p,n.name,this.ty.name,""),p+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(l,i+a.l,p,n.role,this.T.role,"t-ink2");let m=c+a.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(l,i+a.l,m,n.strip),m+=44;for(let A of n.heaps){let C=Math.max(46,A.lines.length*this.T.heap.lh+18);this.drawHeapIn(l,A,{x:i+10,y:m,w:r-20,h:C}),m+=C+8}let w=this.tagOf(t),L=c+u-a.b-19,T=i+a.l;if(w)T=this.pill(l,T,L,w,"")+6;if(d)this.pill(l,T,L,t.status,"warn");this.drawBadges(t,l)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let a=this.el("g",{class:"strip"},t);n.forEach((o,i)=>{let c=e+16+i*46;if(this.glyph((this.shapeOf(o)||{}).shape||"module",a,c,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(c+19,s+18,c+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),a)}),this.el("title",{},a).textContent=n.map((o)=>this.labelOf(o)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return ct(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,a){let o=this.pillW(n),i=this.el("g",{class:`pill ${a}`},t);return this.el("rect",{x:e,y:s,width:o,height:17,rx:8.5},i),this.text(i,e+7,s+12.5,[n.toUpperCase()],this.T.tag,`t-caps ${a==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+o}markList(t,e,s,n){let a=n.size+9;return t.map((o)=>{let i=o.tone==="ask",c=i?`? ${o.text}`:ye[o.tone]?`${ye[o.tone]} ${o.text}`:o.text,r=ct(c,n)+16,u=e-r;return e=u-6,i?{d:o,label:c,ask:i,x:u,y:s-3,w:r,h:27,ty:n}:{d:o,label:c,ask:i,x:u,y:s-a/2+7,w:r,h:a,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((o)=>o.x)),a=Math.min(...s.map((o)=>o.y));return{x:n-4,y:a-3,w:Math.max(...s.map((o)=>o.x+o.w))-n+8,h:Math.max(...s.map((o)=>o.y+o.h))-a+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=it(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let c=this.el("g",{class:"bub"},t);this.el("title",{},c).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(c,e.x,e.y,e.w),this.text(c,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let a={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],o=this.el("g",{class:`bd ${wn[e.d.tone]}`},t);this.el("title",{},o).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},o),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},o);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},o);if(ye[e.d.tone]){let c=this.el("tspan",{class:a},i);c.textContent=ye[e.d.tone];let r=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":a},i);r.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${a}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let o=1;o<t.length-1;o++){let[i,c]=t[o-1],[r,u]=t[o],[h,l]=t[o+1],g=Math.hypot(r-i,u-c)||1,f=Math.hypot(h-r,l-u)||1,d=Math.min(s,g/2,f/2);n+=` L ${r-(r-i)/g*d} ${u-(u-c)/g*d} Q ${r} ${u} ${r+(h-r)/f*d} ${u+(l-u)/f*d}`}let a=t[t.length-1];return`${n} L ${a[0]} ${a[1]}`}drawArrow(t,e,s,n,a,o,i){this.R(o,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[c,r]=e[e.length-2],[u,h]=e[e.length-1],l=Math.atan2(h-r,u-c),g=9+s*1.6,f=(p)=>[u-Math.cos(l)*p,h-Math.sin(l)*p],d=(p,m)=>[u-Math.cos(l)*(p+g)+Math.cos(l+Math.PI/2)*m*g*0.5,h-Math.sin(l)*(p+g)+Math.sin(l+Math.PI/2)*m*g*0.5];if(a==="fill"){let[p,m,w]=[f(0),d(0,1),d(0,-1)];this.el("path",{d:`M ${p[0]} ${p[1]} L ${m[0]} ${m[1]} L ${w[0]} ${w[1]} Z`,class:i},t);return}let b=(p)=>{let m=f(p),w=d(p,1),L=d(p,-1);this.R(o,this.rc.linearPath([w,m,L],this.O({strokeWidth:s,roughness:0.6})),t)};if(b(0),a==="double")b(7)}drawAck(){if(this.o.compact)return;this.seed=bt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((m)=>this.SM.on[m].includes(t)),[n,a]=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,o=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]),i=(m)=>{let w=n[0]+(a[0]-n[0])*m,L=n[1]+(a[1]-n[1])*m;return{cx:w,cy:L,bar:o?{x:w-4,y:L-19,w:8,h:38}:{x:w-19,y:L-4,w:38,h:8}}},c=this.obstacles(),r=(m)=>c.reduce((w,L)=>w+ve(it(m.bar,2),L),0),u=[0.3,0.2,0.42,0.12,0.55,0.65].map(i).filter((m)=>this.place.free(it(m.bar,6))),h=[...this.routes.filter(Boolean).map((m)=>m.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],l=(m)=>!h.some((w)=>this.crossesRect(w,m)),g=[this.waitSize(e,140),this.waitSize(e,80)],f=({cx:m,cy:w,bar:L},T)=>(o?[[L.x+L.w+3,w-T.h-3],[L.x+L.w+3,w+3],[L.x-T.w-3,w-T.h-3],[L.x-T.w-3,w+3],[m-T.w/2,L.y-T.h-2],[m-T.w/2,L.y+L.h+2]]:[[L.x+L.w+4,w-T.h/2],[L.x-T.w-4,w-T.h/2],[m+3,L.y-T.h-2],[m+3,L.y+L.h+2]]).map(([A,C])=>({x:A,y:C,w:T.w,h:T.h})),d=[!0,!1].flatMap((m)=>u.flatMap((w)=>g.flatMap((L)=>f(w,L).filter((T)=>this.place.free(T)&&(!m||l(T))).map((T)=>({x:w,r:T,z:L})))))[0],b=d?d.x:u[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(i).reduce((m,w)=>r(w)<r(m)?w:m);this.place.add(it(b.bar,3)),this.checks[`bar${t}`]=it(b.bar,3);let p=d?{r:d.r,z:d.z}:{r:this.place.around(g[0],it(b.bar,4),h),z:g[0]};if(d)this.place.add(p.r);if(p.r)this.checks[`lab${t}`]=p.r;return{...b,horiz:o,cap:p}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:a,horiz:o,cap:i}=this.bars[t],c=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},c).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:a.x,y:a.y,width:a.w,height:a.h},c),this.R("k-red",this.rc.rectangle(a.x,a.y,a.w,a.h,this.O({strokeWidth:1.8,roughness:0.6})),c);for(let u=1;u<4;u++){let h=u/4;if(o)this.R("k-red",this.rc.line(a.x,a.y+a.h*h-3,a.x+a.w,a.y+a.h*h+3,this.O({strokeWidth:2.2,roughness:0.4})),c);else this.R("k-red",this.rc.line(a.x+a.w*h-3,a.y,a.x+a.w*h+3,a.y+a.h,this.O({strokeWidth:2.2,roughness:0.4})),c)}if(this.el("circle",{cx:o?s:a.x,cy:o?a.y:n,r:4,class:"disc stop"},c),!i.r)return;let r=this.el("g",{class:"ack-lab"},c);this.drawRows(r,i.r,i.z,"plain"),r.querySelectorAll("text").forEach((u)=>u.setAttribute("class","t-red halo")),this.placed.push(i.r)}fitInline(){return!!(this.o.noCompact&&!this.o.dialog&&!this.o.fill)}frameW(t=this.st.stack){if(!this.fitInline())return 0;let e=this.canvas.getBoundingClientRect().width;return e?Math.max(0,Math.floor(e/0.84-this.margin(!1,t)*2)-2):0}frameBand(){let t=this.frameW();if(!t||!this.G?.colX?.length)return null;let e=[...Object.values(this.G.box),...Object.values(this.G.noteObs||{}),...this.G.frames.flatMap((o)=>o.label?[o.rect,o.label]:[o.rect])];this.routes.forEach((o,i)=>{if(o&&!this.rec.has(i))for(let[c,r]of o.pts)e.push({x:c-6,y:r-6,w:12,h:12})});let s=Math.min(...e.map((o)=>o.x)),n=Math.max(...e.map((o)=>o.x+o.w)),a=Math.max(0,t-(n-s));return{x0:s-a/2,x1:n+a/2}}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}drawLinks(){let t=this.B,e=ze(this.obstacles(),this.band||this.stackBand());this.place=e,this.placed=[];let s=this.G.frames.map(({rect:r})=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h],[r.x,r.y]]),n=[...this.routes.filter(Boolean).map((r)=>r.pts),...s];this.labEls=[],this.linkEls=[];let a=(r,u,h)=>{let l=e(r,u,h);if(l)this.placed.push(l.r);return l};this.leads=[];let o=(r,u,h)=>{if(!u||!u.leader)return;this.leads.push(u.leader),this.R(`${h||"k-ink3"} lead`,this.rc.line(u.leader[0][0],u.leader[0][1],u.leader[1][0],u.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),r)};this.leader=o,this.railPts={};for(let r of this.SM.rails)this.railPts[r.i]=Me([...this.routes[r.link].pts].reverse(),-13);this.loosePts={};for(let r of this.SM.free){let u=t.spine.steps[r];if(u.from!==u.to)this.loosePts[r]=this.loose(u.from,u.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((r,u)=>{if(r.waitsFor)this.bars[u]=this.waitBar(u,r.waitsFor)});let i=t.links.map((r,u)=>u).sort((r,u)=>(this.SM.on[u]?1:0)-(this.SM.on[r]?1:0)||(this.rec.has(r)?1:0)-(this.rec.has(u)?1:0)||r-u);for(let r of i){let u=t.links[r],h=this.routes[r],l=!!this.SM.on[r],g=mn[u.kind];this.seed=bt(`link-${r}-${u.from}-${u.to}`);let f=this.rec.has(r)&&!l?" rec":"",d=this.el("g",{class:`link${f}`,"data-link":r},this.layers.links);this.drawArrow(d,h.pts,l?2.8:g.sw,l?null:g.dash,l?"fill":g.head,l?"k-marker":g.cls,l?"fh-marker":g.fh),this.linkEls[r]=d;let b=this.linkLabel(r);if(!b)continue;let p=a(b,h.pts,n.filter((w)=>w!==h.pts));if(!p)continue;let m=this.el("g",{class:`lab${f}`,"data-link":r},this.layers.labels);if(o(m,p),this.drawRows(m,p.r,b,l?"spine":"plain",l?(w,L)=>this.wireStep(w,L.n,null):null),l&&u.label){let w=this.rowsOf([{text:u.label}],this.T.link),L=this.el("g",{class:"lab plain gone","data-link":r},this.layers.labels);this.drawRows(L,{x:p.r.x+(p.r.w-w.w)/2,y:p.r.y+(p.r.h-w.h)/2,w:w.w,h:w.h},w,"plain"),this.labEls.push({g:L,i:r,plain:!0})}this.labEls.push({g:m,i:r,spine:l})}let c=this.layers.spine;for(let r of this.SM.rails){let u=this.railPts[r.i];this.seed=bt(`rail-${r.i}`);let h=this.el("g",{class:"step","data-step":r.i},c);this.drawArrow(h,u,1.6,null,"open","k-marker","fh-marker");let l=this.rowsOf([{n:r.i,text:t.spine.steps[r.i].say,tone:"marker"}],this.T.step),g=a(l,u,n);if(g)o(h,g,"k-marker"),this.drawRows(h,g.r,l,"spine");this.wireStep(h,r.i,null)}for(let r of this.SM.free){let u=t.spine.steps[r],h=this.el("g",{class:"step","data-step":r},c);this.seed=bt(`spine-free-${r}`),this.drawLoose(h,u,t.spine.steps,"marker",!1,this.T.step,r,this.el("g",{class:"step","data-step":r},this.layers.spineRing),e,n),this.wireStep(h,r,null)}this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,a]=[t,e].sort(),o=this.go(n,a,this.taken).pts;return{pts:Me(n===t?o:[...o].reverse(),9)}}drawLoose(t,e,s,n,a,o,i,c,r,u=[]){let h=this.rowsOf([{n:i,text:e.say,tone:n}],o),l=this.el("g",{class:"step","data-step":i}),g=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",f=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let m=this.G.box[e.from],w=this.heapBox(e),L=c||t;if(w){let C=this.el("g",{class:"hl"},L);this.R("k-hl",this.rc.rectangle(w.x-4,w.y-4,w.w+8,w.h+8,this.O({strokeWidth:8,roughness:1.2})),C),this.R(g,this.rc.rectangle(w.x-3,w.y-3,w.w+6,w.h+6,this.O({strokeWidth:2.4,roughness:1.1})),L);let z=r.around(h,{x:m.x,y:w.y,w:m.w,h:m.y+m.h-w.y},u);if(z){let y=(j,D,q,Q)=>D<q?[D,q-3]:j>Q?[j,Q+3]:Array(2).fill((Math.max(j,q)+Math.min(D,Q))/2),[x,$]=y(z.x,z.x+z.w,w.x,w.x+w.w),[R,B]=y(z.y,z.y+z.h,w.y,w.y+w.h),I=[[x,R],[$,B]];this.drawArrow(t,I,2,a?[8,6]:null,"fill",g,g.replace("k-","fh-")),this.drawRows(l,z,h,f),this.placed.push(z)}return t.append(l),l}let T=this.el("g",{class:"hl"},L);this.R("k-hl",this.rc.rectangle(m.x-9,m.y-9,m.w+18,m.h+18,this.O({strokeWidth:9,roughness:1.2})),T),this.R(g,this.rc.rectangle(m.x-6,m.y-6,m.w+12,m.h+12,this.O({strokeWidth:2.4,roughness:1.3,...a?{strokeLineDash:[10,7]}:{}})),L);let A=r.around(h,it(m,8),u);if(A)this.drawRows(l,A,h,f),this.placed.push(A);return t.append(l),l}let d=this.loose(e.from,e.to,s),b=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(d.pts),this.O({strokeWidth:12,roughness:0.5})),b),this.drawArrow(this.el("g",{class:"loose"},t),d.pts,2.6,a?[11,8]:null,"fill",g,g.replace("k-","fh-"));let p=r(h,d.pts,[...u,d.pts],u.length>0);if(p)this.leader(l,p,g),this.drawRows(l,p.r,h,f),this.placed.push(p.r);return t.append(l),l}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((a)=>t.at.includes(a)||t.flows.some((o)=>this.flows[o]&&(this.flows[o].from===a||this.flows[o].to===a)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,a){let o=e.y+3;for(let i of s.rows){let c=this.el("g",{},t);this.el("rect",{x:e.x,y:o-2,width:e.w,height:i.h+4,fill:"transparent"},c);let r=e.x+4;if(i.n!=null){let g=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:r+11,cy:o+11,r:11,class:`disc${g}`},c),this.text(c,r+11,o+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),r+=28}let u=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",h=s.ty.lh,l=i.n!=null&&i.lines.length===1?o+11-h/2:o;if(this.text(c,r,l+s.ty.size-2,i.lines,s.ty,`${u} halo`),a&&i.n!=null)a(c,i);o+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s,n)=>{let a=this.G.noteSpots&&this.G.noteSpots.get(n);if(a){this.placed.push(a.r),this.drawSticky(this.layers.notes,a.inner,a.lines,a.text);return}let o=lt(s.text,this.st.stack?130:176,this.T.note),i=Math.max(...o.map((h)=>ct(h,this.T.note)))+24,c=o.length*this.T.note.lh+18;if(s.link){let[h,l]=s.link.map((b)=>this.B.owner[b]),g=this.B.links.findIndex((b)=>b.from===h&&b.to===l||b.from===l&&b.to===h),f=g>=0&&this.routes[g];if(!f)return;let d=this.place({w:i+8,h:c+8},f.pts,e);if(!d)return;if(this.placed.push(d.r),d.leader)this.R("k-ink3 lead",this.rc.line(d.leader[0][0],d.leader[0][1],d.leader[1][0],d.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,it(d.r,-4),o,s.text);return}let r=this.G.box[s.block];if(!r)return;let u=this.place.around({w:i+8,h:c+8},it(r,2),e,this.extent());if(!u)return;this.placed.push(u),this.drawSticky(this.layers.notes,it(u,-4),o,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((l)=>l.flows)):null;this.litLinks=e?new Set(this.B.links.map((l,g)=>l.flows.some((f)=>s.has(f))?g:-1).filter((l)=>l>=0)):null;for(let l of this.labEls||[]){let g=e&&e.steps.some((d)=>d.from!==d.to&&this.linkFor(d.from,d.to)===l.i),f=!!e&&!this.litLinks.has(l.i);l.g.classList.toggle("gone",l.plain?!e||g||f:l.spine&&!!e||!!g||f)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((l)=>l instanceof Element?this.boxOf(l):l);for(let l of this.labEls||[])if(!l.g.classList.contains("gone"))n.push(this.boxOf(l.g));let a=ze(n,this.band||this.stackBand()),o={};e.steps.forEach((l)=>{if(l.from!==l.to){let g=this.linkFor(l.from,l.to);if(g>=0){let f=this.B.links[g].from===l.from?"f":"r";(o[g]=o[g]||new Set).add(f)}}});let i={};e.steps.forEach((l,g)=>{if(l.from!==l.to){let f=this.linkFor(l.from,l.to);if(f>=0){let d=o[f].size>1?`${f}:${this.B.links[f].from===l.from?"f":"r"}`:String(f);(i[d]=i[d]||[]).push(g)}}});let c=this.routes.filter(Boolean).map((l)=>l.pts),r=e.steps.map((l)=>l.from!==l.to&&this.linkFor(l.from,l.to)<0?this.loose(l.from,l.to,e.steps).pts:null),u=[],h=new Set;e.steps.forEach((l,g)=>{let f=l.risk?"red":l.stop?"ink2":"marker",d=l.from===l.to?-1:this.linkFor(l.from,l.to);this.seed=bt(`path-${e.id}-${g}`);let b=this.el("g",{class:"step","data-step":g},t);if(d<0){let p=this.drawLoose(b,l,e.steps,f,!!l.risk,this.T.step,g,this.el("g",{class:"step","data-step":g},this.layers.pathRing),a,[...c,...r.filter((m,w)=>m&&w!==g)]);if(l.stop){let m=this.boxOf(b);this.octagon(b,m.x-12,m.y+11)}this.wireStep(p,g,e),u.push(p)}else{let p=this.routes[d].pts,m=this.B.links[d].from===l.from,w=o[d].size>1,L=m?p:w?Me([...p].reverse(),-11):[...p].reverse(),T=w?`${d}:${m?"f":"r"}`:String(d),A=this.el("g",{class:"hl"},b);this.R("k-hl",this.rc.path(this.arrowPath(L),this.O({strokeWidth:12,roughness:0.5})),A);let C=f==="red"?"k-red":f==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(b,L,2.8,l.risk?[11,8]:null,"fill",C,C.replace("k-","fh-")),l.stop){let z=L.length>2?L[Math.floor(L.length/2)]:[(L[0][0]+L[1][0])/2,(L[0][1]+L[1][1])/2];this.octagon(b,z[0],z[1])}if(!h.has(T)){h.add(T);let z=i[T].map(($)=>{let R=e.steps[$];return{n:$,text:R.say,tone:R.risk?"red":R.stop?"ink2":"marker"}}),y=this.rowsOf(z,this.T.step),x=a(y,L,c,!0);if(x){let $=this.el("g",{class:"step","data-step":g},t);this.leader($,x,"k-marker"),this.drawRows($,x.r,y,"spine",(R,B)=>this.wireStep(R,B.n,e)),u.push($)}}}this.wireStep(b,g,e)}),t.append(...u)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(a,o)=>[e+Math.cos(Math.PI/8+o*Math.PI/4)*10,s+Math.sin(Math.PI/8+o*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((a)=>a.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes, .thesis").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((x)=>this.items[x]),n=new Set(s),a=(x)=>this.items[x]&&this.items[x].type==="component",o=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=o&&o.scope==="process"?this.B.blocks.filter((x)=>x.id!==t&&x.frame===o.id).map((x)=>x.id):[],c=(x)=>{if(n.has(x))return x;let $=this.blockOf[x];if(!$||$===t)return null;return i.includes($)?`sib:${$}`:`ghost:${$}`},r=Object.values(this.flows).filter((x)=>n.has(x.from)||n.has(x.to)),u=this.walkFlows(),h=e.kind==="worker",l=(x)=>x.kind!=="control"&&(h||x.critical||x.mode==="sync"),g=r.filter((x)=>n.has(x.to)&&a(x.to)&&!n.has(x.from)&&c(x.from)&&x.kind!=="control"),f=g.filter((x)=>u.has(x.id)).sort((x,$)=>u.get(x.id)-u.get($.id)),d=g.filter((x)=>x.kind==="sync"),b=[...new Set((f.length?f:d.length?d:g).map((x)=>x.to))],p={},m=(x)=>{p[x]=0;let $=[x];while($.length){let R=$.shift();for(let B of r){if(B.from!==R||!n.has(B.to)||!a(B.to)||Object.hasOwn(p,B.to)||!l(B))continue;p[B.to]=p[R]+1,$.push(B.to)}}};for(let x of b)if(!Object.hasOwn(p,x))m(x);if(!Object.keys(p).length&&s.some(a))m(s.find(a));let w=(x)=>r.some(($)=>u.has($.id)&&($.from===x||$.to===x)),L=Object.keys(p).sort((x,$)=>p[x]-p[$]||(w($)?1:0)-(w(x)?1:0)||s.indexOf(x)-s.indexOf($)),T=new Set(L),A={};for(let x of s){if(!a(x)||T.has(x))continue;let $=r.filter((B)=>B.kind==="control"&&(B.from===x&&T.has(B.to)||B.to===x&&T.has(B.from)));if(!$.length)continue;let R=$.map((B)=>B.from===x?B.to:B.from).sort((B,I)=>p[B]-p[I])[0];A[x]=R}let C=s.filter((x)=>this.items[x].type==="store"&&this.items[x].medium==="memory"),z=s.filter((x)=>a(x)&&!T.has(x)&&!A[x]),y=s.filter((x)=>!a(x)&&!C.includes(x));return{b:e,ids:s,mine:n,node:c,touching:r,path:L,depth:p,guards:A,heap:C,rest:z,others:y,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,a=lt(s.label,n,this.T.member),o=this.shapeOf(t),i=o&&o.role?lt(o.role,n,this.T.mrole):[],c=s.status!=="live",r=o&&o.shape==="guard"?20:0;return{name:a,role:i,h:Math.max(78,14+a.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(c?20:0)+14+r)}}memberPath(t,e){let{x:s,y:n,w:a,h:o}=e;if(t==="gate")return`M ${s} ${n} L ${s+a} ${n+o*0.12} L ${s+a} ${n+o*0.88} L ${s} ${n+o} Z`;if(t==="relay")return`M ${s} ${n} H ${s+a-16} L ${s+a} ${n+o/2} L ${s+a-16} ${n+o} H ${s} L ${s+8} ${n+o/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+a} V ${n+o-24} Q ${s+a} ${n+o-8} ${s+a/2} ${n+o} Q ${s} ${n+o-8} ${s} ${n+o-24} Z`;let i=t==="watcher"?Math.min(o/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+a} V ${n+o} H ${s} Z`;return`M ${s+i} ${n} H ${s+a-i} Q ${s+a} ${n} ${s+a} ${n+i} V ${n+o-i} Q ${s+a} ${n+o} ${s+a-i} ${n+o} H ${s+i} Q ${s} ${n+o} ${s} ${n+o-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>ct(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[a,o]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,c=lt(e.name,n-i-12,this.T.link);return{w:n,h:a+c.length*this.T.link.lh+o,name:c,sil:s,top:a,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,a=this.G.box[e],o=he.has(n.kind),i=this.walkFlows(),c={},r={},u=60,h=30,l=lt(n.name,520,this.T.title),g=lt(n.role,560,this.T.role),f=l.length*this.T.title.lh+g.length*this.T.role.lh+50,d=new Map;for(let M of s.touching){let P=s.node(M.from),W=s.node(M.to);if(!P||!W||P===W)continue;let V=[P,W].sort().join("|");if(!d.has(V))d.set(V,{a:P,z:W,flows:[],back:!1,nums:[]});let F=d.get(V);if(F.flows.push(M),P!==F.a)F.back=!0}for(let[M,P]of i){let W=this.flows[M];if(!W)continue;let V=s.node(W.from),F=s.node(W.to);if(V&&F&&V!==F){let tt=d.get([V,F].sort().join("|"));if(tt)tt.nums.push([P,W]);continue}if(V&&V===F&&V.startsWith("ghost:")){let tt=[...d.values()].filter((et)=>(et.a===V||et.z===V)&&et.nums.length).sort((et,nt)=>nt.flows.filter((dt)=>dt.critical).length-et.flows.filter((dt)=>dt.critical).length)[0];if(tt)tt.nums.push([P,W])}}let b=[...d.values()];for(let M of b){M.nums.sort((V,F)=>V[0]-F[0]),M.strength=Math.max(...M.flows.map((V)=>V.kind==="control"?0:V.mode==="async"?1:2));let P=M.flows.find((V)=>s.node(V.from)===M.a&&i.has(V.id))||M.flows.find((V)=>s.node(V.from)===M.a)||M.flows[0],W=M.flows.map((V)=>V.label).find(Boolean);if(M.size=M.nums.length?this.rowsOf(M.nums.map(([V,F])=>({n:V-1,text:F.label||this.walkSteps()[V-1].say,tone:"marker"})),this.T.link,104):W?this.rowsOf([{text:P.label||W}],this.T.link,104):null,P&&s.node(P.from)!==M.a)[M.a,M.z]=[M.z,M.a]}let p=new Set(s.path),m=(M)=>M.nums.length>0||[M.a,M.z].some((P)=>s.heap.includes(P)||P.startsWith("sib:"))||p.has(M.a)&&p.has(M.z)||s.guards[M.a]===M.z||s.guards[M.z]===M.a||(p.has(M.a)||p.has(M.z))&&s.mine.has(M.a)&&s.mine.has(M.z);for(let M of b)M.tier=m(M)?0:2;let w=(M)=>M.strength*10+M.flows.filter((P)=>P.critical).length;for(let M of new Set(b.flatMap((P)=>[P.a,P.z]))){if(p.has(M)||b.some((W)=>W.tier<2&&(W.a===M||W.z===M)))continue;let P=b.filter((W)=>W.a===M||W.z===M).sort((W,V)=>w(V)-w(W))[0];if(P)P.tier=1}let L=(M,P)=>Math.max(0,...b.filter((W)=>W.size&&W.tier<2&&(W.a===M&&W.z===P||W.a===P&&W.z===M)).map((W)=>W.size.w));if(o){let M=s.ids.filter((et)=>this.items[et].type==="store"),P=s.ids.filter((et)=>this.items[et].type!=="store"),W=f;for(let et of M){let nt=this.contentsCard(this.items[et]);c[et]={x:0,y:W,w:nt.w,h:nt.h},r[et]={kind:"card",card:nt},W+=nt.h+u}let V=Math.max(...M.map((et)=>c[et].w)),F=Math.max(90,...P.map((et)=>Math.max(...M.map((nt)=>L(et,nt)+30)))),tt=f;for(let et of P){let nt=this.memberW(et,200),dt=this.memberSize(et,nt);c[et]={x:V+F,y:tt,w:nt,h:dt.h},r[et]={kind:"member",size:dt},tt+=dt.h+u}}else{let M=[];for(let S of s.path)(M[s.depth[S]]=M[s.depth[S]]||[]).push(S);let P={},W={};M.forEach((S,N)=>S.forEach((_,Y)=>{P[_]=N,W[_]=Y}));let V={};for(let[S,N]of Object.entries(s.guards))(V[N]=V[N]||[]).push(S);for(let[S,N]of Object.entries(V)){let _=P[S],Y=Math.min(...M[_].map((Z)=>W[Z])),U=Math.max(...M[_].map((Z)=>W[Z])),K=Y;N.forEach((Z,J)=>{if(P[Z]=_,J%2===0)K-=1,W[Z]=K;else U+=1,W[Z]=U;M[_].push(Z)})}let F=Object.keys(P),tt=M.length,et=M.map((S)=>Math.max(...S.map((N)=>this.memberW(N,196)))),nt={};for(let S of F)nt[S]=this.memberSize(S,et[P[S]]);let dt=[...new Set(F.map((S)=>W[S]))].sort((S,N)=>S-N),pt=Object.fromEntries(dt.map((S)=>[S,Math.max(...F.filter((N)=>W[N]===S).map((N)=>nt[N].h))])),yt=[];for(let S=0;S<tt-1;S++){let N=64;for(let _ of M[S])for(let Y of M[S+1])if(W[_]===W[Y])N=Math.max(N,L(_,Y)+24);yt[S]=Math.min(N,150)}let Mt=[],Xt=0;for(let S=0;S<tt;S++)Mt[S]=Xt,Xt+=et[S]+(S<tt-1?yt[S]:0);let Ye=Xt,xe={};dt.slice(0,-1).forEach((S,N)=>{let _=dt[N+1],Y=52;for(let U of F)for(let K of F)if(W[U]===S&&W[K]===_&&P[U]===P[K])Y=Math.max(Y,L(U,K)?b.find((Z)=>Z.a===U&&Z.z===K||Z.a===K&&Z.z===U).size.h+22:0);xe[S]=Math.min(Y,110)});let le={},de=f;dt.forEach((S)=>{le[S]=de,de+=pt[S]+(xe[S]||0)});for(let S of F){let N=et[P[S]];c[S]={x:Mt[P[S]],y:le[S in W?W[S]:0]+(pt[W[S]]-nt[S].h)/2,w:N,h:nt[S].h},r[S]={kind:"member",size:nt[S]}}let ne=de,v=s.heap;if(v.length){let S=F.filter((ot)=>b.some((ht)=>ht.a===ot&&v.includes(ht.z)||ht.z===ot&&v.includes(ht.a))).map((ot)=>P[ot]),N=S.length?Math.min(...S):0,_=S.length?Math.max(...S):tt-1;if(_===N&&tt>1)if(_<tt-1)_+=1;else N-=1;let Y=tt?Mt[N]:0,U=Math.max(tt?Mt[_]+et[_]-Y:0,420),K=U-120-this.pillW("in memory"),Z=v.map((ot)=>{let ht=this.shapeOf(ot);return{m:ot,name:lt(this.labelOf(ot),K,this.T.member),role:lt(ht&&ht.role?ht.role:this.items[ot].what||"",K,this.T.mrole)}}),J=ne+u-12;for(let ot of Z){let ht=Math.max(70,16+ot.name.length*this.T.member.lh+ot.role.length*this.T.mrole.lh+16);c[ot.m]={x:Y,y:J,w:U,h:ht},r[ot.m]={kind:"heap",lines:ot},J+=ht+18}ne=J-18}let O=[...[...s.rest,...s.others].map((S)=>({id:S,w:this.memberW(S,196),h:this.memberSize(S,this.memberW(S,196)).h})),...s.sibs.map((S)=>({id:`sib:${S}`,w:226,h:this.sibSize(S).h}))];if(O.length){let S={...c},N=(K)=>{let Z=b.filter((J)=>J.a===K||J.z===K).map((J)=>J.a===K?J.z:J.a).filter((J)=>S[J]).map((J)=>S[J].x+S[J].w/2);return Z.length?Z.reduce((J,ot)=>J+ot,0)/Z.length:null};O.forEach((K,Z)=>{let J=N(K.id);K.want=J==null?K.id.startsWith("sib:")?1/0:Z*1000:J}),O.sort((K,Z)=>(K.id.startsWith("sib:")?1:0)-(Z.id.startsWith("sib:")?1:0)||K.want-Z.want);let _=ne+u+10,Y=Math.max(...O.map((K)=>K.h)),U=0;for(let K of O){let Z=Number.isFinite(K.want)?K.want-K.w/2:U,J=Math.max(U,Math.min(Z,U+40));c[K.id]={x:J,y:_+(Y-K.h)/2,w:K.w,h:K.h},r[K.id]=K.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(K.id.slice(4))}:{kind:"member",size:this.memberSize(K.id,K.w)},U=J+K.w+52}ne=_+Y}}let T=Object.values(c),A=Math.max(...T.map((M)=>M.x+M.w),ct(l[0],this.T.title)+40),C=Math.max(...T.map((M)=>M.y+M.h)),z={x:-h,y:0,w:A+h*2,h:C+h},y=[...new Set(b.flatMap((M)=>[M.a,M.z]).filter((M)=>M.startsWith("ghost:")))].map((M)=>M.slice(6)),x=(M)=>{if(this.K[M].kind==="actor")return!0;let W=s.touching.filter((F)=>(this.blockOf[F.from]===M||this.blockOf[F.to]===M)&&F.kind!=="control"),V=W.filter((F)=>i.has(F.id)).sort((F,tt)=>i.get(F.id)-i.get(tt.id))[0]||W.find((F)=>F.kind==="sync");if(V)return this.blockOf[V.from]===M&&s.path.includes(V.to);return this.G.col[M]<this.G.col[e]},$=(M)=>{let P=b.filter((F)=>F.a===`ghost:${M}`||F.z===`ghost:${M}`).map((F)=>F.a===`ghost:${M}`?F.z:F.a).filter((F)=>c[F]),W=P.filter((F)=>s.path.includes(F)).sort((F,tt)=>s.depth[F]-s.depth[tt]),V=(x(M)&&W.length?W.slice(0,1):P).map((F)=>c[F].y+c[F].h/2);return V.length?V.reduce((F,tt)=>F+tt,0)/V.length:C/2},R=(M)=>St(Math.max(0,...b.filter((P)=>P.size&&P.tier<2&&M.some((W)=>P.a===`ghost:${W}`||P.z===`ghost:${W}`)).map((P)=>P.size.w))+24,64,160),B=y.filter(x),I=y.filter((M)=>!x(M)),j=(M,P)=>{let W=M.map((F)=>({o:F,s:this.ghostSize(F),c:$(F)})).sort((F,tt)=>F.c-tt.c),V=-1/0;for(let F of W){let tt=Math.max(V+26,F.c-F.s.h/2);c[`ghost:${F.o}`]={x:P(F.s.w),y:tt,w:F.s.w,h:F.s.h},r[`ghost:${F.o}`]={kind:"ghost",size:F.s,o:F.o},V=tt+F.s.h}},D=R(B),q=R(I);j(B,(M)=>z.x-D-M),j(I,()=>z.x+z.w+q);let Q=Object.values(c),H=Math.min(z.x,...Q.map((M)=>M.x))-30,X=Math.min(0,...Q.map((M)=>M.y))-26,kt=Math.max(z.x+z.w,...Q.map((M)=>M.x+M.w))+30,Lt=Math.max(z.y+z.h,...Q.map((M)=>M.y+M.h))+30,mt=kt-H,rt=Lt-X,at=Math.min(a.w/mt,a.h/rt)*1.25,Bt=[a.x+a.w/2,a.y+a.h/2],jt=Bt[0]-mt*at/2-H*at,Ht=Bt[1]-rt*at/2-X*at,xt=this.el("g",{class:"inside-art",transform:`translate(${jt} ${Ht}) scale(${at})`},t);this.inK=at,this.inBox={x:jt+H*at,y:Ht+X*at,w:mt*at,h:rt*at};let Et=s.path[0]&&c[s.path[0]],At=B.length?c[`ghost:${B[0]}`]:Et;this.inAnchor={x:jt+(At?Math.min(At.x,z.x)-30:H)*at,y:Ht+(Et?Et.y+Et.h/2:rt/2)*at},this.seed=bt(`inside-${e}`);let Pt=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(z.x,z.y,z.w,z.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),xt);let Wt=this.el("g",{class:"in-title"},xt);this.text(Wt,z.x+22,40,l,this.T.title,""),this.text(Wt,z.x+22,40+(l.length-1)*this.T.title.lh+28,g,this.T.role,"t-ink2");let Dt=[{x:z.x+14,y:8,w:Math.max(ct(l[0],this.T.title),...g.map((M)=>ct(M,this.T.role)))+20,h:f-30}];if(Pt){let M=Pt.toUpperCase(),P=ct(M,this.T.lane)+16,W=this.text(xt,z.x+z.w-P-8,24,[M],this.T.lane,"t-caps t-ink3");W.setAttribute("letter-spacing","1.2"),W.classList.add("in-tag"),Dt.push({x:z.x+z.w-P-14,y:8,w:P+12,h:24})}let It={};for(let[M,P]of Object.entries(c))if(Dt.push(it(P,5)),r[M].kind==="member"||r[M].kind==="card"||r[M].kind==="heap")It[M]=this.marksOf(M,P),Dt.push(...It[M].map((W)=>it(W,2)));let zt=[],_t=[],Rt=[...new Set(Object.values(c).flatMap((M)=>[M.x,M.x+M.w]))].sort((M,P)=>M-P);for(let M=0;M<Rt.length-1;M++)if(Rt[M+1]-Rt[M]>30&&!Object.values(c).some((P)=>P.x<Rt[M]+1&&P.x+P.w>Rt[M+1]-1))zt.push((Rt[M]+Rt[M+1])/2);zt.push(H+14,kt-14);let $t=[...new Set(Object.values(c).flatMap((M)=>[M.y,M.y+M.h]))].sort((M,P)=>M-P);for(let M=0;M<$t.length-1;M++)if($t[M+1]-$t[M]>26&&!Object.values(c).some((P)=>P.y<$t[M]+1&&P.y+P.h>$t[M+1]-1))_t.push(($t[M]+$t[M+1])/2);_t.push(Lt-14,f-11,X+14);let Gt=as(c,zt,_t,Dt.slice(0,Pt?2:1)),ee=[],se=[...b].sort((M,P)=>M.tier-P.tier||P.nums.length-M.nums.length||P.strength-M.strength||(M.a.startsWith("ghost:")?1:0)-(P.a.startsWith("ghost:")?1:0)),Ft=new Map;for(let M of se){let P=Gt(M.a,M.z,ee);Ft.set(M,P),ee.push(P.pts)}is([...Ft.values()]);let Ce=this.el("g",{},xt),Qt=this.el("g",{},xt),Ot=this.el("g",{},xt),Zt=this.el("g",{},xt);for(let[M,P]of Object.entries(c)){let W=r[M];if(W.kind==="member")this.drawMember(Ot,M,P,W.size,It[M]);else if(W.kind==="card")this.drawCard(Ot,{id:M,...P,...W.card},It[M]);else if(W.kind==="heap")this.drawHeap(Ot,M,P,W.lines,It[M]);else if(W.kind==="sib")this.drawSib(Ot,M.slice(4),P,W.size);else if(W.kind==="ghost")this.drawGhost(Ce,W.o,P,W.size)}let Yt=ze(Dt),Nt=[...Ft.values()].map((M)=>M.pts);for(let M of se){let P=Ft.get(M),W=M.nums.length>0,V=M.a.startsWith("ghost:")||M.z.startsWith("ghost:"),F=M.tier===2,tt=this.el("g",{class:`edge${W?" lit":""}${F?" faint":""}`,"data-a":M.a,"data-b":M.z},Qt);this.el("path",{d:this.arrowPath(P.pts),class:"hit"},tt);let et=W?"k-marker":F||M.strength===0?"k-ink3":M.strength===1||V?"k-ink2":"k-ink";if(this.seed=bt(`edge-${M.a}-${M.z}`),this.drawArrow(tt,P.pts,W?2.6:M.strength===0?1.5:1.9,W?null:M.strength===0?[2,6]:M.strength===1?[9,7]:null,M.strength===2||W?"fill":"open",et,et.replace("k-","fh-")),M.back)this.drawArrow(tt,[...P.pts].reverse().slice(0,2),1.4,null,"open",et,et.replace("k-","fh-"));if(!M.size)continue;let nt=Yt(M.size,P.pts,Nt.filter((pt)=>pt!==P.pts));if(!nt)continue;let dt=this.el("g",{class:`elab${W?" lit":""}${F?" faint":""}`,"data-a":M.a,"data-b":M.z},Zt);if(nt.leader)this.R("k-ink3",this.rc.line(nt.leader[0][0],nt.leader[0][1],nt.leader[1][0],nt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),dt);this.drawRows(dt,nt.r,M.size,W?"spine":"plain"),this.el("title",{},dt).textContent=M.flows.map((pt)=>pt.label).filter(Boolean).join("; ")}for(let M of this.B.callouts||[]){let P=lt(M.text,170,this.T.note),W=Math.max(...P.map((pt)=>ct(pt,this.T.note)))+24,V=P.length*this.T.note.lh+18,F=null;if(M.link){let pt=se.find((Mt)=>Mt.a===M.link[0]&&Mt.z===M.link[1]||Mt.a===M.link[1]&&Mt.z===M.link[0]),yt=pt&&Yt({w:W,h:V},Ft.get(pt).pts,Nt);if(yt&&yt.leader)this.R("k-ink3",this.rc.line(yt.leader[0][0],yt.leader[0][1],yt.leader[1][0],yt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),Zt);F=yt&&yt.r}else{let pt=c[M.source]||(M.block===e?c[s.path[0]]:null);if(!pt)continue;F=Yt.around({w:W,h:V},pt,Nt,z)}if(!F)continue;this.drawSticky(Zt,F,P,M.text);let tt=jt+(F.x-30)*at,et=Ht+(F.y-30)*at,nt=Math.max(this.inBox.x+this.inBox.w,jt+(F.x+F.w+30)*at),dt=Math.max(this.inBox.y+this.inBox.h,Ht+(F.y+F.h+30)*at);this.inBox={x:Math.min(this.inBox.x,tt),y:Math.min(this.inBox.y,et),w:0,h:0},this.inBox.w=nt-this.inBox.x,this.inBox.h=dt-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,tt)}}sibSize(t){let e=this.K[t],s=lt(e.name,200,this.T.member),n=lt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=bt(`note-${n}`);let a=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:bt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),a),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),a),this.text(a,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),a}contentsCard(t){let e=t.holds.map((o)=>{let i=lt(o.text,340,this.T.hold),c=o.note?lt(o.note,340,this.T.small):[];return{h:o,what:i,sub:c,height:i.length*this.T.hold.lh+c.length*this.T.small.lh+14}}),s=lt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((o,i)=>o+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let a=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),a),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let o=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,o+9,i.h.sealed);this.text(n,e.x+40,o+13,i.what,this.T.hold,"");let c=o+13+(i.what.length-1)*this.T.hold.lh;for(let r of i.sub)c+=this.T.small.lh,this.text(n,e.x+40,c,[r],this.T.small,"t-ink3");o+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((a)=>{if(a.dataset.a===e||a.dataset.b===e)a.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,a){let o=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${o.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let c=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c);let r=o.status!=="live",u=o.type==="actor",h=o.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=bt(`member-${e}`),h==="pool")for(let d of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+d,s.y-d,s.w,s.h,this.O({strokeWidth:1.2})),i);let l=this.memberPath(h,s),g=this.O({strokeWidth:2,...r||u?{strokeLineDash:[7,6]}:{}});if(h==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:l},i),this.R(u?"k-ink2":"k-ink",this.rc.path(l,g),i),h==="queue")for(let d of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*d,s.y,s.x+s.w*d,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(h==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(h==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(o.type==="store")this.storeGlyph(o.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(h,i,s.x+32,s.y+38,40,"k-ink2");let f=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,f,n.name,this.T.member,""),f+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,f,n.role,this.T.mrole,"t-ink2");if(r)this.pill(i,s.x+62,s.y+s.h-26,o.status,"warn");this.drawMarks(i,e,a||[]),this.hoverEdges(i,e),i.addEventListener("click",(d)=>{if(this.dragMoved)return;d.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(d)=>{if(d.key==="Enter")d.preventDefault(),d.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,a){let o=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${o.label}, inside the process`},t);this.seed=bt(`heap-${e}`);let c=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,a||[]),this.hoverEdges(i,e),i.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(r)=>{if(r.key==="Enter")r.preventDefault(),r.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let a=this.K[e],o=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${a.name}, in the same process`},t);this.seed=bt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},o),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),o),this.text(o,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(o,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),a.members.filter((c)=>this.items[c]&&this.items[c].type==="component").slice(0,5).forEach((c,r)=>this.glyph((this.shapeOf(c)||{}).shape||"module",o,s.x+26+r*40,s.y+s.h-22,26,"k-ink3")),o.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.goTo(e)}),o.addEventListener("keydown",(c)=>{if(c.key==="Enter"||c.key===" ")c.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let a=this.K[e],o=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${a.name}`},t);this.seed=bt(`ghost-${e}`);let i=this.doodle(),c={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},o),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),o),i.person(o,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),o),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),o);else if(n.sil==="chip")this.outline("chip",o,{x:s.x,y:s.y,w:s.w,h:s.h-9},c);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,o,s,c);else if(this.outline("key",o,s,{...c,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(o,s.x+14,s.y+s.h/2,0.3);this.text(o,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),o.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.goTo(e)}),o.addEventListener("keydown",(r)=>{if(r.key==="Enter"||r.key===" ")r.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,a=0,o=!this.o.dialog&&$n();if(this.root.classList.toggle("printing",o),this.root.classList.toggle("inline-fit",this.fitInline()&&!o),!this.o.dialog&&!o&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),c=this.sizeOf(e,!1,!1,0);s=Math.min(t/c.w,i/c.h)<0.84;let r=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let u=this.sizeOf("wide",!0,!1,0);if(Math.min(t/u.w,i/u.h)<r)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1,0).w<r}if(!s&&!o&&this.fitInline()&&e==="wide"){let i=this.sizeOf("wide",!1,!1,0);if(t/i.w<0.84){for(let c=Math.max(1,i.cols)-1;c>=1;c--)if(a=c,t/this.sizeOf("wide",!1,!1,c).w>=0.84)break;if(t/this.sizeOf("wide",!1,!1,a).w<0.84)e="tall",a=0}}if(!s&&e==="tall")n=t/this.sizeOf("tall",!1,!1,0).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n,a)!==this.key)this.lay(e,s,n,a);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(o);if(cancelAnimationFrame(this.anim),this.setVB(o?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s,n=0){let a=this.fitInline()?this.frameW(s):0;return`${this.rev}|${t}|${ls}|${e}|${s}|${n}|${a}`}lay(t,e,s,n=0){this.key=this.layoutKey(t,e,s,n),this.st.layout=t,this.st.stack=s,this.st.cols=n,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s,n=0){let a=this.layoutKey(t,e,s,n);if(!this.full[a]){if(a!==this.key)this.lay(t,e,s,n);let o=this.margin(e,s);this.full[a]={w:this.G.ext.w+o*2,h:this.G.ext.h+o*2,cols:this.G.colX.length}}return this.full[a]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let r=this.st.shape&&this.inBox?null:this.extentBox(),u=r?r.w+e*2:this.inBox.w*1.06,h=r?r.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(u)} / ${Math.round(h)}`,this.canvas.style.height="auto";return}let s=this.G.ext,n=s.w+e*2,a=s.h+e*2;this.canvas.style.aspectRatio="";let o=this.canvas.getBoundingClientRect().width,i=this.o.compact?o/n:Math.max(o/n,0.84),c=this.fitInline()&&(this.st.cols>0||this.st.layout==="tall")?1:1.25;this.canvas.style.height=`${Math.ceil(this.o.fill?this.maxH():this.fitInline()?Math.min(a*i,a*c):Math.min(this.maxH(),a*i,a*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,a=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-a/2,w:n,h:a}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,a=n?this.union([this.G.ext,n]):this.G.ext,o={x:a.x-s,y:a.y-s,w:a.w+s*2,h:a.h+s*2},i=Math.min(1.25,t.width/o.w,t.height/o.h);if(i>=0.84)return this.center(o,i);let c=this.st.layout==="tall",r=this.G.thesis,u=it(this.union([...Object.values(this.G.box),...this.G.frames.map((p)=>p.rect),...r.lines.length?[{x:r.x,y:r.y,w:Math.max(...r.lines.map((p)=>ct(p,this.ty.thesis))),h:r.lines.length*this.ty.thesis.lh}]:[]]),s),h=t.width/o.w>=0.84?o:u,l=c?Math.min(t.width/h.w,Math.max(0.84,t.height/o.h),1.25):0.84,g=t.width/l,f=t.height/l;if(n&&(n.w+s*2>g||n.h+s*2>f))return this.fitAspect(it(n,s));let d=(p,m,w)=>w<m?(m+w)/2:St(p,m,w),b=o.w<=g?o.x+o.w/2-g/2:d(o.x+o.w/2-g/2,u.x+u.w-g,u.x);return{x:c&&!n?b:d(n?n.x+n.w/2-g/2:o.x,o.x,o.x+o.w-g),y:d(n?n.y+n.h/2-f/2:o.y,o.y,o.y+o.h-f),w:g,h:f}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let a=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(a,1.25));let o=18/this.ty.name.size;if(a>=o)return this.center(n,Math.min(a,1.25));let i=Math.min(1,Math.max(o,t.width/n.w,t.height/n.h)),c=t.width/i,r=t.height/i;return{x:n.w>c?n.x:n.x-(c-n.w)/2,y:n.h>r?n.y:n.y-(r-n.h)/2,w:c,h:r}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:a,w:o,h:i}=t;if(o/i>s){let c=o/s;a-=(c-i)/2,i=c}else{let c=i*s;n-=(c-o)/2,o=c}return{x:n,y:a,w:o,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,a=t.w*n,o=t.h*n,i=this.inBox,c=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-c<o*0.75?c:St(this.inAnchor.y-o*0.42,c,i.y+i.h*1.03-o),w:a,h:o}}setVB(t){if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let e=this.canvas.getBoundingClientRect().width;if(e)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/e)})`);let s=this.st.shape&&this.inBox?this.inBox:this.G.ext,n={fl:s.x<t.x-4,ft:s.y<t.y-4,fr:s.x+s.w>t.x+t.w+4,fb:s.y+s.h>t.y+t.h+4};for(let[a,o]of Object.entries(n))this.svg.style.setProperty(`--${a}`,o?a==="fl"||a==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(n).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),a=e||520,o=(c)=>c<0.5?4*c*c*c:1-Math.pow(-2*c+2,3)/2,i=(c)=>{let r=Math.min(1,(c-n)/a),u=o(r);if(this.setVB({x:s.x+(t.x-s.x)*u,y:s.y+(t.y-s.y)*u,w:s.w+(t.w-s.w)*u,h:s.h+(t.h-s.h)*u}),r<1)this.anim=requestAnimationFrame(i)};this.anim=requestAnimationFrame(i)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,c)=>{let r=this.canvas.getBoundingClientRect(),u=this.st.vb;return[u.x+(i-r.left)/r.width*u.w,u.y+(c-r.top)/r.height*u.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e)}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let c=this.canvas.getBoundingClientRect(),r=s.vb.w/c.width;if(e.size===1){let[u,h]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],l=i.clientX-u,g=i.clientY-h;if(Math.hypot(l,g)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)cancelAnimationFrame(this.anim),this.setVB({...s.vb,x:s.vb.x-l*r,y:s.vb.y-g*r})}else if(e.size===2&&s.pts.size===2){let[u,h]=[...e.values()],[l,g]=[...s.pts.values()],f=Math.hypot(l[0]-g[0],l[1]-g[1])/Math.max(Math.hypot(u[0]-h[0],u[1]-h[1]),1),d=(l[0]+g[0])/2,b=(l[1]+g[1])/2,p=s.vb.x+(d-c.left)*r,m=s.vb.y+(b-c.top)*r;this.dragMoved=!0,this.setVB({x:p-(p-s.vb.x)*f,y:m-(m-s.vb.y)*f,w:s.vb.w*f,h:s.vb.h*f})}});let a=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e)}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",a),t.addEventListener("pointercancel",a),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;i.preventDefault(),cancelAnimationFrame(this.anim);let c=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[r,u]=n(i.clientX,i.clientY),h=this.st.vb;this.setVB({x:r-(r-h.x)*c,y:u-(u-h.y)*c,w:h.w*c,h:h.h*c}),this.zoomed(r,u)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let o=(i)=>{let c=this.st.vb,r=c.x+c.w/2,u=c.y+c.h/2;this.animateTo({x:r-c.w*i/2,y:u-c.h*i/2,w:c.w*i,h:c.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let c=i.target.closest("button")&&i.target.closest("button").dataset.z;if(c==="open"){this.o.onOpen(this.view());return}if(c==="close"){this.o.onClose();return}if(!c||!this.st.vb)return;if(c==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else o(c==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([a,o])=>this.openable(a)&&t>=o.x&&t<=o.x+o.w&&e>=o.y&&e<=o.y+o.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G)this.animateTo(this.home());if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let a=!n&&t.block&&this.K[t.block]?t.block:null;if(a!==this.st.sel)this.st.sel=a,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape)this.animateTo(this.home());if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((a)=>({id:a.id,label:a.label,tone:this.pathTone(a),title:a.title})),n=(a,o)=>`<button type="button" class="smap-chip${a.tone?` ${a.tone}`:""}" data-s="${ut(a.id||"")}"${o==null?"":` aria-pressed="${o}"`}${a.title?` title="${ut(a.title)}"`:""}>${ut(a.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((a)=>n(a,String((a.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((a)=>n(a)).join("")}`,t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(a.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((a)=>a.addEventListener("click",()=>this.o.onOpen({story:a.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=ut(e?e.here():"Whole system"),a=s.map((o,i)=>`<button type="button" data-up="${i}">${ut(o)}</button>`);if(!this.st.shape)a.push(`<b>${n}</b>`);else{let o=ut(this.K[this.st.shape].name);if(a.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${o}</button>`:`<b>${o}</b>`),this.st.part)a.push(`<b>${ut(this.labelOf(this.st.part))}</b>`)}t.innerHTML=a.join(" › "),t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(o.dataset.up)e.up(Number(o.dataset.up));else if(o.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(u)=>`<ol>${u.map((h,l)=>`<li class="${h.risk?"risk":h.stop?"stop":""}"><span class="n">${l+1}</span>${ut(h.say)}${h.waitsFor?` (waits for step ${h.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let u=this.st.part?this.shapeOf(s):null,h=this.st.part?this.labelOf(s):this.K[s].name,l=this.st.part?u?u.role:"":this.K[s].role,g=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${ut(h)}</b>${l?` · ${ut(l)}`:""}${g?`. ${ut(g)}`:""}`;let f=this.o.nav&&this.o.nav.deeper(s);if(f)n+=` <button type="button" class="smap-deeper" data-down="${ut(s)}">${ut(f)} ›</button>`}else if(t)n=`<b>${ut(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((h)=>h.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let a=this.B.spine.steps,o=!s&&t?t.id:null,i=(u)=>u.label&&u.title&&u.label!==u.title?`${u.label}: ${u.title}`:u.title||u.label,c=this.B.paths.filter((u)=>u.steps.length&&u.id!==o).map((u)=>`<div class="smap-storyline" data-story="${ut(u.id)}">${u.tone?`<span class="smap-story-dot ${ut(u.tone)}"></span>`:""}<b>${ut(i(u))}</b> ${e(u.steps)}</div>`).join("");this.readout.innerHTML=`${n}${a.length?`<div class="smap-pathline"><b>${ut(this.B.spine.title)}</b> ${e(a)}</div>`:""}${c}`;let r=this.readout.querySelector(".smap-deeper");if(r)r.addEventListener("click",()=>this.o.nav.down(r.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await oe(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,a=t?".inside-art":".overview",o=(b)=>[...e.querySelectorAll(b.split(",").map((p)=>`${a} ${p.trim()}`).join(", "))],i=(b,p)=>{let m=b.getBoundingClientRect();return{x:m.x+p,y:m.y+p,w:m.width-2*p,h:m.height-2*p}},c=(b,p)=>b.w>0&&b.h>0&&p.w>0&&p.h>0&&b.x<p.x+p.w&&p.x<b.x+b.w&&b.y<p.y+p.h&&p.y<b.y+b.h,r=(b)=>Number(b.getAttribute("font-size"))*b.getScreenCTM().a,u=(b)=>Math.min(99,...o(b).filter((p)=>p.textContent.trim()).map(r)),h=t?[...o(".part > rect.paper, .part > rect.paper2").map((b)=>[`part "${this.labelOf(b.parentNode.dataset.part)}"`,i(b,1)]),...o(".ghostcard > rect.paper, .sibcard > rect.paper").map((b)=>[b.parentNode.getAttribute("aria-label"),i(b,1)]),...o(".in-title text, .in-tag").map((b)=>["the title",i(b,1)])]:[...o(".block").map((b)=>{let p=b.querySelector("rect.hit").getBoundingClientRect(),m=12*n;return[`block "${this.nameOf(b.dataset.block)}"`,{x:p.x+m,y:p.y+m,w:p.width-2*m,h:p.height-2*m}]}),...o(".thesis text, .lanes text").map((b)=>[`the title "${b.textContent.slice(0,24)}"`,i(b,1)])];for(let b of o(".bd, .bub"))h.push([b.classList.contains("bd")?"a badge":"a question badge",i(b,1)]);let l=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",g=[];for(let b of o(".note"))g.push({el:b,r:i(b,4),say:b.textContent.slice(0,32)});for(let b of o(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!b.textContent.trim())continue;g.push({el:b.closest(l.split(",").map((p)=>`${a} ${p.trim()}`).join(", ")),r:i(b,1),say:b.textContent.slice(0,32)})}let f=[];g.forEach((b,p)=>{for(let[m,w]of h)if(c(b.r,w))f.push(`label "${b.say}" overlaps ${m}`);for(let m=p+1;m<g.length;m++)if(g[m].el!==b.el&&c(b.r,g[m].r))f.push(`labels "${b.say}" and "${g[m].say}" overlap`)});let d=t?{note:u(".note text"),part:u(".part > text"),edge:u(".elab text:not(.t-paper)")}:{note:u(".note text"),step:u(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:u(".block > text")};return{clash:[...new Set(f)],font:d,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((f,d)=>[f,d])),n=(f)=>{for(let d=f;d&&d!==t;d=d.parentNode){let b=getComputedStyle(d);if(b.display==="none"||b.visibility==="hidden"||Number(b.opacity)<0.35)return!1}return!0},a=(f)=>{if(!f.startsWith("rgb"))return 0;let d=f.slice(f.indexOf("(")+1,f.indexOf(")")).split(",").map(Number);return d.length===4?d[3]:1},o=(f)=>{let d=f.getBoundingClientRect();return{x:d.x,y:d.y,w:d.width,h:d.height}},i=(f,d)=>Math.max(0,Math.min(f.x+f.w,d.x+d.w)-Math.max(f.x,d.x))*Math.max(0,Math.min(f.y+f.h,d.y+d.h)-Math.max(f.y,d.y)),c=o(t),r=(f)=>f.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||f.parentNode,u=e.filter((f)=>f.tagName==="text"&&f.textContent.trim()&&n(f)).map((f)=>({t:f,r:o(f),i:s.get(f),u:r(f)})).filter((f)=>f.r.w>1&&i(f.r,c)>0),h=e.filter((f)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(f.tagName)&&n(f)).map((f)=>{let d=getComputedStyle(f);return{e:f,r:o(f),i:s.get(f),fill:d.fill!=="none"&&!d.fill.startsWith("url(")&&a(d.fill)*Number(d.fillOpacity)>=0.6,stroke:d.stroke!=="none"&&a(d.stroke)*Number(d.strokeOpacity)>=0.3&&parseFloat(d.strokeWidth)>0.4}}).filter((f)=>f.fill||f.stroke),l=[];for(let f of u)for(let d of h){if(d.i<=f.i||f.u.contains(d.e))continue;let b=i(f.r,d.r);if(!b)continue;let p=f.t.textContent.slice(0,32);if(d.fill){if(b>6&&b/(f.r.w*f.r.h)>0.04)l.push(`a shape is drawn over "${p}"`);continue}let m=d.e.getScreenCTM().inverse(),w=0;for(let L=f.r.y+2;L<f.r.y+f.r.h-1;L+=2.5)for(let T=f.r.x+1;T<f.r.x+f.r.w-1;T+=2.5)if(d.e.isPointInStroke(new DOMPoint(T,L).matrixTransform(m)))w++;if(w>=3)l.push(`a line is drawn through "${p}"`)}let g=[...t.querySelectorAll(".note")].filter(n).map((f)=>[f.textContent.slice(0,32),o(f)]);for(let f of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(f)||getComputedStyle(f).fill!=="none")continue;let d=f.getTotalLength(),b=f.getScreenCTM();for(let[p,m]of g){let w=0;for(let L=0;L<=d;L+=4){let T=f.getPointAtLength(L).matrixTransform(b);if(T.x>m.x+2&&T.x<m.x+m.w-2&&T.y>m.y+2&&T.y<m.y+m.h-2)w++}if(w>=3)l.push(`an arrow runs under the sticky note "${p}"`)}}return[...new Set(l)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==kn(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),a=n.getTotalLength(),o=[];for(let i=0;i<=a;i+=3)o.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:o}}),e=[];return t.forEach((s,n)=>{for(let a of t.slice(n+1))if(s.pts.filter((i)=>a.pts.some((c)=>Math.hypot(i.x-c.x,i.y-c.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,a.n)} and ${Math.max(s.n,a.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(a)=>a.getClientRects().length&&!a.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((a)=>a.textContent.trim()&&t(a)).map((a)=>[a,it(this.boxOf(a),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((a)=>[a,it(this.boxOf(a.querySelector("rect.hit")),-10)]),n=[];for(let a of this.svg.querySelectorAll(".overview .lead")){if(!t(a))continue;let o=a.parentNode,i=a.querySelector("path"),c=i.getTotalLength(),r=[];for(let l=0;l<=c;l+=2)r.push(i.getPointAtLength(l));let u=o.textContent.trim().slice(0,32),h=(l)=>r.filter((g)=>g.x>l.x&&g.x<l.x+l.w&&g.y>l.y&&g.y<l.y+l.h).length>=2;for(let[l,g]of s)if(h(g))n.push(`the leader to "${u}" runs through block "${this.nameOf(l.dataset.block)}"`);for(let[l,g]of e)if(!o.contains(l)&&!l.closest(".block")&&h(g))n.push(`the leader to "${u}" runs through "${l.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(o)=>o.left<t.left-2||o.right>t.right+2||!e&&(o.top<t.top-2||o.bottom>t.bottom+2);for(let o of this.svg.querySelectorAll(".overview .block"))if(n(o.getBoundingClientRect()))s.push(`block "${this.nameOf(o.dataset.block)}" is off screen when the map opens`);for(let o of this.svg.querySelectorAll(".overview > g > .frame"))if(n(o.getBoundingClientRect()))s.push(`group "${this.F[o.dataset.frame].label}" is off screen when the map opens`);let a=this.svg.querySelector(".overview .thesis");if(a&&n(a.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,c)=>s.push({view:t,rule:i,text:c}),a=!!this.st.shape,o=this.clashes(a);for(let i of o.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,c=a?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[r,u]of Object.entries(c))if(o.font[r]<u)n("font",`${r} text renders at ${o.font[r].toFixed(1)} px, want at least ${u}`)}if(a)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!a)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,a,o)=>{a(),await oe(2),e.push(...this.check(`${t}${n}`,o))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((a)=>a.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await oe(2),e}destroy(){this.gone=!0,je.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function ds(t,e,s){if(En(t),s.font!==!1&&s.skin!=="clean")Rn();let n=null,a=null,o=null,i=null,c=null,r=[],u,h=new Promise((m)=>{u=m}),l=(m)=>{if(s.onState)s.onState(m)},g=()=>{if(o&&o.open)o.close()},f=async(m)=>{if(!o)o=document.createElement("dialog"),o.className="smap-dialog",o.addEventListener("cancel",(w)=>{if(w.preventDefault(),!a.escape())g()}),t.append(o);if(o.setAttribute("aria-label",i.thesis),!o.open)o.showModal();if(!a)a=new He(o,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:m,onState:(w)=>{if(n.mode)n.want=w;l(w)},onOpen:()=>{},onClose:g});else a.refresh(),a.show(m);return await a.ready,a},d=(m,w)=>{let L=JSON.stringify(m);if(L===c){if(w)p.show(w);return}if(c=L,r=Pe(m,{derived:s.derived}),r.length){if(n)n.destroy();if(a)a.destroy();if(o)o.remove();n=null,a=null,o=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${r.length===1?"a problem":`${r.length} problems`} to fix</b><ul>${r.map((T)=>`<li>${ut(T)}</li>`).join("")}</ul></div></div>`,u();return}if(i=Cn(m),!n)t.replaceChildren(),n=new He(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:l,onOpen:(T)=>{f(T)},onClose:g}),n.ready.then(u);else n.setModel(i,w);if(a)a.setModel(i,w)},p={get problems(){return r},ready:h,update:d,show(m){if(o&&o.open)a.show(m);else if(n)n.show(m)},async reset(){if(g(),n)await n.reset()},audit:async(m={})=>{if(await h,r.length)return r.map((T)=>({view:"home",rule:"valid",text:T}));let w=n;w.root.classList.add("still"),await oe(2);let L=w.check("home",{home:!0,fit:!0});if(m.all){if(!w.o.compact)L.push(...await w.walk(""));else{let T=await f({});T.root.classList.add("still"),await T.reset(),L.push(...T.check("dialog home",{home:!0,fit:T.st.layout==="tall"}),...await T.walk("dialog ")),T.root.classList.remove("still"),g()}if(await w.reset(),ue=!0,w.refresh(),await oe(2),w.o.compact)L.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else L.push(...w.check("print",{}));ue=!1,w.refresh(),await oe(2)}return w.root.classList.remove("still"),L},destroy(){if(n)n.destroy();if(a)a.destroy();if(o)o.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=p,d(e),p}var hs=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),ps=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),us=new Set(["memory","disk","bucket","keys","pages"]),fs=new Set(["sync","async","copy","control"]),An=new Set(["live","planned","retired"]),On=new Set(["zone","machine","process"]),Le=new Set(["store","log"]),zn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var Vt=(t)=>t.nodes||[];function De(t){let e={},s={},n={},a=(i,c,r)=>{for(let u of i)e[u.id]=u,s[u.id]=c,n[u.id]=r,a(Vt(u),u.id,r+1)};return a(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let c=[];for(let r=i;r!=null;r=s[r])c.unshift(r);return c}}}function jn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let h of["name","title"])if(typeof t[h]!=="string"||!t[h].trim())e.push(`"${h}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(h,l)=>{if(typeof h!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(h))e.push(`${l}: id "${h}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[h])e.push(`id "${h}" is used by a ${s[h]} and a ${l}; ids are unique across the doc`);else s[h]=l};for(let h of t.groups||[])n(h.id,"group");let a=(h)=>{for(let l of h){n(l.id,"node");let g=`node "${l.id}"`;if(!l.name)e.push(`${g}: "name" is required`);if(!l.role)e.push(`${g}: "role" is required`);if(!hs.has(l.kind))e.push(`${g}: "kind" is "${l.kind}", not one of ${[...hs].join(", ")}`);if(l.shape!=null&&!ps.has(l.shape))e.push(`${g}: "shape" is "${l.shape}", not one of ${[...ps].join(", ")}`);if(l.status!=null&&!An.has(l.status))e.push(`${g}: "status" is "${l.status}", not live, planned or retired`);if(Le.has(l.kind)&&!us.has(l.medium))e.push(`${g}: a ${l.kind} node needs "medium", one of ${[...us].join(", ")}`);if(!Le.has(l.kind)){for(let f of["medium","tag","holds"])if(l[f]!=null)e.push(`${g}: only store and log nodes take "${f}"`)}if(l.shape==="store"&&!Le.has(l.kind))e.push(`${g}: the store shape belongs to store and log nodes`);a(Vt(l))}};a(t.nodes);for(let h of t.stories||[])n(h.id,"story");let{node:o}=De(t),i=Object.fromEntries((t.groups||[]).map((h)=>[h.id,h]));for(let h of t.groups||[]){if(!On.has(h.kind||"zone"))e.push(`group "${h.id}": "kind" is "${h.kind}", not zone, machine or process`);if((h.kind||"zone")==="process"&&(!i[h.in]||i[h.in].kind!=="machine"))e.push(`group "${h.id}": a process group needs "in" naming a machine group`);if((h.kind||"zone")!=="process"&&h.in!=null)e.push(`group "${h.id}": only a process group takes "in"`)}for(let h of Object.values(o))if(h.group!=null&&!i[h.group])e.push(`node "${h.id}": "group" names "${h.group}", which is not a group`);let c=(h,l)=>{if(!o[l])e.push(`${h} names "${l}", which is not a node`)};(t.edges||[]).forEach((h,l)=>{if(c(`edge ${l+1} "from"`,h.from),c(`edge ${l+1} "to"`,h.to),h.from===h.to)e.push(`edge ${l+1} joins "${h.from}" to itself`);if(h.kind!=null&&!fs.has(h.kind))e.push(`edge ${l+1}: "kind" is "${h.kind}", not one of ${[...fs].join(", ")}`)});let r=(h,l)=>l.forEach((g,f)=>{if(c(`${h} step ${f+1} "from"`,g.from),c(`${h} step ${f+1} "to"`,g.to),!g.say)e.push(`${h} step ${f+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');r("path",t.path.steps||[]),(t.path.steps||[]).forEach((h,l)=>{if(h.waitsFor!=null&&!(Number.isInteger(h.waitsFor)&&h.waitsFor>=1&&h.waitsFor<=l))e.push(`path step ${l+1}: "waitsFor" is ${h.waitsFor}, which is not an earlier step`)})}let u=new Set;for(let h of t.stories||[]){if(!h.label)e.push(`story "${h.id}": "label" is required`);else if(u.has(h.label))e.push(`story label "${h.label}" is used twice`);if(u.add(h.label),h.tone!=null&&!["ok","fail","pending"].includes(h.tone))e.push(`story "${h.id}": "tone" is "${h.tone}", not ok, fail or pending`);r(`story "${h.id}"`,h.steps||[]),(h.steps||[]).forEach((l,g)=>{if(l.mark!=null&&!["risk","stop"].includes(l.mark))e.push(`story "${h.id}" step ${g+1}: "mark" is "${l.mark}", not risk or stop`);if(l.waitsFor!=null)e.push(`story "${h.id}" step ${g+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((h,l)=>{if(h.on==null===(h.edge==null))e.push(`note ${l+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(h.on!=null)c(`note ${l+1} "on"`,h.on);if(h.edge!=null&&!(t.edges||[]).some((g)=>g.from===h.edge.from&&g.to===h.edge.to||g.from===h.edge.to&&g.to===h.edge.from))e.push(`note ${l+1}: no edge joins "${h.edge.from}" and "${h.edge.to}"`)}),t.start&&t.start.node!=null)c('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((h)=>h.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function We(t,e){let s=De(t),n=e==null?t.nodes:Vt(s.node[e]),a=e==null?[]:s.chain(e),o={},i={};for(let y of n){o[y.id]=y.id,i[y.id]=y.id;for(let x of Vt(y))o[x.id]=x.id,i[x.id]=y.id}let c={},r=(y)=>{if(Object.hasOwn(o,y))return[o[y],!1];let x=s.chain(y);if(a.every((R,B)=>x[B]===R))return[x.length>a.length+1?o[x[a.length+1]]:null,!1];let $=0;while($<x.length&&x[$]===a[$])$+=1;return[$===x.length?null:x[$],!0]},u=(y,x)=>{let[$,R]=r(y),[B,I]=r(x);if($==null||B==null||R&&I)return null;for(let[j,D]of[[$,R],[B,I]])if(D)c[j]=!0,i[j]=j;if(i[$]===i[B]&&$===i[$]!==(B===i[B]))$=$===i[$]?B:$,B=$;return[$,B]},h=[],l=new Set;for(let y of t.edges||[]){let x=u(y.from,y.to);if(!x||x[0]===x[1])continue;let $=y.kind||"sync",R=`${x[0]}|${x[1]}|${$}`;if(l.has(R))continue;l.add(R),h.push({from:x[0],to:x[1],...y.label?{label:y.label}:{},style:$})}let g=(y,x)=>{let $=[],R=[],B=null;return y.forEach((I)=>{let j=u(I.from,I.to);if(!j){B=null,R.push(null);return}let D=i[j[0]]===i[j[1]]?i[j[0]]:null;if(D&&B&&B.box===D){B.n+=1,Object.assign(B.step,{from:D,to:D,say:`${B.say} (and ${B.n-1} more)`}),R.push($.length);return}let q={from:j[0],to:j[1],say:I.say,...x(I)};$.push(q),R.push($.length),B=D?{box:D,step:q,say:I.say,n:1}:null}),{out:$,at:R}},f=t.path&&g(t.path.steps||[],()=>({}));if(f)f.out.forEach((y,x)=>{let $=t.path.steps.find((B,I)=>f.at[I]===x+1&&B.waitsFor!=null),R=$&&f.at[$.waitsFor-1];if(R&&R<=x&&i[y.from]!==i[y.to])y.waitsFor=R});let d=(t.stories||[]).map((y)=>({st:y,w:g(y.steps||[],(x)=>x.mark?{mark:x.mark}:{})})).filter((y)=>y.w.out.length),b=(y)=>{let x=Vt(y),$={id:y.id,kind:y.kind,name:y.name,role:y.role};if(y.group&&!c[y.id])$.group=y.group;if(Le.has(y.kind)){if($.medium=y.medium,y.tag)$.tag=y.tag;if(y.holds)$.contents=y.holds}for(let R of["about","critical","status","badges","lane"])if(y[R]!=null)$[R]=y[R];if(x.length)$.parts=x.map(p);return $},p=(y)=>{let x=y.shape||zn[y.kind],$={id:y.id,shape:x,name:y.name,role:y.role};if(x==="store"){if($.medium=y.medium,y.tag)$.tag=y.tag}for(let R of["about","status","badges"])if(y[R]!=null)$[R]=y[R];return $},m=(y)=>{let x=s.node[y];return{id:y,kind:"external",name:x.name,role:x.role,...x.about?{about:x.about}:{},...x.status?{status:x.status}:{}}},w=[...n.map(b),...Object.keys(c).map(m)],L=new Set(w.map((y)=>y.group).filter(Boolean));for(let y of t.groups||[])if(L.has(y.id)&&y.kind==="process")L.add(y.in);let T=(t.groups||[]).filter((y)=>L.has(y.id)).map((y)=>({id:y.id,label:y.label,kind:y.kind||"zone",...y.in?{in:y.in}:{}})),A=[];for(let y of t.notes||[]){if(y.on!=null){if(o[y.on]===y.on)A.push({on:y.on,text:y.text});continue}let x=u(y.edge.from,y.edge.to);if(x&&x[0]!==x[1]&&h.some(($)=>$.from===x[0]&&$.to===x[1]||$.from===x[1]&&$.to===x[0]))A.push({link:{from:x[0],to:x[1]},text:y.text})}let C=e==null?null:s.node[e],z={title:C?C.claim||`${C.name}: ${C.role}`:t.title,blocks:w};if(T.length)z.groups=T;if(h.length)z.links=h;if(f&&f.out.length)z.path={title:t.path.title,steps:f.out};if(d.length)z.stories=d.map(({st:y,w:x})=>({id:y.id,label:y.label,...y.title?{title:y.title}:{},...y.tone?{tone:y.tone}:{},steps:x.out}));if(A.length)z.notes=A;if(t.lanes)z.lanes=t.lanes;return z}var Hn=String.raw`
.arch { display: grid; border: 1px solid #e2e5eb; border-radius: 12px; overflow: hidden; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .arch { border-color: #30353d; } }
:root[data-theme="dark"] .arch { border-color: #30353d; }
.arch > .arch-map > .smap { border-radius: 0; }
.arch-key { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; padding: 8px 12px 10px; border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent); font: 12px/1.4 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; color: color-mix(in srgb, currentColor 70%, transparent); }
.arch-key span { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.arch-key svg { flex: none; }
.arch-key b { font-weight: 650; color: inherit; }
.arch-problems { padding: 12px 14px; color: #c9302a; font: 13px/1.5 ui-sans-serif, system-ui, sans-serif; }
.arch-problems ul { margin: 6px 0 0; padding-left: 18px; }
`,Pn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Wn=()=>`<div class="arch-key" aria-label="Key">${Pn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Dn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Fn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Hn,(s?e:document.head).append(n)};function ms(t,e,s={}){Fn(t);let n=e,a=null,o=[],i=null,c=s.state||{},r=c.focus??null,u=document.createElement("div");u.className="arch",t.replaceChildren(u);let h=(d)=>{if(s.onState)s.onState({...r!=null?{focus:r}:{},...d})},l=(d,b)=>{r=d,i.update(We(n,r),b||{}),h(b||{})},g={trail:()=>r==null?[]:[n.name,...a.chain(r).slice(0,-1).map((d)=>a.node[d].name)],here:()=>r==null?n.name:a.node[r].name,up:(d)=>{let b=a.chain(r),p=d===0?null:b[d-1];l(p,{block:b[d]})},deeper:(d)=>{let b=a.node[d];if(!b)return null;let p=r==null?a.depth[d]===1:a.parent[d]===r,m=r==null?a.depth[d]===2:a.parent[a.parent[d]]===r;if(p&&Vt(b).some((w)=>Vt(w).length))return`Zoom into ${b.name}`;if(m&&Vt(b).length)return`Zoom into ${b.name}`;if(!p&&!m)return`Go to ${b.name}`;return null},down:(d)=>{let b=r==null?a.depth[d]===1:a.parent[d]===r,p=r==null?a.depth[d]===2:a.parent[a.parent[d]]===r;if(b)l(d,{});else if(p)l(a.parent[d],{block:d});else l(a.parent[d],{block:d})}},f=()=>{if(o=jn(n),o.length){if(i)i.destroy(),i=null;u.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${o.length===1?"a problem":`${o.length} problems`} to fix</b><ul>${o.map((m)=>`<li>${Dn(m)}</li>`).join("")}</ul></div>`;return}if(a=De(n),r!=null&&!a.node[r])r=null;let d=We(n,r),b=Pe(d,{derived:!0});if(b.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${b.join("; ")}`);if(i){i.update(d);return}u.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Wn()}`;let p={story:c.story,block:c.block,part:c.part};if(!s.state&&n.start){if(n.start.story)p.story=n.start.story;if(n.start.node){let m=a.parent[n.start.node];if(r=m==null?null:a.parent[m],p.block=m==null?n.start.node:m,m!=null)p.part=n.start.node}}i=ds(u.querySelector(".arch-map"),We(n,r),{skin:"clean",nav:g,derived:!0,fill:s.fill,compact:s.compact,state:p,onState:h})};return f(),{get problems(){return o},get ready(){return i?i.ready:Promise.resolve()},update(d){n=d,f()},show(d){if(!i)return;let b=d.focus??null;if(b!==r)l(b,d);else i.show(d)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var Nn={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},In=/(^|\.)slack\.com$/i,_n=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,gs=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function k(t){return String(t??"").replace(/[&<>"']/g,(e)=>Nn[e])}function Tt(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function fe(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function wt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function Ct(t){let e=wt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Kt(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let a=Math.floor(s/60),o=s%60;return o?`${a}h ${o}m`:`${a}h`}function vt(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(gs.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!In.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function ae(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(_n.test(e))return e;if(gs.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function bs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),a=e%60,o=String(a).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${o}`;return`${n}:${o}`}function Jt(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function st(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function Fe(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ws(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let c=Fe(i);if(c)n.set(c,i)}let a=new Set,o=t.firstChild;for(let i of Array.from(e.childNodes)){let c=Fe(i),r=c?n.get(c)??null:o,h=r!==null&&!a.has(r)&&r.nodeType===i.nodeType&&r.nodeName===i.nodeName&&(Boolean(c)||!Fe(r))?r:i.cloneNode(!0);if(h!==o)t.insertBefore(h,o);if(a.add(h),h.nodeType===3){if(h.textContent!==i.textContent)h.textContent=i.textContent}else if(h.nodeType===1){let l=h,g=i,f=l.tagName==="DETAILS",d=l.tagName==="INPUT"||l.tagName==="TEXTAREA";for(let b of Array.from(l.attributes)){if(f&&b.name==="open")continue;if(d&&(b.name==="value"||b.name==="checked"))continue;if(!g.hasAttribute(b.name))l.removeAttribute(b.name)}for(let b of Array.from(g.attributes)){if(f&&b.name==="open")continue;if(d&&(b.name==="value"||b.name==="checked"))continue;if(l.getAttribute(b.name)!==b.value)l.setAttribute(b.name,b.value)}if(!l.hasAttribute("data-preserve")&&!d)ws(l,g)}o=h.nextSibling}for(let i of s)if(!a.has(i))i.remove()}function xs(t,e){let s=document.createElement("template");s.innerHTML=e,ws(t,s.content)}var Gn=`
:root{--bg:#ffffff;--panel:#f3f5f1;--ink:#1d2420;--ink-2:#424e46;--muted:#66706a;--line:#dfe4de;--accent:#266b5c;--accent-soft:#eaf3ee;--warn:#a66a1d;--bad:#b23f2c;--good:#246b4d;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--ink)}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:transparent;overflow-x:hidden}
body{padding:4px;min-width:0}
button,input,select,textarea{font:inherit}
button{cursor:pointer}
.kit-btn{padding:6px 12px;border:1px solid var(--line);border-radius:8px;background:#fff;color:var(--ink);font-weight:600}
.kit-btn.primary{border-color:var(--accent);background:var(--accent);color:#fff}
.kit-card{display:grid;gap:6px;padding:12px 14px;border:1px solid var(--line);border-radius:10px;background:#fff}
.kit-ring{display:inline-grid;justify-items:center;gap:4px;margin:0}
.kit-ring svg{width:64px;height:64px;transform:rotate(-90deg)}
.kit-ring circle{fill:none;stroke:var(--line);stroke-width:6}
.kit-ring circle.done{stroke:var(--accent);stroke-linecap:round;transition:stroke-dasharray .4s ease}
.kit-ring figcaption{color:var(--muted);font-size:12px}
.kit-ring b{color:var(--ink);font-size:15px}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`.trim();function ks(t){return t.replace(/<\/script/gi,"<\\/script")}function qn(t){return`
(() => {
  const FRAME_ID = ${JSON.stringify(t)};
  const drawers = new Set();
  const requests = new Map();
  let lastPayload = null;
  let drawing = Promise.resolve();
  window.pageErrors = [];
  const reportError = (msg) => {
    window.pageErrors.push(String(msg));
    window.parent.postMessage({ type: "cc-ui:error", id: FRAME_ID, message: String(msg) }, "*");
  };
  const origError = console.error.bind(console);
  console.error = (...args) => { reportError(args.map(String).join(" ")); origError(...args); };
  addEventListener("error", (e) => reportError(e.message || String(e.error)));
  addEventListener("unhandledrejection", (e) => reportError(String(e.reason)));

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const time = (at) => {
    const ms = typeof at === "number" ? (at < 1e12 ? at * 1000 : at) : Date.parse(String(at));
    return Number.isNaN(ms) ? "" : new Date(ms).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };
  const ring = (done, total, label = "") => {
    const c = 2 * Math.PI * 26;
    const fill = total ? (done / total) * c : 0;
    return '<figure class="kit-ring" data-kit-component="progress" role="img" aria-label="' + esc(done + " of " + total + " " + label) + '"><svg viewBox="0 0 64 64"><circle r="26" cx="32" cy="32"/><circle class="done" r="26" cx="32" cy="32" stroke-dasharray="' + fill + " " + c + '"/></svg><figcaption><b>' + done + "</b>/" + total + " " + esc(label) + "</figcaption></figure>";
  };
  const counter = (el, to) => {
    el.dataset.kitCount = String(to);
    el.textContent = String(to);
  };
  const prose = (text) => String(text ?? "").split(/\\n\\s*\\n/).filter((p) => p.trim()).map((p) => "<p>" + esc(p).replace(/\\*\\*([^*]+)\\*\\*/g, "<strong>$1</strong>").replace(/\`([^\`]+)\`/g, "<code>$1</code>").replace(/\\n/g, "<br>") + "</p>").join("");

  const patch = (host, html) => {
    const tpl = document.createElement("template");
    tpl.innerHTML = html;
    const rec = (oldNode, nextNode) => {
      const keys = new Map(Array.from(oldNode.children).filter((n) => n.dataset && n.dataset.key).map((n) => [n.dataset.key, n]));
      let cur = oldNode.firstChild;
      for (const next of Array.from(nextNode.childNodes)) {
        const k = next.nodeType === 1 && next.dataset ? next.dataset.key : null;
        const kept = k ? keys.get(k) : (cur && cur.nodeType === next.nodeType && cur.nodeName === next.nodeName && !(cur.dataset && cur.dataset.key) ? cur : null);
        if (!kept) { oldNode.insertBefore(next, cur); continue; }
        if (kept !== cur) oldNode.insertBefore(kept, cur);
        if (kept.nodeType === 3) { if (kept.textContent !== next.textContent) kept.textContent = next.textContent; }
        else {
          for (const a of Array.from(kept.attributes)) if (!next.hasAttribute(a.name) && !(a.name === "open" && kept.tagName === "DETAILS")) kept.removeAttribute(a.name);
          for (const a of Array.from(next.attributes)) if (kept.getAttribute(a.name) !== a.value && !(a.name === "open" && kept.tagName === "DETAILS")) kept.setAttribute(a.name, a.value);
          if (!["INPUT", "TEXTAREA"].includes(kept.tagName)) rec(kept, next);
        }
        cur = kept.nextSibling;
      }
      while (cur) { const n = cur.nextSibling; cur.remove(); cur = n; }
    };
    rec(host, tpl.content);
  };

  const measureHeight = () => Math.ceil(document.documentElement.getBoundingClientRect().height);
  const reportHeight = () => {
    window.parent.postMessage({ type: "cc-ui:height", id: FRAME_ID, height: measureHeight() }, "*");
  };

  const setState = (state, error) => {
    document.documentElement.dataset.kitState = state;
    if (error) document.documentElement.dataset.kitError = error;
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    window.parent.postMessage({ type: "cc-ui:state", id: FRAME_ID, state, error, overflow, height: measureHeight() }, "*");
  };

  const runDrawers = (payload) => {
    drawing = drawing.then(async () => {
      document.documentElement.dataset.kitState = "drawing";
      for (const draw of drawers) await draw(payload.rows, payload);
      setState("ready");
    }).catch((err) => {
      const msg = err && err.message ? err.message : String(err);
      reportError(msg);
      setState("failed", msg);
    });
  };

  const answer = (card, label) => window.parent.postMessage({ type: "cc-ui:answer", id: FRAME_ID, card, label }, "*");
  const answers = (picks) => { if (picks && picks.length) window.parent.postMessage({ type: "cc-ui:answers", id: FRAME_ID, picks }, "*"); };
  const ask = (text, about) => window.parent.postMessage({ type: "cc-ui:ask", id: FRAME_ID, text, about }, "*");
  const open = (route) => window.parent.postMessage({ type: "cc-ui:open", id: FRAME_ID, route }, "*");
  const model = (messages, onToken) => {
    const reqId = Math.random().toString(36).slice(2) + Date.now().toString(36);
    return new Promise((resolve, reject) => {
      requests.set(reqId, { resolve, reject, onToken, text: "" });
      window.parent.postMessage({ type: "cc-ui:model", id: FRAME_ID, requestId: reqId, messages }, "*");
    });
  };
  const live = (draw) => {
    drawers.add(draw);
    if (lastPayload) runDrawers(lastPayload);
    return () => drawers.delete(draw);
  };

  window.kit = { live, patch, prose, ring, counter, esc, time, answer, answers, ask, open, model };

  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    const ext = t.closest('a[href^="https://"]');
    if (ext) { e.preventDefault(); open(ext.getAttribute("href")); return; }
    const btn = t.closest("[data-kit-answer],[data-kit-open]");
    if (!btn) return;
    if (btn.dataset.kitOpen) { open(btn.dataset.kitOpen); return; }
    answer(btn.dataset.kitAnswer, btn.dataset.label || btn.textContent.trim());
  });

  window.addEventListener("message", (e) => {
    if (e.source !== window.parent || !e.data || typeof e.data !== "object") return;
    if (e.data.type === "cc-ui:rows") {
      lastPayload = e.data;
      runDrawers(e.data);
      return;
    }
    if (e.data.type === "cc-ui:completion") {
      const req = requests.get(e.data.requestId);
      if (!req) return;
      if (e.data.error) { requests.delete(e.data.requestId); req.reject(new Error(e.data.error)); }
      else if (e.data.done) { requests.delete(e.data.requestId); req.resolve(req.text); }
      else if (typeof e.data.delta === "string") { req.text += e.data.delta; if (req.onToken) req.onToken(e.data.delta); }
    }
  });

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(reportHeight).observe(document.documentElement);
  }
  addEventListener("load", () => {
    window.parent.postMessage({ type: "cc-ui:ready", id: FRAME_ID }, "*");
    if (!drawers.size) setState("ready");
  });
})();
`.trim()}var Vn="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:";function ys(t,e){let s=`${Gn}
${e.css??""}`,n=e.html??'<div id="app" data-kit-component="custom"></div>',a=e.code?`<script>${ks(e.code)}</script>`:"";return`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${Vn}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${s}</style></head><body>${n}<script>${ks(qn(t))}</script>${a}</body></html>`}var vs=`
:host {
  --cc-bg: #f7f8f6;
  --cc-paper: #ffffff;
  --cc-panel: #f3f5f1;
  --cc-ink: #1d2420;
  --cc-ink-2: #424e46;
  --cc-muted: #66706a;
  --cc-line: #dfe4de;
  --cc-accent: #266b5c;
  --cc-accent-soft: #eaf3ee;
  --cc-good: #246b4d;
  --cc-good-soft: #e9f5ee;
  --cc-warn: #a66a1d;
  --cc-warn-soft: #fcf4e6;
  --cc-bad: #b23f2c;
  --cc-bad-soft: #fdf0ec;
  --cc-working: #2a78d6;
  --cc-working-soft: #ecf4fc;
  --cc-info: #2a78d6;
  --cc-info-soft: #ecf4fc;
  --cc-radius: 14px;
  --cc-font: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
  --cc-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  display: block;
  max-width: 100%;
  overflow-x: clip;
  color: var(--cc-ink);
  font: 14px/1.55 var(--cc-font);
  -webkit-font-smoothing: antialiased;
}
*, *::before, *::after { box-sizing: border-box; }
h1, h2, h3, h4, h5, h6, p, figure, dl, dd, ul, ol { margin: 0; }
button, input, select, textarea { font: inherit; color: inherit; }
button { border: 0; background: none; padding: 0; cursor: pointer; touch-action: manipulation; }
button:disabled { opacity: 0.45; cursor: default; }
summary { cursor: pointer; touch-action: manipulation; }
:focus-visible { outline: 2px solid var(--cc-accent); outline-offset: 3px; border-radius: 4px; }
kbd {
  display: inline-grid;
  place-content: center;
  min-width: 18px;
  height: 20px;
  padding: 0 5px;
  border: 1px solid var(--cc-line);
  border-radius: 5px;
  background: #fafbf9;
  font: 10px/1 var(--cc-mono);
  color: var(--cc-muted);
  white-space: nowrap;
}
code {
  font-family: var(--cc-mono);
  font-size: 0.87em;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--cc-panel);
  overflow-wrap: anywhere;
}
svg { display: block; flex-shrink: 0; }

.cc-page {
  display: grid;
  gap: 18px;
  min-width: 0;
  max-width: 100%;
}
.cc-page-head {
  display: grid;
  gap: 6px;
  min-width: 0;
}
.cc-page-title {
  font-size: clamp(21px, 2.2vw, 28px);
  font-weight: 600;
  line-height: 1.22;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}
.cc-page-summary {
  color: var(--cc-muted);
  font-size: 14px;
  max-width: 72ch;
}
.cc-blocks {
  display: grid;
  gap: 16px;
  min-width: 0;
}
.cc-block {
  min-width: 0;
  max-width: 100%;
  padding: 20px 22px;
  background: var(--cc-paper);
  border: 1px solid var(--cc-line);
  border-radius: var(--cc-radius);
  box-shadow: 0 1px 3px rgba(20, 36, 28, 0.03);
  overflow-wrap: anywhere;
}
.cc-block.kind-callout, .cc-block.kind-risk, .cc-block.kind-text, .cc-block.cc-hosted-card, .cc-block.kind-change:has(> .cc-focus-card) {
  padding: 0;
  border: 0;
  background: none;
  box-shadow: none;
}
.cc-block.kind-text .cc-block-title {
  margin-bottom: 6px;
}
.cc-card-slot { display: block; min-width: 0; max-width: 100%; }
::slotted(.cc-card-host) { display: block; min-width: 0; max-width: 100%; }
.cc-block-title {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.015em;
  margin-bottom: 12px;
}
.cc-block-intro {
  color: var(--cc-ink-2);
  font-size: 13px;
  margin: -6px 0 14px;
  max-width: 74ch;
}
.cc-eyebrow {
  display: block;
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--cc-muted);
  margin-bottom: 4px;
}
.cc-muted { color: var(--cc-muted); font-size: 12.5px; }
.cc-empty { color: var(--cc-muted); font-size: 13px; }
.cc-error { color: var(--cc-bad); font-size: 12.5px; margin-top: 8px; }
.cc-answered { color: var(--cc-good); font-size: 12.5px; margin-top: 8px; }

.cc-link {
  color: var(--cc-accent);
  text-decoration: underline;
  text-decoration-color: #c2d9cb;
  text-underline-offset: 3px;
  text-align: left;
  overflow-wrap: anywhere;
}
.cc-link:hover { color: #194d42; text-decoration-color: var(--cc-accent); }
.cc-subtle-link { font-size: 12px; text-decoration: none; white-space: nowrap; }
.cc-subtle-link:hover { text-decoration: underline; }

.cc-dot, .cc-dot-lg {
  display: inline-block;
  border-radius: 50%;
  flex-shrink: 0;
  background: #9aa49d;
}
.cc-dot { width: 7px; height: 7px; }
.cc-dot-lg { width: 10px; height: 10px; }
.cc-dot.tone-good, .cc-dot-lg.tone-good { background: var(--cc-good); }
.cc-dot.tone-warn, .cc-dot-lg.tone-warn { background: var(--cc-warn); }
.cc-dot.tone-bad, .cc-dot-lg.tone-bad { background: var(--cc-bad); }
.cc-dot.tone-working, .cc-dot-lg.tone-working { background: var(--cc-working); }
.cc-dot.tone-info, .cc-dot-lg.tone-info { background: var(--cc-info); }
.cc-dot.tone-todo, .cc-dot-lg.tone-todo { background: var(--cc-paper); box-shadow: inset 0 0 0 1.5px #7f8c84; }
.cc-dot.tone-todo { width: 8px; height: 8px; }

.cc-pill, .cc-state-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 550;
  line-height: 1.35;
  background: var(--cc-panel);
  color: var(--cc-ink-2);
  max-width: 100%;
  white-space: normal;
  overflow-wrap: break-word;
}
.cc-state-pill.tone-good, .cc-pill.good { background: var(--cc-good-soft); color: var(--cc-good); }
.cc-state-pill.tone-warn, .cc-pill.warn { background: var(--cc-warn-soft); color: var(--cc-warn); }
.cc-state-pill.tone-bad, .cc-pill.bad { background: var(--cc-bad-soft); color: var(--cc-bad); }
.cc-state-pill.tone-working { background: var(--cc-working-soft); color: var(--cc-working); }
.cc-state-pill.tone-info, .cc-pill.info { background: var(--cc-info-soft); color: var(--cc-info); }
.cc-state-pill.tone-todo { background: var(--cc-paper); color: var(--cc-muted); border: 1px dashed #9aa79f; }

.cc-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 14px;
  border: 1px solid var(--cc-line);
  border-radius: 8px;
  background: var(--cc-paper);
  color: var(--cc-ink);
  font-size: 13px;
  font-weight: 600;
}
.cc-btn:not(:disabled):hover { border-color: #aebcb3; background: var(--cc-panel); }
.cc-btn.primary { border-color: var(--cc-accent); background: var(--cc-accent); color: #fff; }
.cc-btn.primary:not(:disabled):hover { background: #1e594c; border-color: #1e594c; }
.cc-btn.primary kbd { background: rgba(255, 255, 255, 0.18); border-color: rgba(255, 255, 255, 0.35); color: #fff; }
.cc-btn.ghost { border-color: transparent; background: transparent; color: var(--cc-muted); }
.cc-btn.ghost:not(:disabled):hover { color: var(--cc-ink); background: var(--cc-panel); }

.cc-glance {
  display: grid;
  grid-template-columns: minmax(170px, 1fr) 2.4fr;
  gap: 14px 20px;
  align-items: start;
  padding: 16px 20px;
  border: 1px solid var(--cc-line);
  border-left: 5px solid #9aa49d;
  border-radius: var(--cc-radius);
  background: var(--cc-paper);
}
.cc-glance.tone-info { border-left-color: var(--cc-info); }
.cc-glance.tone-good { border-left-color: var(--cc-good); }
.cc-glance.tone-warn { border-left-color: var(--cc-warn); }
.cc-glance.tone-bad { border-left-color: var(--cc-bad); }
.cc-glance-status { display: flex; align-items: center; gap: 10px; font-size: 16px; line-height: 1.3; }
.cc-glance-dl { display: grid; gap: 8px; min-width: 0; }
.cc-glance-dl dt { font-size: 10px; font-weight: 650; letter-spacing: 0.08em; text-transform: uppercase; color: var(--cc-muted); }
.cc-glance-dl dd { margin-top: 2px; font-size: 13.5px; color: var(--cc-ink-2); }
.cc-glance-dl .next dd strong { color: var(--cc-ink); }
.cc-glance-why { display: block; margin-top: 3px; font-size: 12.5px; color: var(--cc-muted); }

.cc-fold > summary {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 10px;
  list-style: none;
}
.cc-fold > summary::-webkit-details-marker { display: none; }
.cc-fold > summary::before { content: "▸"; color: var(--cc-muted); margin-right: 4px; transition: transform 150ms; }
.cc-fold[open] > summary::before { content: "▾"; }
.cc-fold > summary strong { font-size: 15px; }
.cc-fold > summary span { color: var(--cc-muted); font-size: 13px; }
.cc-fold-body { margin-top: 14px; }
.cc-fold-inline { margin-top: 10px; border-top: 1px solid var(--cc-line); padding-top: 10px; font-size: 12.5px; }
.cc-fold-inline > summary { color: var(--cc-muted); font-weight: 550; }
.cc-fold-inline[open] > summary { margin-bottom: 8px; }

.cc-tabs-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
.cc-tabs-head .cc-block-title { margin: 0; }
.cc-tablist { display: flex; flex-wrap: wrap; gap: 6px; }
.cc-tab { padding: 5px 12px; border: 1px solid var(--cc-line); border-radius: 999px; background: var(--cc-panel); font-size: 12px; color: var(--cc-ink-2); }
.cc-tab.on { background: var(--cc-accent); border-color: var(--cc-accent); color: #fff; font-weight: 600; }

.cc-prose { display: grid; gap: 10px; color: var(--cc-ink-2); font-size: 13.5px; line-height: 1.62; min-width: 0; }
.cc-md-h { color: var(--cc-ink); font-size: 14.5px; font-weight: 600; margin-top: 4px; }
.cc-list { padding-left: 20px; display: grid; gap: 4px; }
.cc-quote { border-left: 3px solid #c3d9ca; padding: 4px 12px; color: var(--cc-ink-2); background: #fafbf9; border-radius: 0 6px 6px 0; }
.cc-pre {
  margin: 0;
  padding: 12px 14px;
  background: #f5f7f3;
  border: 1px solid var(--cc-line);
  border-radius: 8px;
  font: 12px/1.55 var(--cc-mono);
  overflow-x: auto;
  max-width: 100%;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.cc-pre code { padding: 0; background: none; }

.cc-story-stepper { display: grid; gap: 14px; }
.cc-step-nav { display: flex; flex-wrap: wrap; gap: 6px; }
.cc-step-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px;
  border: 1px solid var(--cc-line);
  border-radius: 999px;
  background: var(--cc-panel);
  font-size: 12.5px;
  color: var(--cc-ink-2);
}
.cc-step-btn.on { border-color: var(--cc-accent); background: var(--cc-accent-soft); color: var(--cc-accent); font-weight: 600; }
.cc-step-btn.seen .cc-step-n { background: var(--cc-accent); color: #fff; }
.cc-step-n { display: inline-grid; place-items: center; width: 19px; height: 19px; border-radius: 50%; background: #dfe5de; font-size: 11px; font-weight: 650; }
.cc-step-btn.on .cc-step-n { background: var(--cc-accent); color: #fff; }
.cc-step-body { min-height: 44px; padding: 4px 2px; }
.cc-step-foot { display: flex; justify-content: space-between; align-items: center; gap: 10px; border-top: 1px solid var(--cc-line); padding-top: 12px; }

.cc-story-doc { display: grid; gap: 14px; }
.cc-story-doc.compact { gap: 10px; }
.cc-story-beat p { color: var(--cc-ink-2); font-size: 13.5px; }
.cc-story-beat.matters { padding-left: 12px; border-left: 2px solid #b9d4c3; }

.cc-callout {
  display: grid;
  gap: 6px;
  padding: 13px 16px;
  border-radius: 12px;
  border: 1px solid var(--cc-line);
  background: var(--cc-paper);
  font-size: 13.5px;
}
.cc-callout .cc-prose { color: inherit; gap: 6px; }
.cc-callout .cc-md-h { color: inherit; }
.cc-callout.tone-info { background: var(--cc-info-soft); border-color: #b8d4f0; color: #1d4e89; }
.cc-callout.tone-good { background: var(--cc-good-soft); border-color: #b9d9c5; color: #1a4b36; }
.cc-callout.tone-warn { background: var(--cc-warn-soft); border-color: #ebd3a7; color: #6e4511; }
.cc-callout.tone-bad { background: var(--cc-bad-soft); border-color: #ecc0b6; color: #7c281b; }

.cc-risk {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 15px 18px;
  border-radius: 12px;
  border: 1px solid #ebd3a7;
  border-left: 4px solid var(--cc-warn);
  background: var(--cc-warn-soft);
}
.cc-risk.tone-bad { border-color: #ecc0b6; border-left-color: var(--cc-bad); background: var(--cc-bad-soft); }
.cc-risk-mark {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--cc-warn);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}
.cc-risk.tone-bad .cc-risk-mark { background: var(--cc-bad); }
.cc-risk-body { min-width: 0; flex: 1; }
.cc-risk .cc-prose { margin-top: 4px; font-size: 13px; gap: 6px; }

.cc-compare-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
.cc-compare-card {
  display: grid;
  align-content: start;
  gap: 8px;
  padding: 14px 16px;
  border: 1px solid var(--cc-line);
  border-radius: 11px;
  background: #fcfdfc;
  min-width: 0;
}
.cc-compare-card.recommended { border-color: var(--cc-accent); background: var(--cc-accent-soft); }
.cc-compare-card > header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; }
.cc-rec {
  padding: 2px 7px;
  border-radius: 5px;
  background: #d8ece0;
  color: var(--cc-accent);
  font-size: 10px;
  font-weight: 650;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.cc-compare-text { font-size: 13px; color: var(--cc-ink-2); }
.cc-compare-pts { padding-left: 18px; display: grid; gap: 4px; font-size: 12.5px; color: var(--cc-ink-2); }
.cc-compare-pts li.plus::marker { content: "+ "; color: var(--cc-good); font-weight: 700; }
.cc-compare-pts li.minus::marker { content: "− "; color: var(--cc-bad); font-weight: 700; }

.cc-ba { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); gap: 12px; align-items: stretch; }
.cc-ba-side { padding: 14px 16px; border-radius: 11px; background: var(--cc-panel); border: 1px solid var(--cc-line); min-width: 0; }
.cc-ba-side.after { background: var(--cc-accent-soft); border-color: #c2dccb; }
.cc-ba-side.cc-ba-media { display: grid; gap: 8px; align-content: start; }
.cc-ba-arrow { align-self: center; font-size: 18px; color: var(--cc-accent); font-weight: 600; }

.cc-table-scroll { position: relative; overflow-x: auto; max-width: 100%; border: 1px solid var(--cc-line); border-radius: 10px; }
.cc-table-scroll table { width: 100%; border-collapse: collapse; font-size: 12.5px; overflow-wrap: normal; word-break: normal; }
.cc-table-scroll th, .cc-table-scroll td { padding: 8px 12px; text-align: left; border-bottom: 1px solid var(--cc-line); vertical-align: top; overflow-wrap: break-word; word-break: normal; }
.cc-table-scroll .cc-link, .cc-table-scroll code { overflow-wrap: break-word; word-break: normal; }
.cc-table-scroll thead th { background: var(--cc-panel); font-weight: 600; color: var(--cc-ink); white-space: nowrap; }
.cc-table-scroll tbody tr:last-child td { border-bottom: 0; }
.cc-table-scroll tr.cc-row-tone.tone-plain td { background: var(--cc-panel); }
.cc-table-scroll tr.cc-row-tone.tone-info td { background: var(--cc-info-soft); }
.cc-table-scroll tr.cc-row-tone.tone-good td { background: var(--cc-good-soft); }
.cc-table-scroll tr.cc-row-tone.tone-warn td { background: var(--cc-warn-soft); }
.cc-table-scroll tr.cc-row-tone.tone-bad td { background: var(--cc-bad-soft); }
.cc-table-scroll td.cc-cell-tone { font-weight: 600; }
.cc-table-scroll td.cc-cell-tone.tone-plain { background: var(--cc-panel); color: var(--cc-muted); font-weight: 550; }
.cc-table-scroll td.cc-cell-tone.tone-info { background: var(--cc-info-soft); color: var(--cc-info); }
.cc-table-scroll td.cc-cell-tone.tone-good { background: var(--cc-good-soft); color: var(--cc-good); }
.cc-table-scroll td.cc-cell-tone.tone-warn { background: var(--cc-warn-soft); color: var(--cc-warn); }
.cc-table-scroll td.cc-cell-tone.tone-bad { background: var(--cc-bad-soft); color: var(--cc-bad); }
.cc-scroll-box { position: relative; display: grid; gap: 6px; min-width: 0; max-width: 100%; }
.cc-scroll-track { overflow-x: auto; max-width: 100%; min-width: 0; -webkit-overflow-scrolling: touch; }
.cc-scroll-box::before, .cc-scroll-box::after {
  content: "";
  position: absolute;
  top: 1px;
  bottom: 1px;
  width: 28px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 150ms;
  z-index: 2;
}
.cc-scroll-box[data-scroll-right="1"]::before, .cc-scroll-box[data-scroll-right="1"]::after { bottom: 26px; }
.cc-scroll-box::before { left: 1px; background: linear-gradient(to right, rgba(255, 255, 255, 0.94), rgba(255, 255, 255, 0)); border-radius: 9px 0 0 9px; }
.cc-scroll-box::after { right: 1px; background: linear-gradient(to left, rgba(255, 255, 255, 0.94), rgba(255, 255, 255, 0)); border-radius: 0 9px 9px 0; }
.cc-scroll-box[data-scroll-left="1"]::before { opacity: 1; }
.cc-scroll-box[data-scroll-right="1"]::after { opacity: 1; }
.cc-scroll-hint {
  display: none;
  justify-self: end;
  padding: 2px 8px;
  border: 1px solid var(--cc-line);
  border-radius: 999px;
  background: var(--cc-panel);
  color: var(--cc-muted);
  font-size: 11px;
  font-weight: 600;
  line-height: 1.3;
  pointer-events: none;
}
.cc-scroll-box[data-scroll-right="1"] > .cc-scroll-hint { display: inline-flex; }
.cc-visual-stage {
  padding: 12px;
  border: 1px solid var(--cc-line);
  border-radius: 10px;
  background: #fcfdfc;
}
.cc-visual-stage svg { display: block; height: auto; margin: 0 auto; }

.cc-choices { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; }
.cc-choice {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  padding: 13px 15px;
  border: 1px solid var(--cc-line);
  border-radius: 10px;
  background: #fdfefd;
  text-align: left;
  min-width: 0;
}
.cc-choice:not(.static):not(:disabled):hover { border-color: var(--cc-accent); background: #f5faf7; }
.cc-choice.recommended { border-color: #9dc5ae; background: var(--cc-accent-soft); }
.cc-choice-top { display: flex; width: 100%; align-items: baseline; justify-content: space-between; gap: 8px; }
.cc-opt-detail { font-size: 12px; color: var(--cc-ink-2); line-height: 1.45; }
.cc-opt-cost { font-size: 11px; color: var(--cc-warn); }

.cc-status-line { display: flex; align-items: center; gap: 9px; font-size: 13.5px; }
.cc-status-line strong { text-transform: capitalize; flex-shrink: 0; }
.cc-status-line.tone-todo strong, .cc-status-line.inactive strong, .cc-status-line.inactive span { color: var(--cc-muted); }
.cc-status-line .cc-dot { flex-shrink: 0; }
.cc-status-list { list-style: none; padding: 0; display: grid; }
.cc-status-item {
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr);
  align-items: baseline;
  gap: 8px 10px;
  padding: 9px 0;
  border-bottom: 1px solid var(--cc-line);
  font-size: 13.5px;
}
.cc-status-item:first-child { padding-top: 2px; }
.cc-status-item:last-child { padding-bottom: 2px; border-bottom: 0; }
.cc-status-item .cc-dot { align-self: center; flex-shrink: 0; }
.cc-status-item-body { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; min-width: 0; color: var(--cc-ink-2); }
.cc-status-item-label { color: var(--cc-ink); font-weight: 600; }
.cc-status-item.inactive .cc-status-item-label, .cc-status-item.inactive .cc-status-item-body { color: var(--cc-muted); }

.cc-visual { display: grid; gap: 8px; min-width: 0; max-width: 100%; }
.cc-visual figcaption { color: var(--cc-muted); font-size: 12px; }
.cc-media-figure { min-width: 0; max-width: 100%; }
.cc-video-frame {
  min-width: 0;
  max-width: 100%;
  border: 1px solid var(--cc-line);
  border-radius: 10px;
  background: #141916;
  overflow: hidden;
}
.cc-video {
  display: block;
  width: 100%;
  max-width: 100%;
  height: auto;
  max-height: 540px;
  background: #141916;
}
.cc-chapters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}
.cc-chapter {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  padding: 5px 10px;
  border: 1px solid var(--cc-line);
  border-radius: 999px;
  background: var(--cc-panel);
  font-size: 12px;
  color: var(--cc-ink-2);
  text-align: left;
  overflow-wrap: anywhere;
}
.cc-chapter:hover { border-color: var(--cc-accent); color: var(--cc-ink); }
.cc-chapter.on {
  border-color: var(--cc-accent);
  background: var(--cc-accent-soft);
  color: var(--cc-accent);
  font-weight: 600;
}
.cc-chapter time {
  font-family: var(--cc-mono);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--cc-muted);
  flex-shrink: 0;
}
.cc-chapter.on time { color: var(--cc-accent); }
.cc-image-trigger {
  display: inline-block;
  width: fit-content;
  max-width: 100%;
  justify-self: start;
  padding: 0;
  border: 1px solid var(--cc-line);
  border-radius: 10px;
  background: #fcfdfc;
  overflow: hidden;
  cursor: zoom-in;
}
.cc-image-trigger:hover { border-color: #aebcb3; }
.cc-image {
  display: block;
  width: auto;
  max-width: 100%;
  height: auto;
}
.cc-lightbox {
  max-width: min(94vw, 1240px);
  max-height: 92vh;
  margin: auto;
  padding: 16px;
  border: 1px solid var(--cc-line);
  border-radius: var(--cc-radius);
  background: var(--cc-paper);
  color: var(--cc-ink);
  box-shadow: 0 18px 48px rgba(20, 36, 28, 0.28);
}
.cc-lightbox::backdrop { background: rgba(20, 28, 24, 0.72); }
.cc-lightbox-close {
  position: absolute;
  top: 10px;
  right: 10px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--cc-line);
  border-radius: 999px;
  background: var(--cc-paper);
  color: var(--cc-ink);
  font-size: 18px;
  line-height: 1;
}
.cc-lightbox-close:hover { background: var(--cc-panel); }
.cc-lightbox-figure { display: grid; gap: 10px; margin: 0; }
.cc-lightbox-img {
  display: block;
  max-width: 100%;
  max-height: calc(92vh - 96px);
  width: auto;
  height: auto;
  margin: 0 auto;
  border-radius: 8px;
}
.cc-lightbox-caption { color: var(--cc-muted); font-size: 12.5px; text-align: center; }
.cc-svg-chart { width: 100%; max-width: 100%; height: auto; border: 1px solid var(--cc-line); border-radius: 10px; background: #fcfdfc; }
.cc-arch-host { min-width: 0; max-width: 100%; --smap-max-h: min(80vh, 760px); }

.cc-code-wrap { min-width: 0; max-width: 100%; border: 1px solid var(--cc-line); border-radius: 10px; background: #f5f7f3; overflow: hidden; }
.cc-code-head { display: flex; justify-content: flex-end; padding: 5px 10px 0; }
.cc-code-lang {
  font: 10px/1 var(--cc-mono);
  text-transform: uppercase;
  color: var(--cc-muted);
  background: #e9ede7;
  padding: 3px 6px;
  border-radius: 4px;
}
.cc-code {
  margin: 0;
  padding: 11px 15px 13px;
  background: transparent;
  font: 12.5px/1.55 var(--cc-mono);
  overflow-x: auto;
  max-width: 100%;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.cc-code code { padding: 0; background: none; font: inherit; }
.tok-kw { color: #8c3568; font-weight: 600; }
.tok-str { color: #1f6b4b; }
.tok-num { color: #225ca8; }
.tok-com { color: #7a857e; font-style: italic; }
.tok-type { color: #8b5a19; }

.cc-tasks { display: grid; gap: 14px; min-width: 0; }
.cc-tasks-summary { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 20px; padding-bottom: 12px; border-bottom: 1px solid var(--cc-line); }
.cc-ring { display: inline-flex; align-items: center; gap: 10px; }
.cc-ring svg { width: 48px; height: 48px; transform: rotate(-90deg); }
.cc-ring circle { fill: none; stroke: var(--cc-line); stroke-width: 5.5; }
.cc-ring circle.done { stroke: var(--cc-accent); stroke-linecap: round; transition: stroke-dasharray 300ms ease; }
.cc-ring figcaption { font-variant-numeric: tabular-nums; font-size: 13px; color: var(--cc-muted); }
.cc-ring figcaption strong { font-size: 18px; color: var(--cc-ink); }
.cc-tasks-stats { display: flex; flex-wrap: wrap; gap: 10px 18px; }
.cc-stat { display: grid; font-variant-numeric: tabular-nums; }
.cc-stat strong { font-size: 15px; line-height: 1.2; }
.cc-stat small { font-size: 11px; color: var(--cc-muted); }
.cc-stat.tone-working strong { color: var(--cc-working); }
.cc-stat.tone-info strong { color: var(--cc-info); }
.cc-stat.tone-todo strong { color: var(--cc-ink-2); }
.cc-stat.tone-warn strong { color: var(--cc-warn); }
.cc-stat.tone-bad strong { color: var(--cc-bad); }
.cc-stat.tone-plain strong { color: var(--cc-muted); }

.cc-tasks-axis-head {
  display: grid;
  grid-template-columns: minmax(180px, 1.35fr) minmax(200px, 1.8fr) 78px minmax(130px, 0.9fr);
  gap: 14px;
  align-items: center;
  padding: 0 4px 6px;
  border-bottom: 1px solid var(--cc-line);
  font-size: 10.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--cc-muted);
}
.cc-axis-ticks { display: flex; justify-content: space-between; gap: 8px; min-width: 0; font-variant-numeric: tabular-nums; text-transform: none; letter-spacing: 0; font-weight: 500; }
.cc-col-right { text-align: right; }
.cc-tasks-body { display: grid; gap: 4px; min-width: 0; }
.cc-swimlane { display: grid; gap: 2px; margin-bottom: 8px; }
.cc-swimlane-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 8px;
  border-radius: 7px;
  background: var(--cc-panel);
  font-size: 11.5px;
  color: var(--cc-muted);
}
.cc-swimlane-head strong { color: var(--cc-ink); font-weight: 600; }
.cc-tasks-finished { display: grid; gap: 2px; min-width: 0; }
.cc-tasks-finished-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 8px;
  border-radius: 7px;
  background: var(--cc-panel);
  font-size: 11.5px;
  color: var(--cc-muted);
}
.cc-tasks-finished-head strong { color: var(--cc-ink); font-weight: 600; }
.cc-tasks-more { margin-top: 4px; border-top: 1px solid var(--cc-line); padding-top: 6px; min-width: 0; }
.cc-tasks-more > summary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  list-style: none;
  padding: 4px 4px;
  font-size: 12.5px;
  font-weight: 550;
  color: var(--cc-muted);
}
.cc-tasks-more > summary::-webkit-details-marker { display: none; }
.cc-tasks-more > summary::before { content: "▸"; color: var(--cc-muted); font-size: 11px; }
.cc-tasks-more[open] > summary::before { content: "▾"; }
.cc-tasks-more > summary:hover { color: var(--cc-ink); }
.cc-tasks-more-rows { display: grid; gap: 2px; min-width: 0; }
.cc-task-row {
  display: grid;
  grid-template-columns: minmax(180px, 1.35fr) minmax(200px, 1.8fr) 78px minmax(130px, 0.9fr);
  gap: 14px;
  align-items: center;
  padding: 9px 4px;
  border-bottom: 1px solid #eef1ed;
  min-width: 0;
}
.cc-task-row:last-child { border-bottom: 0; }
.cc-task-main { display: grid; gap: 3px; min-width: 0; }
.cc-task-head { display: flex; align-items: center; gap: 8px; min-width: 0; }
.cc-task-title { font-weight: 550; font-size: 13px; color: var(--cc-ink); overflow-wrap: anywhere; }
.cc-task-sub { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding-left: 15px; }
.cc-task-role { font-size: 11px; color: var(--cc-muted); }
.cc-task-mobile-meta { display: none; font-size: 11.5px; color: var(--cc-muted); font-variant-numeric: tabular-nums; }
.cc-task-note { padding-left: 15px; font-size: 11.5px; color: var(--cc-muted); }
.cc-task-note.tone-bad { color: var(--cc-bad); }
.cc-task-note.tone-warn { color: var(--cc-warn); }
.cc-task-attempts { padding-left: 15px; font-size: 11.5px; color: var(--cc-muted); margin-top: 2px; }
.cc-task-attempts ul { list-style: none; padding: 4px 0 0; display: grid; gap: 3px; }
.cc-task-attempts li { display: flex; align-items: center; gap: 6px; }

.cc-task-bar-col { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: center; min-width: 0; }
.cc-task-track {
  position: relative;
  height: 10px;
  border-radius: 999px;
  background: #edf0eb;
  overflow: hidden;
  min-width: 0;
}
.cc-task-qbar { position: absolute; top: 2px; bottom: 2px; border-radius: 999px; background: #cfd6d0; }
.cc-task-bar { position: absolute; top: 0; bottom: 0; border-radius: 999px; background: #8f9b94; min-width: 4px; }
.cc-task-bar.tone-good { background: var(--cc-good); }
.cc-task-bar.tone-working { background: var(--cc-working); }
.cc-task-bar.tone-warn { background: var(--cc-warn); }
.cc-task-bar.tone-bad { background: var(--cc-bad); }
.cc-task-bar.live { animation: cc-pulse 1.8s ease-in-out infinite; }
.cc-task-dur { font-size: 11.5px; color: var(--cc-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.cc-task-cost { text-align: right; font-size: 12.5px; font-variant-numeric: tabular-nums; color: var(--cc-ink-2); }
.cc-task-record { font-size: 12px; min-width: 0; }
.cc-task-rec { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; overflow-wrap: anywhere; }
.cc-rec-kind { font-style: normal; font-size: 10px; font-weight: 600; text-transform: uppercase; padding: 1px 5px; border-radius: 4px; background: var(--cc-panel); color: var(--cc-muted); flex-shrink: 0; }

.cc-focus-card {
  display: grid;
  gap: 12px;
  padding: 18px 20px;
  border: 1px solid var(--cc-line);
  border-radius: 12px;
  background: #fdfefd;
  min-width: 0;
}
.cc-card-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; font-size: 11.5px; color: var(--cc-muted); }
.cc-type-label { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; }
.cc-card-title { font-size: 17px; font-weight: 600; line-height: 1.3; letter-spacing: -0.015em; }
.cc-card-why { font-size: 12.5px; color: var(--cc-muted); }
.cc-facts { display: flex; flex-wrap: wrap; gap: 6px; }
.cc-fact { font-size: 11px; padding: 3px 8px; border-radius: 5px; background: var(--cc-panel); color: var(--cc-ink-2); }
.cc-fact.tone-info { background: var(--cc-info-soft); color: var(--cc-info); }
.cc-fact.tone-good { background: var(--cc-good-soft); color: var(--cc-good); }
.cc-fact.tone-warn { background: var(--cc-warn-soft); color: var(--cc-warn); }
.cc-fact.tone-bad { background: var(--cc-bad-soft); color: var(--cc-bad); }
.cc-pr-picks { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.cc-head { font-size: 11px; }
.cc-pr-card { gap: 14px; }
.cc-pr-top-left, .cc-pr-top-right, .cc-pr-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
  min-width: 0;
  max-width: 100%;
}
.cc-pr-ref { font-size: 11px; max-width: 100%; overflow-wrap: anywhere; }
.cc-pr-heading { display: grid; gap: 4px; min-width: 0; }
.cc-pr-alerts { display: grid; gap: 8px; min-width: 0; }
.cc-pr-alert {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--cc-line);
  border-left: 3px solid var(--cc-warn);
  background: var(--cc-warn-soft);
  min-width: 0;
}
.cc-pr-alert.tone-bad { border-color: #ecc0b6; border-left-color: var(--cc-bad); background: var(--cc-bad-soft); }
.cc-pr-alert .cc-prose { font-size: 13px; gap: 6px; }
.cc-pr-checks-fold { margin-top: 0; border-top: 0; padding-top: 0; }
.cc-pr-check-list { list-style: none; padding: 0; display: grid; gap: 5px; }
.cc-pr-check-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  padding: 6px 9px;
  border-radius: 7px;
  background: var(--cc-panel);
  font-size: 12px;
  min-width: 0;
}
.cc-pr-check-name { flex: 1; min-width: 0; overflow-wrap: anywhere; color: var(--cc-ink); }
.cc-pr-media { display: grid; gap: 12px; min-width: 0; }
.cc-pr-videos { display: grid; gap: 10px; min-width: 0; }
.cc-pr-images { display: grid; gap: 10px; min-width: 0; }
.cc-pr-images.multi { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.cc-pr-diagrams { display: grid; gap: 12px; min-width: 0; }
.cc-pr-diagram { display: grid; gap: 6px; min-width: 0; }
.cc-pr-sections { display: grid; gap: 12px; min-width: 0; border-top: 1px solid var(--cc-line); padding-top: 12px; }
.cc-pr-section { display: grid; gap: 4px; min-width: 0; }
.cc-pr-section.highlight-warn {
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--cc-warn-soft);
  border: 1px solid #ebd3a7;
}
.cc-pr-section.highlight-good {
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--cc-good-soft);
  border: 1px solid #b9d9c5;
}
.cc-pr-stack {
  display: grid;
  gap: 8px;
  padding: 12px 14px;
  border: 1px solid var(--cc-line);
  border-radius: 10px;
  background: var(--cc-panel);
  min-width: 0;
}
.cc-pr-stack-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; }
.cc-pr-stack-head .cc-eyebrow { margin-bottom: 0; }
.cc-stack-list { list-style: none; padding: 0; display: grid; gap: 6px; min-width: 0; }
.cc-stack-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
  padding: 7px 10px;
  border: 1px solid var(--cc-line);
  border-radius: 8px;
  background: var(--cc-paper);
  font-size: 12.5px;
  min-width: 0;
}
.cc-stack-item.current { border-color: var(--cc-accent); background: var(--cc-accent-soft); }
.cc-stack-idx {
  display: inline-grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--cc-panel);
  font-size: 11px;
  font-weight: 650;
  color: var(--cc-ink-2);
  flex-shrink: 0;
}
.cc-stack-item.current .cc-stack-idx { background: var(--cc-accent); color: #fff; }
.cc-stack-main { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; flex: 1; min-width: 0; }
.cc-stack-title { color: var(--cc-ink-2); overflow-wrap: anywhere; }
.cc-stack-meta { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; min-width: 0; max-width: 100%; }
.cc-stack-decides { font-size: 12px; color: var(--cc-ink-2); }
.cc-pr-files-fold { margin-top: 0; border-top: 0; padding-top: 0; }
.cc-pr-files {
  list-style: none;
  padding: 0;
  display: grid;
  gap: 4px;
  max-height: 240px;
  overflow-y: auto;
  font-size: 12px;
}
.cc-pr-stale {
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #ebd3a7;
  background: var(--cc-warn-soft);
  color: #6e4511;
  font-size: 12.5px;
}

.cc-cards-gallery { display: grid; gap: 12px; }
.cc-work-list { display: grid; gap: 6px; }
.cc-work-row { padding: 10px 12px; border: 1px solid var(--cc-line); border-radius: 10px; background: #fdfefd; display: grid; gap: 4px; }
.cc-work-row-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; }
.cc-work-title { display: inline-flex; align-items: center; gap: 8px; font-weight: 550; font-size: 13px; color: var(--cc-ink); text-decoration: none; }
.cc-work-note { font-size: 12px; color: var(--cc-muted); padding-left: 15px; }
.cc-work-note.tone-bad { color: var(--cc-bad); }
.cc-work-note.tone-warn { color: var(--cc-warn); }

.cc-progress-steps { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 10px; }
.cc-progress-steps li { display: grid; gap: 4px; font-size: 12px; }
.cc-progress-steps i { display: block; height: 6px; border-radius: 999px; background: linear-gradient(90deg, var(--cc-good) var(--done), var(--cc-line) var(--done)); }
.cc-progress-steps li.now i { background: linear-gradient(90deg, var(--cc-working) var(--done), var(--cc-working-soft) var(--done)); }
.cc-progress-steps li.now strong { color: var(--cc-working); }
.cc-progress-steps li.warn i { background: linear-gradient(90deg, var(--cc-good) var(--done), var(--cc-warn-soft) var(--done)); box-shadow: inset 0 0 0 1px #e2be79; }
.cc-progress-steps li.warn small { color: var(--cc-warn); }
.cc-progress-steps li.todo i { background: var(--cc-paper); border: 1px dashed #9aa79f; }
.cc-progress-steps li.todo strong { color: var(--cc-muted); font-weight: 550; }
.cc-progress-steps li.muted i { background: var(--cc-panel); }
.cc-progress-steps li.muted strong { color: var(--cc-muted); font-weight: 550; }
.cc-progress-steps li.bad i { background: linear-gradient(90deg, var(--cc-good) var(--done), var(--cc-bad) var(--done)); }
.cc-progress-steps li.bad small { color: var(--cc-bad); }
.cc-progress-steps small { color: var(--cc-muted); }
.cc-progress-flat { display: grid; gap: 10px; }
.cc-progress-bar { height: 8px; border-radius: 999px; background: var(--cc-panel); overflow: hidden; }
.cc-progress-bar span { display: block; height: 100%; background: var(--cc-accent); border-radius: 999px; }

.cc-path { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
.cc-path-col { display: grid; align-content: start; gap: 8px; min-width: 0; }
.cc-path-head { position: relative; overflow: hidden; padding: 11px 12px 14px; border: 1px solid var(--cc-line); border-radius: 10px; background: var(--cc-panel); display: grid; gap: 2px; font-size: 12px; }
.cc-path-col.tone-good .cc-path-head { background: var(--cc-good-soft); }
.cc-path-head span { color: var(--cc-muted); font-size: 11px; }
.cc-path-head i { position: absolute; left: 0; bottom: 0; height: 4px; width: var(--done); background: var(--cc-good); }
.cc-path-col.tone-bad .cc-path-head i { background: var(--cc-bad); }
.cc-path-col.tone-warn .cc-path-head i { background: var(--cc-warn); }
.cc-path-col ul { list-style: none; padding: 0 4px; display: grid; gap: 6px; font-size: 12.5px; }
.cc-path-col li { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 4px; }

.cc-howto { list-style: none; padding: 0; display: grid; gap: 14px; }
.cc-howto-step {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--cc-line);
}
.cc-howto-step:last-child { padding-bottom: 0; border-bottom: 0; }
.cc-howto-num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  background: var(--cc-panel);
  color: var(--cc-ink);
  border: 1px solid var(--cc-line);
  margin-top: 1px;
}
.cc-howto-num.tone-good { background: var(--cc-good-soft); color: var(--cc-good); border-color: #b9d9c5; }
.cc-howto-num.tone-working { background: var(--cc-working-soft); color: var(--cc-working); border-color: #b8d4f0; }
.cc-howto-num.tone-warn { background: var(--cc-warn-soft); color: var(--cc-warn); border-color: #ebd3a7; }
.cc-howto-num.tone-bad { background: var(--cc-bad-soft); color: var(--cc-bad); border-color: #e4b7b2; }
.cc-howto-num.tone-todo { background: var(--cc-paper); color: var(--cc-muted); border: 1.5px dashed #b5bfb8; }
.cc-howto-body { display: grid; gap: 7px; min-width: 0; }
.cc-howto-head { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; min-width: 0; }
.cc-howto-head strong { font-size: 14px; color: var(--cc-ink); line-height: 1.35; }
.cc-howto-step.inactive .cc-howto-head strong, .cc-howto-step.inactive .cc-prose { color: var(--cc-muted); }
.cc-howto-media { margin-top: 2px; min-width: 0; }

.cc-checklist { list-style: none; padding: 0; display: grid; }
.cc-checklist-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: start;
  gap: 8px 10px;
  padding: 9px 0;
  border-bottom: 1px solid var(--cc-line);
}
.cc-checklist-row:last-child { border-bottom: 0; padding-bottom: 2px; }
.cc-checklist-row .cc-dot { margin-top: 6px; flex-shrink: 0; }
.cc-checklist-main { display: grid; gap: 3px; min-width: 0; }
.cc-checklist-top { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; min-width: 0; }
.cc-checklist-title { font-size: 13.5px; font-weight: 500; color: var(--cc-ink); }
.cc-checklist-row.inactive .cc-checklist-title { color: var(--cc-muted); }
.cc-role { font-size: 11px; color: var(--cc-muted); padding: 1px 7px; border-radius: 999px; background: var(--cc-panel); }
.cc-checklist-detail { font-size: 12.5px; color: var(--cc-muted); line-height: 1.45; }

.cc-timeline { list-style: none; padding: 0 0 0 14px; border-left: 2px solid var(--cc-line); display: grid; gap: 12px; }
.cc-timeline li { position: relative; padding-left: 12px; display: grid; gap: 2px; }
.cc-timeline li::before { content: ""; position: absolute; left: -20px; top: 5px; width: 9px; height: 9px; border-radius: 50%; background: var(--cc-paper); box-shadow: inset 0 0 0 2px var(--cc-accent); }
.cc-timeline li.tone-plain::before { box-shadow: inset 0 0 0 2px #9aa49d; }
.cc-timeline li.tone-info::before { box-shadow: inset 0 0 0 2px var(--cc-info); }
.cc-timeline li.tone-good::before { box-shadow: inset 0 0 0 2px var(--cc-good); }
.cc-timeline li.tone-warn::before { box-shadow: inset 0 0 0 2px var(--cc-warn); }
.cc-timeline li.tone-bad::before { box-shadow: inset 0 0 0 2px var(--cc-bad); }
.cc-timeline time { font-size: 11px; color: var(--cc-muted); font-variant-numeric: tabular-nums; }
.cc-timeline p { font-size: 13px; color: var(--cc-ink-2); }

.cc-facts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; }
.cc-fact-box { min-width: 0; padding: 11px 13px; border: 1px solid var(--cc-line); border-radius: 10px; background: var(--cc-panel); overflow-wrap: anywhere; }
.cc-fact-box dt { font-size: 11px; color: var(--cc-muted); }
.cc-fact-box dd { margin-top: 2px; font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; }

.cc-df { display: grid; gap: 10px; }
.cc-df-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; font-size: 12.5px; }
.cc-df-count { display: inline-flex; align-items: center; gap: 6px; font-variant-numeric: tabular-nums; font-size: 12px; }
.cc-df-count .add { color: var(--cc-good); }
.cc-df-count .del { color: var(--cc-bad); }
.cc-df-file { border: 1px solid var(--cc-line); border-radius: 10px; overflow: hidden; }
.cc-df-file > summary { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; padding: 9px 12px; background: var(--cc-panel); font-size: 12.5px; }
.cc-df-path { font-family: var(--cc-mono); font-size: 12px; overflow-wrap: anywhere; }
.cc-df-path em { font-style: normal; font-weight: 600; color: var(--cc-accent); }
.cc-df-hunk { border-top: 1px solid var(--cc-line); }
.cc-df-why { padding: 8px 12px; background: var(--cc-accent-soft); font-size: 12.5px; }
.cc-df-sec { padding: 5px 12px; background: #fafbf9; color: var(--cc-muted); font: 11px/1.4 var(--cc-mono); border-bottom: 1px solid var(--cc-line); }
.cc-df-scroll { overflow-x: auto; max-width: 100%; }
.cc-df-lines { width: 100%; border-collapse: collapse; font: 12px/1.45 var(--cc-mono); }
.cc-df-n { width: 38px; padding: 1px 6px; text-align: right; color: var(--cc-muted); user-select: none; border-right: 1px solid #eef1ed; }
.cc-df-t { padding: 1px 10px; white-space: pre; }
.cc-df-add { background: #ecf8f0; }
.cc-df-del { background: #fdf0ee; }
.cc-df-notes td { padding: 8px 12px; background: #fafbf9; border-top: 1px solid var(--cc-line); border-bottom: 1px solid var(--cc-line); }
.cc-df-note { padding: 8px 10px; border-left: 3px solid var(--cc-line); background: var(--cc-paper); border-radius: 0 6px 6px 0; font-family: var(--cc-font); font-size: 12.5px; }
.cc-df-note.bot { border-left-color: var(--cc-warn); }
.cc-df-note.mine { border-left-color: var(--cc-accent); }

.cc-run { display: grid; gap: 16px; min-width: 0; }
.cc-run-top { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.cc-run-section { display: grid; gap: 8px; min-width: 0; }
.cc-run-answer { display: grid; gap: 8px; min-width: 0; }
.cc-run-answer > summary { display: inline-flex; align-items: center; gap: 6px; list-style: none; margin-bottom: 0; }
.cc-run-answer > summary::-webkit-details-marker { display: none; }
.cc-run-answer > summary::before { content: "▸"; font-size: 10px; color: var(--cc-muted); }
.cc-run-answer[open] > summary::before { content: "▾"; }
.cc-produced-list { display: grid; gap: 8px; min-width: 0; }
.cc-produced-row { min-width: 0; padding: 10px 12px; border: 1px solid var(--cc-line); border-radius: 10px; background: #fdfefd; }
.cc-produced-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; }
.cc-path-code { font-size: 11px; }
.cc-run-output { margin-top: 0; border-top: 0; padding-top: 0; }
.cc-run-output .cc-pre { max-height: 420px; overflow-y: auto; }
.cc-run-details:first-child { margin-top: 0; border-top: 0; padding-top: 0; }
.cc-run-details-body { display: grid; gap: 10px; min-width: 0; }
.cc-run-transcript { margin-top: 0; border-top: 0; padding-top: 0; }
.cc-run-transcript > summary { display: inline-flex; align-items: center; gap: 6px; list-style: none; color: var(--cc-ink-2); font-size: 13px; font-weight: 600; }
.cc-run-transcript > summary::-webkit-details-marker { display: none; }
.cc-run-transcript > summary::before { content: "▸"; color: var(--cc-muted); }
.cc-run-transcript[open] > summary::before { content: "▾"; }
.cc-run-steps { list-style: none; padding: 0; display: grid; gap: 4px; font-size: 12px; min-width: 0; }
.cc-run-steps li { min-width: 0; }
.cc-run-steps details > summary { list-style: none; }
.cc-run-steps details > summary::-webkit-details-marker { display: none; }
.cc-run-steps details > summary::before { content: "▸"; color: var(--cc-muted); font-size: 10px; flex-shrink: 0; }
.cc-run-steps details[open] > summary::before { content: "▾"; }
.cc-run-steps summary, .cc-step-plain { display: flex; align-items: center; gap: 7px; padding: 6px 9px; border-radius: 6px; background: var(--cc-panel); min-width: 0; }
.cc-step-text { color: var(--cc-ink); flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cc-step-tool { font-weight: 600; background: #e8ede7; flex-shrink: 0; }
.cc-step-tool-meta { display: flex; align-items: center; gap: 6px; }
.cc-step-status { flex-shrink: 0; font-size: 11px; font-weight: 600; padding: 1px 6px; border-radius: 999px; }
.cc-step-status.tone-good { background: var(--cc-good-soft); color: var(--cc-good); }
.cc-step-status.tone-bad { background: var(--cc-bad-soft); color: var(--cc-bad); }
.cc-step-meta { color: var(--cc-muted); font-variant-numeric: tabular-nums; flex-shrink: 0; white-space: nowrap; }
.cc-step-io { display: grid; gap: 8px; padding: 8px 0 4px 14px; min-width: 0; }
.cc-step-block { display: grid; gap: 4px; min-width: 0; }
.cc-steps-more { margin-top: 8px; }

.cc-custom-host { width: 100%; max-width: 100%; overflow: hidden; border-radius: 10px; }
.cc-custom-frame { display: block; width: 100%; max-width: 100%; border: 0; background: transparent; }

.cc-ask-form { display: grid; gap: 8px; }
.cc-ask-form textarea {
  width: 100%;
  min-width: 0;
  padding: 9px 11px;
  border: 1px solid var(--cc-line);
  border-radius: 8px;
  background: var(--cc-paper);
  resize: vertical;
  font-size: 13px;
}
.cc-ask-foot { display: flex; justify-content: flex-end; }

@keyframes cc-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}

@media (max-width: 640px) {
  kbd { display: none; }
  .cc-block { padding: 15px 14px; }
  .cc-glance { grid-template-columns: minmax(0, 1fr); padding: 14px; }
  .cc-ba { grid-template-columns: minmax(0, 1fr); }
  .cc-ba-arrow { justify-self: center; transform: rotate(90deg); }
  .cc-choices { grid-template-columns: minmax(0, 1fr); }
  .cc-pr-images.multi { grid-template-columns: minmax(0, 1fr); }
  .cc-focus-card { padding: 14px 13px; }
  .cc-compare-grid { grid-template-columns: minmax(0, 1fr); }
  .cc-path { grid-template-columns: minmax(0, 1fr); }
  .cc-status-item { grid-template-columns: auto minmax(0, 1fr); }
  .cc-status-item > .cc-state-pill { justify-self: start; }
  .cc-status-item-body { grid-column: 1 / -1; }
  .cc-checklist-row { grid-template-columns: auto minmax(0, 1fr); }
  .cc-checklist-row > .cc-state-pill { grid-column: 2; justify-self: start; }
  .cc-tasks-axis-head { display: none; }
  .cc-task-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    padding: 11px 10px;
    border: 1px solid var(--cc-line);
    border-radius: 10px;
    background: #fdfefd;
    margin-bottom: 6px;
  }
  .cc-task-row:last-child { border-bottom: 1px solid var(--cc-line); margin-bottom: 0; }
  .cc-task-cost { display: none; }
  .cc-task-record.empty { display: none; }
  .cc-task-mobile-meta { display: inline; }
  .cc-btn, .cc-choice, .cc-tab, .cc-step-btn, .cc-chapter { min-height: 44px; }
  .cc-run-steps summary, .cc-step-plain { flex-wrap: wrap; }
  .cc-step-text { white-space: normal; overflow-wrap: anywhere; }
  .cc-step-meta { margin-left: auto; }
  .cc-step-io { padding-left: 8px; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
`.trim();var Kn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Ee(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function gt(t,e,s=""){let n=vt(t);if(!n)return`<span${s?` class="${k(s)}"`:""}>${k(e)}</span>`;return`<button type="button" class="cc-link${s?` ${k(s)}`:""}" data-cc-open="${k(n)}">${k(e)}</button>`}function G(t){let e=[],s=(a)=>{return e.push(a),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(a,o)=>s(`<code>${k(o)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(a,o,i)=>{let c=o.startsWith("https://")||o.startsWith("#/")?o:`#/item/${encodeURIComponent(o)}`;return s(gt(c,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(a,o,i)=>s(gt(o,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(a,o)=>s(gt(o,Ee(o)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(a,o,i)=>s(gt(i,o))).replace(Kn,(a)=>s(gt(a,Ee(a))));return n=k(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(a,o)=>e[Number(o)]??"")}function $s(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function Ne(t,e){let s=t.map((a)=>`<th scope="col">${G(a)}</th>`).join(""),n=e.map((a)=>{let o=Array.isArray(a)?a:a.cells,i=!Array.isArray(a)&&a.tone?` class="cc-row-tone tone-${k(a.tone)}"`:"",c=o.map((r)=>{if(typeof r==="string")return`<td>${G(r)}</td>`;return`<td${r.tone?` class="cc-cell-tone tone-${k(r.tone)}"`:""}>${G(r.text)}</td>`}).join("");return`<tr${i}>${c}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function ft(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let a=e[n];if(!a.trim()){n++;continue}if(a.match(/^\s*```([^\s]*)/)){let r=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))r.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${k(r.join(`
`))}</code></pre>`);continue}let i=a.match(/^(#{1,4})\s+(.+)/);if(i){let r=Math.min(6,i[1].length+2);s.push(`<h${r} class="cc-md-h">${G(i[2])}</h${r}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(a)){s.push("<hr>"),n++;continue}if(a.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let r=$s(a),u=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())u.push($s(e[n])),n++;s.push(Ne(r,u));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(a)){let r=/^\s*\d+\./.test(a),u=[];while(n<e.length&&(r?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let h=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(l,g)=>g.toLowerCase()==="x"?"✓ ":"○ ");u.push(`<li>${G(h)}</li>`),n++}s.push(`<${r?"ol":"ul"} class="cc-list">${u.join("")}</${r?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(a)){let r=[];while(n<e.length&&/^\s*>/.test(e[n]))r.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${G(r.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let c=[a];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))c.push(e[n]),n++;s.push(`<p>${G(c.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var ie=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Ms=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Un=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function te(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),a=n==="json"||n==="jsonc",o="",i=0;for(let r of s.matchAll(Un)){let u=r.index??0;if(u>i)o+=k(s.slice(i,u));let h=r[0];if(h.startsWith("//")||h.startsWith("#")||h.startsWith("--"))o+=`<span class="tok-com">${k(h)}</span>`;else if(h[0]==='"'||h[0]==="'"||h[0]==="`")o+=`<span class="tok-str">${k(h)}</span>`;else if(/^\d/.test(h))o+=`<span class="tok-num">${k(h)}</span>`;else if(!a&&(Ms.has(h)||Ms.has(h.toUpperCase())&&n==="sql"))o+=`<span class="tok-kw">${k(h)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(h)&&!a)o+=`<span class="tok-type">${k(h)}</span>`;else o+=k(h);i=u+h.length}if(i<s.length)o+=k(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${k(e)}</span></div>`:""}<pre class="cc-code"><code>${o}</code></pre></div>`}function Qn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((l)=>({x:l.x,y:Number(l.y)||0,series:l.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",a=n==="area"?"area":n==="line"?"line":"bar",o=e.encoding??{},i=String(o.x?.field??"x"),c=String(o.y?.field??"y"),r=o.color?.field?String(o.color.field):void 0,h=(e.data?.values??[]).map((l)=>({x:typeof l[i]==="number"?l[i]:String(l[i]??""),y:Number(l[c])||0,series:r?String(l[r]??""):void 0}));return{chartType:a,data:h,xLabel:typeof o.x?.title==="string"?o.x.title:void 0,yLabel:typeof o.y?.title==="string"?o.y.title:void 0}}function Ss(t){let{chartType:e,data:s,xLabel:n,yLabel:a}=Qn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let o=Array.from(new Set(s.map((y)=>y.series??"value"))),i=Array.from(new Set(s.map((y)=>String(y.x)))),c=Math.max(1,...s.map((y)=>y.y)),r=Math.pow(10,Math.floor(Math.log10(c)))/2,u=Math.ceil(c/r)*r,h=560,l=240,g=48,f=18,d=o.length>1?30:16,b=n?44:30,p=h-g-f,m=l-d-b,w=[];for(let y=0;y<=4;y++){let x=u*y/4,$=d+m-x/u*m;w.push(`<line x1="${g}" y1="${$}" x2="${h-f}" y2="${$}" stroke="#ecefe9"/><text x="${g-8}" y="${$+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(x)?x:x.toFixed(1)}</text>`)}let L=[],T=[],A=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let y=p/i.length,x=Math.min(y*0.72,64*o.length),$=Math.max(6,x/o.length-2);i.forEach((R,B)=>{let I=g+B*y+y/2;if(B%A===0){let j=R.length>12?`${R.slice(0,11)}…`:R;T.push(`<text x="${I}" y="${l-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(j)}</text>`)}o.forEach((j,D)=>{let q=s.find((Lt)=>String(Lt.x)===R&&(Lt.series??"value")===j);if(!q)return;let Q=Math.max(0,q.y)/u*m,H=I-x/2+D*($+2),X=d+m-Q,kt=ie[D%ie.length];L.push(`<rect x="${H}" y="${X}" width="${$}" height="${Q}" rx="3" fill="${kt}"><title>${k(`${R}: ${q.y}`)}</title></rect>`)})})}else{let y=(x)=>i.length===1?g+p/2:g+x/(i.length-1)*p;i.forEach((x,$)=>{if($%A===0||$===i.length-1){let R=x.length>12?`${x.slice(0,11)}…`:x;T.push(`<text x="${y($)}" y="${l-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(R)}</text>`)}}),o.forEach((x,$)=>{let R=ie[$%ie.length],B=i.map((j,D)=>{let q=s.find((Q)=>String(Q.x)===j&&(Q.series??"value")===x);return q?{x:y(D),y:d+m-Math.max(0,q.y)/u*m,cat:j,val:q.y}:null}).filter((j)=>j!==null);if(!B.length)return;let I=B.map((j,D)=>`${D===0?"M":"L"}${j.x},${j.y}`).join(" ");if(e==="area"){let j=d+m,D=`${I} L${B[B.length-1].x},${j} L${B[0].x},${j} Z`;L.push(`<path d="${D}" fill="${R}" fill-opacity="0.14"/>`)}L.push(`<path d="${I}" fill="none" stroke="${R}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let j of B)L.push(`<circle cx="${j.x}" cy="${j.y}" r="3.2" fill="${R}"><title>${k(`${j.cat}: ${j.val}`)}</title></circle>`)})}let C=o.length>1?o.map((y,x)=>`<rect x="${g+x*110}" y="8" width="10" height="10" rx="2" fill="${ie[x%ie.length]}"/><text x="${g+x*110+14}" y="17" font-size="10.5" fill="#424e46">${k(y)}</text>`).join(""):"",z=(n?`<text x="${g+p/2}" y="${l-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${k(n)}</text>`:"")+(a?`<text x="12" y="${d+m/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${d+m/2})">${k(a)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${h} ${l}" role="img" aria-label="Chart">${C}${w.join("")}<line x1="${g}" y1="${d+m}" x2="${h-f}" y2="${d+m}" stroke="#cfd8d1"/>${L.join("")}${T.join("")}${z}</svg>`}function Ie(t,e){let s=ae(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?ae(t.poster):null,a=n?"metadata":"auto",o=t.chapters?.length?[...t.chapters].sort((r,u)=>r.at-u.at):[],i=o.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${k(e)}">${o.map((r,u)=>`<button type="button" class="cc-chapter${u===0?" on":""}" data-cc-seek="${k(e)}" data-cc-at="${k(r.at)}" aria-pressed="${u===0?"true":"false"}"><time>${k(bs(r.at))}</time><span>${k(r.label)}</span></button>`).join("")}</nav>`:"",c=t.caption?`<figcaption>${G(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${k(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${a}" src="${k(s)}"${n?` poster="${k(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${k(t.alt)}"`:""} data-key="vid-${k(e)}" data-cc-video="${k(e)}" data-preserve></video></div>${i}${c}</figure>`}function re(t,e){let s=ae(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${G(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${k(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${k(s)}" data-cc-zoom-alt="${k(t.alt)}"${t.caption?` data-cc-zoom-caption="${k(t.caption)}"`:""} aria-label="Inspect image: ${k(t.alt)}"><img class="cc-image" src="${k(s)}" alt="${k(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function Ls(t,e){return Ie(t,e)}function Es(t,e){return re(t,e)}function Ts(t){return`<div class="cc-prose">${ft(t.text)}</div>`}function Cs(t,e,s){if("beats"in t){if(!t.beats.length)return"";let a=Math.min(Math.max(0,s),t.beats.length-1),o=t.beats[a],i=t.beats.map((u,h)=>`<button type="button" class="cc-step-btn${h===a?" on":h<a?" seen":""}" data-cc-step="${k(e)}" data-index="${h}" aria-current="${h===a?"step":"false"}"><span class="cc-step-n">${h+1}</span><span>${k(u.label)}</span></button>`).join(""),c=a>0?`<button type="button" class="cc-btn ghost" data-cc-step="${k(e)}" data-index="${a-1}">‹ Back</button>`:"<span></span>",r=a<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${k(e)}" data-index="${a+1}">Next: ${k(t.beats[a+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${k(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${ft(o.text)}</div></div><div class="cc-step-foot">${c}${r}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${k(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((a)=>`<blockquote class="cc-quote">${G(a)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${G(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${G(t.matters)}</p></div>${n}</div>`}function Bs(t){let e=k(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${k(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${ft(t.text)}</div></div>`}function As(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${k(t.title||"Risk to weigh")}</strong><div class="cc-prose">${ft(t.text)}</div></div></div>`}function Os(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?te(s.code,s.language??""):"",a=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let c=i.match(/^([+-])\s+/);return`<li class="${c?c[1]==="+"?"plus":"minus":""}">${G(c?i.slice(c[0].length):i)}</li>`}).join("")}</ul>`:"",o=s.consequence?`<p class="cc-compare-text">${G(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${k(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${o}${n}${a}</article>`}).join("")}</div>`}function Rs(t,e,s,n){let a=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${a}"><span class="cc-eyebrow">${k(e)}</span><div class="cc-prose">${ft(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${a}"><span class="cc-eyebrow">${k(t.label??e)}</span>${re(t,s)}</div>`}function zs(t,e="ba"){let s=`<div class="cc-ba">${Rs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${Rs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${G(t.caption)}</figcaption></figure>`}function js(t){return Ne(t.columns,t.rows)}function Hs(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,a)=>{let o=n.label===t.recommended,i=o?'<span class="cc-rec">Recommended</span>':"",c=n.detail?`<span class="cc-opt-detail">${G(n.detail)}</span>`:"",r=n.cost?`<span class="cc-opt-cost">${G(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${o?" recommended":""}" data-cc-answer="${k(t.card)}" data-cc-label="${k(n.label)}" data-key-idx="${a+1}"><span class="cc-choice-top"><strong>${k(n.label)}</strong><kbd>${a+1}</kbd></span>${i}${c}${r}</button>`;return`<div class="cc-choice static${o?" recommended":""}"><span class="cc-choice-top"><strong>${k(n.label)}</strong></span>${i}${c}${r}</div>`}).join("")}</div>`}function Ps(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((o)=>{let i=st(o.state),c=o.state==="skipped"||o.state==="stopped"?" inactive":"",r=o.label?`<strong class="cc-status-item-label">${G(o.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${c}" data-state="${k(o.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${k(o.state)}</span><div class="cc-status-item-body">${r}<span>${G(o.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=st(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${k(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${k(e)}</strong><span>${G(t.text??"")}</span></p>`}var Zn=8,Ws=3;function me(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Ds(t){return t.toLowerCase()==="skipped"}function Fs(t){return me(t)||Ds(t)}function Ns(t){return st(t)==="good"||Fs(t)}function Yn(t){return wt(t.finished)??wt(t.started)??wt(t.queued)}function ge(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function _e(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${Ct(t)}`}function Is(t,e){let n=2*Math.PI*20,a=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${k(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${a.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function ce(t,e,s,n,a,o){let i=st(t.state),c=wt(t.queued),r=wt(t.started),u=wt(t.finished),h=i==="working",l=Ns(t.state),g=r??(l?u??c??e:c??e),f=u??(h?n:r??g),d=Math.max(e,Math.min(e+s,g)),b=Math.max(d,Math.min(e+s,f)),p=(d-e)/s*100,m=Math.max(2,(b-d)/s*100),w=Math.max(0,f-g),L=l?r!=null&&u!=null?Kt(Math.max(0,u-r)):"":r!=null?Kt(w):"queued",T="";if(c!=null&&r!=null&&r>c){let H=Math.max(e,c),X=(H-e)/s*100,kt=Math.max(1,(d-H)/s*100);T=`<span class="cc-task-qbar" style="left:${X.toFixed(2)}%;width:${kt.toFixed(2)}%" title="Queued ${k(Kt(r-c))}"></span>`}let A=vt(t.href),C=A?`<button type="button" class="cc-link cc-task-title" data-cc-open="${k(A)}">${k(t.title)}</button>`:`<span class="cc-task-title">${k(t.title)}</span>`,z=a?`<span class="cc-task-role">${k(t.role)}</span>`:"",y=t.dollars!=null&&t.dollars>0?fe(t.dollars):"",x=[L,y].filter(Boolean).join(" · "),$=x?`<span class="cc-task-mobile-meta">${k(x)}</span>`:"",R='<span class="cc-muted">—</span>';if(t.record){let H=vt(t.record.url??t.record.href),X=t.record.kind?`<em class="cc-rec-kind">${k(t.record.kind)}</em>`:"";R=H?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${k(H)}">${X}<span>${k(t.record.title)}</span></button>`:`<span class="cc-task-rec">${X}<span>${k(t.record.title)}</span></span>`}let B=t.reason||t.progress,I=B?`<div class="cc-task-note tone-${i}">${k(B)}</div>`:"",j=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${k(t.id)}"><summary>${Tt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((H)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${k(H.role)}</strong><span>${k(H.reason??H.status)}</span></li>`).join("")}</ul></details>`:"",D=(H)=>o?_e(H):Ct(H),q=r!=null?u!=null?o&&ge(r)===ge(u)?`${_e(r)}–${Ct(u)}`:`${D(r)}–${D(u)}`:l?D(r):`${D(r)}–now`:!l&&c!=null?`queued ${D(c)}`:"",Q=q&&L?`${q} (${L})`:q||L;return`<div class="cc-task-row" data-key="task-${k(t.id)}" data-state="${k(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${C}
      </div>
      <div class="cc-task-sub">
        ${z}
        <span class="cc-state-pill tone-${i}">${k(t.state)}</span>
        ${$}
      </div>
      ${I}
      ${j}
    </div>
    <div class="cc-task-bar-col"${Q?` title="${k(Q)}"`:""}>
      <div class="cc-task-track">
        ${T}
        <span class="cc-task-bar tone-${i}${h?" live":""}" style="left:${p.toFixed(2)}%;width:${m.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${k(L)}</span>
    </div>
    <div class="cc-task-cost">${k(y)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${R}</div>
  </div>`}function Xn(t){let e=t.filter((g)=>st(g.state)==="good").length,s=t.filter((g)=>st(g.state)==="working").length,n=t.filter((g)=>st(g.state)==="todo").length,a=t.filter((g)=>st(g.state)==="warn").length,o=t.filter((g)=>g.state==="blocked").length,i=t.filter((g)=>g.state==="failed").length,c=t.filter((g)=>Ds(g.state)).length,r=t.filter((g)=>me(g.state)).length,u=t.length-r-c,h=[];if(s)h.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)h.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(a)h.push(`<span class="cc-stat tone-warn"><strong>${a}</strong><small>waiting</small></span>`);if(o)h.push(`<span class="cc-stat tone-bad"><strong>${o}</strong><small>blocked</small></span>`);if(i)h.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(c)h.push(`<span class="cc-stat tone-plain"><strong>${c}</strong><small>skipped</small></span>`);if(r)h.push(`<span class="cc-stat tone-plain"><strong>${r}</strong><small>stopped</small></span>`);let l=t.map((g)=>{let f=st(g.state),d=Fs(g.state)?" inactive":"",b=vt(g.href),p=b?gt(b,g.title,"cc-link"):`<span class="cc-checklist-title">${G(g.title)}</span>`,m=g.role?`<span class="cc-role">${k(g.role)}</span>`:"",w=g.detail?`<p class="cc-checklist-detail">${G(g.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${f}${d}" data-state="${k(g.state)}"><span class="cc-dot tone-${f}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${p}${m}</div>${w}</div><span class="cc-state-pill tone-${f}">${k(g.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${Is(e,u)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${u}</strong><small>tasks done</small></span>
        ${h.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${l}</ul>
  </div>`}function _s(t,e,s){if(!e.length&&t.tasks?.length)return Xn(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((x)=>st(x.state)==="good").length,a=e.filter((x)=>st(x.state)==="working").length,o=e.filter((x)=>st(x.state)==="warn").length,i=e.filter((x)=>st(x.state)==="bad").length,c=e.filter((x)=>me(x.state)).length,r=e.length-c,u=e.reduce((x,$)=>x+($.dollars??0),0),h=[],l=[];for(let x of e){let $=wt(x.queued),R=wt(x.started),B=wt(x.finished);if($!=null)h.push($);if(R!=null)h.push(R);if(B!=null)l.push(B);else if(st(x.state)==="working")l.push(s);else if(R!=null)l.push(R)}let g=h.length?Math.min(...h):s-60000,f=l.length?Math.max(...l):s,d=Math.max(60000,f-g),b=g+d,p=ge(g)!==ge(b),m=null,w=null,L=[0,0.333,0.666,1].map((x,$)=>{let R=g+d*x,B;if($===3&&a>0&&Math.abs(b-s)<5000)B="now";else if(p){let j=ge(R);if(j!==m)m=j,B=_e(R);else B=Ct(R)}else B=Ct(R);let I=B===w?"":B;return w=B,`<span>${k(I)}</span>`}),T=[`<span class="cc-stat"><strong>${k(fe(u))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${k(Kt(b-g))}</strong><small>elapsed</small></span>`,a?`<span class="cc-stat tone-working"><strong>${a}</strong><small>working</small></span>`:"",o?`<span class="cc-stat tone-warn"><strong>${o}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",c?`<span class="cc-stat tone-plain"><strong>${c}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),A=Array.from(new Set(e.map((x)=>x.role))),C=(t.groupByRole??!0)&&A.length>1,z=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${L.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,y;if(e.length<=Zn)if(C)y=A.map((x)=>{let $=e.filter((j)=>j.role===x),R=$.filter((j)=>st(j.state)==="good").length,B=$.filter((j)=>!me(j.state)).length,I=$.map((j)=>ce(j,g,d,s,!1,p)).join("");return`<div class="cc-swimlane" data-key="lane-${k(x)}"><div class="cc-swimlane-head"><strong>${k(x)}</strong><span>${R}/${B} done</span></div>${I}</div>`}).join("");else y=e.map((x)=>ce(x,g,d,s,!0,p)).join("");else{let x=[],$=[];for(let I of e)if(Ns(I.state))$.push(I);else x.push(I);let R="";if(x.length)if(C)R=A.filter((I)=>x.some((j)=>j.role===I)).map((I)=>{let j=e.filter((H)=>H.role===I),D=j.filter((H)=>st(H.state)==="good").length,q=j.filter((H)=>!me(H.state)).length,Q=x.filter((H)=>H.role===I).map((H)=>ce(H,g,d,s,!1,p)).join("");return`<div class="cc-swimlane" data-key="lane-${k(I)}"><div class="cc-swimlane-head"><strong>${k(I)}</strong><span>${D}/${q} done</span></div>${Q}</div>`}).join("");else R=x.map((I)=>ce(I,g,d,s,!0,p)).join("");let B="";if($.length){let I=$.map((H,X)=>({task:H,idx:X,at:Yn(H)})).sort((H,X)=>{if(H.at!=null&&X.at!=null){if(H.at!==X.at)return X.at-H.at}else if(H.at!=null)return-1;else if(X.at!=null)return 1;return H.idx-X.idx}).map((H)=>H.task),j=I.slice(0,Ws).map((H)=>ce(H,g,d,s,!0,p)).join(""),D=I.slice(Ws),q=D.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${D.length} more finished</summary><div class="cc-tasks-more-rows">${D.map((H)=>ce(H,g,d,s,!0,p)).join("")}</div></details>`:"";B=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${x.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",c?`${c} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${j}${q}</div>`}y=`${R}${B}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${Is(n,r)}<div class="cc-tasks-stats">${T}</div></div>
    ${z}
    <div class="cc-tasks-body">${y}</div>
  </div>`}function be(t,e,s){let n=`cc-card-${Jt(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function Jn(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function to(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function Ut(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Gs(t){let e=Ut(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function eo(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function so(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function qs(t,e){if(!e.length)return"";let s=[...e].sort((o,i)=>Gs(o.state)-Gs(i.state)),n=s.map((o)=>{let i=Ut(o.state),c=o.url?gt(o.url,o.name):`<span>${k(o.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${c}</span><span class="cc-state-pill tone-${i}">${k(o.state)}</span></li>`}).join(""),a=s.some((o)=>Ut(o.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${k(t)}"${a?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function no(t,e,s){if(!e)return"";if(typeof e==="string"){let r={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[u,h]=r[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${h}">${k(u)}</span>`),""}if(so(e)){let r=e.items??[],u=e.total??r.length,h=e.passed??r.filter((b)=>Ut(b.state)==="good"||["skipped","neutral"].includes(b.state.toLowerCase())).length,l=e.failed??r.filter((b)=>Ut(b.state)==="bad").length,g=e.pending??r.filter((b)=>Ut(b.state)==="warn").length,f=l>0||e.state==="fail"?"bad":g>0||e.state==="pending"?"warn":u>0||e.state==="pass"?"good":"plain",d;if(u>0){let b=l>0?` · ${l} failed`:g>0?` · ${g} running`:"";d=`${h}/${u} checks${b}`}else{let b={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};d=e.state&&b[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${f}">${k(d)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${k(e.failing.join(", "))}</span>`);return qs(t,r)}let n=Object.entries(e);if(!n.length)return"";let a=n.map(([r,u])=>({name:r,state:String(u)})),o=a.filter((r)=>Ut(r.state)==="good"||["skipped","neutral"].includes(r.state.toLowerCase())).length,c=a.some((r)=>Ut(r.state)==="bad")?"bad":o===a.length?"good":"warn";return s.push(`<span class="cc-fact tone-${c}">${o}/${a.length} checks</span>`),qs(t,a)}function oo(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,a]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${a}">${k(n)}</span>`);return}if(t.decision){let[n,a]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${a}">${k(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${G(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let a=eo(n.state),o=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${a}">${k(n.author)} · ${k(o)}</span>`)}}function Re(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Vs(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Ks(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function ao(t,e){if(!t.media?.length)return"";let s=t.media.filter((o)=>o.kind==="video"),n=t.media.filter((o)=>o.kind==="image"),a=[];if(s.length){let o=s.map((i,c)=>Ie(i,`${e}-vid-${c}`)).join("");a.push(`<div class="cc-pr-videos">${o}</div>`)}if(n.length){let o=n.map((i,c)=>re(i,`${e}-img-${c}`)).join("");a.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${o}</div>`)}if(!a.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${a.join("")}</section>`}function io(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((a,o)=>{let i=`${s}-diag-${o}`,c=a.title?`<span class="cc-eyebrow">${k(a.title)}</span>`:"",r=a.caption?`<figcaption>${G(a.caption)}</figcaption>`:"";if(a.arch)return e?.archMounts.push({key:i,doc:a.arch}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${k(i)}" data-preserve data-cc-arch-key="${k(i)}"></div>${r}</figure></div>`;let u=a.format??"mermaid";return e?.visualMounts?.push({key:i,format:u,source:a.source??""}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual" data-cc-visual="${k(u)}" data-cc-visual-key="${k(i)}">${te(a.source??"",u)}${r}</figure></div>`}).join("")}</section>`}var ro=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function co(t){let e=t.sections;if(!e)return"";let s=[];for(let[a,o]of ro){let i=e[a];if(!i||!i.trim())continue;let c=a==="stored_data"?" highlight-warn":a==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${c}" data-pr-body="${k(a)}"><span class="cc-eyebrow">${k(o)}</span><div class="cc-prose">${ft(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${k(t.id)}"><summary>Full description</summary><div class="cc-prose">${ft(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${ft(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function lo(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Ks(e),n=e.items??[],a=n.length?`<ol class="cc-stack-list">${n.map((c,r)=>{let u=c.key??(c.number!=null?`#${c.number}`:""),h=c.url??c.href,l=u?h?gt(h,u):`<strong>${k(u)}</strong>`:"",g=c.title?`<span class="cc-stack-title">${k(c.title)}</span>`:"",f=c.head?`<code class="cc-head">${k(c.head.slice(0,7))}</code>`:"",d=c.status?`<span class="cc-state-pill tone-${st(c.status)}">${k(c.status)}</span>`:"";return`<li class="cc-stack-item${c.current?" current":""}"${c.current?' aria-current="step"':""}><span class="cc-stack-idx">${r+1}</span><span class="cc-stack-main">${l}${g}</span><span class="cc-stack-meta">${f}${d}</span></li>`}).join("")}</ol>`:"",o="";if(e.decides&&n.length){let c=n.filter((r)=>!r.current);if(c.length){let r=c.map((u)=>{let h=u.key??(u.number!=null?`#${u.number}`:u.title??"");return u.head?`${h} at ${u.head.slice(0,7)}`:h}).join(", ");o=`<p class="cc-stack-decides">One tap also decides ${k(r)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${k(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${k(s||"Stack")}</span></div>${i}${a}${o}</section>`}function Us(t){return`<details class="cc-fold-inline" data-key="ask-${k(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${k(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function ho(t){let e=t.card??t.id,s=t.options.map(Jn),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${G(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${G(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${ft(t.body)}</div>`:"",a=t.facts?.length?`<div class="cc-facts">${t.facts.map((u)=>`<span class="cc-fact">${k(u.label)}: ${G(u.value)}</span>`).join("")}</div>`:"",o=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${k(t.answered.label)}</strong>${t.answered.at?` · ${k(Ct(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),c=`<div class="cc-choices">${s.map((u,h)=>{let l=u.label===t.recommended;return`<button type="button" class="cc-choice${l?" recommended":""}" data-cc-answer="${k(e)}" data-cc-label="${k(u.label)}" data-key-idx="${h+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${k(u.label)}</strong><kbd>${h+1}</kbd></span>${l?'<span class="cc-rec">Recommended</span>':""}${u.detail?`<span class="cc-opt-detail">${G(u.detail)}</span>`:""}${u.cost?`<span class="cc-opt-cost">${G(u.cost)}</span>`:""}</button>`}).join("")}</div>`,r=t.href?gt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${k(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${r}</div>
    <h3 class="cc-card-title">${k(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${G(t.why)}</p>`:""}
    ${n}
    ${a}
    ${c}
    ${o}
    ${Us(e)}
  </article>`}function po(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((a)=>Boolean(a&&a.trim().toLowerCase()===s))}function Qs(t,e,s="pr"){let n=t.card??t.id,a=t.options??[],o=t.key??Re(t.repo,t.number)??t.id,i=t.url??Vs(t.repo,t.number)??t.href,c=t.status?`<span class="cc-state-pill tone-${to(t.tone,st(t.status))}">${k(t.status)}</span>`:"",r=Ks(t.stack),u=r?`<span class="cc-pill">${k(r)}</span>`:"",h=[];if(t.branch&&t.base)h.push(`<code class="cc-pr-ref">${k(t.branch)} → ${k(t.base)}</code>`);else if(t.base)h.push(`<code class="cc-pr-ref">→ ${k(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)h.push(`<span class="cc-df-count"><b class="add">+${k(t.additions??0)}</b> <b class="del">−${k(t.deletions??0)}</b></span>`);if(t.head)h.push(`<code class="cc-head">${k(t.head.slice(0,7))}</code>`);let l=[];if(t.author)l.push(`<span class="cc-muted">by ${k(t.author)}</span>`);if(t.labels?.length)for(let X of t.labels)l.push(`<span class="cc-pill">${k(X)}</span>`);let g=l.length?`<div class="cc-pr-meta">${l.join("")}</div>`:"",f=t.headline??t.title,d=t.headline&&t.title&&t.headline!==t.title&&!po(t,o)?`<p class="cc-card-why">${k(t.title)}</p>`:"",b=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${G(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${G(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${G(t.lead.downstream)}</p></div>`:""}</div>`:"",p=[];if(t.risk)p.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${ft(t.risk)}</div></div>`);if(t.blocker)p.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${ft(t.blocker)}</div></div>`);let m=p.length?`<div class="cc-pr-alerts">${p.join("")}</div>`:"",w=[],L=no(t.id,t.checks,w);oo(t.review,w);let T=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(T!=null)w.push(`<span class="cc-fact">${k(Tt(T,"file"))}</span>`);let A=w.length?`<div class="cc-facts">${w.join("")}</div>`:"",C=ao(t,`${s}-${t.id}`),z=io(t,e,`${s}-${t.id}`),y=co(t),x=lo(t),$=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${k(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((X)=>`<li><code>${k(X)}</code></li>`).join("")}</ul></details>`:"",R=new Set(t.carried??[]),B=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!R.has(t.askedHead)),I=t.answered?.head,j=Boolean(t.answered&&!t.answered.error&&I&&t.head&&I!==t.head&&!R.has(I)),D=B?`<p class="cc-pr-stale">Asked at <code>${k(t.askedHead.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:j?`<p class="cc-pr-stale">Decided at <code>${k(I.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:"",q=Boolean(t.answered&&!t.answered.error&&!j),Q=a.length?`<div class="cc-pr-picks">${a.map((X)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(X)?" primary":""}" data-cc-answer="${k(n)}" data-cc-label="${k(X)}"${t.head?` data-cc-head="${k(t.head)}"`:""}${q?" disabled":""}><span>${k(X)}</span></button>`}).join("")}</div>`:"",H=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${k(t.answered.label)}</strong>${I?` · <code>${k(I.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${k(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?gt(i,o):k(o)}</span>${c}${u}</div>
      ${h.length?`<div class="cc-pr-top-right">${h.join("")}</div>`:""}
    </div>
    ${g}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${k(f)}</h3>${d}</div>
    ${b}
    ${m}
    ${A}
    ${L}
    ${C}
    ${z}
    ${y}
    ${x}
    ${$}
    ${D}
    ${t.refused?`<p class="cc-error">${k(t.refused)}</p>`:""}
    ${Q}
    ${H}
    ${t.card||a.length?Us(n):""}
  </article>`}function Ge(t){let e=st(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=vt(t.href??`#/item/${encodeURIComponent(t.id)}`),a=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${k(n)}"><span class="cc-dot tone-${e}"></span><span>${G(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${G(t.title)}</span></span>`,o=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${k(t.id)}"><summary>${Tt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((c)=>`<li><span class="cc-dot tone-bad"></span><strong>${k(c.role)}</strong><span>${k(c.reason??c.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${k(t.id)}"><summary>Full brief</summary><div class="cc-prose">${ft(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${k(t.id)}">
    <div class="cc-work-row-head">${a}<span class="cc-state-pill tone-${e}">${k(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${k(s)}</p>`:""}
    ${o}
    ${i}
  </div>`}function Zs(t,e,s,n,a,o=null,i){let c=t.items?.length?new Set(t.items):null,r=s.filter((b)=>!c||c.has(b.id)||Boolean(o&&b.card&&c.has(b.card))),u=n.filter((b)=>!c||c.has(b.id)||c.has(b.key??"")||Boolean(o&&b.card&&c.has(b.card))),h=o?r.map((b,p)=>be(o,`${e}:cards:decision:${b.id}:${p}`,{...b,kind:"decision",card:b.card??b.id,blockKind:"cards"})):r.map(ho),l=o?u.map((b,p)=>be(o,`${e}:cards:pr:${b.id}:${p}`,{...b,kind:"pr",card:b.card??b.id,blockKind:"cards"})):u.map((b,p)=>Qs(b,i,`${e}:pr:${p}`)),g=new Set([...s.map((b)=>b.id),...n.map((b)=>b.id)]),f=a.filter((b)=>!g.has(b.id)&&(!c||c.has(b.id))).map(Ge),d=[...h,...l,...f];if(!d.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${d.join("")}</div>`}function qe(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function uo(t,e){let s=t.change??t.key??Re(t.repo,t.number),n=e.find((h)=>s!=null&&(h.id===s||h.key===s)||t.repo!=null&&t.number!=null&&h.repo===t.repo&&h.number===t.number);if(!n&&!qe(t))return null;let a=n?.repo??t.repo,o=n?.number??t.number,i=n?.key??t.key??Re(a,o)??t.change,c=n?.id??t.id??i??"pr",r=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,u=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:c,key:i,repo:a,number:o,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??c,headline:n?.headline??t.headline,url:n?.url??t.url??Vs(a,o),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:r,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:u,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Ys(t,e,s,n=null,a){let o=uo(t,s),i=t.change??t.key??Re(t.repo,t.number)??"change";if(n){let c=o?{...o,kind:"pr",card:o.card??o.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return be(n,`${e}:change:${c.id}`,c)}if(!o)return`<p class="cc-empty">Change ${k(i)} is not in the live rows.</p>`;return Qs(o,a,e)}function Xs(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ge).join("")}</div>`}function Js(t,e){if(t.steps?.length){let o=new Map(e.map((r)=>[r.id,r])),i=t.steps.map((r)=>{let u=r.items??r.orders??[];if(u.length){let d=u.map((w)=>o.get(w)).filter((w)=>Boolean(w)),b=d.filter((w)=>st(w.status)==="good").length,p=d.length||u.length,m=d.some((w)=>st(w.status)==="bad");return{label:r.label,total:p,done:b,bad:m,pct:p?Math.round(b/p*100):0,sub:`${b} of ${p}`,state:void 0}}if(r.total!=null&&r.total>0){let d=r.done!=null?Math.min(r.done,r.total):r.state&&st(r.state)==="good"?r.total:0,b=r.state?st(r.state)==="bad":!1;return{label:r.label,total:r.total,done:d,bad:b,pct:Math.round(d/r.total*100),sub:r.text??`${d} of ${r.total}`,state:r.state}}let h=r.state??"todo",l=st(h),g=l==="good"?1:0,f=l==="good"||l==="bad"?100:l==="working"?50:0;return{label:r.label,total:1,done:g,bad:l==="bad",pct:f,sub:r.text??h,state:h}}),c=i.findIndex((r)=>r.done<r.total);return`<ol class="cc-progress-steps">${i.map((r,u)=>{let h=r.state?st(r.state):null,l=h==="good"||r.done===r.total&&r.total>0&&!r.bad?"done":r.bad?"bad":h==="working"?"now":h==="warn"?"warn":h==="todo"?"todo":h==="plain"?"muted":!r.state&&u===c?"now":"",g=r.state?` data-state="${k(r.state)}"`:"";return`<li class="${l}"${g}><i style="--done:${r.pct}%"></i><strong>${G(r.label)}</strong><small>${G(r.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((o)=>t.items.includes(o.id)):e,n=s.filter((o)=>st(o.status)==="good").length,a=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${a.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ge).join("")}</div>
  </div>`}function tn(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((c,r)=>{let u=c.state?st(c.state):"plain",h=c.state==="skipped"||c.state==="stopped"?" inactive":"",l=c.state?` data-state="${k(c.state)}"`:"",g=c.state?`<span class="cc-state-pill tone-${u}">${k(c.state)}</span>`:"",f=c.text?`<div class="cc-prose">${ft(c.text)}</div>`:"",d=c.image?`<div class="cc-howto-media">${re(c.image,`${s}-step-${r}`)}</div>`:"";return`<li class="cc-howto-step tone-${u}${h}"${l}><span class="cc-howto-num tone-${u}" aria-hidden="true">${r+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${G(c.label)}</strong>${g}</div>${f}${d}</div></li>`}).join("")}</ol>`;let a=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let r=(i.items??i.orders??[]).map((f)=>a.get(f)??{id:f,title:f,status:"working"}),u=r.filter((f)=>st(f.status)==="good").length,h=r.length?Math.round(u/r.length*100):0,l=u===r.length&&r.length>0?"good":r.some((f)=>st(f.status)==="bad")?"bad":u>0?"warn":"plain",g=r.map((f)=>{let d=st(f.status),b=f.href??`#/item/${encodeURIComponent(f.id)}`;return`<li>${gt(b,f.title)}<span class="cc-state-pill tone-${d}">${k(f.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${l}"><div class="cc-path-head"><strong>${k(i.label)}</strong><span>${u} of ${r.length} done</span><i style="--done:${h}%"></i></div><ul>${g}</ul></li>`}).join("")}</ol>`}var fo={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},mo={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},go=/^(\d{4})-(\d{2})-(\d{2})$/;function sn(t){if(typeof t!=="string")return null;let e=t.trim().match(go);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function bo(t,e,s){let n=sn(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let a=wt(t);if(a==null)return String(t);if(e)return`${new Date(a).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${Ct(a)}`;return Ct(a)}function nn(t,e){let n=(!e.length&&t.events?.length?t.events.map((u,h)=>({id:`ev-${h}`,at:u.at,kind:u.kind??"",text:u.text,detail:u.detail,tone:u.tone,url:u.url,href:u.href})):e.map((u)=>({id:u.id,at:u.at,kind:u.kind,text:u.text,detail:u.detail,tone:void 0,url:u.url,href:u.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let a=new Set,o=new Set;for(let u of n){let h=sn(u.at);if(h!=null){let g=new Date(h);a.add(`${g.getUTCFullYear()}-${g.getUTCMonth()}-${g.getUTCDate()}`),o.add(g.getUTCFullYear());continue}let l=wt(u.at);if(l!=null){let g=new Date(l);a.add(`${g.getFullYear()}-${g.getMonth()}-${g.getDate()}`),o.add(g.getFullYear())}}let i=a.size>1,c=o.size>1;return`<ol class="cc-timeline">${n.map((u,h)=>{let l=u.id??`${u.at}:${u.kind}:${h}`,g=u.kind?fo[u.kind]??u.kind:"",f=vt(u.href??u.url),d=f?gt(f,u.text):G(u.text),b=u.tone?` class="tone-${k(u.tone)}"`:"",p=g?`<strong>${k(g)}</strong> `:"",m=u.detail?`<span class="cc-muted">${G(u.detail)}</span> `:"";return`<li data-key="mom-${k(l)}"${b}><time>${k(bo(u.at,i,c))}</time><p>${p}${m}${d}</p></li>`}).join("")}</ol>`}function Ke(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,a=s.mine?" mine":s.bot?" bot":"",o=s.url?` ${gt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Ke(e.get(s.id)??[],e);return`<div class="cc-df-note${a}"><strong>${k(n)}</strong>${o}<div class="cc-prose">${ft(s.body)}</div>${i}</div>`}).join("")}function wo(t,e,s,n){let a=e.filter((h)=>h.path===t.path&&!h.reply_to),o=new Map;for(let h of a)if(h.line!=null){let l=`${h.side??"RIGHT"}:${h.line}`,g=o.get(l)??[];g.push(h),o.set(l,g)}let i=a.filter((h)=>h.line==null),c=a.some((h)=>h.bot||h.mine),r=mo[t.status??"modified"]??t.status??"",u=(t.hunks??[]).map((h)=>{let l=h.lines.map((g)=>{let f=[...g.new!=null?o.get(`RIGHT:${g.new}`)??[]:[],...g.old!=null?o.get(`LEFT:${g.old}`)??[]:[]],d=g.kind==="add"?"+":g.kind==="del"?"−":" ",b=f.length?`<tr class="cc-df-notes"><td colspan="3">${Ke(f,s)}</td></tr>`:"";return`<tr class="cc-df-${k(g.kind)}"><td class="cc-df-n">${k(g.old??"")}</td><td class="cc-df-n">${k(g.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${d}</span>${k(g.text)}</td></tr>${b}`}).join("");return`<div class="cc-df-hunk">${h.why?`<p class="cc-df-why"><strong>Why:</strong> ${G(h.why)}</p>`:""}<div class="cc-df-sec">Line ${k(h.new)}${h.section?` · ${k(h.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${l}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${k(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${r?`<em>${k(r)}</em> `:""}${k(t.path)}${t.was?` <small>from ${k(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${k(t.added)}</b> <b class="del">−${k(t.removed)}</b>${a.length?` <span class="cc-pill${c?" warn":""}">${Tt(a.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Ke(i,s)}</div>`:""}
    ${u||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function on(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let a=n.comments??[],o=new Map;for(let f of a){if(!f.reply_to)continue;let d=o.get(f.reply_to)??[];d.push(f),o.set(f.reply_to,d)}let i=n.files.reduce((f,d)=>f+(Number(d.added)||0),0),c=n.files.reduce((f,d)=>f+(Number(d.removed)||0),0),r=Number(n.more)||0,u=n.files.findIndex((f)=>a.some((d)=>d.path===f.path)),h=u>=0?u:0,l=`<div class="cc-df-head">${n.title?`<strong>${k(n.title)}</strong>`:""}<span>${Tt(n.files.length+r,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${c}</b></span></div>`,g=n.files.map((f,d)=>wo(f,a,o,d===h)).join("");return`<div class="cc-df" data-key="diff-${k(n.id)}">${l}${g}${r?`<p class="cc-muted">${Tt(r,"more file")} not shown.</p>`:""}</div>`}).join("")}var en=96,Ve=1200,xo={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},ko=["path","file_path","command","pattern","query","url","prompt","title"];function we(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=en)return e;return`${e.slice(0,en-1)}…`}function yo(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function vo(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function $o(t){if(t.description?.trim())return we(t.description);let e=yo(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return we(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let r of ko){let u=e[r];if(typeof u==="string"&&u.trim()){n=u.trim();break}}let a=vo(t.tool),o=xo[a],i=n?we(n):"";if(o)return i?`${o[0]} ${i}`:o[1];let c=a?`${a[0].toUpperCase()}${a.slice(1)}`:t.tool;return i?`${c}: ${i}`:c}function Mo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return we(s);return t.reason?we(t.reason):""}function So(t){if(t.length<=Ve)return t;return`${t.slice(0,Ve)}
… (${t.length-Ve} more chars truncated)`}function Lo(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Kt(t)}function Eo(t){let e=t.at!=null?Ct(t.at):"",s=t.duration_ms!=null?Lo(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Ro(t,e){let s=t.run?e.find((a)=>a.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function an(t,e,s,n,a){let o=Ro(t,e);if(!o)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=st(o.status),c=wt(o.started),r=wt(o.finished),u=i==="working",h=c!=null&&(r!=null||u)?Kt((r??s)-c):null,l=o.role.toLowerCase()==="job",g;if(o.result&&l){let y=Mo(o),x=o.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,$=y&&y.toLowerCase()!==o.status.toLowerCase()?`<span>${k(y)}</span>`:"";g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(o.status)}</strong>${$}</p><details class="cc-fold-inline cc-run-output" data-key="output-${k(o.id)}"><summary>Output <span class="cc-pill">${Tt(x,"line")}</span></summary><pre class="cc-pre"><code>${k(o.result)}</code></pre></details></section>`}else if(o.result)g=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${k(o.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${ft(o.result)}</div></details></section>`;else g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(o.status)}</strong>${o.progress||o.reason?`<span>${k(o.progress??o.reason)}</span>`:""}</p></section>`;let f=o.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${o.produced.map((y,x)=>{let $=vt(y.href),R=vt(y.url),B=$??R,I=B?gt(B,y.title):`<strong>${k(y.title)}</strong>`,j=R?Ee(R):"",D=R&&($||j&&j!==y.title)?gt(R,j,"cc-subtle-link"):"",q=y.body?`<details class="cc-fold-inline" data-key="prod-${k(o.id)}-${x}"><summary>Read record</summary><div class="cc-prose">${ft(y.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${k(o.id)}-${x}"><div class="cc-produced-head">${y.kind?`<span class="cc-pill">${k(y.kind)}</span>`:""}${I}${D}${y.path?`<code class="cc-path-code">${k(y.path)}</code>`:""}</div>${q}</div>`}).join("")}</div></section>`:"",d=n.get(o.id),b=d&&(d.status==="loaded"||d.steps.length>0)?d.steps:o.steps,p=Boolean(b?.length||d||o.has_steps===!0||o.step_count!=null&&o.step_count>0||a&&o.has_steps!==!1),m="";if(p){let y=d?.status==="loaded"||Boolean(o.steps?.length)?"1":d?.status==="loading"?"loading":"0",x=b?.length??(o.step_count!=null?Number(o.step_count)||0:void 0),$;if(d?.status==="error"&&!d.steps.length)$=`<p class="cc-error">${k(d.error??"Failed to load tool calls.")}</p>`;else if(d?.status==="loading"&&!d.steps.length)$='<p class="cc-muted">Loading tool calls…</p>';else if(b!=null)if(!b.length)$=u?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let B=b.map((D,q)=>{let Q=D.ok!==!1,H=$o(D),X=Eo(D),kt=Q?"":'<span class="cc-step-status tone-bad">failed</span>',Lt=`<span class="cc-dot tone-${Q?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${k(H)}</span>${kt}${X?`<span class="cc-step-meta">${k(X)}</span>`:""}`,mt=`rstep-${k(o.id)}-${k(D.id??String(q))}`;if(D.input||D.output){let rt=D.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${k(D.input)}</code></pre></div>`:"",at=D.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${k(So(D.output))}</code></pre></div>`:"";return`<li data-key="${mt}"><details><summary>${Lt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${k(D.tool)}</code></div>${rt}${at}</div></details></li>`}return`<li class="cc-step-plain" data-key="${mt}">${Lt}</li>`}).join(""),I=d?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':d?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${k(o.id)}" data-after="${k(d.next)}">Load more calls</button></div>`:"",j=d?.status==="error"?`<p class="cc-error">${k(d.error??"Failed to load more tool calls.")}</p>`:"";$=`<ol class="cc-run-steps">${B}</ol>${I}${j}`}else $='<p class="cc-muted">Open to load tool calls.</p>';let R=x!=null&&(b!=null||x>0)?` <span class="cc-pill">${d?.next!=null?`First ${Tt(x,"call")}`:Tt(x,"call")}</span>`:"";m=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${k(o.id)}" data-cc-steps-run="${k(o.id)}" data-cc-steps-loaded="${y}"${u?' data-cc-steps-live="1"':""}><summary>What it did${R}</summary>${$}</details></section>`}let w=[];if(o.dollars!=null)w.push(["Spend",fe(o.dollars)]);if(o.model)w.push(["Model",o.model]);if(h)w.push(["Duration",h]);if(o.host)w.push(["Host",o.host]);if(o.about)w.push(["For",o.about]);let L=o.tokens?Object.entries(o.tokens):[],T=[];if(o.attach)T.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${k(o.attach)}</code></pre></div>`);if(L.length)T.push(`<dl class="cc-facts-grid">${L.map(([y,x])=>`<div class="cc-fact-box"><dt>${k(`${y} tokens`)}</dt><dd>${k(Number(x).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let A=T.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${k(o.id)}"><summary>Details</summary><div class="cc-run-details-body">${T.join("")}</div></details>`:"",C=w.length||A?`<section class="cc-run-section" data-run-section="facts">${w.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${w.map(([y,x])=>`<div class="cc-fact-box"><dt>${k(y)}</dt><dd>${k(x)}</dd></div>`).join("")}</dl>`:""}${A}</section>`:"",z=o.title&&o.title!==t.title?o.title:"";return`<div class="cc-run" data-key="run-${k(o.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${k(o.status)}</span><strong>${k(o.role)}</strong>${z?`<span class="cc-muted">${k(z)}</span>`:""}</div>
    ${g}
    ${f}
    ${m}
    ${C}
  </div>`}function Te(t,e){return t.id??`${t.kind}-${e}-${Jt(t.title??t.kind)}`}function Qe(t,e,s){let n=s?t[s]:void 0,a=e?t[e]:void 0,o=t.all,i={};for(let c of[o,a,n]){if(!c)continue;for(let[r,u]of Object.entries(c))if(u!==void 0)i[r]=u}return i}function To(t){return`<section class="cc-glance tone-${k(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${k(t.tone)}" aria-hidden="true"></span><strong>${k(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${G(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${G(t.next)}</strong>${t.why?`<span class="cc-glance-why">${G(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function Co(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${k(e)}" data-preserve data-cc-arch-key="${k(e)}"></div>`}function Bo(t,e,s){let n=(e.decisions??[]).find((a)=>a.card===s||a.id===s);if(n)return n;for(let a of Object.values(t)){let o=a.decisions?.find((i)=>i.card===s||i.id===s);if(o)return o}return}function Ao(t,e){for(let s of Object.values(t)){let n=s.prs?.find((a)=>a.id===e||a.key===e);if(n)return n}return}function Oo(t,e,s,n){let a="scope"in t?t.scope:void 0,o=Qe(n.rows,a,t.id);switch(t.kind){case"text":return Ts(t);case"story":return Cs(t,e,n.storySteps.get(e)??0);case"callout":return Bs(t);case"risk":return As(t);case"compare":return Os(t);case"before_after":return zs(t,e);case"table":return js(t);case"options":{if(n.hostedCards){let i=t.card?Bo(n.rows,o,t.card):void 0,c=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return be(n.hostedCards,`${e}:options:${c.id}:${s}`,c)}return Hs(t)}case"status":return Ps(t);case"change":{let i=o.prs??[],c=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),r=n.hostedCards&&c&&!i.some((u)=>u.id===c||u.key===c)?Ao(n.rows,c):void 0;return Ys(t,`${e}:${s}`,r?[...i,r]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return Ls(t,`${e}:${s}`);case"image":return Es(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${G(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${Co(n,`${e}:${s}`,t.arch)}${i}</figure>`;let c=t.format??"mermaid";return n.visualMounts?.push({key:e,format:c,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${k(c)}" data-cc-visual-key="${k(e)}">${te(t.source??"",c)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${G(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${k(e)}">${Ss(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${G(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${te(t.source,t.language??"")}${i}</figure>`}case"diff":return on(t,o.diffs??[]);case"tasks":{let i=t.items?.length?(o.tasks??[]).filter((c)=>t.items.includes(c.id)):o.tasks??[];return _s(t,i,n.now)}case"cards":return Zs(t,`${e}:${s}`,o.decisions??[],o.prs??[],o.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return Xs(t,o.items??[]);case"progress":return Js(t,o.items??[]);case"path":return tn(t,o.items??[],`${e}:${s}`);case"timeline":return nn(t,o.moments??[]);case"run":return an(t,o.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${k(e)}" data-preserve data-cc-custom-key="${k(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${k(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${k(e)}"></iframe></div>`}default:return""}}function Ue(t,e,s,n,a=!1){let o=Oo(t,e,s,n),i=k(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${o}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(a)return`<div class="cc-tab-inner cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${o}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${o}</section>`}let c=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,r=t.kind==="change"&&qe(t),u=!a&&!r&&t.title?`<h2 class="cc-block-title">${k(t.title)}</h2>`:"",h=!a&&c?`<p class="cc-block-intro">${G(t.text)}</p>`:"",l=`${u}${h}${o}`;if(a)return`<div class="cc-tab-inner" data-key="${k(e)}" data-cc-block="${i}">${l}</div>`;return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${l}</section>`}function zo(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((a)=>a.b.kind==="change"?a.b.repo:void 0).filter((a)=>Boolean(a)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function rn(t,e){let s=[],n=new Set;for(let a=0;a<t.blocks.length;a++){let o=t.blocks[a],i=Te(o,a);if(o.group){if(n.has(o.group))continue;n.add(o.group);let c=o.group,r=t.blocks.map((f,d)=>({b:f,idx:d,key:Te(f,d)})).filter((f)=>f.b.group===c),u=`grp-${Jt(c)}`,h=Math.min(e.groupTabs.get(u)??0,r.length-1),l=r[h],g=r.map((f,d)=>{let b=zo(f.b,r);return`<button type="button" role="tab" aria-selected="${d===h}" class="cc-tab${d===h?" on":""}" data-cc-tab="${k(u)}" data-index="${d}">${k(b)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${k(u)}" data-cc-group-key="${k(u)}" data-cc-group-len="${r.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${k(c)}</h2><div class="cc-tablist" role="tablist">${g}</div></div><div class="cc-tabpanel" role="tabpanel">${Ue(l.b,l.key,l.idx,e,!0)}</div></section>`);continue}if(o.fold){let c=o.title||o.kind.replace(/_/g," "),r=o.text&&o.kind!=="text"&&o.kind!=="callout"&&o.kind!=="risk"&&o.kind!=="status"?`<span>${k(o.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${k(i)}"><summary><strong>${k(c)}</strong>${r}</summary><div class="cc-fold-body">${Ue(o,i,a,e,!0)}</div></details>`);continue}s.push(Ue(o,i,a,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${k(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${G(t.summary)}</p>`:""}
    </header>
    ${t.glance?To(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function jo(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let a=0;a<s.length;a++){let o=s[a].id;if(o)n.set(o,a)}for(let a of e){let o=a.id?n.get(a.id):void 0;if(o!=null)s[o]=a;else{if(a.id)n.set(a.id,s.length);s.push(a)}}return s}class Ze extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=vs,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#V(e)),this.#t.addEventListener("input",(e)=>this.#K(e)),this.#t.addEventListener("submit",(e)=>this.#Q(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#G(e),!0),this.addEventListener("keydown",(e)=>this.#Z(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,a]of Object.entries(t))s[n]={...s[n]??{},...a};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},a=rn(this.#s,n);if(xs(this.#h,a),this.#q(),this.#j(),this.#O(),this.#P(t),this.#H(e),this.#F(),this.#b)this.#D(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#H(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let a=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!a)continue;let o=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===a){if(a.dataset.archState=i.ready?"ready":"loading",i.digest!==o)i.digest=o,i.handle.update(n);continue}if(i)i.handle.destroy();a.dataset.archState="loading";let c=ms(a,n,{compact:!1}),r={host:a,handle:c,digest:o,ready:!1};this.#i.set(s,r),c.ready.then(()=>{if(this.#i.get(s)?.handle===c)r.ready=!0,a.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#P(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,a]of this.#d)if(!s.has(n))a.el.remove(),this.#d.delete(n);for(let{slotName:n,card:a}of t){let o=JSON.stringify(a),i=this.#d.get(n);if(i&&i.digest===o&&i.renderer===e)continue;let c=i?.el??document.createElement("div");if(c.className="cc-card-host",c.slot=n,c.dataset.ccCardHost=a.card??a.id,!i)this.appendChild(c);c.replaceChildren(),this.#d.set(n,{el:c,digest:o,renderer:e}),e(a,c)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#O());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),a=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,o=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",a>0)if(a>o*1.45){let i=Math.round(Math.min(a,Math.max(o*1.15,a*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(a)}px`}#O(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#W(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let a=t.querySelector(":scope > figcaption"),o=Array.from(t.childNodes).filter((c)=>c!==a);if(!o.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let c of o)n.appendChild(c);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),a)t.insertBefore(s,a);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#D(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:a}of t){let o=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!o)continue;o.dataset.ccVisualState="loading",Promise.resolve(e(o,n,a)).then(()=>{if(o.isConnected)this.#W(o)}).catch(()=>{}).finally(()=>{if(o.isConnected)o.dataset.ccVisualState="ready"})}}#F(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Te(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let a=Jt(`${s.html??""}
${s.css??""}
${s.code??""}`),o=this.#l.get(e);if(!o||o.iframe!==n||o.digest!==a){let i={iframe:n,block:s,key:e,digest:a,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=ys(e,s)}else if(o.block=s,o.ready)this.#z(o)}}#z(t){let e=t.block.scope??"all",s=Qe(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#z(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let a=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(a,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let a=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(a,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let a=Array.isArray(e.picks)?e.picks.filter((o)=>typeof o?.card==="string"&&typeof o?.label==="string"):[];if(a.length)this.#n("cc-answers",{picks:a,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let a=vt(e.route);if(a)this.#n("cc-open",{route:a,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let a=e.closest("[data-cc-step]");if(a?.dataset.ccStep&&a.dataset.index!=null){this.#c.set(a.dataset.ccStep,Number(a.dataset.index)),this.#e();return}let o=e.closest("[data-cc-tab]");if(o?.dataset.ccTab&&o.dataset.index!=null){this.#x.set(o.dataset.ccTab,Number(o.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let c=e.closest("[data-cc-seek]");if(c?.dataset.ccSeek&&c.dataset.ccAt!=null){let u=c.dataset.ccSeek,h=Number(c.dataset.ccAt),l=this.#t.querySelector(`video[data-cc-video="${CSS.escape(u)}"]`);if(l&&Number.isFinite(h))l.currentTime=h,this.#L(u,h);return}let r=e.closest("[data-cc-zoom-src]");if(r?.dataset.ccZoomSrc){let u=ae(r.dataset.ccZoomSrc);if(u){let h=r.dataset.ccZoomAlt??"",l=r.dataset.ccZoomCaption||h;this.#_(u,h,l)}return}}#_(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(c)=>{if(c.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let a=document.createElement("figure");a.className="cc-lightbox-figure";let o=document.createElement("img");if(o.className="cc-lightbox-img",o.src=t,o.alt=e,a.append(o),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,a.append(i)}this.#r.replaceChildren(n,a),this.#r.showModal()}#G(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#q(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),a=0;for(let o=0;o<n.length;o++)if(Number(n[o].dataset.ccAt??0)<=e+0.05)a=o;for(let o=0;o<n.length;o++){let i=o===a;n[o].classList.toggle("on",i),n[o].setAttribute("aria-pressed",String(i))}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let a=s.dataset.ccStepsLive==="1";if(a)t.add(n);let o=this.#k.has(n);if(!s.open||!a&&!o)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let a=this.#w;if(!a)return;let o=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:o}),this.#e();Promise.resolve().then(()=>a(t,e)).then((c)=>{if(this.#p.get(t)!==i)return;let r=Array.isArray(c)?{steps:c}:c;this.#a.set(t,{status:"loaded",steps:jo(o,r.steps),next:r.next}),this.#e()}).catch((c)=>{if(this.#p.get(t)!==i)return;let r=c instanceof Error?c.message:String(c);this.#a.set(t,{status:"error",steps:o,error:r}),this.#e()})}#Q(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Z(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;if(t.composedPath().some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,a=Number(s.dataset.ccStoryLen??0),o=this.#c.get(n)??0;if(o<a-1)t.preventDefault(),this.#c.set(n,o+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,a=this.#c.get(n)??0;if(a>0)t.preventDefault(),this.#c.set(n,a-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,a=Number(s.dataset.ccGroupLen??0);if(a>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+a)%a;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function cn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,Ze)}cn();export{cn as defineCcPage,Ze as CcPage};
