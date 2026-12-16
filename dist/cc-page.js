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
`,ss={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},tn={...ss,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ns={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:12.5,weight:650,lh:15,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:12,weight:700,lh:15,sans:!0},tag:{size:11,weight:700,lh:13,sans:!0},lane:{size:11.5,weight:650,lh:14,sans:!0},disc:{size:12,weight:700,lh:15,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},en={...ns,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},Ze={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},sn={sketch:{ty:ss,glimpse:tn,ly:Ze,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ns,glimpse:en,ly:{...Ze,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var nn={main:0,background:1,control:2},Ce=["Main path","Background","Control"],on={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},an={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},Ye={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},rn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},Xe=new Set(["service","worker","app"]),de=new Set(["store","log"]),cn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},ke={ok:"✓",fail:"✗",warn:"!",info:""},ln={ok:"ok",fail:"fail",pending:"wait"},ht=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),kt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},he=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),Et=(t,e,s)=>Math.max(e,Math.min(s,t)),it=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),ye=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),ie=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),dn=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),ve=null,Me=new Map,nt=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Me.has(s))ve=ve||document.createElement("canvas").getContext("2d"),ve.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Me.set(s,ve.measureText(t).width);return Me.get(s)},hn=(t,e,s)=>{if(nt(t,s)<=e)return[t];let n=[],o="";for(let i of t.split(/(?<=[/_.:-])/))for(let a of nt(i,s)>e?[...i]:[i])if(o&&nt(o+a,s)>e)n.push(o),o=a;else o+=a;if(o)n.push(o);return n},lt=(t,e,s)=>{let n=[],o="";for(let i of String(t).split(/\s+/).filter(Boolean).flatMap((a)=>hn(a,e,s))){let a=o?`${o} ${i}`:i;if(!o||nt(a,s)<=e)o=a;else n.push(o),o=i}if(o)n.push(o);return n},pn=(t,e,s)=>{let n=lt(t,e,s),o=e;if(n.length>2){let c=lt(t,e*1.3,s);if(c.length<n.length)n=c,o=e*1.3}if(n.length<2)return n;let i=Math.min(o,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((c)=>nt(c,s)))),a=o;while(a-i>2){let c=(i+a)/2;if(lt(t,c,s).length<=n.length)a=c;else i=c}return lt(t,a,s)},os=0,ze=new Set,pe=!1,un=()=>pe||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,Je=!1,fn=()=>{if(Je)return;Je=!0;let t=()=>{for(let e of ze)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{pe=!0,t()}),addEventListener("afterprint",()=>{pe=!1,t()})},Be=null,mn=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},gn=()=>{if(!Be){let t=mn().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));Be=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Me.clear(),os+=1})}return Be},bn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=Js,(s?e:document.head).append(n)},wn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},xn=()=>{let t=(n,o)=>{let i=document.createElementNS("http://www.w3.org/2000/svg","g"),a=document.createElementNS("http://www.w3.org/2000/svg","path");if(a.setAttribute("d",n),a.setAttribute("fill",o.fill||"none"),a.setAttribute("stroke",o.stroke||"#000"),a.setAttribute("stroke-width",o.strokeWidth??1),a.setAttribute("stroke-linecap","round"),a.setAttribute("stroke-linejoin","round"),o.strokeLineDash)a.setAttribute("stroke-dasharray",o.strokeLineDash.join(" "));return i.append(a),i},e=(n,o)=>`M ${n.map(([i,a])=>`${i} ${a}`).join(" L ")}${o?" Z":""}`,s=(n,o,i,a)=>`M ${n-i/2} ${o} A ${i/2} ${a/2} 0 1 0 ${n+i/2} ${o} A ${i/2} ${a/2} 0 1 0 ${n-i/2} ${o} Z`;return{line:(n,o,i,a,c)=>t(`M ${n} ${o} L ${i} ${a}`,c),linearPath:(n,o)=>t(e(n,!1),o),polygon:(n,o)=>t(e(n,!0),o),path:(n,o)=>t(n,o),circle:(n,o,i,a)=>t(s(n,o,i,i),a),ellipse:(n,o,i,a,c)=>t(s(n,o,i,a),c),rectangle:(n,o,i,a,c)=>{let r=Math.max(0,Math.min(8,i/4,a/4));return t(`M ${n+r} ${o} H ${n+i-r} Q ${n+i} ${o} ${n+i} ${o+r} V ${o+a-r} Q ${n+i} ${o+a} ${n+i-r} ${o+a} H ${n+r} Q ${n} ${o+a} ${n} ${o+a-r} V ${o+r} Q ${n} ${o} ${n+r} ${o} Z`,c)}}};function ts(t,e,s,n){let o=Object.entries(t),i=n||[],a=(u,h,g,p,m,x)=>{let S=Math.min(u,g),L=Math.max(u,g),C=Math.min(h,p),B=Math.max(h,p);return L>m.x-x&&S<m.x+m.w+x&&B>m.y-x&&C<m.y+m.h+x},c=(u,h,g)=>{for(let p=0;p<u.length-1;p++){let[m,x]=u[p],[S,L]=u[p+1];for(let[C,B]of o){if(C===h&&p===0||C===g&&p===u.length-2)continue;if(a(m,x,S,L,B,7))return!0}}return!1},r=(u)=>u.slice(1).reduce((h,g,p)=>h+Math.abs(g[0]-u[p][0])+Math.abs(g[1]-u[p][1]),0),f=(u,h)=>{let g=0;for(let p=0;p<u.length-1;p++){let[m,x]=u[p],[S,L]=u[p+1];for(let C of h)for(let B=0;B<C.length-1;B++){let[W,k]=C[B],[w,$]=C[B+1],R=x===L;if(R===(k===$)){if(R&&Math.abs(x-k)<6&&Math.min(m,S)<Math.max(W,w)&&Math.min(W,w)<Math.max(m,S))g+=2;if(!R&&Math.abs(m-W)<6&&Math.min(x,L)<Math.max(k,$)&&Math.min(k,$)<Math.max(x,L))g+=2;continue}let[P,j,I]=R?[m,S,x]:[W,w,k],[K,U,O]=R?[W,k,$]:[m,x,L];if(K>Math.min(P,j)&&K<Math.max(P,j)&&I>Math.min(U,O)&&I<Math.max(U,O))g+=1}}return g},d=(u,h)=>{let g=t[u],p=t[h],m=[],x=g.x+g.w/2,S=g.y+g.h/2,L=p.x+p.w/2,C=p.y+p.h/2,B=Math.max(g.y,p.y),W=Math.min(g.y+g.h,p.y+p.h);if(W-B>=22){let O=(B+W)/2;if(g.x+g.w<=p.x)m.push({pts:[[g.x+g.w,O],[p.x,O]],straight:!0});else if(p.x+p.w<=g.x)m.push({pts:[[g.x,O],[p.x+p.w,O]],straight:!0})}let k=Math.max(g.x,p.x),w=Math.min(g.x+g.w,p.x+p.w);if(w-k>=22){let O=(k+w)/2;if(g.y+g.h<=p.y)m.push({pts:[[O,g.y+g.h],[O,p.y]],straight:!0});else if(p.y+p.h<=g.y)m.push({pts:[[O,g.y],[O,p.y+p.h]],straight:!0})}let $=Et(C,g.y+14,g.y+g.h-14),R=Et(S,p.y+14,p.y+p.h-14),T=Et(L,g.x+14,g.x+g.w-14),P=Et(x,p.x+14,p.x+p.w-14),j=(O,G)=>G>O.x+O.w?O.x+O.w:O.x,I=(O,G)=>G>O.y+O.h?O.y+O.h:O.y,K=(O,G)=>G>=O.x+O.w||G<=O.x,U=(O,G)=>G>=O.y+O.h||G<=O.y;if(U(p,$)&&K(g,P))m.push({pts:[[j(g,P),$],[P,$],[P,I(p,$)]]});if(K(p,T)&&U(g,R))m.push({pts:[[T,I(g,R)],[T,R],[j(p,T),R]]});for(let O of e){if(!K(g,O)||!K(p,O))continue;if(Math.abs($-R)<1)m.push({pts:[[j(g,O),$],[j(p,O),R]],straight:!0,via:!0});else m.push({pts:[[j(g,O),$],[O,$],[O,R],[j(p,O),R]],gut:["v",O]})}for(let O of s){if(!U(g,O)||!U(p,O))continue;if(Math.abs(T-P)<1)continue;m.push({pts:[[T,I(g,O)],[T,O],[P,O],[P,I(p,O)]],gut:["h",O]})}return m},l=(u,h,g)=>{let p=0;for(let m=0;m<u.length-1;m++){let[x,S]=u[m],[L,C]=u[m+1];for(let[B,W]of o){if(B===h&&m===0||B===g&&m===u.length-2)continue;if(a(x,S,L,C,W,7))p+=1}}return p},b=(u,h)=>{let g=t[u],p=t[h],m=g.y+g.h/2,x=p.y+p.h/2,S=g.x+g.w/2,L=p.x+p.w/2,C=($,R)=>R>=$.x+$.w||R<=$.x,B=($,R)=>R>=$.y+$.h||R<=$.y,W=($,R)=>R>$.x+$.w?$.x+$.w:$.x,k=($,R)=>R>$.y+$.h?$.y+$.h:$.y,w=[];for(let $ of s){for(let R of e){if(!C(g,R))continue;for(let T of e){if(!C(p,T))continue;w.push({pts:[[W(g,R),m],[R,m],[R,$],[T,$],[T,x],[W(p,T),x]]})}if(B(p,$))w.push({pts:[[W(g,R),m],[R,m],[R,$],[L,$],[L,k(p,$)]]})}if(B(g,$)){for(let R of e)if(C(p,R))w.push({pts:[[S,k(g,$)],[S,$],[R,$],[R,x],[W(p,R),x]]})}}return w.map(($)=>({...$,pts:$.pts.filter((R,T,P)=>T===0||R[0]!==P[T-1][0]||R[1]!==P[T-1][1])}))};return(u,h,g)=>{let p=null,m=(x)=>r(x.pts)+(x.pts.length-2)*48+f(x.pts,g)*36+i.reduce((S,L)=>S+x.pts.slice(1).filter((C,B)=>a(x.pts[B][0],x.pts[B][1],C[0],C[1],L,2)).length,0)*400;for(let x of[...d(u,h),...b(u,h)]){if(x.via)continue;if(c(x.pts,u,h))continue;let S=m(x);if(!p||S<p.score)p={...x,score:S}}if(p)return p;for(let x of[...d(u,h),...b(u,h)]){if(x.via)continue;let S=l(x.pts,u,h)*2000+m(x);if(!p||S<p.score)p={...x,score:S,loose:!0}}return p}}function es(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[o,i]=s.gut,[a,c]=[s.pts[n],s.pts[n+1]],r=o==="v"?Math.min(a[1],c[1]):Math.min(a[0],c[0]),f=o==="v"?Math.max(a[1],c[1]):Math.max(a[0],c[0]),d=`${o}${Math.round(i)}`;if(!e.has(d))e.set(d,[]);e.get(d).push({r:s,kind:o,lo:r,hi:f})});for(let s of e.values()){let n=[];for(let o of s){let i=0;for(let c of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((r)=>r.off===c&&r.lo<o.hi+14&&o.lo<r.hi+14)){i=c;break}n.push({off:i,lo:o.lo,hi:o.hi});let a=o.kind==="v"?0:1;o.r.pts[1][a]+=i,o.r.pts[2][a]+=i}}}function Ae(t,e=null){let s=t.map((u)=>({...u})),n=[],o=(u)=>e?Math.max(0,e.x0-u.x)+Math.max(0,u.x+u.w-e.x1):0,i=(u,[[h,g],[p,m]])=>{let x=Math.ceil(Math.hypot(p-h,m-g)/3);for(let S=0;S<=x;S++){let L=h+(p-h)*S/x,C=g+(m-g)*S/x;if(L>u.x&&L<u.x+u.w&&C>u.y&&C<u.y+u.h)return!0}return!1},a=(u)=>s.every((h)=>!(u.x<h.x+h.w&&h.x<u.x+u.w&&u.y<h.y+h.h&&h.y<u.y+u.h))&&!n.some((h)=>i(u,h)),c=(u,h)=>{for(let g=0;g<u.length-1;g++){let[p,m]=u[g],[x,S]=u[g+1];if(Math.max(p,x)>h.x&&Math.min(p,x)<h.x+h.w&&Math.max(m,S)>h.y&&Math.min(m,S)<h.y+h.h)return!0}return!1},r=(u,h,g)=>[[Et(h,u.x,u.x+u.w),Et(g,u.y,u.y+u.h)],[h,g]],f=(u,[h,g],[p,m])=>{let x=(p-h)**2+(m-g)**2,S=x?Et(((u.x+u.w/2-h)*(p-h)+(u.y+u.h/2-g)*(m-g))/x,0.15,0.85):0.5;return r(u,h+(p-h)*S,g+(m-g)*S)},d=([[u,h],[g,p]])=>{let m=Math.ceil(Math.hypot(g-u,p-h)/4);for(let x=1;x<m;x++){let S=u+(g-u)*x/m,L=h+(p-h)*x/m;if(s.some((C)=>S>C.x&&S<C.x+C.w&&L>C.y&&L<C.y+C.h))return!0}return!1},l=(u,h,g,p,m,x,S)=>{let L=null;for(let C=30;C<=(x||520);C+=14){let B=null;for(let W=0;W<24;W++){let k=W/24*Math.PI*2,w={x:h+Math.cos(k)*C-u.w/2,y:g+Math.sin(k)*C-u.h/2,w:u.w,h:u.h};if(!a(w))continue;let $=p.filter((I)=>c(I,w)).length,R=S?S(w):null;if(m&&(m==="clear"&&$||!R))continue;let T=R?p.filter((I)=>c(I,{x:Math.min(R[0][0],R[1][0]),y:Math.min(R[0][1],R[1][1]),w:Math.max(1,Math.abs(R[1][0]-R[0][0])),h:Math.max(1,Math.abs(R[1][1]-R[0][1]))})).length:0,P=o(w),j=$*4000+P*8+T*40+C*0.12;if(!B||j<B.score)B={r:w,cost:$,ox:P,lc:T,score:j}}if(B){if(!L||B.score<L.score)L=B;if(!B.cost&&!B.ox&&!B.lc)return B.r}}return L?L.r:null},b=(u,h,g,p)=>{let m=[];for(let P=0;P<h.length-1;P++)m.push([h[P],h[P+1],Math.abs(h[P+1][0]-h[P][0])+Math.abs(h[P+1][1]-h[P][1])]);m.sort((P,j)=>j[2]-P[2]);let x=null;if(m.forEach(([P,j,I],K)=>{if(I<10)return;let U=Math.abs(P[1]-j[1])<Math.abs(P[0]-j[0]);for(let O of[0.5,0.38,0.62,0.26,0.74,0.14,0.86]){let G=P[0]+(j[0]-P[0])*O,at=P[1]+(j[1]-P[1])*O;for(let pt of[5,13,24,38]){let Ct=U?[[G-u.w/2,at-u.h-pt],[G-u.w/2,at+pt]]:[[G+pt,at-u.h/2],[G-u.w-pt,at-u.h/2]];for(let[Ft,rt]of Ct){let Bt={x:Ft,y:rt,w:u.w,h:u.h};if(!a(Bt))continue;let Nt=g.filter((zt)=>c(zt,Bt)).length,At=o(Bt),gt=Math.abs(O-0.5)*30+pt*1.1+K*8+Nt*4000+At*8;if(!x||gt<x.cost)x={r:Bt,cost:gt,n:Nt,ox:At}}}}}),x&&!x.n&&!x.ox)return s.push(x.r),{r:x.r,leader:null};let[S,L]=m[0]||[h[0],h[h.length-1]],C=(S[0]+L[0])/2,B=(S[1]+L[1])/2,W=p?(P)=>f(P,S,L):(P)=>r(P,C,B),k=(P)=>m.flatMap(([j,I])=>[0.5,0.3,0.7,0.15,0.85].map((K)=>r(P,j[0]+(I[0]-j[0])*K,j[1]+(I[1]-j[1])*K))).find((j)=>!d(j))||null,w=(P)=>{let j=W(P);return d(j)?k(P):j},$=l(u,C,B,g,"clear",e?220:140,w);if(x&&!x.n&&(!$||o($)>=x.ox))return s.push(x.r),{r:x.r,leader:null};if(x&&!$)return s.push(x.r),{r:x.r,leader:null};let R=$||l(u,C,B,g,"tied",520,w)||l(u,C,B,g);if(!R)return null;let T=w(R);if(s.push(R),T)n.push(T);return{r:R,leader:T}};return b.around=(u,h,g,p)=>{let m=[];for(let B of[12,26,44])m.push([h.x+h.w+B,h.y+h.h-u.h+8],[h.x+h.w+B,h.y-4],[h.x+h.w-u.w+20,h.y+h.h+B],[h.x,h.y+h.h+B],[h.x+h.w-u.w,h.y-u.h-B],[h.x-u.w-B,h.y+h.h-u.h],[h.x-u.w-B,h.y]);let x=(B)=>p?Math.max(0,p.x-B.x)+Math.max(0,B.x+B.w-p.x-p.w)+Math.max(0,p.y-B.y)+Math.max(0,B.y+B.h-p.y-p.h):0,S=(B)=>g.filter((W)=>c(W,B)).length,L=null;if(m.forEach(([B,W],k)=>{let w={x:B,y:W,w:u.w,h:u.h};if(!a(w))return;let $=S(w),R=o(w),T=k+$*4000+x(w)*0.6+R*8;if(!L||T<L.cost)L={r:w,cost:T,n:$,ox:R}}),L&&(L.n||L.ox)){let B=h.x+h.w/2,W=h.y+h.h/2;for(let k of[!1,!0])for(let w=30;w<=260&&(L.n||L.ox&&!k);w+=14)for(let $=0;$<24;$++){let R=$/24*Math.PI*2,T={x:B+Math.cos(R)*w-u.w/2,y:W+Math.sin(R)*w-u.h/2,w:u.w,h:u.h};if(a(T)&&!S(T)&&(!e||!o(T)||k&&L.n)&&(k||!x(T))){L={r:T,n:0,ox:o(T)};break}}}let C=L?L.r:l(u,h.x+h.w/2,h.y+h.h/2,g);if(C)s.push(C);return C},b.add=(u)=>s.push(u),b.free=a,b}var $e=(t,e)=>{let s=t.slice(1).map((n,o)=>{let i=t[o],a=Math.abs(n[1]-i[1])<Math.abs(n[0]-i[0]);return{h:a,off:e*(a?Math.sign(n[0]-i[0]):Math.sign(n[1]-i[1]))}});return t.map(([n,o],i)=>{let a=n,c=o;for(let r of i===0?[s[0]]:i===t.length-1?[s[s.length-1]]:[s[i-1],s[i]])if(r.h)c=o+r.off;else a=n-r.off;return[a,c]})};function je(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],o=t.links||[],i=t.stories||[],a=t.path&&t.path.steps||[],c={},r={},f=(p,m)=>{if(Object.hasOwn(c,p))s.push(`id "${p}" is used twice; ids are unique across groups, blocks, parts and stories`);else c[p]=m};for(let p of n)f(p.id,"group");for(let p of t.blocks){f(p.id,"block"),r[p.id]=p.id;for(let m of p.parts||[])f(m.id,"part"),r[m.id]=p.id}for(let p of i)f(p.id,"story");let d=he(n);for(let p of n)if((p.kind||"zone")==="process"){if(!p.in)s.push(`group "${p.id}": a process group needs "in" naming the machine group it runs on`);else if(!d[p.in]||d[p.in].kind!=="machine")s.push(`group "${p.id}": "in" names "${p.in}", which is not a machine group`)}else if(p.in)s.push(`group "${p.id}": only a process group takes "in"`);let l=(p,m,x)=>{if(c[x]!=="block"&&c[x]!=="part")s.push(`${p}: "${m}" names "${x}", which is not a block or part`)};for(let p of t.blocks){if(p.group&&c[p.group]!=="group")s.push(`block "${p.id}": "group" names "${p.group}", which is not a group`);let m=de.has(p.kind);if(m&&!p.medium)s.push(`block "${p.id}": a ${p.kind} block needs a "medium"`);if(!m){for(let x of["medium","tag","contents"])if(p[x]!=null)s.push(`block "${p.id}": only store and log blocks take "${x}"`)}for(let x of p.parts||[]){if(x.shape==="store"&&!x.medium)s.push(`part "${x.id}": a store part needs a "medium"`);if(x.shape!=="store"){for(let S of["medium","tag"])if(x[S]!=null)s.push(`part "${x.id}": only a store part takes "${S}"`)}}}o.forEach((p,m)=>{if(l(`link ${m+1}`,"from",p.from),l(`link ${m+1}`,"to",p.to),p.from===p.to)s.push(`link ${m+1}: joins "${p.from}" to itself`);else if(r[p.from]&&r[p.from]===r[p.to]&&(p.from===r[p.from]||p.to===r[p.to]))s.push(`link ${m+1}: joins block "${r[p.from]}" to one of its own parts`)}),a.forEach((p,m)=>{if(l(`path step ${m+1}`,"from",p.from),l(`path step ${m+1}`,"to",p.to),p.waitsFor!=null&&!(Number.isInteger(p.waitsFor)&&p.waitsFor>=1&&p.waitsFor<=m))s.push(`path step ${m+1}: "waitsFor" is ${p.waitsFor}, which is not an earlier step`);else if(p.waitsFor!=null&&r[p.from]&&r[p.from]===r[p.to])s.push(`path step ${m+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${r[p.from]}"`);if(p.mark!=null)s.push(`path step ${m+1}: "mark" belongs only on story steps`)});let b=new Set;for(let p of i){if(b.has(p.label))s.push(`story label "${p.label}" is used twice`);b.add(p.label),(p.steps||[]).forEach((m,x)=>{if(l(`story "${p.id}" step ${x+1}`,"from",m.from),l(`story "${p.id}" step ${x+1}`,"to",m.to),m.waitsFor!=null)s.push(`story "${p.id}" step ${x+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((p,m)=>{if(p.link==null){l(`note ${m+1}`,"on",p.on);return}if(p.on!=null)s.push(`note ${m+1}: give "on" or "link", not both`);if(l(`note ${m+1}`,"link.from",p.link.from),l(`note ${m+1}`,"link.to",p.link.to),!o.some((x)=>x.from===p.link.from&&x.to===p.link.to||x.from===p.link.to&&x.to===p.link.from))s.push(`note ${m+1}: no link joins "${p.link.from}" and "${p.link.to}"`)});let u=t.start||{};if(u.story!=null&&c[u.story]!=="story")s.push(`start: "story" names "${u.story}", which is not a story`);if(u.block!=null){let p=t.blocks.find((m)=>m.id===u.block);if(!p)s.push(`start: "block" names "${u.block}", which is not a block`);else if(!(p.parts||[]).length&&!(p.contents||[]).length)s.push(`start: block "${p.id}" has no parts to open`)}if(e.derived)return s;let h=new Set([...o,...a,...i.flatMap((p)=>p.steps||[])].flatMap((p)=>[p.from,p.to]));for(let p of t.blocks)for(let m of p.parts||[])if(!h.has(m.id))s.push(`part "${m.id}" in block "${p.id}" is in no link or step`);let g=new Set(o.filter((p)=>r[p.from]&&r[p.to]&&r[p.from]!==r[p.to]).map((p)=>`${[r[p.from],r[p.to]].sort().join("|")}|${p.style||"sync"}`));if(g.size>12)s.push(`the links roll up to ${g.size} arrows between blocks; keep it to 12`);return s}function kn(t){let e={};for(let m of t.blocks){e[m.id]=m.id;for(let x of m.parts||[])e[x.id]=m.id}let s={},n=[],o=t.blocks.map((m,x)=>{let S=de.has(m.kind),L=m.parts||[],C=[];if(S||!L.length)s[m.id]={id:m.id,label:m.name,type:S?"store":m.kind==="actor"?"actor":"component",status:m.status||"live",what:m.about||"",medium:m.medium,tag:m.tag,holds:m.contents||[],badges:[]},C.push(m.id);for(let B of L)s[B.id]={id:B.id,label:B.name,type:B.shape==="store"?"store":"component",status:B.status||"live",what:B.about||"",medium:B.medium,tag:B.tag,holds:[],badges:B.badges||[]},n.push({part:B.id,shape:B.shape,role:B.role}),C.push(B.id);return{id:m.id,kind:m.kind,name:m.name,role:m.role,what:m.about||"",frame:m.group||null,members:C,medium:m.medium,tag:m.tag,status:m.status||"live",critical:!!m.critical,badges:m.badges||[],lane:m.lane||null,open:L.length>0||(m.contents||[]).length>0,index:x}}),i=he(t.blocks),a=(m)=>{if(s[m])return m;let x=i[m].parts;return(x.find((S)=>S.shape!=="store")||x[0]).id},c={},r=[];(t.links||[]).forEach((m,x)=>{let S=m.style||"sync",L={id:`l${x}`,src:m.from,dst:m.to,from:a(m.from),to:a(m.to),label:m.label||"",kind:S,mode:S==="sync"||S==="control"?"sync":"async",critical:!1,hidden:!!m.hidden};c[L.id]=L;let C=e[m.from],B=e[m.to];if(C===B)return;let W=`${[C,B].sort().join("|")}|${S}`,k=r.find((w)=>w.key===W);if(!k)k={key:W,from:C,to:B,kind:S,label:"",flows:[],hidden:!0},r.push(k);if(!k.label)k.label=L.label;k.flows.push(L.id),k.hidden=k.hidden&&L.hidden});let f=Object.values(c),d=(m)=>{let x=e[m.from],S=e[m.to],L=f.filter((C)=>C.src===m.from&&C.dst===m.to||C.src===m.to&&C.dst===m.from);if(!L.length&&x!==S){if(L=f.filter((C)=>e[C.src]===x&&e[C.dst]===S),!L.length)L=f.filter((C)=>e[C.src]===S&&e[C.dst]===x)}return{from:x,to:S,at:[m.from,m.to],say:m.say,flows:L.map((C)=>C.id)}},l=t.path||{title:"",steps:[]},b={title:l.title,steps:l.steps.map((m)=>({...d(m),waitsFor:m.waitsFor||null}))};for(let m of b.steps)for(let x of m.flows)c[x].critical=!0;let u=(t.stories||[]).map((m)=>({id:m.id,label:m.label,title:m.title||m.label,tone:m.tone||null,steps:m.steps.map((x)=>({...d(x),stop:x.mark==="stop",risk:x.mark==="risk"}))})),h=(m)=>{let x=new Map;return m.forEach((S,L)=>{for(let C of S.flows)if(!x.has(C))x.set(C,L+1)}),x},g={"":h(b.steps)};for(let m of u)g[m.id]=h(m.steps);let p=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((m)=>({id:m.id,scope:m.kind||"zone",label:m.label,parent:m.in||null})),blocks:o,parts:n,items:s,owner:e,flows:c,links:r.map(({key:m,...x})=>x),spine:b,paths:u,walks:g,callouts:(t.notes||[]).map((m)=>m.link?{block:null,link:[m.link.from,m.link.to],text:m.text,source:null}:{block:e[m.on],text:m.text,source:m.on}),lanes:[p.main||Ce[0],p.background||Ce[1],p.control||Ce[2]],start:t.start||null}}var yn=0;class Oe{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=sn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++yn,this.st={layout:null,stack:!1,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?xn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((o)=>{this.markReady=o}),this.interactions(),ze.add(this),fn(),this.ro=new ResizeObserver(()=>{let o=this.canvas.getBoundingClientRect(),i=`${Math.round(o.width)}x${s.dialog?Math.round(o.height):0}`;if(i===this.sized)return;this.sized=i,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),gn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=he(t.blocks),this.F=he(t.frames),this.P=he(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return ln[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(de.has(t.kind))return Ye[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return de.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=rn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(nt(t.name,this.ty.name)+e.g,this.o.compact?0:nt(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>nt(s,this.ty.name)))+e.g+e.l+e.r+4}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,o=lt(t.name,n-s.g,this.ty.name),i=this.o.compact?[]:lt(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),a=this.unbuilt(t)||!this.o.compact&&(this.tagOf(t)||t.kind==="log")?26:0,c=this.o.compact?[]:this.stripOf(t),r=this.o.compact?[]:this.heapOf(t).map((d)=>{let l=this.shapeOf(d);return{m:d,lines:lt(l&&l.role?l.role:this.labelOf(d),e-76,this.T.heap)}}),f=r.reduce((d,l)=>d+Math.max(46,l.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:o,role:i,foot:a,strip:c,heaps:r,h:s.t+o.length*this.ty.name.lh+4+i.length*this.T.role.lh+(c.length?44:0)+(f?f+6:0)+a+s.b}}heapOf(t){return Xe.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!Xe.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,o)=>o===e.path.findIndex((i)=>e.depth[i]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((o,i)=>{if(o.from===o.to){s.push(i);return}let a=this.linkFor(o.from,o.to,!0);if(a>=0){(e[a]=e[a]||[]).push(i);return}let c=this.linkFor(o.to,o.from,!0);if(c>=0){n.push({i,link:c});return}s.push(i)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,o=(a,c)=>{let r=n.map((f,d)=>f.from===a&&f.to===c?d:-1).filter((f)=>f>=0);return r.find((f)=>n[f].kind==="sync")??r[0]??-1},i=o(t,e);return i>=0||s?i:o(e,t)}rowsOf(t,e,s){let n=t.map((o)=>{let i=o.text?pn(o.text,s||this.L.labelW,e):[],a=(i.length?Math.max(...i.map((c)=>nt(c,e))):0)+(o.n!=null?28:0);return{...o,lines:i,w:a,h:Math.max(o.n!=null?22:0,i.length*e.lh)}});return{rows:n,w:Math.max(...n.map((o)=>o.w))+8,h:n.reduce((o,i)=>o+i.h,0)+(n.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((v,E)=>{for(let z of[v.from,v.to])if(!Object.hasOwn(n,z))n[z]=E});let o={};t.links.forEach((v,E)=>{for(let z of[v.from,v.to])if(!Object.hasOwn(o,z))o[z]=E});let i=new Set(Object.keys(n)),a=t.spine.steps.length>0,c=(v)=>t.links.filter((E)=>E.from===v||E.to===v).map((E)=>E.from===v?E.to:E.from),r={};for(let v of t.blocks){let E=t.links.filter((z)=>z.from===v.id||z.to===v.id);if(v.lane)r[v.id]=nn[v.lane];else if(i.has(v.id)||E.some((z)=>z.kind==="sync"&&i.has(z.from===v.id?z.to:z.from)))r[v.id]=0;else if(E.length&&E.every((z)=>z.kind==="control")||v.medium==="keys")r[v.id]=2;else r[v.id]=a?1:0}let f=(v)=>{let E=v.frame&&this.F[v.frame];return!E?null:E.scope==="process"?E.parent:E.id},d=[],l=null;for(let v of t.blocks){let E=f(v);if(!E){if(!l)l={id:null,list:[]},d.push(l);l.list.push(v);continue}l=null;let z=d.find((A)=>A.id===E);if(!z)z={id:E,list:[]},d.push(z);z.list.push(v)}let b=(v)=>Math.min(99,...v.map((E)=>n[E.id]??99)),u={},h=0;for(let v of d){let E=v.id&&this.F[v.id],z=E&&E.scope==="machine"?[...t.frames.filter((A)=>A.scope==="process"&&A.parent===E.id).map((A,_)=>({list:v.list.filter((tt)=>tt.frame===A.id),i:_})).filter((A)=>A.list.length).sort((A,_)=>b(A.list)-b(_.list)||A.i-_.i).map((A)=>A.list),v.list.filter((A)=>A.frame===E.id)].filter((A)=>A.length):[v.list];for(let A of z){let _={},tt=new Set;for(let Q of[0,1,2]){let Rt=0;for(let ut of A.filter((ct)=>r[ct.id]===Q)){let ct=c(ut.id).filter((Mt)=>Object.hasOwn(_,Mt)).map((Mt)=>_[Mt]),ft=Q===0||!ct.length?Rt:Math.min(...ct),Gt=ft;for(let Mt=0;Mt<99;Mt++){let D=[ft+Mt,ft-Mt].find((J)=>J>=0&&!tt.has(`${Q},${J}`));if(D!=null){Gt=D;break}}tt.add(`${Q},${Gt}`),_[ut.id]=Gt,Rt=Gt+1}}let $t=Math.max(...Object.values(_))+1;for(let Q of A)u[Q.id]=h+_[Q.id];h+=$t}}let g={};for(let v of t.blocks)g[v.id]=e?[r[v.id]&&!this.st.stack?1:0,u[v.id]]:[u[v.id],r[v.id]];let p=(v)=>{let E=[...new Set(t.blocks.map((z)=>g[z.id][v]))].sort((z,A)=>z-A);return Object.fromEntries(E.map((z,A)=>[z,A]))},m=p(0),x=p(1),S={},L={};for(let v of t.blocks)S[v.id]=m[g[v.id][0]],L[v.id]=x[g[v.id][1]];let C=Object.keys(m).length,B=Object.keys(x).length,W=Object.fromEntries(Object.entries(x).map(([v,E])=>[E,Number(v)])),k=Object.fromEntries(Object.entries(m).map(([v,E])=>[E,Number(v)])),w=(v)=>[r[v],n[v]??99,o[v]??99,this.K[v].index],$=(v,E)=>{let z=w(v),A=w(E);for(let _=0;_<z.length;_++)if(z[_]!==A[_])return z[_]-A[_];return 0},R={};for(let v of t.blocks)(R[`${S[v.id]},${L[v.id]}`]=R[`${S[v.id]},${L[v.id]}`]||[]).push(v.id);for(let v of Object.keys(R))R[v].sort($);let T=Array(C).fill(e?this.L.phone:this.L.minW);for(let v of t.blocks)T[S[v.id]]=Math.max(T[S[v.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(v))),Math.ceil(this.wordW(v)));let P={},j={};for(let v of t.blocks)P[v.id]=this.blockText(v,T[S[v.id]]),j[v.id]=P[v.id].h;this.SM=this.spineMap();let I=(v,E)=>{let z=null;return t.links.forEach((A,_)=>{if(A.from===v&&A.to===E||A.from===E&&A.to===v){let tt=this.linkLabel(_);if(tt)z=!z||tt.w>z.w?tt:z}}),z},K=(v,E)=>{let z=null;for(let A of this.SM.rails){let _=t.links[A.link];if(_.from===v&&_.to===E||_.from===E&&_.to===v){let tt=this.rowsOf([{n:A.i,text:t.spine.steps[A.i].say,tone:"marker"}],this.T.step);z=!z||tt.w>z.w?tt:z}}return z},[U,O]=e?this.L.phoneGutter:this.L.gutter,G=Array(Math.max(0,C-1)).fill(U),at=Array(Math.max(0,B-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),pt={},Ct=(v)=>{let E=v.frame&&this.F[v.frame];return!E?[]:E.parent?[E.id,E.parent]:[E.id]},Ft=(v,E)=>{let z=Ct(v),A=Ct(E);return(z.filter((_)=>!A.includes(_)).length+A.filter((_)=>!z.includes(_)).length)*this.L.frame},rt=(v,E)=>t.links.some((z,A)=>(z.from===v&&z.to===E||z.from===E&&z.to===v)&&[...this.SM.on[A]||[],...this.SM.rails.filter((_)=>_.link===A).map((_)=>_.i)].some((_)=>t.spine.steps[_].waitsFor));if(!s)for(let v of t.blocks)for(let E of t.blocks){if(v.id>=E.id)continue;let z=I(v.id,E.id),A=K(v.id,E.id);if(!z&&!A)continue;let _=Math.max(z?z.w:0,A?A.w:0),tt=Math.max(z?z.h:0,A?A.h:0),$t=Ft(v,E)+(rt(v.id,E.id)?36:0);if(L[v.id]===L[E.id]&&Math.abs(S[v.id]-S[E.id])===1){let Q=Math.min(S[v.id],S[E.id]);G[Q]=Et(Math.max(G[Q],_+18+$t),U,O+$t)}if(S[v.id]===S[E.id]&&Math.abs(L[v.id]-L[E.id])===1){let Q=Math.min(L[v.id],L[E.id]);at[Q]=Et(Math.max(at[Q],tt+20+$t),at[Q],130+$t)}if(S[v.id]===S[E.id]&&L[v.id]===L[E.id]){let Q=R[`${S[v.id]},${L[v.id]}`],Rt=Q.indexOf(v.id),ut=Q.indexOf(E.id);if(Math.abs(Rt-ut)===1)pt[Q[Math.max(Rt,ut)]]=Math.max(pt[Q[Math.max(Rt,ut)]]||0,tt+16)}}if(!s)for(let v of this.SM.free){let E=t.spine.steps[v];if(!E.waitsFor)continue;if(L[E.from]===L[E.to]&&Math.abs(S[E.from]-S[E.to])===1){let z=Math.min(S[E.from],S[E.to]);G[z]=Math.max(G[z],(this.waitSize(E.waitsFor,80).w+14)/0.7)}if(S[E.from]===S[E.to]&&Math.abs(L[E.from]-L[E.to])===1){let z=Math.min(L[E.from],L[E.to]);at[z]=Math.max(at[z],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let Bt=(v,E)=>E===0?0:Math.max(this.L.stack,pt[v]||0),Nt=(v)=>v.reduce((E,z,A)=>E+j[z]+Bt(z,A),0),At={};for(let v of Object.values(R)){let E=0;v.forEach((z,A)=>{E+=Bt(z,A),At[z]=E,E+=j[z]})}for(let v of Object.values(R)){let E=v[0];if(this.K[E].kind!=="service")continue;let z=c(E).filter((A)=>L[A]===L[E]&&S[A]!==S[E]&&this.K[R[`${S[A]},${L[A]}`][0]].kind!=="service").map((A)=>At[A]+Math.min(j[A],80));j[E]=Math.max(j[E],...z)}let gt=Array(B).fill(0);for(let[v,E]of Object.entries(R)){let z=Number(v.split(",")[1]);gt[z]=Math.max(gt[z],Nt(E))}let zt=a&&!s&&new Set(Object.values(e?k:W)).size>1,Kt=this.L.margin+(!e&&zt?this.L.lane:0),Dt=[],ee=Kt;for(let v=0;v<C;v++)Dt[v]=ee,ee+=T[v]+(v<C-1?G[v]:0);let Vt=ee,qt=Vt-Kt,It=s?[]:lt(t.thesis,Math.max(qt,300),this.ty.thesis),_t=this.L.margin,Ot=_t+It.length*this.ty.thesis.lh,jt=Ot+(s?14:e&&zt?64:62),Yt=[],se=jt;for(let v=0;v<B;v++)Yt[v]=se,se+=gt[v]+(v<B-1?at[v]:0);let le=se,vt={};for(let[v,E]of Object.entries(R)){let[z,A]=v.split(",").map(Number),_=Yt[A];E.forEach((tt,$t)=>{_+=Bt(tt,$t),vt[tt]={x:Dt[z],y:_,w:T[z],h:j[tt]},_+=j[tt]})}let we=(v,E)=>{let z=v.map((Q)=>vt[Q]),A=Math.min(...z.map((Q)=>Q.x)),_=Math.min(...z.map((Q)=>Q.y)),tt=Math.max(...z.map((Q)=>Q.x+Q.w)),$t=Math.max(...v.map((Q)=>vt[Q].y+vt[Q].h+(this.sil(this.K[Q])==="chip"?8:0)));return{x:A-E,y:_-E,w:tt-A+E*2,h:$t-_+E*2}},xe=(v)=>{let E=Math.min(...v.map((A)=>A.x)),z=Math.min(...v.map((A)=>A.y));return{x:E,y:z,w:Math.max(...v.map((A)=>A.x+A.w))-E,h:Math.max(...v.map((A)=>A.y+A.h))-z}},Pt=[],Xt={};for(let v of t.frames){if(v.scope==="machine")continue;let E=t.blocks.filter((A)=>A.frame===v.id).map((A)=>A.id);if(!E.length)continue;let z=we(E,this.L.frame);if(v.scope==="process")Xt[v.id]=z;Pt.push({f:v,rect:z})}for(let v of t.frames.filter((E)=>E.scope==="machine")){let E=t.blocks.filter((A)=>A.frame===v.id).map((A)=>A.id),z=[...E.length?[we(E,this.L.frame)]:[],...t.frames.filter((A)=>A.parent===v.id&&Xt[A.id]).map((A)=>it(Xt[A.id],this.L.inset))];if(z.length)Pt.push({f:v,rect:xe(z)})}Pt.sort((v,E)=>(v.f.scope==="machine"?0:1)-(E.f.scope==="machine"?0:1));let ne=It.length?Math.max(...It.map((v)=>nt(v,this.ty.thesis)))+6:0,oe=[...t.blocks.map((v)=>it(vt[v.id],v.critical&&!s?14:2)),...t.blocks.map((v)=>this.marksZone(v.id,vt[v.id])).filter(Boolean),...ne?[{x:Kt,y:_t,w:ne,h:Ot-_t+8}]:[]],M=[...oe];for(let v of Pt){let E=nt(v.f.label,this.ty.frame)+10,z=this.ty.frame.lh+2,A=v.rect,_={x:A.x+14,y:A.y-z/2,w:E,h:z},tt={x:A.x+14,y:A.y+A.h-z/2,w:E,h:z},$t=v.f.scope==="process"?[tt,{...tt,x:A.x+A.w-14-E},_]:[_,{..._,x:A.x+A.w-14-E}],Q=(ct)=>M.filter((ft)=>ye(it(ct,2),ft)),Rt=(ct)=>!Q(ct).length,ut=$t.find(Rt);if(!ut&&v.f.scope!=="process"){let ct={..._,y:Math.min(...Q(_).map((Gt)=>Gt.y))-z-3},ft=ct.y+z/2;if(A.y-ft<=40&&Rt(ct))ut=ct,v.rect={...A,y:ft,h:A.h+A.y-ft}}if(!ut&&s){v.label=null;continue}if(!ut)ut=[...$t,tt,{...tt,x:A.x+A.w-14-E}].map((ct)=>[ct,M.reduce((ft,Gt)=>ft+ye(ct,Gt),0)]).sort((ct,ft)=>ct[1]-ft[1])[0][0];v.label=ut,M.push(it(ut,3))}let H=[];if(zt&&e)for(let v=0;v<C;v++){let E=t.blocks.filter((A)=>S[A.id]===v).map((A)=>r[A.id]),z=k[v]===0?t.lanes[0]:E.every((A)=>A===2)?t.lanes[2]:t.lanes[1];H.push({text:z,x:Dt[v],y:jt-40,w:T[v],vertical:!1})}else if(zt)for(let v=0;v<B;v++)H.push({text:t.lanes[W[v]],x:this.L.margin-6,y:Yt[v],h:gt[v],vertical:!0});let F=[...Object.values(vt),...Pt.flatMap((v)=>v.label?[v.rect,v.label]:[v.rect]),...It.length?[{x:Kt,y:_t,w:Math.max(qt,...It.map((v)=>nt(v,this.ty.thesis)+6)),h:Ot-_t}]:[]],q=xe(F),N=this.st.stack&&C===1?22:40,Y=[Dt[0]-N,...Dt.slice(0,-1).map((v,E)=>v+T[E]+G[E]/2),Vt+N],X=[jt-26,...Yt.slice(0,-1).map((v,E)=>v+gt[E]+at[E]/2),le+40];return{box:vt,text:P,frames:Pt,lanes:H,thesis:{x:Kt,y:_t,lines:It,w:qt},vg:Y,hg:X,ext:q,colX:Dt,colW:T,rowY:Yt,rowH:gt,gx:S,gy:L,col:u,fixed:oe}}route(){let t=this.G,e=this.B,s=ts(t.box,t.vg,t.hg,t.frames.map((f)=>f.label).filter(Boolean)),n=e.links.map((f,d)=>d).sort((f,d)=>(this.SM.on[d]?1:0)-(this.SM.on[f]?1:0)||(this.rec.has(f)?1:0)-(this.rec.has(d)?1:0)||(e.links[f].kind==="sync"?0:1)-(e.links[d].kind==="sync"?0:1)||f-d),o=[],i=[],a={};for(let f of n){let d=e.links[f],l=s(d.from,d.to,o),b=[d.from,d.to].sort().join("|"),u=a[b]=(a[b]||0)+1;if(u>1&&l.straight){let h=(u%2===0?1:-1)*Math.ceil((u-1)/2)*10,g=l.pts[0][1]===l.pts[1][1]?1:0;for(let p of l.pts)p[g]+=h}i[f]=l,o.push(l.pts)}es(i),this.spread(i);let c=[...i.filter(Boolean).map((f)=>f.pts),...this.SM.rails.map((f)=>$e([...i[f.link].pts].reverse(),-13))],r=(f)=>c.some((d)=>this.crossesRect(d,it(f,3)));for(let f of t.frames){let d=f.label;if(!d||!r(d))continue;let l=[...t.fixed,...t.frames.filter((g)=>g!==f&&g.label).map((g)=>it(g.label,3))],b=(g)=>!r(g)&&l.every((p)=>!ye(g,p)),h=[...new Set([d.y,f.rect.y-d.h/2,f.rect.y+f.rect.h-d.h/2])].flatMap((g)=>Array.from({length:Math.max(0,Math.floor((f.rect.w-d.w-28)/12)+1)},(p,m)=>({...d,x:f.rect.x+14+m*12,y:g}))).find(b);if(h)Object.assign(d,h)}this.go=s,this.taken=o,this.routes=i}spread(t){let e=new Map,s=this.B;t.forEach((o,i)=>{if(!o||o.loose)return;let a=s.links[i];[[0,a.from],[o.pts.length-1,a.to]].forEach(([c,r])=>{let f=o.pts[c],d=this.G.box[r],l=Math.abs(f[0]-d.x)<1?"l":Math.abs(f[0]-d.x-d.w)<1?"r":Math.abs(f[1]-d.y)<1?"t":"b",b=`${r}:${l}`;if(!e.has(b))e.set(b,[]);e.get(b).push({r:o,pi:c,ax:l==="l"||l==="r"?1:0,bx:d})})});let n=(o,i)=>{if(o.r.straight)for(let a of o.r.pts)a[o.ax]+=i;else{o.r.pts[o.pi][o.ax]+=i;let a=o.pi===0?1:o.pi-1;o.r.pts[a][o.ax]+=i}};for(let o of e.values()){if(o.length<2)continue;o.sort((i,a)=>i.r.pts[i.pi][i.ax]-a.r.pts[a.pi][a.ax]);for(let i=1;i<o.length;i++){let a=o[i-1].r.pts[o[i-1].pi][o[i-1].ax],c=o[i],r=c.r.pts[c.pi][c.ax];if(r-a>=16)continue;let f=c.ax===1?c.bx.y+c.bx.h-8:c.bx.x+c.bx.w-8;n(c,Math.min(a+16,f)-r)}}for(let[o,i]of e){if(!o.endsWith(":t"))continue;let a=i[0].bx,c=this.marksZone(o.slice(0,-2),a);if(!c)continue;let r=c.x-10;for(let f of[...i].sort((d,l)=>l.r.pts[l.pi][0]-d.r.pts[d.pi][0])){let d=f.r.pts[f.pi][0];if(d<=r){r=d-16;continue}if(r<a.x+8)break;n(f,r-d),r-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>it(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,o]=t[s],[i,a]=t[s+1];if(Math.max(n,i)>e.x&&Math.min(n,i)<e.x+e.w&&Math.max(o,a)>e.y&&Math.min(o,a)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[o,i]of Object.entries(e||{}))if(i!=null)n.setAttribute(o,i);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,o,i,a){let c=this.el("text",{x:e,y:s,"font-size":o.size,"font-weight":o.weight,class:`${o.sans?"t-sans ":""}${i||""}`,"text-anchor":a||"start"},t);return n.forEach((r,f)=>{let d=this.el("tspan",{x:e,dy:f===0?0:o.lh},c);d.textContent=r}),c}render(){this.G=this.arrange(),this.route();let t=this.G;this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let o=this.el("g",{class:"overview"},this.svg);this.layers={ov:o,frames:this.el("g",{},o),lanes:this.el("g",{class:"lanes"},o),links:this.el("g",{},o),captions:this.el("g",{},o),spineRing:this.el("g",{class:"spine"},o),pathRing:this.el("g",{},o),blocks:this.el("g",{},o),spine:this.el("g",{class:"spine"},o),labels:this.el("g",{},o),notes:this.el("g",{},o),path:this.el("g",{class:"pathlayer"},o),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let i of this.B.blocks)this.drawBlock(i);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,o)=>{if(n&&!this.rec.has(o))for(let[i,a]of n.pts)t.push({x:i-6,y:a-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=kt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((o)=>nt(o,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=an[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=kt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let o=t.label;if(o)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),o.x+5,o.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),o=nt(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],i=this.text(this.layers.lanes,t.x,s,o,this.T.lane,"t-caps t-ink3","middle");i.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),i.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(l,b,u)=>this.R(l,b,u),s=(l)=>this.O(l);return{gear:(l,b,u,h)=>{e("k-ink2",t.circle(b,u,h*2,s({strokeWidth:1.6})),l),e("k-ink2",t.circle(b,u,h*0.8,s({strokeWidth:1.3})),l);for(let g=0;g<8;g++){let p=g*Math.PI/4;e("k-ink2",t.line(b+Math.cos(p)*h,u+Math.sin(p)*h,b+Math.cos(p)*(h+4),u+Math.sin(p)*(h+4),s({strokeWidth:2,roughness:0.6})),l)}},person:(l,b,u,h,g)=>{let p=g||"k-ink2";e(p,t.circle(b,u,16*h,s({strokeWidth:1.6})),l),e(p,t.line(b,u+8*h,b,u+30*h,s({strokeWidth:1.6})),l),e(p,t.line(b-11*h,u+16*h,b+11*h,u+16*h,s({strokeWidth:1.6})),l),e(p,t.line(b,u+30*h,b-9*h,u+44*h,s({strokeWidth:1.6})),l),e(p,t.line(b,u+30*h,b+9*h,u+44*h,s({strokeWidth:1.6})),l)},key:(l,b,u,h,g)=>{let p=g||"k-ink2";e(p,t.circle(b,u,34*h,s({strokeWidth:1.8})),l),e(p,t.circle(b,u,10*h,s({strokeWidth:1.4})),l),e(p,t.line(b+17*h,u,b+78*h,u,s({strokeWidth:2})),l),e(p,t.line(b+60*h,u,b+60*h,u+13*h,s({strokeWidth:2})),l),e(p,t.line(b+72*h,u,b+72*h,u+10*h,s({strokeWidth:2})),l)},cycle:(l,b,u,h,g,p)=>{let m=g||"k-ink2",x=p||1.8,S=-0.3,L=Math.PI*1.65,C=(R)=>[b+Math.cos(R)*h,u+Math.sin(R)*h],[B,W]=C(-0.3),[k,w]=C(L);e(m,t.path(`M ${B} ${W} A ${h} ${h} 0 1 1 ${k} ${w}`,s({strokeWidth:x})),l);let $=Math.atan2(Math.cos(L),-Math.sin(L));e(m,t.line(k,w,k-Math.cos($-0.5)*7,w-Math.sin($-0.5)*7,s({strokeWidth:x})),l),e(m,t.line(k,w,k-Math.cos($+0.5)*7,w-Math.sin($+0.5)*7,s({strokeWidth:x})),l)},plug:(l,b,u)=>{e("k-ink2",t.rectangle(b-8,u-4,16,12,s({strokeWidth:1.6})),l),e("k-ink2",t.line(b-4,u-4,b-4,u-11,s({strokeWidth:1.8})),l),e("k-ink2",t.line(b+4,u-4,b+4,u-11,s({strokeWidth:1.8})),l),e("k-ink2",t.line(b,u+8,b,u+14,s({strokeWidth:1.6})),l)},shield:(l,b,u)=>e("k-ink2",t.path(`M ${b} ${u-9} L ${b+8} ${u-6} L ${b+7} ${u+3} Q ${b+4} ${u+8} ${b} ${u+10} Q ${b-4} ${u+8} ${b-7} ${u+3} L ${b-8} ${u-6} Z`,s({strokeWidth:1.5})),l),prompt:(l,b,u)=>{e("k-ink2",t.linearPath([[b-7,u-5],[b-1,u],[b-7,u+5]],s({strokeWidth:1.6})),l),e("k-ink2",t.line(b+1,u+6,b+8,u+6,s({strokeWidth:1.6})),l)},sheet:(l,b,u)=>{e("k-ink2",t.polygon([[b-7,u-9],[b+3,u-9],[b+7,u-5],[b+7,u+9],[b-7,u+9]],s({strokeWidth:1.4})),l)}}}glyph(t,e,s,n,o,i){let a=this.rc,c=i||"k-ink2",r=o/44,f=Math.max(1.1,1.7*Math.min(1,r*1.15)),d=(k)=>this.O({strokeWidth:f,roughness:0.7,bowing:0.6,...k}),l=(k)=>s+k*r,b=(k)=>n+k*r,u=(k)=>this.R(c,k,e),h=(k,w,$,R,T)=>u(a.line(l(k),b(w),l($),b(R),d(T))),g=(k,w)=>u(a.linearPath(k.map(([$,R])=>[l($),b(R)]),d(w))),p=(k,w)=>u(a.polygon(k.map(([$,R])=>[l($),b(R)]),d(w))),m=(k,w,$,R)=>u(a.circle(l(k),b(w),$*r,d(R))),x=(k,w,$,R,T)=>u(a.rectangle(l(k),b(w),$*r,R*r,d(T))),S=(k,w,$,R,T)=>u(a.ellipse(l(k),b(w),$*r,R*r,d(T))),L=(k,w)=>u(a.path(k.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,($,R,T)=>`${l(+R)} ${b(+T)}`),d(w))),C=(k,w,$)=>{g([[k-Math.cos($-0.55)*6,w-Math.sin($-0.55)*6],[k,w],[k-Math.cos($+0.55)*6,w-Math.sin($+0.55)*6]])},B=(k,w,$,R)=>{h(k,w,$,R),C($,R,Math.atan2(R-w,$-k))},W={relay:()=>{h(-20,-7,20,-7),h(-20,7,20,7),B(-14,-1,10,-1),B(14,13,-10,13),g([[-20,-15],[-20,15]]),g([[20,-15],[20,15]])},gate:()=>{h(-20,20,20,20),h(0,2,0,20,{strokeWidth:f*1.4}),m(0,-2,9),h(4,-2,22,-2),h(-2,2,-11,17),h(-2,-6,-11,-21),x(-6,16,12,4)},router:()=>{h(-21,0,-6,0),B(-6,0,18,-15),B(-6,0,20,0),B(-6,0,18,15),m(-6,0,5)},guard:()=>{p([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),g([[-7,0],[-2,6],[8,-7]],{strokeWidth:f*1.3})},queue:()=>{for(let k of[-13,0,13])h(-21,k+6,8,k+6,{strokeWidth:f*0.7}),x(-19,k-4,7,8),x(-9,k-4,7,8);h(12,-19,12,19,{strokeWidth:f*1.6}),B(13,0,22,0)},pool:()=>{x(-12,-19,30,22),x(-16,-12,30,22),x(-20,-5,30,22),m(-5,6,8),h(-5,1,-5,6),h(-5,6,-1,8)},log:()=>{for(let k=0;k<4;k++)x(-21+k*10,-3,9,12);h(19,-3,19,9,{strokeLineDash:[2,3]}),B(14,-20,14,-7)},recovery:()=>{S(0,-2,16,6),h(-8,-2,-8,8),h(8,-2,8,8),L("M -8,8 Q 0,12 8,8"),L("M 13,-14 A 18 18 0 1 1 -14,-13"),C(-14,-13,-2.3)},handoff:()=>{x(-22,-9,14,18,{strokeLineDash:[4,3]}),x(8,-9,14,18),B(-6,0,6,0),p([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{L("M -21,0 Q 0,-20 21,0"),L("M -21,0 Q 0,20 21,0"),m(0,0,13),m(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{m(-10,0,18),m(-10,0,6),h(-1,0,21,0),h(15,0,15,7),h(20,0,20,5)},budget:()=>{L("M -19,8 A 19 19 0 0 1 19,8");for(let k of[-160,-125,-90,-55,-20]){let w=k*Math.PI/180;h(Math.cos(w)*15,8+Math.sin(w)*15,Math.cos(w)*19,8+Math.sin(w)*19)}B(0,8,11,-5),h(-21,13,21,13)},timer:()=>{m(0,0,38),h(0,0,0,-12),h(0,0,9,5);for(let[k,w]of[[0,-16],[16,0],[0,16],[-16,0]])h(k*0.85,w*0.85,k,w)},uploader:()=>{L("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),B(0,20,0,-6),h(-12,20,12,20)},codec:()=>{L("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),L("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),h(-3,-3,3,-3),h(-3,4,3,4)},compactor:()=>{for(let k of[-9,0,9])h(-6,k,6,k,{strokeWidth:f*1.3});B(-21,0,-10,0),B(21,0,10,0),h(-21,-14,-21,14),h(21,-14,21,14)},sweeper:()=>{h(16,-20,-2,4,{strokeWidth:f*1.3}),p([[-2,2],[5,8],[-6,20],[-18,12]]);for(let k of[0.3,0.6])h(-2+7*k,2+6*k,-18+18*k,12+8*k);m(12,16,2.5),m(18,12,2)},cache:()=>{p([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{m(0,0,36),h(-6,-9,-6,4,{strokeWidth:f*1.5}),h(6,-9,6,4,{strokeWidth:f*1.5}),h(0,10,0,16)},ui:()=>{x(-21,-15,42,30),h(-21,-7,21,-7);for(let k=0;k<3;k++)m(-16+k*6,-11,3);x(-15,-2,14,11),h(4,0,15,0),h(4,6,12,6)},tool:()=>{x(-21,-15,42,30),g([[-13,-6],[-5,0],[-13,6]],{strokeWidth:f*1.3}),h(-1,7,11,7,{strokeWidth:f*1.3})},docs:()=>{p([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),g([[6,-20],[6,-11],[15,-11]]);for(let k of[-4,3,10])h(-8,k,9,k,{strokeWidth:f*0.8})},sdk:()=>{p([[-15,-6],[5,-6],[5,16],[-15,16]]),p([[-15,-6],[-6,-16],[14,-16],[5,-6]]),p([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{m(0,0,22),m(0,0,8);for(let k=0;k<8;k++){let w=k*Math.PI/4;h(Math.cos(w)*11,Math.sin(w)*11,Math.cos(w)*16,Math.sin(w)*16,{strokeWidth:f*1.4})}}};(W[t]||W.module)()}storeGlyph(t,e,s,n,o,i){let a=o/44,c={x:s-20*a,y:n-16*a,w:40*a,h:30*a},r=Ye[t]||"pages";if(r==="key"){this.glyph("keys",e,s,n,o,i);return}this.outline(r,e,c,{cls:i||"k-ink2",strokeWidth:Math.max(1.1,1.6*a),roughness:0.7,mini:a})}outline(t,e,s,n){let o=this.rc,i=(p,m)=>this.R(p,m,e),{mini:a,cls:c,...r}=n,f=(p)=>this.O({...r,...p}),{x:d,y:l,w:b,h:u}=s,h=c||"k-ink",g=a||1;if(t==="cylinder"){let p=10*g;i(h,o.ellipse(d+b/2,l+p,b,p*2,f())),i(h,o.line(d,l+p,d,l+u-p,f())),i(h,o.line(d+b,l+p,d+b,l+u-p,f())),i(h,o.path(`M ${d} ${l+u-p} A ${b/2} ${p} 0 0 0 ${d+b} ${l+u-p}`,f()));return}if(t==="bucket"){let p=13*g,m=Math.min(16*g,b*0.08);i(h,o.ellipse(d+b/2,l+p,b,p*2,f())),i(h,o.line(d,l+p,d+m,l+u,f())),i(h,o.line(d+b,l+p,d+b-m,l+u,f())),i(h,o.path(`M ${d+m} ${l+u} Q ${d+b/2} ${l+u+9*g} ${d+b-m} ${l+u}`,f()));return}if(t==="key"||t==="external"){let p=12*g;i(h,o.path(`M ${d+p} ${l} L ${d+b-p} ${l} Q ${d+b} ${l} ${d+b} ${l+p} L ${d+b} ${l+u-p} Q ${d+b} ${l+u} ${d+b-p} ${l+u} L ${d+p} ${l+u} Q ${d} ${l+u} ${d} ${l+u-p} L ${d} ${l+p} Q ${d} ${l} ${d+p} ${l} Z`,f()));return}if(t==="page"){i(h,o.polygon([[d,l],[d+b-18,l],[d+b,l+18],[d+b,l+u],[d,l+u]],f())),i(h,o.polygon([[d+b-18,l],[d+b-18,l+18],[d+b,l+18]],f({strokeWidth:1.4})));return}if(i(h,o.rectangle(d,l,b,u,f())),t==="service")i(h,o.line(d+6,l+4,d+6,l+u-4,f({strokeWidth:1.4})));if(t==="app"){i(h,o.line(d,l+20,d+b,l+20,f({strokeWidth:1.6})));for(let p=0;p<3;p++)i("k-ink2",o.circle(d+13+p*12,l+10,6,f({strokeWidth:1.2})))}if(t==="package")i(h,o.line(d,l+14,d+b,l+14,f({strokeWidth:1.4}))),i("k-ink2",o.line(d+b/2,l,d+b/2,l+14,f({strokeWidth:1.4})));if(t==="pages")i("k-ink3",o.linearPath([[d+6,l],[d+6,l-6],[d+b+6,l-6],[d+b+6,l+u-6],[d+b,l+u-6]],f({strokeWidth:1.3})));if(t==="chip")for(let p=0;p<7;p++){let m=d+(p+0.5)*b/7;i(h,o.line(m,l+u,m,l+u+8*g,f({strokeWidth:1.8*Math.max(g,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],o=n.k,i=this.sil(t),{x:a,y:c,w:r,h:f}=s;this.seed=kt(`block-${t.id}`);let d=!!this.o.compact,l=this.el("g",{class:"block","data-block":t.id,tabindex:d?null:0,role:d?null:"button","aria-label":d?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:a-8,y:c-8,width:r+16,height:f+16},l);let b=this.el("g",{class:"ring"},l);this.R("k-hl",this.rc.rectangle(a-7,c-7,r+14,f+14,this.O({strokeWidth:5,roughness:1.8})),b),this.el("rect",{class:"paper",x:a+2,y:c+2,width:r-4,height:f-4,rx:6},l);let u=this.doodle(),h=this.unbuilt(t),g={strokeWidth:2.3,...h?{strokeLineDash:[9,6],roughness:1.5}:{}};if(i==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(a+9,c+f-15,r-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),l);if(this.outline(i,l,s,g),l.addEventListener("click",(C)=>{if(this.dragMoved)return;C.stopPropagation(),this.pickShape(t.id)}),l.addEventListener("keydown",(C)=>{if(C.key==="Enter"||C.key===" ")C.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:l,box:s},d){if(this.text(l,a+o.l,c+o.t+this.ty.name.size-3,n.name,this.ty.name,""),h)this.pill(l,a+o.l,c+f-o.b-19,t.status,"warn");this.drawBadges(t,l);return}if(i==="actor")u.person(l,a+r-22,c+16,0.62),this.R("k-ink2",this.rc.rectangle(a+r-44,c+22,11,19,this.O({strokeWidth:1.3})),l);if(i==="service")u.gear(l,a+r-21,c+25,7);if(i==="worker")u.cycle(l,a+r-21,c+25,8);if(i==="external")u.plug(l,a+r-21,c+25);if(i==="key")u.key(l,a+r-42,c+28,0.38);if(t.kind==="log")for(let C=0;C<4;C++)this.R("k-ink2",this.rc.rectangle(a+r-o.r-68+C*17,c+f-o.b-15,13,9,this.O({strokeWidth:1.1,roughness:0.7})),l);let p=c+o.t+this.ty.name.size-3;this.text(l,a+o.l,p,n.name,this.ty.name,""),p+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(l,a+o.l,p,n.role,this.T.role,"t-ink2");let m=c+o.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(l,a+o.l,m,n.strip),m+=44;for(let C of n.heaps){let B=Math.max(46,C.lines.length*this.T.heap.lh+18);this.drawHeapIn(l,C,{x:a+10,y:m,w:r-20,h:B}),m+=B+8}let x=this.tagOf(t),S=c+f-o.b-19,L=a+o.l;if(x)L=this.pill(l,L,S,x,"")+6;if(h)this.pill(l,L,S,t.status,"warn");this.drawBadges(t,l)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let o=this.el("g",{class:"strip"},t);n.forEach((i,a)=>{let c=e+16+a*46;if(this.glyph((this.shapeOf(i)||{}).shape||"module",o,c,s+18,30,"k-ink2"),a<n.length-1)this.R("k-ink3",this.rc.line(c+19,s+18,c+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),o)}),this.el("title",{},o).textContent=n.map((i)=>this.labelOf(i)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return nt(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,o){let i=this.pillW(n),a=this.el("g",{class:`pill ${o}`},t);return this.el("rect",{x:e,y:s,width:i,height:17,rx:8.5},a),this.text(a,e+7,s+12.5,[n.toUpperCase()],this.T.tag,`t-caps ${o==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+i}markList(t,e,s,n){let o=n.size+9;return t.map((i)=>{let a=i.tone==="ask",c=a?`? ${i.text}`:ke[i.tone]?`${ke[i.tone]} ${i.text}`:i.text,r=nt(c,n)+16,f=e-r;return e=f-6,a?{d:i,label:c,ask:a,x:f,y:s-3,w:r,h:27,ty:n}:{d:i,label:c,ask:a,x:f,y:s-o/2+7,w:r,h:o,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((i)=>i.x)),o=Math.min(...s.map((i)=>i.y));return{x:n-4,y:o-3,w:Math.max(...s.map((i)=>i.x+i.w))-n+8,h:Math.max(...s.map((i)=>i.y+i.h))-o+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=it(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let c=this.el("g",{class:"bub"},t);this.el("title",{},c).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(c,e.x,e.y,e.w),this.text(c,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let o={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],i=this.el("g",{class:`bd ${cn[e.d.tone]}`},t);this.el("title",{},i).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},i),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},i);let a=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},i);if(ke[e.d.tone]){let c=this.el("tspan",{class:o},a);c.textContent=ke[e.d.tone];let r=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":o},a);r.textContent=` ${e.d.text}`}else a.setAttribute("class",`t-sans ${o}`),a.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let i=1;i<t.length-1;i++){let[a,c]=t[i-1],[r,f]=t[i],[d,l]=t[i+1],b=Math.hypot(r-a,f-c)||1,u=Math.hypot(d-r,l-f)||1,h=Math.min(s,b/2,u/2);n+=` L ${r-(r-a)/b*h} ${f-(f-c)/b*h} Q ${r} ${f} ${r+(d-r)/u*h} ${f+(l-f)/u*h}`}let o=t[t.length-1];return`${n} L ${o[0]} ${o[1]}`}drawArrow(t,e,s,n,o,i,a){this.R(i,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[c,r]=e[e.length-2],[f,d]=e[e.length-1],l=Math.atan2(d-r,f-c),b=9+s*1.6,u=(p)=>[f-Math.cos(l)*p,d-Math.sin(l)*p],h=(p,m)=>[f-Math.cos(l)*(p+b)+Math.cos(l+Math.PI/2)*m*b*0.5,d-Math.sin(l)*(p+b)+Math.sin(l+Math.PI/2)*m*b*0.5];if(o==="fill"){let[p,m,x]=[u(0),h(0,1),h(0,-1)];this.el("path",{d:`M ${p[0]} ${p[1]} L ${m[0]} ${m[1]} L ${x[0]} ${x[1]} Z`,class:a},t);return}let g=(p)=>{let m=u(p),x=h(p,1),S=h(p,-1);this.R(i,this.rc.linearPath([x,m,S],this.O({strokeWidth:s,roughness:0.6})),t)};if(g(0),o==="double")g(7)}drawAck(){if(this.o.compact)return;this.seed=kt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((m)=>this.SM.on[m].includes(t)),[n,o]=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,i=Math.abs(n[1]-o[1])<Math.abs(n[0]-o[0]),a=(m)=>{let x=n[0]+(o[0]-n[0])*m,S=n[1]+(o[1]-n[1])*m;return{cx:x,cy:S,bar:i?{x:x-4,y:S-19,w:8,h:38}:{x:x-19,y:S-4,w:38,h:8}}},c=this.obstacles(),r=(m)=>c.reduce((x,S)=>x+ye(it(m.bar,2),S),0),f=[0.3,0.2,0.42,0.12,0.55,0.65].map(a).filter((m)=>this.place.free(it(m.bar,6))),d=[...this.routes.filter(Boolean).map((m)=>m.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],l=(m)=>!d.some((x)=>this.crossesRect(x,m)),b=[this.waitSize(e,140),this.waitSize(e,80)],u=({cx:m,cy:x,bar:S},L)=>(i?[[S.x+S.w+3,x-L.h-3],[S.x+S.w+3,x+3],[S.x-L.w-3,x-L.h-3],[S.x-L.w-3,x+3],[m-L.w/2,S.y-L.h-2],[m-L.w/2,S.y+S.h+2]]:[[S.x+S.w+4,x-L.h/2],[S.x-L.w-4,x-L.h/2],[m+3,S.y-L.h-2],[m+3,S.y+S.h+2]]).map(([C,B])=>({x:C,y:B,w:L.w,h:L.h})),h=[!0,!1].flatMap((m)=>f.flatMap((x)=>b.flatMap((S)=>u(x,S).filter((L)=>this.place.free(L)&&(!m||l(L))).map((L)=>({x,r:L,z:S})))))[0],g=h?h.x:f[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(a).reduce((m,x)=>r(x)<r(m)?x:m);this.place.add(it(g.bar,3)),this.checks[`bar${t}`]=it(g.bar,3);let p=h?{r:h.r,z:h.z}:{r:this.place.around(b[0],it(g.bar,4),d),z:b[0]};if(h)this.place.add(p.r);if(p.r)this.checks[`lab${t}`]=p.r;return{...g,horiz:i,cap:p}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:o,horiz:i,cap:a}=this.bars[t],c=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},c).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:o.x,y:o.y,width:o.w,height:o.h},c),this.R("k-red",this.rc.rectangle(o.x,o.y,o.w,o.h,this.O({strokeWidth:1.8,roughness:0.6})),c);for(let f=1;f<4;f++){let d=f/4;if(i)this.R("k-red",this.rc.line(o.x,o.y+o.h*d-3,o.x+o.w,o.y+o.h*d+3,this.O({strokeWidth:2.2,roughness:0.4})),c);else this.R("k-red",this.rc.line(o.x+o.w*d-3,o.y,o.x+o.w*d+3,o.y+o.h,this.O({strokeWidth:2.2,roughness:0.4})),c)}if(this.el("circle",{cx:i?s:o.x,cy:i?o.y:n,r:4,class:"disc stop"},c),!a.r)return;let r=this.el("g",{class:"ack-lab"},c);this.drawRows(r,a.r,a.z,"plain"),r.querySelectorAll("text").forEach((f)=>f.setAttribute("class","t-red halo")),this.placed.push(a.r)}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}drawLinks(){let t=this.B,e=Ae(this.obstacles(),this.stackBand());this.place=e,this.placed=[];let s=this.G.frames.map(({rect:r})=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h],[r.x,r.y]]),n=[...this.routes.filter(Boolean).map((r)=>r.pts),...s];this.labEls=[],this.linkEls=[];let o=(r,f,d)=>{let l=e(r,f,d);if(l)this.placed.push(l.r);return l};this.leads=[];let i=(r,f,d)=>{if(!f||!f.leader)return;this.leads.push(f.leader),this.R(`${d||"k-ink3"} lead`,this.rc.line(f.leader[0][0],f.leader[0][1],f.leader[1][0],f.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),r)};this.leader=i,this.railPts={};for(let r of this.SM.rails)this.railPts[r.i]=$e([...this.routes[r.link].pts].reverse(),-13);this.loosePts={};for(let r of this.SM.free){let f=t.spine.steps[r];if(f.from!==f.to)this.loosePts[r]=this.loose(f.from,f.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((r,f)=>{if(r.waitsFor)this.bars[f]=this.waitBar(f,r.waitsFor)});let a=t.links.map((r,f)=>f).sort((r,f)=>(this.SM.on[f]?1:0)-(this.SM.on[r]?1:0)||(this.rec.has(r)?1:0)-(this.rec.has(f)?1:0)||r-f);for(let r of a){let f=t.links[r],d=this.routes[r],l=!!this.SM.on[r],b=on[f.kind];this.seed=kt(`link-${r}-${f.from}-${f.to}`);let u=this.rec.has(r)&&!l?" rec":"",h=this.el("g",{class:`link${u}`,"data-link":r},this.layers.links);this.drawArrow(h,d.pts,l?2.8:b.sw,l?null:b.dash,l?"fill":b.head,l?"k-marker":b.cls,l?"fh-marker":b.fh),this.linkEls[r]=h;let g=this.linkLabel(r);if(!g)continue;let p=o(g,d.pts,n.filter((x)=>x!==d.pts));if(!p)continue;let m=this.el("g",{class:`lab${u}`,"data-link":r},this.layers.labels);if(i(m,p),this.drawRows(m,p.r,g,l?"spine":"plain",l?(x,S)=>this.wireStep(x,S.n,null):null),l&&f.label){let x=this.rowsOf([{text:f.label}],this.T.link),S=this.el("g",{class:"lab plain gone","data-link":r},this.layers.labels);this.drawRows(S,{x:p.r.x+(p.r.w-x.w)/2,y:p.r.y+(p.r.h-x.h)/2,w:x.w,h:x.h},x,"plain"),this.labEls.push({g:S,i:r,plain:!0})}this.labEls.push({g:m,i:r,spine:l})}let c=this.layers.spine;for(let r of this.SM.rails){let f=this.railPts[r.i];this.seed=kt(`rail-${r.i}`);let d=this.el("g",{class:"step","data-step":r.i},c);this.drawArrow(d,f,1.6,null,"open","k-marker","fh-marker");let l=this.rowsOf([{n:r.i,text:t.spine.steps[r.i].say,tone:"marker"}],this.T.step),b=o(l,f,n);if(b)i(d,b,"k-marker"),this.drawRows(d,b.r,l,"spine");this.wireStep(d,r.i,null)}for(let r of this.SM.free){let f=t.spine.steps[r],d=this.el("g",{class:"step","data-step":r},c);this.seed=kt(`spine-free-${r}`),this.drawLoose(d,f,t.spine.steps,"marker",!1,this.T.step,r,this.el("g",{class:"step","data-step":r},this.layers.spineRing),e,n),this.wireStep(d,r,null)}this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((a)=>a.from===e&&a.to===t))return this.go(t,e,this.taken);let[n,o]=[t,e].sort(),i=this.go(n,o,this.taken).pts;return{pts:$e(n===t?i:[...i].reverse(),9)}}drawLoose(t,e,s,n,o,i,a,c,r,f=[]){let d=this.rowsOf([{n:a,text:e.say,tone:n}],i),l=this.el("g",{class:"step","data-step":a}),b=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",u=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let m=this.G.box[e.from],x=this.heapBox(e),S=c||t;if(x){let B=this.el("g",{class:"hl"},S);this.R("k-hl",this.rc.rectangle(x.x-4,x.y-4,x.w+8,x.h+8,this.O({strokeWidth:8,roughness:1.2})),B),this.R(b,this.rc.rectangle(x.x-3,x.y-3,x.w+6,x.h+6,this.O({strokeWidth:2.4,roughness:1.1})),S);let W=r.around(d,{x:m.x,y:x.y,w:m.w,h:m.y+m.h-x.y},f);if(W){let k=(j,I,K,U)=>I<K?[I,K-3]:j>U?[j,U+3]:Array(2).fill((Math.max(j,K)+Math.min(I,U))/2),[w,$]=k(W.x,W.x+W.w,x.x,x.x+x.w),[R,T]=k(W.y,W.y+W.h,x.y,x.y+x.h),P=[[w,R],[$,T]];this.drawArrow(t,P,2,o?[8,6]:null,"fill",b,b.replace("k-","fh-")),this.drawRows(l,W,d,u),this.placed.push(W)}return t.append(l),l}let L=this.el("g",{class:"hl"},S);this.R("k-hl",this.rc.rectangle(m.x-9,m.y-9,m.w+18,m.h+18,this.O({strokeWidth:9,roughness:1.2})),L),this.R(b,this.rc.rectangle(m.x-6,m.y-6,m.w+12,m.h+12,this.O({strokeWidth:2.4,roughness:1.3,...o?{strokeLineDash:[10,7]}:{}})),S);let C=r.around(d,it(m,8),f);if(C)this.drawRows(l,C,d,u),this.placed.push(C);return t.append(l),l}let h=this.loose(e.from,e.to,s),g=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(h.pts),this.O({strokeWidth:12,roughness:0.5})),g),this.drawArrow(this.el("g",{class:"loose"},t),h.pts,2.6,o?[11,8]:null,"fill",b,b.replace("k-","fh-"));let p=r(d,h.pts,[...f,h.pts],f.length>0);if(p)this.leader(l,p,b),this.drawRows(l,p.r,d,u),this.placed.push(p.r);return t.append(l),l}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((o)=>t.at.includes(o)||t.flows.some((i)=>this.flows[i]&&(this.flows[i].from===o||this.flows[i].to===o)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,o){let i=e.y+3;for(let a of s.rows){let c=this.el("g",{},t);this.el("rect",{x:e.x,y:i-2,width:e.w,height:a.h+4,fill:"transparent"},c);let r=e.x+4;if(a.n!=null){let b=a.tone==="red"?" risk":a.tone==="ink2"?" stop":"";this.el("circle",{cx:r+11,cy:i+11,r:11,class:`disc${b}`},c),this.text(c,r+11,i+15.5,[String(a.n+1)],this.T.disc,"t-paper","middle"),r+=28}let f=n==="plain"?"t-ink2":a.tone==="red"?"t-red":a.tone==="ink2"?"t-ink2":"t-marker",d=s.ty.lh,l=a.n!=null&&a.lines.length===1?i+11-d/2:i;if(this.text(c,r,l+s.ty.size-2,a.lines,s.ty,`${f} halo`),o&&a.n!=null)o(c,a);i+=a.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s)=>{let n=lt(s.text,this.st.stack?130:176,this.T.note),o=Math.max(...n.map((r)=>nt(r,this.T.note)))+24,i=n.length*this.T.note.lh+18;if(s.link){let[r,f]=s.link.map((u)=>this.B.owner[u]),d=this.B.links.findIndex((u)=>u.from===r&&u.to===f||u.from===f&&u.to===r),l=d>=0&&this.routes[d];if(!l)return;let b=this.place({w:o+8,h:i+8},l.pts,e);if(!b)return;if(this.placed.push(b.r),b.leader)this.R("k-ink3 lead",this.rc.line(b.leader[0][0],b.leader[0][1],b.leader[1][0],b.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,it(b.r,-4),n,s.text);return}let a=this.G.box[s.block];if(!a)return;let c=this.place.around({w:o+8,h:i+8},it(a,2),e,this.extent());if(!c)return;this.placed.push(c),this.drawSticky(this.layers.notes,it(c,-4),n,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((l)=>l.flows)):null;this.litLinks=e?new Set(this.B.links.map((l,b)=>l.flows.some((u)=>s.has(u))?b:-1).filter((l)=>l>=0)):null;for(let l of this.labEls||[]){let b=e&&e.steps.some((h)=>h.from!==h.to&&this.linkFor(h.from,h.to)===l.i),u=!!e&&!this.litLinks.has(l.i);l.g.classList.toggle("gone",l.plain?!e||b||u:l.spine&&!!e||!!b||u)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((l)=>l instanceof Element?this.boxOf(l):l);for(let l of this.labEls||[])if(!l.g.classList.contains("gone"))n.push(this.boxOf(l.g));let o=Ae(n,this.stackBand()),i={};e.steps.forEach((l)=>{if(l.from!==l.to){let b=this.linkFor(l.from,l.to);if(b>=0){let u=this.B.links[b].from===l.from?"f":"r";(i[b]=i[b]||new Set).add(u)}}});let a={};e.steps.forEach((l,b)=>{if(l.from!==l.to){let u=this.linkFor(l.from,l.to);if(u>=0){let h=i[u].size>1?`${u}:${this.B.links[u].from===l.from?"f":"r"}`:String(u);(a[h]=a[h]||[]).push(b)}}});let c=this.routes.filter(Boolean).map((l)=>l.pts),r=e.steps.map((l)=>l.from!==l.to&&this.linkFor(l.from,l.to)<0?this.loose(l.from,l.to,e.steps).pts:null),f=[],d=new Set;e.steps.forEach((l,b)=>{let u=l.risk?"red":l.stop?"ink2":"marker",h=l.from===l.to?-1:this.linkFor(l.from,l.to);this.seed=kt(`path-${e.id}-${b}`);let g=this.el("g",{class:"step","data-step":b},t);if(h<0){let p=this.drawLoose(g,l,e.steps,u,!!l.risk,this.T.step,b,this.el("g",{class:"step","data-step":b},this.layers.pathRing),o,[...c,...r.filter((m,x)=>m&&x!==b)]);if(l.stop){let m=this.boxOf(g);this.octagon(g,m.x-12,m.y+11)}this.wireStep(p,b,e),f.push(p)}else{let p=this.routes[h].pts,m=this.B.links[h].from===l.from,x=i[h].size>1,S=m?p:x?$e([...p].reverse(),-11):[...p].reverse(),L=x?`${h}:${m?"f":"r"}`:String(h),C=this.el("g",{class:"hl"},g);this.R("k-hl",this.rc.path(this.arrowPath(S),this.O({strokeWidth:12,roughness:0.5})),C);let B=u==="red"?"k-red":u==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(g,S,2.8,l.risk?[11,8]:null,"fill",B,B.replace("k-","fh-")),l.stop){let W=S.length>2?S[Math.floor(S.length/2)]:[(S[0][0]+S[1][0])/2,(S[0][1]+S[1][1])/2];this.octagon(g,W[0],W[1])}if(!d.has(L)){d.add(L);let W=a[L].map(($)=>{let R=e.steps[$];return{n:$,text:R.say,tone:R.risk?"red":R.stop?"ink2":"marker"}}),k=this.rowsOf(W,this.T.step),w=o(k,S,c,!0);if(w){let $=this.el("g",{class:"step","data-step":b},t);this.leader($,w,"k-marker"),this.drawRows($,w.r,k,"spine",(R,T)=>this.wireStep(R,T.n,e)),f.push($)}}}this.wireStep(g,b,e)}),t.append(...f)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(o,i)=>[e+Math.cos(Math.PI/8+i*Math.PI/4)*10,s+Math.sin(Math.PI/8+i*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((o)=>o.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes, .thesis").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((w)=>this.items[w]),n=new Set(s),o=(w)=>this.items[w]&&this.items[w].type==="component",i=e.frame&&this.F[e.frame]?this.F[e.frame]:null,a=i&&i.scope==="process"?this.B.blocks.filter((w)=>w.id!==t&&w.frame===i.id).map((w)=>w.id):[],c=(w)=>{if(n.has(w))return w;let $=this.blockOf[w];if(!$||$===t)return null;return a.includes($)?`sib:${$}`:`ghost:${$}`},r=Object.values(this.flows).filter((w)=>n.has(w.from)||n.has(w.to)),f=this.walkFlows(),d=e.kind==="worker",l=(w)=>w.kind!=="control"&&(d||w.critical||w.mode==="sync"),b=r.filter((w)=>n.has(w.to)&&o(w.to)&&!n.has(w.from)&&c(w.from)&&w.kind!=="control"),u=b.filter((w)=>f.has(w.id)).sort((w,$)=>f.get(w.id)-f.get($.id)),h=b.filter((w)=>w.kind==="sync"),g=[...new Set((u.length?u:h.length?h:b).map((w)=>w.to))],p={},m=(w)=>{p[w]=0;let $=[w];while($.length){let R=$.shift();for(let T of r){if(T.from!==R||!n.has(T.to)||!o(T.to)||Object.hasOwn(p,T.to)||!l(T))continue;p[T.to]=p[R]+1,$.push(T.to)}}};for(let w of g)if(!Object.hasOwn(p,w))m(w);if(!Object.keys(p).length&&s.some(o))m(s.find(o));let x=(w)=>r.some(($)=>f.has($.id)&&($.from===w||$.to===w)),S=Object.keys(p).sort((w,$)=>p[w]-p[$]||(x($)?1:0)-(x(w)?1:0)||s.indexOf(w)-s.indexOf($)),L=new Set(S),C={};for(let w of s){if(!o(w)||L.has(w))continue;let $=r.filter((T)=>T.kind==="control"&&(T.from===w&&L.has(T.to)||T.to===w&&L.has(T.from)));if(!$.length)continue;let R=$.map((T)=>T.from===w?T.to:T.from).sort((T,P)=>p[T]-p[P])[0];C[w]=R}let B=s.filter((w)=>this.items[w].type==="store"&&this.items[w].medium==="memory"),W=s.filter((w)=>o(w)&&!L.has(w)&&!C[w]),k=s.filter((w)=>!o(w)&&!B.includes(w));return{b:e,ids:s,mine:n,node:c,touching:r,path:S,depth:p,guards:C,heap:B,rest:W,others:k,sibs:a}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,o=lt(s.label,n,this.T.member),i=this.shapeOf(t),a=i&&i.role?lt(i.role,n,this.T.mrole):[],c=s.status!=="live",r=i&&i.shape==="guard"?20:0;return{name:o,role:a,h:Math.max(78,14+o.length*this.T.member.lh+(a.length?4+a.length*this.T.mrole.lh:0)+(c?20:0)+14+r)}}memberPath(t,e){let{x:s,y:n,w:o,h:i}=e;if(t==="gate")return`M ${s} ${n} L ${s+o} ${n+i*0.12} L ${s+o} ${n+i*0.88} L ${s} ${n+i} Z`;if(t==="relay")return`M ${s} ${n} H ${s+o-16} L ${s+o} ${n+i/2} L ${s+o-16} ${n+i} H ${s} L ${s+8} ${n+i/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+o} V ${n+i-24} Q ${s+o} ${n+i-8} ${s+o/2} ${n+i} Q ${s} ${n+i-8} ${s} ${n+i-24} Z`;let a=t==="watcher"?Math.min(i/2,30):t==="recovery"?18:0;if(!a)return`M ${s} ${n} H ${s+o} V ${n+i} H ${s} Z`;return`M ${s+a} ${n} H ${s+o-a} Q ${s+o} ${n} ${s+o} ${n+a} V ${n+i-a} Q ${s+o} ${n+i} ${s+o-a} ${n+i} H ${s+a} Q ${s} ${n+i} ${s} ${n+i-a} V ${n+a} Q ${s} ${n} ${s+a} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>nt(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[o,i]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],a=s==="key"?44:14,c=lt(e.name,n-a-12,this.T.link);return{w:n,h:o+c.length*this.T.link.lh+i,name:c,sil:s,top:o,lead:a}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,o=this.G.box[e],i=de.has(n.kind),a=this.walkFlows(),c={},r={},f=60,d=30,l=lt(n.name,520,this.T.title),b=lt(n.role,560,this.T.role),u=l.length*this.T.title.lh+b.length*this.T.role.lh+50,h=new Map;for(let M of s.touching){let H=s.node(M.from),F=s.node(M.to);if(!H||!F||H===F)continue;let q=[H,F].sort().join("|");if(!h.has(q))h.set(q,{a:H,z:F,flows:[],back:!1,nums:[]});let N=h.get(q);if(N.flows.push(M),H!==N.a)N.back=!0}for(let[M,H]of a){let F=this.flows[M];if(!F)continue;let q=s.node(F.from),N=s.node(F.to);if(q&&N&&q!==N){let Y=h.get([q,N].sort().join("|"));if(Y)Y.nums.push([H,F]);continue}if(q&&q===N&&q.startsWith("ghost:")){let Y=[...h.values()].filter((X)=>(X.a===q||X.z===q)&&X.nums.length).sort((X,v)=>v.flows.filter((E)=>E.critical).length-X.flows.filter((E)=>E.critical).length)[0];if(Y)Y.nums.push([H,F])}}let g=[...h.values()];for(let M of g){M.nums.sort((q,N)=>q[0]-N[0]),M.strength=Math.max(...M.flows.map((q)=>q.kind==="control"?0:q.mode==="async"?1:2));let H=M.flows.find((q)=>s.node(q.from)===M.a&&a.has(q.id))||M.flows.find((q)=>s.node(q.from)===M.a)||M.flows[0],F=M.flows.map((q)=>q.label).find(Boolean);if(M.size=M.nums.length?this.rowsOf(M.nums.map(([q,N])=>({n:q-1,text:N.label||this.walkSteps()[q-1].say,tone:"marker"})),this.T.link,104):F?this.rowsOf([{text:H.label||F}],this.T.link,104):null,H&&s.node(H.from)!==M.a)[M.a,M.z]=[M.z,M.a]}let p=new Set(s.path),m=(M)=>M.nums.length>0||[M.a,M.z].some((H)=>s.heap.includes(H)||H.startsWith("sib:"))||p.has(M.a)&&p.has(M.z)||s.guards[M.a]===M.z||s.guards[M.z]===M.a||(p.has(M.a)||p.has(M.z))&&s.mine.has(M.a)&&s.mine.has(M.z);for(let M of g)M.tier=m(M)?0:2;let x=(M)=>M.strength*10+M.flows.filter((H)=>H.critical).length;for(let M of new Set(g.flatMap((H)=>[H.a,H.z]))){if(p.has(M)||g.some((F)=>F.tier<2&&(F.a===M||F.z===M)))continue;let H=g.filter((F)=>F.a===M||F.z===M).sort((F,q)=>x(q)-x(F))[0];if(H)H.tier=1}let S=(M,H)=>Math.max(0,...g.filter((F)=>F.size&&F.tier<2&&(F.a===M&&F.z===H||F.a===H&&F.z===M)).map((F)=>F.size.w));if(i){let M=s.ids.filter((X)=>this.items[X].type==="store"),H=s.ids.filter((X)=>this.items[X].type!=="store"),F=u;for(let X of M){let v=this.contentsCard(this.items[X]);c[X]={x:0,y:F,w:v.w,h:v.h},r[X]={kind:"card",card:v},F+=v.h+f}let q=Math.max(...M.map((X)=>c[X].w)),N=Math.max(90,...H.map((X)=>Math.max(...M.map((v)=>S(X,v)+30)))),Y=u;for(let X of H){let v=this.memberW(X,200),E=this.memberSize(X,v);c[X]={x:q+N,y:Y,w:v,h:E.h},r[X]={kind:"member",size:E},Y+=E.h+f}}else{let M=[];for(let D of s.path)(M[s.depth[D]]=M[s.depth[D]]||[]).push(D);let H={},F={};M.forEach((D,J)=>D.forEach((dt,wt)=>{H[dt]=J,F[dt]=wt}));let q={};for(let[D,J]of Object.entries(s.guards))(q[J]=q[J]||[]).push(D);for(let[D,J]of Object.entries(q)){let dt=H[D],wt=Math.min(...M[dt].map((et)=>F[et])),xt=Math.max(...M[dt].map((et)=>F[et])),Z=wt;J.forEach((et,st)=>{if(H[et]=dt,st%2===0)Z-=1,F[et]=Z;else xt+=1,F[et]=xt;M[dt].push(et)})}let N=Object.keys(H),Y=M.length,X=M.map((D)=>Math.max(...D.map((J)=>this.memberW(J,196)))),v={};for(let D of N)v[D]=this.memberSize(D,X[H[D]]);let E=[...new Set(N.map((D)=>F[D]))].sort((D,J)=>D-J),z=Object.fromEntries(E.map((D)=>[D,Math.max(...N.filter((J)=>F[J]===D).map((J)=>v[J].h))])),A=[];for(let D=0;D<Y-1;D++){let J=64;for(let dt of M[D])for(let wt of M[D+1])if(F[dt]===F[wt])J=Math.max(J,S(dt,wt)+24);A[D]=Math.min(J,150)}let _=[],tt=0;for(let D=0;D<Y;D++)_[D]=tt,tt+=X[D]+(D<Y-1?A[D]:0);let $t=tt,Q={};E.slice(0,-1).forEach((D,J)=>{let dt=E[J+1],wt=52;for(let xt of N)for(let Z of N)if(F[xt]===D&&F[Z]===dt&&H[xt]===H[Z])wt=Math.max(wt,S(xt,Z)?g.find((et)=>et.a===xt&&et.z===Z||et.a===Z&&et.z===xt).size.h+22:0);Q[D]=Math.min(wt,110)});let Rt={},ut=u;E.forEach((D)=>{Rt[D]=ut,ut+=z[D]+(Q[D]||0)});for(let D of N){let J=X[H[D]];c[D]={x:_[H[D]],y:Rt[D in F?F[D]:0]+(z[F[D]]-v[D].h)/2,w:J,h:v[D].h},r[D]={kind:"member",size:v[D]}}let ct=ut,ft=s.heap;if(ft.length){let D=N.filter((bt)=>g.some((Ht)=>Ht.a===bt&&ft.includes(Ht.z)||Ht.z===bt&&ft.includes(Ht.a))).map((bt)=>H[bt]),J=D.length?Math.min(...D):0,dt=D.length?Math.max(...D):Y-1;if(dt===J&&Y>1)if(dt<Y-1)dt+=1;else J-=1;let wt=Y?_[J]:0,xt=Math.max(Y?_[dt]+X[dt]-wt:0,420),Z=xt-120-this.pillW("in memory"),et=ft.map((bt)=>{let Ht=this.shapeOf(bt);return{m:bt,name:lt(this.labelOf(bt),Z,this.T.member),role:lt(Ht&&Ht.role?Ht.role:this.items[bt].what||"",Z,this.T.mrole)}}),st=ct+f-12;for(let bt of et){let Ht=Math.max(70,16+bt.name.length*this.T.member.lh+bt.role.length*this.T.mrole.lh+16);c[bt.m]={x:wt,y:st,w:xt,h:Ht},r[bt.m]={kind:"heap",lines:bt},st+=Ht+18}ct=st-18}let Mt=[...[...s.rest,...s.others].map((D)=>({id:D,w:this.memberW(D,196),h:this.memberSize(D,this.memberW(D,196)).h})),...s.sibs.map((D)=>({id:`sib:${D}`,w:226,h:this.sibSize(D).h}))];if(Mt.length){let D={...c},J=(Z)=>{let et=g.filter((st)=>st.a===Z||st.z===Z).map((st)=>st.a===Z?st.z:st.a).filter((st)=>D[st]).map((st)=>D[st].x+D[st].w/2);return et.length?et.reduce((st,bt)=>st+bt,0)/et.length:null};Mt.forEach((Z,et)=>{let st=J(Z.id);Z.want=st==null?Z.id.startsWith("sib:")?1/0:et*1000:st}),Mt.sort((Z,et)=>(Z.id.startsWith("sib:")?1:0)-(et.id.startsWith("sib:")?1:0)||Z.want-et.want);let dt=ct+f+10,wt=Math.max(...Mt.map((Z)=>Z.h)),xt=0;for(let Z of Mt){let et=Number.isFinite(Z.want)?Z.want-Z.w/2:xt,st=Math.max(xt,Math.min(et,xt+40));c[Z.id]={x:st,y:dt+(wt-Z.h)/2,w:Z.w,h:Z.h},r[Z.id]=Z.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(Z.id.slice(4))}:{kind:"member",size:this.memberSize(Z.id,Z.w)},xt=st+Z.w+52}ct=dt+wt}}let L=Object.values(c),C=Math.max(...L.map((M)=>M.x+M.w),nt(l[0],this.T.title)+40),B=Math.max(...L.map((M)=>M.y+M.h)),W={x:-d,y:0,w:C+d*2,h:B+d},k=[...new Set(g.flatMap((M)=>[M.a,M.z]).filter((M)=>M.startsWith("ghost:")))].map((M)=>M.slice(6)),w=(M)=>{if(this.K[M].kind==="actor")return!0;let F=s.touching.filter((N)=>(this.blockOf[N.from]===M||this.blockOf[N.to]===M)&&N.kind!=="control"),q=F.filter((N)=>a.has(N.id)).sort((N,Y)=>a.get(N.id)-a.get(Y.id))[0]||F.find((N)=>N.kind==="sync");if(q)return this.blockOf[q.from]===M&&s.path.includes(q.to);return this.G.col[M]<this.G.col[e]},$=(M)=>{let H=g.filter((N)=>N.a===`ghost:${M}`||N.z===`ghost:${M}`).map((N)=>N.a===`ghost:${M}`?N.z:N.a).filter((N)=>c[N]),F=H.filter((N)=>s.path.includes(N)).sort((N,Y)=>s.depth[N]-s.depth[Y]),q=(w(M)&&F.length?F.slice(0,1):H).map((N)=>c[N].y+c[N].h/2);return q.length?q.reduce((N,Y)=>N+Y,0)/q.length:B/2},R=(M)=>Et(Math.max(0,...g.filter((H)=>H.size&&H.tier<2&&M.some((F)=>H.a===`ghost:${F}`||H.z===`ghost:${F}`)).map((H)=>H.size.w))+24,64,160),T=k.filter(w),P=k.filter((M)=>!w(M)),j=(M,H)=>{let F=M.map((N)=>({o:N,s:this.ghostSize(N),c:$(N)})).sort((N,Y)=>N.c-Y.c),q=-1/0;for(let N of F){let Y=Math.max(q+26,N.c-N.s.h/2);c[`ghost:${N.o}`]={x:H(N.s.w),y:Y,w:N.s.w,h:N.s.h},r[`ghost:${N.o}`]={kind:"ghost",size:N.s,o:N.o},q=Y+N.s.h}},I=R(T),K=R(P);j(T,(M)=>W.x-I-M),j(P,()=>W.x+W.w+K);let U=Object.values(c),O=Math.min(W.x,...U.map((M)=>M.x))-30,G=Math.min(0,...U.map((M)=>M.y))-26,at=Math.max(W.x+W.w,...U.map((M)=>M.x+M.w))+30,pt=Math.max(W.y+W.h,...U.map((M)=>M.y+M.h))+30,Ct=at-O,Ft=pt-G,rt=Math.min(o.w/Ct,o.h/Ft)*1.25,Bt=[o.x+o.w/2,o.y+o.h/2],Nt=Bt[0]-Ct*rt/2-O*rt,At=Bt[1]-Ft*rt/2-G*rt,gt=this.el("g",{class:"inside-art",transform:`translate(${Nt} ${At}) scale(${rt})`},t);this.inK=rt,this.inBox={x:Nt+O*rt,y:At+G*rt,w:Ct*rt,h:Ft*rt};let zt=s.path[0]&&c[s.path[0]],Kt=T.length?c[`ghost:${T[0]}`]:zt;this.inAnchor={x:Nt+(Kt?Math.min(Kt.x,W.x)-30:O)*rt,y:At+(zt?zt.y+zt.h/2:Ft/2)*rt},this.seed=kt(`inside-${e}`);let Dt=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(W.x,W.y,W.w,W.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),gt);let ee=this.el("g",{class:"in-title"},gt);this.text(ee,W.x+22,40,l,this.T.title,""),this.text(ee,W.x+22,40+(l.length-1)*this.T.title.lh+28,b,this.T.role,"t-ink2");let Vt=[{x:W.x+14,y:8,w:Math.max(nt(l[0],this.T.title),...b.map((M)=>nt(M,this.T.role)))+20,h:u-30}];if(Dt){let M=Dt.toUpperCase(),H=nt(M,this.T.lane)+16,F=this.text(gt,W.x+W.w-H-8,24,[M],this.T.lane,"t-caps t-ink3");F.setAttribute("letter-spacing","1.2"),F.classList.add("in-tag"),Vt.push({x:W.x+W.w-H-14,y:8,w:H+12,h:24})}let qt={};for(let[M,H]of Object.entries(c))if(Vt.push(it(H,5)),r[M].kind==="member"||r[M].kind==="card"||r[M].kind==="heap")qt[M]=this.marksOf(M,H),Vt.push(...qt[M].map((F)=>it(F,2)));let It=[],_t=[],Ot=[...new Set(Object.values(c).flatMap((M)=>[M.x,M.x+M.w]))].sort((M,H)=>M-H);for(let M=0;M<Ot.length-1;M++)if(Ot[M+1]-Ot[M]>30&&!Object.values(c).some((H)=>H.x<Ot[M]+1&&H.x+H.w>Ot[M+1]-1))It.push((Ot[M]+Ot[M+1])/2);It.push(O+14,at-14);let jt=[...new Set(Object.values(c).flatMap((M)=>[M.y,M.y+M.h]))].sort((M,H)=>M-H);for(let M=0;M<jt.length-1;M++)if(jt[M+1]-jt[M]>26&&!Object.values(c).some((H)=>H.y<jt[M]+1&&H.y+H.h>jt[M+1]-1))_t.push((jt[M]+jt[M+1])/2);_t.push(pt-14,u-11,G+14);let Yt=ts(c,It,_t,Vt.slice(0,Dt?2:1)),se=[],le=[...g].sort((M,H)=>M.tier-H.tier||H.nums.length-M.nums.length||H.strength-M.strength||(M.a.startsWith("ghost:")?1:0)-(H.a.startsWith("ghost:")?1:0)),vt=new Map;for(let M of le){let H=Yt(M.a,M.z,se);vt.set(M,H),se.push(H.pts)}es([...vt.values()]);let we=this.el("g",{},gt),xe=this.el("g",{},gt),Pt=this.el("g",{},gt),Xt=this.el("g",{},gt);for(let[M,H]of Object.entries(c)){let F=r[M];if(F.kind==="member")this.drawMember(Pt,M,H,F.size,qt[M]);else if(F.kind==="card")this.drawCard(Pt,{id:M,...H,...F.card},qt[M]);else if(F.kind==="heap")this.drawHeap(Pt,M,H,F.lines,qt[M]);else if(F.kind==="sib")this.drawSib(Pt,M.slice(4),H,F.size);else if(F.kind==="ghost")this.drawGhost(we,F.o,H,F.size)}let ne=Ae(Vt),oe=[...vt.values()].map((M)=>M.pts);for(let M of le){let H=vt.get(M),F=M.nums.length>0,q=M.a.startsWith("ghost:")||M.z.startsWith("ghost:"),N=M.tier===2,Y=this.el("g",{class:`edge${F?" lit":""}${N?" faint":""}`,"data-a":M.a,"data-b":M.z},xe);this.el("path",{d:this.arrowPath(H.pts),class:"hit"},Y);let X=F?"k-marker":N||M.strength===0?"k-ink3":M.strength===1||q?"k-ink2":"k-ink";if(this.seed=kt(`edge-${M.a}-${M.z}`),this.drawArrow(Y,H.pts,F?2.6:M.strength===0?1.5:1.9,F?null:M.strength===0?[2,6]:M.strength===1?[9,7]:null,M.strength===2||F?"fill":"open",X,X.replace("k-","fh-")),M.back)this.drawArrow(Y,[...H.pts].reverse().slice(0,2),1.4,null,"open",X,X.replace("k-","fh-"));if(!M.size)continue;let v=ne(M.size,H.pts,oe.filter((z)=>z!==H.pts));if(!v)continue;let E=this.el("g",{class:`elab${F?" lit":""}${N?" faint":""}`,"data-a":M.a,"data-b":M.z},Xt);if(v.leader)this.R("k-ink3",this.rc.line(v.leader[0][0],v.leader[0][1],v.leader[1][0],v.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),E);this.drawRows(E,v.r,M.size,F?"spine":"plain"),this.el("title",{},E).textContent=M.flows.map((z)=>z.label).filter(Boolean).join("; ")}for(let M of this.B.callouts||[]){let H=lt(M.text,170,this.T.note),F=Math.max(...H.map((z)=>nt(z,this.T.note)))+24,q=H.length*this.T.note.lh+18,N=null;if(M.link){let z=le.find((_)=>_.a===M.link[0]&&_.z===M.link[1]||_.a===M.link[1]&&_.z===M.link[0]),A=z&&ne({w:F,h:q},vt.get(z).pts,oe);if(A&&A.leader)this.R("k-ink3",this.rc.line(A.leader[0][0],A.leader[0][1],A.leader[1][0],A.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),Xt);N=A&&A.r}else{let z=c[M.source]||(M.block===e?c[s.path[0]]:null);if(!z)continue;N=ne.around({w:F,h:q},z,oe,W)}if(!N)continue;this.drawSticky(Xt,N,H,M.text);let Y=Nt+(N.x-30)*rt,X=At+(N.y-30)*rt,v=Math.max(this.inBox.x+this.inBox.w,Nt+(N.x+N.w+30)*rt),E=Math.max(this.inBox.y+this.inBox.h,At+(N.y+N.h+30)*rt);this.inBox={x:Math.min(this.inBox.x,Y),y:Math.min(this.inBox.y,X),w:0,h:0},this.inBox.w=v-this.inBox.x,this.inBox.h=E-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,Y)}}sibSize(t){let e=this.K[t],s=lt(e.name,200,this.T.member),n=lt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=kt(`note-${n}`);let o=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:kt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),o),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),o),this.text(o,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),o}contentsCard(t){let e=t.holds.map((i)=>{let a=lt(i.text,340,this.T.hold),c=i.note?lt(i.note,340,this.T.small):[];return{h:i,what:a,sub:c,height:a.length*this.T.hold.lh+c.length*this.T.small.lh+14}}),s=lt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((i,a)=>i+a.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let o=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),o),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let i=e.y+e.top;for(let a of e.rows){if(a.h.sealed!=null)this.lock(n,e.x+22,i+9,a.h.sealed);this.text(n,e.x+40,i+13,a.what,this.T.hold,"");let c=i+13+(a.what.length-1)*this.T.hold.lh;for(let r of a.sub)c+=this.T.small.lh,this.text(n,e.x+40,c,[r],this.T.small,"t-ink3");i+=a.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(a)=>{if(this.dragMoved)return;a.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(a)=>{if(a.key==="Enter")a.preventDefault(),a.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((o)=>{if(o.dataset.a===e||o.dataset.b===e)o.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,o){let i=this.items[e],a=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${i.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},a);let c=this.el("g",{class:"sel"},a);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c);let r=i.status!=="live",f=i.type==="actor",d=i.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=kt(`member-${e}`),d==="pool")for(let h of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+h,s.y-h,s.w,s.h,this.O({strokeWidth:1.2})),a);let l=this.memberPath(d,s),b=this.O({strokeWidth:2,...r||f?{strokeLineDash:[7,6]}:{}});if(d==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},a),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),a);if(this.el("path",{class:"paper",d:l},a),this.R(f?"k-ink2":"k-ink",this.rc.path(l,b),a),d==="queue")for(let h of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*h,s.y,s.x+s.w*h,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),a);if(d==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),a);if(d==="handoff")this.drawArrow(a,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(i.type==="store")this.storeGlyph(i.medium,a,s.x+32,s.y+38,40,"k-ink2");else this.glyph(d,a,s.x+32,s.y+38,40,"k-ink2");let u=s.y+14+this.T.member.size-2;if(this.text(a,s.x+62,u,n.name,this.T.member,""),u+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(a,s.x+62,u,n.role,this.T.mrole,"t-ink2");if(r)this.pill(a,s.x+62,s.y+s.h-26,i.status,"warn");this.drawMarks(a,e,o||[]),this.hoverEdges(a,e),a.addEventListener("click",(h)=>{if(this.dragMoved)return;h.stopPropagation(),this.pickPart(e)}),a.addEventListener("keydown",(h)=>{if(h.key==="Enter")h.preventDefault(),h.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,o){let i=this.items[e],a=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${i.label}, inside the process`},t);this.seed=kt(`heap-${e}`);let c=this.el("g",{class:"sel"},a);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},a),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),a),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),a),this.storeGlyph("memory",a,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(a,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(a,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(a,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(a,e,o||[]),this.hoverEdges(a,e),a.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.pickPart(e)}),a.addEventListener("keydown",(r)=>{if(r.key==="Enter")r.preventDefault(),r.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let o=this.K[e],i=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${o.name}, in the same process`},t);this.seed=kt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),i),this.text(i,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),o.members.filter((c)=>this.items[c]&&this.items[c].type==="component").slice(0,5).forEach((c,r)=>this.glyph((this.shapeOf(c)||{}).shape||"module",i,s.x+26+r*40,s.y+s.h-22,26,"k-ink3")),i.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.goTo(e)}),i.addEventListener("keydown",(c)=>{if(c.key==="Enter"||c.key===" ")c.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let o=this.K[e],i=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${o.name}`},t);this.seed=kt(`ghost-${e}`);let a=this.doodle(),c={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},i),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),i),a.person(i,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),i),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),i);else if(n.sil==="chip")this.outline("chip",i,{x:s.x,y:s.y,w:s.w,h:s.h-9},c);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,i,s,c);else if(this.outline("key",i,s,{...c,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")a.key(i,s.x+14,s.y+s.h/2,0.3);this.text(i,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),i.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.goTo(e)}),i.addEventListener("keydown",(r)=>{if(r.key==="Enter"||r.key===" ")r.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,o=!this.o.dialog&&un();if(this.root.classList.toggle("printing",o),!this.o.dialog&&!o&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),a=this.sizeOf(e,!1,!1);s=Math.min(t/a.w,i/a.h)<0.84;let c=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let r=this.sizeOf("wide",!0,!1);if(Math.min(t/r.w,i/r.h)<c)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1).w<c}if(!s&&e==="tall")n=t/this.sizeOf("tall",!1,!1).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n)!==this.key)this.lay(e,s,n);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(o);if(cancelAnimationFrame(this.anim),this.setVB(o?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s){return`${this.rev}|${t}|${os}|${e}|${s}`}lay(t,e,s){this.key=this.layoutKey(t,e,s),this.st.layout=t,this.st.stack=s,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s){let n=this.layoutKey(t,e,s);if(!this.full[n]){if(n!==this.key)this.lay(t,e,s);let o=this.margin(e,s);this.full[n]={w:this.G.ext.w+o*2,h:this.G.ext.h+o*2}}return this.full[n]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let c=this.st.shape&&this.inBox?null:this.extentBox(),r=c?c.w+e*2:this.inBox.w*1.06,f=c?c.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(r)} / ${Math.round(f)}`,this.canvas.style.height="auto";return}let s=this.G.ext,n=s.w+e*2,o=s.h+e*2;this.canvas.style.aspectRatio="";let i=this.canvas.getBoundingClientRect().width,a=this.o.compact?i/n:Math.max(i/n,0.84);this.canvas.style.height=`${Math.round(this.o.fill?this.maxH():Math.min(this.maxH(),o*a,o*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,o=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-o/2,w:n,h:o}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,o=n?this.union([this.G.ext,n]):this.G.ext,i={x:o.x-s,y:o.y-s,w:o.w+s*2,h:o.h+s*2},a=Math.min(1.25,t.width/i.w,t.height/i.h);if(a>=0.84)return this.center(i,a);let c=this.st.layout==="tall",r=this.G.thesis,f=it(this.union([...Object.values(this.G.box),...this.G.frames.map((p)=>p.rect),...r.lines.length?[{x:r.x,y:r.y,w:Math.max(...r.lines.map((p)=>nt(p,this.ty.thesis))),h:r.lines.length*this.ty.thesis.lh}]:[]]),s),d=t.width/i.w>=0.84?i:f,l=c?Math.min(t.width/d.w,Math.max(0.84,t.height/i.h),1.25):0.84,b=t.width/l,u=t.height/l;if(n&&(n.w+s*2>b||n.h+s*2>u))return this.fitAspect(it(n,s));let h=(p,m,x)=>x<m?(m+x)/2:Et(p,m,x),g=i.w<=b?i.x+i.w/2-b/2:h(i.x+i.w/2-b/2,f.x+f.w-b,f.x);return{x:c&&!n?g:h(n?n.x+n.w/2-b/2:i.x,i.x,i.x+i.w-b),y:h(n?n.y+n.h/2-u/2:i.y,i.y,i.y+i.h-u),w:b,h:u}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let o=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(o,1.25));let i=18/this.ty.name.size;if(o>=i)return this.center(n,Math.min(o,1.25));let a=Math.min(1,Math.max(i,t.width/n.w,t.height/n.h)),c=t.width/a,r=t.height/a;return{x:n.w>c?n.x:n.x-(c-n.w)/2,y:n.h>r?n.y:n.y-(r-n.h)/2,w:c,h:r}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:o,w:i,h:a}=t;if(i/a>s){let c=i/s;o-=(c-a)/2,a=c}else{let c=a*s;n-=(c-i)/2,i=c}return{x:n,y:o,w:i,h:a}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,o=t.w*n,i=t.h*n,a=this.inBox,c=a.y-a.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-c<i*0.75?c:Et(this.inAnchor.y-i*0.42,c,a.y+a.h*1.03-i),w:o,h:i}}setVB(t){if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let e=this.canvas.getBoundingClientRect().width;if(e)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/e)})`);let s=this.st.shape&&this.inBox?this.inBox:this.G.ext,n={fl:s.x<t.x-4,ft:s.y<t.y-4,fr:s.x+s.w>t.x+t.w+4,fb:s.y+s.h>t.y+t.h+4};for(let[o,i]of Object.entries(n))this.svg.style.setProperty(`--${o}`,i?o==="fl"||o==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(n).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),o=e||520,i=(c)=>c<0.5?4*c*c*c:1-Math.pow(-2*c+2,3)/2,a=(c)=>{let r=Math.min(1,(c-n)/o),f=i(r);if(this.setVB({x:s.x+(t.x-s.x)*f,y:s.y+(t.y-s.y)*f,w:s.w+(t.w-s.w)*f,h:s.h+(t.h-s.h)*f}),r<1)this.anim=requestAnimationFrame(a)};this.anim=requestAnimationFrame(a)}interactions(){let t=this.svg,e=new Map,s=null,n=(a,c)=>{let r=this.canvas.getBoundingClientRect(),f=this.st.vb;return[f.x+(a-r.left)/r.width*f.w,f.y+(c-r.top)/r.height*f.h]};t.addEventListener("pointerdown",(a)=>{if(!this.st.vb||this.o.compact)return;e.set(a.pointerId,[a.clientX,a.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e)}}),t.addEventListener("pointermove",(a)=>{if(!e.has(a.pointerId)||!s)return;e.set(a.pointerId,[a.clientX,a.clientY]);let c=this.canvas.getBoundingClientRect(),r=s.vb.w/c.width;if(e.size===1){let[f,d]=s.pts.get(a.pointerId)||[a.clientX,a.clientY],l=a.clientX-f,b=a.clientY-d;if(Math.hypot(l,b)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(a.pointerId))t.setPointerCapture(a.pointerId)}if(this.dragMoved)cancelAnimationFrame(this.anim),this.setVB({...s.vb,x:s.vb.x-l*r,y:s.vb.y-b*r})}else if(e.size===2&&s.pts.size===2){let[f,d]=[...e.values()],[l,b]=[...s.pts.values()],u=Math.hypot(l[0]-b[0],l[1]-b[1])/Math.max(Math.hypot(f[0]-d[0],f[1]-d[1]),1),h=(l[0]+b[0])/2,g=(l[1]+b[1])/2,p=s.vb.x+(h-c.left)*r,m=s.vb.y+(g-c.top)*r;this.dragMoved=!0,this.setVB({x:p-(p-s.vb.x)*u,y:m-(m-s.vb.y)*u,w:s.vb.w*u,h:s.vb.h*u})}});let o=(a)=>{e.delete(a.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e)}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("wheel",(a)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||a.ctrlKey||a.metaKey))return;a.preventDefault(),cancelAnimationFrame(this.anim);let c=Math.exp(a.deltaY*(a.ctrlKey?0.01:0.0016)),[r,f]=n(a.clientX,a.clientY),d=this.st.vb;this.setVB({x:r-(r-d.x)*c,y:f-(f-d.y)*c,w:d.w*c,h:d.h*c}),this.zoomed(r,f)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let i=(a)=>{let c=this.st.vb,r=c.x+c.w/2,f=c.y+c.h/2;this.animateTo({x:r-c.w*a/2,y:f-c.h*a/2,w:c.w*a,h:c.h*a},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(a)=>{let c=a.target.closest("button")&&a.target.closest("button").dataset.z;if(c==="open"){this.o.onOpen(this.view());return}if(c==="close"){this.o.onClose();return}if(!c||!this.st.vb)return;if(c==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else i(c==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(a)=>{if(a.key==="Escape"&&this.escape())a.preventDefault(),a.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([o,i])=>this.openable(o)&&t>=i.x&&t<=i.x+i.w&&e>=i.y&&e<=i.y+i.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G)this.animateTo(this.home());if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let o=!n&&t.block&&this.K[t.block]?t.block:null;if(o!==this.st.sel)this.st.sel=o,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape)this.animateTo(this.home());if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((o)=>({id:o.id,label:o.label,tone:this.pathTone(o),title:o.title})),n=(o,i)=>`<button type="button" class="smap-chip${o.tone?` ${o.tone}`:""}" data-s="${ht(o.id||"")}"${i==null?"":` aria-pressed="${i}"`}${o.title?` title="${ht(o.title)}"`:""}>${ht(o.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((o)=>n(o,String((o.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((o)=>n(o)).join("")}`,t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(o.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((o)=>o.addEventListener("click",()=>this.o.onOpen({story:o.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=ht(e?e.here():"Whole system"),o=s.map((i,a)=>`<button type="button" data-up="${a}">${ht(i)}</button>`);if(!this.st.shape)o.push(`<b>${n}</b>`);else{let i=ht(this.K[this.st.shape].name);if(o.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${i}</button>`:`<b>${i}</b>`),this.st.part)o.push(`<b>${ht(this.labelOf(this.st.part))}</b>`)}t.innerHTML=o.join(" › "),t.querySelectorAll("button").forEach((i)=>i.addEventListener("click",()=>{if(i.dataset.up)e.up(Number(i.dataset.up));else if(i.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(f)=>`<ol>${f.map((d,l)=>`<li class="${d.risk?"risk":d.stop?"stop":""}"><span class="n">${l+1}</span>${ht(d.say)}${d.waitsFor?` (waits for step ${d.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let f=this.st.part?this.shapeOf(s):null,d=this.st.part?this.labelOf(s):this.K[s].name,l=this.st.part?f?f.role:"":this.K[s].role,b=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${ht(d)}</b>${l?` · ${ht(l)}`:""}${b?`. ${ht(b)}`:""}`;let u=this.o.nav&&this.o.nav.deeper(s);if(u)n+=` <button type="button" class="smap-deeper" data-down="${ht(s)}">${ht(u)} ›</button>`}else if(t)n=`<b>${ht(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((d)=>d.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let o=this.B.spine.steps,i=!s&&t?t.id:null,a=(f)=>f.label&&f.title&&f.label!==f.title?`${f.label}: ${f.title}`:f.title||f.label,c=this.B.paths.filter((f)=>f.steps.length&&f.id!==i).map((f)=>`<div class="smap-storyline" data-story="${ht(f.id)}">${f.tone?`<span class="smap-story-dot ${ht(f.tone)}"></span>`:""}<b>${ht(a(f))}</b> ${e(f.steps)}</div>`).join("");this.readout.innerHTML=`${n}${o.length?`<div class="smap-pathline"><b>${ht(this.B.spine.title)}</b> ${e(o)}</div>`:""}${c}`;let r=this.readout.querySelector(".smap-deeper");if(r)r.addEventListener("click",()=>this.o.nav.down(r.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await ie(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,o=t?".inside-art":".overview",i=(g)=>[...e.querySelectorAll(g.split(",").map((p)=>`${o} ${p.trim()}`).join(", "))],a=(g,p)=>{let m=g.getBoundingClientRect();return{x:m.x+p,y:m.y+p,w:m.width-2*p,h:m.height-2*p}},c=(g,p)=>g.w>0&&g.h>0&&p.w>0&&p.h>0&&g.x<p.x+p.w&&p.x<g.x+g.w&&g.y<p.y+p.h&&p.y<g.y+g.h,r=(g)=>Number(g.getAttribute("font-size"))*g.getScreenCTM().a,f=(g)=>Math.min(99,...i(g).filter((p)=>p.textContent.trim()).map(r)),d=t?[...i(".part > rect.paper, .part > rect.paper2").map((g)=>[`part "${this.labelOf(g.parentNode.dataset.part)}"`,a(g,1)]),...i(".ghostcard > rect.paper, .sibcard > rect.paper").map((g)=>[g.parentNode.getAttribute("aria-label"),a(g,1)]),...i(".in-title text, .in-tag").map((g)=>["the title",a(g,1)])]:[...i(".block").map((g)=>{let p=g.querySelector("rect.hit").getBoundingClientRect(),m=12*n;return[`block "${this.nameOf(g.dataset.block)}"`,{x:p.x+m,y:p.y+m,w:p.width-2*m,h:p.height-2*m}]}),...i(".thesis text, .lanes text").map((g)=>[`the title "${g.textContent.slice(0,24)}"`,a(g,1)])];for(let g of i(".bd, .bub"))d.push([g.classList.contains("bd")?"a badge":"a question badge",a(g,1)]);let l=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",b=[];for(let g of i(".note"))b.push({el:g,r:a(g,4),say:g.textContent.slice(0,32)});for(let g of i(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!g.textContent.trim())continue;b.push({el:g.closest(l.split(",").map((p)=>`${o} ${p.trim()}`).join(", ")),r:a(g,1),say:g.textContent.slice(0,32)})}let u=[];b.forEach((g,p)=>{for(let[m,x]of d)if(c(g.r,x))u.push(`label "${g.say}" overlaps ${m}`);for(let m=p+1;m<b.length;m++)if(b[m].el!==g.el&&c(g.r,b[m].r))u.push(`labels "${g.say}" and "${b[m].say}" overlap`)});let h=t?{note:f(".note text"),part:f(".part > text"),edge:f(".elab text:not(.t-paper)")}:{note:f(".note text"),step:f(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:f(".block > text")};return{clash:[...new Set(u)],font:h,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((u,h)=>[u,h])),n=(u)=>{for(let h=u;h&&h!==t;h=h.parentNode){let g=getComputedStyle(h);if(g.display==="none"||g.visibility==="hidden"||Number(g.opacity)<0.35)return!1}return!0},o=(u)=>{if(!u.startsWith("rgb"))return 0;let h=u.slice(u.indexOf("(")+1,u.indexOf(")")).split(",").map(Number);return h.length===4?h[3]:1},i=(u)=>{let h=u.getBoundingClientRect();return{x:h.x,y:h.y,w:h.width,h:h.height}},a=(u,h)=>Math.max(0,Math.min(u.x+u.w,h.x+h.w)-Math.max(u.x,h.x))*Math.max(0,Math.min(u.y+u.h,h.y+h.h)-Math.max(u.y,h.y)),c=i(t),r=(u)=>u.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||u.parentNode,f=e.filter((u)=>u.tagName==="text"&&u.textContent.trim()&&n(u)).map((u)=>({t:u,r:i(u),i:s.get(u),u:r(u)})).filter((u)=>u.r.w>1&&a(u.r,c)>0),d=e.filter((u)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(u.tagName)&&n(u)).map((u)=>{let h=getComputedStyle(u);return{e:u,r:i(u),i:s.get(u),fill:h.fill!=="none"&&!h.fill.startsWith("url(")&&o(h.fill)*Number(h.fillOpacity)>=0.6,stroke:h.stroke!=="none"&&o(h.stroke)*Number(h.strokeOpacity)>=0.3&&parseFloat(h.strokeWidth)>0.4}}).filter((u)=>u.fill||u.stroke),l=[];for(let u of f)for(let h of d){if(h.i<=u.i||u.u.contains(h.e))continue;let g=a(u.r,h.r);if(!g)continue;let p=u.t.textContent.slice(0,32);if(h.fill){if(g>6&&g/(u.r.w*u.r.h)>0.04)l.push(`a shape is drawn over "${p}"`);continue}let m=h.e.getScreenCTM().inverse(),x=0;for(let S=u.r.y+2;S<u.r.y+u.r.h-1;S+=2.5)for(let L=u.r.x+1;L<u.r.x+u.r.w-1;L+=2.5)if(h.e.isPointInStroke(new DOMPoint(L,S).matrixTransform(m)))x++;if(x>=3)l.push(`a line is drawn through "${p}"`)}let b=[...t.querySelectorAll(".note")].filter(n).map((u)=>[u.textContent.slice(0,32),i(u)]);for(let u of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(u)||getComputedStyle(u).fill!=="none")continue;let h=u.getTotalLength(),g=u.getScreenCTM();for(let[p,m]of b){let x=0;for(let S=0;S<=h;S+=4){let L=u.getPointAtLength(S).matrixTransform(g);if(L.x>m.x+2&&L.x<m.x+m.w-2&&L.y>m.y+2&&L.y<m.y+m.h-2)x++}if(x>=3)l.push(`an arrow runs under the sticky note "${p}"`)}}return[...new Set(l)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==dn(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),o=n.getTotalLength(),i=[];for(let a=0;a<=o;a+=3)i.push(n.getPointAtLength(a));return{n:Number(s.closest(".step").dataset.step)+1,pts:i}}),e=[];return t.forEach((s,n)=>{for(let o of t.slice(n+1))if(s.pts.filter((a)=>o.pts.some((c)=>Math.hypot(a.x-c.x,a.y-c.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,o.n)} and ${Math.max(s.n,o.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(o)=>o.getClientRects().length&&!o.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((o)=>o.textContent.trim()&&t(o)).map((o)=>[o,it(this.boxOf(o),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((o)=>[o,it(this.boxOf(o.querySelector("rect.hit")),-10)]),n=[];for(let o of this.svg.querySelectorAll(".overview .lead")){if(!t(o))continue;let i=o.parentNode,a=o.querySelector("path"),c=a.getTotalLength(),r=[];for(let l=0;l<=c;l+=2)r.push(a.getPointAtLength(l));let f=i.textContent.trim().slice(0,32),d=(l)=>r.filter((b)=>b.x>l.x&&b.x<l.x+l.w&&b.y>l.y&&b.y<l.y+l.h).length>=2;for(let[l,b]of s)if(d(b))n.push(`the leader to "${f}" runs through block "${this.nameOf(l.dataset.block)}"`);for(let[l,b]of e)if(!i.contains(l)&&!l.closest(".block")&&d(b))n.push(`the leader to "${f}" runs through "${l.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(i)=>i.left<t.left-2||i.right>t.right+2||!e&&(i.top<t.top-2||i.bottom>t.bottom+2);for(let i of this.svg.querySelectorAll(".overview .block"))if(n(i.getBoundingClientRect()))s.push(`block "${this.nameOf(i.dataset.block)}" is off screen when the map opens`);for(let i of this.svg.querySelectorAll(".overview > g > .frame"))if(n(i.getBoundingClientRect()))s.push(`group "${this.F[i.dataset.frame].label}" is off screen when the map opens`);let o=this.svg.querySelector(".overview .thesis");if(o&&n(o.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(a,c)=>s.push({view:t,rule:a,text:c}),o=!!this.st.shape,i=this.clashes(o);for(let a of i.clash)n("overlap",a);for(let a of this.covers())n("cover",a);if(e.home){let a=this.skin.least,c=o?{note:a.note,part:a.part,edge:a.edge}:this.o.compact?{block:a.glimpse}:{note:a.note,step:a.step,block:a.block};for(let[r,f]of Object.entries(c))if(i.font[r]<f)n("font",`${r} text renders at ${i.font[r].toFixed(1)} px, want at least ${f}`)}if(o)for(let a of this.orphans())n("orphan",`part "${this.labelOf(a)}" has no arrow to anything inside the view`);else{for(let a of this.brokenNames())n("name",a);for(let a of this.doubled())n("overlap",a);for(let a of this.cutLeads())n("cover",a);for(let a of this.farWaits())n("caption",a)}if(e.fit&&!o)for(let a of this.offScreen())n("fit",a);return s}async walk(t){let e=[],s=async(n,o,i)=>{o(),await ie(2),e.push(...this.check(`${t}${n}`,i))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((o)=>o.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await ie(2),e}destroy(){this.gone=!0,ze.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function is(t,e,s){if(bn(t),s.font!==!1&&s.skin!=="clean")wn();let n=null,o=null,i=null,a=null,c=null,r=[],f,d=new Promise((m)=>{f=m}),l=(m)=>{if(s.onState)s.onState(m)},b=()=>{if(i&&i.open)i.close()},u=async(m)=>{if(!i)i=document.createElement("dialog"),i.className="smap-dialog",i.addEventListener("cancel",(x)=>{if(x.preventDefault(),!o.escape())b()}),t.append(i);if(i.setAttribute("aria-label",a.thesis),!i.open)i.showModal();if(!o)o=new Oe(i,a,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:m,onState:(x)=>{if(n.mode)n.want=x;l(x)},onOpen:()=>{},onClose:b});else o.refresh(),o.show(m);return await o.ready,o},h=(m,x)=>{let S=JSON.stringify(m);if(S===c){if(x)p.show(x);return}if(c=S,r=je(m,{derived:s.derived}),r.length){if(n)n.destroy();if(o)o.destroy();if(i)i.remove();n=null,o=null,i=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${r.length===1?"a problem":`${r.length} problems`} to fix</b><ul>${r.map((L)=>`<li>${ht(L)}</li>`).join("")}</ul></div></div>`,f();return}if(a=kn(m),!n)t.replaceChildren(),n=new Oe(t,a,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:l,onOpen:(L)=>{u(L)},onClose:b}),n.ready.then(f);else n.setModel(a,x);if(o)o.setModel(a,x)},p={get problems(){return r},ready:d,update:h,show(m){if(i&&i.open)o.show(m);else if(n)n.show(m)},async reset(){if(b(),n)await n.reset()},audit:async(m={})=>{if(await d,r.length)return r.map((L)=>({view:"home",rule:"valid",text:L}));let x=n;x.root.classList.add("still"),await ie(2);let S=x.check("home",{home:!0,fit:!0});if(m.all){if(!x.o.compact)S.push(...await x.walk(""));else{let L=await u({});L.root.classList.add("still"),await L.reset(),S.push(...L.check("dialog home",{home:!0,fit:L.st.layout==="tall"}),...await L.walk("dialog ")),L.root.classList.remove("still"),b()}if(await x.reset(),pe=!0,x.refresh(),await ie(2),x.o.compact)S.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else S.push(...x.check("print",{}));pe=!1,x.refresh(),await ie(2)}return x.root.classList.remove("still"),S},destroy(){if(n)n.destroy();if(o)o.destroy();if(i)i.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=p,h(e),p}var as=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),rs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),cs=new Set(["memory","disk","bucket","keys","pages"]),ls=new Set(["sync","async","copy","control"]),vn=new Set(["live","planned","retired"]),$n=new Set(["zone","machine","process"]),Se=new Set(["store","log"]),Mn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var Ut=(t)=>t.nodes||[];function He(t){let e={},s={},n={},o=(a,c,r)=>{for(let f of a)e[f.id]=f,s[f.id]=c,n[f.id]=r,o(Ut(f),f.id,r+1)};return o(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(a)=>{let c=[];for(let r=a;r!=null;r=s[r])c.unshift(r);return c}}}function Sn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let d of["name","title"])if(typeof t[d]!=="string"||!t[d].trim())e.push(`"${d}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(d,l)=>{if(typeof d!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(d))e.push(`${l}: id "${d}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[d])e.push(`id "${d}" is used by a ${s[d]} and a ${l}; ids are unique across the doc`);else s[d]=l};for(let d of t.groups||[])n(d.id,"group");let o=(d)=>{for(let l of d){n(l.id,"node");let b=`node "${l.id}"`;if(!l.name)e.push(`${b}: "name" is required`);if(!l.role)e.push(`${b}: "role" is required`);if(!as.has(l.kind))e.push(`${b}: "kind" is "${l.kind}", not one of ${[...as].join(", ")}`);if(l.shape!=null&&!rs.has(l.shape))e.push(`${b}: "shape" is "${l.shape}", not one of ${[...rs].join(", ")}`);if(l.status!=null&&!vn.has(l.status))e.push(`${b}: "status" is "${l.status}", not live, planned or retired`);if(Se.has(l.kind)&&!cs.has(l.medium))e.push(`${b}: a ${l.kind} node needs "medium", one of ${[...cs].join(", ")}`);if(!Se.has(l.kind)){for(let u of["medium","tag","holds"])if(l[u]!=null)e.push(`${b}: only store and log nodes take "${u}"`)}if(l.shape==="store"&&!Se.has(l.kind))e.push(`${b}: the store shape belongs to store and log nodes`);o(Ut(l))}};o(t.nodes);for(let d of t.stories||[])n(d.id,"story");let{node:i}=He(t),a=Object.fromEntries((t.groups||[]).map((d)=>[d.id,d]));for(let d of t.groups||[]){if(!$n.has(d.kind||"zone"))e.push(`group "${d.id}": "kind" is "${d.kind}", not zone, machine or process`);if((d.kind||"zone")==="process"&&(!a[d.in]||a[d.in].kind!=="machine"))e.push(`group "${d.id}": a process group needs "in" naming a machine group`);if((d.kind||"zone")!=="process"&&d.in!=null)e.push(`group "${d.id}": only a process group takes "in"`)}for(let d of Object.values(i))if(d.group!=null&&!a[d.group])e.push(`node "${d.id}": "group" names "${d.group}", which is not a group`);let c=(d,l)=>{if(!i[l])e.push(`${d} names "${l}", which is not a node`)};(t.edges||[]).forEach((d,l)=>{if(c(`edge ${l+1} "from"`,d.from),c(`edge ${l+1} "to"`,d.to),d.from===d.to)e.push(`edge ${l+1} joins "${d.from}" to itself`);if(d.kind!=null&&!ls.has(d.kind))e.push(`edge ${l+1}: "kind" is "${d.kind}", not one of ${[...ls].join(", ")}`)});let r=(d,l)=>l.forEach((b,u)=>{if(c(`${d} step ${u+1} "from"`,b.from),c(`${d} step ${u+1} "to"`,b.to),!b.say)e.push(`${d} step ${u+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');r("path",t.path.steps||[]),(t.path.steps||[]).forEach((d,l)=>{if(d.waitsFor!=null&&!(Number.isInteger(d.waitsFor)&&d.waitsFor>=1&&d.waitsFor<=l))e.push(`path step ${l+1}: "waitsFor" is ${d.waitsFor}, which is not an earlier step`)})}let f=new Set;for(let d of t.stories||[]){if(!d.label)e.push(`story "${d.id}": "label" is required`);else if(f.has(d.label))e.push(`story label "${d.label}" is used twice`);if(f.add(d.label),d.tone!=null&&!["ok","fail","pending"].includes(d.tone))e.push(`story "${d.id}": "tone" is "${d.tone}", not ok, fail or pending`);r(`story "${d.id}"`,d.steps||[]),(d.steps||[]).forEach((l,b)=>{if(l.mark!=null&&!["risk","stop"].includes(l.mark))e.push(`story "${d.id}" step ${b+1}: "mark" is "${l.mark}", not risk or stop`);if(l.waitsFor!=null)e.push(`story "${d.id}" step ${b+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((d,l)=>{if(d.on==null===(d.edge==null))e.push(`note ${l+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(d.on!=null)c(`note ${l+1} "on"`,d.on);if(d.edge!=null&&!(t.edges||[]).some((b)=>b.from===d.edge.from&&b.to===d.edge.to||b.from===d.edge.to&&b.to===d.edge.from))e.push(`note ${l+1}: no edge joins "${d.edge.from}" and "${d.edge.to}"`)}),t.start&&t.start.node!=null)c('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((d)=>d.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Pe(t,e){let s=He(t),n=e==null?t.nodes:Ut(s.node[e]),o=e==null?[]:s.chain(e),i={},a={};for(let k of n){i[k.id]=k.id,a[k.id]=k.id;for(let w of Ut(k))i[w.id]=w.id,a[w.id]=k.id}let c={},r=(k)=>{if(Object.hasOwn(i,k))return[i[k],!1];let w=s.chain(k);if(o.every((R,T)=>w[T]===R))return[w.length>o.length+1?i[w[o.length+1]]:null,!1];let $=0;while($<w.length&&w[$]===o[$])$+=1;return[$===w.length?null:w[$],!0]},f=(k,w)=>{let[$,R]=r(k),[T,P]=r(w);if($==null||T==null||R&&P)return null;for(let[j,I]of[[$,R],[T,P]])if(I)c[j]=!0,a[j]=j;if(a[$]===a[T]&&$===a[$]!==(T===a[T]))$=$===a[$]?T:$,T=$;return[$,T]},d=[],l=new Set;for(let k of t.edges||[]){let w=f(k.from,k.to);if(!w||w[0]===w[1])continue;let $=k.kind||"sync",R=`${w[0]}|${w[1]}|${$}`;if(l.has(R))continue;l.add(R),d.push({from:w[0],to:w[1],...k.label?{label:k.label}:{},style:$})}let b=(k,w)=>{let $=[],R=[],T=null;return k.forEach((P)=>{let j=f(P.from,P.to);if(!j){T=null,R.push(null);return}let I=a[j[0]]===a[j[1]]?a[j[0]]:null;if(I&&T&&T.box===I){T.n+=1,Object.assign(T.step,{from:I,to:I,say:`${T.say} (and ${T.n-1} more)`}),R.push($.length);return}let K={from:j[0],to:j[1],say:P.say,...w(P)};$.push(K),R.push($.length),T=I?{box:I,step:K,say:P.say,n:1}:null}),{out:$,at:R}},u=t.path&&b(t.path.steps||[],()=>({}));if(u)u.out.forEach((k,w)=>{let $=t.path.steps.find((T,P)=>u.at[P]===w+1&&T.waitsFor!=null),R=$&&u.at[$.waitsFor-1];if(R&&R<=w&&a[k.from]!==a[k.to])k.waitsFor=R});let h=(t.stories||[]).map((k)=>({st:k,w:b(k.steps||[],(w)=>w.mark?{mark:w.mark}:{})})).filter((k)=>k.w.out.length),g=(k)=>{let w=Ut(k),$={id:k.id,kind:k.kind,name:k.name,role:k.role};if(k.group&&!c[k.id])$.group=k.group;if(Se.has(k.kind)){if($.medium=k.medium,k.tag)$.tag=k.tag;if(k.holds)$.contents=k.holds}for(let R of["about","critical","status","badges","lane"])if(k[R]!=null)$[R]=k[R];if(w.length)$.parts=w.map(p);return $},p=(k)=>{let w=k.shape||Mn[k.kind],$={id:k.id,shape:w,name:k.name,role:k.role};if(w==="store"){if($.medium=k.medium,k.tag)$.tag=k.tag}for(let R of["about","status","badges"])if(k[R]!=null)$[R]=k[R];return $},m=(k)=>{let w=s.node[k];return{id:k,kind:"external",name:w.name,role:w.role,...w.about?{about:w.about}:{},...w.status?{status:w.status}:{}}},x=[...n.map(g),...Object.keys(c).map(m)],S=new Set(x.map((k)=>k.group).filter(Boolean));for(let k of t.groups||[])if(S.has(k.id)&&k.kind==="process")S.add(k.in);let L=(t.groups||[]).filter((k)=>S.has(k.id)).map((k)=>({id:k.id,label:k.label,kind:k.kind||"zone",...k.in?{in:k.in}:{}})),C=[];for(let k of t.notes||[]){if(k.on!=null){if(i[k.on]===k.on)C.push({on:k.on,text:k.text});continue}let w=f(k.edge.from,k.edge.to);if(w&&w[0]!==w[1]&&d.some(($)=>$.from===w[0]&&$.to===w[1]||$.from===w[1]&&$.to===w[0]))C.push({link:{from:w[0],to:w[1]},text:k.text})}let B=e==null?null:s.node[e],W={title:B?B.claim||`${B.name}: ${B.role}`:t.title,blocks:x};if(L.length)W.groups=L;if(d.length)W.links=d;if(u&&u.out.length)W.path={title:t.path.title,steps:u.out};if(h.length)W.stories=h.map(({st:k,w})=>({id:k.id,label:k.label,...k.title?{title:k.title}:{},...k.tone?{tone:k.tone}:{},steps:w.out}));if(C.length)W.notes=C;if(t.lanes)W.lanes=t.lanes;return W}var Ln=String.raw`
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
`,Rn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],En=()=>`<div class="arch-key" aria-label="Key">${Rn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Tn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Cn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Ln,(s?e:document.head).append(n)};function ds(t,e,s={}){Cn(t);let n=e,o=null,i=[],a=null,c=s.state||{},r=c.focus??null,f=document.createElement("div");f.className="arch",t.replaceChildren(f);let d=(h)=>{if(s.onState)s.onState({...r!=null?{focus:r}:{},...h})},l=(h,g)=>{r=h,a.update(Pe(n,r),g||{}),d(g||{})},b={trail:()=>r==null?[]:[n.name,...o.chain(r).slice(0,-1).map((h)=>o.node[h].name)],here:()=>r==null?n.name:o.node[r].name,up:(h)=>{let g=o.chain(r),p=h===0?null:g[h-1];l(p,{block:g[h]})},deeper:(h)=>{let g=o.node[h];if(!g)return null;let p=r==null?o.depth[h]===1:o.parent[h]===r,m=r==null?o.depth[h]===2:o.parent[o.parent[h]]===r;if(p&&Ut(g).some((x)=>Ut(x).length))return`Zoom into ${g.name}`;if(m&&Ut(g).length)return`Zoom into ${g.name}`;if(!p&&!m)return`Go to ${g.name}`;return null},down:(h)=>{let g=r==null?o.depth[h]===1:o.parent[h]===r,p=r==null?o.depth[h]===2:o.parent[o.parent[h]]===r;if(g)l(h,{});else if(p)l(o.parent[h],{block:h});else l(o.parent[h],{block:h})}},u=()=>{if(i=Sn(n),i.length){if(a)a.destroy(),a=null;f.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${i.length===1?"a problem":`${i.length} problems`} to fix</b><ul>${i.map((m)=>`<li>${Tn(m)}</li>`).join("")}</ul></div>`;return}if(o=He(n),r!=null&&!o.node[r])r=null;let h=Pe(n,r),g=je(h,{derived:!0});if(g.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${g.join("; ")}`);if(a){a.update(h);return}f.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":En()}`;let p={story:c.story,block:c.block,part:c.part};if(!s.state&&n.start){if(n.start.story)p.story=n.start.story;if(n.start.node){let m=o.parent[n.start.node];if(r=m==null?null:o.parent[m],p.block=m==null?n.start.node:m,m!=null)p.part=n.start.node}}a=is(f.querySelector(".arch-map"),Pe(n,r),{skin:"clean",nav:b,derived:!0,fill:s.fill,compact:s.compact,state:p,onState:d})};return u(),{get problems(){return i},get ready(){return a?a.ready:Promise.resolve()},update(h){n=h,u()},show(h){if(!a)return;let g=h.focus??null;if(g!==r)l(g,h);else a.show(h)},destroy(){if(a)a.destroy();t.replaceChildren()}}}var Bn={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},An=/(^|\.)slack\.com$/i,zn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,On=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function y(t){return String(t??"").replace(/[&<>"']/g,(e)=>Bn[e])}function Tt(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function ue(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function St(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function Wt(t){let e=St(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Qt(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let o=Math.floor(s/60),i=s%60;return i?`${o}h ${i}m`:`${o}h`}function Lt(t){if(!t)return null;if(t.startsWith("#/"))return t;try{let e=new URL(t);if(e.protocol==="https:"&&!An.test(e.hostname))return e.href}catch{return null}return null}function ae(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(zn.test(e))return e;if(On.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function hs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60,i=String(o).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${i}`;return`${n}:${i}`}function Jt(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function ot(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";return"plain"}function We(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ps(t,e){let s=Array.from(t.childNodes),n=new Map;for(let a of s){let c=We(a);if(c)n.set(c,a)}let o=new Set,i=t.firstChild;for(let a of Array.from(e.childNodes)){let c=We(a),r=c?n.get(c)??null:i,d=r!==null&&!o.has(r)&&r.nodeType===a.nodeType&&r.nodeName===a.nodeName&&(Boolean(c)||!We(r))?r:a.cloneNode(!0);if(d!==i)t.insertBefore(d,i);if(o.add(d),d.nodeType===3){if(d.textContent!==a.textContent)d.textContent=a.textContent}else if(d.nodeType===1){let l=d,b=a,u=l.tagName==="DETAILS",h=l.tagName==="INPUT"||l.tagName==="TEXTAREA";for(let g of Array.from(l.attributes)){if(u&&g.name==="open")continue;if(h&&(g.name==="value"||g.name==="checked"))continue;if(!b.hasAttribute(g.name))l.removeAttribute(g.name)}for(let g of Array.from(b.attributes)){if(u&&g.name==="open")continue;if(h&&(g.name==="value"||g.name==="checked"))continue;if(l.getAttribute(g.name)!==g.value)l.setAttribute(g.name,g.value)}if(!l.hasAttribute("data-preserve")&&!h)ps(l,b)}i=d.nextSibling}for(let a of s)if(!o.has(a))a.remove()}function us(t,e){let s=document.createElement("template");s.innerHTML=e,ps(t,s.content)}var jn=`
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
${e.css??""}`,n=e.html??'<div id="app" data-kit-component="custom"></div>',o=e.code?`<script>${fs(e.code)}</script>`:"";return`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${Hn}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${s}</style></head><body>${n}<script>${fs(Pn(t))}</script>${o}</body></html>`}var gs=`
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
.cc-scroll-box { position: relative; min-width: 0; max-width: 100%; }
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
.cc-scroll-box::before { left: 1px; background: linear-gradient(to right, rgba(255, 255, 255, 0.94), rgba(255, 255, 255, 0)); border-radius: 9px 0 0 9px; }
.cc-scroll-box::after { right: 1px; background: linear-gradient(to left, rgba(255, 255, 255, 0.94), rgba(255, 255, 255, 0)); border-radius: 0 9px 9px 0; }
.cc-scroll-box[data-scroll-left="1"]::before { opacity: 1; }
.cc-scroll-box[data-scroll-right="1"]::after { opacity: 1; }
.cc-scroll-hint {
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 3;
  padding: 2px 8px;
  border: 1px solid var(--cc-line);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.94);
  color: var(--cc-muted);
  font-size: 11px;
  font-weight: 600;
  pointer-events: none;
  opacity: 0;
  transition: opacity 150ms;
}
.cc-scroll-box[data-scroll-right="1"] > .cc-scroll-hint { opacity: 1; }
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
`.trim();var Wn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Le(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function yt(t,e,s=""){let n=Lt(t);if(!n)return`<span${s?` class="${y(s)}"`:""}>${y(e)}</span>`;return`<button type="button" class="cc-link${s?` ${y(s)}`:""}" data-cc-open="${y(n)}">${y(e)}</button>`}function V(t){let e=[],s=(o)=>{return e.push(o),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(o,i)=>s(`<code>${y(i)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(o,i,a)=>{let c=i.startsWith("https://")||i.startsWith("#/")?i:`#/item/${encodeURIComponent(i)}`;return s(yt(c,a))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(o,i,a)=>s(yt(i,a))).replace(/<(https?:\/\/[^|>\s]+)>/g,(o,i)=>s(yt(i,Le(i)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(o,i,a)=>s(yt(a,i))).replace(Wn,(o)=>s(yt(o,Le(o))));return n=y(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(o,i)=>e[Number(i)]??"")}function bs(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function Fe(t,e){let s=t.map((o)=>`<th scope="col">${V(o)}</th>`).join(""),n=e.map((o)=>`<tr>${o.map((i)=>`<td>${V(i)}</td>`).join("")}</tr>`).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function mt(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let o=e[n];if(!o.trim()){n++;continue}if(o.match(/^\s*```([^\s]*)/)){let r=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))r.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${y(r.join(`
`))}</code></pre>`);continue}let a=o.match(/^(#{1,4})\s+(.+)/);if(a){let r=Math.min(6,a[1].length+2);s.push(`<h${r} class="cc-md-h">${V(a[2])}</h${r}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(o)){s.push("<hr>"),n++;continue}if(o.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let r=bs(o),f=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())f.push(bs(e[n])),n++;s.push(Fe(r,f));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(o)){let r=/^\s*\d+\./.test(o),f=[];while(n<e.length&&(r?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let d=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(l,b)=>b.toLowerCase()==="x"?"✓ ":"○ ");f.push(`<li>${V(d)}</li>`),n++}s.push(`<${r?"ol":"ul"} class="cc-list">${f.join("")}</${r?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(o)){let r=[];while(n<e.length&&/^\s*>/.test(e[n]))r.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${V(r.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let c=[o];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))c.push(e[n]),n++;s.push(`<p>${V(c.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var re=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],ws=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Fn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function te(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),o=n==="json"||n==="jsonc",i="",a=0;for(let r of s.matchAll(Fn)){let f=r.index??0;if(f>a)i+=y(s.slice(a,f));let d=r[0];if(d.startsWith("//")||d.startsWith("#")||d.startsWith("--"))i+=`<span class="tok-com">${y(d)}</span>`;else if(d[0]==='"'||d[0]==="'"||d[0]==="`")i+=`<span class="tok-str">${y(d)}</span>`;else if(/^\d/.test(d))i+=`<span class="tok-num">${y(d)}</span>`;else if(!o&&(ws.has(d)||ws.has(d.toUpperCase())&&n==="sql"))i+=`<span class="tok-kw">${y(d)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(d)&&!o)i+=`<span class="tok-type">${y(d)}</span>`;else i+=y(d);a=f+d.length}if(a<s.length)i+=y(s.slice(a));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${y(e)}</span></div>`:""}<pre class="cc-code"><code>${i}</code></pre></div>`}function Nn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((l)=>({x:l.x,y:Number(l.y)||0,series:l.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",o=n==="area"?"area":n==="line"?"line":"bar",i=e.encoding??{},a=String(i.x?.field??"x"),c=String(i.y?.field??"y"),r=i.color?.field?String(i.color.field):void 0,d=(e.data?.values??[]).map((l)=>({x:typeof l[a]==="number"?l[a]:String(l[a]??""),y:Number(l[c])||0,series:r?String(l[r]??""):void 0}));return{chartType:o,data:d,xLabel:typeof i.x?.title==="string"?i.x.title:void 0,yLabel:typeof i.y?.title==="string"?i.y.title:void 0}}function xs(t){let{chartType:e,data:s,xLabel:n,yLabel:o}=Nn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let i=Array.from(new Set(s.map((k)=>k.series??"value"))),a=Array.from(new Set(s.map((k)=>String(k.x)))),c=Math.max(1,...s.map((k)=>k.y)),r=Math.pow(10,Math.floor(Math.log10(c)))/2,f=Math.ceil(c/r)*r,d=560,l=240,b=48,u=18,h=i.length>1?30:16,g=n?44:30,p=d-b-u,m=l-h-g,x=[];for(let k=0;k<=4;k++){let w=f*k/4,$=h+m-w/f*m;x.push(`<line x1="${b}" y1="${$}" x2="${d-u}" y2="${$}" stroke="#ecefe9"/><text x="${b-8}" y="${$+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(w)?w:w.toFixed(1)}</text>`)}let S=[],L=[],C=Math.max(1,Math.ceil(a.length/8));if(e==="bar"){let k=p/a.length,w=Math.min(k*0.72,64*i.length),$=Math.max(6,w/i.length-2);a.forEach((R,T)=>{let P=b+T*k+k/2;if(T%C===0){let j=R.length>12?`${R.slice(0,11)}…`:R;L.push(`<text x="${P}" y="${l-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(j)}</text>`)}i.forEach((j,I)=>{let K=s.find((pt)=>String(pt.x)===R&&(pt.series??"value")===j);if(!K)return;let U=Math.max(0,K.y)/f*m,O=P-w/2+I*($+2),G=h+m-U,at=re[I%re.length];S.push(`<rect x="${O}" y="${G}" width="${$}" height="${U}" rx="3" fill="${at}"><title>${y(`${R}: ${K.y}`)}</title></rect>`)})})}else{let k=(w)=>a.length===1?b+p/2:b+w/(a.length-1)*p;a.forEach((w,$)=>{if($%C===0||$===a.length-1){let R=w.length>12?`${w.slice(0,11)}…`:w;L.push(`<text x="${k($)}" y="${l-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(R)}</text>`)}}),i.forEach((w,$)=>{let R=re[$%re.length],T=a.map((j,I)=>{let K=s.find((U)=>String(U.x)===j&&(U.series??"value")===w);return K?{x:k(I),y:h+m-Math.max(0,K.y)/f*m,cat:j,val:K.y}:null}).filter((j)=>j!==null);if(!T.length)return;let P=T.map((j,I)=>`${I===0?"M":"L"}${j.x},${j.y}`).join(" ");if(e==="area"){let j=h+m,I=`${P} L${T[T.length-1].x},${j} L${T[0].x},${j} Z`;S.push(`<path d="${I}" fill="${R}" fill-opacity="0.14"/>`)}S.push(`<path d="${P}" fill="none" stroke="${R}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let j of T)S.push(`<circle cx="${j.x}" cy="${j.y}" r="3.2" fill="${R}"><title>${y(`${j.cat}: ${j.val}`)}</title></circle>`)})}let B=i.length>1?i.map((k,w)=>`<rect x="${b+w*110}" y="8" width="10" height="10" rx="2" fill="${re[w%re.length]}"/><text x="${b+w*110+14}" y="17" font-size="10.5" fill="#424e46">${y(k)}</text>`).join(""):"",W=(n?`<text x="${b+p/2}" y="${l-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${y(n)}</text>`:"")+(o?`<text x="12" y="${h+m/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${h+m/2})">${y(o)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${d} ${l}" role="img" aria-label="Chart">${B}${x.join("")}<line x1="${b}" y1="${h+m}" x2="${d-u}" y2="${h+m}" stroke="#cfd8d1"/>${S.join("")}${L.join("")}${W}</svg>`}function Ne(t,e){let s=ae(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?ae(t.poster):null,o=t.chapters?.length?[...t.chapters].sort((c,r)=>c.at-r.at):[],i=o.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${y(e)}">${o.map((c,r)=>`<button type="button" class="cc-chapter${r===0?" on":""}" data-cc-seek="${y(e)}" data-cc-at="${y(c.at)}" aria-pressed="${r===0?"true":"false"}"><time>${y(hs(c.at))}</time><span>${y(c.label)}</span></button>`).join("")}</nav>`:"",a=t.caption?`<figcaption>${V(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${y(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="metadata" src="${y(s)}"${n?` poster="${y(n)}"`:""}${t.alt?` aria-label="${y(t.alt)}"`:""} data-key="vid-${y(e)}" data-cc-video="${y(e)}" data-preserve></video></div>${i}${a}</figure>`}function fe(t,e){let s=ae(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${V(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${y(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${y(s)}" data-cc-zoom-alt="${y(t.alt)}"${t.caption?` data-cc-zoom-caption="${y(t.caption)}"`:""} aria-label="Inspect image: ${y(t.alt)}"><img class="cc-image" src="${y(s)}" alt="${y(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function ks(t,e){return Ne(t,e)}function ys(t,e){return fe(t,e)}function $s(t){return`<div class="cc-prose">${mt(t.text)}</div>`}function Ms(t,e,s){if("beats"in t){if(!t.beats.length)return"";let o=Math.min(Math.max(0,s),t.beats.length-1),i=t.beats[o],a=t.beats.map((f,d)=>`<button type="button" class="cc-step-btn${d===o?" on":d<o?" seen":""}" data-cc-step="${y(e)}" data-index="${d}" aria-current="${d===o?"step":"false"}"><span class="cc-step-n">${d+1}</span><span>${y(f.label)}</span></button>`).join(""),c=o>0?`<button type="button" class="cc-btn ghost" data-cc-step="${y(e)}" data-index="${o-1}">‹ Back</button>`:"<span></span>",r=o<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${y(e)}" data-index="${o+1}">Next: ${y(t.beats[o+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${y(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${a}</nav><div class="cc-step-body"><div class="cc-prose">${mt(i.text)}</div></div><div class="cc-step-foot">${c}${r}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${y(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((o)=>`<blockquote class="cc-quote">${V(o)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${V(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${V(t.matters)}</p></div>${n}</div>`}function Ss(t){let e=y(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${y(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${mt(t.text)}</div></div>`}function Ls(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${y(t.title||"Risk to weigh")}</strong><div class="cc-prose">${mt(t.text)}</div></div></div>`}function Rs(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?te(s.code,s.language??""):"",o=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((a)=>{let c=a.match(/^([+-])\s+/);return`<li class="${c?c[1]==="+"?"plus":"minus":""}">${V(c?a.slice(c[0].length):a)}</li>`}).join("")}</ul>`:"",i=s.consequence?`<p class="cc-compare-text">${V(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${y(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${i}${n}${o}</article>`}).join("")}</div>`}function vs(t,e,s,n){let o=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${o}"><span class="cc-eyebrow">${y(e)}</span><div class="cc-prose">${mt(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${o}"><span class="cc-eyebrow">${y(t.label??e)}</span>${fe(t,s)}</div>`}function Es(t,e="ba"){let s=`<div class="cc-ba">${vs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${vs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${V(t.caption)}</figcaption></figure>`}function Ts(t){return Fe(t.columns,t.rows)}function Cs(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,o)=>{let i=n.label===t.recommended,a=i?'<span class="cc-rec">Recommended</span>':"",c=n.detail?`<span class="cc-opt-detail">${V(n.detail)}</span>`:"",r=n.cost?`<span class="cc-opt-cost">${V(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${i?" recommended":""}" data-cc-answer="${y(t.card)}" data-cc-label="${y(n.label)}" data-key-idx="${o+1}"><span class="cc-choice-top"><strong>${y(n.label)}</strong><kbd>${o+1}</kbd></span>${a}${c}${r}</button>`;return`<div class="cc-choice static${i?" recommended":""}"><span class="cc-choice-top"><strong>${y(n.label)}</strong></span>${a}${c}${r}</div>`}).join("")}</div>`}function Bs(t){let e=ot(t.state);return`<p class="cc-status-line tone-${e}"><span class="cc-dot tone-${e}" aria-hidden="true"></span><strong>${y(t.state)}</strong><span>${V(t.text)}</span></p>`}var Dn=8,As=3;function Re(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function zs(t){return ot(t)==="good"||Re(t)}function In(t){return St(t.finished)??St(t.started)??St(t.queued)}function me(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function De(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${Wt(t)}`}function _n(t,e){let n=2*Math.PI*20,o=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${y(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${o.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function ce(t,e,s,n,o,i){let a=ot(t.state),c=St(t.queued),r=St(t.started),f=St(t.finished),d=a==="working",l=zs(t.state),b=r??(l?f??c??e:c??e),u=f??(d?n:r??b),h=Math.max(e,Math.min(e+s,b)),g=Math.max(h,Math.min(e+s,u)),p=(h-e)/s*100,m=Math.max(2,(g-h)/s*100),x=Math.max(0,u-b),S=l?r!=null&&f!=null?Qt(Math.max(0,f-r)):"":r!=null?Qt(x):"queued",L="";if(c!=null&&r!=null&&r>c){let O=Math.max(e,c),G=(O-e)/s*100,at=Math.max(1,(h-O)/s*100);L=`<span class="cc-task-qbar" style="left:${G.toFixed(2)}%;width:${at.toFixed(2)}%" title="Queued ${y(Qt(r-c))}"></span>`}let C=Lt(t.href),B=C?`<button type="button" class="cc-link cc-task-title" data-cc-open="${y(C)}">${y(t.title)}</button>`:`<span class="cc-task-title">${y(t.title)}</span>`,W=o?`<span class="cc-task-role">${y(t.role)}</span>`:"",k=t.dollars!=null&&t.dollars>0?ue(t.dollars):"",w=[S,k].filter(Boolean).join(" · "),$=w?`<span class="cc-task-mobile-meta">${y(w)}</span>`:"",R='<span class="cc-muted">—</span>';if(t.record){let O=Lt(t.record.url??t.record.href),G=t.record.kind?`<em class="cc-rec-kind">${y(t.record.kind)}</em>`:"";R=O?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${y(O)}">${G}<span>${y(t.record.title)}</span></button>`:`<span class="cc-task-rec">${G}<span>${y(t.record.title)}</span></span>`}let T=t.reason||t.progress,P=T?`<div class="cc-task-note tone-${a}">${y(T)}</div>`:"",j=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${y(t.id)}"><summary>${Tt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((O)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${y(O.role)}</strong><span>${y(O.reason??O.status)}</span></li>`).join("")}</ul></details>`:"",I=(O)=>i?De(O):Wt(O),K=r!=null?f!=null?i&&me(r)===me(f)?`${De(r)}–${Wt(f)}`:`${I(r)}–${I(f)}`:l?I(r):`${I(r)}–now`:!l&&c!=null?`queued ${I(c)}`:"",U=K&&S?`${K} (${S})`:K||S;return`<div class="cc-task-row" data-key="task-${y(t.id)}" data-state="${y(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${a}" aria-hidden="true"></span>
        ${B}
      </div>
      <div class="cc-task-sub">
        ${W}
        <span class="cc-state-pill tone-${a}">${y(t.state)}</span>
        ${$}
      </div>
      ${P}
      ${j}
    </div>
    <div class="cc-task-bar-col"${U?` title="${y(U)}"`:""}>
      <div class="cc-task-track">
        ${L}
        <span class="cc-task-bar tone-${a}${d?" live":""}" style="left:${p.toFixed(2)}%;width:${m.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${y(S)}</span>
    </div>
    <div class="cc-task-cost">${y(k)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${R}</div>
  </div>`}function Os(t,e,s){if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((w)=>ot(w.state)==="good").length,o=e.filter((w)=>ot(w.state)==="working").length,i=e.filter((w)=>ot(w.state)==="warn").length,a=e.filter((w)=>ot(w.state)==="bad").length,c=e.filter((w)=>Re(w.state)).length,r=e.length-c,f=e.reduce((w,$)=>w+($.dollars??0),0),d=[],l=[];for(let w of e){let $=St(w.queued),R=St(w.started),T=St(w.finished);if($!=null)d.push($);if(R!=null)d.push(R);if(T!=null)l.push(T);else if(ot(w.state)==="working")l.push(s);else if(R!=null)l.push(R)}let b=d.length?Math.min(...d):s-60000,u=l.length?Math.max(...l):s,h=Math.max(60000,u-b),g=b+h,p=me(b)!==me(g),m=null,x=null,S=[0,0.333,0.666,1].map((w,$)=>{let R=b+h*w,T;if($===3&&o>0&&Math.abs(g-s)<5000)T="now";else if(p){let j=me(R);if(j!==m)m=j,T=De(R);else T=Wt(R)}else T=Wt(R);let P=T===x?"":T;return x=T,`<span>${y(P)}</span>`}),L=[`<span class="cc-stat"><strong>${y(ue(f))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${y(Qt(g-b))}</strong><small>elapsed</small></span>`,o?`<span class="cc-stat tone-working"><strong>${o}</strong><small>working</small></span>`:"",i?`<span class="cc-stat tone-warn"><strong>${i}</strong><small>held</small></span>`:"",a?`<span class="cc-stat tone-bad"><strong>${a}</strong><small>failed</small></span>`:"",c?`<span class="cc-stat tone-plain"><strong>${c}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),C=Array.from(new Set(e.map((w)=>w.role))),B=(t.groupByRole??!0)&&C.length>1,W=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${S.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,k;if(e.length<=Dn)if(B)k=C.map((w)=>{let $=e.filter((j)=>j.role===w),R=$.filter((j)=>ot(j.state)==="good").length,T=$.filter((j)=>!Re(j.state)).length,P=$.map((j)=>ce(j,b,h,s,!1,p)).join("");return`<div class="cc-swimlane" data-key="lane-${y(w)}"><div class="cc-swimlane-head"><strong>${y(w)}</strong><span>${R}/${T} done</span></div>${P}</div>`}).join("");else k=e.map((w)=>ce(w,b,h,s,!0,p)).join("");else{let w=[],$=[];for(let P of e)if(zs(P.state))$.push(P);else w.push(P);let R="";if(w.length)if(B)R=C.filter((P)=>w.some((j)=>j.role===P)).map((P)=>{let j=e.filter((O)=>O.role===P),I=j.filter((O)=>ot(O.state)==="good").length,K=j.filter((O)=>!Re(O.state)).length,U=w.filter((O)=>O.role===P).map((O)=>ce(O,b,h,s,!1,p)).join("");return`<div class="cc-swimlane" data-key="lane-${y(P)}"><div class="cc-swimlane-head"><strong>${y(P)}</strong><span>${I}/${K} done</span></div>${U}</div>`}).join("");else R=w.map((P)=>ce(P,b,h,s,!0,p)).join("");let T="";if($.length){let P=$.map((O,G)=>({task:O,idx:G,at:In(O)})).sort((O,G)=>{if(O.at!=null&&G.at!=null){if(O.at!==G.at)return G.at-O.at}else if(O.at!=null)return-1;else if(G.at!=null)return 1;return O.idx-G.idx}).map((O)=>O.task),j=P.slice(0,As).map((O)=>ce(O,b,h,s,!0,p)).join(""),I=P.slice(As),K=I.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${I.length} more finished</summary><div class="cc-tasks-more-rows">${I.map((O)=>ce(O,b,h,s,!0,p)).join("")}</div></details>`:"";T=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${w.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",c?`${c} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${j}${K}</div>`}k=`${R}${T}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${_n(n,r)}<div class="cc-tasks-stats">${L}</div></div>
    ${W}
    <div class="cc-tasks-body">${k}</div>
  </div>`}function ge(t,e,s){let n=`cc-card-${Jt(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function qn(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function Gn(t,e="plain"){if(t==="plain"||t==="good"||t==="warn"||t==="bad"||t==="working")return t;return e}function Zt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function js(t){let e=Zt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function Kn(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function Vn(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Ps(t,e){if(!e.length)return"";let s=[...e].sort((i,a)=>js(i.state)-js(a.state)),n=s.map((i)=>{let a=Zt(i.state),c=i.url?yt(i.url,i.name):`<span>${y(i.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${a}" aria-hidden="true"></span><span class="cc-pr-check-name">${c}</span><span class="cc-state-pill tone-${a}">${y(i.state)}</span></li>`}).join(""),o=s.some((i)=>Zt(i.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${y(t)}"${o?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function Un(t,e,s){if(!e)return"";if(typeof e==="string"){let r={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[f,d]=r[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${d}">${y(f)}</span>`),""}if(Vn(e)){let r=e.items??[],f=e.total??r.length,d=e.passed??r.filter((g)=>Zt(g.state)==="good"||["skipped","neutral"].includes(g.state.toLowerCase())).length,l=e.failed??r.filter((g)=>Zt(g.state)==="bad").length,b=e.pending??r.filter((g)=>Zt(g.state)==="warn").length,u=l>0||e.state==="fail"?"bad":b>0||e.state==="pending"?"warn":f>0||e.state==="pass"?"good":"plain",h;if(f>0){let g=l>0?` · ${l} failed`:b>0?` · ${b} running`:"";h=`${d}/${f} checks${g}`}else{let g={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};h=e.state&&g[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${u}">${y(h)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${y(e.failing.join(", "))}</span>`);return Ps(t,r)}let n=Object.entries(e);if(!n.length)return"";let o=n.map(([r,f])=>({name:r,state:String(f)})),i=o.filter((r)=>Zt(r.state)==="good"||["skipped","neutral"].includes(r.state.toLowerCase())).length,c=o.some((r)=>Zt(r.state)==="bad")?"bad":i===o.length?"good":"warn";return s.push(`<span class="cc-fact tone-${c}">${i}/${o.length} checks</span>`),Ps(t,o)}function Qn(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,o]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${y(n)}</span>`);return}if(t.decision){let[n,o]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${y(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${V(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let o=Kn(n.state),i=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${o}">${y(n.author)} · ${y(i)}</span>`)}}function Ee(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Hs(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Ws(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function Zn(t,e){if(!t.media?.length)return"";let s=t.media.filter((i)=>i.kind==="video"),n=t.media.filter((i)=>i.kind==="image"),o=[];if(s.length){let i=s.map((a,c)=>Ne(a,`${e}-vid-${c}`)).join("");o.push(`<div class="cc-pr-videos">${i}</div>`)}if(n.length){let i=n.map((a,c)=>fe(a,`${e}-img-${c}`)).join("");o.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${i}</div>`)}if(!o.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${o.join("")}</section>`}function Yn(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((o,i)=>{let a=`${s}-diag-${i}`,c=o.title?`<span class="cc-eyebrow">${y(o.title)}</span>`:"",r=o.caption?`<figcaption>${V(o.caption)}</figcaption>`:"";if(o.arch)return e?.archMounts.push({key:a,doc:o.arch}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${y(a)}" data-preserve data-cc-arch-key="${y(a)}"></div>${r}</figure></div>`;let f=o.format??"mermaid";return e?.visualMounts?.push({key:a,format:f,source:o.source??""}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual" data-cc-visual="${y(f)}" data-cc-visual-key="${y(a)}">${te(o.source??"",f)}${r}</figure></div>`}).join("")}</section>`}var Xn=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function Jn(t){let e=t.sections;if(!e)return"";let s=[];for(let[o,i]of Xn){let a=e[o];if(!a||!a.trim())continue;let c=o==="stored_data"?" highlight-warn":o==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${c}" data-pr-body="${y(o)}"><span class="cc-eyebrow">${y(i)}</span><div class="cc-prose">${mt(a)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${y(t.id)}"><summary>Full description</summary><div class="cc-prose">${mt(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${mt(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function to(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Ws(e),n=e.items??[],o=n.length?`<ol class="cc-stack-list">${n.map((c,r)=>{let f=c.key??(c.number!=null?`#${c.number}`:""),d=c.url??c.href,l=f?d?yt(d,f):`<strong>${y(f)}</strong>`:"",b=c.title?`<span class="cc-stack-title">${y(c.title)}</span>`:"",u=c.head?`<code class="cc-head">${y(c.head.slice(0,7))}</code>`:"",h=c.status?`<span class="cc-state-pill tone-${ot(c.status)}">${y(c.status)}</span>`:"";return`<li class="cc-stack-item${c.current?" current":""}"${c.current?' aria-current="step"':""}><span class="cc-stack-idx">${r+1}</span><span class="cc-stack-main">${l}${b}</span><span class="cc-stack-meta">${u}${h}</span></li>`}).join("")}</ol>`:"",i="";if(e.decides&&n.length){let c=n.filter((r)=>!r.current);if(c.length){let r=c.map((f)=>{let d=f.key??(f.number!=null?`#${f.number}`:f.title??"");return f.head?`${d} at ${f.head.slice(0,7)}`:d}).join(", ");i=`<p class="cc-stack-decides">One tap also decides ${y(r)}.</p>`}}let a=e.label&&e.label!==s?`<p class="cc-muted">${y(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${y(s||"Stack")}</span></div>${a}${o}${i}</section>`}function Fs(t){return`<details class="cc-fold-inline" data-key="ask-${y(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${y(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function eo(t){let e=t.card??t.id,s=t.options.map(qn),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${V(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${V(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${mt(t.body)}</div>`:"",o=t.facts?.length?`<div class="cc-facts">${t.facts.map((f)=>`<span class="cc-fact">${y(f.label)}: ${V(f.value)}</span>`).join("")}</div>`:"",i=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${y(t.answered.label)}</strong>${t.answered.at?` · ${y(Wt(t.answered.at))}`:""}</p>`:"",a=Boolean(t.answered&&!t.answered.error),c=`<div class="cc-choices">${s.map((f,d)=>{let l=f.label===t.recommended;return`<button type="button" class="cc-choice${l?" recommended":""}" data-cc-answer="${y(e)}" data-cc-label="${y(f.label)}" data-key-idx="${d+1}"${a?" disabled":""}><span class="cc-choice-top"><strong>${y(f.label)}</strong><kbd>${d+1}</kbd></span>${l?'<span class="cc-rec">Recommended</span>':""}${f.detail?`<span class="cc-opt-detail">${V(f.detail)}</span>`:""}${f.cost?`<span class="cc-opt-cost">${V(f.cost)}</span>`:""}</button>`}).join("")}</div>`,r=t.href?yt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${y(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${r}</div>
    <h3 class="cc-card-title">${y(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${V(t.why)}</p>`:""}
    ${n}
    ${o}
    ${c}
    ${i}
    ${Fs(e)}
  </article>`}function so(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((o)=>Boolean(o&&o.trim().toLowerCase()===s))}function Ns(t,e,s="pr"){let n=t.card??t.id,o=t.options??[],i=t.key??Ee(t.repo,t.number)??t.id,a=t.url??Hs(t.repo,t.number)??t.href,c=t.status?`<span class="cc-state-pill tone-${Gn(t.tone,ot(t.status))}">${y(t.status)}</span>`:"",r=Ws(t.stack),f=r?`<span class="cc-pill">${y(r)}</span>`:"",d=[];if(t.branch&&t.base)d.push(`<code class="cc-pr-ref">${y(t.branch)} → ${y(t.base)}</code>`);else if(t.base)d.push(`<code class="cc-pr-ref">→ ${y(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)d.push(`<span class="cc-df-count"><b class="add">+${y(t.additions??0)}</b> <b class="del">−${y(t.deletions??0)}</b></span>`);if(t.head)d.push(`<code class="cc-head">${y(t.head.slice(0,7))}</code>`);let l=[];if(t.author)l.push(`<span class="cc-muted">by ${y(t.author)}</span>`);if(t.labels?.length)for(let G of t.labels)l.push(`<span class="cc-pill">${y(G)}</span>`);let b=l.length?`<div class="cc-pr-meta">${l.join("")}</div>`:"",u=t.headline??t.title,h=t.headline&&t.title&&t.headline!==t.title&&!so(t,i)?`<p class="cc-card-why">${y(t.title)}</p>`:"",g=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${V(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${V(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${V(t.lead.downstream)}</p></div>`:""}</div>`:"",p=[];if(t.risk)p.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${mt(t.risk)}</div></div>`);if(t.blocker)p.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${mt(t.blocker)}</div></div>`);let m=p.length?`<div class="cc-pr-alerts">${p.join("")}</div>`:"",x=[],S=Un(t.id,t.checks,x);Qn(t.review,x);let L=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(L!=null)x.push(`<span class="cc-fact">${y(Tt(L,"file"))}</span>`);let C=x.length?`<div class="cc-facts">${x.join("")}</div>`:"",B=Zn(t,`${s}-${t.id}`),W=Yn(t,e,`${s}-${t.id}`),k=Jn(t),w=to(t),$=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${y(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((G)=>`<li><code>${y(G)}</code></li>`).join("")}</ul></details>`:"",R=new Set(t.carried??[]),T=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!R.has(t.askedHead)),P=t.answered?.head,j=Boolean(t.answered&&!t.answered.error&&P&&t.head&&P!==t.head&&!R.has(P)),I=T?`<p class="cc-pr-stale">Asked at <code>${y(t.askedHead.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:j?`<p class="cc-pr-stale">Decided at <code>${y(P.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:"",K=Boolean(t.answered&&!t.answered.error&&!j),U=o.length?`<div class="cc-pr-picks">${o.map((G)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(G)?" primary":""}" data-cc-answer="${y(n)}" data-cc-label="${y(G)}"${t.head?` data-cc-head="${y(t.head)}"`:""}${K?" disabled":""}><span>${y(G)}</span></button>`}).join("")}</div>`:"",O=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${y(t.answered.label)}</strong>${P?` · <code>${y(P.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${y(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${a?yt(a,i):y(i)}</span>${c}${f}</div>
      ${d.length?`<div class="cc-pr-top-right">${d.join("")}</div>`:""}
    </div>
    ${b}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${y(u)}</h3>${h}</div>
    ${g}
    ${m}
    ${C}
    ${S}
    ${B}
    ${W}
    ${k}
    ${w}
    ${$}
    ${I}
    ${t.refused?`<p class="cc-error">${y(t.refused)}</p>`:""}
    ${U}
    ${O}
    ${t.card||o.length?Fs(n):""}
  </article>`}function Ie(t){let e=ot(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=Lt(t.href??`#/item/${encodeURIComponent(t.id)}`),o=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${y(n)}"><span class="cc-dot tone-${e}"></span><span>${V(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${V(t.title)}</span></span>`,i=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${y(t.id)}"><summary>${Tt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((c)=>`<li><span class="cc-dot tone-bad"></span><strong>${y(c.role)}</strong><span>${y(c.reason??c.status)}</span></li>`).join("")}</ul></details>`:"",a=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${y(t.id)}"><summary>Full brief</summary><div class="cc-prose">${mt(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${y(t.id)}">
    <div class="cc-work-row-head">${o}<span class="cc-state-pill tone-${e}">${y(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${y(s)}</p>`:""}
    ${i}
    ${a}
  </div>`}function Ds(t,e,s,n,o,i=null,a){let c=t.items?.length?new Set(t.items):null,r=s.filter((g)=>!c||c.has(g.id)||Boolean(i&&g.card&&c.has(g.card))),f=n.filter((g)=>!c||c.has(g.id)||c.has(g.key??"")||Boolean(i&&g.card&&c.has(g.card))),d=i?r.map((g,p)=>ge(i,`${e}:cards:decision:${g.id}:${p}`,{...g,kind:"decision",card:g.card??g.id,blockKind:"cards"})):r.map(eo),l=i?f.map((g,p)=>ge(i,`${e}:cards:pr:${g.id}:${p}`,{...g,kind:"pr",card:g.card??g.id,blockKind:"cards"})):f.map((g,p)=>Ns(g,a,`${e}:pr:${p}`)),b=new Set([...s.map((g)=>g.id),...n.map((g)=>g.id)]),u=o.filter((g)=>!b.has(g.id)&&(!c||c.has(g.id))).map(Ie),h=[...d,...l,...u];if(!h.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${h.join("")}</div>`}function _e(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function no(t,e){let s=t.change??t.key??Ee(t.repo,t.number),n=e.find((d)=>s!=null&&(d.id===s||d.key===s)||t.repo!=null&&t.number!=null&&d.repo===t.repo&&d.number===t.number);if(!n&&!_e(t))return null;let o=n?.repo??t.repo,i=n?.number??t.number,a=n?.key??t.key??Ee(o,i)??t.change,c=n?.id??t.id??a??"pr",r=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,f=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:c,key:a,repo:o,number:i,card:n?.card??t.card,title:n?.title??t.title??t.headline??a??c,headline:n?.headline??t.headline,url:n?.url??t.url??Hs(o,i),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:r,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:f,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Is(t,e,s,n=null,o){let i=no(t,s),a=t.change??t.key??Ee(t.repo,t.number)??"change";if(n){let c=i?{...i,kind:"pr",card:i.card??i.id,blockKind:"change"}:{kind:"pr",id:a,key:a,card:a,title:t.title??a,blockKind:"change"};return ge(n,`${e}:change:${c.id}`,c)}if(!i)return`<p class="cc-empty">Change ${y(a)} is not in the live rows.</p>`;return Ns(i,o,e)}function _s(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ie).join("")}</div>`}function qs(t,e){if(t.steps?.length){let i=new Map(e.map((r)=>[r.id,r])),a=t.steps.map((r)=>{let f=r.items??r.orders??[],d=f.map((u)=>i.get(u)).filter((u)=>Boolean(u)),l=d.filter((u)=>ot(u.status)==="good").length,b=d.some((u)=>ot(u.status)==="bad");return{label:r.label,total:d.length||f.length,done:l,bad:b}}),c=a.findIndex((r)=>r.done<r.total);return`<ol class="cc-progress-steps">${a.map((r,f)=>{let d=r.total?Math.round(r.done/r.total*100):0;return`<li class="${r.done===r.total&&r.total>0?"done":r.bad?"bad":f===c?"now":""}"><i style="--done:${d}%"></i><strong>${y(r.label)}</strong><small>${r.done} of ${r.total}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((i)=>t.items.includes(i.id)):e,n=s.filter((i)=>ot(i.status)==="good").length,o=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${o.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ie).join("")}</div>
  </div>`}function Gs(t,e){let s=new Map(e.map((o)=>[o.id,o]));return`<ol class="cc-path">${t.steps.map((o)=>{let a=(o.items??o.orders??[]).map((l)=>s.get(l)??{id:l,title:l,status:"working"}),c=a.filter((l)=>ot(l.status)==="good").length,r=a.length?Math.round(c/a.length*100):0,f=c===a.length&&a.length>0?"good":a.some((l)=>ot(l.status)==="bad")?"bad":c>0?"warn":"plain",d=a.map((l)=>{let b=ot(l.status),u=l.href??`#/item/${encodeURIComponent(l.id)}`;return`<li>${yt(u,l.title)}<span class="cc-state-pill tone-${b}">${y(l.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${f}"><div class="cc-path-head"><strong>${y(o.label)}</strong><span>${c} of ${a.length} done</span><i style="--done:${r}%"></i></div><ul>${d}</ul></li>`}).join("")}</ol>`}var oo={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},io={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"};function Vs(t,e){let s=e.slice(0,t.limit??12);if(!s.length)return'<p class="cc-empty">No recent activity in this scope.</p>';return`<ol class="cc-timeline">${s.map((o,i)=>{let a=o.id??`${o.at}:${o.kind}:${i}`,c=oo[o.kind]??o.kind,r=Lt(o.href??o.url),f=r?yt(r,o.text):V(o.text);return`<li data-key="mom-${y(a)}"><time>${y(Wt(o.at))}</time><p><strong>${y(c)}</strong>${o.detail?` <span class="cc-muted">${y(o.detail)}</span>`:""} ${f}</p></li>`}).join("")}</ol>`}function Ge(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,o=s.mine?" mine":s.bot?" bot":"",i=s.url?` ${yt(s.url,"on GitHub","cc-subtle-link")}`:"",a=Ge(e.get(s.id)??[],e);return`<div class="cc-df-note${o}"><strong>${y(n)}</strong>${i}<div class="cc-prose">${mt(s.body)}</div>${a}</div>`}).join("")}function ao(t,e,s,n){let o=e.filter((d)=>d.path===t.path&&!d.reply_to),i=new Map;for(let d of o)if(d.line!=null){let l=`${d.side??"RIGHT"}:${d.line}`,b=i.get(l)??[];b.push(d),i.set(l,b)}let a=o.filter((d)=>d.line==null),c=o.some((d)=>d.bot||d.mine),r=io[t.status??"modified"]??t.status??"",f=(t.hunks??[]).map((d)=>{let l=d.lines.map((b)=>{let u=[...b.new!=null?i.get(`RIGHT:${b.new}`)??[]:[],...b.old!=null?i.get(`LEFT:${b.old}`)??[]:[]],h=b.kind==="add"?"+":b.kind==="del"?"−":" ",g=u.length?`<tr class="cc-df-notes"><td colspan="3">${Ge(u,s)}</td></tr>`:"";return`<tr class="cc-df-${y(b.kind)}"><td class="cc-df-n">${y(b.old??"")}</td><td class="cc-df-n">${y(b.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${h}</span>${y(b.text)}</td></tr>${g}`}).join("");return`<div class="cc-df-hunk">${d.why?`<p class="cc-df-why"><strong>Why:</strong> ${V(d.why)}</p>`:""}<div class="cc-df-sec">Line ${y(d.new)}${d.section?` · ${y(d.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${l}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${y(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${r?`<em>${y(r)}</em> `:""}${y(t.path)}${t.was?` <small>from ${y(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${y(t.added)}</b> <b class="del">−${y(t.removed)}</b>${o.length?` <span class="cc-pill${c?" warn":""}">${Tt(o.length,"comment")}</span>`:""}</span>
    </summary>
    ${a.length?`<div class="cc-df-stale">${Ge(a,s)}</div>`:""}
    ${f||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function Us(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let o=n.comments??[],i=new Map;for(let u of o){if(!u.reply_to)continue;let h=i.get(u.reply_to)??[];h.push(u),i.set(u.reply_to,h)}let a=n.files.reduce((u,h)=>u+(Number(h.added)||0),0),c=n.files.reduce((u,h)=>u+(Number(h.removed)||0),0),r=Number(n.more)||0,f=n.files.findIndex((u)=>o.some((h)=>h.path===u.path)),d=f>=0?f:0,l=`<div class="cc-df-head">${n.title?`<strong>${y(n.title)}</strong>`:""}<span>${Tt(n.files.length+r,"file")} changed</span><span class="cc-df-count"><b class="add">+${a}</b> <b class="del">−${c}</b></span></div>`,b=n.files.map((u,h)=>ao(u,o,i,h===d)).join("");return`<div class="cc-df" data-key="diff-${y(n.id)}">${l}${b}${r?`<p class="cc-muted">${Tt(r,"more file")} not shown.</p>`:""}</div>`}).join("")}var Ks=96,qe=1200,ro={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},co=["path","file_path","command","pattern","query","url","prompt","title"];function be(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=Ks)return e;return`${e.slice(0,Ks-1)}…`}function lo(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function ho(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function po(t){if(t.description?.trim())return be(t.description);let e=lo(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return be(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let r of co){let f=e[r];if(typeof f==="string"&&f.trim()){n=f.trim();break}}let o=ho(t.tool),i=ro[o],a=n?be(n):"";if(i)return a?`${i[0]} ${a}`:i[1];let c=o?`${o[0].toUpperCase()}${o.slice(1)}`:t.tool;return a?`${c}: ${a}`:c}function uo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return be(s);return t.reason?be(t.reason):""}function fo(t){if(t.length<=qe)return t;return`${t.slice(0,qe)}
… (${t.length-qe} more chars truncated)`}function mo(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Qt(t)}function go(t){let e=t.at!=null?Wt(t.at):"",s=t.duration_ms!=null?mo(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function bo(t,e){let s=t.run?e.find((o)=>o.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function Qs(t,e,s,n,o){let i=bo(t,e);if(!i)return'<p class="cc-empty">Run details are not in the live rows.</p>';let a=ot(i.status),c=St(i.started),r=St(i.finished),f=a==="working",d=c!=null&&(r!=null||f)?Qt((r??s)-c):null,l=i.role.toLowerCase()==="job",b;if(i.result&&l){let k=uo(i),w=i.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,$=k&&k.toLowerCase()!==i.status.toLowerCase()?`<span>${y(k)}</span>`:"";b=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${a}"><span class="cc-dot tone-${a}" aria-hidden="true"></span><strong>${y(i.status)}</strong>${$}</p><details class="cc-fold-inline cc-run-output" data-key="output-${y(i.id)}"><summary>Output <span class="cc-pill">${Tt(w,"line")}</span></summary><pre class="cc-pre"><code>${y(i.result)}</code></pre></details></section>`}else if(i.result)b=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${y(i.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${mt(i.result)}</div></details></section>`;else b=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${a}"><span class="cc-dot tone-${a}" aria-hidden="true"></span><strong>${y(i.status)}</strong>${i.progress||i.reason?`<span>${y(i.progress??i.reason)}</span>`:""}</p></section>`;let u=i.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${i.produced.map((k,w)=>{let $=Lt(k.href),R=Lt(k.url),T=$??R,P=T?yt(T,k.title):`<strong>${y(k.title)}</strong>`,j=R?Le(R):"",I=R&&($||j&&j!==k.title)?yt(R,j,"cc-subtle-link"):"",K=k.body?`<details class="cc-fold-inline" data-key="prod-${y(i.id)}-${w}"><summary>Read record</summary><div class="cc-prose">${mt(k.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${y(i.id)}-${w}"><div class="cc-produced-head">${k.kind?`<span class="cc-pill">${y(k.kind)}</span>`:""}${P}${I}${k.path?`<code class="cc-path-code">${y(k.path)}</code>`:""}</div>${K}</div>`}).join("")}</div></section>`:"",h=n.get(i.id),g=h&&(h.status==="loaded"||h.steps.length>0)?h.steps:i.steps,p=Boolean(g?.length||h||i.has_steps===!0||i.step_count!=null&&i.step_count>0||o&&i.has_steps!==!1),m="";if(p){let k=h?.status==="loaded"||Boolean(i.steps?.length)?"1":h?.status==="loading"?"loading":"0",w=g?.length??(i.step_count!=null?Number(i.step_count)||0:void 0),$;if(h?.status==="error"&&!h.steps.length)$=`<p class="cc-error">${y(h.error??"Failed to load tool calls.")}</p>`;else if(h?.status==="loading"&&!h.steps.length)$='<p class="cc-muted">Loading tool calls…</p>';else if(g!=null)if(!g.length)$=f?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let T=g.map((I,K)=>{let U=I.ok!==!1,O=po(I),G=go(I),at=U?"":'<span class="cc-step-status tone-bad">failed</span>',pt=`<span class="cc-dot tone-${U?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${y(O)}</span>${at}${G?`<span class="cc-step-meta">${y(G)}</span>`:""}`,Ct=`rstep-${y(i.id)}-${y(I.id??String(K))}`;if(I.input||I.output){let Ft=I.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${y(I.input)}</code></pre></div>`:"",rt=I.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${y(fo(I.output))}</code></pre></div>`:"";return`<li data-key="${Ct}"><details><summary>${pt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${y(I.tool)}</code></div>${Ft}${rt}</div></details></li>`}return`<li class="cc-step-plain" data-key="${Ct}">${pt}</li>`}).join(""),P=h?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':h?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${y(i.id)}" data-after="${y(h.next)}">Load more calls</button></div>`:"",j=h?.status==="error"?`<p class="cc-error">${y(h.error??"Failed to load more tool calls.")}</p>`:"";$=`<ol class="cc-run-steps">${T}</ol>${P}${j}`}else $='<p class="cc-muted">Open to load tool calls.</p>';let R=w!=null&&(g!=null||w>0)?` <span class="cc-pill">${h?.next!=null?`First ${Tt(w,"call")}`:Tt(w,"call")}</span>`:"";m=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${y(i.id)}" data-cc-steps-run="${y(i.id)}" data-cc-steps-loaded="${k}"${f?' data-cc-steps-live="1"':""}><summary>What it did${R}</summary>${$}</details></section>`}let x=[];if(i.dollars!=null)x.push(["Spend",ue(i.dollars)]);if(i.model)x.push(["Model",i.model]);if(d)x.push(["Duration",d]);if(i.host)x.push(["Host",i.host]);if(i.about)x.push(["For",i.about]);let S=i.tokens?Object.entries(i.tokens):[],L=[];if(i.attach)L.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${y(i.attach)}</code></pre></div>`);if(S.length)L.push(`<dl class="cc-facts-grid">${S.map(([k,w])=>`<div class="cc-fact-box"><dt>${y(`${k} tokens`)}</dt><dd>${y(Number(w).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let C=L.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${y(i.id)}"><summary>Details</summary><div class="cc-run-details-body">${L.join("")}</div></details>`:"",B=x.length||C?`<section class="cc-run-section" data-run-section="facts">${x.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${x.map(([k,w])=>`<div class="cc-fact-box"><dt>${y(k)}</dt><dd>${y(w)}</dd></div>`).join("")}</dl>`:""}${C}</section>`:"",W=i.title&&i.title!==t.title?i.title:"";return`<div class="cc-run" data-key="run-${y(i.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${a}">${y(i.status)}</span><strong>${y(i.role)}</strong>${W?`<span class="cc-muted">${y(W)}</span>`:""}</div>
    ${b}
    ${u}
    ${m}
    ${B}
  </div>`}function Te(t,e){return t.id??`${t.kind}-${e}-${Jt(t.title??t.kind)}`}function Ve(t,e,s){let n=s?t[s]:void 0,o=e?t[e]:void 0,i=t.all,a={};for(let c of[i,o,n]){if(!c)continue;for(let[r,f]of Object.entries(c))if(f!==void 0)a[r]=f}return a}function wo(t){return`<section class="cc-glance tone-${y(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${y(t.tone)}" aria-hidden="true"></span><strong>${y(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${V(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${V(t.next)}</strong>${t.why?`<span class="cc-glance-why">${V(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function xo(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${y(e)}" data-preserve data-cc-arch-key="${y(e)}"></div>`}function ko(t,e,s){let n=(e.decisions??[]).find((o)=>o.card===s||o.id===s);if(n)return n;for(let o of Object.values(t)){let i=o.decisions?.find((a)=>a.card===s||a.id===s);if(i)return i}return}function yo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((o)=>o.id===e||o.key===e);if(n)return n}return}function vo(t,e,s,n){let o="scope"in t?t.scope:void 0,i=Ve(n.rows,o,t.id);switch(t.kind){case"text":return $s(t);case"story":return Ms(t,e,n.storySteps.get(e)??0);case"callout":return Ss(t);case"risk":return Ls(t);case"compare":return Rs(t);case"before_after":return Es(t,e);case"table":return Ts(t);case"options":{if(n.hostedCards){let a=t.card?ko(n.rows,i,t.card):void 0,c=a?{...a,kind:"decision",card:a.card??t.card??a.id,title:a.title||t.title||"",why:a.why??t.text,options:a.options.length?a.options:t.options,recommended:a.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return ge(n.hostedCards,`${e}:options:${c.id}:${s}`,c)}return Cs(t)}case"status":return Bs(t);case"change":{let a=i.prs??[],c=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),r=n.hostedCards&&c&&!a.some((f)=>f.id===c||f.key===c)?yo(n.rows,c):void 0;return Is(t,`${e}:${s}`,r?[...a,r]:a,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return ks(t,`${e}:${s}`);case"image":return ys(t,`${e}:${s}`);case"diagram":{let a=t.caption?`<figcaption>${V(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${xo(n,`${e}:${s}`,t.arch)}${a}</figure>`;let c=t.format??"mermaid";return n.visualMounts?.push({key:e,format:c,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${y(c)}" data-cc-visual-key="${y(e)}">${te(t.source??"",c)}${a}</figure>`}case"chart":{let a=t.caption?`<figcaption>${V(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${y(e)}">${xs(t)}${a}</figure>`}case"code":{let a=t.caption?`<figcaption>${V(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${te(t.source,t.language??"")}${a}</figure>`}case"diff":return Us(t,i.diffs??[]);case"tasks":{let a=t.items?.length?(i.tasks??[]).filter((c)=>t.items.includes(c.id)):i.tasks??[];return Os(t,a,n.now)}case"cards":return Ds(t,`${e}:${s}`,i.decisions??[],i.prs??[],i.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return _s(t,i.items??[]);case"progress":return qs(t,i.items??[]);case"path":return Gs(t,i.items??[]);case"timeline":return Vs(t,i.moments??[]);case"run":return Qs(t,i.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let a=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${y(e)}" data-preserve data-cc-custom-key="${y(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${y(t.title||"Custom interactive view")}" style="height:${a}px" data-cc-frame="${y(e)}"></iframe></div>`}default:return""}}function Ke(t,e,s,n,o=!1){let i=vo(t,e,s,n),a=y(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${a}" data-key="${y(e)}" data-cc-block="${a}">${i}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(o)return`<div class="cc-tab-inner cc-hosted-card" data-key="${y(e)}" data-cc-block="${a}">${i}</div>`;return`<section class="cc-block kind-${a} cc-hosted-card" data-key="${y(e)}" data-cc-block="${a}">${i}</section>`}let c=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,r=t.kind==="change"&&_e(t),f=!o&&!r&&t.title?`<h2 class="cc-block-title">${y(t.title)}</h2>`:"",d=!o&&c?`<p class="cc-block-intro">${V(t.text)}</p>`:"",l=`${f}${d}${i}`;if(o)return`<div class="cc-tab-inner" data-key="${y(e)}" data-cc-block="${a}">${l}</div>`;return`<section class="cc-block kind-${a}" data-key="${y(e)}" data-cc-block="${a}">${l}</section>`}function $o(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((o)=>o.b.kind==="change"?o.b.repo:void 0).filter((o)=>Boolean(o)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function Zs(t,e){let s=[],n=new Set;for(let o=0;o<t.blocks.length;o++){let i=t.blocks[o],a=Te(i,o);if(i.group){if(n.has(i.group))continue;n.add(i.group);let c=i.group,r=t.blocks.map((u,h)=>({b:u,idx:h,key:Te(u,h)})).filter((u)=>u.b.group===c),f=`grp-${Jt(c)}`,d=Math.min(e.groupTabs.get(f)??0,r.length-1),l=r[d],b=r.map((u,h)=>{let g=$o(u.b,r);return`<button type="button" role="tab" aria-selected="${h===d}" class="cc-tab${h===d?" on":""}" data-cc-tab="${y(f)}" data-index="${h}">${y(g)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${y(f)}" data-cc-group-key="${y(f)}" data-cc-group-len="${r.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${y(c)}</h2><div class="cc-tablist" role="tablist">${b}</div></div><div class="cc-tabpanel" role="tabpanel">${Ke(l.b,l.key,l.idx,e,!0)}</div></section>`);continue}if(i.fold){let c=i.title||i.kind.replace(/_/g," "),r=i.text&&i.kind!=="text"&&i.kind!=="callout"&&i.kind!=="risk"&&i.kind!=="status"?`<span>${y(i.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${y(a)}"><summary><strong>${y(c)}</strong>${r}</summary><div class="cc-fold-body">${Ke(i,a,o,e,!0)}</div></details>`);continue}s.push(Ke(i,a,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${y(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${V(t.summary)}</p>`:""}
    </header>
    ${t.glance?wo(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Mo(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let o=0;o<s.length;o++){let i=s[o].id;if(i)n.set(i,o)}for(let o of e){let i=o.id?n.get(o.id):void 0;if(i!=null)s[i]=o;else{if(o.id)n.set(o.id,s.length);s.push(o)}}return s}class Ue extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#a=new Map;#i=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=gs,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#W(e)),this.#t.addEventListener("change",(e)=>this.#I(e)),this.#t.addEventListener("input",(e)=>this.#_(e)),this.#t.addEventListener("submit",(e)=>this.#G(e)),this.#t.addEventListener("toggle",(e)=>this.#q(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#N(e),!0),this.addEventListener("keydown",(e)=>this.#K(e)),this.#$=(e)=>this.#H(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#E(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#i.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,o]of Object.entries(t))s[n]={...s[n]??{},...o};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#E(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#i,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},o=Zs(this.#s,n);if(us(this.#h,o),this.#D(),this.#C(),this.#z(t),this.#A(e),this.#P(),this.#b)this.#j(s);this.dataset.ccState="ready"}#E(){for(let t of this.#a.values())t.handle.destroy();this.#a.clear()}#A(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#a)if(!e.has(s))n.handle.destroy(),this.#a.delete(s);for(let{key:s,doc:n}of t){let o=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!o)continue;let i=JSON.stringify(n),a=this.#a.get(s);if(a&&a.host===o){if(o.dataset.archState=a.ready?"ready":"loading",a.digest!==i)a.digest=i,a.handle.update(n);continue}if(a)a.handle.destroy();o.dataset.archState="loading";let c=ds(o,n,{compact:!1}),r={host:o,handle:c,digest:i,ready:!1};this.#a.set(s,r),c.ready.then(()=>{if(this.#a.get(s)?.handle===c)r.ready=!0,o.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#z(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,o]of this.#d)if(!s.has(n))o.el.remove(),this.#d.delete(n);for(let{slotName:n,card:o}of t){let i=JSON.stringify(o),a=this.#d.get(n);if(a&&a.digest===i&&a.renderer===e)continue;let c=a?.el??document.createElement("div");if(c.className="cc-card-host",c.slot=n,c.dataset.ccCardHost=o.card??o.id,!a)this.appendChild(c);c.replaceChildren(),this.#d.set(n,{el:c,digest:i,renderer:e}),e(o,c)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#T(t,e){if(!this.#R.has(e)){if(this.#R.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#C());this.#u.observe(e)}}this.#S(t,e)}#C(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(e)this.#T(t,e)}}#O(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let r=t.querySelector(":scope > figcaption"),f=Array.from(t.childNodes).filter((l)=>l!==r);if(!f.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let l of f)n.appendChild(l);let d=document.createElement("span");if(d.className="cc-scroll-hint",d.setAttribute("aria-hidden","true"),d.textContent="Scroll →",s.append(n,d),r)t.insertBefore(s,r);else t.appendChild(s)}let o=e.viewBox?.baseVal?.width||0,i=Number.parseFloat(e.getAttribute("width")??""),a=o>0?o:Number.isFinite(i)&&i>0?i:e.getBoundingClientRect().width,c=Math.max(240,n.clientWidth-24);if(e.style.display="block",e.style.height="auto",a>0)if(a>c*1.45){let r=Math.round(Math.min(a,Math.max(c*1.15,a*0.78)));e.style.width=`${r}px`,e.style.maxWidth="none"}else e.style.width="100%",e.style.maxWidth=`${Math.round(a)}px`;this.#T(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#j(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:o}of t){let i=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!i)continue;i.dataset.ccVisualState="loading",Promise.resolve(e(i,n,o)).then(()=>{if(i.isConnected)this.#O(i)}).catch(()=>{}).finally(()=>{if(i.isConnected)i.dataset.ccVisualState="ready"})}}#P(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Te(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let o=Jt(`${s.html??""}
${s.css??""}
${s.code??""}`),i=this.#l.get(e);if(!i||i.iframe!==n||i.digest!==o){let a={iframe:n,block:s,key:e,digest:o,ready:!1};this.#l.set(e,a),n.dataset.kitState="loading",n.srcdoc=ms(e,s)}else if(i.block=s,i.ready)this.#B(i)}}#B(t){let e=t.block.scope??"all",s=Ve(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#H(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#B(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let o=Array.isArray(e.picks)?e.picks.filter((i)=>typeof i?.card==="string"&&typeof i?.label==="string"):[];if(o.length)this.#n("cc-answers",{picks:o,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let o=Lt(e.route);if(o)this.#n("cc-open",{route:o,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#W(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let o=e.closest("[data-cc-step]");if(o?.dataset.ccStep&&o.dataset.index!=null){this.#c.set(o.dataset.ccStep,Number(o.dataset.index)),this.#e();return}let i=e.closest("[data-cc-tab]");if(i?.dataset.ccTab&&i.dataset.index!=null){this.#x.set(i.dataset.ccTab,Number(i.dataset.index)),this.#e();return}let a=e.closest("[data-cc-more-steps]");if(a?.dataset.ccMoreSteps&&a.dataset.after!=null){this.#f(a.dataset.ccMoreSteps,Number(a.dataset.after));return}let c=e.closest("[data-cc-seek]");if(c?.dataset.ccSeek&&c.dataset.ccAt!=null){let f=c.dataset.ccSeek,d=Number(c.dataset.ccAt),l=this.#t.querySelector(`video[data-cc-video="${CSS.escape(f)}"]`);if(l&&Number.isFinite(d))l.currentTime=d,this.#L(f,d);return}let r=e.closest("[data-cc-zoom-src]");if(r?.dataset.ccZoomSrc){let f=ae(r.dataset.ccZoomSrc);if(f){let d=r.dataset.ccZoomAlt??"",l=r.dataset.ccZoomCaption||d;this.#F(f,d,l)}return}}#F(t,e,s){if(!this.#r){let a=document.createElement("dialog");a.className="cc-lightbox",a.addEventListener("click",(c)=>{if(c.target===a)a.close()}),a.addEventListener("close",()=>{a.replaceChildren()}),this.#r=a,this.#t.append(a)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let o=document.createElement("figure");o.className="cc-lightbox-figure";let i=document.createElement("img");if(i.className="cc-lightbox-img",i.src=t,i.alt=e,o.append(i),s){let a=document.createElement("figcaption");a.className="cc-lightbox-caption",a.textContent=s,o.append(a)}this.#r.replaceChildren(n,o),this.#r.showModal()}#N(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#D(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),o=0;for(let i=0;i<n.length;i++)if(Number(n[i].dataset.ccAt??0)<=e+0.05)o=i;for(let i=0;i<n.length;i++){let a=i===o;n[i].classList.toggle("on",a),n[i].setAttribute("aria-pressed",String(a))}}#I(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#_(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#q(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#i.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let o=s.dataset.ccStepsLive==="1";if(o)t.add(n);let i=this.#k.has(n);if(!s.open||!o&&!i)continue;let a=this.#i.get(n);if(a){if(a.status==="loading"||a.refreshing||a.next!=null)continue;this.#f(n,a.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#i.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let o=this.#w;if(!o)return;let i=e!=null&&n?n.steps:[],a=(this.#p.get(t)??0)+1;if(this.#p.set(t,a),s&&n)this.#i.set(t,{...n,refreshing:!0});else this.#i.set(t,{status:"loading",steps:i}),this.#e();Promise.resolve().then(()=>o(t,e)).then((c)=>{if(this.#p.get(t)!==a)return;let r=Array.isArray(c)?{steps:c}:c;this.#i.set(t,{status:"loaded",steps:Mo(i,r.steps),next:r.next}),this.#e()}).catch((c)=>{if(this.#p.get(t)!==a)return;let r=c instanceof Error?c.message:String(c);this.#i.set(t,{status:"error",steps:i,error:r}),this.#e()})}#G(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#K(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;if(t.composedPath().some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=Number(s.dataset.ccStoryLen??0),i=this.#c.get(n)??0;if(i<o-1)t.preventDefault(),this.#c.set(n,i+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=this.#c.get(n)??0;if(o>0)t.preventDefault(),this.#c.set(n,o-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,o=Number(s.dataset.ccGroupLen??0);if(o>1){t.preventDefault();let a=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+o)%o;this.#x.set(n,a),this.#e()}}return}if(/^[1-9]$/.test(t.key)){let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function Ys(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,Ue)}Ys();export{Ys as defineCcPage,Ue as CcPage};
