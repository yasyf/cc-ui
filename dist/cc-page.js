var Xs=String.raw`
  --smap-d-paper: #fbfaf5; --smap-d-ink: #1f2633; --smap-d-line: #e3e0d4;
  --wb-marker: #2453d4; --wb-marker-soft: rgba(36, 83, 212, .12);
  --wb-red: #c9302a; --wb-red-soft: rgba(201, 48, 42, .1);
  --wb-green: #1d8a4b; --wb-green-soft: rgba(29, 138, 75, .12);
  --wb-amber: #a86f12; --wb-amber-soft: rgba(214, 150, 20, .14); --wb-hl: #ffd84d;
  --wb-tint-blue: rgba(36, 83, 212, .18); --wb-tint-green: rgba(29, 138, 75, .2); --wb-tint-amber: rgba(214, 150, 20, .24);
  --wb-tint-red: rgba(201, 48, 42, .16); --wb-tint-grey: rgba(31, 38, 51, .14);
  --wb-sticky: #fff3a8; --wb-sticky-ink: #3b3417;
  --wb-shadow: 0 10px 30px rgba(31, 38, 51, .12), 0 2px 6px rgba(31, 38, 51, .08);`,Qe=String.raw`
  --smap-d-paper: #1a1d21; --smap-d-ink: #ece8dc; --smap-d-line: #353a42;
  --wb-marker: #86a8ff; --wb-marker-soft: rgba(134, 168, 255, .14);
  --wb-red: #ff7c6e; --wb-red-soft: rgba(255, 124, 110, .12);
  --wb-green: #63d293; --wb-green-soft: rgba(99, 210, 147, .13);
  --wb-amber: #f0b44c; --wb-amber-soft: rgba(240, 180, 76, .14); --wb-hl: #8a7215;
  --wb-tint-blue: rgba(134, 168, 255, .24); --wb-tint-green: rgba(99, 210, 147, .22); --wb-tint-amber: rgba(240, 180, 76, .24);
  --wb-tint-red: rgba(255, 124, 110, .2); --wb-tint-grey: rgba(236, 232, 220, .13);
  --wb-sticky: #4a4220; --wb-sticky-ink: #f6edc4;
  --wb-shadow: 0 10px 30px rgba(0, 0, 0, .45), 0 2px 6px rgba(0, 0, 0, .3);`;var Js=String.raw`
.smap {${Xs}
  --wb-paper: var(--smap-paper, var(--smap-d-paper)); --wb-ink: var(--smap-ink, var(--smap-d-ink)); --wb-line: var(--smap-line, var(--smap-d-line));
  --wb-paper-2: color-mix(in srgb, var(--wb-ink) 6%, var(--wb-paper)); --wb-dot: color-mix(in srgb, var(--wb-ink) 16%, var(--wb-paper));
  --wb-ink-2: color-mix(in srgb, var(--wb-ink) 74%, var(--wb-paper)); --wb-ink-3: color-mix(in srgb, var(--wb-ink) 55%, var(--wb-paper));
  --wb-card: color-mix(in srgb, var(--wb-ink) 3%, var(--wb-paper));
  --hand: ${'"Shantell Sans", ui-rounded, system-ui, sans-serif'}; --smap-sans: ${'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'};
  display: grid; grid-template-rows: auto auto auto auto; background: var(--wb-paper); color: var(--wb-ink); font: 14px/1.45 var(--smap-sans); min-width: 0; border-radius: inherit; overflow: hidden;
}
@media screen and (prefers-color-scheme: dark) { :root:not([data-theme="light"]):not([data-print]) .smap {${Qe} } }
@media screen { :root[data-theme="dark"]:not([data-print]) .smap {${Qe} } }
.smap button { font: inherit; color: inherit; }
.smap-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding: 8px 12px; border-bottom: 1px solid var(--wb-line); min-width: 0; }
.smap-crumbs { display: none; align-items: center; gap: 6px; font-size: 13px; color: var(--wb-ink-3); white-space: nowrap; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.smap.focused > .smap-bar .smap-crumbs, .smap.leveled > .smap-bar .smap-crumbs { display: flex; }
.smap-crumbs button { background: none; border: 0; padding: 0; cursor: pointer; color: var(--wb-marker); font-weight: 600; }
.smap-crumbs b { color: var(--wb-ink); font-weight: 650; }
.smap-chips { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; flex: 1 1 220px; min-width: 0; padding: 2px 0; }
.smap-chips::-webkit-scrollbar { display: none; }
.smap-chip { border: 1.5px solid var(--wb-line); background: transparent; border-radius: 999px; padding: 4px 12px; white-space: nowrap; cursor: pointer; font-size: 13px; font-weight: 500; color: var(--wb-ink-2); }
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
`,ss={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},tn={...ss,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ns={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:12.5,weight:650,lh:15,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:12,weight:700,lh:15,sans:!0},tag:{size:11,weight:700,lh:13,sans:!0},lane:{size:11.5,weight:650,lh:14,sans:!0},disc:{size:12,weight:700,lh:15,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},en={...ns,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},Ze={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},sn={sketch:{ty:ss,glimpse:tn,ly:Ze,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ns,glimpse:en,ly:{...Ze,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var nn={main:0,background:1,control:2},Te=["Main path","Background","Control"],an={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},on={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},Ye={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},rn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},Xe=new Set(["service","worker","app"]),le=new Set(["store","log"]),cn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},xe={ok:"✓",fail:"✗",warn:"!",info:""},ln={ok:"ok",fail:"fail",pending:"wait"},dt=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),bt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},de=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),Rt=(t,e,s)=>Math.max(e,Math.min(s,t)),at=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),ke=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),ae=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),dn=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),ye=null,ve=new Map,it=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!ve.has(s))ye=ye||document.createElement("canvas").getContext("2d"),ye.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,ve.set(s,ye.measureText(t).width);return ve.get(s)},hn=(t,e,s)=>{if(it(t,s)<=e)return[t];let n=[],a="";for(let i of t.split(/(?<=[/_.:-])/))for(let o of it(i,s)>e?[...i]:[i])if(a&&it(a+o,s)>e)n.push(a),a=o;else a+=o;if(a)n.push(a);return n},ot=(t,e,s)=>{let n=[],a="";for(let i of String(t).split(/\s+/).filter(Boolean).flatMap((o)=>hn(o,e,s))){let o=a?`${a} ${i}`:i;if(!a||it(o,s)<=e)a=o;else n.push(a),a=i}if(a)n.push(a);return n},pn=(t,e,s)=>{let n=ot(t,e,s),a=e;if(n.length>2){let d=ot(t,e*1.3,s);if(d.length<n.length)n=d,a=e*1.3}if(n.length<2)return n;let i=Math.min(a,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((d)=>it(d,s)))),o=a;while(o-i>2){let d=(i+o)/2;if(ot(t,d,s).length<=n.length)o=d;else i=d}return ot(t,o,s)},as=0,Oe=new Set,he=!1,un=()=>he||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,Je=!1,fn=()=>{if(Je)return;Je=!0;let t=()=>{for(let e of Oe)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{he=!0,t()}),addEventListener("afterprint",()=>{he=!1,t()})},Ce=null,mn=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},gn=()=>{if(!Ce){let t=mn().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));Ce=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{ve.clear(),as+=1})}return Ce},bn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=Js,(s?e:document.head).append(n)},wn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},xn=()=>{let t=(n,a)=>{let i=document.createElementNS("http://www.w3.org/2000/svg","g"),o=document.createElementNS("http://www.w3.org/2000/svg","path");if(o.setAttribute("d",n),o.setAttribute("fill",a.fill||"none"),o.setAttribute("stroke",a.stroke||"#000"),o.setAttribute("stroke-width",a.strokeWidth??1),o.setAttribute("stroke-linecap","round"),o.setAttribute("stroke-linejoin","round"),a.strokeLineDash)o.setAttribute("stroke-dasharray",a.strokeLineDash.join(" "));return i.append(o),i},e=(n,a)=>`M ${n.map(([i,o])=>`${i} ${o}`).join(" L ")}${a?" Z":""}`,s=(n,a,i,o)=>`M ${n-i/2} ${a} A ${i/2} ${o/2} 0 1 0 ${n+i/2} ${a} A ${i/2} ${o/2} 0 1 0 ${n-i/2} ${a} Z`;return{line:(n,a,i,o,d)=>t(`M ${n} ${a} L ${i} ${o}`,d),linearPath:(n,a)=>t(e(n,!1),a),polygon:(n,a)=>t(e(n,!0),a),path:(n,a)=>t(n,a),circle:(n,a,i,o)=>t(s(n,a,i,i),o),ellipse:(n,a,i,o,d)=>t(s(n,a,i,o),d),rectangle:(n,a,i,o,d)=>{let r=Math.max(0,Math.min(8,i/4,o/4));return t(`M ${n+r} ${a} H ${n+i-r} Q ${n+i} ${a} ${n+i} ${a+r} V ${a+o-r} Q ${n+i} ${a+o} ${n+i-r} ${a+o} H ${n+r} Q ${n} ${a+o} ${n} ${a+o-r} V ${a+r} Q ${n} ${a} ${n+r} ${a} Z`,d)}}};function ts(t,e,s,n){let a=Object.entries(t),i=n||[],o=(f,m,b,h,g,x)=>{let S=Math.min(f,b),L=Math.max(f,b),A=Math.min(m,h),z=Math.max(m,h);return L>g.x-x&&S<g.x+g.w+x&&z>g.y-x&&A<g.y+g.h+x},d=(f,m,b)=>{for(let h=0;h<f.length-1;h++){let[g,x]=f[h],[S,L]=f[h+1];for(let[A,z]of a){if(A===m&&h===0||A===b&&h===f.length-2)continue;if(o(g,x,S,L,z,7))return!0}}return!1},r=(f)=>f.slice(1).reduce((m,b,h)=>m+Math.abs(b[0]-f[h][0])+Math.abs(b[1]-f[h][1]),0),u=(f,m)=>{let b=0;for(let h=0;h<f.length-1;h++){let[g,x]=f[h],[S,L]=f[h+1];for(let A of m)for(let z=0;z<A.length-1;z++){let[j,k]=A[z],[w,M]=A[z+1],R=x===L;if(R===(k===M)){if(R&&Math.abs(x-k)<6&&Math.min(g,S)<Math.max(j,w)&&Math.min(j,w)<Math.max(g,S))b+=2;if(!R&&Math.abs(g-j)<6&&Math.min(x,L)<Math.max(k,M)&&Math.min(k,M)<Math.max(x,L))b+=2;continue}let[D,H,_]=R?[g,S,x]:[j,w,k],[V,U,O]=R?[j,k,M]:[g,x,L];if(V>Math.min(D,H)&&V<Math.max(D,H)&&_>Math.min(U,O)&&_<Math.max(U,O))b+=1}}return b},l=(f,m)=>{let b=t[f],h=t[m],g=[],x=b.x+b.w/2,S=b.y+b.h/2,L=h.x+h.w/2,A=h.y+h.h/2,z=Math.max(b.y,h.y),j=Math.min(b.y+b.h,h.y+h.h);if(j-z>=22){let O=(z+j)/2;if(b.x+b.w<=h.x)g.push({pts:[[b.x+b.w,O],[h.x,O]],straight:!0});else if(h.x+h.w<=b.x)g.push({pts:[[b.x,O],[h.x+h.w,O]],straight:!0})}let k=Math.max(b.x,h.x),w=Math.min(b.x+b.w,h.x+h.w);if(w-k>=22){let O=(k+w)/2;if(b.y+b.h<=h.y)g.push({pts:[[O,b.y+b.h],[O,h.y]],straight:!0});else if(h.y+h.h<=b.y)g.push({pts:[[O,b.y],[O,h.y+h.h]],straight:!0})}let M=Rt(A,b.y+14,b.y+b.h-14),R=Rt(S,h.y+14,h.y+h.h-14),T=Rt(L,b.x+14,b.x+b.w-14),D=Rt(x,h.x+14,h.x+h.w-14),H=(O,q)=>q>O.x+O.w?O.x+O.w:O.x,_=(O,q)=>q>O.y+O.h?O.y+O.h:O.y,V=(O,q)=>q>=O.x+O.w||q<=O.x,U=(O,q)=>q>=O.y+O.h||q<=O.y;if(U(h,M)&&V(b,D))g.push({pts:[[H(b,D),M],[D,M],[D,_(h,M)]]});if(V(h,T)&&U(b,R))g.push({pts:[[T,_(b,R)],[T,R],[H(h,T),R]]});for(let O of e){if(!V(b,O)||!V(h,O))continue;if(Math.abs(M-R)<1)g.push({pts:[[H(b,O),M],[H(h,O),R]],straight:!0,via:!0});else g.push({pts:[[H(b,O),M],[O,M],[O,R],[H(h,O),R]],gut:["v",O]})}for(let O of s){if(!U(b,O)||!U(h,O))continue;if(Math.abs(T-D)<1)continue;g.push({pts:[[T,_(b,O)],[T,O],[D,O],[D,_(h,O)]],gut:["h",O]})}return g},c=(f,m,b)=>{let h=0;for(let g=0;g<f.length-1;g++){let[x,S]=f[g],[L,A]=f[g+1];for(let[z,j]of a){if(z===m&&g===0||z===b&&g===f.length-2)continue;if(o(x,S,L,A,j,7))h+=1}}return h},p=(f,m)=>{let b=t[f],h=t[m],g=b.y+b.h/2,x=h.y+h.h/2,S=b.x+b.w/2,L=h.x+h.w/2,A=(M,R)=>R>=M.x+M.w||R<=M.x,z=(M,R)=>R>=M.y+M.h||R<=M.y,j=(M,R)=>R>M.x+M.w?M.x+M.w:M.x,k=(M,R)=>R>M.y+M.h?M.y+M.h:M.y,w=[];for(let M of s){for(let R of e){if(!A(b,R))continue;for(let T of e){if(!A(h,T))continue;w.push({pts:[[j(b,R),g],[R,g],[R,M],[T,M],[T,x],[j(h,T),x]]})}if(z(h,M))w.push({pts:[[j(b,R),g],[R,g],[R,M],[L,M],[L,k(h,M)]]})}if(z(b,M)){for(let R of e)if(A(h,R))w.push({pts:[[S,k(b,M)],[S,M],[R,M],[R,x],[j(h,R),x]]})}}return w.map((M)=>({...M,pts:M.pts.filter((R,T,D)=>T===0||R[0]!==D[T-1][0]||R[1]!==D[T-1][1])}))};return(f,m,b)=>{let h=null,g=(x)=>r(x.pts)+(x.pts.length-2)*48+u(x.pts,b)*36+i.reduce((S,L)=>S+x.pts.slice(1).filter((A,z)=>o(x.pts[z][0],x.pts[z][1],A[0],A[1],L,2)).length,0)*400;for(let x of[...l(f,m),...p(f,m)]){if(x.via)continue;if(d(x.pts,f,m))continue;let S=g(x);if(!h||S<h.score)h={...x,score:S}}if(h)return h;for(let x of[...l(f,m),...p(f,m)]){if(x.via)continue;let S=c(x.pts,f,m)*2000+g(x);if(!h||S<h.score)h={...x,score:S,loose:!0}}return h}}function es(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[a,i]=s.gut,[o,d]=[s.pts[n],s.pts[n+1]],r=a==="v"?Math.min(o[1],d[1]):Math.min(o[0],d[0]),u=a==="v"?Math.max(o[1],d[1]):Math.max(o[0],d[0]),l=`${a}${Math.round(i)}`;if(!e.has(l))e.set(l,[]);e.get(l).push({r:s,kind:a,lo:r,hi:u})});for(let s of e.values()){let n=[];for(let a of s){let i=0;for(let d of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((r)=>r.off===d&&r.lo<a.hi+14&&a.lo<r.hi+14)){i=d;break}n.push({off:i,lo:a.lo,hi:a.hi});let o=a.kind==="v"?0:1;a.r.pts[1][o]+=i,a.r.pts[2][o]+=i}}}function Be(t){let e=t.map((c)=>({...c})),s=[],n=(c,[[p,f],[m,b]])=>{let h=Math.ceil(Math.hypot(m-p,b-f)/3);for(let g=0;g<=h;g++){let x=p+(m-p)*g/h,S=f+(b-f)*g/h;if(x>c.x&&x<c.x+c.w&&S>c.y&&S<c.y+c.h)return!0}return!1},a=(c)=>e.every((p)=>!(c.x<p.x+p.w&&p.x<c.x+c.w&&c.y<p.y+p.h&&p.y<c.y+c.h))&&!s.some((p)=>n(c,p)),i=(c,p)=>{for(let f=0;f<c.length-1;f++){let[m,b]=c[f],[h,g]=c[f+1];if(Math.max(m,h)>p.x&&Math.min(m,h)<p.x+p.w&&Math.max(b,g)>p.y&&Math.min(b,g)<p.y+p.h)return!0}return!1},o=(c,p,f)=>[[Rt(p,c.x,c.x+c.w),Rt(f,c.y,c.y+c.h)],[p,f]],d=(c,[p,f],[m,b])=>{let h=(m-p)**2+(b-f)**2,g=h?Rt(((c.x+c.w/2-p)*(m-p)+(c.y+c.h/2-f)*(b-f))/h,0.15,0.85):0.5;return o(c,p+(m-p)*g,f+(b-f)*g)},r=([[c,p],[f,m]])=>{let b=Math.ceil(Math.hypot(f-c,m-p)/4);for(let h=1;h<b;h++){let g=c+(f-c)*h/b,x=p+(m-p)*h/b;if(e.some((S)=>g>S.x&&g<S.x+S.w&&x>S.y&&x<S.y+S.h))return!0}return!1},u=(c,p,f,m,b,h,g)=>{for(let x=30;x<=(h||520);x+=14){let S=null;for(let L=0;L<24;L++){let A=L/24*Math.PI*2,z={x:p+Math.cos(A)*x-c.w/2,y:f+Math.sin(A)*x-c.h/2,w:c.w,h:c.h};if(!a(z))continue;let j=m.filter((k)=>i(k,z)).length;if(b&&(b==="clear"&&j||!g(z)))continue;if(!S||j<S.cost)S={r:z,cost:j}}if(S)return S.r}return null},l=(c,p,f,m)=>{let b=[];for(let R=0;R<p.length-1;R++)b.push([p[R],p[R+1],Math.abs(p[R+1][0]-p[R][0])+Math.abs(p[R+1][1]-p[R][1])]);b.sort((R,T)=>T[2]-R[2]);let h=null;if(b.forEach(([R,T,D],H)=>{if(D<10)return;let _=Math.abs(R[1]-T[1])<Math.abs(R[0]-T[0]);for(let V of[0.5,0.38,0.62,0.26,0.74,0.14,0.86]){let U=R[0]+(T[0]-R[0])*V,O=R[1]+(T[1]-R[1])*V;for(let q of[5,13,24,38]){let lt=_?[[U-c.w/2,O-c.h-q],[U-c.w/2,O+q]]:[[U+q,O-c.h/2],[U-c.w-q,O-c.h/2]];for(let[xt,Tt]of lt){let Lt={x:xt,y:Tt,w:c.w,h:c.h};if(!a(Lt))continue;let st=f.filter((Dt)=>i(Dt,Lt)).length,Ft=Math.abs(V-0.5)*30+q*1.1+H*8+st*40;if(!h||Ft<h.cost)h={r:Lt,cost:Ft,n:st}}}}}),h&&!h.n)return e.push(h.r),{r:h.r,leader:null};let[g,x]=b[0]||[p[0],p[p.length-1]],S=(g[0]+x[0])/2,L=(g[1]+x[1])/2,A=m?(R)=>d(R,g,x):(R)=>o(R,S,L),z=(R)=>b.flatMap(([T,D])=>[0.5,0.3,0.7,0.15,0.85].map((H)=>o(R,T[0]+(D[0]-T[0])*H,T[1]+(D[1]-T[1])*H))).find((T)=>!r(T))||null,j=(R)=>{let T=A(R);return r(T)?z(R):T},k=u(c,S,L,f,"clear",120,j);if(h&&!k)return e.push(h.r),{r:h.r,leader:null};let w=k||u(c,S,L,f,"tied",520,j)||u(c,S,L,f);if(!w)return null;let M=j(w);if(e.push(w),M)s.push(M);return{r:w,leader:M}};return l.around=(c,p,f,m)=>{let b=[];for(let L of[12,26,44])b.push([p.x+p.w+L,p.y+p.h-c.h+8],[p.x+p.w+L,p.y-4],[p.x+p.w-c.w+20,p.y+p.h+L],[p.x,p.y+p.h+L],[p.x+p.w-c.w,p.y-c.h-L],[p.x-c.w-L,p.y+p.h-c.h],[p.x-c.w-L,p.y]);let h=(L)=>m?Math.max(0,m.x-L.x)+Math.max(0,L.x+L.w-m.x-m.w)+Math.max(0,m.y-L.y)+Math.max(0,L.y+L.h-m.y-m.h):0,g=(L)=>f.filter((A)=>i(A,L)).length,x=null;if(b.forEach(([L,A],z)=>{let j={x:L,y:A,w:c.w,h:c.h};if(!a(j))return;let k=g(j),w=z+k*400+h(j)*0.6;if(!x||w<x.cost)x={r:j,cost:w,n:k}}),x&&x.n){let L=p.x+p.w/2,A=p.y+p.h/2;for(let z of[!1,!0])for(let j=30;j<=260&&x.n;j+=14)for(let k=0;k<24;k++){let w=k/24*Math.PI*2,M={x:L+Math.cos(w)*j-c.w/2,y:A+Math.sin(w)*j-c.h/2,w:c.w,h:c.h};if(a(M)&&!g(M)&&(z||!h(M))){x={r:M,n:0};break}}}let S=x?x.r:u(c,p.x+p.w/2,p.y+p.h/2,f);if(S)e.push(S);return S},l.add=(c)=>e.push(c),l.free=a,l}var Ae=(t,e)=>{let s=t.slice(1).map((n,a)=>{let i=t[a],o=Math.abs(n[1]-i[1])<Math.abs(n[0]-i[0]);return{h:o,off:e*(o?Math.sign(n[0]-i[0]):Math.sign(n[1]-i[1]))}});return t.map(([n,a],i)=>{let o=n,d=a;for(let r of i===0?[s[0]]:i===t.length-1?[s[s.length-1]]:[s[i-1],s[i]])if(r.h)d=a+r.off;else o=n-r.off;return[o,d]})};function je(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],a=t.links||[],i=t.stories||[],o=t.path&&t.path.steps||[],d={},r={},u=(h,g)=>{if(Object.hasOwn(d,h))s.push(`id "${h}" is used twice; ids are unique across groups, blocks, parts and stories`);else d[h]=g};for(let h of n)u(h.id,"group");for(let h of t.blocks){u(h.id,"block"),r[h.id]=h.id;for(let g of h.parts||[])u(g.id,"part"),r[g.id]=h.id}for(let h of i)u(h.id,"story");let l=de(n);for(let h of n)if((h.kind||"zone")==="process"){if(!h.in)s.push(`group "${h.id}": a process group needs "in" naming the machine group it runs on`);else if(!l[h.in]||l[h.in].kind!=="machine")s.push(`group "${h.id}": "in" names "${h.in}", which is not a machine group`)}else if(h.in)s.push(`group "${h.id}": only a process group takes "in"`);let c=(h,g,x)=>{if(d[x]!=="block"&&d[x]!=="part")s.push(`${h}: "${g}" names "${x}", which is not a block or part`)};for(let h of t.blocks){if(h.group&&d[h.group]!=="group")s.push(`block "${h.id}": "group" names "${h.group}", which is not a group`);let g=le.has(h.kind);if(g&&!h.medium)s.push(`block "${h.id}": a ${h.kind} block needs a "medium"`);if(!g){for(let x of["medium","tag","contents"])if(h[x]!=null)s.push(`block "${h.id}": only store and log blocks take "${x}"`)}for(let x of h.parts||[]){if(x.shape==="store"&&!x.medium)s.push(`part "${x.id}": a store part needs a "medium"`);if(x.shape!=="store"){for(let S of["medium","tag"])if(x[S]!=null)s.push(`part "${x.id}": only a store part takes "${S}"`)}}}a.forEach((h,g)=>{if(c(`link ${g+1}`,"from",h.from),c(`link ${g+1}`,"to",h.to),h.from===h.to)s.push(`link ${g+1}: joins "${h.from}" to itself`);else if(r[h.from]&&r[h.from]===r[h.to]&&(h.from===r[h.from]||h.to===r[h.to]))s.push(`link ${g+1}: joins block "${r[h.from]}" to one of its own parts`)}),o.forEach((h,g)=>{if(c(`path step ${g+1}`,"from",h.from),c(`path step ${g+1}`,"to",h.to),h.waitsFor!=null&&!(Number.isInteger(h.waitsFor)&&h.waitsFor>=1&&h.waitsFor<=g))s.push(`path step ${g+1}: "waitsFor" is ${h.waitsFor}, which is not an earlier step`);else if(h.waitsFor!=null&&r[h.from]&&r[h.from]===r[h.to])s.push(`path step ${g+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${r[h.from]}"`);if(h.mark!=null)s.push(`path step ${g+1}: "mark" belongs only on story steps`)});let p=new Set;for(let h of i){if(p.has(h.label))s.push(`story label "${h.label}" is used twice`);p.add(h.label),(h.steps||[]).forEach((g,x)=>{if(c(`story "${h.id}" step ${x+1}`,"from",g.from),c(`story "${h.id}" step ${x+1}`,"to",g.to),g.waitsFor!=null)s.push(`story "${h.id}" step ${x+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((h,g)=>{if(h.link==null){c(`note ${g+1}`,"on",h.on);return}if(h.on!=null)s.push(`note ${g+1}: give "on" or "link", not both`);if(c(`note ${g+1}`,"link.from",h.link.from),c(`note ${g+1}`,"link.to",h.link.to),!a.some((x)=>x.from===h.link.from&&x.to===h.link.to||x.from===h.link.to&&x.to===h.link.from))s.push(`note ${g+1}: no link joins "${h.link.from}" and "${h.link.to}"`)});let f=t.start||{};if(f.story!=null&&d[f.story]!=="story")s.push(`start: "story" names "${f.story}", which is not a story`);if(f.block!=null){let h=t.blocks.find((g)=>g.id===f.block);if(!h)s.push(`start: "block" names "${f.block}", which is not a block`);else if(!(h.parts||[]).length&&!(h.contents||[]).length)s.push(`start: block "${h.id}" has no parts to open`)}if(e.derived)return s;let m=new Set([...a,...o,...i.flatMap((h)=>h.steps||[])].flatMap((h)=>[h.from,h.to]));for(let h of t.blocks)for(let g of h.parts||[])if(!m.has(g.id))s.push(`part "${g.id}" in block "${h.id}" is in no link or step`);let b=new Set(a.filter((h)=>r[h.from]&&r[h.to]&&r[h.from]!==r[h.to]).map((h)=>`${[r[h.from],r[h.to]].sort().join("|")}|${h.style||"sync"}`));if(b.size>12)s.push(`the links roll up to ${b.size} arrows between blocks; keep it to 12`);return s}function kn(t){let e={};for(let g of t.blocks){e[g.id]=g.id;for(let x of g.parts||[])e[x.id]=g.id}let s={},n=[],a=t.blocks.map((g,x)=>{let S=le.has(g.kind),L=g.parts||[],A=[];if(S||!L.length)s[g.id]={id:g.id,label:g.name,type:S?"store":g.kind==="actor"?"actor":"component",status:g.status||"live",what:g.about||"",medium:g.medium,tag:g.tag,holds:g.contents||[],badges:[]},A.push(g.id);for(let z of L)s[z.id]={id:z.id,label:z.name,type:z.shape==="store"?"store":"component",status:z.status||"live",what:z.about||"",medium:z.medium,tag:z.tag,holds:[],badges:z.badges||[]},n.push({part:z.id,shape:z.shape,role:z.role}),A.push(z.id);return{id:g.id,kind:g.kind,name:g.name,role:g.role,what:g.about||"",frame:g.group||null,members:A,medium:g.medium,tag:g.tag,status:g.status||"live",critical:!!g.critical,badges:g.badges||[],lane:g.lane||null,open:L.length>0||(g.contents||[]).length>0,index:x}}),i=de(t.blocks),o=(g)=>{if(s[g])return g;let x=i[g].parts;return(x.find((S)=>S.shape!=="store")||x[0]).id},d={},r=[];(t.links||[]).forEach((g,x)=>{let S=g.style||"sync",L={id:`l${x}`,src:g.from,dst:g.to,from:o(g.from),to:o(g.to),label:g.label||"",kind:S,mode:S==="sync"||S==="control"?"sync":"async",critical:!1,hidden:!!g.hidden};d[L.id]=L;let A=e[g.from],z=e[g.to];if(A===z)return;let j=`${[A,z].sort().join("|")}|${S}`,k=r.find((w)=>w.key===j);if(!k)k={key:j,from:A,to:z,kind:S,label:"",flows:[],hidden:!0},r.push(k);if(!k.label)k.label=L.label;k.flows.push(L.id),k.hidden=k.hidden&&L.hidden});let u=Object.values(d),l=(g)=>{let x=e[g.from],S=e[g.to],L=u.filter((A)=>A.src===g.from&&A.dst===g.to||A.src===g.to&&A.dst===g.from);if(!L.length&&x!==S){if(L=u.filter((A)=>e[A.src]===x&&e[A.dst]===S),!L.length)L=u.filter((A)=>e[A.src]===S&&e[A.dst]===x)}return{from:x,to:S,at:[g.from,g.to],say:g.say,flows:L.map((A)=>A.id)}},c=t.path||{title:"",steps:[]},p={title:c.title,steps:c.steps.map((g)=>({...l(g),waitsFor:g.waitsFor||null}))};for(let g of p.steps)for(let x of g.flows)d[x].critical=!0;let f=(t.stories||[]).map((g)=>({id:g.id,label:g.label,title:g.title||g.label,tone:g.tone||null,steps:g.steps.map((x)=>({...l(x),stop:x.mark==="stop",risk:x.mark==="risk"}))})),m=(g)=>{let x=new Map;return g.forEach((S,L)=>{for(let A of S.flows)if(!x.has(A))x.set(A,L+1)}),x},b={"":m(p.steps)};for(let g of f)b[g.id]=m(g.steps);let h=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((g)=>({id:g.id,scope:g.kind||"zone",label:g.label,parent:g.in||null})),blocks:a,parts:n,items:s,owner:e,flows:d,links:r.map(({key:g,...x})=>x),spine:p,paths:f,walks:b,callouts:(t.notes||[]).map((g)=>g.link?{block:null,link:[g.link.from,g.link.to],text:g.text,source:null}:{block:e[g.on],text:g.text,source:g.on}),lanes:[h.main||Te[0],h.background||Te[1],h.control||Te[2]],start:t.start||null}}var yn=0;class ze{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=sn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++yn,this.st={layout:null,stack:!1,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?xn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((a)=>{this.markReady=a}),this.interactions(),Oe.add(this),fn(),this.ro=new ResizeObserver(()=>{let a=this.canvas.getBoundingClientRect(),i=`${Math.round(a.width)}x${s.dialog?Math.round(a.height):0}`;if(i===this.sized)return;this.sized=i,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),gn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=de(t.blocks),this.F=de(t.frames),this.P=de(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return ln[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(le.has(t.kind))return Ye[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return le.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=rn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(it(t.name,this.ty.name)+e.g,this.o.compact?0:it(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>it(s,this.ty.name)))+e.g+e.l+e.r+4}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,a=ot(t.name,n-s.g,this.ty.name),i=this.o.compact?[]:ot(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),o=this.unbuilt(t)||!this.o.compact&&(this.tagOf(t)||t.kind==="log")?26:0,d=this.o.compact?[]:this.stripOf(t),r=this.o.compact?[]:this.heapOf(t).map((l)=>{let c=this.shapeOf(l);return{m:l,lines:ot(c&&c.role?c.role:this.labelOf(l),e-76,this.T.heap)}}),u=r.reduce((l,c)=>l+Math.max(46,c.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:a,role:i,foot:o,strip:d,heaps:r,h:s.t+a.length*this.ty.name.lh+4+i.length*this.T.role.lh+(d.length?44:0)+(u?u+6:0)+o+s.b}}heapOf(t){return Xe.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!Xe.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,a)=>a===e.path.findIndex((i)=>e.depth[i]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((a,i)=>{if(a.from===a.to){s.push(i);return}let o=this.linkFor(a.from,a.to,!0);if(o>=0){(e[o]=e[o]||[]).push(i);return}let d=this.linkFor(a.to,a.from,!0);if(d>=0){n.push({i,link:d});return}s.push(i)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,a=(o,d)=>{let r=n.map((u,l)=>u.from===o&&u.to===d?l:-1).filter((u)=>u>=0);return r.find((u)=>n[u].kind==="sync")??r[0]??-1},i=a(t,e);return i>=0||s?i:a(e,t)}rowsOf(t,e,s){let n=t.map((a)=>{let i=a.text?pn(a.text,s||this.L.labelW,e):[],o=(i.length?Math.max(...i.map((d)=>it(d,e))):0)+(a.n!=null?28:0);return{...a,lines:i,w:o,h:Math.max(a.n!=null?22:0,i.length*e.lh)}});return{rows:n,w:Math.max(...n.map((a)=>a.w))+8,h:n.reduce((a,i)=>a+i.h,0)+(n.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((v,E)=>{for(let C of[v.from,v.to])if(!Object.hasOwn(n,C))n[C]=E});let a={};t.links.forEach((v,E)=>{for(let C of[v.from,v.to])if(!Object.hasOwn(a,C))a[C]=E});let i=new Set(Object.keys(n)),o=t.spine.steps.length>0,d=(v)=>t.links.filter((E)=>E.from===v||E.to===v).map((E)=>E.from===v?E.to:E.from),r={};for(let v of t.blocks){let E=t.links.filter((C)=>C.from===v.id||C.to===v.id);if(v.lane)r[v.id]=nn[v.lane];else if(i.has(v.id)||E.some((C)=>C.kind==="sync"&&i.has(C.from===v.id?C.to:C.from)))r[v.id]=0;else if(E.length&&E.every((C)=>C.kind==="control")||v.medium==="keys")r[v.id]=2;else r[v.id]=o?1:0}let u=(v)=>{let E=v.frame&&this.F[v.frame];return!E?null:E.scope==="process"?E.parent:E.id},l=[],c=null;for(let v of t.blocks){let E=u(v);if(!E){if(!c)c={id:null,list:[]},l.push(c);c.list.push(v);continue}c=null;let C=l.find((B)=>B.id===E);if(!C)C={id:E,list:[]},l.push(C);C.list.push(v)}let p=(v)=>Math.min(99,...v.map((E)=>n[E.id]??99)),f={},m=0;for(let v of l){let E=v.id&&this.F[v.id],C=E&&E.scope==="machine"?[...t.frames.filter((B)=>B.scope==="process"&&B.parent===E.id).map((B,I)=>({list:v.list.filter((Z)=>Z.frame===B.id),i:I})).filter((B)=>B.list.length).sort((B,I)=>p(B.list)-p(I.list)||B.i-I.i).map((B)=>B.list),v.list.filter((B)=>B.frame===E.id)].filter((B)=>B.length):[v.list];for(let B of C){let I={},Z=new Set;for(let Q of[0,1,2]){let Wt=0;for(let pt of B.filter((ct)=>r[ct.id]===Q)){let ct=d(pt.id).filter((Mt)=>Object.hasOwn(I,Mt)).map((Mt)=>I[Mt]),ut=Q===0||!ct.length?Wt:Math.min(...ct),$t=ut;for(let Mt=0;Mt<99;Mt++){let Ee=[ut+Mt,ut-Mt].find((Kt)=>Kt>=0&&!Z.has(`${Q},${Kt}`));if(Ee!=null){$t=Ee;break}}Z.add(`${Q},${$t}`),I[pt.id]=$t,Wt=$t+1}}let nt=Math.max(...Object.values(I))+1;for(let Q of B)f[Q.id]=m+I[Q.id];m+=nt}}let b={};for(let v of t.blocks)b[v.id]=e?[r[v.id]&&!this.st.stack?1:0,f[v.id]]:[f[v.id],r[v.id]];let h=(v)=>{let E=[...new Set(t.blocks.map((C)=>b[C.id][v]))].sort((C,B)=>C-B);return Object.fromEntries(E.map((C,B)=>[C,B]))},g=h(0),x=h(1),S={},L={};for(let v of t.blocks)S[v.id]=g[b[v.id][0]],L[v.id]=x[b[v.id][1]];let A=Object.keys(g).length,z=Object.keys(x).length,j=Object.fromEntries(Object.entries(x).map(([v,E])=>[E,Number(v)])),k=Object.fromEntries(Object.entries(g).map(([v,E])=>[E,Number(v)])),w=(v)=>[r[v],n[v]??99,a[v]??99,this.K[v].index],M=(v,E)=>{let C=w(v),B=w(E);for(let I=0;I<C.length;I++)if(C[I]!==B[I])return C[I]-B[I];return 0},R={};for(let v of t.blocks)(R[`${S[v.id]},${L[v.id]}`]=R[`${S[v.id]},${L[v.id]}`]||[]).push(v.id);for(let v of Object.keys(R))R[v].sort(M);let T=Array(A).fill(e?this.L.phone:this.L.minW);for(let v of t.blocks)T[S[v.id]]=Math.max(T[S[v.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(v))),Math.ceil(this.wordW(v)));let D={},H={};for(let v of t.blocks)D[v.id]=this.blockText(v,T[S[v.id]]),H[v.id]=D[v.id].h;this.SM=this.spineMap();let _=(v,E)=>{let C=null;return t.links.forEach((B,I)=>{if(B.from===v&&B.to===E||B.from===E&&B.to===v){let Z=this.linkLabel(I);if(Z)C=!C||Z.w>C.w?Z:C}}),C},V=(v,E)=>{let C=null;for(let B of this.SM.rails){let I=t.links[B.link];if(I.from===v&&I.to===E||I.from===E&&I.to===v){let Z=this.rowsOf([{n:B.i,text:t.spine.steps[B.i].say,tone:"marker"}],this.T.step);C=!C||Z.w>C.w?Z:C}}return C},[U,O]=e?this.L.phoneGutter:this.L.gutter,q=Array(Math.max(0,A-1)).fill(U),lt=Array(Math.max(0,z-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),xt={},Tt=(v)=>{let E=v.frame&&this.F[v.frame];return!E?[]:E.parent?[E.id,E.parent]:[E.id]},Lt=(v,E)=>{let C=Tt(v),B=Tt(E);return(C.filter((I)=>!B.includes(I)).length+B.filter((I)=>!C.includes(I)).length)*this.L.frame},st=(v,E)=>t.links.some((C,B)=>(C.from===v&&C.to===E||C.from===E&&C.to===v)&&[...this.SM.on[B]||[],...this.SM.rails.filter((I)=>I.link===B).map((I)=>I.i)].some((I)=>t.spine.steps[I].waitsFor));if(!s)for(let v of t.blocks)for(let E of t.blocks){if(v.id>=E.id)continue;let C=_(v.id,E.id),B=V(v.id,E.id);if(!C&&!B)continue;let I=Math.max(C?C.w:0,B?B.w:0),Z=Math.max(C?C.h:0,B?B.h:0),nt=Lt(v,E)+(st(v.id,E.id)?36:0);if(L[v.id]===L[E.id]&&Math.abs(S[v.id]-S[E.id])===1){let Q=Math.min(S[v.id],S[E.id]);q[Q]=Rt(Math.max(q[Q],I+18+nt),U,O+nt)}if(S[v.id]===S[E.id]&&Math.abs(L[v.id]-L[E.id])===1){let Q=Math.min(L[v.id],L[E.id]);lt[Q]=Rt(Math.max(lt[Q],Z+20+nt),lt[Q],130+nt)}if(S[v.id]===S[E.id]&&L[v.id]===L[E.id]){let Q=R[`${S[v.id]},${L[v.id]}`],Wt=Q.indexOf(v.id),pt=Q.indexOf(E.id);if(Math.abs(Wt-pt)===1)xt[Q[Math.max(Wt,pt)]]=Math.max(xt[Q[Math.max(Wt,pt)]]||0,Z+16)}}if(!s)for(let v of this.SM.free){let E=t.spine.steps[v];if(!E.waitsFor)continue;if(L[E.from]===L[E.to]&&Math.abs(S[E.from]-S[E.to])===1){let C=Math.min(S[E.from],S[E.to]);q[C]=Math.max(q[C],(this.waitSize(E.waitsFor,80).w+14)/0.7)}if(S[E.from]===S[E.to]&&Math.abs(L[E.from]-L[E.to])===1){let C=Math.min(L[E.from],L[E.to]);lt[C]=Math.max(lt[C],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let Ft=(v,E)=>E===0?0:Math.max(this.L.stack,xt[v]||0),Dt=(v)=>v.reduce((E,C,B)=>E+H[C]+Ft(C,B),0),It={};for(let v of Object.values(R)){let E=0;v.forEach((C,B)=>{E+=Ft(C,B),It[C]=E,E+=H[C]})}for(let v of Object.values(R)){let E=v[0];if(this.K[E].kind!=="service")continue;let C=d(E).filter((B)=>L[B]===L[E]&&S[B]!==S[E]&&this.K[R[`${S[B]},${L[B]}`][0]].kind!=="service").map((B)=>It[B]+Math.min(H[B],80));H[E]=Math.max(H[E],...C)}let kt=Array(z).fill(0);for(let[v,E]of Object.entries(R)){let C=Number(v.split(",")[1]);kt[C]=Math.max(kt[C],Dt(E))}let Nt=o&&!s&&new Set(Object.values(e?k:j)).size>1,_t=this.L.margin+(!e&&Nt?this.L.lane:0),jt=[],ee=_t;for(let v=0;v<A;v++)jt[v]=ee,ee+=T[v]+(v<A-1?q[v]:0);let qt=ee,Pt=qt-_t,Gt=s?[]:ot(t.thesis,Math.max(Pt,300),this.ty.thesis),Ht=this.L.margin,Ct=Ht+Gt.length*this.ty.thesis.lh,Bt=Ct+(s?14:e&&Nt?64:50),Zt=[],se=Bt;for(let v=0;v<z;v++)Zt[v]=se,se+=kt[v]+(v<z-1?lt[v]:0);let ce=se,yt={};for(let[v,E]of Object.entries(R)){let[C,B]=v.split(",").map(Number),I=Zt[B];E.forEach((Z,nt)=>{I+=Ft(Z,nt),yt[Z]={x:jt[C],y:I,w:T[C],h:H[Z]},I+=H[Z]})}let be=(v,E)=>{let C=v.map((Q)=>yt[Q]),B=Math.min(...C.map((Q)=>Q.x)),I=Math.min(...C.map((Q)=>Q.y)),Z=Math.max(...C.map((Q)=>Q.x+Q.w)),nt=Math.max(...v.map((Q)=>yt[Q].y+yt[Q].h+(this.sil(this.K[Q])==="chip"?8:0)));return{x:B-E,y:I-E,w:Z-B+E*2,h:nt-I+E*2}},we=(v)=>{let E=Math.min(...v.map((B)=>B.x)),C=Math.min(...v.map((B)=>B.y));return{x:E,y:C,w:Math.max(...v.map((B)=>B.x+B.w))-E,h:Math.max(...v.map((B)=>B.y+B.h))-C}},At=[],Yt={};for(let v of t.frames){if(v.scope==="machine")continue;let E=t.blocks.filter((B)=>B.frame===v.id).map((B)=>B.id);if(!E.length)continue;let C=be(E,this.L.frame);if(v.scope==="process")Yt[v.id]=C;At.push({f:v,rect:C})}for(let v of t.frames.filter((E)=>E.scope==="machine")){let E=t.blocks.filter((B)=>B.frame===v.id).map((B)=>B.id),C=[...E.length?[be(E,this.L.frame)]:[],...t.frames.filter((B)=>B.parent===v.id&&Yt[B.id]).map((B)=>at(Yt[B.id],this.L.inset))];if(C.length)At.push({f:v,rect:we(C)})}At.sort((v,E)=>(v.f.scope==="machine"?0:1)-(E.f.scope==="machine"?0:1));let ne=[...t.blocks.map((v)=>at(yt[v.id],v.critical&&!s?14:2)),...t.blocks.map((v)=>this.marksZone(v.id,yt[v.id])).filter(Boolean),{x:_t,y:Ht,w:Pt,h:Ct-Ht+8}],Xt=[...ne];for(let v of At){let E=it(v.f.label,this.ty.frame)+10,C=this.ty.frame.lh+2,B=v.rect,I={x:B.x+14,y:B.y-C/2,w:E,h:C},Z={x:B.x+14,y:B.y+B.h-C/2,w:E,h:C},nt=v.f.scope==="process"?[Z,{...Z,x:B.x+B.w-14-E},I]:[I,{...I,x:B.x+B.w-14-E}],Q=(ct)=>Xt.filter((ut)=>ke(at(ct,2),ut)),Wt=(ct)=>!Q(ct).length,pt=nt.find(Wt);if(!pt&&v.f.scope!=="process"){let ct={...I,y:Math.min(...Q(I).map(($t)=>$t.y))-C-3},ut=ct.y+C/2;if(B.y-ut<=40&&Wt(ct))pt=ct,v.rect={...B,y:ut,h:B.h+B.y-ut}}if(!pt&&s){v.label=null;continue}if(!pt)pt=[...nt,Z,{...Z,x:B.x+B.w-14-E}].map((ct)=>[ct,Xt.reduce((ut,$t)=>ut+ke(ct,$t),0)]).sort((ct,ut)=>ct[1]-ut[1])[0][0];v.label=pt,Xt.push(at(pt,3))}let $=[];if(Nt&&e)for(let v=0;v<A;v++){let E=t.blocks.filter((B)=>S[B.id]===v).map((B)=>r[B.id]),C=k[v]===0?t.lanes[0]:E.every((B)=>B===2)?t.lanes[2]:t.lanes[1];$.push({text:C,x:jt[v],y:Bt-40,w:T[v],vertical:!1})}else if(Nt)for(let v=0;v<z;v++)$.push({text:t.lanes[j[v]],x:this.L.margin-6,y:Zt[v],h:kt[v],vertical:!0});let P=[...Object.values(yt),...At.flatMap((v)=>v.label?[v.rect,v.label]:[v.rect]),...Gt.length?[{x:_t,y:Ht,w:Math.max(Pt,...Gt.map((v)=>it(v,this.ty.thesis)+6)),h:Ct-Ht}]:[]],W=we(P),G=[jt[0]-40,...jt.slice(0,-1).map((v,E)=>v+T[E]+q[E]/2),qt+40],F=[Bt-26,...Zt.slice(0,-1).map((v,E)=>v+kt[E]+lt[E]/2),ce+40];return{box:yt,text:D,frames:At,lanes:$,thesis:{x:_t,y:Ht,lines:Gt,w:Pt},vg:G,hg:F,ext:W,colX:jt,colW:T,rowY:Zt,rowH:kt,gx:S,gy:L,col:f,fixed:ne}}route(){let t=this.G,e=this.B,s=ts(t.box,t.vg,t.hg,t.frames.map((u)=>u.label).filter(Boolean)),n=e.links.map((u,l)=>l).sort((u,l)=>(this.SM.on[l]?1:0)-(this.SM.on[u]?1:0)||(this.rec.has(u)?1:0)-(this.rec.has(l)?1:0)||(e.links[u].kind==="sync"?0:1)-(e.links[l].kind==="sync"?0:1)||u-l),a=[],i=[],o={};for(let u of n){let l=e.links[u],c=s(l.from,l.to,a),p=[l.from,l.to].sort().join("|"),f=o[p]=(o[p]||0)+1;if(f>1&&c.straight){let m=(f%2===0?1:-1)*Math.ceil((f-1)/2)*10,b=c.pts[0][1]===c.pts[1][1]?1:0;for(let h of c.pts)h[b]+=m}i[u]=c,a.push(c.pts)}es(i),this.spread(i);let d=[...i.filter(Boolean).map((u)=>u.pts),...this.SM.rails.map((u)=>Ae([...i[u.link].pts].reverse(),-13))],r=(u)=>d.some((l)=>this.crossesRect(l,at(u,3)));for(let u of t.frames){let l=u.label;if(!l||!r(l))continue;let c=[...t.fixed,...t.frames.filter((b)=>b!==u&&b.label).map((b)=>at(b.label,3))],p=(b)=>!r(b)&&c.every((h)=>!ke(b,h)),m=[...new Set([l.y,u.rect.y-l.h/2,u.rect.y+u.rect.h-l.h/2])].flatMap((b)=>Array.from({length:Math.max(0,Math.floor((u.rect.w-l.w-28)/12)+1)},(h,g)=>({...l,x:u.rect.x+14+g*12,y:b}))).find(p);if(m)Object.assign(l,m)}this.go=s,this.taken=a,this.routes=i}spread(t){let e=new Map,s=this.B;t.forEach((a,i)=>{if(!a||a.loose)return;let o=s.links[i];[[0,o.from],[a.pts.length-1,o.to]].forEach(([d,r])=>{let u=a.pts[d],l=this.G.box[r],c=Math.abs(u[0]-l.x)<1?"l":Math.abs(u[0]-l.x-l.w)<1?"r":Math.abs(u[1]-l.y)<1?"t":"b",p=`${r}:${c}`;if(!e.has(p))e.set(p,[]);e.get(p).push({r:a,pi:d,ax:c==="l"||c==="r"?1:0,bx:l})})});let n=(a,i)=>{if(a.r.straight)for(let o of a.r.pts)o[a.ax]+=i;else{a.r.pts[a.pi][a.ax]+=i;let o=a.pi===0?1:a.pi-1;a.r.pts[o][a.ax]+=i}};for(let a of e.values()){if(a.length<2)continue;a.sort((i,o)=>i.r.pts[i.pi][i.ax]-o.r.pts[o.pi][o.ax]);for(let i=1;i<a.length;i++){let o=a[i-1].r.pts[a[i-1].pi][a[i-1].ax],d=a[i],r=d.r.pts[d.pi][d.ax];if(r-o>=16)continue;let u=d.ax===1?d.bx.y+d.bx.h-8:d.bx.x+d.bx.w-8;n(d,Math.min(o+16,u)-r)}}for(let[a,i]of e){if(!a.endsWith(":t"))continue;let o=i[0].bx,d=this.marksZone(a.slice(0,-2),o);if(!d)continue;let r=d.x-10;for(let u of[...i].sort((l,c)=>c.r.pts[c.pi][0]-l.r.pts[l.pi][0])){let l=u.r.pts[u.pi][0];if(l<=r){r=l-16;continue}if(r<o.x+8)break;n(u,r-l),r-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>at(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,a]=t[s],[i,o]=t[s+1];if(Math.max(n,i)>e.x&&Math.min(n,i)<e.x+e.w&&Math.max(a,o)>e.y&&Math.min(a,o)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[a,i]of Object.entries(e||{}))if(i!=null)n.setAttribute(a,i);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,a,i,o){let d=this.el("text",{x:e,y:s,"font-size":a.size,"font-weight":a.weight,class:`${a.sans?"t-sans ":""}${i||""}`,"text-anchor":o||"start"},t);return n.forEach((r,u)=>{let l=this.el("tspan",{x:e,dy:u===0?0:a.lh},d);l.textContent=r}),d}render(){this.G=this.arrange(),this.route();let t=this.G;this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let a=this.el("g",{class:"overview"},this.svg);this.layers={ov:a,frames:this.el("g",{},a),lanes:this.el("g",{class:"lanes"},a),links:this.el("g",{},a),captions:this.el("g",{},a),spineRing:this.el("g",{class:"spine"},a),pathRing:this.el("g",{},a),blocks:this.el("g",{},a),spine:this.el("g",{class:"spine"},a),labels:this.el("g",{},a),notes:this.el("g",{},a),path:this.el("g",{class:"pathlayer"},a),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let i of this.B.blocks)this.drawBlock(i);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,a)=>{if(n&&!this.rec.has(a))for(let[i,o]of n.pts)t.push({x:i-6,y:o-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=bt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((a)=>it(a,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=on[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=bt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let a=t.label;if(a)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),a.x+5,a.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),a=it(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],i=this.text(this.layers.lanes,t.x,s,a,this.T.lane,"t-caps t-ink3","middle");i.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),i.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(c,p,f)=>this.R(c,p,f),s=(c)=>this.O(c);return{gear:(c,p,f,m)=>{e("k-ink2",t.circle(p,f,m*2,s({strokeWidth:1.6})),c),e("k-ink2",t.circle(p,f,m*0.8,s({strokeWidth:1.3})),c);for(let b=0;b<8;b++){let h=b*Math.PI/4;e("k-ink2",t.line(p+Math.cos(h)*m,f+Math.sin(h)*m,p+Math.cos(h)*(m+4),f+Math.sin(h)*(m+4),s({strokeWidth:2,roughness:0.6})),c)}},person:(c,p,f,m,b)=>{let h=b||"k-ink2";e(h,t.circle(p,f,16*m,s({strokeWidth:1.6})),c),e(h,t.line(p,f+8*m,p,f+30*m,s({strokeWidth:1.6})),c),e(h,t.line(p-11*m,f+16*m,p+11*m,f+16*m,s({strokeWidth:1.6})),c),e(h,t.line(p,f+30*m,p-9*m,f+44*m,s({strokeWidth:1.6})),c),e(h,t.line(p,f+30*m,p+9*m,f+44*m,s({strokeWidth:1.6})),c)},key:(c,p,f,m,b)=>{let h=b||"k-ink2";e(h,t.circle(p,f,34*m,s({strokeWidth:1.8})),c),e(h,t.circle(p,f,10*m,s({strokeWidth:1.4})),c),e(h,t.line(p+17*m,f,p+78*m,f,s({strokeWidth:2})),c),e(h,t.line(p+60*m,f,p+60*m,f+13*m,s({strokeWidth:2})),c),e(h,t.line(p+72*m,f,p+72*m,f+10*m,s({strokeWidth:2})),c)},cycle:(c,p,f,m,b,h)=>{let g=b||"k-ink2",x=h||1.8,S=-0.3,L=Math.PI*1.65,A=(R)=>[p+Math.cos(R)*m,f+Math.sin(R)*m],[z,j]=A(-0.3),[k,w]=A(L);e(g,t.path(`M ${z} ${j} A ${m} ${m} 0 1 1 ${k} ${w}`,s({strokeWidth:x})),c);let M=Math.atan2(Math.cos(L),-Math.sin(L));e(g,t.line(k,w,k-Math.cos(M-0.5)*7,w-Math.sin(M-0.5)*7,s({strokeWidth:x})),c),e(g,t.line(k,w,k-Math.cos(M+0.5)*7,w-Math.sin(M+0.5)*7,s({strokeWidth:x})),c)},plug:(c,p,f)=>{e("k-ink2",t.rectangle(p-8,f-4,16,12,s({strokeWidth:1.6})),c),e("k-ink2",t.line(p-4,f-4,p-4,f-11,s({strokeWidth:1.8})),c),e("k-ink2",t.line(p+4,f-4,p+4,f-11,s({strokeWidth:1.8})),c),e("k-ink2",t.line(p,f+8,p,f+14,s({strokeWidth:1.6})),c)},shield:(c,p,f)=>e("k-ink2",t.path(`M ${p} ${f-9} L ${p+8} ${f-6} L ${p+7} ${f+3} Q ${p+4} ${f+8} ${p} ${f+10} Q ${p-4} ${f+8} ${p-7} ${f+3} L ${p-8} ${f-6} Z`,s({strokeWidth:1.5})),c),prompt:(c,p,f)=>{e("k-ink2",t.linearPath([[p-7,f-5],[p-1,f],[p-7,f+5]],s({strokeWidth:1.6})),c),e("k-ink2",t.line(p+1,f+6,p+8,f+6,s({strokeWidth:1.6})),c)},sheet:(c,p,f)=>{e("k-ink2",t.polygon([[p-7,f-9],[p+3,f-9],[p+7,f-5],[p+7,f+9],[p-7,f+9]],s({strokeWidth:1.4})),c)}}}glyph(t,e,s,n,a,i){let o=this.rc,d=i||"k-ink2",r=a/44,u=Math.max(1.1,1.7*Math.min(1,r*1.15)),l=(k)=>this.O({strokeWidth:u,roughness:0.7,bowing:0.6,...k}),c=(k)=>s+k*r,p=(k)=>n+k*r,f=(k)=>this.R(d,k,e),m=(k,w,M,R,T)=>f(o.line(c(k),p(w),c(M),p(R),l(T))),b=(k,w)=>f(o.linearPath(k.map(([M,R])=>[c(M),p(R)]),l(w))),h=(k,w)=>f(o.polygon(k.map(([M,R])=>[c(M),p(R)]),l(w))),g=(k,w,M,R)=>f(o.circle(c(k),p(w),M*r,l(R))),x=(k,w,M,R,T)=>f(o.rectangle(c(k),p(w),M*r,R*r,l(T))),S=(k,w,M,R,T)=>f(o.ellipse(c(k),p(w),M*r,R*r,l(T))),L=(k,w)=>f(o.path(k.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,(M,R,T)=>`${c(+R)} ${p(+T)}`),l(w))),A=(k,w,M)=>{b([[k-Math.cos(M-0.55)*6,w-Math.sin(M-0.55)*6],[k,w],[k-Math.cos(M+0.55)*6,w-Math.sin(M+0.55)*6]])},z=(k,w,M,R)=>{m(k,w,M,R),A(M,R,Math.atan2(R-w,M-k))},j={relay:()=>{m(-20,-7,20,-7),m(-20,7,20,7),z(-14,-1,10,-1),z(14,13,-10,13),b([[-20,-15],[-20,15]]),b([[20,-15],[20,15]])},gate:()=>{m(-20,20,20,20),m(0,2,0,20,{strokeWidth:u*1.4}),g(0,-2,9),m(4,-2,22,-2),m(-2,2,-11,17),m(-2,-6,-11,-21),x(-6,16,12,4)},router:()=>{m(-21,0,-6,0),z(-6,0,18,-15),z(-6,0,20,0),z(-6,0,18,15),g(-6,0,5)},guard:()=>{h([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),b([[-7,0],[-2,6],[8,-7]],{strokeWidth:u*1.3})},queue:()=>{for(let k of[-13,0,13])m(-21,k+6,8,k+6,{strokeWidth:u*0.7}),x(-19,k-4,7,8),x(-9,k-4,7,8);m(12,-19,12,19,{strokeWidth:u*1.6}),z(13,0,22,0)},pool:()=>{x(-12,-19,30,22),x(-16,-12,30,22),x(-20,-5,30,22),g(-5,6,8),m(-5,1,-5,6),m(-5,6,-1,8)},log:()=>{for(let k=0;k<4;k++)x(-21+k*10,-3,9,12);m(19,-3,19,9,{strokeLineDash:[2,3]}),z(14,-20,14,-7)},recovery:()=>{S(0,-2,16,6),m(-8,-2,-8,8),m(8,-2,8,8),L("M -8,8 Q 0,12 8,8"),L("M 13,-14 A 18 18 0 1 1 -14,-13"),A(-14,-13,-2.3)},handoff:()=>{x(-22,-9,14,18,{strokeLineDash:[4,3]}),x(8,-9,14,18),z(-6,0,6,0),h([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{L("M -21,0 Q 0,-20 21,0"),L("M -21,0 Q 0,20 21,0"),g(0,0,13),g(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{g(-10,0,18),g(-10,0,6),m(-1,0,21,0),m(15,0,15,7),m(20,0,20,5)},budget:()=>{L("M -19,8 A 19 19 0 0 1 19,8");for(let k of[-160,-125,-90,-55,-20]){let w=k*Math.PI/180;m(Math.cos(w)*15,8+Math.sin(w)*15,Math.cos(w)*19,8+Math.sin(w)*19)}z(0,8,11,-5),m(-21,13,21,13)},timer:()=>{g(0,0,38),m(0,0,0,-12),m(0,0,9,5);for(let[k,w]of[[0,-16],[16,0],[0,16],[-16,0]])m(k*0.85,w*0.85,k,w)},uploader:()=>{L("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),z(0,20,0,-6),m(-12,20,12,20)},codec:()=>{L("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),L("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),m(-3,-3,3,-3),m(-3,4,3,4)},compactor:()=>{for(let k of[-9,0,9])m(-6,k,6,k,{strokeWidth:u*1.3});z(-21,0,-10,0),z(21,0,10,0),m(-21,-14,-21,14),m(21,-14,21,14)},sweeper:()=>{m(16,-20,-2,4,{strokeWidth:u*1.3}),h([[-2,2],[5,8],[-6,20],[-18,12]]);for(let k of[0.3,0.6])m(-2+7*k,2+6*k,-18+18*k,12+8*k);g(12,16,2.5),g(18,12,2)},cache:()=>{h([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{g(0,0,36),m(-6,-9,-6,4,{strokeWidth:u*1.5}),m(6,-9,6,4,{strokeWidth:u*1.5}),m(0,10,0,16)},ui:()=>{x(-21,-15,42,30),m(-21,-7,21,-7);for(let k=0;k<3;k++)g(-16+k*6,-11,3);x(-15,-2,14,11),m(4,0,15,0),m(4,6,12,6)},tool:()=>{x(-21,-15,42,30),b([[-13,-6],[-5,0],[-13,6]],{strokeWidth:u*1.3}),m(-1,7,11,7,{strokeWidth:u*1.3})},docs:()=>{h([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),b([[6,-20],[6,-11],[15,-11]]);for(let k of[-4,3,10])m(-8,k,9,k,{strokeWidth:u*0.8})},sdk:()=>{h([[-15,-6],[5,-6],[5,16],[-15,16]]),h([[-15,-6],[-6,-16],[14,-16],[5,-6]]),h([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{g(0,0,22),g(0,0,8);for(let k=0;k<8;k++){let w=k*Math.PI/4;m(Math.cos(w)*11,Math.sin(w)*11,Math.cos(w)*16,Math.sin(w)*16,{strokeWidth:u*1.4})}}};(j[t]||j.module)()}storeGlyph(t,e,s,n,a,i){let o=a/44,d={x:s-20*o,y:n-16*o,w:40*o,h:30*o},r=Ye[t]||"pages";if(r==="key"){this.glyph("keys",e,s,n,a,i);return}this.outline(r,e,d,{cls:i||"k-ink2",strokeWidth:Math.max(1.1,1.6*o),roughness:0.7,mini:o})}outline(t,e,s,n){let a=this.rc,i=(h,g)=>this.R(h,g,e),{mini:o,cls:d,...r}=n,u=(h)=>this.O({...r,...h}),{x:l,y:c,w:p,h:f}=s,m=d||"k-ink",b=o||1;if(t==="cylinder"){let h=10*b;i(m,a.ellipse(l+p/2,c+h,p,h*2,u())),i(m,a.line(l,c+h,l,c+f-h,u())),i(m,a.line(l+p,c+h,l+p,c+f-h,u())),i(m,a.path(`M ${l} ${c+f-h} A ${p/2} ${h} 0 0 0 ${l+p} ${c+f-h}`,u()));return}if(t==="bucket"){let h=13*b,g=Math.min(16*b,p*0.08);i(m,a.ellipse(l+p/2,c+h,p,h*2,u())),i(m,a.line(l,c+h,l+g,c+f,u())),i(m,a.line(l+p,c+h,l+p-g,c+f,u())),i(m,a.path(`M ${l+g} ${c+f} Q ${l+p/2} ${c+f+9*b} ${l+p-g} ${c+f}`,u()));return}if(t==="key"||t==="external"){let h=12*b;i(m,a.path(`M ${l+h} ${c} L ${l+p-h} ${c} Q ${l+p} ${c} ${l+p} ${c+h} L ${l+p} ${c+f-h} Q ${l+p} ${c+f} ${l+p-h} ${c+f} L ${l+h} ${c+f} Q ${l} ${c+f} ${l} ${c+f-h} L ${l} ${c+h} Q ${l} ${c} ${l+h} ${c} Z`,u()));return}if(t==="page"){i(m,a.polygon([[l,c],[l+p-18,c],[l+p,c+18],[l+p,c+f],[l,c+f]],u())),i(m,a.polygon([[l+p-18,c],[l+p-18,c+18],[l+p,c+18]],u({strokeWidth:1.4})));return}if(i(m,a.rectangle(l,c,p,f,u())),t==="service")i(m,a.line(l+6,c+4,l+6,c+f-4,u({strokeWidth:1.4})));if(t==="app"){i(m,a.line(l,c+20,l+p,c+20,u({strokeWidth:1.6})));for(let h=0;h<3;h++)i("k-ink2",a.circle(l+13+h*12,c+10,6,u({strokeWidth:1.2})))}if(t==="package")i(m,a.line(l,c+14,l+p,c+14,u({strokeWidth:1.4}))),i("k-ink2",a.line(l+p/2,c,l+p/2,c+14,u({strokeWidth:1.4})));if(t==="pages")i("k-ink3",a.linearPath([[l+6,c],[l+6,c-6],[l+p+6,c-6],[l+p+6,c+f-6],[l+p,c+f-6]],u({strokeWidth:1.3})));if(t==="chip")for(let h=0;h<7;h++){let g=l+(h+0.5)*p/7;i(m,a.line(g,c+f,g,c+f+8*b,u({strokeWidth:1.8*Math.max(b,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],a=n.k,i=this.sil(t),{x:o,y:d,w:r,h:u}=s;this.seed=bt(`block-${t.id}`);let l=!!this.o.compact,c=this.el("g",{class:"block","data-block":t.id,tabindex:l?null:0,role:l?null:"button","aria-label":l?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:o-8,y:d-8,width:r+16,height:u+16},c);let p=this.el("g",{class:"ring"},c);this.R("k-hl",this.rc.rectangle(o-7,d-7,r+14,u+14,this.O({strokeWidth:5,roughness:1.8})),p),this.el("rect",{class:"paper",x:o+2,y:d+2,width:r-4,height:u-4,rx:6},c);let f=this.doodle(),m=this.unbuilt(t),b={strokeWidth:2.3,...m?{strokeLineDash:[9,6],roughness:1.5}:{}};if(i==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(o+9,d+u-15,r-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),c);if(this.outline(i,c,s,b),c.addEventListener("click",(A)=>{if(this.dragMoved)return;A.stopPropagation(),this.pickShape(t.id)}),c.addEventListener("keydown",(A)=>{if(A.key==="Enter"||A.key===" ")A.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:c,box:s},l){if(this.text(c,o+a.l,d+a.t+this.ty.name.size-3,n.name,this.ty.name,""),m)this.pill(c,o+a.l,d+u-a.b-19,t.status,"warn");this.drawBadges(t,c);return}if(i==="actor")f.person(c,o+r-22,d+16,0.62),this.R("k-ink2",this.rc.rectangle(o+r-44,d+22,11,19,this.O({strokeWidth:1.3})),c);if(i==="service")f.gear(c,o+r-21,d+25,7);if(i==="worker")f.cycle(c,o+r-21,d+25,8);if(i==="external")f.plug(c,o+r-21,d+25);if(i==="key")f.key(c,o+r-42,d+28,0.38);if(t.kind==="log")for(let A=0;A<4;A++)this.R("k-ink2",this.rc.rectangle(o+r-a.r-68+A*17,d+u-a.b-15,13,9,this.O({strokeWidth:1.1,roughness:0.7})),c);let h=d+a.t+this.ty.name.size-3;this.text(c,o+a.l,h,n.name,this.ty.name,""),h+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(c,o+a.l,h,n.role,this.T.role,"t-ink2");let g=d+a.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(c,o+a.l,g,n.strip),g+=44;for(let A of n.heaps){let z=Math.max(46,A.lines.length*this.T.heap.lh+18);this.drawHeapIn(c,A,{x:o+10,y:g,w:r-20,h:z}),g+=z+8}let x=this.tagOf(t),S=d+u-a.b-19,L=o+a.l;if(x)L=this.pill(c,L,S,x,"")+6;if(m)this.pill(c,L,S,t.status,"warn");this.drawBadges(t,c)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let a=this.el("g",{class:"strip"},t);n.forEach((i,o)=>{let d=e+16+o*46;if(this.glyph((this.shapeOf(i)||{}).shape||"module",a,d,s+18,30,"k-ink2"),o<n.length-1)this.R("k-ink3",this.rc.line(d+19,s+18,d+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),a)}),this.el("title",{},a).textContent=n.map((i)=>this.labelOf(i)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return it(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,a){let i=this.pillW(n),o=this.el("g",{class:`pill ${a}`},t);return this.el("rect",{x:e,y:s,width:i,height:17,rx:8.5},o),this.text(o,e+7,s+12.5,[n.toUpperCase()],this.T.tag,`t-caps ${a==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+i}markList(t,e,s,n){let a=n.size+9;return t.map((i)=>{let o=i.tone==="ask",d=o?`? ${i.text}`:xe[i.tone]?`${xe[i.tone]} ${i.text}`:i.text,r=it(d,n)+16,u=e-r;return e=u-6,o?{d:i,label:d,ask:o,x:u,y:s-3,w:r,h:27,ty:n}:{d:i,label:d,ask:o,x:u,y:s-a/2+7,w:r,h:a,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((i)=>i.x)),a=Math.min(...s.map((i)=>i.y));return{x:n-4,y:a-3,w:Math.max(...s.map((i)=>i.x+i.w))-n+8,h:Math.max(...s.map((i)=>i.y+i.h))-a+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=at(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let d=this.el("g",{class:"bub"},t);this.el("title",{},d).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(d,e.x,e.y,e.w),this.text(d,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let a={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],i=this.el("g",{class:`bd ${cn[e.d.tone]}`},t);this.el("title",{},i).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},i),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},i);let o=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},i);if(xe[e.d.tone]){let d=this.el("tspan",{class:a},o);d.textContent=xe[e.d.tone];let r=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":a},o);r.textContent=` ${e.d.text}`}else o.setAttribute("class",`t-sans ${a}`),o.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let i=1;i<t.length-1;i++){let[o,d]=t[i-1],[r,u]=t[i],[l,c]=t[i+1],p=Math.hypot(r-o,u-d)||1,f=Math.hypot(l-r,c-u)||1,m=Math.min(s,p/2,f/2);n+=` L ${r-(r-o)/p*m} ${u-(u-d)/p*m} Q ${r} ${u} ${r+(l-r)/f*m} ${u+(c-u)/f*m}`}let a=t[t.length-1];return`${n} L ${a[0]} ${a[1]}`}drawArrow(t,e,s,n,a,i,o){this.R(i,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[d,r]=e[e.length-2],[u,l]=e[e.length-1],c=Math.atan2(l-r,u-d),p=9+s*1.6,f=(h)=>[u-Math.cos(c)*h,l-Math.sin(c)*h],m=(h,g)=>[u-Math.cos(c)*(h+p)+Math.cos(c+Math.PI/2)*g*p*0.5,l-Math.sin(c)*(h+p)+Math.sin(c+Math.PI/2)*g*p*0.5];if(a==="fill"){let[h,g,x]=[f(0),m(0,1),m(0,-1)];this.el("path",{d:`M ${h[0]} ${h[1]} L ${g[0]} ${g[1]} L ${x[0]} ${x[1]} Z`,class:o},t);return}let b=(h)=>{let g=f(h),x=m(h,1),S=m(h,-1);this.R(i,this.rc.linearPath([x,g,S],this.O({strokeWidth:s,roughness:0.6})),t)};if(b(0),a==="double")b(7)}drawAck(){if(this.o.compact)return;this.seed=bt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((g)=>this.SM.on[g].includes(t)),[n,a]=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,i=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]),o=(g)=>{let x=n[0]+(a[0]-n[0])*g,S=n[1]+(a[1]-n[1])*g;return{cx:x,cy:S,bar:i?{x:x-4,y:S-19,w:8,h:38}:{x:x-19,y:S-4,w:38,h:8}}},d=this.obstacles(),r=(g)=>d.reduce((x,S)=>x+ke(at(g.bar,2),S),0),u=[0.3,0.2,0.42,0.12,0.55,0.65].map(o).filter((g)=>this.place.free(at(g.bar,6))),l=[...this.routes.filter(Boolean).map((g)=>g.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],c=(g)=>!l.some((x)=>this.crossesRect(x,g)),p=[this.waitSize(e,140),this.waitSize(e,80)],f=({cx:g,cy:x,bar:S},L)=>(i?[[S.x+S.w+3,x-L.h-3],[S.x+S.w+3,x+3],[S.x-L.w-3,x-L.h-3],[S.x-L.w-3,x+3],[g-L.w/2,S.y-L.h-2],[g-L.w/2,S.y+S.h+2]]:[[S.x+S.w+4,x-L.h/2],[S.x-L.w-4,x-L.h/2],[g+3,S.y-L.h-2],[g+3,S.y+S.h+2]]).map(([A,z])=>({x:A,y:z,w:L.w,h:L.h})),m=[!0,!1].flatMap((g)=>u.flatMap((x)=>p.flatMap((S)=>f(x,S).filter((L)=>this.place.free(L)&&(!g||c(L))).map((L)=>({x,r:L,z:S})))))[0],b=m?m.x:u[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(o).reduce((g,x)=>r(x)<r(g)?x:g);this.place.add(at(b.bar,3)),this.checks[`bar${t}`]=at(b.bar,3);let h=m?{r:m.r,z:m.z}:{r:this.place.around(p[0],at(b.bar,4),l),z:p[0]};if(m)this.place.add(h.r);if(h.r)this.checks[`lab${t}`]=h.r;return{...b,horiz:i,cap:h}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:a,horiz:i,cap:o}=this.bars[t],d=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},d).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:a.x,y:a.y,width:a.w,height:a.h},d),this.R("k-red",this.rc.rectangle(a.x,a.y,a.w,a.h,this.O({strokeWidth:1.8,roughness:0.6})),d);for(let u=1;u<4;u++){let l=u/4;if(i)this.R("k-red",this.rc.line(a.x,a.y+a.h*l-3,a.x+a.w,a.y+a.h*l+3,this.O({strokeWidth:2.2,roughness:0.4})),d);else this.R("k-red",this.rc.line(a.x+a.w*l-3,a.y,a.x+a.w*l+3,a.y+a.h,this.O({strokeWidth:2.2,roughness:0.4})),d)}if(this.el("circle",{cx:i?s:a.x,cy:i?a.y:n,r:4,class:"disc stop"},d),!o.r)return;let r=this.el("g",{class:"ack-lab"},d);this.drawRows(r,o.r,o.z,"plain"),r.querySelectorAll("text").forEach((u)=>u.setAttribute("class","t-red halo")),this.placed.push(o.r)}drawLinks(){let t=this.B,e=Be(this.obstacles());this.place=e,this.placed=[];let s=this.G.frames.map(({rect:r})=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h],[r.x,r.y]]),n=[...this.routes.filter(Boolean).map((r)=>r.pts),...s];this.labEls=[],this.linkEls=[];let a=(r,u,l)=>{let c=e(r,u,l);if(c)this.placed.push(c.r);return c};this.leads=[];let i=(r,u,l)=>{if(!u||!u.leader)return;this.leads.push(u.leader),this.R(`${l||"k-ink3"} lead`,this.rc.line(u.leader[0][0],u.leader[0][1],u.leader[1][0],u.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),r)};this.leader=i,this.railPts={};for(let r of this.SM.rails)this.railPts[r.i]=Ae([...this.routes[r.link].pts].reverse(),-13);this.loosePts={};for(let r of this.SM.free){let u=t.spine.steps[r];if(u.from!==u.to)this.loosePts[r]=this.loose(u.from,u.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((r,u)=>{if(r.waitsFor)this.bars[u]=this.waitBar(u,r.waitsFor)});this.drawCallouts();let o=t.links.map((r,u)=>u).sort((r,u)=>(this.SM.on[u]?1:0)-(this.SM.on[r]?1:0)||(this.rec.has(r)?1:0)-(this.rec.has(u)?1:0)||r-u);for(let r of o){let u=t.links[r],l=this.routes[r],c=!!this.SM.on[r],p=an[u.kind];this.seed=bt(`link-${r}-${u.from}-${u.to}`);let f=this.rec.has(r)&&!c?" rec":"",m=this.el("g",{class:`link${f}`,"data-link":r},this.layers.links);this.drawArrow(m,l.pts,c?2.8:p.sw,c?null:p.dash,c?"fill":p.head,c?"k-marker":p.cls,c?"fh-marker":p.fh),this.linkEls[r]=m;let b=this.linkLabel(r);if(!b)continue;let h=a(b,l.pts,n.filter((x)=>x!==l.pts));if(!h)continue;let g=this.el("g",{class:`lab${f}`,"data-link":r},this.layers.labels);if(i(g,h),this.drawRows(g,h.r,b,c?"spine":"plain",c?(x,S)=>this.wireStep(x,S.n,null):null),c&&u.label){let x=this.rowsOf([{text:u.label}],this.T.link),S=this.el("g",{class:"lab plain gone","data-link":r},this.layers.labels);this.drawRows(S,{x:h.r.x+(h.r.w-x.w)/2,y:h.r.y+(h.r.h-x.h)/2,w:x.w,h:x.h},x,"plain"),this.labEls.push({g:S,i:r,plain:!0})}this.labEls.push({g,i:r,spine:c})}let d=this.layers.spine;for(let r of this.SM.rails){let u=this.railPts[r.i];this.seed=bt(`rail-${r.i}`);let l=this.el("g",{class:"step","data-step":r.i},d);this.drawArrow(l,u,1.6,null,"open","k-marker","fh-marker");let c=this.rowsOf([{n:r.i,text:t.spine.steps[r.i].say,tone:"marker"}],this.T.step),p=a(c,u,n);if(p)i(l,p,"k-marker"),this.drawRows(l,p.r,c,"spine");this.wireStep(l,r.i,null)}for(let r of this.SM.free){let u=t.spine.steps[r],l=this.el("g",{class:"step","data-step":r},d);this.seed=bt(`spine-free-${r}`),this.drawLoose(l,u,t.spine.steps,"marker",!1,this.T.step,r,this.el("g",{class:"step","data-step":r},this.layers.spineRing),e,n),this.wireStep(l,r,null)}}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((o)=>o.from===e&&o.to===t))return this.go(t,e,this.taken);let[n,a]=[t,e].sort(),i=this.go(n,a,this.taken).pts;return{pts:Ae(n===t?i:[...i].reverse(),9)}}drawLoose(t,e,s,n,a,i,o,d,r,u=[]){let l=this.rowsOf([{n:o,text:e.say,tone:n}],i),c=this.el("g",{class:"step","data-step":o}),p=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",f=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let g=this.G.box[e.from],x=this.heapBox(e),S=d||t;if(x){let z=this.el("g",{class:"hl"},S);this.R("k-hl",this.rc.rectangle(x.x-4,x.y-4,x.w+8,x.h+8,this.O({strokeWidth:8,roughness:1.2})),z),this.R(p,this.rc.rectangle(x.x-3,x.y-3,x.w+6,x.h+6,this.O({strokeWidth:2.4,roughness:1.1})),S);let j=r.around(l,{x:g.x,y:x.y,w:g.w,h:g.y+g.h-x.y},u);if(j){let k=(H,_,V,U)=>_<V?[_,V-3]:H>U?[H,U+3]:Array(2).fill((Math.max(H,V)+Math.min(_,U))/2),[w,M]=k(j.x,j.x+j.w,x.x,x.x+x.w),[R,T]=k(j.y,j.y+j.h,x.y,x.y+x.h),D=[[w,R],[M,T]];this.drawArrow(t,D,2,a?[8,6]:null,"fill",p,p.replace("k-","fh-")),this.drawRows(c,j,l,f),this.placed.push(j)}return t.append(c),c}let L=this.el("g",{class:"hl"},S);this.R("k-hl",this.rc.rectangle(g.x-9,g.y-9,g.w+18,g.h+18,this.O({strokeWidth:9,roughness:1.2})),L),this.R(p,this.rc.rectangle(g.x-6,g.y-6,g.w+12,g.h+12,this.O({strokeWidth:2.4,roughness:1.3,...a?{strokeLineDash:[10,7]}:{}})),S);let A=r.around(l,at(g,8),u);if(A)this.drawRows(c,A,l,f),this.placed.push(A);return t.append(c),c}let m=this.loose(e.from,e.to,s),b=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(m.pts),this.O({strokeWidth:12,roughness:0.5})),b),this.drawArrow(this.el("g",{class:"loose"},t),m.pts,2.6,a?[11,8]:null,"fill",p,p.replace("k-","fh-"));let h=r(l,m.pts,[...u,m.pts],u.length>0);if(h)this.leader(c,h,p),this.drawRows(c,h.r,l,f),this.placed.push(h.r);return t.append(c),c}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((a)=>t.at.includes(a)||t.flows.some((i)=>this.flows[i]&&(this.flows[i].from===a||this.flows[i].to===a)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,a){let i=e.y+3;for(let o of s.rows){let d=this.el("g",{},t);this.el("rect",{x:e.x,y:i-2,width:e.w,height:o.h+4,fill:"transparent"},d);let r=e.x+4;if(o.n!=null){let p=o.tone==="red"?" risk":o.tone==="ink2"?" stop":"";this.el("circle",{cx:r+11,cy:i+11,r:11,class:`disc${p}`},d),this.text(d,r+11,i+15.5,[String(o.n+1)],this.T.disc,"t-paper","middle"),r+=28}let u=n==="plain"?"t-ink2":o.tone==="red"?"t-red":o.tone==="ink2"?"t-ink2":"t-marker",l=s.ty.lh,c=o.n!=null&&o.lines.length===1?i+11-l/2:i;if(this.text(d,r,c+s.ty.size-2,o.lines,s.ty,`${u} halo`),a&&o.n!=null)a(d,o);i+=o.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s)=>{let n=ot(s.text,this.st.stack?130:176,this.T.note),a=Math.max(...n.map((r)=>it(r,this.T.note)))+24,i=n.length*this.T.note.lh+18;if(s.link){let[r,u]=s.link.map((f)=>this.B.owner[f]),l=this.B.links.findIndex((f)=>f.from===r&&f.to===u||f.from===u&&f.to===r),c=l>=0&&this.routes[l];if(!c)return;let p=this.place({w:a+8,h:i+8},c.pts,e);if(!p)return;if(this.placed.push(p.r),p.leader)this.R("k-ink3 lead",this.rc.line(p.leader[0][0],p.leader[0][1],p.leader[1][0],p.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,at(p.r,-4),n,s.text);return}let o=this.G.box[s.block];if(!o)return;let d=this.place.around({w:a+8,h:i+8},at(o,2),e,this.extent());if(!d)return;this.placed.push(d),this.drawSticky(this.layers.notes,at(d,-4),n,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((l)=>l.flows)):null;this.litLinks=e?new Set(this.B.links.map((l,c)=>l.flows.some((p)=>s.has(p))?c:-1).filter((l)=>l>=0)):null;for(let l of this.labEls||[]){let c=e&&e.steps.some((f)=>f.from!==f.to&&this.linkFor(f.from,f.to)===l.i),p=!!e&&!this.litLinks.has(l.i);l.g.classList.toggle("gone",l.plain?!e||c||p:l.spine&&!!e||!!c||p)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((l)=>l instanceof Element?this.boxOf(l):l);for(let l of this.labEls||[])if(!l.g.classList.contains("gone"))n.push(this.boxOf(l.g));let a=Be(n),i={};e.steps.forEach((l,c)=>{if(l.from!==l.to){let p=this.linkFor(l.from,l.to);if(p>=0)(i[p]=i[p]||[]).push(c)}});let o=this.routes.filter(Boolean).map((l)=>l.pts),d=e.steps.map((l)=>l.from!==l.to&&this.linkFor(l.from,l.to)<0?this.loose(l.from,l.to,e.steps).pts:null),r=[],u=new Set;e.steps.forEach((l,c)=>{let p=l.risk?"red":l.stop?"ink2":"marker",f=l.from===l.to?-1:this.linkFor(l.from,l.to);this.seed=bt(`path-${e.id}-${c}`);let m=this.el("g",{class:"step","data-step":c},t);if(f<0){let b=this.drawLoose(m,l,e.steps,p,!!l.risk,this.T.step,c,this.el("g",{class:"step","data-step":c},this.layers.pathRing),a,[...o,...d.filter((h,g)=>h&&g!==c)]);if(l.stop){let h=this.boxOf(m);this.octagon(m,h.x-12,h.y+11)}this.wireStep(b,c,e),r.push(b)}else{let b=this.routes[f].pts,h=this.B.links[f].from===l.from?b:[...b].reverse(),g=this.el("g",{class:"hl"},m);this.R("k-hl",this.rc.path(this.arrowPath(h),this.O({strokeWidth:12,roughness:0.5})),g);let x=p==="red"?"k-red":p==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(m,h,2.8,l.risk?[11,8]:null,"fill",x,x.replace("k-","fh-")),l.stop){let S=h.length>2?h[Math.floor(h.length/2)]:[(h[0][0]+h[1][0])/2,(h[0][1]+h[1][1])/2];this.octagon(m,S[0],S[1])}if(!u.has(f)){u.add(f);let S=i[f].map((z)=>{let j=e.steps[z];return{n:z,text:j.say,tone:j.risk?"red":j.stop?"ink2":"marker"}}),L=this.rowsOf(S,this.T.step),A=a(L,b,o,!0);if(A){let z=this.el("g",{class:"step","data-step":c},t);this.leader(z,A,"k-marker"),this.drawRows(z,A.r,L,"spine",(j,k)=>this.wireStep(j,k.n,e)),r.push(z)}}}this.wireStep(m,c,e)}),t.append(...r)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(a,i)=>[e+Math.cos(Math.PI/8+i*Math.PI/4)*10,s+Math.sin(Math.PI/8+i*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((a)=>a.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes, .thesis").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((w)=>this.items[w]),n=new Set(s),a=(w)=>this.items[w]&&this.items[w].type==="component",i=e.frame&&this.F[e.frame]?this.F[e.frame]:null,o=i&&i.scope==="process"?this.B.blocks.filter((w)=>w.id!==t&&w.frame===i.id).map((w)=>w.id):[],d=(w)=>{if(n.has(w))return w;let M=this.blockOf[w];if(!M||M===t)return null;return o.includes(M)?`sib:${M}`:`ghost:${M}`},r=Object.values(this.flows).filter((w)=>n.has(w.from)||n.has(w.to)),u=this.walkFlows(),l=e.kind==="worker",c=(w)=>w.kind!=="control"&&(l||w.critical||w.mode==="sync"),p=r.filter((w)=>n.has(w.to)&&a(w.to)&&!n.has(w.from)&&d(w.from)&&w.kind!=="control"),f=p.filter((w)=>u.has(w.id)).sort((w,M)=>u.get(w.id)-u.get(M.id)),m=p.filter((w)=>w.kind==="sync"),b=[...new Set((f.length?f:m.length?m:p).map((w)=>w.to))],h={},g=(w)=>{h[w]=0;let M=[w];while(M.length){let R=M.shift();for(let T of r){if(T.from!==R||!n.has(T.to)||!a(T.to)||Object.hasOwn(h,T.to)||!c(T))continue;h[T.to]=h[R]+1,M.push(T.to)}}};for(let w of b)if(!Object.hasOwn(h,w))g(w);if(!Object.keys(h).length&&s.some(a))g(s.find(a));let x=(w)=>r.some((M)=>u.has(M.id)&&(M.from===w||M.to===w)),S=Object.keys(h).sort((w,M)=>h[w]-h[M]||(x(M)?1:0)-(x(w)?1:0)||s.indexOf(w)-s.indexOf(M)),L=new Set(S),A={};for(let w of s){if(!a(w)||L.has(w))continue;let M=r.filter((T)=>T.kind==="control"&&(T.from===w&&L.has(T.to)||T.to===w&&L.has(T.from)));if(!M.length)continue;let R=M.map((T)=>T.from===w?T.to:T.from).sort((T,D)=>h[T]-h[D])[0];A[w]=R}let z=s.filter((w)=>this.items[w].type==="store"&&this.items[w].medium==="memory"),j=s.filter((w)=>a(w)&&!L.has(w)&&!A[w]),k=s.filter((w)=>!a(w)&&!z.includes(w));return{b:e,ids:s,mine:n,node:d,touching:r,path:S,depth:h,guards:A,heap:z,rest:j,others:k,sibs:o}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,a=ot(s.label,n,this.T.member),i=this.shapeOf(t),o=i&&i.role?ot(i.role,n,this.T.mrole):[],d=s.status!=="live",r=i&&i.shape==="guard"?20:0;return{name:a,role:o,h:Math.max(78,14+a.length*this.T.member.lh+(o.length?4+o.length*this.T.mrole.lh:0)+(d?20:0)+14+r)}}memberPath(t,e){let{x:s,y:n,w:a,h:i}=e;if(t==="gate")return`M ${s} ${n} L ${s+a} ${n+i*0.12} L ${s+a} ${n+i*0.88} L ${s} ${n+i} Z`;if(t==="relay")return`M ${s} ${n} H ${s+a-16} L ${s+a} ${n+i/2} L ${s+a-16} ${n+i} H ${s} L ${s+8} ${n+i/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+a} V ${n+i-24} Q ${s+a} ${n+i-8} ${s+a/2} ${n+i} Q ${s} ${n+i-8} ${s} ${n+i-24} Z`;let o=t==="watcher"?Math.min(i/2,30):t==="recovery"?18:0;if(!o)return`M ${s} ${n} H ${s+a} V ${n+i} H ${s} Z`;return`M ${s+o} ${n} H ${s+a-o} Q ${s+a} ${n} ${s+a} ${n+o} V ${n+i-o} Q ${s+a} ${n+i} ${s+a-o} ${n+i} H ${s+o} Q ${s} ${n+i} ${s} ${n+i-o} V ${n+o} Q ${s} ${n} ${s+o} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>it(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[a,i]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],o=s==="key"?44:14,d=ot(e.name,n-o-12,this.T.link);return{w:n,h:a+d.length*this.T.link.lh+i,name:d,sil:s,top:a,lead:o}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,a=this.G.box[e],i=le.has(n.kind),o=this.walkFlows(),d={},r={},u=60,l=30,c=ot(n.name,520,this.T.title),p=ot(n.role,560,this.T.role),f=c.length*this.T.title.lh+p.length*this.T.role.lh+50,m=new Map;for(let $ of s.touching){let P=s.node($.from),W=s.node($.to);if(!P||!W||P===W)continue;let G=[P,W].sort().join("|");if(!m.has(G))m.set(G,{a:P,z:W,flows:[],back:!1,nums:[]});let F=m.get(G);if(F.flows.push($),P!==F.a)F.back=!0}for(let[$,P]of o){let W=this.flows[$];if(!W)continue;let G=s.node(W.from),F=s.node(W.to);if(G&&F&&G!==F){let v=m.get([G,F].sort().join("|"));if(v)v.nums.push([P,W]);continue}if(G&&G===F&&G.startsWith("ghost:")){let v=[...m.values()].filter((E)=>(E.a===G||E.z===G)&&E.nums.length).sort((E,C)=>C.flows.filter((B)=>B.critical).length-E.flows.filter((B)=>B.critical).length)[0];if(v)v.nums.push([P,W])}}let b=[...m.values()];for(let $ of b){$.nums.sort((G,F)=>G[0]-F[0]),$.strength=Math.max(...$.flows.map((G)=>G.kind==="control"?0:G.mode==="async"?1:2));let P=$.flows.find((G)=>s.node(G.from)===$.a&&o.has(G.id))||$.flows.find((G)=>s.node(G.from)===$.a)||$.flows[0],W=$.flows.map((G)=>G.label).find(Boolean);if($.size=$.nums.length?this.rowsOf($.nums.map(([G,F])=>({n:G-1,text:F.label||this.walkSteps()[G-1].say,tone:"marker"})),this.T.link,104):W?this.rowsOf([{text:P.label||W}],this.T.link,104):null,P&&s.node(P.from)!==$.a)[$.a,$.z]=[$.z,$.a]}let h=new Set(s.path),g=($)=>$.nums.length>0||[$.a,$.z].some((P)=>s.heap.includes(P)||P.startsWith("sib:"))||h.has($.a)&&h.has($.z)||s.guards[$.a]===$.z||s.guards[$.z]===$.a||(h.has($.a)||h.has($.z))&&s.mine.has($.a)&&s.mine.has($.z);for(let $ of b)$.tier=g($)?0:2;let x=($)=>$.strength*10+$.flows.filter((P)=>P.critical).length;for(let $ of new Set(b.flatMap((P)=>[P.a,P.z]))){if(h.has($)||b.some((W)=>W.tier<2&&(W.a===$||W.z===$)))continue;let P=b.filter((W)=>W.a===$||W.z===$).sort((W,G)=>x(G)-x(W))[0];if(P)P.tier=1}let S=($,P)=>Math.max(0,...b.filter((W)=>W.size&&W.tier<2&&(W.a===$&&W.z===P||W.a===P&&W.z===$)).map((W)=>W.size.w));if(i){let $=s.ids.filter((E)=>this.items[E].type==="store"),P=s.ids.filter((E)=>this.items[E].type!=="store"),W=f;for(let E of $){let C=this.contentsCard(this.items[E]);d[E]={x:0,y:W,w:C.w,h:C.h},r[E]={kind:"card",card:C},W+=C.h+u}let G=Math.max(...$.map((E)=>d[E].w)),F=Math.max(90,...P.map((E)=>Math.max(...$.map((C)=>S(E,C)+30)))),v=f;for(let E of P){let C=this.memberW(E,200),B=this.memberSize(E,C);d[E]={x:G+F,y:v,w:C,h:B.h},r[E]={kind:"member",size:B},v+=B.h+u}}else{let $=[];for(let N of s.path)($[s.depth[N]]=$[s.depth[N]]||[]).push(N);let P={},W={};$.forEach((N,X)=>N.forEach((rt,mt)=>{P[rt]=X,W[rt]=mt}));let G={};for(let[N,X]of Object.entries(s.guards))(G[X]=G[X]||[]).push(N);for(let[N,X]of Object.entries(G)){let rt=P[N],mt=Math.min(...$[rt].map((J)=>W[J])),gt=Math.max(...$[rt].map((J)=>W[J])),Y=mt;X.forEach((J,tt)=>{if(P[J]=rt,tt%2===0)Y-=1,W[J]=Y;else gt+=1,W[J]=gt;$[rt].push(J)})}let F=Object.keys(P),v=$.length,E=$.map((N)=>Math.max(...N.map((X)=>this.memberW(X,196)))),C={};for(let N of F)C[N]=this.memberSize(N,E[P[N]]);let B=[...new Set(F.map((N)=>W[N]))].sort((N,X)=>N-X),I=Object.fromEntries(B.map((N)=>[N,Math.max(...F.filter((X)=>W[X]===N).map((X)=>C[X].h))])),Z=[];for(let N=0;N<v-1;N++){let X=64;for(let rt of $[N])for(let mt of $[N+1])if(W[rt]===W[mt])X=Math.max(X,S(rt,mt)+24);Z[N]=Math.min(X,150)}let nt=[],Q=0;for(let N=0;N<v;N++)nt[N]=Q,Q+=E[N]+(N<v-1?Z[N]:0);let Wt=Q,pt={};B.slice(0,-1).forEach((N,X)=>{let rt=B[X+1],mt=52;for(let gt of F)for(let Y of F)if(W[gt]===N&&W[Y]===rt&&P[gt]===P[Y])mt=Math.max(mt,S(gt,Y)?b.find((J)=>J.a===gt&&J.z===Y||J.a===Y&&J.z===gt).size.h+22:0);pt[N]=Math.min(mt,110)});let ct={},ut=f;B.forEach((N)=>{ct[N]=ut,ut+=I[N]+(pt[N]||0)});for(let N of F){let X=E[P[N]];d[N]={x:nt[P[N]],y:ct[N in W?W[N]:0]+(I[W[N]]-C[N].h)/2,w:X,h:C[N].h},r[N]={kind:"member",size:C[N]}}let $t=ut,Mt=s.heap;if(Mt.length){let N=F.filter((ft)=>b.some((Ot)=>Ot.a===ft&&Mt.includes(Ot.z)||Ot.z===ft&&Mt.includes(Ot.a))).map((ft)=>P[ft]),X=N.length?Math.min(...N):0,rt=N.length?Math.max(...N):v-1;if(rt===X&&v>1)if(rt<v-1)rt+=1;else X-=1;let mt=v?nt[X]:0,gt=Math.max(v?nt[rt]+E[rt]-mt:0,420),Y=gt-120-this.pillW("in memory"),J=Mt.map((ft)=>{let Ot=this.shapeOf(ft);return{m:ft,name:ot(this.labelOf(ft),Y,this.T.member),role:ot(Ot&&Ot.role?Ot.role:this.items[ft].what||"",Y,this.T.mrole)}}),tt=$t+u-12;for(let ft of J){let Ot=Math.max(70,16+ft.name.length*this.T.member.lh+ft.role.length*this.T.mrole.lh+16);d[ft.m]={x:mt,y:tt,w:gt,h:Ot},r[ft.m]={kind:"heap",lines:ft},tt+=Ot+18}$t=tt-18}let Kt=[...[...s.rest,...s.others].map((N)=>({id:N,w:this.memberW(N,196),h:this.memberSize(N,this.memberW(N,196)).h})),...s.sibs.map((N)=>({id:`sib:${N}`,w:226,h:this.sibSize(N).h}))];if(Kt.length){let N={...d},X=(Y)=>{let J=b.filter((tt)=>tt.a===Y||tt.z===Y).map((tt)=>tt.a===Y?tt.z:tt.a).filter((tt)=>N[tt]).map((tt)=>N[tt].x+N[tt].w/2);return J.length?J.reduce((tt,ft)=>tt+ft,0)/J.length:null};Kt.forEach((Y,J)=>{let tt=X(Y.id);Y.want=tt==null?Y.id.startsWith("sib:")?1/0:J*1000:tt}),Kt.sort((Y,J)=>(Y.id.startsWith("sib:")?1:0)-(J.id.startsWith("sib:")?1:0)||Y.want-J.want);let rt=$t+u+10,mt=Math.max(...Kt.map((Y)=>Y.h)),gt=0;for(let Y of Kt){let J=Number.isFinite(Y.want)?Y.want-Y.w/2:gt,tt=Math.max(gt,Math.min(J,gt+40));d[Y.id]={x:tt,y:rt+(mt-Y.h)/2,w:Y.w,h:Y.h},r[Y.id]=Y.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(Y.id.slice(4))}:{kind:"member",size:this.memberSize(Y.id,Y.w)},gt=tt+Y.w+52}$t=rt+mt}}let L=Object.values(d),A=Math.max(...L.map(($)=>$.x+$.w),it(c[0],this.T.title)+40),z=Math.max(...L.map(($)=>$.y+$.h)),j={x:-l,y:0,w:A+l*2,h:z+l},k=[...new Set(b.flatMap(($)=>[$.a,$.z]).filter(($)=>$.startsWith("ghost:")))].map(($)=>$.slice(6)),w=($)=>{if(this.K[$].kind==="actor")return!0;let W=s.touching.filter((F)=>(this.blockOf[F.from]===$||this.blockOf[F.to]===$)&&F.kind!=="control"),G=W.filter((F)=>o.has(F.id)).sort((F,v)=>o.get(F.id)-o.get(v.id))[0]||W.find((F)=>F.kind==="sync");if(G)return this.blockOf[G.from]===$&&s.path.includes(G.to);return this.G.col[$]<this.G.col[e]},M=($)=>{let P=b.filter((F)=>F.a===`ghost:${$}`||F.z===`ghost:${$}`).map((F)=>F.a===`ghost:${$}`?F.z:F.a).filter((F)=>d[F]),W=P.filter((F)=>s.path.includes(F)).sort((F,v)=>s.depth[F]-s.depth[v]),G=(w($)&&W.length?W.slice(0,1):P).map((F)=>d[F].y+d[F].h/2);return G.length?G.reduce((F,v)=>F+v,0)/G.length:z/2},R=($)=>Rt(Math.max(0,...b.filter((P)=>P.size&&P.tier<2&&$.some((W)=>P.a===`ghost:${W}`||P.z===`ghost:${W}`)).map((P)=>P.size.w))+24,64,160),T=k.filter(w),D=k.filter(($)=>!w($)),H=($,P)=>{let W=$.map((F)=>({o:F,s:this.ghostSize(F),c:M(F)})).sort((F,v)=>F.c-v.c),G=-1/0;for(let F of W){let v=Math.max(G+26,F.c-F.s.h/2);d[`ghost:${F.o}`]={x:P(F.s.w),y:v,w:F.s.w,h:F.s.h},r[`ghost:${F.o}`]={kind:"ghost",size:F.s,o:F.o},G=v+F.s.h}},_=R(T),V=R(D);H(T,($)=>j.x-_-$),H(D,()=>j.x+j.w+V);let U=Object.values(d),O=Math.min(j.x,...U.map(($)=>$.x))-30,q=Math.min(0,...U.map(($)=>$.y))-26,lt=Math.max(j.x+j.w,...U.map(($)=>$.x+$.w))+30,xt=Math.max(j.y+j.h,...U.map(($)=>$.y+$.h))+30,Tt=lt-O,Lt=xt-q,st=Math.min(a.w/Tt,a.h/Lt)*1.25,Ft=[a.x+a.w/2,a.y+a.h/2],Dt=Ft[0]-Tt*st/2-O*st,It=Ft[1]-Lt*st/2-q*st,kt=this.el("g",{class:"inside-art",transform:`translate(${Dt} ${It}) scale(${st})`},t);this.inK=st,this.inBox={x:Dt+O*st,y:It+q*st,w:Tt*st,h:Lt*st};let Nt=s.path[0]&&d[s.path[0]],_t=T.length?d[`ghost:${T[0]}`]:Nt;this.inAnchor={x:Dt+(_t?Math.min(_t.x,j.x)-30:O)*st,y:It+(Nt?Nt.y+Nt.h/2:Lt/2)*st},this.seed=bt(`inside-${e}`);let jt=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(j.x,j.y,j.w,j.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),kt);let ee=this.el("g",{class:"in-title"},kt);this.text(ee,j.x+22,40,c,this.T.title,""),this.text(ee,j.x+22,40+(c.length-1)*this.T.title.lh+28,p,this.T.role,"t-ink2");let qt=[{x:j.x+14,y:8,w:Math.max(it(c[0],this.T.title),...p.map(($)=>it($,this.T.role)))+20,h:f-30}];if(jt){let $=jt.toUpperCase(),P=it($,this.T.lane)+16,W=this.text(kt,j.x+j.w-P-8,24,[$],this.T.lane,"t-caps t-ink3");W.setAttribute("letter-spacing","1.2"),W.classList.add("in-tag"),qt.push({x:j.x+j.w-P-14,y:8,w:P+12,h:24})}let Pt={};for(let[$,P]of Object.entries(d))if(qt.push(at(P,5)),r[$].kind==="member"||r[$].kind==="card"||r[$].kind==="heap")Pt[$]=this.marksOf($,P),qt.push(...Pt[$].map((W)=>at(W,2)));let Gt=[],Ht=[],Ct=[...new Set(Object.values(d).flatMap(($)=>[$.x,$.x+$.w]))].sort(($,P)=>$-P);for(let $=0;$<Ct.length-1;$++)if(Ct[$+1]-Ct[$]>30&&!Object.values(d).some((P)=>P.x<Ct[$]+1&&P.x+P.w>Ct[$+1]-1))Gt.push((Ct[$]+Ct[$+1])/2);Gt.push(O+14,lt-14);let Bt=[...new Set(Object.values(d).flatMap(($)=>[$.y,$.y+$.h]))].sort(($,P)=>$-P);for(let $=0;$<Bt.length-1;$++)if(Bt[$+1]-Bt[$]>26&&!Object.values(d).some((P)=>P.y<Bt[$]+1&&P.y+P.h>Bt[$+1]-1))Ht.push((Bt[$]+Bt[$+1])/2);Ht.push(xt-14,f-11,q+14);let Zt=ts(d,Gt,Ht,qt.slice(0,jt?2:1)),se=[],ce=[...b].sort(($,P)=>$.tier-P.tier||P.nums.length-$.nums.length||P.strength-$.strength||($.a.startsWith("ghost:")?1:0)-(P.a.startsWith("ghost:")?1:0)),yt=new Map;for(let $ of ce){let P=Zt($.a,$.z,se);yt.set($,P),se.push(P.pts)}es([...yt.values()]);let be=this.el("g",{},kt),we=this.el("g",{},kt),At=this.el("g",{},kt),Yt=this.el("g",{},kt);for(let[$,P]of Object.entries(d)){let W=r[$];if(W.kind==="member")this.drawMember(At,$,P,W.size,Pt[$]);else if(W.kind==="card")this.drawCard(At,{id:$,...P,...W.card},Pt[$]);else if(W.kind==="heap")this.drawHeap(At,$,P,W.lines,Pt[$]);else if(W.kind==="sib")this.drawSib(At,$.slice(4),P,W.size);else if(W.kind==="ghost")this.drawGhost(be,W.o,P,W.size)}let ne=Be(qt),Xt=[...yt.values()].map(($)=>$.pts);for(let $ of ce){let P=yt.get($),W=$.nums.length>0,G=$.a.startsWith("ghost:")||$.z.startsWith("ghost:"),F=$.tier===2,v=this.el("g",{class:`edge${W?" lit":""}${F?" faint":""}`,"data-a":$.a,"data-b":$.z},we);this.el("path",{d:this.arrowPath(P.pts),class:"hit"},v);let E=W?"k-marker":F||$.strength===0?"k-ink3":$.strength===1||G?"k-ink2":"k-ink";if(this.seed=bt(`edge-${$.a}-${$.z}`),this.drawArrow(v,P.pts,W?2.6:$.strength===0?1.5:1.9,W?null:$.strength===0?[2,6]:$.strength===1?[9,7]:null,$.strength===2||W?"fill":"open",E,E.replace("k-","fh-")),$.back)this.drawArrow(v,[...P.pts].reverse().slice(0,2),1.4,null,"open",E,E.replace("k-","fh-"));if(!$.size)continue;let C=ne($.size,P.pts,Xt.filter((I)=>I!==P.pts));if(!C)continue;let B=this.el("g",{class:`elab${W?" lit":""}${F?" faint":""}`,"data-a":$.a,"data-b":$.z},Yt);if(C.leader)this.R("k-ink3",this.rc.line(C.leader[0][0],C.leader[0][1],C.leader[1][0],C.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),B);this.drawRows(B,C.r,$.size,W?"spine":"plain"),this.el("title",{},B).textContent=$.flows.map((I)=>I.label).filter(Boolean).join("; ")}for(let $ of this.B.callouts||[]){let P=ot($.text,170,this.T.note),W=Math.max(...P.map((I)=>it(I,this.T.note)))+24,G=P.length*this.T.note.lh+18,F=null;if($.link){let I=ce.find((nt)=>nt.a===$.link[0]&&nt.z===$.link[1]||nt.a===$.link[1]&&nt.z===$.link[0]),Z=I&&ne({w:W,h:G},yt.get(I).pts,Xt);if(Z&&Z.leader)this.R("k-ink3",this.rc.line(Z.leader[0][0],Z.leader[0][1],Z.leader[1][0],Z.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),Yt);F=Z&&Z.r}else{let I=d[$.source]||($.block===e?d[s.path[0]]:null);if(!I)continue;F=ne.around({w:W,h:G},I,Xt,j)}if(!F)continue;this.drawSticky(Yt,F,P,$.text);let v=Dt+(F.x-30)*st,E=It+(F.y-30)*st,C=Math.max(this.inBox.x+this.inBox.w,Dt+(F.x+F.w+30)*st),B=Math.max(this.inBox.y+this.inBox.h,It+(F.y+F.h+30)*st);this.inBox={x:Math.min(this.inBox.x,v),y:Math.min(this.inBox.y,E),w:0,h:0},this.inBox.w=C-this.inBox.x,this.inBox.h=B-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,v)}}sibSize(t){let e=this.K[t],s=ot(e.name,200,this.T.member),n=ot(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=bt(`note-${n}`);let a=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:bt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),a),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),a),this.text(a,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),a}contentsCard(t){let e=t.holds.map((i)=>{let o=ot(i.text,340,this.T.hold),d=i.note?ot(i.note,340,this.T.small):[];return{h:i,what:o,sub:d,height:o.length*this.T.hold.lh+d.length*this.T.small.lh+14}}),s=ot(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((i,o)=>i+o.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let a=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),a),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let i=e.y+e.top;for(let o of e.rows){if(o.h.sealed!=null)this.lock(n,e.x+22,i+9,o.h.sealed);this.text(n,e.x+40,i+13,o.what,this.T.hold,"");let d=i+13+(o.what.length-1)*this.T.hold.lh;for(let r of o.sub)d+=this.T.small.lh,this.text(n,e.x+40,d,[r],this.T.small,"t-ink3");i+=o.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(o)=>{if(this.dragMoved)return;o.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(o)=>{if(o.key==="Enter")o.preventDefault(),o.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((a)=>{if(a.dataset.a===e||a.dataset.b===e)a.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,a){let i=this.items[e],o=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${i.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},o);let d=this.el("g",{class:"sel"},o);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),d);let r=i.status!=="live",u=i.type==="actor",l=i.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=bt(`member-${e}`),l==="pool")for(let m of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+m,s.y-m,s.w,s.h,this.O({strokeWidth:1.2})),o);let c=this.memberPath(l,s),p=this.O({strokeWidth:2,...r||u?{strokeLineDash:[7,6]}:{}});if(l==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},o),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),o);if(this.el("path",{class:"paper",d:c},o),this.R(u?"k-ink2":"k-ink",this.rc.path(c,p),o),l==="queue")for(let m of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*m,s.y,s.x+s.w*m,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),o);if(l==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),o);if(l==="handoff")this.drawArrow(o,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(i.type==="store")this.storeGlyph(i.medium,o,s.x+32,s.y+38,40,"k-ink2");else this.glyph(l,o,s.x+32,s.y+38,40,"k-ink2");let f=s.y+14+this.T.member.size-2;if(this.text(o,s.x+62,f,n.name,this.T.member,""),f+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(o,s.x+62,f,n.role,this.T.mrole,"t-ink2");if(r)this.pill(o,s.x+62,s.y+s.h-26,i.status,"warn");this.drawMarks(o,e,a||[]),this.hoverEdges(o,e),o.addEventListener("click",(m)=>{if(this.dragMoved)return;m.stopPropagation(),this.pickPart(e)}),o.addEventListener("keydown",(m)=>{if(m.key==="Enter")m.preventDefault(),m.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,a){let i=this.items[e],o=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${i.label}, inside the process`},t);this.seed=bt(`heap-${e}`);let d=this.el("g",{class:"sel"},o);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),d),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},o),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),o),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),o),this.storeGlyph("memory",o,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(o,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(o,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(o,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(o,e,a||[]),this.hoverEdges(o,e),o.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.pickPart(e)}),o.addEventListener("keydown",(r)=>{if(r.key==="Enter")r.preventDefault(),r.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let a=this.K[e],i=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${a.name}, in the same process`},t);this.seed=bt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),i),this.text(i,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),a.members.filter((d)=>this.items[d]&&this.items[d].type==="component").slice(0,5).forEach((d,r)=>this.glyph((this.shapeOf(d)||{}).shape||"module",i,s.x+26+r*40,s.y+s.h-22,26,"k-ink3")),i.addEventListener("click",(d)=>{if(this.dragMoved)return;d.stopPropagation(),this.goTo(e)}),i.addEventListener("keydown",(d)=>{if(d.key==="Enter"||d.key===" ")d.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let a=this.K[e],i=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${a.name}`},t);this.seed=bt(`ghost-${e}`);let o=this.doodle(),d={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},i),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),i),o.person(i,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),i),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),i);else if(n.sil==="chip")this.outline("chip",i,{x:s.x,y:s.y,w:s.w,h:s.h-9},d);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,i,s,d);else if(this.outline("key",i,s,{...d,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")o.key(i,s.x+14,s.y+s.h/2,0.3);this.text(i,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),i.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.goTo(e)}),i.addEventListener("keydown",(r)=>{if(r.key==="Enter"||r.key===" ")r.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,a=!this.o.dialog&&un();if(this.root.classList.toggle("printing",a),!this.o.dialog&&!a&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),o=this.sizeOf(e,!1,!1);s=Math.min(t/o.w,i/o.h)<0.84;let d=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let r=this.sizeOf("wide",!0,!1);if(Math.min(t/r.w,i/r.h)<d)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1).w<d}if(!s&&e==="tall")n=t/this.sizeOf("tall",!1,!1).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n)!==this.key)this.lay(e,s,n);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(a);if(cancelAnimationFrame(this.anim),this.setVB(a?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s){return`${this.rev}|${t}|${as}|${e}|${s}`}lay(t,e,s){this.key=this.layoutKey(t,e,s),this.st.layout=t,this.st.stack=s,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s){let n=this.layoutKey(t,e,s);if(!this.full[n]){if(n!==this.key)this.lay(t,e,s);let a=this.margin(e,s);this.full[n]={w:this.G.ext.w+a*2,h:this.G.ext.h+a*2}}return this.full[n]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let d=this.st.shape&&this.inBox?null:this.extentBox(),r=d?d.w+e*2:this.inBox.w*1.06,u=d?d.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(r)} / ${Math.round(u)}`,this.canvas.style.height="auto";return}let s=this.G.ext,n=s.w+e*2,a=s.h+e*2;this.canvas.style.aspectRatio="";let i=this.canvas.getBoundingClientRect().width,o=this.o.compact?i/n:Math.max(i/n,0.84);this.canvas.style.height=`${Math.round(this.o.fill?this.maxH():Math.min(this.maxH(),a*o,a*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,a=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-a/2,w:n,h:a}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,a=n?this.union([this.G.ext,n]):this.G.ext,i={x:a.x-s,y:a.y-s,w:a.w+s*2,h:a.h+s*2},o=Math.min(1.25,t.width/i.w,t.height/i.h);if(o>=0.84)return this.center(i,o);let d=this.st.layout==="tall",r=this.G.thesis,u=at(this.union([...Object.values(this.G.box),...this.G.frames.map((b)=>b.rect),...r.lines.length?[{x:r.x,y:r.y,w:Math.max(...r.lines.map((b)=>it(b,this.ty.thesis))),h:r.lines.length*this.ty.thesis.lh}]:[]]),s),l=t.width/i.w>=0.84?i:u,c=d?Math.min(t.width/l.w,Math.max(0.84,t.height/i.h),1.25):0.84,p=t.width/c,f=t.height/c;if(n&&(n.w+s*2>p||n.h+s*2>f))return this.fitAspect(at(n,s));let m=(b,h,g)=>g<h?(h+g)/2:Rt(b,h,g);return{x:d&&!n?l.x+l.w/2-p/2:m(n?n.x+n.w/2-p/2:i.x,i.x,i.x+i.w-p),y:m(n?n.y+n.h/2-f/2:i.y,i.y,i.y+i.h-f),w:p,h:f}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let a=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(a,1.25));let i=18/this.ty.name.size;if(a>=i)return this.center(n,Math.min(a,1.25));let o=Math.min(1,Math.max(i,t.width/n.w,t.height/n.h)),d=t.width/o,r=t.height/o;return{x:n.w>d?n.x:n.x-(d-n.w)/2,y:n.h>r?n.y:n.y-(r-n.h)/2,w:d,h:r}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:a,w:i,h:o}=t;if(i/o>s){let d=i/s;a-=(d-o)/2,o=d}else{let d=o*s;n-=(d-i)/2,i=d}return{x:n,y:a,w:i,h:o}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,a=t.w*n,i=t.h*n,o=this.inBox,d=o.y-o.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-d<i*0.75?d:Rt(this.inAnchor.y-i*0.42,d,o.y+o.h*1.03-i),w:a,h:i}}setVB(t){if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let e=this.canvas.getBoundingClientRect().width;if(e)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/e)})`);let s=this.st.shape&&this.inBox?this.inBox:this.G.ext,n={fl:s.x<t.x-4,ft:s.y<t.y-4,fr:s.x+s.w>t.x+t.w+4,fb:s.y+s.h>t.y+t.h+4};for(let[a,i]of Object.entries(n))this.svg.style.setProperty(`--${a}`,i?a==="fl"||a==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(n).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),a=e||520,i=(d)=>d<0.5?4*d*d*d:1-Math.pow(-2*d+2,3)/2,o=(d)=>{let r=Math.min(1,(d-n)/a),u=i(r);if(this.setVB({x:s.x+(t.x-s.x)*u,y:s.y+(t.y-s.y)*u,w:s.w+(t.w-s.w)*u,h:s.h+(t.h-s.h)*u}),r<1)this.anim=requestAnimationFrame(o)};this.anim=requestAnimationFrame(o)}interactions(){let t=this.svg,e=new Map,s=null,n=(o,d)=>{let r=this.canvas.getBoundingClientRect(),u=this.st.vb;return[u.x+(o-r.left)/r.width*u.w,u.y+(d-r.top)/r.height*u.h]};t.addEventListener("pointerdown",(o)=>{if(!this.st.vb||this.o.compact)return;e.set(o.pointerId,[o.clientX,o.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e)}}),t.addEventListener("pointermove",(o)=>{if(!e.has(o.pointerId)||!s)return;e.set(o.pointerId,[o.clientX,o.clientY]);let d=this.canvas.getBoundingClientRect(),r=s.vb.w/d.width;if(e.size===1){let[u,l]=s.pts.get(o.pointerId)||[o.clientX,o.clientY],c=o.clientX-u,p=o.clientY-l;if(Math.hypot(c,p)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(o.pointerId))t.setPointerCapture(o.pointerId)}if(this.dragMoved)cancelAnimationFrame(this.anim),this.setVB({...s.vb,x:s.vb.x-c*r,y:s.vb.y-p*r})}else if(e.size===2&&s.pts.size===2){let[u,l]=[...e.values()],[c,p]=[...s.pts.values()],f=Math.hypot(c[0]-p[0],c[1]-p[1])/Math.max(Math.hypot(u[0]-l[0],u[1]-l[1]),1),m=(c[0]+p[0])/2,b=(c[1]+p[1])/2,h=s.vb.x+(m-d.left)*r,g=s.vb.y+(b-d.top)*r;this.dragMoved=!0,this.setVB({x:h-(h-s.vb.x)*f,y:g-(g-s.vb.y)*f,w:s.vb.w*f,h:s.vb.h*f})}});let a=(o)=>{e.delete(o.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e)}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",a),t.addEventListener("pointercancel",a),t.addEventListener("wheel",(o)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||o.ctrlKey||o.metaKey))return;o.preventDefault(),cancelAnimationFrame(this.anim);let d=Math.exp(o.deltaY*(o.ctrlKey?0.01:0.0016)),[r,u]=n(o.clientX,o.clientY),l=this.st.vb;this.setVB({x:r-(r-l.x)*d,y:u-(u-l.y)*d,w:l.w*d,h:l.h*d}),this.zoomed(r,u)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let i=(o)=>{let d=this.st.vb,r=d.x+d.w/2,u=d.y+d.h/2;this.animateTo({x:r-d.w*o/2,y:u-d.h*o/2,w:d.w*o,h:d.h*o},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(o)=>{let d=o.target.closest("button")&&o.target.closest("button").dataset.z;if(d==="open"){this.o.onOpen(this.view());return}if(d==="close"){this.o.onClose();return}if(!d||!this.st.vb)return;if(d==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else i(d==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(o)=>{if(o.key==="Escape"&&this.escape())o.preventDefault(),o.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([a,i])=>this.openable(a)&&t>=i.x&&t<=i.x+i.w&&e>=i.y&&e<=i.y+i.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G)this.animateTo(this.home());if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let a=!n&&t.block&&this.K[t.block]?t.block:null;if(a!==this.st.sel)this.st.sel=a,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape)this.animateTo(this.home());if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((a)=>({id:a.id,label:a.label,tone:this.pathTone(a),title:a.title})),n=(a,i)=>`<button type="button" class="smap-chip${a.tone?` ${a.tone}`:""}" data-s="${dt(a.id||"")}"${i==null?"":` aria-pressed="${i}"`}${a.title?` title="${dt(a.title)}"`:""}>${dt(a.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((a)=>n(a,String((a.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((a)=>n(a)).join("")}`,t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(a.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((a)=>a.addEventListener("click",()=>this.o.onOpen({story:a.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=dt(e?e.here():"Whole system"),a=s.map((i,o)=>`<button type="button" data-up="${o}">${dt(i)}</button>`);if(!this.st.shape)a.push(`<b>${n}</b>`);else{let i=dt(this.K[this.st.shape].name);if(a.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${i}</button>`:`<b>${i}</b>`),this.st.part)a.push(`<b>${dt(this.labelOf(this.st.part))}</b>`)}t.innerHTML=a.join(" › "),t.querySelectorAll("button").forEach((i)=>i.addEventListener("click",()=>{if(i.dataset.up)e.up(Number(i.dataset.up));else if(i.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(u)=>`<ol>${u.map((l,c)=>`<li class="${l.risk?"risk":l.stop?"stop":""}"><span class="n">${c+1}</span>${dt(l.say)}${l.waitsFor?` (waits for step ${l.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let u=this.st.part?this.shapeOf(s):null,l=this.st.part?this.labelOf(s):this.K[s].name,c=this.st.part?u?u.role:"":this.K[s].role,p=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${dt(l)}</b>${c?` · ${dt(c)}`:""}${p?`. ${dt(p)}`:""}`;let f=this.o.nav&&this.o.nav.deeper(s);if(f)n+=` <button type="button" class="smap-deeper" data-down="${dt(s)}">${dt(f)} ›</button>`}else if(t)n=`<b>${dt(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((l)=>l.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let a=this.B.spine.steps,i=!s&&t?t.id:null,o=(u)=>u.label&&u.title&&u.label!==u.title?`${u.label}: ${u.title}`:u.title||u.label,d=this.B.paths.filter((u)=>u.steps.length&&u.id!==i).map((u)=>`<div class="smap-storyline" data-story="${dt(u.id)}">${u.tone?`<span class="smap-story-dot ${dt(u.tone)}"></span>`:""}<b>${dt(o(u))}</b> ${e(u.steps)}</div>`).join("");this.readout.innerHTML=`${n}${a.length?`<div class="smap-pathline"><b>${dt(this.B.spine.title)}</b> ${e(a)}</div>`:""}${d}`;let r=this.readout.querySelector(".smap-deeper");if(r)r.addEventListener("click",()=>this.o.nav.down(r.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await ae(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,a=t?".inside-art":".overview",i=(b)=>[...e.querySelectorAll(b.split(",").map((h)=>`${a} ${h.trim()}`).join(", "))],o=(b,h)=>{let g=b.getBoundingClientRect();return{x:g.x+h,y:g.y+h,w:g.width-2*h,h:g.height-2*h}},d=(b,h)=>b.w>0&&b.h>0&&h.w>0&&h.h>0&&b.x<h.x+h.w&&h.x<b.x+b.w&&b.y<h.y+h.h&&h.y<b.y+b.h,r=(b)=>Number(b.getAttribute("font-size"))*b.getScreenCTM().a,u=(b)=>Math.min(99,...i(b).filter((h)=>h.textContent.trim()).map(r)),l=t?[...i(".part > rect.paper, .part > rect.paper2").map((b)=>[`part "${this.labelOf(b.parentNode.dataset.part)}"`,o(b,1)]),...i(".ghostcard > rect.paper, .sibcard > rect.paper").map((b)=>[b.parentNode.getAttribute("aria-label"),o(b,1)]),...i(".in-title text, .in-tag").map((b)=>["the title",o(b,1)])]:[...i(".block").map((b)=>{let h=b.querySelector("rect.hit").getBoundingClientRect(),g=12*n;return[`block "${this.nameOf(b.dataset.block)}"`,{x:h.x+g,y:h.y+g,w:h.width-2*g,h:h.height-2*g}]}),...i(".thesis text, .lanes text").map((b)=>[`the title "${b.textContent.slice(0,24)}"`,o(b,1)])];for(let b of i(".bd, .bub"))l.push([b.classList.contains("bd")?"a badge":"a question badge",o(b,1)]);let c=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",p=[];for(let b of i(".note"))p.push({el:b,r:o(b,4),say:b.textContent.slice(0,32)});for(let b of i(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!b.textContent.trim())continue;p.push({el:b.closest(c.split(",").map((h)=>`${a} ${h.trim()}`).join(", ")),r:o(b,1),say:b.textContent.slice(0,32)})}let f=[];p.forEach((b,h)=>{for(let[g,x]of l)if(d(b.r,x))f.push(`label "${b.say}" overlaps ${g}`);for(let g=h+1;g<p.length;g++)if(p[g].el!==b.el&&d(b.r,p[g].r))f.push(`labels "${b.say}" and "${p[g].say}" overlap`)});let m=t?{note:u(".note text"),part:u(".part > text"),edge:u(".elab text:not(.t-paper)")}:{note:u(".note text"),step:u(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:u(".block > text")};return{clash:[...new Set(f)],font:m,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((f,m)=>[f,m])),n=(f)=>{for(let m=f;m&&m!==t;m=m.parentNode){let b=getComputedStyle(m);if(b.display==="none"||b.visibility==="hidden"||Number(b.opacity)<0.35)return!1}return!0},a=(f)=>{if(!f.startsWith("rgb"))return 0;let m=f.slice(f.indexOf("(")+1,f.indexOf(")")).split(",").map(Number);return m.length===4?m[3]:1},i=(f)=>{let m=f.getBoundingClientRect();return{x:m.x,y:m.y,w:m.width,h:m.height}},o=(f,m)=>Math.max(0,Math.min(f.x+f.w,m.x+m.w)-Math.max(f.x,m.x))*Math.max(0,Math.min(f.y+f.h,m.y+m.h)-Math.max(f.y,m.y)),d=i(t),r=(f)=>f.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||f.parentNode,u=e.filter((f)=>f.tagName==="text"&&f.textContent.trim()&&n(f)).map((f)=>({t:f,r:i(f),i:s.get(f),u:r(f)})).filter((f)=>f.r.w>1&&o(f.r,d)>0),l=e.filter((f)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(f.tagName)&&n(f)).map((f)=>{let m=getComputedStyle(f);return{e:f,r:i(f),i:s.get(f),fill:m.fill!=="none"&&!m.fill.startsWith("url(")&&a(m.fill)*Number(m.fillOpacity)>=0.6,stroke:m.stroke!=="none"&&a(m.stroke)*Number(m.strokeOpacity)>=0.3&&parseFloat(m.strokeWidth)>0.4}}).filter((f)=>f.fill||f.stroke),c=[];for(let f of u)for(let m of l){if(m.i<=f.i||f.u.contains(m.e))continue;let b=o(f.r,m.r);if(!b)continue;let h=f.t.textContent.slice(0,32);if(m.fill){if(b>6&&b/(f.r.w*f.r.h)>0.04)c.push(`a shape is drawn over "${h}"`);continue}let g=m.e.getScreenCTM().inverse(),x=0;for(let S=f.r.y+2;S<f.r.y+f.r.h-1;S+=2.5)for(let L=f.r.x+1;L<f.r.x+f.r.w-1;L+=2.5)if(m.e.isPointInStroke(new DOMPoint(L,S).matrixTransform(g)))x++;if(x>=3)c.push(`a line is drawn through "${h}"`)}let p=[...t.querySelectorAll(".note")].filter(n).map((f)=>[f.textContent.slice(0,32),i(f)]);for(let f of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(f)||getComputedStyle(f).fill!=="none")continue;let m=f.getTotalLength(),b=f.getScreenCTM();for(let[h,g]of p){let x=0;for(let S=0;S<=m;S+=4){let L=f.getPointAtLength(S).matrixTransform(b);if(L.x>g.x+2&&L.x<g.x+g.w-2&&L.y>g.y+2&&L.y<g.y+g.h-2)x++}if(x>=3)c.push(`an arrow runs under the sticky note "${h}"`)}}return[...new Set(c)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==dn(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),a=n.getTotalLength(),i=[];for(let o=0;o<=a;o+=3)i.push(n.getPointAtLength(o));return{n:Number(s.closest(".step").dataset.step)+1,pts:i}}),e=[];return t.forEach((s,n)=>{for(let a of t.slice(n+1))if(s.pts.filter((o)=>a.pts.some((d)=>Math.hypot(o.x-d.x,o.y-d.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,a.n)} and ${Math.max(s.n,a.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(a)=>a.getClientRects().length&&!a.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((a)=>a.textContent.trim()&&t(a)).map((a)=>[a,at(this.boxOf(a),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((a)=>[a,at(this.boxOf(a.querySelector("rect.hit")),-10)]),n=[];for(let a of this.svg.querySelectorAll(".overview .lead")){if(!t(a))continue;let i=a.parentNode,o=a.querySelector("path"),d=o.getTotalLength(),r=[];for(let c=0;c<=d;c+=2)r.push(o.getPointAtLength(c));let u=i.textContent.trim().slice(0,32),l=(c)=>r.filter((p)=>p.x>c.x&&p.x<c.x+c.w&&p.y>c.y&&p.y<c.y+c.h).length>=2;for(let[c,p]of s)if(l(p))n.push(`the leader to "${u}" runs through block "${this.nameOf(c.dataset.block)}"`);for(let[c,p]of e)if(!i.contains(c)&&!c.closest(".block")&&l(p))n.push(`the leader to "${u}" runs through "${c.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(i)=>i.left<t.left-2||i.right>t.right+2||!e&&(i.top<t.top-2||i.bottom>t.bottom+2);for(let i of this.svg.querySelectorAll(".overview .block"))if(n(i.getBoundingClientRect()))s.push(`block "${this.nameOf(i.dataset.block)}" is off screen when the map opens`);for(let i of this.svg.querySelectorAll(".overview > g > .frame"))if(n(i.getBoundingClientRect()))s.push(`group "${this.F[i.dataset.frame].label}" is off screen when the map opens`);let a=this.svg.querySelector(".overview .thesis");if(a&&n(a.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(o,d)=>s.push({view:t,rule:o,text:d}),a=!!this.st.shape,i=this.clashes(a);for(let o of i.clash)n("overlap",o);for(let o of this.covers())n("cover",o);if(e.home){let o=this.skin.least,d=a?{note:o.note,part:o.part,edge:o.edge}:this.o.compact?{block:o.glimpse}:{note:o.note,step:o.step,block:o.block};for(let[r,u]of Object.entries(d))if(i.font[r]<u)n("font",`${r} text renders at ${i.font[r].toFixed(1)} px, want at least ${u}`)}if(a)for(let o of this.orphans())n("orphan",`part "${this.labelOf(o)}" has no arrow to anything inside the view`);else{for(let o of this.brokenNames())n("name",o);for(let o of this.doubled())n("overlap",o);for(let o of this.cutLeads())n("cover",o);for(let o of this.farWaits())n("caption",o)}if(e.fit&&!a)for(let o of this.offScreen())n("fit",o);return s}async walk(t){let e=[],s=async(n,a,i)=>{a(),await ae(2),e.push(...this.check(`${t}${n}`,i))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((a)=>a.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await ae(2),e}destroy(){this.gone=!0,Oe.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function is(t,e,s){if(bn(t),s.font!==!1&&s.skin!=="clean")wn();let n=null,a=null,i=null,o=null,d=null,r=[],u,l=new Promise((g)=>{u=g}),c=(g)=>{if(s.onState)s.onState(g)},p=()=>{if(i&&i.open)i.close()},f=async(g)=>{if(!i)i=document.createElement("dialog"),i.className="smap-dialog",i.addEventListener("cancel",(x)=>{if(x.preventDefault(),!a.escape())p()}),t.append(i);if(i.setAttribute("aria-label",o.thesis),!i.open)i.showModal();if(!a)a=new ze(i,o,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:g,onState:(x)=>{if(n.mode)n.want=x;c(x)},onOpen:()=>{},onClose:p});else a.refresh(),a.show(g);return await a.ready,a},m=(g,x)=>{let S=JSON.stringify(g);if(S===d){if(x)h.show(x);return}if(d=S,r=je(g,{derived:s.derived}),r.length){if(n)n.destroy();if(a)a.destroy();if(i)i.remove();n=null,a=null,i=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${r.length===1?"a problem":`${r.length} problems`} to fix</b><ul>${r.map((L)=>`<li>${dt(L)}</li>`).join("")}</ul></div></div>`,u();return}if(o=kn(g),!n)t.replaceChildren(),n=new ze(t,o,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:c,onOpen:(L)=>{f(L)},onClose:p}),n.ready.then(u);else n.setModel(o,x);if(a)a.setModel(o,x)},h={get problems(){return r},ready:l,update:m,show(g){if(i&&i.open)a.show(g);else if(n)n.show(g)},async reset(){if(p(),n)await n.reset()},audit:async(g={})=>{if(await l,r.length)return r.map((L)=>({view:"home",rule:"valid",text:L}));let x=n;x.root.classList.add("still"),await ae(2);let S=x.check("home",{home:!0,fit:!0});if(g.all){if(!x.o.compact)S.push(...await x.walk(""));else{let L=await f({});L.root.classList.add("still"),await L.reset(),S.push(...L.check("dialog home",{home:!0,fit:L.st.layout==="tall"}),...await L.walk("dialog ")),L.root.classList.remove("still"),p()}if(await x.reset(),he=!0,x.refresh(),await ae(2),x.o.compact)S.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else S.push(...x.check("print",{}));he=!1,x.refresh(),await ae(2)}return x.root.classList.remove("still"),S},destroy(){if(n)n.destroy();if(a)a.destroy();if(i)i.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=h,m(e),h}var os=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),rs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),cs=new Set(["memory","disk","bucket","keys","pages"]),ls=new Set(["sync","async","copy","control"]),vn=new Set(["live","planned","retired"]),$n=new Set(["zone","machine","process"]),$e=new Set(["store","log"]),Mn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var Vt=(t)=>t.nodes||[];function He(t){let e={},s={},n={},a=(o,d,r)=>{for(let u of o)e[u.id]=u,s[u.id]=d,n[u.id]=r,a(Vt(u),u.id,r+1)};return a(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(o)=>{let d=[];for(let r=o;r!=null;r=s[r])d.unshift(r);return d}}}function Sn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let l of["name","title"])if(typeof t[l]!=="string"||!t[l].trim())e.push(`"${l}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(l,c)=>{if(typeof l!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(l))e.push(`${c}: id "${l}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[l])e.push(`id "${l}" is used by a ${s[l]} and a ${c}; ids are unique across the doc`);else s[l]=c};for(let l of t.groups||[])n(l.id,"group");let a=(l)=>{for(let c of l){n(c.id,"node");let p=`node "${c.id}"`;if(!c.name)e.push(`${p}: "name" is required`);if(!c.role)e.push(`${p}: "role" is required`);if(!os.has(c.kind))e.push(`${p}: "kind" is "${c.kind}", not one of ${[...os].join(", ")}`);if(c.shape!=null&&!rs.has(c.shape))e.push(`${p}: "shape" is "${c.shape}", not one of ${[...rs].join(", ")}`);if(c.status!=null&&!vn.has(c.status))e.push(`${p}: "status" is "${c.status}", not live, planned or retired`);if($e.has(c.kind)&&!cs.has(c.medium))e.push(`${p}: a ${c.kind} node needs "medium", one of ${[...cs].join(", ")}`);if(!$e.has(c.kind)){for(let f of["medium","tag","holds"])if(c[f]!=null)e.push(`${p}: only store and log nodes take "${f}"`)}if(c.shape==="store"&&!$e.has(c.kind))e.push(`${p}: the store shape belongs to store and log nodes`);a(Vt(c))}};a(t.nodes);for(let l of t.stories||[])n(l.id,"story");let{node:i}=He(t),o=Object.fromEntries((t.groups||[]).map((l)=>[l.id,l]));for(let l of t.groups||[]){if(!$n.has(l.kind||"zone"))e.push(`group "${l.id}": "kind" is "${l.kind}", not zone, machine or process`);if((l.kind||"zone")==="process"&&(!o[l.in]||o[l.in].kind!=="machine"))e.push(`group "${l.id}": a process group needs "in" naming a machine group`);if((l.kind||"zone")!=="process"&&l.in!=null)e.push(`group "${l.id}": only a process group takes "in"`)}for(let l of Object.values(i))if(l.group!=null&&!o[l.group])e.push(`node "${l.id}": "group" names "${l.group}", which is not a group`);let d=(l,c)=>{if(!i[c])e.push(`${l} names "${c}", which is not a node`)};(t.edges||[]).forEach((l,c)=>{if(d(`edge ${c+1} "from"`,l.from),d(`edge ${c+1} "to"`,l.to),l.from===l.to)e.push(`edge ${c+1} joins "${l.from}" to itself`);if(l.kind!=null&&!ls.has(l.kind))e.push(`edge ${c+1}: "kind" is "${l.kind}", not one of ${[...ls].join(", ")}`)});let r=(l,c)=>c.forEach((p,f)=>{if(d(`${l} step ${f+1} "from"`,p.from),d(`${l} step ${f+1} "to"`,p.to),!p.say)e.push(`${l} step ${f+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');r("path",t.path.steps||[]),(t.path.steps||[]).forEach((l,c)=>{if(l.waitsFor!=null&&!(Number.isInteger(l.waitsFor)&&l.waitsFor>=1&&l.waitsFor<=c))e.push(`path step ${c+1}: "waitsFor" is ${l.waitsFor}, which is not an earlier step`)})}let u=new Set;for(let l of t.stories||[]){if(!l.label)e.push(`story "${l.id}": "label" is required`);else if(u.has(l.label))e.push(`story label "${l.label}" is used twice`);if(u.add(l.label),l.tone!=null&&!["ok","fail","pending"].includes(l.tone))e.push(`story "${l.id}": "tone" is "${l.tone}", not ok, fail or pending`);r(`story "${l.id}"`,l.steps||[]),(l.steps||[]).forEach((c,p)=>{if(c.mark!=null&&!["risk","stop"].includes(c.mark))e.push(`story "${l.id}" step ${p+1}: "mark" is "${c.mark}", not risk or stop`);if(c.waitsFor!=null)e.push(`story "${l.id}" step ${p+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((l,c)=>{if(l.on==null===(l.edge==null))e.push(`note ${c+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(l.on!=null)d(`note ${c+1} "on"`,l.on);if(l.edge!=null&&!(t.edges||[]).some((p)=>p.from===l.edge.from&&p.to===l.edge.to||p.from===l.edge.to&&p.to===l.edge.from))e.push(`note ${c+1}: no edge joins "${l.edge.from}" and "${l.edge.to}"`)}),t.start&&t.start.node!=null)d('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((l)=>l.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Pe(t,e){let s=He(t),n=e==null?t.nodes:Vt(s.node[e]),a=e==null?[]:s.chain(e),i={},o={};for(let k of n){i[k.id]=k.id,o[k.id]=k.id;for(let w of Vt(k))i[w.id]=w.id,o[w.id]=k.id}let d={},r=(k)=>{if(Object.hasOwn(i,k))return[i[k],!1];let w=s.chain(k);if(a.every((R,T)=>w[T]===R))return[w.length>a.length+1?i[w[a.length+1]]:null,!1];let M=0;while(M<w.length&&w[M]===a[M])M+=1;return[M===w.length?null:w[M],!0]},u=(k,w)=>{let[M,R]=r(k),[T,D]=r(w);if(M==null||T==null||R&&D)return null;for(let[H,_]of[[M,R],[T,D]])if(_)d[H]=!0,o[H]=H;if(o[M]===o[T]&&M===o[M]!==(T===o[T]))M=M===o[M]?T:M,T=M;return[M,T]},l=[],c=new Set;for(let k of t.edges||[]){let w=u(k.from,k.to);if(!w||w[0]===w[1])continue;let M=k.kind||"sync",R=`${w[0]}|${w[1]}|${M}`;if(c.has(R))continue;c.add(R),l.push({from:w[0],to:w[1],...k.label?{label:k.label}:{},style:M})}let p=(k,w)=>{let M=[],R=[],T=null;return k.forEach((D)=>{let H=u(D.from,D.to);if(!H){T=null,R.push(null);return}let _=o[H[0]]===o[H[1]]?o[H[0]]:null;if(_&&T&&T.box===_){T.n+=1,Object.assign(T.step,{from:_,to:_,say:`${T.say} (and ${T.n-1} more)`}),R.push(M.length);return}let V={from:H[0],to:H[1],say:D.say,...w(D)};M.push(V),R.push(M.length),T=_?{box:_,step:V,say:D.say,n:1}:null}),{out:M,at:R}},f=t.path&&p(t.path.steps||[],()=>({}));if(f)f.out.forEach((k,w)=>{let M=t.path.steps.find((T,D)=>f.at[D]===w+1&&T.waitsFor!=null),R=M&&f.at[M.waitsFor-1];if(R&&R<=w&&o[k.from]!==o[k.to])k.waitsFor=R});let m=(t.stories||[]).map((k)=>({st:k,w:p(k.steps||[],(w)=>w.mark?{mark:w.mark}:{})})).filter((k)=>k.w.out.length),b=(k)=>{let w=Vt(k),M={id:k.id,kind:k.kind,name:k.name,role:k.role};if(k.group&&!d[k.id])M.group=k.group;if($e.has(k.kind)){if(M.medium=k.medium,k.tag)M.tag=k.tag;if(k.holds)M.contents=k.holds}for(let R of["about","critical","status","badges","lane"])if(k[R]!=null)M[R]=k[R];if(w.length)M.parts=w.map(h);return M},h=(k)=>{let w=k.shape||Mn[k.kind],M={id:k.id,shape:w,name:k.name,role:k.role};if(w==="store"){if(M.medium=k.medium,k.tag)M.tag=k.tag}for(let R of["about","status","badges"])if(k[R]!=null)M[R]=k[R];return M},g=(k)=>{let w=s.node[k];return{id:k,kind:"external",name:w.name,role:w.role,...w.about?{about:w.about}:{},...w.status?{status:w.status}:{}}},x=[...n.map(b),...Object.keys(d).map(g)],S=new Set(x.map((k)=>k.group).filter(Boolean));for(let k of t.groups||[])if(S.has(k.id)&&k.kind==="process")S.add(k.in);let L=(t.groups||[]).filter((k)=>S.has(k.id)).map((k)=>({id:k.id,label:k.label,kind:k.kind||"zone",...k.in?{in:k.in}:{}})),A=[];for(let k of t.notes||[]){if(k.on!=null){if(i[k.on]===k.on)A.push({on:k.on,text:k.text});continue}let w=u(k.edge.from,k.edge.to);if(w&&w[0]!==w[1]&&l.some((M)=>M.from===w[0]&&M.to===w[1]||M.from===w[1]&&M.to===w[0]))A.push({link:{from:w[0],to:w[1]},text:k.text})}let z=e==null?null:s.node[e],j={title:z?z.claim||`${z.name}: ${z.role}`:t.title,blocks:x};if(L.length)j.groups=L;if(l.length)j.links=l;if(f&&f.out.length)j.path={title:t.path.title,steps:f.out};if(m.length)j.stories=m.map(({st:k,w})=>({id:k.id,label:k.label,...k.title?{title:k.title}:{},...k.tone?{tone:k.tone}:{},steps:w.out}));if(A.length)j.notes=A;if(t.lanes)j.lanes=t.lanes;return j}var Ln=String.raw`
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
`,Rn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],En=()=>`<div class="arch-key" aria-label="Key">${Rn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Tn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Cn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Ln,(s?e:document.head).append(n)};function ds(t,e,s={}){Cn(t);let n=e,a=null,i=[],o=null,d=s.state||{},r=d.focus??null,u=document.createElement("div");u.className="arch",t.replaceChildren(u);let l=(m)=>{if(s.onState)s.onState({...r!=null?{focus:r}:{},...m})},c=(m,b)=>{r=m,o.update(Pe(n,r),b||{}),l(b||{})},p={trail:()=>r==null?[]:[n.name,...a.chain(r).slice(0,-1).map((m)=>a.node[m].name)],here:()=>r==null?n.name:a.node[r].name,up:(m)=>{let b=a.chain(r),h=m===0?null:b[m-1];c(h,{block:b[m]})},deeper:(m)=>{let b=a.node[m];if(!b)return null;let h=r==null?a.depth[m]===1:a.parent[m]===r,g=r==null?a.depth[m]===2:a.parent[a.parent[m]]===r;if(h&&Vt(b).some((x)=>Vt(x).length))return`Zoom into ${b.name}`;if(g&&Vt(b).length)return`Zoom into ${b.name}`;if(!h&&!g)return`Go to ${b.name}`;return null},down:(m)=>{let b=r==null?a.depth[m]===1:a.parent[m]===r,h=r==null?a.depth[m]===2:a.parent[a.parent[m]]===r;if(b)c(m,{});else if(h)c(a.parent[m],{block:m});else c(a.parent[m],{block:m})}},f=()=>{if(i=Sn(n),i.length){if(o)o.destroy(),o=null;u.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${i.length===1?"a problem":`${i.length} problems`} to fix</b><ul>${i.map((g)=>`<li>${Tn(g)}</li>`).join("")}</ul></div>`;return}if(a=He(n),r!=null&&!a.node[r])r=null;let m=Pe(n,r),b=je(m,{derived:!0});if(b.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${b.join("; ")}`);if(o){o.update(m);return}u.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":En()}`;let h={story:d.story,block:d.block,part:d.part};if(!s.state&&n.start){if(n.start.story)h.story=n.start.story;if(n.start.node){let g=a.parent[n.start.node];if(r=g==null?null:a.parent[g],h.block=g==null?n.start.node:g,g!=null)h.part=n.start.node}}o=is(u.querySelector(".arch-map"),Pe(n,r),{skin:"clean",nav:p,derived:!0,fill:s.fill,compact:s.compact,state:h,onState:l})};return f(),{get problems(){return i},get ready(){return o?o.ready:Promise.resolve()},update(m){n=m,f()},show(m){if(!o)return;let b=m.focus??null;if(b!==r)c(b,m);else o.show(m)},destroy(){if(o)o.destroy();t.replaceChildren()}}}var Bn={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},An=/(^|\.)slack\.com$/i,On=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,zn=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function y(t){return String(t??"").replace(/[&<>"']/g,(e)=>Bn[e])}function Et(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function pe(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function vt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function zt(t){let e=vt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Ut(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let a=Math.floor(s/60),i=s%60;return i?`${a}h ${i}m`:`${a}h`}function St(t){if(!t)return null;if(t.startsWith("#/"))return t;try{let e=new URL(t);if(e.protocol==="https:"&&!An.test(e.hostname))return e.href}catch{return null}return null}function ie(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(On.test(e))return e;if(zn.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function hs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),a=e%60,i=String(a).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${i}`;return`${n}:${i}`}function Jt(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function et(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";return"plain"}function We(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ps(t,e){let s=Array.from(t.childNodes),n=new Map;for(let o of s){let d=We(o);if(d)n.set(d,o)}let a=new Set,i=t.firstChild;for(let o of Array.from(e.childNodes)){let d=We(o),r=d?n.get(d)??null:i,l=r!==null&&!a.has(r)&&r.nodeType===o.nodeType&&r.nodeName===o.nodeName&&(Boolean(d)||!We(r))?r:o.cloneNode(!0);if(l!==i)t.insertBefore(l,i);if(a.add(l),l.nodeType===3){if(l.textContent!==o.textContent)l.textContent=o.textContent}else if(l.nodeType===1){let c=l,p=o,f=c.tagName==="DETAILS",m=c.tagName==="INPUT"||c.tagName==="TEXTAREA";for(let b of Array.from(c.attributes)){if(f&&b.name==="open")continue;if(m&&(b.name==="value"||b.name==="checked"))continue;if(!p.hasAttribute(b.name))c.removeAttribute(b.name)}for(let b of Array.from(p.attributes)){if(f&&b.name==="open")continue;if(m&&(b.name==="value"||b.name==="checked"))continue;if(c.getAttribute(b.name)!==b.value)c.setAttribute(b.name,b.value)}if(!c.hasAttribute("data-preserve")&&!m)ps(c,p)}i=l.nextSibling}for(let o of s)if(!a.has(o))o.remove()}function us(t,e){let s=document.createElement("template");s.innerHTML=e,ps(t,s.content)}var jn=`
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
`.trim();function fs(t){return t.replace(/<\/script/gi,"<\\/script")}function Pn(t){return`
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
`.trim()}var Hn="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:";function ms(t,e){let s=`${jn}
${e.css??""}`,n=e.html??'<div id="app" data-kit-component="custom"></div>',a=e.code?`<script>${fs(e.code)}</script>`:"";return`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${Hn}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${s}</style></head><body>${n}<script>${fs(Pn(t))}</script>${a}</body></html>`}var gs=`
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

.cc-pill, .cc-state-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 550;
  background: var(--cc-panel);
  color: var(--cc-ink-2);
  white-space: nowrap;
}
.cc-state-pill.tone-good, .cc-pill.good { background: var(--cc-good-soft); color: var(--cc-good); }
.cc-state-pill.tone-warn, .cc-pill.warn { background: var(--cc-warn-soft); color: var(--cc-warn); }
.cc-state-pill.tone-bad, .cc-pill.bad { background: var(--cc-bad-soft); color: var(--cc-bad); }
.cc-state-pill.tone-working { background: var(--cc-working-soft); color: var(--cc-working); }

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
.cc-glance.tone-good { border-left-color: var(--cc-good); }
.cc-glance.tone-warn { border-left-color: var(--cc-warn); }
.cc-glance.tone-bad { border-left-color: var(--cc-bad); }
.cc-glance-status { display: flex; align-items: center; gap: 10px; font-size: 16px; line-height: 1.3; }
.cc-glance-dl { display: grid; gap: 8px; min-width: 0; }
.cc-glance-dl dt { font-size: 10px; font-weight: 650; letter-spacing: 0.08em; text-transform: uppercase; color: var(--cc-muted); }
.cc-glance-dl dd { margin-top: 2px; font-size: 13.5px; color: var(--cc-ink-2); }
.cc-glance-dl .next dd strong { color: var(--cc-ink); }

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

.cc-table-scroll { overflow-x: auto; max-width: 100%; border: 1px solid var(--cc-line); border-radius: 10px; }
.cc-table-scroll table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.cc-table-scroll th, .cc-table-scroll td { padding: 8px 12px; text-align: left; border-bottom: 1px solid var(--cc-line); vertical-align: top; }
.cc-table-scroll thead th { background: var(--cc-panel); font-weight: 600; color: var(--cc-ink); white-space: nowrap; }
.cc-table-scroll tbody tr:last-child td { border-bottom: 0; }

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
.cc-status-line .cc-dot { flex-shrink: 0; }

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
  display: block;
  width: 100%;
  max-width: 100%;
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
  width: 100%;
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
.cc-progress-steps li.now strong { color: var(--cc-accent); }
.cc-progress-steps li.bad i { background: linear-gradient(90deg, var(--cc-good) var(--done), var(--cc-bad) var(--done)); }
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

.cc-timeline { list-style: none; padding: 0 0 0 14px; border-left: 2px solid var(--cc-line); display: grid; gap: 12px; }
.cc-timeline li { position: relative; padding-left: 12px; display: grid; gap: 2px; }
.cc-timeline li::before { content: ""; position: absolute; left: -20px; top: 5px; width: 9px; height: 9px; border-radius: 50%; background: var(--cc-paper); box-shadow: inset 0 0 0 2px var(--cc-accent); }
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
`.trim();var Wn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Me(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function wt(t,e,s=""){let n=St(t);if(!n)return`<span${s?` class="${y(s)}"`:""}>${y(e)}</span>`;return`<button type="button" class="cc-link${s?` ${y(s)}`:""}" data-cc-open="${y(n)}">${y(e)}</button>`}function K(t){let e=[],s=(a)=>{return e.push(a),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(a,i)=>s(`<code>${y(i)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(a,i,o)=>{let d=i.startsWith("https://")||i.startsWith("#/")?i:`#/item/${encodeURIComponent(i)}`;return s(wt(d,o))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(a,i,o)=>s(wt(i,o))).replace(/<(https?:\/\/[^|>\s]+)>/g,(a,i)=>s(wt(i,Me(i)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(a,i,o)=>s(wt(o,i))).replace(Wn,(a)=>s(wt(a,Me(a))));return n=y(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(a,i)=>e[Number(i)]??"")}function bs(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function Fe(t,e){let s=t.map((a)=>`<th scope="col">${K(a)}</th>`).join(""),n=e.map((a)=>`<tr>${a.map((i)=>`<td>${K(i)}</td>`).join("")}</tr>`).join("");return`<div class="cc-table-scroll" tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div>`}function ht(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let a=e[n];if(!a.trim()){n++;continue}if(a.match(/^\s*```([^\s]*)/)){let r=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))r.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${y(r.join(`
`))}</code></pre>`);continue}let o=a.match(/^(#{1,4})\s+(.+)/);if(o){let r=Math.min(6,o[1].length+2);s.push(`<h${r} class="cc-md-h">${K(o[2])}</h${r}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(a)){s.push("<hr>"),n++;continue}if(a.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let r=bs(a),u=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())u.push(bs(e[n])),n++;s.push(Fe(r,u));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(a)){let r=/^\s*\d+\./.test(a),u=[];while(n<e.length&&(r?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let l=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(c,p)=>p.toLowerCase()==="x"?"✓ ":"○ ");u.push(`<li>${K(l)}</li>`),n++}s.push(`<${r?"ol":"ul"} class="cc-list">${u.join("")}</${r?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(a)){let r=[];while(n<e.length&&/^\s*>/.test(e[n]))r.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${K(r.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let d=[a];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))d.push(e[n]),n++;s.push(`<p>${K(d.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var oe=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],ws=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Fn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function te(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),a=n==="json"||n==="jsonc",i="",o=0;for(let r of s.matchAll(Fn)){let u=r.index??0;if(u>o)i+=y(s.slice(o,u));let l=r[0];if(l.startsWith("//")||l.startsWith("#")||l.startsWith("--"))i+=`<span class="tok-com">${y(l)}</span>`;else if(l[0]==='"'||l[0]==="'"||l[0]==="`")i+=`<span class="tok-str">${y(l)}</span>`;else if(/^\d/.test(l))i+=`<span class="tok-num">${y(l)}</span>`;else if(!a&&(ws.has(l)||ws.has(l.toUpperCase())&&n==="sql"))i+=`<span class="tok-kw">${y(l)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(l)&&!a)i+=`<span class="tok-type">${y(l)}</span>`;else i+=y(l);o=u+l.length}if(o<s.length)i+=y(s.slice(o));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${y(e)}</span></div>`:""}<pre class="cc-code"><code>${i}</code></pre></div>`}function Dn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((c)=>({x:c.x,y:Number(c.y)||0,series:c.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",a=n==="area"?"area":n==="line"?"line":"bar",i=e.encoding??{},o=String(i.x?.field??"x"),d=String(i.y?.field??"y"),r=i.color?.field?String(i.color.field):void 0,l=(e.data?.values??[]).map((c)=>({x:typeof c[o]==="number"?c[o]:String(c[o]??""),y:Number(c[d])||0,series:r?String(c[r]??""):void 0}));return{chartType:a,data:l,xLabel:typeof i.x?.title==="string"?i.x.title:void 0,yLabel:typeof i.y?.title==="string"?i.y.title:void 0}}function xs(t){let{chartType:e,data:s,xLabel:n,yLabel:a}=Dn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let i=Array.from(new Set(s.map((k)=>k.series??"value"))),o=Array.from(new Set(s.map((k)=>String(k.x)))),d=Math.max(1,...s.map((k)=>k.y)),r=Math.pow(10,Math.floor(Math.log10(d)))/2,u=Math.ceil(d/r)*r,l=560,c=240,p=48,f=18,m=i.length>1?30:16,b=n?44:30,h=l-p-f,g=c-m-b,x=[];for(let k=0;k<=4;k++){let w=u*k/4,M=m+g-w/u*g;x.push(`<line x1="${p}" y1="${M}" x2="${l-f}" y2="${M}" stroke="#ecefe9"/><text x="${p-8}" y="${M+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(w)?w:w.toFixed(1)}</text>`)}let S=[],L=[],A=Math.max(1,Math.ceil(o.length/8));if(e==="bar"){let k=h/o.length,w=Math.min(k*0.72,64*i.length),M=Math.max(6,w/i.length-2);o.forEach((R,T)=>{let D=p+T*k+k/2;if(T%A===0){let H=R.length>12?`${R.slice(0,11)}…`:R;L.push(`<text x="${D}" y="${c-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(H)}</text>`)}i.forEach((H,_)=>{let V=s.find((xt)=>String(xt.x)===R&&(xt.series??"value")===H);if(!V)return;let U=Math.max(0,V.y)/u*g,O=D-w/2+_*(M+2),q=m+g-U,lt=oe[_%oe.length];S.push(`<rect x="${O}" y="${q}" width="${M}" height="${U}" rx="3" fill="${lt}"><title>${y(`${R}: ${V.y}`)}</title></rect>`)})})}else{let k=(w)=>o.length===1?p+h/2:p+w/(o.length-1)*h;o.forEach((w,M)=>{if(M%A===0||M===o.length-1){let R=w.length>12?`${w.slice(0,11)}…`:w;L.push(`<text x="${k(M)}" y="${c-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(R)}</text>`)}}),i.forEach((w,M)=>{let R=oe[M%oe.length],T=o.map((H,_)=>{let V=s.find((U)=>String(U.x)===H&&(U.series??"value")===w);return V?{x:k(_),y:m+g-Math.max(0,V.y)/u*g,cat:H,val:V.y}:null}).filter((H)=>H!==null);if(!T.length)return;let D=T.map((H,_)=>`${_===0?"M":"L"}${H.x},${H.y}`).join(" ");if(e==="area"){let H=m+g,_=`${D} L${T[T.length-1].x},${H} L${T[0].x},${H} Z`;S.push(`<path d="${_}" fill="${R}" fill-opacity="0.14"/>`)}S.push(`<path d="${D}" fill="none" stroke="${R}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let H of T)S.push(`<circle cx="${H.x}" cy="${H.y}" r="3.2" fill="${R}"><title>${y(`${H.cat}: ${H.val}`)}</title></circle>`)})}let z=i.length>1?i.map((k,w)=>`<rect x="${p+w*110}" y="8" width="10" height="10" rx="2" fill="${oe[w%oe.length]}"/><text x="${p+w*110+14}" y="17" font-size="10.5" fill="#424e46">${y(k)}</text>`).join(""):"",j=(n?`<text x="${p+h/2}" y="${c-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${y(n)}</text>`:"")+(a?`<text x="12" y="${m+g/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${m+g/2})">${y(a)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${l} ${c}" role="img" aria-label="Chart">${z}${x.join("")}<line x1="${p}" y1="${m+g}" x2="${l-f}" y2="${m+g}" stroke="#cfd8d1"/>${S.join("")}${L.join("")}${j}</svg>`}function De(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?ie(t.poster):null,a=t.chapters?.length?[...t.chapters].sort((d,r)=>d.at-r.at):[],i=a.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${y(e)}">${a.map((d,r)=>`<button type="button" class="cc-chapter${r===0?" on":""}" data-cc-seek="${y(e)}" data-cc-at="${y(d.at)}" aria-pressed="${r===0?"true":"false"}"><time>${y(hs(d.at))}</time><span>${y(d.label)}</span></button>`).join("")}</nav>`:"",o=t.caption?`<figcaption>${K(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${y(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="metadata" src="${y(s)}"${n?` poster="${y(n)}"`:""}${t.alt?` aria-label="${y(t.alt)}"`:""} data-key="vid-${y(e)}" data-cc-video="${y(e)}" data-preserve></video></div>${i}${o}</figure>`}function ue(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${K(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${y(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${y(s)}" data-cc-zoom-alt="${y(t.alt)}"${t.caption?` data-cc-zoom-caption="${y(t.caption)}"`:""} aria-label="Inspect image: ${y(t.alt)}"><img class="cc-image" src="${y(s)}" alt="${y(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function ks(t,e){return De(t,e)}function ys(t,e){return ue(t,e)}function $s(t){return`<div class="cc-prose">${ht(t.text)}</div>`}function Ms(t,e,s){if("beats"in t){if(!t.beats.length)return"";let a=Math.min(Math.max(0,s),t.beats.length-1),i=t.beats[a],o=t.beats.map((u,l)=>`<button type="button" class="cc-step-btn${l===a?" on":l<a?" seen":""}" data-cc-step="${y(e)}" data-index="${l}" aria-current="${l===a?"step":"false"}"><span class="cc-step-n">${l+1}</span><span>${y(u.label)}</span></button>`).join(""),d=a>0?`<button type="button" class="cc-btn ghost" data-cc-step="${y(e)}" data-index="${a-1}">‹ Back</button>`:"<span></span>",r=a<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${y(e)}" data-index="${a+1}">Next: ${y(t.beats[a+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${y(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${o}</nav><div class="cc-step-body"><div class="cc-prose">${ht(i.text)}</div></div><div class="cc-step-foot">${d}${r}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${y(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((a)=>`<blockquote class="cc-quote">${K(a)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${K(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${K(t.matters)}</p></div>${n}</div>`}function Ss(t){let e=y(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${y(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${ht(t.text)}</div></div>`}function Ls(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${y(t.title||"Risk to weigh")}</strong><div class="cc-prose">${ht(t.text)}</div></div></div>`}function Rs(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?te(s.code,s.language??""):"",a=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((o)=>{let d=o.match(/^([+-])\s+/);return`<li class="${d?d[1]==="+"?"plus":"minus":""}">${K(d?o.slice(d[0].length):o)}</li>`}).join("")}</ul>`:"",i=s.consequence?`<p class="cc-compare-text">${K(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${y(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${i}${n}${a}</article>`}).join("")}</div>`}function vs(t,e,s,n){let a=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${a}"><span class="cc-eyebrow">${y(e)}</span><div class="cc-prose">${ht(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${a}"><span class="cc-eyebrow">${y(t.label??e)}</span>${ue(t,s)}</div>`}function Es(t,e="ba"){let s=`<div class="cc-ba">${vs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${vs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${K(t.caption)}</figcaption></figure>`}function Ts(t){return Fe(t.columns,t.rows)}function Cs(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,a)=>{let i=n.label===t.recommended,o=i?'<span class="cc-rec">Recommended</span>':"",d=n.detail?`<span class="cc-opt-detail">${K(n.detail)}</span>`:"",r=n.cost?`<span class="cc-opt-cost">${K(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${i?" recommended":""}" data-cc-answer="${y(t.card)}" data-cc-label="${y(n.label)}" data-key-idx="${a+1}"><span class="cc-choice-top"><strong>${y(n.label)}</strong><kbd>${a+1}</kbd></span>${o}${d}${r}</button>`;return`<div class="cc-choice static${i?" recommended":""}"><span class="cc-choice-top"><strong>${y(n.label)}</strong></span>${o}${d}${r}</div>`}).join("")}</div>`}function Bs(t){let e=et(t.state);return`<p class="cc-status-line tone-${e}"><span class="cc-dot tone-${e}" aria-hidden="true"></span><strong>${y(t.state)}</strong><span>${K(t.text)}</span></p>`}var Nn=8,As=3;function Se(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Os(t){return et(t)==="good"||Se(t)}function In(t){return vt(t.finished)??vt(t.started)??vt(t.queued)}function fe(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ne(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${zt(t)}`}function _n(t,e){let n=2*Math.PI*20,a=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${y(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${a.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function re(t,e,s,n,a,i){let o=et(t.state),d=vt(t.queued),r=vt(t.started),u=vt(t.finished),l=o==="working",c=Os(t.state),p=r??(c?u??d??e:d??e),f=u??(l?n:r??p),m=Math.max(e,Math.min(e+s,p)),b=Math.max(m,Math.min(e+s,f)),h=(m-e)/s*100,g=Math.max(2,(b-m)/s*100),x=Math.max(0,f-p),S=c?r!=null&&u!=null?Ut(Math.max(0,u-r)):"":r!=null?Ut(x):"queued",L="";if(d!=null&&r!=null&&r>d){let O=Math.max(e,d),q=(O-e)/s*100,lt=Math.max(1,(m-O)/s*100);L=`<span class="cc-task-qbar" style="left:${q.toFixed(2)}%;width:${lt.toFixed(2)}%" title="Queued ${y(Ut(r-d))}"></span>`}let A=St(t.href),z=A?`<button type="button" class="cc-link cc-task-title" data-cc-open="${y(A)}">${y(t.title)}</button>`:`<span class="cc-task-title">${y(t.title)}</span>`,j=a?`<span class="cc-task-role">${y(t.role)}</span>`:"",k=t.dollars!=null&&t.dollars>0?pe(t.dollars):"",w=[S,k].filter(Boolean).join(" · "),M=w?`<span class="cc-task-mobile-meta">${y(w)}</span>`:"",R='<span class="cc-muted">—</span>';if(t.record){let O=St(t.record.url??t.record.href),q=t.record.kind?`<em class="cc-rec-kind">${y(t.record.kind)}</em>`:"";R=O?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${y(O)}">${q}<span>${y(t.record.title)}</span></button>`:`<span class="cc-task-rec">${q}<span>${y(t.record.title)}</span></span>`}let T=t.reason||t.progress,D=T?`<div class="cc-task-note tone-${o}">${y(T)}</div>`:"",H=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${y(t.id)}"><summary>${Et(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((O)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${y(O.role)}</strong><span>${y(O.reason??O.status)}</span></li>`).join("")}</ul></details>`:"",_=(O)=>i?Ne(O):zt(O),V=r!=null?u!=null?i&&fe(r)===fe(u)?`${Ne(r)}–${zt(u)}`:`${_(r)}–${_(u)}`:c?_(r):`${_(r)}–now`:!c&&d!=null?`queued ${_(d)}`:"",U=V&&S?`${V} (${S})`:V||S;return`<div class="cc-task-row" data-key="task-${y(t.id)}" data-state="${y(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${o}" aria-hidden="true"></span>
        ${z}
      </div>
      <div class="cc-task-sub">
        ${j}
        <span class="cc-state-pill tone-${o}">${y(t.state)}</span>
        ${M}
      </div>
      ${D}
      ${H}
    </div>
    <div class="cc-task-bar-col"${U?` title="${y(U)}"`:""}>
      <div class="cc-task-track">
        ${L}
        <span class="cc-task-bar tone-${o}${l?" live":""}" style="left:${h.toFixed(2)}%;width:${g.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${y(S)}</span>
    </div>
    <div class="cc-task-cost">${y(k)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${R}</div>
  </div>`}function zs(t,e,s){if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((w)=>et(w.state)==="good").length,a=e.filter((w)=>et(w.state)==="working").length,i=e.filter((w)=>et(w.state)==="warn").length,o=e.filter((w)=>et(w.state)==="bad").length,d=e.filter((w)=>Se(w.state)).length,r=e.length-d,u=e.reduce((w,M)=>w+(M.dollars??0),0),l=[],c=[];for(let w of e){let M=vt(w.queued),R=vt(w.started),T=vt(w.finished);if(M!=null)l.push(M);if(R!=null)l.push(R);if(T!=null)c.push(T);else if(et(w.state)==="working")c.push(s);else if(R!=null)c.push(R)}let p=l.length?Math.min(...l):s-60000,f=c.length?Math.max(...c):s,m=Math.max(60000,f-p),b=p+m,h=fe(p)!==fe(b),g=null,x=null,S=[0,0.333,0.666,1].map((w,M)=>{let R=p+m*w,T;if(M===3&&a>0&&Math.abs(b-s)<5000)T="now";else if(h){let H=fe(R);if(H!==g)g=H,T=Ne(R);else T=zt(R)}else T=zt(R);let D=T===x?"":T;return x=T,`<span>${y(D)}</span>`}),L=[`<span class="cc-stat"><strong>${y(pe(u))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${y(Ut(b-p))}</strong><small>elapsed</small></span>`,a?`<span class="cc-stat tone-working"><strong>${a}</strong><small>working</small></span>`:"",i?`<span class="cc-stat tone-warn"><strong>${i}</strong><small>held</small></span>`:"",o?`<span class="cc-stat tone-bad"><strong>${o}</strong><small>failed</small></span>`:"",d?`<span class="cc-stat tone-plain"><strong>${d}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),A=Array.from(new Set(e.map((w)=>w.role))),z=(t.groupByRole??!0)&&A.length>1,j=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${S.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,k;if(e.length<=Nn)if(z)k=A.map((w)=>{let M=e.filter((H)=>H.role===w),R=M.filter((H)=>et(H.state)==="good").length,T=M.filter((H)=>!Se(H.state)).length,D=M.map((H)=>re(H,p,m,s,!1,h)).join("");return`<div class="cc-swimlane" data-key="lane-${y(w)}"><div class="cc-swimlane-head"><strong>${y(w)}</strong><span>${R}/${T} done</span></div>${D}</div>`}).join("");else k=e.map((w)=>re(w,p,m,s,!0,h)).join("");else{let w=[],M=[];for(let D of e)if(Os(D.state))M.push(D);else w.push(D);let R="";if(w.length)if(z)R=A.filter((D)=>w.some((H)=>H.role===D)).map((D)=>{let H=e.filter((O)=>O.role===D),_=H.filter((O)=>et(O.state)==="good").length,V=H.filter((O)=>!Se(O.state)).length,U=w.filter((O)=>O.role===D).map((O)=>re(O,p,m,s,!1,h)).join("");return`<div class="cc-swimlane" data-key="lane-${y(D)}"><div class="cc-swimlane-head"><strong>${y(D)}</strong><span>${_}/${V} done</span></div>${U}</div>`}).join("");else R=w.map((D)=>re(D,p,m,s,!0,h)).join("");let T="";if(M.length){let D=M.map((O,q)=>({task:O,idx:q,at:In(O)})).sort((O,q)=>{if(O.at!=null&&q.at!=null){if(O.at!==q.at)return q.at-O.at}else if(O.at!=null)return-1;else if(q.at!=null)return 1;return O.idx-q.idx}).map((O)=>O.task),H=D.slice(0,As).map((O)=>re(O,p,m,s,!0,h)).join(""),_=D.slice(As),V=_.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${_.length} more finished</summary><div class="cc-tasks-more-rows">${_.map((O)=>re(O,p,m,s,!0,h)).join("")}</div></details>`:"";T=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${w.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",d?`${d} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${H}${V}</div>`}k=`${R}${T}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${_n(n,r)}<div class="cc-tasks-stats">${L}</div></div>
    ${j}
    <div class="cc-tasks-body">${k}</div>
  </div>`}function me(t,e,s){let n=`cc-card-${Jt(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function qn(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function Gn(t,e="plain"){if(t==="plain"||t==="good"||t==="warn"||t==="bad"||t==="working")return t;return e}function Qt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function js(t){let e=Qt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function Kn(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function Vn(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Ps(t,e){if(!e.length)return"";let s=[...e].sort((i,o)=>js(i.state)-js(o.state)),n=s.map((i)=>{let o=Qt(i.state),d=i.url?wt(i.url,i.name):`<span>${y(i.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${o}" aria-hidden="true"></span><span class="cc-pr-check-name">${d}</span><span class="cc-state-pill tone-${o}">${y(i.state)}</span></li>`}).join(""),a=s.some((i)=>Qt(i.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${y(t)}"${a?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function Un(t,e,s){if(!e)return"";if(typeof e==="string"){let r={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[u,l]=r[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${l}">${y(u)}</span>`),""}if(Vn(e)){let r=e.items??[],u=e.total??r.length,l=e.passed??r.filter((b)=>Qt(b.state)==="good"||["skipped","neutral"].includes(b.state.toLowerCase())).length,c=e.failed??r.filter((b)=>Qt(b.state)==="bad").length,p=e.pending??r.filter((b)=>Qt(b.state)==="warn").length,f=c>0||e.state==="fail"?"bad":p>0||e.state==="pending"?"warn":u>0||e.state==="pass"?"good":"plain",m;if(u>0){let b=c>0?` · ${c} failed`:p>0?` · ${p} running`:"";m=`${l}/${u} checks${b}`}else{let b={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};m=e.state&&b[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${f}">${y(m)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${y(e.failing.join(", "))}</span>`);return Ps(t,r)}let n=Object.entries(e);if(!n.length)return"";let a=n.map(([r,u])=>({name:r,state:String(u)})),i=a.filter((r)=>Qt(r.state)==="good"||["skipped","neutral"].includes(r.state.toLowerCase())).length,d=a.some((r)=>Qt(r.state)==="bad")?"bad":i===a.length?"good":"warn";return s.push(`<span class="cc-fact tone-${d}">${i}/${a.length} checks</span>`),Ps(t,a)}function Qn(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,a]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${a}">${y(n)}</span>`);return}if(t.decision){let[n,a]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${a}">${y(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${K(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let a=Kn(n.state),i=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${a}">${y(n.author)} · ${y(i)}</span>`)}}function Le(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Hs(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Ws(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function Zn(t,e){if(!t.media?.length)return"";let s=t.media.filter((i)=>i.kind==="video"),n=t.media.filter((i)=>i.kind==="image"),a=[];if(s.length){let i=s.map((o,d)=>De(o,`${e}-vid-${d}`)).join("");a.push(`<div class="cc-pr-videos">${i}</div>`)}if(n.length){let i=n.map((o,d)=>ue(o,`${e}-img-${d}`)).join("");a.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${i}</div>`)}if(!a.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${a.join("")}</section>`}function Yn(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((a,i)=>{let o=`${s}-diag-${i}`,d=a.title?`<span class="cc-eyebrow">${y(a.title)}</span>`:"",r=a.caption?`<figcaption>${K(a.caption)}</figcaption>`:"";if(a.arch)return e?.archMounts.push({key:o,doc:a.arch}),`<div class="cc-pr-diagram">${d}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${y(o)}" data-preserve data-cc-arch-key="${y(o)}"></div>${r}</figure></div>`;let u=a.format??"mermaid";return e?.visualMounts?.push({key:o,format:u,source:a.source??""}),`<div class="cc-pr-diagram">${d}<figure class="cc-visual" data-cc-visual="${y(u)}" data-cc-visual-key="${y(o)}">${te(a.source??"",u)}${r}</figure></div>`}).join("")}</section>`}var Xn=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function Jn(t){let e=t.sections;if(!e)return"";let s=[];for(let[a,i]of Xn){let o=e[a];if(!o||!o.trim())continue;let d=a==="stored_data"?" highlight-warn":a==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${d}" data-pr-body="${y(a)}"><span class="cc-eyebrow">${y(i)}</span><div class="cc-prose">${ht(o)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${y(t.id)}"><summary>Full description</summary><div class="cc-prose">${ht(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${ht(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function ta(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Ws(e),n=e.items??[],a=n.length?`<ol class="cc-stack-list">${n.map((d,r)=>{let u=d.key??(d.number!=null?`#${d.number}`:""),l=d.url??d.href,c=u?l?wt(l,u):`<strong>${y(u)}</strong>`:"",p=d.title?`<span class="cc-stack-title">${y(d.title)}</span>`:"",f=d.head?`<code class="cc-head">${y(d.head.slice(0,7))}</code>`:"",m=d.status?`<span class="cc-state-pill tone-${et(d.status)}">${y(d.status)}</span>`:"";return`<li class="cc-stack-item${d.current?" current":""}"${d.current?' aria-current="step"':""}><span class="cc-stack-idx">${r+1}</span><span class="cc-stack-main">${c}${p}</span><span class="cc-stack-meta">${f}${m}</span></li>`}).join("")}</ol>`:"",i="";if(e.decides&&n.length){let d=n.filter((r)=>!r.current);if(d.length){let r=d.map((u)=>{let l=u.key??(u.number!=null?`#${u.number}`:u.title??"");return u.head?`${l} at ${u.head.slice(0,7)}`:l}).join(", ");i=`<p class="cc-stack-decides">One tap also decides ${y(r)}.</p>`}}let o=e.label&&e.label!==s?`<p class="cc-muted">${y(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${y(s||"Stack")}</span></div>${o}${a}${i}</section>`}function Fs(t){return`<details class="cc-fold-inline" data-key="ask-${y(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${y(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function ea(t){let e=t.card??t.id,s=t.options.map(qn),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${K(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${K(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${ht(t.body)}</div>`:"",a=t.facts?.length?`<div class="cc-facts">${t.facts.map((u)=>`<span class="cc-fact">${y(u.label)}: ${K(u.value)}</span>`).join("")}</div>`:"",i=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${y(t.answered.label)}</strong>${t.answered.at?` · ${y(zt(t.answered.at))}`:""}</p>`:"",o=Boolean(t.answered&&!t.answered.error),d=`<div class="cc-choices">${s.map((u,l)=>{let c=u.label===t.recommended;return`<button type="button" class="cc-choice${c?" recommended":""}" data-cc-answer="${y(e)}" data-cc-label="${y(u.label)}" data-key-idx="${l+1}"${o?" disabled":""}><span class="cc-choice-top"><strong>${y(u.label)}</strong><kbd>${l+1}</kbd></span>${c?'<span class="cc-rec">Recommended</span>':""}${u.detail?`<span class="cc-opt-detail">${K(u.detail)}</span>`:""}${u.cost?`<span class="cc-opt-cost">${K(u.cost)}</span>`:""}</button>`}).join("")}</div>`,r=t.href?wt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${y(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${r}</div>
    <h3 class="cc-card-title">${y(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${K(t.why)}</p>`:""}
    ${n}
    ${a}
    ${d}
    ${i}
    ${Fs(e)}
  </article>`}function Ds(t,e,s="pr"){let n=t.card??t.id,a=t.options??[],i=t.key??Le(t.repo,t.number)??t.id,o=t.url??Hs(t.repo,t.number)??t.href,d=t.status?`<span class="cc-state-pill tone-${Gn(t.tone,et(t.status))}">${y(t.status)}</span>`:"",r=Ws(t.stack),u=r?`<span class="cc-pill">${y(r)}</span>`:"",l=[];if(t.branch&&t.base)l.push(`<code class="cc-pr-ref">${y(t.branch)} → ${y(t.base)}</code>`);else if(t.base)l.push(`<code class="cc-pr-ref">→ ${y(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)l.push(`<span class="cc-df-count"><b class="add">+${y(t.additions??0)}</b> <b class="del">−${y(t.deletions??0)}</b></span>`);if(t.head)l.push(`<code class="cc-head">${y(t.head.slice(0,7))}</code>`);let c=[];if(t.author)c.push(`<span class="cc-muted">by ${y(t.author)}</span>`);if(t.labels?.length)for(let q of t.labels)c.push(`<span class="cc-pill">${y(q)}</span>`);let p=c.length?`<div class="cc-pr-meta">${c.join("")}</div>`:"",f=t.headline??t.title,m=t.headline&&t.title&&t.headline!==t.title?`<p class="cc-card-why">${y(t.title)}</p>`:"",b=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${K(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${K(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${K(t.lead.downstream)}</p></div>`:""}</div>`:"",h=[];if(t.risk)h.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${ht(t.risk)}</div></div>`);if(t.blocker)h.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${ht(t.blocker)}</div></div>`);let g=h.length?`<div class="cc-pr-alerts">${h.join("")}</div>`:"",x=[],S=Un(t.id,t.checks,x);Qn(t.review,x);let L=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(L!=null)x.push(`<span class="cc-fact">${y(Et(L,"file"))}</span>`);let A=x.length?`<div class="cc-facts">${x.join("")}</div>`:"",z=Zn(t,`${s}-${t.id}`),j=Yn(t,e,`${s}-${t.id}`),k=Jn(t),w=ta(t),M=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${y(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((q)=>`<li><code>${y(q)}</code></li>`).join("")}</ul></details>`:"",R=new Set(t.carried??[]),T=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!R.has(t.askedHead)),D=t.answered?.head,H=Boolean(t.answered&&!t.answered.error&&D&&t.head&&D!==t.head&&!R.has(D)),_=T?`<p class="cc-pr-stale">Asked at <code>${y(t.askedHead.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:H?`<p class="cc-pr-stale">Decided at <code>${y(D.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:"",V=Boolean(t.answered&&!t.answered.error&&!H),U=a.length?`<div class="cc-pr-picks">${a.map((q)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(q)?" primary":""}" data-cc-answer="${y(n)}" data-cc-label="${y(q)}"${t.head?` data-cc-head="${y(t.head)}"`:""}${V?" disabled":""}><span>${y(q)}</span></button>`}).join("")}</div>`:"",O=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${y(t.answered.label)}</strong>${D?` · <code>${y(D.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${y(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${o?wt(o,i):y(i)}</span>${d}${u}</div>
      ${l.length?`<div class="cc-pr-top-right">${l.join("")}</div>`:""}
    </div>
    ${p}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${y(f)}</h3>${m}</div>
    ${b}
    ${g}
    ${A}
    ${S}
    ${z}
    ${j}
    ${k}
    ${w}
    ${M}
    ${_}
    ${t.refused?`<p class="cc-error">${y(t.refused)}</p>`:""}
    ${U}
    ${O}
    ${Fs(n)}
  </article>`}function Ie(t){let e=et(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=St(t.href??`#/item/${encodeURIComponent(t.id)}`),a=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${y(n)}"><span class="cc-dot tone-${e}"></span><span>${K(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${K(t.title)}</span></span>`,i=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${y(t.id)}"><summary>${Et(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((d)=>`<li><span class="cc-dot tone-bad"></span><strong>${y(d.role)}</strong><span>${y(d.reason??d.status)}</span></li>`).join("")}</ul></details>`:"",o=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${y(t.id)}"><summary>Full brief</summary><div class="cc-prose">${ht(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${y(t.id)}">
    <div class="cc-work-row-head">${a}<span class="cc-state-pill tone-${e}">${y(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${y(s)}</p>`:""}
    ${i}
    ${o}
  </div>`}function Ns(t,e,s,n,a,i=null,o){let d=t.items?.length?new Set(t.items):null,r=s.filter((b)=>!d||d.has(b.id)||Boolean(i&&b.card&&d.has(b.card))),u=n.filter((b)=>!d||d.has(b.id)||d.has(b.key??"")||Boolean(i&&b.card&&d.has(b.card))),l=i?r.map((b,h)=>me(i,`${e}:cards:decision:${b.id}:${h}`,{...b,kind:"decision",card:b.card??b.id,blockKind:"cards"})):r.map(ea),c=i?u.map((b,h)=>me(i,`${e}:cards:pr:${b.id}:${h}`,{...b,kind:"pr",card:b.card??b.id,blockKind:"cards"})):u.map((b,h)=>Ds(b,o,`${e}:pr:${h}`)),p=new Set([...s.map((b)=>b.id),...n.map((b)=>b.id)]),f=a.filter((b)=>!p.has(b.id)&&(!d||d.has(b.id))).map(Ie),m=[...l,...c,...f];if(!m.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${m.join("")}</div>`}function _e(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function sa(t,e){let s=t.change??t.key??Le(t.repo,t.number),n=e.find((l)=>s!=null&&(l.id===s||l.key===s)||t.repo!=null&&t.number!=null&&l.repo===t.repo&&l.number===t.number);if(!n&&!_e(t))return null;let a=n?.repo??t.repo,i=n?.number??t.number,o=n?.key??t.key??Le(a,i)??t.change,d=n?.id??t.id??o??"pr",r=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,u=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:d,key:o,repo:a,number:i,card:n?.card??t.card,title:n?.title??t.title??t.headline??o??d,headline:n?.headline??t.headline,url:n?.url??t.url??Hs(a,i),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:r,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:u,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Is(t,e,s,n=null,a){let i=sa(t,s),o=t.change??t.key??Le(t.repo,t.number)??"change";if(n){let d=i?{...i,kind:"pr",card:i.card??i.id,blockKind:"change"}:{kind:"pr",id:o,key:o,card:o,title:t.title??o,blockKind:"change"};return me(n,`${e}:change:${d.id}`,d)}if(!i)return`<p class="cc-empty">Change ${y(o)} is not in the live rows.</p>`;return Ds(i,a,e)}function _s(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ie).join("")}</div>`}function qs(t,e){if(t.steps?.length){let i=new Map(e.map((r)=>[r.id,r])),o=t.steps.map((r)=>{let u=r.items??r.orders??[],l=u.map((f)=>i.get(f)).filter((f)=>Boolean(f)),c=l.filter((f)=>et(f.status)==="good").length,p=l.some((f)=>et(f.status)==="bad");return{label:r.label,total:l.length||u.length,done:c,bad:p}}),d=o.findIndex((r)=>r.done<r.total);return`<ol class="cc-progress-steps">${o.map((r,u)=>{let l=r.total?Math.round(r.done/r.total*100):0;return`<li class="${r.done===r.total&&r.total>0?"done":r.bad?"bad":u===d?"now":""}"><i style="--done:${l}%"></i><strong>${y(r.label)}</strong><small>${r.done} of ${r.total}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((i)=>t.items.includes(i.id)):e,n=s.filter((i)=>et(i.status)==="good").length,a=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${a.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ie).join("")}</div>
  </div>`}function Gs(t,e){let s=new Map(e.map((a)=>[a.id,a]));return`<ol class="cc-path">${t.steps.map((a)=>{let o=(a.items??a.orders??[]).map((c)=>s.get(c)??{id:c,title:c,status:"working"}),d=o.filter((c)=>et(c.status)==="good").length,r=o.length?Math.round(d/o.length*100):0,u=d===o.length&&o.length>0?"good":o.some((c)=>et(c.status)==="bad")?"bad":d>0?"warn":"plain",l=o.map((c)=>{let p=et(c.status),f=c.href??`#/item/${encodeURIComponent(c.id)}`;return`<li>${wt(f,c.title)}<span class="cc-state-pill tone-${p}">${y(c.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${u}"><div class="cc-path-head"><strong>${y(a.label)}</strong><span>${d} of ${o.length} done</span><i style="--done:${r}%"></i></div><ul>${l}</ul></li>`}).join("")}</ol>`}var na={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},aa={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"};function Vs(t,e){let s=e.slice(0,t.limit??12);if(!s.length)return'<p class="cc-empty">No recent activity in this scope.</p>';return`<ol class="cc-timeline">${s.map((a,i)=>{let o=a.id??`${a.at}:${a.kind}:${i}`,d=na[a.kind]??a.kind,r=St(a.href??a.url),u=r?wt(r,a.text):K(a.text);return`<li data-key="mom-${y(o)}"><time>${y(zt(a.at))}</time><p><strong>${y(d)}</strong>${a.detail?` <span class="cc-muted">${y(a.detail)}</span>`:""} ${u}</p></li>`}).join("")}</ol>`}function Ge(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,a=s.mine?" mine":s.bot?" bot":"",i=s.url?` ${wt(s.url,"on GitHub","cc-subtle-link")}`:"",o=Ge(e.get(s.id)??[],e);return`<div class="cc-df-note${a}"><strong>${y(n)}</strong>${i}<div class="cc-prose">${ht(s.body)}</div>${o}</div>`}).join("")}function ia(t,e,s,n){let a=e.filter((l)=>l.path===t.path&&!l.reply_to),i=new Map;for(let l of a)if(l.line!=null){let c=`${l.side??"RIGHT"}:${l.line}`,p=i.get(c)??[];p.push(l),i.set(c,p)}let o=a.filter((l)=>l.line==null),d=a.some((l)=>l.bot||l.mine),r=aa[t.status??"modified"]??t.status??"",u=(t.hunks??[]).map((l)=>{let c=l.lines.map((p)=>{let f=[...p.new!=null?i.get(`RIGHT:${p.new}`)??[]:[],...p.old!=null?i.get(`LEFT:${p.old}`)??[]:[]],m=p.kind==="add"?"+":p.kind==="del"?"−":" ",b=f.length?`<tr class="cc-df-notes"><td colspan="3">${Ge(f,s)}</td></tr>`:"";return`<tr class="cc-df-${y(p.kind)}"><td class="cc-df-n">${y(p.old??"")}</td><td class="cc-df-n">${y(p.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${m}</span>${y(p.text)}</td></tr>${b}`}).join("");return`<div class="cc-df-hunk">${l.why?`<p class="cc-df-why"><strong>Why:</strong> ${K(l.why)}</p>`:""}<div class="cc-df-sec">Line ${y(l.new)}${l.section?` · ${y(l.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${c}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${y(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${r?`<em>${y(r)}</em> `:""}${y(t.path)}${t.was?` <small>from ${y(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${y(t.added)}</b> <b class="del">−${y(t.removed)}</b>${a.length?` <span class="cc-pill${d?" warn":""}">${Et(a.length,"comment")}</span>`:""}</span>
    </summary>
    ${o.length?`<div class="cc-df-stale">${Ge(o,s)}</div>`:""}
    ${u||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function Us(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let a=n.comments??[],i=new Map;for(let f of a){if(!f.reply_to)continue;let m=i.get(f.reply_to)??[];m.push(f),i.set(f.reply_to,m)}let o=n.files.reduce((f,m)=>f+(Number(m.added)||0),0),d=n.files.reduce((f,m)=>f+(Number(m.removed)||0),0),r=Number(n.more)||0,u=n.files.findIndex((f)=>a.some((m)=>m.path===f.path)),l=u>=0?u:0,c=`<div class="cc-df-head">${n.title?`<strong>${y(n.title)}</strong>`:""}<span>${Et(n.files.length+r,"file")} changed</span><span class="cc-df-count"><b class="add">+${o}</b> <b class="del">−${d}</b></span></div>`,p=n.files.map((f,m)=>ia(f,a,i,m===l)).join("");return`<div class="cc-df" data-key="diff-${y(n.id)}">${c}${p}${r?`<p class="cc-muted">${Et(r,"more file")} not shown.</p>`:""}</div>`}).join("")}var Ks=96,qe=1200,oa={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},ra=["path","file_path","command","pattern","query","url","prompt","title"];function ge(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=Ks)return e;return`${e.slice(0,Ks-1)}…`}function ca(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function la(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function da(t){if(t.description?.trim())return ge(t.description);let e=ca(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return ge(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let r of ra){let u=e[r];if(typeof u==="string"&&u.trim()){n=u.trim();break}}let a=la(t.tool),i=oa[a],o=n?ge(n):"";if(i)return o?`${i[0]} ${o}`:i[1];let d=a?`${a[0].toUpperCase()}${a.slice(1)}`:t.tool;return o?`${d}: ${o}`:d}function ha(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return ge(s);return t.reason?ge(t.reason):""}function pa(t){if(t.length<=qe)return t;return`${t.slice(0,qe)}
… (${t.length-qe} more chars truncated)`}function ua(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Ut(t)}function fa(t){let e=t.at!=null?zt(t.at):"",s=t.duration_ms!=null?ua(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function ma(t,e){let s=t.run?e.find((a)=>a.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function Qs(t,e,s,n,a){let i=ma(t,e);if(!i)return'<p class="cc-empty">Run details are not in the live rows.</p>';let o=et(i.status),d=vt(i.started),r=vt(i.finished),u=o==="working",l=d!=null&&(r!=null||u)?Ut((r??s)-d):null,c=i.role.toLowerCase()==="job",p;if(i.result&&c){let k=ha(i),w=i.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,M=k&&k.toLowerCase()!==i.status.toLowerCase()?`<span>${y(k)}</span>`:"";p=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${o}"><span class="cc-dot tone-${o}" aria-hidden="true"></span><strong>${y(i.status)}</strong>${M}</p><details class="cc-fold-inline cc-run-output" data-key="output-${y(i.id)}"><summary>Output <span class="cc-pill">${Et(w,"line")}</span></summary><pre class="cc-pre"><code>${y(i.result)}</code></pre></details></section>`}else if(i.result)p=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${y(i.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${ht(i.result)}</div></details></section>`;else p=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${o}"><span class="cc-dot tone-${o}" aria-hidden="true"></span><strong>${y(i.status)}</strong>${i.progress||i.reason?`<span>${y(i.progress??i.reason)}</span>`:""}</p></section>`;let f=i.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${i.produced.map((k,w)=>{let M=St(k.href),R=St(k.url),T=M??R,D=T?wt(T,k.title):`<strong>${y(k.title)}</strong>`,H=R?Me(R):"",_=R&&(M||H&&H!==k.title)?wt(R,H,"cc-subtle-link"):"",V=k.body?`<details class="cc-fold-inline" data-key="prod-${y(i.id)}-${w}"><summary>Read record</summary><div class="cc-prose">${ht(k.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${y(i.id)}-${w}"><div class="cc-produced-head">${k.kind?`<span class="cc-pill">${y(k.kind)}</span>`:""}${D}${_}${k.path?`<code class="cc-path-code">${y(k.path)}</code>`:""}</div>${V}</div>`}).join("")}</div></section>`:"",m=n.get(i.id),b=m&&(m.status==="loaded"||m.steps.length>0)?m.steps:i.steps,h=Boolean(b?.length||m||i.has_steps===!0||i.step_count!=null&&i.step_count>0||a&&i.has_steps!==!1),g="";if(h){let k=m?.status==="loaded"||Boolean(i.steps?.length)?"1":m?.status==="loading"?"loading":"0",w=b?.length??(i.step_count!=null?Number(i.step_count)||0:void 0),M;if(m?.status==="error"&&!m.steps.length)M=`<p class="cc-error">${y(m.error??"Failed to load tool calls.")}</p>`;else if(m?.status==="loading"&&!m.steps.length)M='<p class="cc-muted">Loading tool calls…</p>';else if(b!=null)if(!b.length)M=u?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let T=b.map((_,V)=>{let U=_.ok!==!1,O=da(_),q=fa(_),lt=U?"":'<span class="cc-step-status tone-bad">failed</span>',xt=`<span class="cc-dot tone-${U?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${y(O)}</span>${lt}${q?`<span class="cc-step-meta">${y(q)}</span>`:""}`,Tt=`rstep-${y(i.id)}-${y(_.id??String(V))}`;if(_.input||_.output){let Lt=_.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${y(_.input)}</code></pre></div>`:"",st=_.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${y(pa(_.output))}</code></pre></div>`:"";return`<li data-key="${Tt}"><details><summary>${xt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${y(_.tool)}</code></div>${Lt}${st}</div></details></li>`}return`<li class="cc-step-plain" data-key="${Tt}">${xt}</li>`}).join(""),D=m?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':m?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${y(i.id)}" data-after="${y(m.next)}">Load more calls</button></div>`:"",H=m?.status==="error"?`<p class="cc-error">${y(m.error??"Failed to load more tool calls.")}</p>`:"";M=`<ol class="cc-run-steps">${T}</ol>${D}${H}`}else M='<p class="cc-muted">Open to load tool calls.</p>';let R=w!=null&&(b!=null||w>0)?` <span class="cc-pill">${m?.next!=null?`First ${Et(w,"call")}`:Et(w,"call")}</span>`:"";g=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${y(i.id)}" data-cc-steps-run="${y(i.id)}" data-cc-steps-loaded="${k}"${u?' data-cc-steps-live="1"':""}><summary>What it did${R}</summary>${M}</details></section>`}let x=[];if(i.dollars!=null)x.push(["Spend",pe(i.dollars)]);if(i.model)x.push(["Model",i.model]);if(l)x.push(["Duration",l]);if(i.host)x.push(["Host",i.host]);if(i.about)x.push(["For",i.about]);let S=i.tokens?Object.entries(i.tokens):[],L=[];if(i.attach)L.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${y(i.attach)}</code></pre></div>`);if(S.length)L.push(`<dl class="cc-facts-grid">${S.map(([k,w])=>`<div class="cc-fact-box"><dt>${y(`${k} tokens`)}</dt><dd>${y(Number(w).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let A=L.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${y(i.id)}"><summary>Details</summary><div class="cc-run-details-body">${L.join("")}</div></details>`:"",z=x.length||A?`<section class="cc-run-section" data-run-section="facts">${x.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${x.map(([k,w])=>`<div class="cc-fact-box"><dt>${y(k)}</dt><dd>${y(w)}</dd></div>`).join("")}</dl>`:""}${A}</section>`:"",j=i.title&&i.title!==t.title?i.title:"";return`<div class="cc-run" data-key="run-${y(i.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${o}">${y(i.status)}</span><strong>${y(i.role)}</strong>${j?`<span class="cc-muted">${y(j)}</span>`:""}</div>
    ${p}
    ${f}
    ${g}
    ${z}
  </div>`}function Re(t,e){return t.id??`${t.kind}-${e}-${Jt(t.title??t.kind)}`}function Ve(t,e,s){let n=s?t[s]:void 0,a=e?t[e]:void 0,i=t.all,o={};for(let d of[i,a,n]){if(!d)continue;for(let[r,u]of Object.entries(d))if(u!==void 0)o[r]=u}return o}function ga(t){return`<section class="cc-glance tone-${y(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${y(t.tone)}" aria-hidden="true"></span><strong>${y(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${K(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${K(t.next)}</strong>${t.why?` <span>${K(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function ba(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${y(e)}" data-preserve data-cc-arch-key="${y(e)}"></div>`}function wa(t,e,s){let n=(e.decisions??[]).find((a)=>a.card===s||a.id===s);if(n)return n;for(let a of Object.values(t)){let i=a.decisions?.find((o)=>o.card===s||o.id===s);if(i)return i}return}function xa(t,e){for(let s of Object.values(t)){let n=s.prs?.find((a)=>a.id===e||a.key===e);if(n)return n}return}function ka(t,e,s,n){let a="scope"in t?t.scope:void 0,i=Ve(n.rows,a,t.id);switch(t.kind){case"text":return $s(t);case"story":return Ms(t,e,n.storySteps.get(e)??0);case"callout":return Ss(t);case"risk":return Ls(t);case"compare":return Rs(t);case"before_after":return Es(t,e);case"table":return Ts(t);case"options":{if(n.hostedCards){let o=t.card?wa(n.rows,i,t.card):void 0,d=o?{...o,kind:"decision",card:o.card??t.card??o.id,title:o.title||t.title||"",why:o.why??t.text,options:o.options.length?o.options:t.options,recommended:o.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return me(n.hostedCards,`${e}:options:${d.id}:${s}`,d)}return Cs(t)}case"status":return Bs(t);case"change":{let o=i.prs??[],d=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),r=n.hostedCards&&d&&!o.some((u)=>u.id===d||u.key===d)?xa(n.rows,d):void 0;return Is(t,`${e}:${s}`,r?[...o,r]:o,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return ks(t,`${e}:${s}`);case"image":return ys(t,`${e}:${s}`);case"diagram":{let o=t.caption?`<figcaption>${K(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${ba(n,`${e}:${s}`,t.arch)}${o}</figure>`;let d=t.format??"mermaid";return n.visualMounts?.push({key:e,format:d,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${y(d)}" data-cc-visual-key="${y(e)}">${te(t.source??"",d)}${o}</figure>`}case"chart":{let o=t.caption?`<figcaption>${K(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${y(e)}">${xs(t)}${o}</figure>`}case"code":{let o=t.caption?`<figcaption>${K(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${te(t.source,t.language??"")}${o}</figure>`}case"diff":return Us(t,i.diffs??[]);case"tasks":{let o=t.items?.length?(i.tasks??[]).filter((d)=>t.items.includes(d.id)):i.tasks??[];return zs(t,o,n.now)}case"cards":return Ns(t,`${e}:${s}`,i.decisions??[],i.prs??[],i.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return _s(t,i.items??[]);case"progress":return qs(t,i.items??[]);case"path":return Gs(t,i.items??[]);case"timeline":return Vs(t,i.moments??[]);case"run":return Qs(t,i.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let o=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${y(e)}" data-preserve data-cc-custom-key="${y(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${y(t.title||"Custom interactive view")}" style="height:${o}px" data-cc-frame="${y(e)}"></iframe></div>`}default:return""}}function Ke(t,e,s,n,a=!1){let i=ka(t,e,s,n),o=y(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${o}" data-key="${y(e)}" data-cc-block="${o}">${i}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(a)return`<div class="cc-tab-inner cc-hosted-card" data-key="${y(e)}" data-cc-block="${o}">${i}</div>`;return`<section class="cc-block kind-${o} cc-hosted-card" data-key="${y(e)}" data-cc-block="${o}">${i}</section>`}let d=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,r=t.kind==="change"&&_e(t),u=!a&&!r&&t.title?`<h2 class="cc-block-title">${y(t.title)}</h2>`:"",l=!a&&d?`<p class="cc-block-intro">${K(t.text)}</p>`:"",c=`${u}${l}${i}`;if(a)return`<div class="cc-tab-inner" data-key="${y(e)}" data-cc-block="${o}">${c}</div>`;return`<section class="cc-block kind-${o}" data-key="${y(e)}" data-cc-block="${o}">${c}</section>`}function Zs(t,e){let s=[],n=new Set;for(let a=0;a<t.blocks.length;a++){let i=t.blocks[a],o=Re(i,a);if(i.group){if(n.has(i.group))continue;n.add(i.group);let d=i.group,r=t.blocks.map((f,m)=>({b:f,idx:m,key:Re(f,m)})).filter((f)=>f.b.group===d),u=`grp-${Jt(d)}`,l=Math.min(e.groupTabs.get(u)??0,r.length-1),c=r[l],p=r.map((f,m)=>{let b=f.b.title||f.b.kind.replace(/_/g," ");return`<button type="button" role="tab" aria-selected="${m===l}" class="cc-tab${m===l?" on":""}" data-cc-tab="${y(u)}" data-index="${m}">${y(b)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${y(u)}" data-cc-group-key="${y(u)}" data-cc-group-len="${r.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${y(d)}</h2><div class="cc-tablist" role="tablist">${p}</div></div><div class="cc-tabpanel" role="tabpanel">${Ke(c.b,c.key,c.idx,e,!0)}</div></section>`);continue}if(i.fold){let d=i.title||i.kind.replace(/_/g," "),r=i.text&&i.kind!=="text"&&i.kind!=="callout"&&i.kind!=="risk"&&i.kind!=="status"?`<span>${y(i.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${y(o)}"><summary><strong>${y(d)}</strong>${r}</summary><div class="cc-fold-body">${Ke(i,o,a,e,!0)}</div></details>`);continue}s.push(Ke(i,o,a,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${y(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${K(t.summary)}</p>`:""}
    </header>
    ${t.glance?ga(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function ya(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let a=0;a<s.length;a++){let i=s[a].id;if(i)n.set(i,a)}for(let a of e){let i=a.id?n.get(a.id):void 0;if(i!=null)s[i]=a;else{if(a.id)n.set(a.id,s.length);s.push(a)}}return s}class Ue extends HTMLElement{#t;#h;#r=null;#s=null;#a={};#f=null;#m=null;#g=null;#b=null;#c=new Map;#w=new Map;#o=new Map;#i=new Map;#p=new Map;#x=new Set;#l=new Map;#d=new Map;#y=new Map;#v;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=gs,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#A(e)),this.#t.addEventListener("change",(e)=>this.#P(e)),this.#t.addEventListener("input",(e)=>this.#H(e)),this.#t.addEventListener("submit",(e)=>this.#F(e)),this.#t.addEventListener("toggle",(e)=>this.#W(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#z(e),!0),this.addEventListener("keydown",(e)=>this.#D(e)),this.#v=(e)=>this.#B(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#v),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#v),this.#S()}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#k()}get rows(){return this.#a}set rows(t){this.#a={...t},this.#e(),this.#k()}get now(){return this.#f}set now(t){if(this.#f=t,this.#s)this.#e()}get cardRenderer(){return this.#m}set cardRenderer(t){if(this.#m=t,this.#$(),this.#s)this.#e()}get visualRenderer(){return this.#g}set visualRenderer(t){if(this.#g=t,this.#s)this.#e()}get loadSteps(){return this.#b}set loadSteps(t){if(this.#b=t,this.#i.clear(),this.#p.clear(),this.#s)this.#e(),this.#k()}updateRows(t,e){if(typeof t==="string")this.#a={...this.#a,[t]:{...this.#a[t]??{},...e??{}}};else{let s={...this.#a};for(let[n,a]of Object.entries(t))s[n]={...s[n]??{},...a};this.#a=s}this.#e(),this.#k()}completeResponse(t,e){let s=this.#y.get(t);if(!s)return;if(e.done||e.error)this.#y.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#S(),this.#$(),this.#x.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#m?[]:null,e=[],s=[],n={rows:this.#a,now:this.#f??Date.now(),storySteps:this.#c,groupTabs:this.#w,archMounts:e,visualMounts:s,runSteps:this.#i,hasStepsLoader:this.#b!==null,hostedCards:t,headless:this.hasAttribute("headless")},a=Zs(this.#s,n);if(us(this.#h,a),this.#j(),this.#E(t),this.#R(e),this.#C(),this.#g)this.#T(s);this.dataset.ccState="ready"}#S(){for(let t of this.#o.values())t.handle.destroy();this.#o.clear()}#R(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#o)if(!e.has(s))n.handle.destroy(),this.#o.delete(s);for(let{key:s,doc:n}of t){let a=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!a)continue;let i=JSON.stringify(n),o=this.#o.get(s);if(o&&o.host===a){if(a.dataset.archState=o.ready?"ready":"loading",o.digest!==i)o.digest=i,o.handle.update(n);continue}if(o)o.handle.destroy();a.dataset.archState="loading";let d=ds(a,n,{compact:!1}),r={host:a,handle:d,digest:i,ready:!1};this.#o.set(s,r),d.ready.then(()=>{if(this.#o.get(s)?.handle===d)r.ready=!0,a.dataset.archState="ready"})}}#$(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#E(t){let e=this.#m;if(!e||!t){this.#$();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,a]of this.#d)if(!s.has(n))a.el.remove(),this.#d.delete(n);for(let{slotName:n,card:a}of t){let i=JSON.stringify(a),o=this.#d.get(n);if(o&&o.digest===i&&o.renderer===e)continue;let d=o?.el??document.createElement("div");if(d.className="cc-card-host",d.slot=n,d.dataset.ccCardHost=a.card??a.id,!o)this.appendChild(d);d.replaceChildren(),this.#d.set(n,{el:d,digest:i,renderer:e}),e(a,d)}}#T(t){let e=this.#g;if(!e)return;for(let{key:s,format:n,source:a}of t){let i=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(i)e(i,n,a)}}#C(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Re(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let a=Jt(`${s.html??""}
${s.css??""}
${s.code??""}`),i=this.#l.get(e);if(!i||i.iframe!==n||i.digest!==a){let o={iframe:n,block:s,key:e,digest:a,ready:!1};this.#l.set(e,o),n.dataset.kitState="loading",n.srcdoc=ms(e,s)}else if(i.block=s,i.ready)this.#L(i)}}#L(t){let e=t.block.scope??"all",s=Ve(this.#a,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#f??Date.now()},"*")}#B(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#L(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let a=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(a,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let a=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(a,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let a=Array.isArray(e.picks)?e.picks.filter((i)=>typeof i?.card==="string"&&typeof i?.label==="string"):[];if(a.length)this.#n("cc-answers",{picks:a,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let a=St(e.route);if(a)this.#n("cc-open",{route:a,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#y.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#A(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let a=e.closest("[data-cc-step]");if(a?.dataset.ccStep&&a.dataset.index!=null){this.#c.set(a.dataset.ccStep,Number(a.dataset.index)),this.#e();return}let i=e.closest("[data-cc-tab]");if(i?.dataset.ccTab&&i.dataset.index!=null){this.#w.set(i.dataset.ccTab,Number(i.dataset.index)),this.#e();return}let o=e.closest("[data-cc-more-steps]");if(o?.dataset.ccMoreSteps&&o.dataset.after!=null){this.#u(o.dataset.ccMoreSteps,Number(o.dataset.after));return}let d=e.closest("[data-cc-seek]");if(d?.dataset.ccSeek&&d.dataset.ccAt!=null){let u=d.dataset.ccSeek,l=Number(d.dataset.ccAt),c=this.#t.querySelector(`video[data-cc-video="${CSS.escape(u)}"]`);if(c&&Number.isFinite(l))c.currentTime=l,this.#M(u,l);return}let r=e.closest("[data-cc-zoom-src]");if(r?.dataset.ccZoomSrc){let u=ie(r.dataset.ccZoomSrc);if(u){let l=r.dataset.ccZoomAlt??"",c=r.dataset.ccZoomCaption||l;this.#O(u,l,c)}return}}#O(t,e,s){if(!this.#r){let o=document.createElement("dialog");o.className="cc-lightbox",o.addEventListener("click",(d)=>{if(d.target===o)o.close()}),o.addEventListener("close",()=>{o.replaceChildren()}),this.#r=o,this.#t.append(o)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let a=document.createElement("figure");a.className="cc-lightbox-figure";let i=document.createElement("img");if(i.className="cc-lightbox-img",i.src=t,i.alt=e,a.append(i),s){let o=document.createElement("figcaption");o.className="cc-lightbox-caption",o.textContent=s,a.append(o)}this.#r.replaceChildren(n,a),this.#r.showModal()}#z(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#M(s,e.currentTime)}#j(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#M(e,t.currentTime)}}#M(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),a=0;for(let i=0;i<n.length;i++)if(Number(n[i].dataset.ccAt??0)<=e+0.05)a=i;for(let i=0;i<n.length;i++){let o=i===a;n[i].classList.toggle("on",o),n[i].setAttribute("aria-pressed",String(o))}}#P(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#H(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#W(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#u(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#i.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#u(s,n.steps.length,!0)}}#k(){if(!this.#s){this.#x.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let a=s.dataset.ccStepsLive==="1";if(a)t.add(n);let i=this.#x.has(n);if(!s.open||!a&&!i)continue;let o=this.#i.get(n);if(o){if(o.status==="loading"||o.refreshing||o.next!=null)continue;this.#u(n,o.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#u(n)}this.#x=t}#u(t,e,s=!1){let n=this.#i.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let a=this.#b;if(!a)return;let i=e!=null&&n?n.steps:[],o=(this.#p.get(t)??0)+1;if(this.#p.set(t,o),s&&n)this.#i.set(t,{...n,refreshing:!0});else this.#i.set(t,{status:"loading",steps:i}),this.#e();Promise.resolve().then(()=>a(t,e)).then((d)=>{if(this.#p.get(t)!==o)return;let r=Array.isArray(d)?{steps:d}:d;this.#i.set(t,{status:"loaded",steps:ya(i,r.steps),next:r.next}),this.#e()}).catch((d)=>{if(this.#p.get(t)!==o)return;let r=d instanceof Error?d.message:String(d);this.#i.set(t,{status:"error",steps:i,error:r}),this.#e()})}#F(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#D(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;if(t.composedPath().some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,a=Number(s.dataset.ccStoryLen??0),i=this.#c.get(n)??0;if(i<a-1)t.preventDefault(),this.#c.set(n,i+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,a=this.#c.get(n)??0;if(a>0)t.preventDefault(),this.#c.set(n,a-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,a=Number(s.dataset.ccGroupLen??0);if(a>1){t.preventDefault();let o=((this.#w.get(n)??0)+(t.key==="]"?1:-1)+a)%a;this.#w.set(n,o),this.#e()}}return}if(/^[1-9]$/.test(t.key)){let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function Ys(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,Ue)}Ys();export{Ys as defineCcPage,Ue as CcPage};
