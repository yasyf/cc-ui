var en=String.raw`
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
  --wb-shadow: 0 10px 30px rgba(0, 0, 0, .45), 0 2px 6px rgba(0, 0, 0, .3);`;var sn=String.raw`
.smap {${en}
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
`,ss={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},nn={...ss,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ns={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:12.5,weight:650,lh:15,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:12,weight:700,lh:15,sans:!0},tag:{size:11,weight:700,lh:13,sans:!0},lane:{size:11.5,weight:650,lh:14,sans:!0},disc:{size:12,weight:700,lh:15,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},an={...ns,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},Ze={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},on={sketch:{ty:ss,glimpse:nn,ly:Ze,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ns,glimpse:an,ly:{...Ze,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var rn={main:0,background:1,control:2},Ce=["Main path","Background","Control"],cn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},ln={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},Ye={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},dn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},Xe=new Set(["service","worker","app"]),he=new Set(["store","log"]),hn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},ye={ok:"✓",fail:"✗",warn:"!",info:""},pn={ok:"ok",fail:"fail",pending:"wait"},ht=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),yt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},pe=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),Rt=(t,e,s)=>Math.max(e,Math.min(s,t)),ot=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),ve=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),oe=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),un=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),$e=null,Se=new Map,at=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Se.has(s))$e=$e||document.createElement("canvas").getContext("2d"),$e.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Se.set(s,$e.measureText(t).width);return Se.get(s)},fn=(t,e,s)=>{if(at(t,s)<=e)return[t];let n=[],a="";for(let o of t.split(/(?<=[/_.:-])/))for(let i of at(o,s)>e?[...o]:[o])if(a&&at(a+i,s)>e)n.push(a),a=i;else a+=i;if(a)n.push(a);return n},lt=(t,e,s)=>{let n=[],a="";for(let o of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>fn(i,e,s))){let i=a?`${a} ${o}`:o;if(!a||at(i,s)<=e)a=i;else n.push(a),a=o}if(a)n.push(a);return n},mn=(t,e,s)=>{let n=lt(t,e,s),a=e;if(n.length>2){let c=lt(t,e*1.3,s);if(c.length<n.length)n=c,a=e*1.3}if(n.length<2)return n;let o=Math.min(a,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((c)=>at(c,s)))),i=a;while(i-o>2){let c=(o+i)/2;if(lt(t,c,s).length<=n.length)i=c;else o=c}return lt(t,i,s)},as=0,ze=new Set,ue=!1,gn=()=>ue||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,Je=!1,bn=()=>{if(Je)return;Je=!0;let t=()=>{for(let e of ze)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{ue=!0,t()}),addEventListener("afterprint",()=>{ue=!1,t()})},Be=null,wn=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},xn=()=>{if(!Be){let t=wn().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));Be=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Se.clear(),as+=1})}return Be},kn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=sn,(s?e:document.head).append(n)},yn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},vn=()=>{let t=(n,a)=>{let o=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",a.fill||"none"),i.setAttribute("stroke",a.stroke||"#000"),i.setAttribute("stroke-width",a.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),a.strokeLineDash)i.setAttribute("stroke-dasharray",a.strokeLineDash.join(" "));return o.append(i),o},e=(n,a)=>`M ${n.map(([o,i])=>`${o} ${i}`).join(" L ")}${a?" Z":""}`,s=(n,a,o,i)=>`M ${n-o/2} ${a} A ${o/2} ${i/2} 0 1 0 ${n+o/2} ${a} A ${o/2} ${i/2} 0 1 0 ${n-o/2} ${a} Z`;return{line:(n,a,o,i,c)=>t(`M ${n} ${a} L ${o} ${i}`,c),linearPath:(n,a)=>t(e(n,!1),a),polygon:(n,a)=>t(e(n,!0),a),path:(n,a)=>t(n,a),circle:(n,a,o,i)=>t(s(n,a,o,o),i),ellipse:(n,a,o,i,c)=>t(s(n,a,o,i),c),rectangle:(n,a,o,i,c)=>{let r=Math.max(0,Math.min(8,o/4,i/4));return t(`M ${n+r} ${a} H ${n+o-r} Q ${n+o} ${a} ${n+o} ${a+r} V ${a+i-r} Q ${n+o} ${a+i} ${n+o-r} ${a+i} H ${n+r} Q ${n} ${a+i} ${n} ${a+i-r} V ${a+r} Q ${n} ${a} ${n+r} ${a} Z`,c)}}};function ts(t,e,s,n){let a=Object.entries(t),o=n||[],i=(f,p,b,u,m,w)=>{let S=Math.min(f,b),L=Math.max(f,b),C=Math.min(p,u),B=Math.max(p,u);return L>m.x-w&&S<m.x+m.w+w&&B>m.y-w&&C<m.y+m.h+w},c=(f,p,b)=>{for(let u=0;u<f.length-1;u++){let[m,w]=f[u],[S,L]=f[u+1];for(let[C,B]of a){if(C===p&&u===0||C===b&&u===f.length-2)continue;if(i(m,w,S,L,B,7))return!0}}return!1},r=(f)=>f.slice(1).reduce((p,b,u)=>p+Math.abs(b[0]-f[u][0])+Math.abs(b[1]-f[u][1]),0),d=(f,p)=>{let b=0;for(let u=0;u<f.length-1;u++){let[m,w]=f[u],[S,L]=f[u+1];for(let C of p)for(let B=0;B<C.length-1;B++){let[W,y]=C[B],[x,$]=C[B+1],E=w===L;if(E===(y===$)){if(E&&Math.abs(w-y)<6&&Math.min(m,S)<Math.max(W,x)&&Math.min(W,x)<Math.max(m,S))b+=2;if(!E&&Math.abs(m-W)<6&&Math.min(w,L)<Math.max(y,$)&&Math.min(y,$)<Math.max(w,L))b+=2;continue}let[H,j,I]=E?[m,S,w]:[W,x,y],[K,U,O]=E?[W,y,$]:[m,w,L];if(K>Math.min(H,j)&&K<Math.max(H,j)&&I>Math.min(U,O)&&I<Math.max(U,O))b+=1}}return b},h=(f,p)=>{let b=t[f],u=t[p],m=[],w=b.x+b.w/2,S=b.y+b.h/2,L=u.x+u.w/2,C=u.y+u.h/2,B=Math.max(b.y,u.y),W=Math.min(b.y+b.h,u.y+u.h);if(W-B>=22){let O=(B+W)/2;if(b.x+b.w<=u.x)m.push({pts:[[b.x+b.w,O],[u.x,O]],straight:!0});else if(u.x+u.w<=b.x)m.push({pts:[[b.x,O],[u.x+u.w,O]],straight:!0})}let y=Math.max(b.x,u.x),x=Math.min(b.x+b.w,u.x+u.w);if(x-y>=22){let O=(y+x)/2;if(b.y+b.h<=u.y)m.push({pts:[[O,b.y+b.h],[O,u.y]],straight:!0});else if(u.y+u.h<=b.y)m.push({pts:[[O,b.y],[O,u.y+u.h]],straight:!0})}let $=Rt(C,b.y+14,b.y+b.h-14),E=Rt(S,u.y+14,u.y+u.h-14),T=Rt(L,b.x+14,b.x+b.w-14),H=Rt(w,u.x+14,u.x+u.w-14),j=(O,V)=>V>O.x+O.w?O.x+O.w:O.x,I=(O,V)=>V>O.y+O.h?O.y+O.h:O.y,K=(O,V)=>V>=O.x+O.w||V<=O.x,U=(O,V)=>V>=O.y+O.h||V<=O.y;if(U(u,$)&&K(b,H))m.push({pts:[[j(b,H),$],[H,$],[H,I(u,$)]]});if(K(u,T)&&U(b,E))m.push({pts:[[T,I(b,E)],[T,E],[j(u,T),E]]});for(let O of e){if(!K(b,O)||!K(u,O))continue;if(Math.abs($-E)<1)m.push({pts:[[j(b,O),$],[j(u,O),E]],straight:!0,via:!0});else m.push({pts:[[j(b,O),$],[O,$],[O,E],[j(u,O),E]],gut:["v",O]})}for(let O of s){if(!U(b,O)||!U(u,O))continue;if(Math.abs(T-H)<1)continue;m.push({pts:[[T,I(b,O)],[T,O],[H,O],[H,I(u,O)]],gut:["h",O]})}return m},l=(f,p,b)=>{let u=0;for(let m=0;m<f.length-1;m++){let[w,S]=f[m],[L,C]=f[m+1];for(let[B,W]of a){if(B===p&&m===0||B===b&&m===f.length-2)continue;if(i(w,S,L,C,W,7))u+=1}}return u},g=(f,p)=>{let b=t[f],u=t[p],m=b.y+b.h/2,w=u.y+u.h/2,S=b.x+b.w/2,L=u.x+u.w/2,C=($,E)=>E>=$.x+$.w||E<=$.x,B=($,E)=>E>=$.y+$.h||E<=$.y,W=($,E)=>E>$.x+$.w?$.x+$.w:$.x,y=($,E)=>E>$.y+$.h?$.y+$.h:$.y,x=[];for(let $ of s){for(let E of e){if(!C(b,E))continue;for(let T of e){if(!C(u,T))continue;x.push({pts:[[W(b,E),m],[E,m],[E,$],[T,$],[T,w],[W(u,T),w]]})}if(B(u,$))x.push({pts:[[W(b,E),m],[E,m],[E,$],[L,$],[L,y(u,$)]]})}if(B(b,$)){for(let E of e)if(C(u,E))x.push({pts:[[S,y(b,$)],[S,$],[E,$],[E,w],[W(u,E),w]]})}}return x.map(($)=>({...$,pts:$.pts.filter((E,T,H)=>T===0||E[0]!==H[T-1][0]||E[1]!==H[T-1][1])}))};return(f,p,b)=>{let u=null,m=(w)=>r(w.pts)+(w.pts.length-2)*48+d(w.pts,b)*36+o.reduce((S,L)=>S+w.pts.slice(1).filter((C,B)=>i(w.pts[B][0],w.pts[B][1],C[0],C[1],L,2)).length,0)*400;for(let w of[...h(f,p),...g(f,p)]){if(w.via)continue;if(c(w.pts,f,p))continue;let S=m(w);if(!u||S<u.score)u={...w,score:S}}if(u)return u;for(let w of[...h(f,p),...g(f,p)]){if(w.via)continue;let S=l(w.pts,f,p)*2000+m(w);if(!u||S<u.score)u={...w,score:S,loose:!0}}return u}}function es(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[a,o]=s.gut,[i,c]=[s.pts[n],s.pts[n+1]],r=a==="v"?Math.min(i[1],c[1]):Math.min(i[0],c[0]),d=a==="v"?Math.max(i[1],c[1]):Math.max(i[0],c[0]),h=`${a}${Math.round(o)}`;if(!e.has(h))e.set(h,[]);e.get(h).push({r:s,kind:a,lo:r,hi:d})});for(let s of e.values()){let n=[];for(let a of s){let o=0;for(let c of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((r)=>r.off===c&&r.lo<a.hi+14&&a.lo<r.hi+14)){o=c;break}n.push({off:o,lo:a.lo,hi:a.hi});let i=a.kind==="v"?0:1;a.r.pts[1][i]+=o,a.r.pts[2][i]+=o}}}function Ae(t,e=null){let s=t.map((f)=>({...f})),n=[],a=(f)=>e?Math.max(0,e.x0-f.x)+Math.max(0,f.x+f.w-e.x1):0,o=(f,[[p,b],[u,m]])=>{let w=Math.ceil(Math.hypot(u-p,m-b)/3);for(let S=0;S<=w;S++){let L=p+(u-p)*S/w,C=b+(m-b)*S/w;if(L>f.x&&L<f.x+f.w&&C>f.y&&C<f.y+f.h)return!0}return!1},i=(f)=>s.every((p)=>!(f.x<p.x+p.w&&p.x<f.x+f.w&&f.y<p.y+p.h&&p.y<f.y+f.h))&&!n.some((p)=>o(f,p)),c=(f,p)=>{for(let b=0;b<f.length-1;b++){let[u,m]=f[b],[w,S]=f[b+1];if(Math.max(u,w)>p.x&&Math.min(u,w)<p.x+p.w&&Math.max(m,S)>p.y&&Math.min(m,S)<p.y+p.h)return!0}return!1},r=(f,p,b)=>[[Rt(p,f.x,f.x+f.w),Rt(b,f.y,f.y+f.h)],[p,b]],d=(f,[p,b],[u,m])=>{let w=(u-p)**2+(m-b)**2,S=w?Rt(((f.x+f.w/2-p)*(u-p)+(f.y+f.h/2-b)*(m-b))/w,0.15,0.85):0.5;return r(f,p+(u-p)*S,b+(m-b)*S)},h=([[f,p],[b,u]])=>{let m=Math.ceil(Math.hypot(b-f,u-p)/4);for(let w=1;w<m;w++){let S=f+(b-f)*w/m,L=p+(u-p)*w/m;if(s.some((C)=>S>C.x&&S<C.x+C.w&&L>C.y&&L<C.y+C.h))return!0}return!1},l=(f,p,b,u,m,w,S)=>{let L=null;for(let C=30;C<=(w||520);C+=14){let B=null;for(let W=0;W<24;W++){let y=W/24*Math.PI*2,x={x:p+Math.cos(y)*C-f.w/2,y:b+Math.sin(y)*C-f.h/2,w:f.w,h:f.h};if(!i(x))continue;let $=u.filter((I)=>c(I,x)).length,E=S?S(x):null;if(m&&(m==="clear"&&$||!E))continue;let T=E?u.filter((I)=>c(I,{x:Math.min(E[0][0],E[1][0]),y:Math.min(E[0][1],E[1][1]),w:Math.max(1,Math.abs(E[1][0]-E[0][0])),h:Math.max(1,Math.abs(E[1][1]-E[0][1]))})).length:0,H=a(x),j=$*4000+H*8+T*40+C*0.12;if(!B||j<B.score)B={r:x,cost:$,ox:H,lc:T,score:j}}if(B){if(!L||B.score<L.score)L=B;if(!B.cost&&!B.ox&&!B.lc)return B.r}}return L?L.r:null},g=(f,p,b,u)=>{let m=[];for(let H=0;H<p.length-1;H++)m.push([p[H],p[H+1],Math.abs(p[H+1][0]-p[H][0])+Math.abs(p[H+1][1]-p[H][1])]);m.sort((H,j)=>j[2]-H[2]);let w=null;if(m.forEach(([H,j,I],K)=>{if(I<10)return;let U=Math.abs(H[1]-j[1])<Math.abs(H[0]-j[0]);for(let O of[0.5,0.38,0.62,0.26,0.74,0.14,0.86]){let V=H[0]+(j[0]-H[0])*O,it=H[1]+(j[1]-H[1])*O;for(let ut of[5,13,24,38]){let Bt=U?[[V-f.w/2,it-f.h-ut],[V-f.w/2,it+ut]]:[[V+ut,it-f.h/2],[V-f.w-ut,it-f.h/2]];for(let[Dt,rt]of Bt){let At={x:Dt,y:rt,w:f.w,h:f.h};if(!i(At))continue;let Ft=b.filter((Ot)=>c(Ot,At)).length,zt=a(At),bt=Math.abs(O-0.5)*30+ut*1.1+K*8+Ft*4000+zt*8;if(!w||bt<w.cost)w={r:At,cost:bt,n:Ft,ox:zt}}}}}),w&&!w.n&&!w.ox)return s.push(w.r),{r:w.r,leader:null};let[S,L]=m[0]||[p[0],p[p.length-1]],C=(S[0]+L[0])/2,B=(S[1]+L[1])/2,W=u?(H)=>d(H,S,L):(H)=>r(H,C,B),y=(H)=>m.flatMap(([j,I])=>[0.5,0.3,0.7,0.15,0.85].map((K)=>r(H,j[0]+(I[0]-j[0])*K,j[1]+(I[1]-j[1])*K))).find((j)=>!h(j))||null,x=(H)=>{let j=W(H);return h(j)?y(H):j},$=l(f,C,B,b,"clear",e?220:140,x);if(w&&!w.n&&(!$||a($)>=w.ox))return s.push(w.r),{r:w.r,leader:null};if(w&&!$)return s.push(w.r),{r:w.r,leader:null};let E=$||l(f,C,B,b,"tied",520,x)||l(f,C,B,b);if(!E)return null;let T=x(E);if(s.push(E),T)n.push(T);return{r:E,leader:T}};return g.around=(f,p,b,u)=>{let m=[];for(let B of[12,26,44])m.push([p.x+p.w+B,p.y+p.h-f.h+8],[p.x+p.w+B,p.y-4],[p.x+p.w-f.w+20,p.y+p.h+B],[p.x,p.y+p.h+B],[p.x+p.w-f.w,p.y-f.h-B],[p.x-f.w-B,p.y+p.h-f.h],[p.x-f.w-B,p.y]);let w=(B)=>u?Math.max(0,u.x-B.x)+Math.max(0,B.x+B.w-u.x-u.w)+Math.max(0,u.y-B.y)+Math.max(0,B.y+B.h-u.y-u.h):0,S=(B)=>b.filter((W)=>c(W,B)).length,L=null;if(m.forEach(([B,W],y)=>{let x={x:B,y:W,w:f.w,h:f.h};if(!i(x))return;let $=S(x),E=a(x),T=y+$*4000+w(x)*0.6+E*8;if(!L||T<L.cost)L={r:x,cost:T,n:$,ox:E}}),L&&(L.n||L.ox)){let B=p.x+p.w/2,W=p.y+p.h/2;for(let y of[!1,!0])for(let x=30;x<=260&&(L.n||L.ox&&!y);x+=14)for(let $=0;$<24;$++){let E=$/24*Math.PI*2,T={x:B+Math.cos(E)*x-f.w/2,y:W+Math.sin(E)*x-f.h/2,w:f.w,h:f.h};if(i(T)&&!S(T)&&(!e||!a(T)||y&&L.n)&&(y||!w(T))){L={r:T,n:0,ox:a(T)};break}}}let C=L?L.r:l(f,p.x+p.w/2,p.y+p.h/2,b);if(C)s.push(C);return C},g.add=(f)=>s.push(f),g.free=i,g}var Me=(t,e)=>{let s=t.slice(1).map((n,a)=>{let o=t[a],i=Math.abs(n[1]-o[1])<Math.abs(n[0]-o[0]);return{h:i,off:e*(i?Math.sign(n[0]-o[0]):Math.sign(n[1]-o[1]))}});return t.map(([n,a],o)=>{let i=n,c=a;for(let r of o===0?[s[0]]:o===t.length-1?[s[s.length-1]]:[s[o-1],s[o]])if(r.h)c=a+r.off;else i=n-r.off;return[i,c]})};function je(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],a=t.links||[],o=t.stories||[],i=t.path&&t.path.steps||[],c={},r={},d=(u,m)=>{if(Object.hasOwn(c,u))s.push(`id "${u}" is used twice; ids are unique across groups, blocks, parts and stories`);else c[u]=m};for(let u of n)d(u.id,"group");for(let u of t.blocks){d(u.id,"block"),r[u.id]=u.id;for(let m of u.parts||[])d(m.id,"part"),r[m.id]=u.id}for(let u of o)d(u.id,"story");let h=pe(n);for(let u of n)if((u.kind||"zone")==="process"){if(!u.in)s.push(`group "${u.id}": a process group needs "in" naming the machine group it runs on`);else if(!h[u.in]||h[u.in].kind!=="machine")s.push(`group "${u.id}": "in" names "${u.in}", which is not a machine group`)}else if(u.in)s.push(`group "${u.id}": only a process group takes "in"`);let l=(u,m,w)=>{if(c[w]!=="block"&&c[w]!=="part")s.push(`${u}: "${m}" names "${w}", which is not a block or part`)};for(let u of t.blocks){if(u.group&&c[u.group]!=="group")s.push(`block "${u.id}": "group" names "${u.group}", which is not a group`);let m=he.has(u.kind);if(m&&!u.medium)s.push(`block "${u.id}": a ${u.kind} block needs a "medium"`);if(!m){for(let w of["medium","tag","contents"])if(u[w]!=null)s.push(`block "${u.id}": only store and log blocks take "${w}"`)}for(let w of u.parts||[]){if(w.shape==="store"&&!w.medium)s.push(`part "${w.id}": a store part needs a "medium"`);if(w.shape!=="store"){for(let S of["medium","tag"])if(w[S]!=null)s.push(`part "${w.id}": only a store part takes "${S}"`)}}}a.forEach((u,m)=>{if(l(`link ${m+1}`,"from",u.from),l(`link ${m+1}`,"to",u.to),u.from===u.to)s.push(`link ${m+1}: joins "${u.from}" to itself`);else if(r[u.from]&&r[u.from]===r[u.to]&&(u.from===r[u.from]||u.to===r[u.to]))s.push(`link ${m+1}: joins block "${r[u.from]}" to one of its own parts`)}),i.forEach((u,m)=>{if(l(`path step ${m+1}`,"from",u.from),l(`path step ${m+1}`,"to",u.to),u.waitsFor!=null&&!(Number.isInteger(u.waitsFor)&&u.waitsFor>=1&&u.waitsFor<=m))s.push(`path step ${m+1}: "waitsFor" is ${u.waitsFor}, which is not an earlier step`);else if(u.waitsFor!=null&&r[u.from]&&r[u.from]===r[u.to])s.push(`path step ${m+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${r[u.from]}"`);if(u.mark!=null)s.push(`path step ${m+1}: "mark" belongs only on story steps`)});let g=new Set;for(let u of o){if(g.has(u.label))s.push(`story label "${u.label}" is used twice`);g.add(u.label),(u.steps||[]).forEach((m,w)=>{if(l(`story "${u.id}" step ${w+1}`,"from",m.from),l(`story "${u.id}" step ${w+1}`,"to",m.to),m.waitsFor!=null)s.push(`story "${u.id}" step ${w+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((u,m)=>{if(u.link==null){l(`note ${m+1}`,"on",u.on);return}if(u.on!=null)s.push(`note ${m+1}: give "on" or "link", not both`);if(l(`note ${m+1}`,"link.from",u.link.from),l(`note ${m+1}`,"link.to",u.link.to),!a.some((w)=>w.from===u.link.from&&w.to===u.link.to||w.from===u.link.to&&w.to===u.link.from))s.push(`note ${m+1}: no link joins "${u.link.from}" and "${u.link.to}"`)});let f=t.start||{};if(f.story!=null&&c[f.story]!=="story")s.push(`start: "story" names "${f.story}", which is not a story`);if(f.block!=null){let u=t.blocks.find((m)=>m.id===f.block);if(!u)s.push(`start: "block" names "${f.block}", which is not a block`);else if(!(u.parts||[]).length&&!(u.contents||[]).length)s.push(`start: block "${u.id}" has no parts to open`)}if(e.derived)return s;let p=new Set([...a,...i,...o.flatMap((u)=>u.steps||[])].flatMap((u)=>[u.from,u.to]));for(let u of t.blocks)for(let m of u.parts||[])if(!p.has(m.id))s.push(`part "${m.id}" in block "${u.id}" is in no link or step`);let b=new Set(a.filter((u)=>r[u.from]&&r[u.to]&&r[u.from]!==r[u.to]).map((u)=>`${[r[u.from],r[u.to]].sort().join("|")}|${u.style||"sync"}`));if(b.size>12)s.push(`the links roll up to ${b.size} arrows between blocks; keep it to 12`);return s}function $n(t){let e={};for(let m of t.blocks){e[m.id]=m.id;for(let w of m.parts||[])e[w.id]=m.id}let s={},n=[],a=t.blocks.map((m,w)=>{let S=he.has(m.kind),L=m.parts||[],C=[];if(S||!L.length)s[m.id]={id:m.id,label:m.name,type:S?"store":m.kind==="actor"?"actor":"component",status:m.status||"live",what:m.about||"",medium:m.medium,tag:m.tag,holds:m.contents||[],badges:[]},C.push(m.id);for(let B of L)s[B.id]={id:B.id,label:B.name,type:B.shape==="store"?"store":"component",status:B.status||"live",what:B.about||"",medium:B.medium,tag:B.tag,holds:[],badges:B.badges||[]},n.push({part:B.id,shape:B.shape,role:B.role}),C.push(B.id);return{id:m.id,kind:m.kind,name:m.name,role:m.role,what:m.about||"",frame:m.group||null,members:C,medium:m.medium,tag:m.tag,status:m.status||"live",critical:!!m.critical,badges:m.badges||[],lane:m.lane||null,open:L.length>0||(m.contents||[]).length>0,index:w}}),o=pe(t.blocks),i=(m)=>{if(s[m])return m;let w=o[m].parts;return(w.find((S)=>S.shape!=="store")||w[0]).id},c={},r=[];(t.links||[]).forEach((m,w)=>{let S=m.style||"sync",L={id:`l${w}`,src:m.from,dst:m.to,from:i(m.from),to:i(m.to),label:m.label||"",kind:S,mode:S==="sync"||S==="control"?"sync":"async",critical:!1,hidden:!!m.hidden};c[L.id]=L;let C=e[m.from],B=e[m.to];if(C===B)return;let W=`${[C,B].sort().join("|")}|${S}`,y=r.find((x)=>x.key===W);if(!y)y={key:W,from:C,to:B,kind:S,label:"",flows:[],hidden:!0},r.push(y);if(!y.label)y.label=L.label;y.flows.push(L.id),y.hidden=y.hidden&&L.hidden});let d=Object.values(c),h=(m)=>{let w=e[m.from],S=e[m.to],L=d.filter((C)=>C.src===m.from&&C.dst===m.to||C.src===m.to&&C.dst===m.from);if(!L.length&&w!==S){if(L=d.filter((C)=>e[C.src]===w&&e[C.dst]===S),!L.length)L=d.filter((C)=>e[C.src]===S&&e[C.dst]===w)}return{from:w,to:S,at:[m.from,m.to],say:m.say,flows:L.map((C)=>C.id)}},l=t.path||{title:"",steps:[]},g={title:l.title,steps:l.steps.map((m)=>({...h(m),waitsFor:m.waitsFor||null}))};for(let m of g.steps)for(let w of m.flows)c[w].critical=!0;let f=(t.stories||[]).map((m)=>({id:m.id,label:m.label,title:m.title||m.label,tone:m.tone||null,steps:m.steps.map((w)=>({...h(w),stop:w.mark==="stop",risk:w.mark==="risk"}))})),p=(m)=>{let w=new Map;return m.forEach((S,L)=>{for(let C of S.flows)if(!w.has(C))w.set(C,L+1)}),w},b={"":p(g.steps)};for(let m of f)b[m.id]=p(m.steps);let u=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((m)=>({id:m.id,scope:m.kind||"zone",label:m.label,parent:m.in||null})),blocks:a,parts:n,items:s,owner:e,flows:c,links:r.map(({key:m,...w})=>w),spine:g,paths:f,walks:b,callouts:(t.notes||[]).map((m)=>m.link?{block:null,link:[m.link.from,m.link.to],text:m.text,source:null}:{block:e[m.on],text:m.text,source:m.on}),lanes:[u.main||Ce[0],u.background||Ce[1],u.control||Ce[2]],start:t.start||null}}var Mn=0;class Oe{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=on[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++Mn,this.st={layout:null,stack:!1,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?vn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((a)=>{this.markReady=a}),this.interactions(),ze.add(this),bn(),this.ro=new ResizeObserver(()=>{let a=this.canvas.getBoundingClientRect(),o=`${Math.round(a.width)}x${s.dialog?Math.round(a.height):0}`;if(o===this.sized)return;this.sized=o,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),xn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=pe(t.blocks),this.F=pe(t.frames),this.P=pe(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return pn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(he.has(t.kind))return Ye[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return he.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=dn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(at(t.name,this.ty.name)+e.g,this.o.compact?0:at(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>at(s,this.ty.name)))+e.g+e.l+e.r+4}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,a=lt(t.name,n-s.g,this.ty.name),o=this.o.compact?[]:lt(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.unbuilt(t)||!this.o.compact&&(this.tagOf(t)||t.kind==="log")?26:0,c=this.o.compact?[]:this.stripOf(t),r=this.o.compact?[]:this.heapOf(t).map((h)=>{let l=this.shapeOf(h);return{m:h,lines:lt(l&&l.role?l.role:this.labelOf(h),e-76,this.T.heap)}}),d=r.reduce((h,l)=>h+Math.max(46,l.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:a,role:o,foot:i,strip:c,heaps:r,h:s.t+a.length*this.ty.name.lh+4+o.length*this.T.role.lh+(c.length?44:0)+(d?d+6:0)+i+s.b}}heapOf(t){return Xe.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!Xe.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,a)=>a===e.path.findIndex((o)=>e.depth[o]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((a,o)=>{if(a.from===a.to){s.push(o);return}let i=this.linkFor(a.from,a.to,!0);if(i>=0){(e[i]=e[i]||[]).push(o);return}let c=this.linkFor(a.to,a.from,!0);if(c>=0){n.push({i:o,link:c});return}s.push(o)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,a=(i,c)=>{let r=n.map((d,h)=>d.from===i&&d.to===c?h:-1).filter((d)=>d>=0);return r.find((d)=>n[d].kind==="sync")??r[0]??-1},o=a(t,e);return o>=0||s?o:a(e,t)}rowsOf(t,e,s){let n=t.map((a)=>{let o=a.text?mn(a.text,s||this.L.labelW,e):[],i=(o.length?Math.max(...o.map((c)=>at(c,e))):0)+(a.n!=null?28:0);return{...a,lines:o,w:i,h:Math.max(a.n!=null?22:0,o.length*e.lh)}});return{rows:n,w:Math.max(...n.map((a)=>a.w))+8,h:n.reduce((a,o)=>a+o.h,0)+(n.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((v,R)=>{for(let z of[v.from,v.to])if(!Object.hasOwn(n,z))n[z]=R});let a={};t.links.forEach((v,R)=>{for(let z of[v.from,v.to])if(!Object.hasOwn(a,z))a[z]=R});let o=new Set(Object.keys(n)),i=t.spine.steps.length>0,c=(v)=>t.links.filter((R)=>R.from===v||R.to===v).map((R)=>R.from===v?R.to:R.from),r={};for(let v of t.blocks){let R=t.links.filter((z)=>z.from===v.id||z.to===v.id);if(v.lane)r[v.id]=rn[v.lane];else if(o.has(v.id)||R.some((z)=>z.kind==="sync"&&o.has(z.from===v.id?z.to:z.from)))r[v.id]=0;else if(R.length&&R.every((z)=>z.kind==="control")||v.medium==="keys")r[v.id]=2;else r[v.id]=i?1:0}let d=(v)=>{let R=v.frame&&this.F[v.frame];return!R?null:R.scope==="process"?R.parent:R.id},h=[],l=null;for(let v of t.blocks){let R=d(v);if(!R){if(!l)l={id:null,list:[]},h.push(l);l.list.push(v);continue}l=null;let z=h.find((A)=>A.id===R);if(!z)z={id:R,list:[]},h.push(z);z.list.push(v)}let g=(v)=>Math.min(99,...v.map((R)=>n[R.id]??99)),f={},p=0;for(let v of h){let R=v.id&&this.F[v.id],z=R&&R.scope==="machine"?[...t.frames.filter((A)=>A.scope==="process"&&A.parent===R.id).map((A,_)=>({list:v.list.filter((et)=>et.frame===A.id),i:_})).filter((A)=>A.list.length).sort((A,_)=>g(A.list)-g(_.list)||A.i-_.i).map((A)=>A.list),v.list.filter((A)=>A.frame===R.id)].filter((A)=>A.length):[v.list];for(let A of z){let _={},et=new Set;for(let Q of[0,1,2]){let Et=0;for(let ft of A.filter((ct)=>r[ct.id]===Q)){let ct=c(ft.id).filter((St)=>Object.hasOwn(_,St)).map((St)=>_[St]),mt=Q===0||!ct.length?Et:Math.min(...ct),Gt=mt;for(let St=0;St<99;St++){let N=[mt+St,mt-St].find((tt)=>tt>=0&&!et.has(`${Q},${tt}`));if(N!=null){Gt=N;break}}et.add(`${Q},${Gt}`),_[ft.id]=Gt,Et=Gt+1}}let Mt=Math.max(...Object.values(_))+1;for(let Q of A)f[Q.id]=p+_[Q.id];p+=Mt}}let b={};for(let v of t.blocks)b[v.id]=e?[r[v.id]&&!this.st.stack?1:0,f[v.id]]:[f[v.id],r[v.id]];let u=(v)=>{let R=[...new Set(t.blocks.map((z)=>b[z.id][v]))].sort((z,A)=>z-A);return Object.fromEntries(R.map((z,A)=>[z,A]))},m=u(0),w=u(1),S={},L={};for(let v of t.blocks)S[v.id]=m[b[v.id][0]],L[v.id]=w[b[v.id][1]];let C=Object.keys(m).length,B=Object.keys(w).length,W=Object.fromEntries(Object.entries(w).map(([v,R])=>[R,Number(v)])),y=Object.fromEntries(Object.entries(m).map(([v,R])=>[R,Number(v)])),x=(v)=>[r[v],n[v]??99,a[v]??99,this.K[v].index],$=(v,R)=>{let z=x(v),A=x(R);for(let _=0;_<z.length;_++)if(z[_]!==A[_])return z[_]-A[_];return 0},E={};for(let v of t.blocks)(E[`${S[v.id]},${L[v.id]}`]=E[`${S[v.id]},${L[v.id]}`]||[]).push(v.id);for(let v of Object.keys(E))E[v].sort($);let T=Array(C).fill(e?this.L.phone:this.L.minW);for(let v of t.blocks)T[S[v.id]]=Math.max(T[S[v.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(v))),Math.ceil(this.wordW(v)));let H={},j={};for(let v of t.blocks)H[v.id]=this.blockText(v,T[S[v.id]]),j[v.id]=H[v.id].h;this.SM=this.spineMap();let I=(v,R)=>{let z=null;return t.links.forEach((A,_)=>{if(A.from===v&&A.to===R||A.from===R&&A.to===v){let et=this.linkLabel(_);if(et)z=!z||et.w>z.w?et:z}}),z},K=(v,R)=>{let z=null;for(let A of this.SM.rails){let _=t.links[A.link];if(_.from===v&&_.to===R||_.from===R&&_.to===v){let et=this.rowsOf([{n:A.i,text:t.spine.steps[A.i].say,tone:"marker"}],this.T.step);z=!z||et.w>z.w?et:z}}return z},[U,O]=e?this.L.phoneGutter:this.L.gutter,V=Array(Math.max(0,C-1)).fill(U),it=Array(Math.max(0,B-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),ut={},Bt=(v)=>{let R=v.frame&&this.F[v.frame];return!R?[]:R.parent?[R.id,R.parent]:[R.id]},Dt=(v,R)=>{let z=Bt(v),A=Bt(R);return(z.filter((_)=>!A.includes(_)).length+A.filter((_)=>!z.includes(_)).length)*this.L.frame},rt=(v,R)=>t.links.some((z,A)=>(z.from===v&&z.to===R||z.from===R&&z.to===v)&&[...this.SM.on[A]||[],...this.SM.rails.filter((_)=>_.link===A).map((_)=>_.i)].some((_)=>t.spine.steps[_].waitsFor));if(!s)for(let v of t.blocks)for(let R of t.blocks){if(v.id>=R.id)continue;let z=I(v.id,R.id),A=K(v.id,R.id);if(!z&&!A)continue;let _=Math.max(z?z.w:0,A?A.w:0),et=Math.max(z?z.h:0,A?A.h:0),Mt=Dt(v,R)+(rt(v.id,R.id)?36:0);if(L[v.id]===L[R.id]&&Math.abs(S[v.id]-S[R.id])===1){let Q=Math.min(S[v.id],S[R.id]);V[Q]=Rt(Math.max(V[Q],_+18+Mt),U,O+Mt)}if(S[v.id]===S[R.id]&&Math.abs(L[v.id]-L[R.id])===1){let Q=Math.min(L[v.id],L[R.id]);it[Q]=Rt(Math.max(it[Q],et+20+Mt),it[Q],130+Mt)}if(S[v.id]===S[R.id]&&L[v.id]===L[R.id]){let Q=E[`${S[v.id]},${L[v.id]}`],Et=Q.indexOf(v.id),ft=Q.indexOf(R.id);if(Math.abs(Et-ft)===1)ut[Q[Math.max(Et,ft)]]=Math.max(ut[Q[Math.max(Et,ft)]]||0,et+16)}}if(!s)for(let v of this.SM.free){let R=t.spine.steps[v];if(!R.waitsFor)continue;if(L[R.from]===L[R.to]&&Math.abs(S[R.from]-S[R.to])===1){let z=Math.min(S[R.from],S[R.to]);V[z]=Math.max(V[z],(this.waitSize(R.waitsFor,80).w+14)/0.7)}if(S[R.from]===S[R.to]&&Math.abs(L[R.from]-L[R.to])===1){let z=Math.min(L[R.from],L[R.to]);it[z]=Math.max(it[z],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let At=(v,R)=>R===0?0:Math.max(this.L.stack,ut[v]||0),Ft=(v)=>v.reduce((R,z,A)=>R+j[z]+At(z,A),0),zt={};for(let v of Object.values(E)){let R=0;v.forEach((z,A)=>{R+=At(z,A),zt[z]=R,R+=j[z]})}for(let v of Object.values(E)){let R=v[0];if(this.K[R].kind!=="service")continue;let z=c(R).filter((A)=>L[A]===L[R]&&S[A]!==S[R]&&this.K[E[`${S[A]},${L[A]}`][0]].kind!=="service").map((A)=>zt[A]+Math.min(j[A],80));j[R]=Math.max(j[R],...z)}let bt=Array(B).fill(0);for(let[v,R]of Object.entries(E)){let z=Number(v.split(",")[1]);bt[z]=Math.max(bt[z],Ft(R))}let Ot=i&&!s&&new Set(Object.values(e?y:W)).size>1,Vt=this.L.margin+(!e&&Ot?this.L.lane:0),Nt=[],ee=Vt;for(let v=0;v<C;v++)Nt[v]=ee,ee+=T[v]+(v<C-1?V[v]:0);let Kt=ee,qt=Kt-Vt,It=s?[]:lt(t.thesis,Math.max(qt,300),this.ty.thesis),_t=this.L.margin,jt=_t+It.length*this.ty.thesis.lh,Ht=jt+(s?14:e&&Ot?64:62),Yt=[],se=Ht;for(let v=0;v<B;v++)Yt[v]=se,se+=bt[v]+(v<B-1?it[v]:0);let de=se,$t={};for(let[v,R]of Object.entries(E)){let[z,A]=v.split(",").map(Number),_=Yt[A];R.forEach((et,Mt)=>{_+=At(et,Mt),$t[et]={x:Nt[z],y:_,w:T[z],h:j[et]},_+=j[et]})}let xe=(v,R)=>{let z=v.map((Q)=>$t[Q]),A=Math.min(...z.map((Q)=>Q.x)),_=Math.min(...z.map((Q)=>Q.y)),et=Math.max(...z.map((Q)=>Q.x+Q.w)),Mt=Math.max(...v.map((Q)=>$t[Q].y+$t[Q].h+(this.sil(this.K[Q])==="chip"?8:0)));return{x:A-R,y:_-R,w:et-A+R*2,h:Mt-_+R*2}},ke=(v)=>{let R=Math.min(...v.map((A)=>A.x)),z=Math.min(...v.map((A)=>A.y));return{x:R,y:z,w:Math.max(...v.map((A)=>A.x+A.w))-R,h:Math.max(...v.map((A)=>A.y+A.h))-z}},Pt=[],Xt={};for(let v of t.frames){if(v.scope==="machine")continue;let R=t.blocks.filter((A)=>A.frame===v.id).map((A)=>A.id);if(!R.length)continue;let z=xe(R,this.L.frame);if(v.scope==="process")Xt[v.id]=z;Pt.push({f:v,rect:z})}for(let v of t.frames.filter((R)=>R.scope==="machine")){let R=t.blocks.filter((A)=>A.frame===v.id).map((A)=>A.id),z=[...R.length?[xe(R,this.L.frame)]:[],...t.frames.filter((A)=>A.parent===v.id&&Xt[A.id]).map((A)=>ot(Xt[A.id],this.L.inset))];if(z.length)Pt.push({f:v,rect:ke(z)})}Pt.sort((v,R)=>(v.f.scope==="machine"?0:1)-(R.f.scope==="machine"?0:1));let ne=It.length?Math.max(...It.map((v)=>at(v,this.ty.thesis)))+6:0,ae=[...t.blocks.map((v)=>ot($t[v.id],v.critical&&!s?14:2)),...t.blocks.map((v)=>this.marksZone(v.id,$t[v.id])).filter(Boolean),...ne?[{x:Vt,y:_t,w:ne,h:jt-_t+8}]:[]],M=[...ae];for(let v of Pt){let R=at(v.f.label,this.ty.frame)+10,z=this.ty.frame.lh+2,A=v.rect,_={x:A.x+14,y:A.y-z/2,w:R,h:z},et={x:A.x+14,y:A.y+A.h-z/2,w:R,h:z},Mt=v.f.scope==="process"?[et,{...et,x:A.x+A.w-14-R},_]:[_,{..._,x:A.x+A.w-14-R}],Q=(ct)=>M.filter((mt)=>ve(ot(ct,2),mt)),Et=(ct)=>!Q(ct).length,ft=Mt.find(Et);if(!ft&&v.f.scope!=="process"){let ct={..._,y:Math.min(...Q(_).map((Gt)=>Gt.y))-z-3},mt=ct.y+z/2;if(A.y-mt<=40&&Et(ct))ft=ct,v.rect={...A,y:mt,h:A.h+A.y-mt}}if(!ft&&s){v.label=null;continue}if(!ft)ft=[...Mt,et,{...et,x:A.x+A.w-14-R}].map((ct)=>[ct,M.reduce((mt,Gt)=>mt+ve(ct,Gt),0)]).sort((ct,mt)=>ct[1]-mt[1])[0][0];v.label=ft,M.push(ot(ft,3))}let P=[];if(Ot&&e)for(let v=0;v<C;v++){let R=t.blocks.filter((A)=>S[A.id]===v).map((A)=>r[A.id]),z=y[v]===0?t.lanes[0]:R.every((A)=>A===2)?t.lanes[2]:t.lanes[1];P.push({text:z,x:Nt[v],y:Ht-40,w:T[v],vertical:!1})}else if(Ot)for(let v=0;v<B;v++)P.push({text:t.lanes[W[v]],x:this.L.margin-6,y:Yt[v],h:bt[v],vertical:!0});let D=[...Object.values($t),...Pt.flatMap((v)=>v.label?[v.rect,v.label]:[v.rect]),...It.length?[{x:Vt,y:_t,w:Math.max(qt,...It.map((v)=>at(v,this.ty.thesis)+6)),h:jt-_t}]:[]],G=ke(D),F=this.st.stack&&C===1?22:40,Y=[Nt[0]-F,...Nt.slice(0,-1).map((v,R)=>v+T[R]+V[R]/2),Kt+F],X=[Ht-26,...Yt.slice(0,-1).map((v,R)=>v+bt[R]+it[R]/2),de+40];return{box:$t,text:H,frames:Pt,lanes:P,thesis:{x:Vt,y:_t,lines:It,w:qt},vg:Y,hg:X,ext:G,colX:Nt,colW:T,rowY:Yt,rowH:bt,gx:S,gy:L,col:f,fixed:ae}}route(){let t=this.G,e=this.B,s=ts(t.box,t.vg,t.hg,t.frames.map((d)=>d.label).filter(Boolean)),n=e.links.map((d,h)=>h).sort((d,h)=>(this.SM.on[h]?1:0)-(this.SM.on[d]?1:0)||(this.rec.has(d)?1:0)-(this.rec.has(h)?1:0)||(e.links[d].kind==="sync"?0:1)-(e.links[h].kind==="sync"?0:1)||d-h),a=[],o=[],i={};for(let d of n){let h=e.links[d],l=s(h.from,h.to,a),g=[h.from,h.to].sort().join("|"),f=i[g]=(i[g]||0)+1;if(f>1&&l.straight){let p=(f%2===0?1:-1)*Math.ceil((f-1)/2)*10,b=l.pts[0][1]===l.pts[1][1]?1:0;for(let u of l.pts)u[b]+=p}o[d]=l,a.push(l.pts)}es(o),this.spread(o);let c=[...o.filter(Boolean).map((d)=>d.pts),...this.SM.rails.map((d)=>Me([...o[d.link].pts].reverse(),-13))],r=(d)=>c.some((h)=>this.crossesRect(h,ot(d,3)));for(let d of t.frames){let h=d.label;if(!h||!r(h))continue;let l=[...t.fixed,...t.frames.filter((b)=>b!==d&&b.label).map((b)=>ot(b.label,3))],g=(b)=>!r(b)&&l.every((u)=>!ve(b,u)),p=[...new Set([h.y,d.rect.y-h.h/2,d.rect.y+d.rect.h-h.h/2])].flatMap((b)=>Array.from({length:Math.max(0,Math.floor((d.rect.w-h.w-28)/12)+1)},(u,m)=>({...h,x:d.rect.x+14+m*12,y:b}))).find(g);if(p)Object.assign(h,p)}this.go=s,this.taken=a,this.routes=o}spread(t){let e=new Map,s=this.B;t.forEach((a,o)=>{if(!a||a.loose)return;let i=s.links[o];[[0,i.from],[a.pts.length-1,i.to]].forEach(([c,r])=>{let d=a.pts[c],h=this.G.box[r],l=Math.abs(d[0]-h.x)<1?"l":Math.abs(d[0]-h.x-h.w)<1?"r":Math.abs(d[1]-h.y)<1?"t":"b",g=`${r}:${l}`;if(!e.has(g))e.set(g,[]);e.get(g).push({r:a,pi:c,ax:l==="l"||l==="r"?1:0,bx:h})})});let n=(a,o)=>{if(a.r.straight)for(let i of a.r.pts)i[a.ax]+=o;else{a.r.pts[a.pi][a.ax]+=o;let i=a.pi===0?1:a.pi-1;a.r.pts[i][a.ax]+=o}};for(let a of e.values()){if(a.length<2)continue;a.sort((o,i)=>o.r.pts[o.pi][o.ax]-i.r.pts[i.pi][i.ax]);for(let o=1;o<a.length;o++){let i=a[o-1].r.pts[a[o-1].pi][a[o-1].ax],c=a[o],r=c.r.pts[c.pi][c.ax];if(r-i>=16)continue;let d=c.ax===1?c.bx.y+c.bx.h-8:c.bx.x+c.bx.w-8;n(c,Math.min(i+16,d)-r)}}for(let[a,o]of e){if(!a.endsWith(":t"))continue;let i=o[0].bx,c=this.marksZone(a.slice(0,-2),i);if(!c)continue;let r=c.x-10;for(let d of[...o].sort((h,l)=>l.r.pts[l.pi][0]-h.r.pts[h.pi][0])){let h=d.r.pts[d.pi][0];if(h<=r){r=h-16;continue}if(r<i.x+8)break;n(d,r-h),r-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>ot(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,a]=t[s],[o,i]=t[s+1];if(Math.max(n,o)>e.x&&Math.min(n,o)<e.x+e.w&&Math.max(a,i)>e.y&&Math.min(a,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[a,o]of Object.entries(e||{}))if(o!=null)n.setAttribute(a,o);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,a,o,i){let c=this.el("text",{x:e,y:s,"font-size":a.size,"font-weight":a.weight,class:`${a.sans?"t-sans ":""}${o||""}`,"text-anchor":i||"start"},t);return n.forEach((r,d)=>{let h=this.el("tspan",{x:e,dy:d===0?0:a.lh},c);h.textContent=r}),c}render(){this.G=this.arrange(),this.route();let t=this.G;this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let a=this.el("g",{class:"overview"},this.svg);this.layers={ov:a,frames:this.el("g",{},a),lanes:this.el("g",{class:"lanes"},a),links:this.el("g",{},a),captions:this.el("g",{},a),spineRing:this.el("g",{class:"spine"},a),pathRing:this.el("g",{},a),blocks:this.el("g",{},a),spine:this.el("g",{class:"spine"},a),labels:this.el("g",{},a),notes:this.el("g",{},a),path:this.el("g",{class:"pathlayer"},a),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let o of this.B.blocks)this.drawBlock(o);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,a)=>{if(n&&!this.rec.has(a))for(let[o,i]of n.pts)t.push({x:o-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=yt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((a)=>at(a,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=ln[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=yt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let a=t.label;if(a)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),a.x+5,a.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),a=at(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],o=this.text(this.layers.lanes,t.x,s,a,this.T.lane,"t-caps t-ink3","middle");o.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),o.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(l,g,f)=>this.R(l,g,f),s=(l)=>this.O(l);return{gear:(l,g,f,p)=>{e("k-ink2",t.circle(g,f,p*2,s({strokeWidth:1.6})),l),e("k-ink2",t.circle(g,f,p*0.8,s({strokeWidth:1.3})),l);for(let b=0;b<8;b++){let u=b*Math.PI/4;e("k-ink2",t.line(g+Math.cos(u)*p,f+Math.sin(u)*p,g+Math.cos(u)*(p+4),f+Math.sin(u)*(p+4),s({strokeWidth:2,roughness:0.6})),l)}},person:(l,g,f,p,b)=>{let u=b||"k-ink2";e(u,t.circle(g,f,16*p,s({strokeWidth:1.6})),l),e(u,t.line(g,f+8*p,g,f+30*p,s({strokeWidth:1.6})),l),e(u,t.line(g-11*p,f+16*p,g+11*p,f+16*p,s({strokeWidth:1.6})),l),e(u,t.line(g,f+30*p,g-9*p,f+44*p,s({strokeWidth:1.6})),l),e(u,t.line(g,f+30*p,g+9*p,f+44*p,s({strokeWidth:1.6})),l)},key:(l,g,f,p,b)=>{let u=b||"k-ink2";e(u,t.circle(g,f,34*p,s({strokeWidth:1.8})),l),e(u,t.circle(g,f,10*p,s({strokeWidth:1.4})),l),e(u,t.line(g+17*p,f,g+78*p,f,s({strokeWidth:2})),l),e(u,t.line(g+60*p,f,g+60*p,f+13*p,s({strokeWidth:2})),l),e(u,t.line(g+72*p,f,g+72*p,f+10*p,s({strokeWidth:2})),l)},cycle:(l,g,f,p,b,u)=>{let m=b||"k-ink2",w=u||1.8,S=-0.3,L=Math.PI*1.65,C=(E)=>[g+Math.cos(E)*p,f+Math.sin(E)*p],[B,W]=C(-0.3),[y,x]=C(L);e(m,t.path(`M ${B} ${W} A ${p} ${p} 0 1 1 ${y} ${x}`,s({strokeWidth:w})),l);let $=Math.atan2(Math.cos(L),-Math.sin(L));e(m,t.line(y,x,y-Math.cos($-0.5)*7,x-Math.sin($-0.5)*7,s({strokeWidth:w})),l),e(m,t.line(y,x,y-Math.cos($+0.5)*7,x-Math.sin($+0.5)*7,s({strokeWidth:w})),l)},plug:(l,g,f)=>{e("k-ink2",t.rectangle(g-8,f-4,16,12,s({strokeWidth:1.6})),l),e("k-ink2",t.line(g-4,f-4,g-4,f-11,s({strokeWidth:1.8})),l),e("k-ink2",t.line(g+4,f-4,g+4,f-11,s({strokeWidth:1.8})),l),e("k-ink2",t.line(g,f+8,g,f+14,s({strokeWidth:1.6})),l)},shield:(l,g,f)=>e("k-ink2",t.path(`M ${g} ${f-9} L ${g+8} ${f-6} L ${g+7} ${f+3} Q ${g+4} ${f+8} ${g} ${f+10} Q ${g-4} ${f+8} ${g-7} ${f+3} L ${g-8} ${f-6} Z`,s({strokeWidth:1.5})),l),prompt:(l,g,f)=>{e("k-ink2",t.linearPath([[g-7,f-5],[g-1,f],[g-7,f+5]],s({strokeWidth:1.6})),l),e("k-ink2",t.line(g+1,f+6,g+8,f+6,s({strokeWidth:1.6})),l)},sheet:(l,g,f)=>{e("k-ink2",t.polygon([[g-7,f-9],[g+3,f-9],[g+7,f-5],[g+7,f+9],[g-7,f+9]],s({strokeWidth:1.4})),l)}}}glyph(t,e,s,n,a,o){let i=this.rc,c=o||"k-ink2",r=a/44,d=Math.max(1.1,1.7*Math.min(1,r*1.15)),h=(y)=>this.O({strokeWidth:d,roughness:0.7,bowing:0.6,...y}),l=(y)=>s+y*r,g=(y)=>n+y*r,f=(y)=>this.R(c,y,e),p=(y,x,$,E,T)=>f(i.line(l(y),g(x),l($),g(E),h(T))),b=(y,x)=>f(i.linearPath(y.map(([$,E])=>[l($),g(E)]),h(x))),u=(y,x)=>f(i.polygon(y.map(([$,E])=>[l($),g(E)]),h(x))),m=(y,x,$,E)=>f(i.circle(l(y),g(x),$*r,h(E))),w=(y,x,$,E,T)=>f(i.rectangle(l(y),g(x),$*r,E*r,h(T))),S=(y,x,$,E,T)=>f(i.ellipse(l(y),g(x),$*r,E*r,h(T))),L=(y,x)=>f(i.path(y.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,($,E,T)=>`${l(+E)} ${g(+T)}`),h(x))),C=(y,x,$)=>{b([[y-Math.cos($-0.55)*6,x-Math.sin($-0.55)*6],[y,x],[y-Math.cos($+0.55)*6,x-Math.sin($+0.55)*6]])},B=(y,x,$,E)=>{p(y,x,$,E),C($,E,Math.atan2(E-x,$-y))},W={relay:()=>{p(-20,-7,20,-7),p(-20,7,20,7),B(-14,-1,10,-1),B(14,13,-10,13),b([[-20,-15],[-20,15]]),b([[20,-15],[20,15]])},gate:()=>{p(-20,20,20,20),p(0,2,0,20,{strokeWidth:d*1.4}),m(0,-2,9),p(4,-2,22,-2),p(-2,2,-11,17),p(-2,-6,-11,-21),w(-6,16,12,4)},router:()=>{p(-21,0,-6,0),B(-6,0,18,-15),B(-6,0,20,0),B(-6,0,18,15),m(-6,0,5)},guard:()=>{u([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),b([[-7,0],[-2,6],[8,-7]],{strokeWidth:d*1.3})},queue:()=>{for(let y of[-13,0,13])p(-21,y+6,8,y+6,{strokeWidth:d*0.7}),w(-19,y-4,7,8),w(-9,y-4,7,8);p(12,-19,12,19,{strokeWidth:d*1.6}),B(13,0,22,0)},pool:()=>{w(-12,-19,30,22),w(-16,-12,30,22),w(-20,-5,30,22),m(-5,6,8),p(-5,1,-5,6),p(-5,6,-1,8)},log:()=>{for(let y=0;y<4;y++)w(-21+y*10,-3,9,12);p(19,-3,19,9,{strokeLineDash:[2,3]}),B(14,-20,14,-7)},recovery:()=>{S(0,-2,16,6),p(-8,-2,-8,8),p(8,-2,8,8),L("M -8,8 Q 0,12 8,8"),L("M 13,-14 A 18 18 0 1 1 -14,-13"),C(-14,-13,-2.3)},handoff:()=>{w(-22,-9,14,18,{strokeLineDash:[4,3]}),w(8,-9,14,18),B(-6,0,6,0),u([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{L("M -21,0 Q 0,-20 21,0"),L("M -21,0 Q 0,20 21,0"),m(0,0,13),m(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{m(-10,0,18),m(-10,0,6),p(-1,0,21,0),p(15,0,15,7),p(20,0,20,5)},budget:()=>{L("M -19,8 A 19 19 0 0 1 19,8");for(let y of[-160,-125,-90,-55,-20]){let x=y*Math.PI/180;p(Math.cos(x)*15,8+Math.sin(x)*15,Math.cos(x)*19,8+Math.sin(x)*19)}B(0,8,11,-5),p(-21,13,21,13)},timer:()=>{m(0,0,38),p(0,0,0,-12),p(0,0,9,5);for(let[y,x]of[[0,-16],[16,0],[0,16],[-16,0]])p(y*0.85,x*0.85,y,x)},uploader:()=>{L("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),B(0,20,0,-6),p(-12,20,12,20)},codec:()=>{L("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),L("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),p(-3,-3,3,-3),p(-3,4,3,4)},compactor:()=>{for(let y of[-9,0,9])p(-6,y,6,y,{strokeWidth:d*1.3});B(-21,0,-10,0),B(21,0,10,0),p(-21,-14,-21,14),p(21,-14,21,14)},sweeper:()=>{p(16,-20,-2,4,{strokeWidth:d*1.3}),u([[-2,2],[5,8],[-6,20],[-18,12]]);for(let y of[0.3,0.6])p(-2+7*y,2+6*y,-18+18*y,12+8*y);m(12,16,2.5),m(18,12,2)},cache:()=>{u([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{m(0,0,36),p(-6,-9,-6,4,{strokeWidth:d*1.5}),p(6,-9,6,4,{strokeWidth:d*1.5}),p(0,10,0,16)},ui:()=>{w(-21,-15,42,30),p(-21,-7,21,-7);for(let y=0;y<3;y++)m(-16+y*6,-11,3);w(-15,-2,14,11),p(4,0,15,0),p(4,6,12,6)},tool:()=>{w(-21,-15,42,30),b([[-13,-6],[-5,0],[-13,6]],{strokeWidth:d*1.3}),p(-1,7,11,7,{strokeWidth:d*1.3})},docs:()=>{u([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),b([[6,-20],[6,-11],[15,-11]]);for(let y of[-4,3,10])p(-8,y,9,y,{strokeWidth:d*0.8})},sdk:()=>{u([[-15,-6],[5,-6],[5,16],[-15,16]]),u([[-15,-6],[-6,-16],[14,-16],[5,-6]]),u([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{m(0,0,22),m(0,0,8);for(let y=0;y<8;y++){let x=y*Math.PI/4;p(Math.cos(x)*11,Math.sin(x)*11,Math.cos(x)*16,Math.sin(x)*16,{strokeWidth:d*1.4})}}};(W[t]||W.module)()}storeGlyph(t,e,s,n,a,o){let i=a/44,c={x:s-20*i,y:n-16*i,w:40*i,h:30*i},r=Ye[t]||"pages";if(r==="key"){this.glyph("keys",e,s,n,a,o);return}this.outline(r,e,c,{cls:o||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let a=this.rc,o=(u,m)=>this.R(u,m,e),{mini:i,cls:c,...r}=n,d=(u)=>this.O({...r,...u}),{x:h,y:l,w:g,h:f}=s,p=c||"k-ink",b=i||1;if(t==="cylinder"){let u=10*b;o(p,a.ellipse(h+g/2,l+u,g,u*2,d())),o(p,a.line(h,l+u,h,l+f-u,d())),o(p,a.line(h+g,l+u,h+g,l+f-u,d())),o(p,a.path(`M ${h} ${l+f-u} A ${g/2} ${u} 0 0 0 ${h+g} ${l+f-u}`,d()));return}if(t==="bucket"){let u=13*b,m=Math.min(16*b,g*0.08);o(p,a.ellipse(h+g/2,l+u,g,u*2,d())),o(p,a.line(h,l+u,h+m,l+f,d())),o(p,a.line(h+g,l+u,h+g-m,l+f,d())),o(p,a.path(`M ${h+m} ${l+f} Q ${h+g/2} ${l+f+9*b} ${h+g-m} ${l+f}`,d()));return}if(t==="key"||t==="external"){let u=12*b;o(p,a.path(`M ${h+u} ${l} L ${h+g-u} ${l} Q ${h+g} ${l} ${h+g} ${l+u} L ${h+g} ${l+f-u} Q ${h+g} ${l+f} ${h+g-u} ${l+f} L ${h+u} ${l+f} Q ${h} ${l+f} ${h} ${l+f-u} L ${h} ${l+u} Q ${h} ${l} ${h+u} ${l} Z`,d()));return}if(t==="page"){o(p,a.polygon([[h,l],[h+g-18,l],[h+g,l+18],[h+g,l+f],[h,l+f]],d())),o(p,a.polygon([[h+g-18,l],[h+g-18,l+18],[h+g,l+18]],d({strokeWidth:1.4})));return}if(o(p,a.rectangle(h,l,g,f,d())),t==="service")o(p,a.line(h+6,l+4,h+6,l+f-4,d({strokeWidth:1.4})));if(t==="app"){o(p,a.line(h,l+20,h+g,l+20,d({strokeWidth:1.6})));for(let u=0;u<3;u++)o("k-ink2",a.circle(h+13+u*12,l+10,6,d({strokeWidth:1.2})))}if(t==="package")o(p,a.line(h,l+14,h+g,l+14,d({strokeWidth:1.4}))),o("k-ink2",a.line(h+g/2,l,h+g/2,l+14,d({strokeWidth:1.4})));if(t==="pages")o("k-ink3",a.linearPath([[h+6,l],[h+6,l-6],[h+g+6,l-6],[h+g+6,l+f-6],[h+g,l+f-6]],d({strokeWidth:1.3})));if(t==="chip")for(let u=0;u<7;u++){let m=h+(u+0.5)*g/7;o(p,a.line(m,l+f,m,l+f+8*b,d({strokeWidth:1.8*Math.max(b,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],a=n.k,o=this.sil(t),{x:i,y:c,w:r,h:d}=s;this.seed=yt(`block-${t.id}`);let h=!!this.o.compact,l=this.el("g",{class:"block","data-block":t.id,tabindex:h?null:0,role:h?null:"button","aria-label":h?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:c-8,width:r+16,height:d+16},l);let g=this.el("g",{class:"ring"},l);this.R("k-hl",this.rc.rectangle(i-7,c-7,r+14,d+14,this.O({strokeWidth:5,roughness:1.8})),g),this.el("rect",{class:"paper",x:i+2,y:c+2,width:r-4,height:d-4,rx:6},l);let f=this.doodle(),p=this.unbuilt(t),b={strokeWidth:2.3,...p?{strokeLineDash:[9,6],roughness:1.5}:{}};if(o==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,c+d-15,r-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),l);if(this.outline(o,l,s,b),l.addEventListener("click",(C)=>{if(this.dragMoved)return;C.stopPropagation(),this.pickShape(t.id)}),l.addEventListener("keydown",(C)=>{if(C.key==="Enter"||C.key===" ")C.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:l,box:s},h){if(this.text(l,i+a.l,c+a.t+this.ty.name.size-3,n.name,this.ty.name,""),p)this.pill(l,i+a.l,c+d-a.b-19,t.status,"warn");this.drawBadges(t,l);return}if(o==="actor")f.person(l,i+r-22,c+16,0.62),this.R("k-ink2",this.rc.rectangle(i+r-44,c+22,11,19,this.O({strokeWidth:1.3})),l);if(o==="service")f.gear(l,i+r-21,c+25,7);if(o==="worker")f.cycle(l,i+r-21,c+25,8);if(o==="external")f.plug(l,i+r-21,c+25);if(o==="key")f.key(l,i+r-42,c+28,0.38);if(t.kind==="log")for(let C=0;C<4;C++)this.R("k-ink2",this.rc.rectangle(i+r-a.r-68+C*17,c+d-a.b-15,13,9,this.O({strokeWidth:1.1,roughness:0.7})),l);let u=c+a.t+this.ty.name.size-3;this.text(l,i+a.l,u,n.name,this.ty.name,""),u+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(l,i+a.l,u,n.role,this.T.role,"t-ink2");let m=c+a.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(l,i+a.l,m,n.strip),m+=44;for(let C of n.heaps){let B=Math.max(46,C.lines.length*this.T.heap.lh+18);this.drawHeapIn(l,C,{x:i+10,y:m,w:r-20,h:B}),m+=B+8}let w=this.tagOf(t),S=c+d-a.b-19,L=i+a.l;if(w)L=this.pill(l,L,S,w,"")+6;if(p)this.pill(l,L,S,t.status,"warn");this.drawBadges(t,l)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let a=this.el("g",{class:"strip"},t);n.forEach((o,i)=>{let c=e+16+i*46;if(this.glyph((this.shapeOf(o)||{}).shape||"module",a,c,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(c+19,s+18,c+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),a)}),this.el("title",{},a).textContent=n.map((o)=>this.labelOf(o)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return at(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,a){let o=this.pillW(n),i=this.el("g",{class:`pill ${a}`},t);return this.el("rect",{x:e,y:s,width:o,height:17,rx:8.5},i),this.text(i,e+7,s+12.5,[n.toUpperCase()],this.T.tag,`t-caps ${a==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+o}markList(t,e,s,n){let a=n.size+9;return t.map((o)=>{let i=o.tone==="ask",c=i?`? ${o.text}`:ye[o.tone]?`${ye[o.tone]} ${o.text}`:o.text,r=at(c,n)+16,d=e-r;return e=d-6,i?{d:o,label:c,ask:i,x:d,y:s-3,w:r,h:27,ty:n}:{d:o,label:c,ask:i,x:d,y:s-a/2+7,w:r,h:a,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((o)=>o.x)),a=Math.min(...s.map((o)=>o.y));return{x:n-4,y:a-3,w:Math.max(...s.map((o)=>o.x+o.w))-n+8,h:Math.max(...s.map((o)=>o.y+o.h))-a+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=ot(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let c=this.el("g",{class:"bub"},t);this.el("title",{},c).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(c,e.x,e.y,e.w),this.text(c,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let a={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],o=this.el("g",{class:`bd ${hn[e.d.tone]}`},t);this.el("title",{},o).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},o),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},o);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},o);if(ye[e.d.tone]){let c=this.el("tspan",{class:a},i);c.textContent=ye[e.d.tone];let r=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":a},i);r.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${a}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let o=1;o<t.length-1;o++){let[i,c]=t[o-1],[r,d]=t[o],[h,l]=t[o+1],g=Math.hypot(r-i,d-c)||1,f=Math.hypot(h-r,l-d)||1,p=Math.min(s,g/2,f/2);n+=` L ${r-(r-i)/g*p} ${d-(d-c)/g*p} Q ${r} ${d} ${r+(h-r)/f*p} ${d+(l-d)/f*p}`}let a=t[t.length-1];return`${n} L ${a[0]} ${a[1]}`}drawArrow(t,e,s,n,a,o,i){this.R(o,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[c,r]=e[e.length-2],[d,h]=e[e.length-1],l=Math.atan2(h-r,d-c),g=9+s*1.6,f=(u)=>[d-Math.cos(l)*u,h-Math.sin(l)*u],p=(u,m)=>[d-Math.cos(l)*(u+g)+Math.cos(l+Math.PI/2)*m*g*0.5,h-Math.sin(l)*(u+g)+Math.sin(l+Math.PI/2)*m*g*0.5];if(a==="fill"){let[u,m,w]=[f(0),p(0,1),p(0,-1)];this.el("path",{d:`M ${u[0]} ${u[1]} L ${m[0]} ${m[1]} L ${w[0]} ${w[1]} Z`,class:i},t);return}let b=(u)=>{let m=f(u),w=p(u,1),S=p(u,-1);this.R(o,this.rc.linearPath([w,m,S],this.O({strokeWidth:s,roughness:0.6})),t)};if(b(0),a==="double")b(7)}drawAck(){if(this.o.compact)return;this.seed=yt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((m)=>this.SM.on[m].includes(t)),[n,a]=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,o=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]),i=(m)=>{let w=n[0]+(a[0]-n[0])*m,S=n[1]+(a[1]-n[1])*m;return{cx:w,cy:S,bar:o?{x:w-4,y:S-19,w:8,h:38}:{x:w-19,y:S-4,w:38,h:8}}},c=this.obstacles(),r=(m)=>c.reduce((w,S)=>w+ve(ot(m.bar,2),S),0),d=[0.3,0.2,0.42,0.12,0.55,0.65].map(i).filter((m)=>this.place.free(ot(m.bar,6))),h=[...this.routes.filter(Boolean).map((m)=>m.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],l=(m)=>!h.some((w)=>this.crossesRect(w,m)),g=[this.waitSize(e,140),this.waitSize(e,80)],f=({cx:m,cy:w,bar:S},L)=>(o?[[S.x+S.w+3,w-L.h-3],[S.x+S.w+3,w+3],[S.x-L.w-3,w-L.h-3],[S.x-L.w-3,w+3],[m-L.w/2,S.y-L.h-2],[m-L.w/2,S.y+S.h+2]]:[[S.x+S.w+4,w-L.h/2],[S.x-L.w-4,w-L.h/2],[m+3,S.y-L.h-2],[m+3,S.y+S.h+2]]).map(([C,B])=>({x:C,y:B,w:L.w,h:L.h})),p=[!0,!1].flatMap((m)=>d.flatMap((w)=>g.flatMap((S)=>f(w,S).filter((L)=>this.place.free(L)&&(!m||l(L))).map((L)=>({x:w,r:L,z:S})))))[0],b=p?p.x:d[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(i).reduce((m,w)=>r(w)<r(m)?w:m);this.place.add(ot(b.bar,3)),this.checks[`bar${t}`]=ot(b.bar,3);let u=p?{r:p.r,z:p.z}:{r:this.place.around(g[0],ot(b.bar,4),h),z:g[0]};if(p)this.place.add(u.r);if(u.r)this.checks[`lab${t}`]=u.r;return{...b,horiz:o,cap:u}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:a,horiz:o,cap:i}=this.bars[t],c=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},c).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:a.x,y:a.y,width:a.w,height:a.h},c),this.R("k-red",this.rc.rectangle(a.x,a.y,a.w,a.h,this.O({strokeWidth:1.8,roughness:0.6})),c);for(let d=1;d<4;d++){let h=d/4;if(o)this.R("k-red",this.rc.line(a.x,a.y+a.h*h-3,a.x+a.w,a.y+a.h*h+3,this.O({strokeWidth:2.2,roughness:0.4})),c);else this.R("k-red",this.rc.line(a.x+a.w*h-3,a.y,a.x+a.w*h+3,a.y+a.h,this.O({strokeWidth:2.2,roughness:0.4})),c)}if(this.el("circle",{cx:o?s:a.x,cy:o?a.y:n,r:4,class:"disc stop"},c),!i.r)return;let r=this.el("g",{class:"ack-lab"},c);this.drawRows(r,i.r,i.z,"plain"),r.querySelectorAll("text").forEach((d)=>d.setAttribute("class","t-red halo")),this.placed.push(i.r)}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}drawLinks(){let t=this.B,e=Ae(this.obstacles(),this.stackBand());this.place=e,this.placed=[];let s=this.G.frames.map(({rect:r})=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h],[r.x,r.y]]),n=[...this.routes.filter(Boolean).map((r)=>r.pts),...s];this.labEls=[],this.linkEls=[];let a=(r,d,h)=>{let l=e(r,d,h);if(l)this.placed.push(l.r);return l};this.leads=[];let o=(r,d,h)=>{if(!d||!d.leader)return;this.leads.push(d.leader),this.R(`${h||"k-ink3"} lead`,this.rc.line(d.leader[0][0],d.leader[0][1],d.leader[1][0],d.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),r)};this.leader=o,this.railPts={};for(let r of this.SM.rails)this.railPts[r.i]=Me([...this.routes[r.link].pts].reverse(),-13);this.loosePts={};for(let r of this.SM.free){let d=t.spine.steps[r];if(d.from!==d.to)this.loosePts[r]=this.loose(d.from,d.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((r,d)=>{if(r.waitsFor)this.bars[d]=this.waitBar(d,r.waitsFor)});let i=t.links.map((r,d)=>d).sort((r,d)=>(this.SM.on[d]?1:0)-(this.SM.on[r]?1:0)||(this.rec.has(r)?1:0)-(this.rec.has(d)?1:0)||r-d);for(let r of i){let d=t.links[r],h=this.routes[r],l=!!this.SM.on[r],g=cn[d.kind];this.seed=yt(`link-${r}-${d.from}-${d.to}`);let f=this.rec.has(r)&&!l?" rec":"",p=this.el("g",{class:`link${f}`,"data-link":r},this.layers.links);this.drawArrow(p,h.pts,l?2.8:g.sw,l?null:g.dash,l?"fill":g.head,l?"k-marker":g.cls,l?"fh-marker":g.fh),this.linkEls[r]=p;let b=this.linkLabel(r);if(!b)continue;let u=a(b,h.pts,n.filter((w)=>w!==h.pts));if(!u)continue;let m=this.el("g",{class:`lab${f}`,"data-link":r},this.layers.labels);if(o(m,u),this.drawRows(m,u.r,b,l?"spine":"plain",l?(w,S)=>this.wireStep(w,S.n,null):null),l&&d.label){let w=this.rowsOf([{text:d.label}],this.T.link),S=this.el("g",{class:"lab plain gone","data-link":r},this.layers.labels);this.drawRows(S,{x:u.r.x+(u.r.w-w.w)/2,y:u.r.y+(u.r.h-w.h)/2,w:w.w,h:w.h},w,"plain"),this.labEls.push({g:S,i:r,plain:!0})}this.labEls.push({g:m,i:r,spine:l})}let c=this.layers.spine;for(let r of this.SM.rails){let d=this.railPts[r.i];this.seed=yt(`rail-${r.i}`);let h=this.el("g",{class:"step","data-step":r.i},c);this.drawArrow(h,d,1.6,null,"open","k-marker","fh-marker");let l=this.rowsOf([{n:r.i,text:t.spine.steps[r.i].say,tone:"marker"}],this.T.step),g=a(l,d,n);if(g)o(h,g,"k-marker"),this.drawRows(h,g.r,l,"spine");this.wireStep(h,r.i,null)}for(let r of this.SM.free){let d=t.spine.steps[r],h=this.el("g",{class:"step","data-step":r},c);this.seed=yt(`spine-free-${r}`),this.drawLoose(h,d,t.spine.steps,"marker",!1,this.T.step,r,this.el("g",{class:"step","data-step":r},this.layers.spineRing),e,n),this.wireStep(h,r,null)}this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,a]=[t,e].sort(),o=this.go(n,a,this.taken).pts;return{pts:Me(n===t?o:[...o].reverse(),9)}}drawLoose(t,e,s,n,a,o,i,c,r,d=[]){let h=this.rowsOf([{n:i,text:e.say,tone:n}],o),l=this.el("g",{class:"step","data-step":i}),g=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",f=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let m=this.G.box[e.from],w=this.heapBox(e),S=c||t;if(w){let B=this.el("g",{class:"hl"},S);this.R("k-hl",this.rc.rectangle(w.x-4,w.y-4,w.w+8,w.h+8,this.O({strokeWidth:8,roughness:1.2})),B),this.R(g,this.rc.rectangle(w.x-3,w.y-3,w.w+6,w.h+6,this.O({strokeWidth:2.4,roughness:1.1})),S);let W=r.around(h,{x:m.x,y:w.y,w:m.w,h:m.y+m.h-w.y},d);if(W){let y=(j,I,K,U)=>I<K?[I,K-3]:j>U?[j,U+3]:Array(2).fill((Math.max(j,K)+Math.min(I,U))/2),[x,$]=y(W.x,W.x+W.w,w.x,w.x+w.w),[E,T]=y(W.y,W.y+W.h,w.y,w.y+w.h),H=[[x,E],[$,T]];this.drawArrow(t,H,2,a?[8,6]:null,"fill",g,g.replace("k-","fh-")),this.drawRows(l,W,h,f),this.placed.push(W)}return t.append(l),l}let L=this.el("g",{class:"hl"},S);this.R("k-hl",this.rc.rectangle(m.x-9,m.y-9,m.w+18,m.h+18,this.O({strokeWidth:9,roughness:1.2})),L),this.R(g,this.rc.rectangle(m.x-6,m.y-6,m.w+12,m.h+12,this.O({strokeWidth:2.4,roughness:1.3,...a?{strokeLineDash:[10,7]}:{}})),S);let C=r.around(h,ot(m,8),d);if(C)this.drawRows(l,C,h,f),this.placed.push(C);return t.append(l),l}let p=this.loose(e.from,e.to,s),b=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(p.pts),this.O({strokeWidth:12,roughness:0.5})),b),this.drawArrow(this.el("g",{class:"loose"},t),p.pts,2.6,a?[11,8]:null,"fill",g,g.replace("k-","fh-"));let u=r(h,p.pts,[...d,p.pts],d.length>0);if(u)this.leader(l,u,g),this.drawRows(l,u.r,h,f),this.placed.push(u.r);return t.append(l),l}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((a)=>t.at.includes(a)||t.flows.some((o)=>this.flows[o]&&(this.flows[o].from===a||this.flows[o].to===a)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,a){let o=e.y+3;for(let i of s.rows){let c=this.el("g",{},t);this.el("rect",{x:e.x,y:o-2,width:e.w,height:i.h+4,fill:"transparent"},c);let r=e.x+4;if(i.n!=null){let g=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:r+11,cy:o+11,r:11,class:`disc${g}`},c),this.text(c,r+11,o+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),r+=28}let d=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",h=s.ty.lh,l=i.n!=null&&i.lines.length===1?o+11-h/2:o;if(this.text(c,r,l+s.ty.size-2,i.lines,s.ty,`${d} halo`),a&&i.n!=null)a(c,i);o+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s)=>{let n=lt(s.text,this.st.stack?130:176,this.T.note),a=Math.max(...n.map((r)=>at(r,this.T.note)))+24,o=n.length*this.T.note.lh+18;if(s.link){let[r,d]=s.link.map((f)=>this.B.owner[f]),h=this.B.links.findIndex((f)=>f.from===r&&f.to===d||f.from===d&&f.to===r),l=h>=0&&this.routes[h];if(!l)return;let g=this.place({w:a+8,h:o+8},l.pts,e);if(!g)return;if(this.placed.push(g.r),g.leader)this.R("k-ink3 lead",this.rc.line(g.leader[0][0],g.leader[0][1],g.leader[1][0],g.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,ot(g.r,-4),n,s.text);return}let i=this.G.box[s.block];if(!i)return;let c=this.place.around({w:a+8,h:o+8},ot(i,2),e,this.extent());if(!c)return;this.placed.push(c),this.drawSticky(this.layers.notes,ot(c,-4),n,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((l)=>l.flows)):null;this.litLinks=e?new Set(this.B.links.map((l,g)=>l.flows.some((f)=>s.has(f))?g:-1).filter((l)=>l>=0)):null;for(let l of this.labEls||[]){let g=e&&e.steps.some((p)=>p.from!==p.to&&this.linkFor(p.from,p.to)===l.i),f=!!e&&!this.litLinks.has(l.i);l.g.classList.toggle("gone",l.plain?!e||g||f:l.spine&&!!e||!!g||f)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((l)=>l instanceof Element?this.boxOf(l):l);for(let l of this.labEls||[])if(!l.g.classList.contains("gone"))n.push(this.boxOf(l.g));let a=Ae(n,this.stackBand()),o={};e.steps.forEach((l)=>{if(l.from!==l.to){let g=this.linkFor(l.from,l.to);if(g>=0){let f=this.B.links[g].from===l.from?"f":"r";(o[g]=o[g]||new Set).add(f)}}});let i={};e.steps.forEach((l,g)=>{if(l.from!==l.to){let f=this.linkFor(l.from,l.to);if(f>=0){let p=o[f].size>1?`${f}:${this.B.links[f].from===l.from?"f":"r"}`:String(f);(i[p]=i[p]||[]).push(g)}}});let c=this.routes.filter(Boolean).map((l)=>l.pts),r=e.steps.map((l)=>l.from!==l.to&&this.linkFor(l.from,l.to)<0?this.loose(l.from,l.to,e.steps).pts:null),d=[],h=new Set;e.steps.forEach((l,g)=>{let f=l.risk?"red":l.stop?"ink2":"marker",p=l.from===l.to?-1:this.linkFor(l.from,l.to);this.seed=yt(`path-${e.id}-${g}`);let b=this.el("g",{class:"step","data-step":g},t);if(p<0){let u=this.drawLoose(b,l,e.steps,f,!!l.risk,this.T.step,g,this.el("g",{class:"step","data-step":g},this.layers.pathRing),a,[...c,...r.filter((m,w)=>m&&w!==g)]);if(l.stop){let m=this.boxOf(b);this.octagon(b,m.x-12,m.y+11)}this.wireStep(u,g,e),d.push(u)}else{let u=this.routes[p].pts,m=this.B.links[p].from===l.from,w=o[p].size>1,S=m?u:w?Me([...u].reverse(),-11):[...u].reverse(),L=w?`${p}:${m?"f":"r"}`:String(p),C=this.el("g",{class:"hl"},b);this.R("k-hl",this.rc.path(this.arrowPath(S),this.O({strokeWidth:12,roughness:0.5})),C);let B=f==="red"?"k-red":f==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(b,S,2.8,l.risk?[11,8]:null,"fill",B,B.replace("k-","fh-")),l.stop){let W=S.length>2?S[Math.floor(S.length/2)]:[(S[0][0]+S[1][0])/2,(S[0][1]+S[1][1])/2];this.octagon(b,W[0],W[1])}if(!h.has(L)){h.add(L);let W=i[L].map(($)=>{let E=e.steps[$];return{n:$,text:E.say,tone:E.risk?"red":E.stop?"ink2":"marker"}}),y=this.rowsOf(W,this.T.step),x=a(y,S,c,!0);if(x){let $=this.el("g",{class:"step","data-step":g},t);this.leader($,x,"k-marker"),this.drawRows($,x.r,y,"spine",(E,T)=>this.wireStep(E,T.n,e)),d.push($)}}}this.wireStep(b,g,e)}),t.append(...d)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(a,o)=>[e+Math.cos(Math.PI/8+o*Math.PI/4)*10,s+Math.sin(Math.PI/8+o*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((a)=>a.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes, .thesis").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((x)=>this.items[x]),n=new Set(s),a=(x)=>this.items[x]&&this.items[x].type==="component",o=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=o&&o.scope==="process"?this.B.blocks.filter((x)=>x.id!==t&&x.frame===o.id).map((x)=>x.id):[],c=(x)=>{if(n.has(x))return x;let $=this.blockOf[x];if(!$||$===t)return null;return i.includes($)?`sib:${$}`:`ghost:${$}`},r=Object.values(this.flows).filter((x)=>n.has(x.from)||n.has(x.to)),d=this.walkFlows(),h=e.kind==="worker",l=(x)=>x.kind!=="control"&&(h||x.critical||x.mode==="sync"),g=r.filter((x)=>n.has(x.to)&&a(x.to)&&!n.has(x.from)&&c(x.from)&&x.kind!=="control"),f=g.filter((x)=>d.has(x.id)).sort((x,$)=>d.get(x.id)-d.get($.id)),p=g.filter((x)=>x.kind==="sync"),b=[...new Set((f.length?f:p.length?p:g).map((x)=>x.to))],u={},m=(x)=>{u[x]=0;let $=[x];while($.length){let E=$.shift();for(let T of r){if(T.from!==E||!n.has(T.to)||!a(T.to)||Object.hasOwn(u,T.to)||!l(T))continue;u[T.to]=u[E]+1,$.push(T.to)}}};for(let x of b)if(!Object.hasOwn(u,x))m(x);if(!Object.keys(u).length&&s.some(a))m(s.find(a));let w=(x)=>r.some(($)=>d.has($.id)&&($.from===x||$.to===x)),S=Object.keys(u).sort((x,$)=>u[x]-u[$]||(w($)?1:0)-(w(x)?1:0)||s.indexOf(x)-s.indexOf($)),L=new Set(S),C={};for(let x of s){if(!a(x)||L.has(x))continue;let $=r.filter((T)=>T.kind==="control"&&(T.from===x&&L.has(T.to)||T.to===x&&L.has(T.from)));if(!$.length)continue;let E=$.map((T)=>T.from===x?T.to:T.from).sort((T,H)=>u[T]-u[H])[0];C[x]=E}let B=s.filter((x)=>this.items[x].type==="store"&&this.items[x].medium==="memory"),W=s.filter((x)=>a(x)&&!L.has(x)&&!C[x]),y=s.filter((x)=>!a(x)&&!B.includes(x));return{b:e,ids:s,mine:n,node:c,touching:r,path:S,depth:u,guards:C,heap:B,rest:W,others:y,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,a=lt(s.label,n,this.T.member),o=this.shapeOf(t),i=o&&o.role?lt(o.role,n,this.T.mrole):[],c=s.status!=="live",r=o&&o.shape==="guard"?20:0;return{name:a,role:i,h:Math.max(78,14+a.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(c?20:0)+14+r)}}memberPath(t,e){let{x:s,y:n,w:a,h:o}=e;if(t==="gate")return`M ${s} ${n} L ${s+a} ${n+o*0.12} L ${s+a} ${n+o*0.88} L ${s} ${n+o} Z`;if(t==="relay")return`M ${s} ${n} H ${s+a-16} L ${s+a} ${n+o/2} L ${s+a-16} ${n+o} H ${s} L ${s+8} ${n+o/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+a} V ${n+o-24} Q ${s+a} ${n+o-8} ${s+a/2} ${n+o} Q ${s} ${n+o-8} ${s} ${n+o-24} Z`;let i=t==="watcher"?Math.min(o/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+a} V ${n+o} H ${s} Z`;return`M ${s+i} ${n} H ${s+a-i} Q ${s+a} ${n} ${s+a} ${n+i} V ${n+o-i} Q ${s+a} ${n+o} ${s+a-i} ${n+o} H ${s+i} Q ${s} ${n+o} ${s} ${n+o-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>at(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[a,o]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,c=lt(e.name,n-i-12,this.T.link);return{w:n,h:a+c.length*this.T.link.lh+o,name:c,sil:s,top:a,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,a=this.G.box[e],o=he.has(n.kind),i=this.walkFlows(),c={},r={},d=60,h=30,l=lt(n.name,520,this.T.title),g=lt(n.role,560,this.T.role),f=l.length*this.T.title.lh+g.length*this.T.role.lh+50,p=new Map;for(let M of s.touching){let P=s.node(M.from),D=s.node(M.to);if(!P||!D||P===D)continue;let G=[P,D].sort().join("|");if(!p.has(G))p.set(G,{a:P,z:D,flows:[],back:!1,nums:[]});let F=p.get(G);if(F.flows.push(M),P!==F.a)F.back=!0}for(let[M,P]of i){let D=this.flows[M];if(!D)continue;let G=s.node(D.from),F=s.node(D.to);if(G&&F&&G!==F){let Y=p.get([G,F].sort().join("|"));if(Y)Y.nums.push([P,D]);continue}if(G&&G===F&&G.startsWith("ghost:")){let Y=[...p.values()].filter((X)=>(X.a===G||X.z===G)&&X.nums.length).sort((X,v)=>v.flows.filter((R)=>R.critical).length-X.flows.filter((R)=>R.critical).length)[0];if(Y)Y.nums.push([P,D])}}let b=[...p.values()];for(let M of b){M.nums.sort((G,F)=>G[0]-F[0]),M.strength=Math.max(...M.flows.map((G)=>G.kind==="control"?0:G.mode==="async"?1:2));let P=M.flows.find((G)=>s.node(G.from)===M.a&&i.has(G.id))||M.flows.find((G)=>s.node(G.from)===M.a)||M.flows[0],D=M.flows.map((G)=>G.label).find(Boolean);if(M.size=M.nums.length?this.rowsOf(M.nums.map(([G,F])=>({n:G-1,text:F.label||this.walkSteps()[G-1].say,tone:"marker"})),this.T.link,104):D?this.rowsOf([{text:P.label||D}],this.T.link,104):null,P&&s.node(P.from)!==M.a)[M.a,M.z]=[M.z,M.a]}let u=new Set(s.path),m=(M)=>M.nums.length>0||[M.a,M.z].some((P)=>s.heap.includes(P)||P.startsWith("sib:"))||u.has(M.a)&&u.has(M.z)||s.guards[M.a]===M.z||s.guards[M.z]===M.a||(u.has(M.a)||u.has(M.z))&&s.mine.has(M.a)&&s.mine.has(M.z);for(let M of b)M.tier=m(M)?0:2;let w=(M)=>M.strength*10+M.flows.filter((P)=>P.critical).length;for(let M of new Set(b.flatMap((P)=>[P.a,P.z]))){if(u.has(M)||b.some((D)=>D.tier<2&&(D.a===M||D.z===M)))continue;let P=b.filter((D)=>D.a===M||D.z===M).sort((D,G)=>w(G)-w(D))[0];if(P)P.tier=1}let S=(M,P)=>Math.max(0,...b.filter((D)=>D.size&&D.tier<2&&(D.a===M&&D.z===P||D.a===P&&D.z===M)).map((D)=>D.size.w));if(o){let M=s.ids.filter((X)=>this.items[X].type==="store"),P=s.ids.filter((X)=>this.items[X].type!=="store"),D=f;for(let X of M){let v=this.contentsCard(this.items[X]);c[X]={x:0,y:D,w:v.w,h:v.h},r[X]={kind:"card",card:v},D+=v.h+d}let G=Math.max(...M.map((X)=>c[X].w)),F=Math.max(90,...P.map((X)=>Math.max(...M.map((v)=>S(X,v)+30)))),Y=f;for(let X of P){let v=this.memberW(X,200),R=this.memberSize(X,v);c[X]={x:G+F,y:Y,w:v,h:R.h},r[X]={kind:"member",size:R},Y+=R.h+d}}else{let M=[];for(let N of s.path)(M[s.depth[N]]=M[s.depth[N]]||[]).push(N);let P={},D={};M.forEach((N,tt)=>N.forEach((dt,xt)=>{P[dt]=tt,D[dt]=xt}));let G={};for(let[N,tt]of Object.entries(s.guards))(G[tt]=G[tt]||[]).push(N);for(let[N,tt]of Object.entries(G)){let dt=P[N],xt=Math.min(...M[dt].map((st)=>D[st])),kt=Math.max(...M[dt].map((st)=>D[st])),Z=xt;tt.forEach((st,nt)=>{if(P[st]=dt,nt%2===0)Z-=1,D[st]=Z;else kt+=1,D[st]=kt;M[dt].push(st)})}let F=Object.keys(P),Y=M.length,X=M.map((N)=>Math.max(...N.map((tt)=>this.memberW(tt,196)))),v={};for(let N of F)v[N]=this.memberSize(N,X[P[N]]);let R=[...new Set(F.map((N)=>D[N]))].sort((N,tt)=>N-tt),z=Object.fromEntries(R.map((N)=>[N,Math.max(...F.filter((tt)=>D[tt]===N).map((tt)=>v[tt].h))])),A=[];for(let N=0;N<Y-1;N++){let tt=64;for(let dt of M[N])for(let xt of M[N+1])if(D[dt]===D[xt])tt=Math.max(tt,S(dt,xt)+24);A[N]=Math.min(tt,150)}let _=[],et=0;for(let N=0;N<Y;N++)_[N]=et,et+=X[N]+(N<Y-1?A[N]:0);let Mt=et,Q={};R.slice(0,-1).forEach((N,tt)=>{let dt=R[tt+1],xt=52;for(let kt of F)for(let Z of F)if(D[kt]===N&&D[Z]===dt&&P[kt]===P[Z])xt=Math.max(xt,S(kt,Z)?b.find((st)=>st.a===kt&&st.z===Z||st.a===Z&&st.z===kt).size.h+22:0);Q[N]=Math.min(xt,110)});let Et={},ft=f;R.forEach((N)=>{Et[N]=ft,ft+=z[N]+(Q[N]||0)});for(let N of F){let tt=X[P[N]];c[N]={x:_[P[N]],y:Et[N in D?D[N]:0]+(z[D[N]]-v[N].h)/2,w:tt,h:v[N].h},r[N]={kind:"member",size:v[N]}}let ct=ft,mt=s.heap;if(mt.length){let N=F.filter((wt)=>b.some((Wt)=>Wt.a===wt&&mt.includes(Wt.z)||Wt.z===wt&&mt.includes(Wt.a))).map((wt)=>P[wt]),tt=N.length?Math.min(...N):0,dt=N.length?Math.max(...N):Y-1;if(dt===tt&&Y>1)if(dt<Y-1)dt+=1;else tt-=1;let xt=Y?_[tt]:0,kt=Math.max(Y?_[dt]+X[dt]-xt:0,420),Z=kt-120-this.pillW("in memory"),st=mt.map((wt)=>{let Wt=this.shapeOf(wt);return{m:wt,name:lt(this.labelOf(wt),Z,this.T.member),role:lt(Wt&&Wt.role?Wt.role:this.items[wt].what||"",Z,this.T.mrole)}}),nt=ct+d-12;for(let wt of st){let Wt=Math.max(70,16+wt.name.length*this.T.member.lh+wt.role.length*this.T.mrole.lh+16);c[wt.m]={x:xt,y:nt,w:kt,h:Wt},r[wt.m]={kind:"heap",lines:wt},nt+=Wt+18}ct=nt-18}let St=[...[...s.rest,...s.others].map((N)=>({id:N,w:this.memberW(N,196),h:this.memberSize(N,this.memberW(N,196)).h})),...s.sibs.map((N)=>({id:`sib:${N}`,w:226,h:this.sibSize(N).h}))];if(St.length){let N={...c},tt=(Z)=>{let st=b.filter((nt)=>nt.a===Z||nt.z===Z).map((nt)=>nt.a===Z?nt.z:nt.a).filter((nt)=>N[nt]).map((nt)=>N[nt].x+N[nt].w/2);return st.length?st.reduce((nt,wt)=>nt+wt,0)/st.length:null};St.forEach((Z,st)=>{let nt=tt(Z.id);Z.want=nt==null?Z.id.startsWith("sib:")?1/0:st*1000:nt}),St.sort((Z,st)=>(Z.id.startsWith("sib:")?1:0)-(st.id.startsWith("sib:")?1:0)||Z.want-st.want);let dt=ct+d+10,xt=Math.max(...St.map((Z)=>Z.h)),kt=0;for(let Z of St){let st=Number.isFinite(Z.want)?Z.want-Z.w/2:kt,nt=Math.max(kt,Math.min(st,kt+40));c[Z.id]={x:nt,y:dt+(xt-Z.h)/2,w:Z.w,h:Z.h},r[Z.id]=Z.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(Z.id.slice(4))}:{kind:"member",size:this.memberSize(Z.id,Z.w)},kt=nt+Z.w+52}ct=dt+xt}}let L=Object.values(c),C=Math.max(...L.map((M)=>M.x+M.w),at(l[0],this.T.title)+40),B=Math.max(...L.map((M)=>M.y+M.h)),W={x:-h,y:0,w:C+h*2,h:B+h},y=[...new Set(b.flatMap((M)=>[M.a,M.z]).filter((M)=>M.startsWith("ghost:")))].map((M)=>M.slice(6)),x=(M)=>{if(this.K[M].kind==="actor")return!0;let D=s.touching.filter((F)=>(this.blockOf[F.from]===M||this.blockOf[F.to]===M)&&F.kind!=="control"),G=D.filter((F)=>i.has(F.id)).sort((F,Y)=>i.get(F.id)-i.get(Y.id))[0]||D.find((F)=>F.kind==="sync");if(G)return this.blockOf[G.from]===M&&s.path.includes(G.to);return this.G.col[M]<this.G.col[e]},$=(M)=>{let P=b.filter((F)=>F.a===`ghost:${M}`||F.z===`ghost:${M}`).map((F)=>F.a===`ghost:${M}`?F.z:F.a).filter((F)=>c[F]),D=P.filter((F)=>s.path.includes(F)).sort((F,Y)=>s.depth[F]-s.depth[Y]),G=(x(M)&&D.length?D.slice(0,1):P).map((F)=>c[F].y+c[F].h/2);return G.length?G.reduce((F,Y)=>F+Y,0)/G.length:B/2},E=(M)=>Rt(Math.max(0,...b.filter((P)=>P.size&&P.tier<2&&M.some((D)=>P.a===`ghost:${D}`||P.z===`ghost:${D}`)).map((P)=>P.size.w))+24,64,160),T=y.filter(x),H=y.filter((M)=>!x(M)),j=(M,P)=>{let D=M.map((F)=>({o:F,s:this.ghostSize(F),c:$(F)})).sort((F,Y)=>F.c-Y.c),G=-1/0;for(let F of D){let Y=Math.max(G+26,F.c-F.s.h/2);c[`ghost:${F.o}`]={x:P(F.s.w),y:Y,w:F.s.w,h:F.s.h},r[`ghost:${F.o}`]={kind:"ghost",size:F.s,o:F.o},G=Y+F.s.h}},I=E(T),K=E(H);j(T,(M)=>W.x-I-M),j(H,()=>W.x+W.w+K);let U=Object.values(c),O=Math.min(W.x,...U.map((M)=>M.x))-30,V=Math.min(0,...U.map((M)=>M.y))-26,it=Math.max(W.x+W.w,...U.map((M)=>M.x+M.w))+30,ut=Math.max(W.y+W.h,...U.map((M)=>M.y+M.h))+30,Bt=it-O,Dt=ut-V,rt=Math.min(a.w/Bt,a.h/Dt)*1.25,At=[a.x+a.w/2,a.y+a.h/2],Ft=At[0]-Bt*rt/2-O*rt,zt=At[1]-Dt*rt/2-V*rt,bt=this.el("g",{class:"inside-art",transform:`translate(${Ft} ${zt}) scale(${rt})`},t);this.inK=rt,this.inBox={x:Ft+O*rt,y:zt+V*rt,w:Bt*rt,h:Dt*rt};let Ot=s.path[0]&&c[s.path[0]],Vt=T.length?c[`ghost:${T[0]}`]:Ot;this.inAnchor={x:Ft+(Vt?Math.min(Vt.x,W.x)-30:O)*rt,y:zt+(Ot?Ot.y+Ot.h/2:Dt/2)*rt},this.seed=yt(`inside-${e}`);let Nt=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(W.x,W.y,W.w,W.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),bt);let ee=this.el("g",{class:"in-title"},bt);this.text(ee,W.x+22,40,l,this.T.title,""),this.text(ee,W.x+22,40+(l.length-1)*this.T.title.lh+28,g,this.T.role,"t-ink2");let Kt=[{x:W.x+14,y:8,w:Math.max(at(l[0],this.T.title),...g.map((M)=>at(M,this.T.role)))+20,h:f-30}];if(Nt){let M=Nt.toUpperCase(),P=at(M,this.T.lane)+16,D=this.text(bt,W.x+W.w-P-8,24,[M],this.T.lane,"t-caps t-ink3");D.setAttribute("letter-spacing","1.2"),D.classList.add("in-tag"),Kt.push({x:W.x+W.w-P-14,y:8,w:P+12,h:24})}let qt={};for(let[M,P]of Object.entries(c))if(Kt.push(ot(P,5)),r[M].kind==="member"||r[M].kind==="card"||r[M].kind==="heap")qt[M]=this.marksOf(M,P),Kt.push(...qt[M].map((D)=>ot(D,2)));let It=[],_t=[],jt=[...new Set(Object.values(c).flatMap((M)=>[M.x,M.x+M.w]))].sort((M,P)=>M-P);for(let M=0;M<jt.length-1;M++)if(jt[M+1]-jt[M]>30&&!Object.values(c).some((P)=>P.x<jt[M]+1&&P.x+P.w>jt[M+1]-1))It.push((jt[M]+jt[M+1])/2);It.push(O+14,it-14);let Ht=[...new Set(Object.values(c).flatMap((M)=>[M.y,M.y+M.h]))].sort((M,P)=>M-P);for(let M=0;M<Ht.length-1;M++)if(Ht[M+1]-Ht[M]>26&&!Object.values(c).some((P)=>P.y<Ht[M]+1&&P.y+P.h>Ht[M+1]-1))_t.push((Ht[M]+Ht[M+1])/2);_t.push(ut-14,f-11,V+14);let Yt=ts(c,It,_t,Kt.slice(0,Nt?2:1)),se=[],de=[...b].sort((M,P)=>M.tier-P.tier||P.nums.length-M.nums.length||P.strength-M.strength||(M.a.startsWith("ghost:")?1:0)-(P.a.startsWith("ghost:")?1:0)),$t=new Map;for(let M of de){let P=Yt(M.a,M.z,se);$t.set(M,P),se.push(P.pts)}es([...$t.values()]);let xe=this.el("g",{},bt),ke=this.el("g",{},bt),Pt=this.el("g",{},bt),Xt=this.el("g",{},bt);for(let[M,P]of Object.entries(c)){let D=r[M];if(D.kind==="member")this.drawMember(Pt,M,P,D.size,qt[M]);else if(D.kind==="card")this.drawCard(Pt,{id:M,...P,...D.card},qt[M]);else if(D.kind==="heap")this.drawHeap(Pt,M,P,D.lines,qt[M]);else if(D.kind==="sib")this.drawSib(Pt,M.slice(4),P,D.size);else if(D.kind==="ghost")this.drawGhost(xe,D.o,P,D.size)}let ne=Ae(Kt),ae=[...$t.values()].map((M)=>M.pts);for(let M of de){let P=$t.get(M),D=M.nums.length>0,G=M.a.startsWith("ghost:")||M.z.startsWith("ghost:"),F=M.tier===2,Y=this.el("g",{class:`edge${D?" lit":""}${F?" faint":""}`,"data-a":M.a,"data-b":M.z},ke);this.el("path",{d:this.arrowPath(P.pts),class:"hit"},Y);let X=D?"k-marker":F||M.strength===0?"k-ink3":M.strength===1||G?"k-ink2":"k-ink";if(this.seed=yt(`edge-${M.a}-${M.z}`),this.drawArrow(Y,P.pts,D?2.6:M.strength===0?1.5:1.9,D?null:M.strength===0?[2,6]:M.strength===1?[9,7]:null,M.strength===2||D?"fill":"open",X,X.replace("k-","fh-")),M.back)this.drawArrow(Y,[...P.pts].reverse().slice(0,2),1.4,null,"open",X,X.replace("k-","fh-"));if(!M.size)continue;let v=ne(M.size,P.pts,ae.filter((z)=>z!==P.pts));if(!v)continue;let R=this.el("g",{class:`elab${D?" lit":""}${F?" faint":""}`,"data-a":M.a,"data-b":M.z},Xt);if(v.leader)this.R("k-ink3",this.rc.line(v.leader[0][0],v.leader[0][1],v.leader[1][0],v.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),R);this.drawRows(R,v.r,M.size,D?"spine":"plain"),this.el("title",{},R).textContent=M.flows.map((z)=>z.label).filter(Boolean).join("; ")}for(let M of this.B.callouts||[]){let P=lt(M.text,170,this.T.note),D=Math.max(...P.map((z)=>at(z,this.T.note)))+24,G=P.length*this.T.note.lh+18,F=null;if(M.link){let z=de.find((_)=>_.a===M.link[0]&&_.z===M.link[1]||_.a===M.link[1]&&_.z===M.link[0]),A=z&&ne({w:D,h:G},$t.get(z).pts,ae);if(A&&A.leader)this.R("k-ink3",this.rc.line(A.leader[0][0],A.leader[0][1],A.leader[1][0],A.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),Xt);F=A&&A.r}else{let z=c[M.source]||(M.block===e?c[s.path[0]]:null);if(!z)continue;F=ne.around({w:D,h:G},z,ae,W)}if(!F)continue;this.drawSticky(Xt,F,P,M.text);let Y=Ft+(F.x-30)*rt,X=zt+(F.y-30)*rt,v=Math.max(this.inBox.x+this.inBox.w,Ft+(F.x+F.w+30)*rt),R=Math.max(this.inBox.y+this.inBox.h,zt+(F.y+F.h+30)*rt);this.inBox={x:Math.min(this.inBox.x,Y),y:Math.min(this.inBox.y,X),w:0,h:0},this.inBox.w=v-this.inBox.x,this.inBox.h=R-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,Y)}}sibSize(t){let e=this.K[t],s=lt(e.name,200,this.T.member),n=lt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=yt(`note-${n}`);let a=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:yt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),a),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),a),this.text(a,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),a}contentsCard(t){let e=t.holds.map((o)=>{let i=lt(o.text,340,this.T.hold),c=o.note?lt(o.note,340,this.T.small):[];return{h:o,what:i,sub:c,height:i.length*this.T.hold.lh+c.length*this.T.small.lh+14}}),s=lt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((o,i)=>o+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let a=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),a),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let o=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,o+9,i.h.sealed);this.text(n,e.x+40,o+13,i.what,this.T.hold,"");let c=o+13+(i.what.length-1)*this.T.hold.lh;for(let r of i.sub)c+=this.T.small.lh,this.text(n,e.x+40,c,[r],this.T.small,"t-ink3");o+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((a)=>{if(a.dataset.a===e||a.dataset.b===e)a.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,a){let o=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${o.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let c=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c);let r=o.status!=="live",d=o.type==="actor",h=o.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=yt(`member-${e}`),h==="pool")for(let p of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+p,s.y-p,s.w,s.h,this.O({strokeWidth:1.2})),i);let l=this.memberPath(h,s),g=this.O({strokeWidth:2,...r||d?{strokeLineDash:[7,6]}:{}});if(h==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:l},i),this.R(d?"k-ink2":"k-ink",this.rc.path(l,g),i),h==="queue")for(let p of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*p,s.y,s.x+s.w*p,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(h==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(h==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(o.type==="store")this.storeGlyph(o.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(h,i,s.x+32,s.y+38,40,"k-ink2");let f=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,f,n.name,this.T.member,""),f+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,f,n.role,this.T.mrole,"t-ink2");if(r)this.pill(i,s.x+62,s.y+s.h-26,o.status,"warn");this.drawMarks(i,e,a||[]),this.hoverEdges(i,e),i.addEventListener("click",(p)=>{if(this.dragMoved)return;p.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(p)=>{if(p.key==="Enter")p.preventDefault(),p.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,a){let o=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${o.label}, inside the process`},t);this.seed=yt(`heap-${e}`);let c=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,a||[]),this.hoverEdges(i,e),i.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(r)=>{if(r.key==="Enter")r.preventDefault(),r.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let a=this.K[e],o=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${a.name}, in the same process`},t);this.seed=yt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},o),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),o),this.text(o,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(o,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),a.members.filter((c)=>this.items[c]&&this.items[c].type==="component").slice(0,5).forEach((c,r)=>this.glyph((this.shapeOf(c)||{}).shape||"module",o,s.x+26+r*40,s.y+s.h-22,26,"k-ink3")),o.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.goTo(e)}),o.addEventListener("keydown",(c)=>{if(c.key==="Enter"||c.key===" ")c.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let a=this.K[e],o=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${a.name}`},t);this.seed=yt(`ghost-${e}`);let i=this.doodle(),c={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},o),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),o),i.person(o,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),o),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),o);else if(n.sil==="chip")this.outline("chip",o,{x:s.x,y:s.y,w:s.w,h:s.h-9},c);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,o,s,c);else if(this.outline("key",o,s,{...c,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(o,s.x+14,s.y+s.h/2,0.3);this.text(o,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),o.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.goTo(e)}),o.addEventListener("keydown",(r)=>{if(r.key==="Enter"||r.key===" ")r.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,a=!this.o.dialog&&gn();if(this.root.classList.toggle("printing",a),!this.o.dialog&&!a&&!this.o.fill&&!this.o.noCompact){let o=this.maxH(),i=this.sizeOf(e,!1,!1);s=Math.min(t/i.w,o/i.h)<0.84;let c=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let r=this.sizeOf("wide",!0,!1);if(Math.min(t/r.w,o/r.h)<c)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1).w<c}if(!s&&e==="tall")n=t/this.sizeOf("tall",!1,!1).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n)!==this.key)this.lay(e,s,n);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(a);if(cancelAnimationFrame(this.anim),this.setVB(a?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s){return`${this.rev}|${t}|${as}|${e}|${s}`}lay(t,e,s){this.key=this.layoutKey(t,e,s),this.st.layout=t,this.st.stack=s,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s){let n=this.layoutKey(t,e,s);if(!this.full[n]){if(n!==this.key)this.lay(t,e,s);let a=this.margin(e,s);this.full[n]={w:this.G.ext.w+a*2,h:this.G.ext.h+a*2}}return this.full[n]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let c=this.st.shape&&this.inBox?null:this.extentBox(),r=c?c.w+e*2:this.inBox.w*1.06,d=c?c.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(r)} / ${Math.round(d)}`,this.canvas.style.height="auto";return}let s=this.G.ext,n=s.w+e*2,a=s.h+e*2;this.canvas.style.aspectRatio="";let o=this.canvas.getBoundingClientRect().width,i=this.o.compact?o/n:Math.max(o/n,0.84);this.canvas.style.height=`${Math.round(this.o.fill?this.maxH():Math.min(this.maxH(),a*i,a*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,a=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-a/2,w:n,h:a}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,a=n?this.union([this.G.ext,n]):this.G.ext,o={x:a.x-s,y:a.y-s,w:a.w+s*2,h:a.h+s*2},i=Math.min(1.25,t.width/o.w,t.height/o.h);if(i>=0.84)return this.center(o,i);let c=this.st.layout==="tall",r=this.G.thesis,d=ot(this.union([...Object.values(this.G.box),...this.G.frames.map((u)=>u.rect),...r.lines.length?[{x:r.x,y:r.y,w:Math.max(...r.lines.map((u)=>at(u,this.ty.thesis))),h:r.lines.length*this.ty.thesis.lh}]:[]]),s),h=t.width/o.w>=0.84?o:d,l=c?Math.min(t.width/h.w,Math.max(0.84,t.height/o.h),1.25):0.84,g=t.width/l,f=t.height/l;if(n&&(n.w+s*2>g||n.h+s*2>f))return this.fitAspect(ot(n,s));let p=(u,m,w)=>w<m?(m+w)/2:Rt(u,m,w),b=o.w<=g?o.x+o.w/2-g/2:p(o.x+o.w/2-g/2,d.x+d.w-g,d.x);return{x:c&&!n?b:p(n?n.x+n.w/2-g/2:o.x,o.x,o.x+o.w-g),y:p(n?n.y+n.h/2-f/2:o.y,o.y,o.y+o.h-f),w:g,h:f}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let a=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(a,1.25));let o=18/this.ty.name.size;if(a>=o)return this.center(n,Math.min(a,1.25));let i=Math.min(1,Math.max(o,t.width/n.w,t.height/n.h)),c=t.width/i,r=t.height/i;return{x:n.w>c?n.x:n.x-(c-n.w)/2,y:n.h>r?n.y:n.y-(r-n.h)/2,w:c,h:r}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:a,w:o,h:i}=t;if(o/i>s){let c=o/s;a-=(c-i)/2,i=c}else{let c=i*s;n-=(c-o)/2,o=c}return{x:n,y:a,w:o,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,a=t.w*n,o=t.h*n,i=this.inBox,c=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-c<o*0.75?c:Rt(this.inAnchor.y-o*0.42,c,i.y+i.h*1.03-o),w:a,h:o}}setVB(t){if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let e=this.canvas.getBoundingClientRect().width;if(e)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/e)})`);let s=this.st.shape&&this.inBox?this.inBox:this.G.ext,n={fl:s.x<t.x-4,ft:s.y<t.y-4,fr:s.x+s.w>t.x+t.w+4,fb:s.y+s.h>t.y+t.h+4};for(let[a,o]of Object.entries(n))this.svg.style.setProperty(`--${a}`,o?a==="fl"||a==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(n).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),a=e||520,o=(c)=>c<0.5?4*c*c*c:1-Math.pow(-2*c+2,3)/2,i=(c)=>{let r=Math.min(1,(c-n)/a),d=o(r);if(this.setVB({x:s.x+(t.x-s.x)*d,y:s.y+(t.y-s.y)*d,w:s.w+(t.w-s.w)*d,h:s.h+(t.h-s.h)*d}),r<1)this.anim=requestAnimationFrame(i)};this.anim=requestAnimationFrame(i)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,c)=>{let r=this.canvas.getBoundingClientRect(),d=this.st.vb;return[d.x+(i-r.left)/r.width*d.w,d.y+(c-r.top)/r.height*d.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e)}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let c=this.canvas.getBoundingClientRect(),r=s.vb.w/c.width;if(e.size===1){let[d,h]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],l=i.clientX-d,g=i.clientY-h;if(Math.hypot(l,g)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)cancelAnimationFrame(this.anim),this.setVB({...s.vb,x:s.vb.x-l*r,y:s.vb.y-g*r})}else if(e.size===2&&s.pts.size===2){let[d,h]=[...e.values()],[l,g]=[...s.pts.values()],f=Math.hypot(l[0]-g[0],l[1]-g[1])/Math.max(Math.hypot(d[0]-h[0],d[1]-h[1]),1),p=(l[0]+g[0])/2,b=(l[1]+g[1])/2,u=s.vb.x+(p-c.left)*r,m=s.vb.y+(b-c.top)*r;this.dragMoved=!0,this.setVB({x:u-(u-s.vb.x)*f,y:m-(m-s.vb.y)*f,w:s.vb.w*f,h:s.vb.h*f})}});let a=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e)}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",a),t.addEventListener("pointercancel",a),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;i.preventDefault(),cancelAnimationFrame(this.anim);let c=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[r,d]=n(i.clientX,i.clientY),h=this.st.vb;this.setVB({x:r-(r-h.x)*c,y:d-(d-h.y)*c,w:h.w*c,h:h.h*c}),this.zoomed(r,d)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let o=(i)=>{let c=this.st.vb,r=c.x+c.w/2,d=c.y+c.h/2;this.animateTo({x:r-c.w*i/2,y:d-c.h*i/2,w:c.w*i,h:c.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let c=i.target.closest("button")&&i.target.closest("button").dataset.z;if(c==="open"){this.o.onOpen(this.view());return}if(c==="close"){this.o.onClose();return}if(!c||!this.st.vb)return;if(c==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else o(c==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([a,o])=>this.openable(a)&&t>=o.x&&t<=o.x+o.w&&e>=o.y&&e<=o.y+o.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G)this.animateTo(this.home());if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let a=!n&&t.block&&this.K[t.block]?t.block:null;if(a!==this.st.sel)this.st.sel=a,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape)this.animateTo(this.home());if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((a)=>({id:a.id,label:a.label,tone:this.pathTone(a),title:a.title})),n=(a,o)=>`<button type="button" class="smap-chip${a.tone?` ${a.tone}`:""}" data-s="${ht(a.id||"")}"${o==null?"":` aria-pressed="${o}"`}${a.title?` title="${ht(a.title)}"`:""}>${ht(a.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((a)=>n(a,String((a.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((a)=>n(a)).join("")}`,t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(a.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((a)=>a.addEventListener("click",()=>this.o.onOpen({story:a.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=ht(e?e.here():"Whole system"),a=s.map((o,i)=>`<button type="button" data-up="${i}">${ht(o)}</button>`);if(!this.st.shape)a.push(`<b>${n}</b>`);else{let o=ht(this.K[this.st.shape].name);if(a.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${o}</button>`:`<b>${o}</b>`),this.st.part)a.push(`<b>${ht(this.labelOf(this.st.part))}</b>`)}t.innerHTML=a.join(" › "),t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(o.dataset.up)e.up(Number(o.dataset.up));else if(o.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(d)=>`<ol>${d.map((h,l)=>`<li class="${h.risk?"risk":h.stop?"stop":""}"><span class="n">${l+1}</span>${ht(h.say)}${h.waitsFor?` (waits for step ${h.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let d=this.st.part?this.shapeOf(s):null,h=this.st.part?this.labelOf(s):this.K[s].name,l=this.st.part?d?d.role:"":this.K[s].role,g=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${ht(h)}</b>${l?` · ${ht(l)}`:""}${g?`. ${ht(g)}`:""}`;let f=this.o.nav&&this.o.nav.deeper(s);if(f)n+=` <button type="button" class="smap-deeper" data-down="${ht(s)}">${ht(f)} ›</button>`}else if(t)n=`<b>${ht(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((h)=>h.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let a=this.B.spine.steps,o=!s&&t?t.id:null,i=(d)=>d.label&&d.title&&d.label!==d.title?`${d.label}: ${d.title}`:d.title||d.label,c=this.B.paths.filter((d)=>d.steps.length&&d.id!==o).map((d)=>`<div class="smap-storyline" data-story="${ht(d.id)}">${d.tone?`<span class="smap-story-dot ${ht(d.tone)}"></span>`:""}<b>${ht(i(d))}</b> ${e(d.steps)}</div>`).join("");this.readout.innerHTML=`${n}${a.length?`<div class="smap-pathline"><b>${ht(this.B.spine.title)}</b> ${e(a)}</div>`:""}${c}`;let r=this.readout.querySelector(".smap-deeper");if(r)r.addEventListener("click",()=>this.o.nav.down(r.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await oe(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,a=t?".inside-art":".overview",o=(b)=>[...e.querySelectorAll(b.split(",").map((u)=>`${a} ${u.trim()}`).join(", "))],i=(b,u)=>{let m=b.getBoundingClientRect();return{x:m.x+u,y:m.y+u,w:m.width-2*u,h:m.height-2*u}},c=(b,u)=>b.w>0&&b.h>0&&u.w>0&&u.h>0&&b.x<u.x+u.w&&u.x<b.x+b.w&&b.y<u.y+u.h&&u.y<b.y+b.h,r=(b)=>Number(b.getAttribute("font-size"))*b.getScreenCTM().a,d=(b)=>Math.min(99,...o(b).filter((u)=>u.textContent.trim()).map(r)),h=t?[...o(".part > rect.paper, .part > rect.paper2").map((b)=>[`part "${this.labelOf(b.parentNode.dataset.part)}"`,i(b,1)]),...o(".ghostcard > rect.paper, .sibcard > rect.paper").map((b)=>[b.parentNode.getAttribute("aria-label"),i(b,1)]),...o(".in-title text, .in-tag").map((b)=>["the title",i(b,1)])]:[...o(".block").map((b)=>{let u=b.querySelector("rect.hit").getBoundingClientRect(),m=12*n;return[`block "${this.nameOf(b.dataset.block)}"`,{x:u.x+m,y:u.y+m,w:u.width-2*m,h:u.height-2*m}]}),...o(".thesis text, .lanes text").map((b)=>[`the title "${b.textContent.slice(0,24)}"`,i(b,1)])];for(let b of o(".bd, .bub"))h.push([b.classList.contains("bd")?"a badge":"a question badge",i(b,1)]);let l=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",g=[];for(let b of o(".note"))g.push({el:b,r:i(b,4),say:b.textContent.slice(0,32)});for(let b of o(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!b.textContent.trim())continue;g.push({el:b.closest(l.split(",").map((u)=>`${a} ${u.trim()}`).join(", ")),r:i(b,1),say:b.textContent.slice(0,32)})}let f=[];g.forEach((b,u)=>{for(let[m,w]of h)if(c(b.r,w))f.push(`label "${b.say}" overlaps ${m}`);for(let m=u+1;m<g.length;m++)if(g[m].el!==b.el&&c(b.r,g[m].r))f.push(`labels "${b.say}" and "${g[m].say}" overlap`)});let p=t?{note:d(".note text"),part:d(".part > text"),edge:d(".elab text:not(.t-paper)")}:{note:d(".note text"),step:d(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:d(".block > text")};return{clash:[...new Set(f)],font:p,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((f,p)=>[f,p])),n=(f)=>{for(let p=f;p&&p!==t;p=p.parentNode){let b=getComputedStyle(p);if(b.display==="none"||b.visibility==="hidden"||Number(b.opacity)<0.35)return!1}return!0},a=(f)=>{if(!f.startsWith("rgb"))return 0;let p=f.slice(f.indexOf("(")+1,f.indexOf(")")).split(",").map(Number);return p.length===4?p[3]:1},o=(f)=>{let p=f.getBoundingClientRect();return{x:p.x,y:p.y,w:p.width,h:p.height}},i=(f,p)=>Math.max(0,Math.min(f.x+f.w,p.x+p.w)-Math.max(f.x,p.x))*Math.max(0,Math.min(f.y+f.h,p.y+p.h)-Math.max(f.y,p.y)),c=o(t),r=(f)=>f.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||f.parentNode,d=e.filter((f)=>f.tagName==="text"&&f.textContent.trim()&&n(f)).map((f)=>({t:f,r:o(f),i:s.get(f),u:r(f)})).filter((f)=>f.r.w>1&&i(f.r,c)>0),h=e.filter((f)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(f.tagName)&&n(f)).map((f)=>{let p=getComputedStyle(f);return{e:f,r:o(f),i:s.get(f),fill:p.fill!=="none"&&!p.fill.startsWith("url(")&&a(p.fill)*Number(p.fillOpacity)>=0.6,stroke:p.stroke!=="none"&&a(p.stroke)*Number(p.strokeOpacity)>=0.3&&parseFloat(p.strokeWidth)>0.4}}).filter((f)=>f.fill||f.stroke),l=[];for(let f of d)for(let p of h){if(p.i<=f.i||f.u.contains(p.e))continue;let b=i(f.r,p.r);if(!b)continue;let u=f.t.textContent.slice(0,32);if(p.fill){if(b>6&&b/(f.r.w*f.r.h)>0.04)l.push(`a shape is drawn over "${u}"`);continue}let m=p.e.getScreenCTM().inverse(),w=0;for(let S=f.r.y+2;S<f.r.y+f.r.h-1;S+=2.5)for(let L=f.r.x+1;L<f.r.x+f.r.w-1;L+=2.5)if(p.e.isPointInStroke(new DOMPoint(L,S).matrixTransform(m)))w++;if(w>=3)l.push(`a line is drawn through "${u}"`)}let g=[...t.querySelectorAll(".note")].filter(n).map((f)=>[f.textContent.slice(0,32),o(f)]);for(let f of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(f)||getComputedStyle(f).fill!=="none")continue;let p=f.getTotalLength(),b=f.getScreenCTM();for(let[u,m]of g){let w=0;for(let S=0;S<=p;S+=4){let L=f.getPointAtLength(S).matrixTransform(b);if(L.x>m.x+2&&L.x<m.x+m.w-2&&L.y>m.y+2&&L.y<m.y+m.h-2)w++}if(w>=3)l.push(`an arrow runs under the sticky note "${u}"`)}}return[...new Set(l)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==un(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),a=n.getTotalLength(),o=[];for(let i=0;i<=a;i+=3)o.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:o}}),e=[];return t.forEach((s,n)=>{for(let a of t.slice(n+1))if(s.pts.filter((i)=>a.pts.some((c)=>Math.hypot(i.x-c.x,i.y-c.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,a.n)} and ${Math.max(s.n,a.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(a)=>a.getClientRects().length&&!a.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((a)=>a.textContent.trim()&&t(a)).map((a)=>[a,ot(this.boxOf(a),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((a)=>[a,ot(this.boxOf(a.querySelector("rect.hit")),-10)]),n=[];for(let a of this.svg.querySelectorAll(".overview .lead")){if(!t(a))continue;let o=a.parentNode,i=a.querySelector("path"),c=i.getTotalLength(),r=[];for(let l=0;l<=c;l+=2)r.push(i.getPointAtLength(l));let d=o.textContent.trim().slice(0,32),h=(l)=>r.filter((g)=>g.x>l.x&&g.x<l.x+l.w&&g.y>l.y&&g.y<l.y+l.h).length>=2;for(let[l,g]of s)if(h(g))n.push(`the leader to "${d}" runs through block "${this.nameOf(l.dataset.block)}"`);for(let[l,g]of e)if(!o.contains(l)&&!l.closest(".block")&&h(g))n.push(`the leader to "${d}" runs through "${l.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(o)=>o.left<t.left-2||o.right>t.right+2||!e&&(o.top<t.top-2||o.bottom>t.bottom+2);for(let o of this.svg.querySelectorAll(".overview .block"))if(n(o.getBoundingClientRect()))s.push(`block "${this.nameOf(o.dataset.block)}" is off screen when the map opens`);for(let o of this.svg.querySelectorAll(".overview > g > .frame"))if(n(o.getBoundingClientRect()))s.push(`group "${this.F[o.dataset.frame].label}" is off screen when the map opens`);let a=this.svg.querySelector(".overview .thesis");if(a&&n(a.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,c)=>s.push({view:t,rule:i,text:c}),a=!!this.st.shape,o=this.clashes(a);for(let i of o.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,c=a?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[r,d]of Object.entries(c))if(o.font[r]<d)n("font",`${r} text renders at ${o.font[r].toFixed(1)} px, want at least ${d}`)}if(a)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!a)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,a,o)=>{a(),await oe(2),e.push(...this.check(`${t}${n}`,o))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((a)=>a.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await oe(2),e}destroy(){this.gone=!0,ze.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function os(t,e,s){if(kn(t),s.font!==!1&&s.skin!=="clean")yn();let n=null,a=null,o=null,i=null,c=null,r=[],d,h=new Promise((m)=>{d=m}),l=(m)=>{if(s.onState)s.onState(m)},g=()=>{if(o&&o.open)o.close()},f=async(m)=>{if(!o)o=document.createElement("dialog"),o.className="smap-dialog",o.addEventListener("cancel",(w)=>{if(w.preventDefault(),!a.escape())g()}),t.append(o);if(o.setAttribute("aria-label",i.thesis),!o.open)o.showModal();if(!a)a=new Oe(o,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:m,onState:(w)=>{if(n.mode)n.want=w;l(w)},onOpen:()=>{},onClose:g});else a.refresh(),a.show(m);return await a.ready,a},p=(m,w)=>{let S=JSON.stringify(m);if(S===c){if(w)u.show(w);return}if(c=S,r=je(m,{derived:s.derived}),r.length){if(n)n.destroy();if(a)a.destroy();if(o)o.remove();n=null,a=null,o=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${r.length===1?"a problem":`${r.length} problems`} to fix</b><ul>${r.map((L)=>`<li>${ht(L)}</li>`).join("")}</ul></div></div>`,d();return}if(i=$n(m),!n)t.replaceChildren(),n=new Oe(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:l,onOpen:(L)=>{f(L)},onClose:g}),n.ready.then(d);else n.setModel(i,w);if(a)a.setModel(i,w)},u={get problems(){return r},ready:h,update:p,show(m){if(o&&o.open)a.show(m);else if(n)n.show(m)},async reset(){if(g(),n)await n.reset()},audit:async(m={})=>{if(await h,r.length)return r.map((L)=>({view:"home",rule:"valid",text:L}));let w=n;w.root.classList.add("still"),await oe(2);let S=w.check("home",{home:!0,fit:!0});if(m.all){if(!w.o.compact)S.push(...await w.walk(""));else{let L=await f({});L.root.classList.add("still"),await L.reset(),S.push(...L.check("dialog home",{home:!0,fit:L.st.layout==="tall"}),...await L.walk("dialog ")),L.root.classList.remove("still"),g()}if(await w.reset(),ue=!0,w.refresh(),await oe(2),w.o.compact)S.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else S.push(...w.check("print",{}));ue=!1,w.refresh(),await oe(2)}return w.root.classList.remove("still"),S},destroy(){if(n)n.destroy();if(a)a.destroy();if(o)o.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=u,p(e),u}var is=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),rs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),cs=new Set(["memory","disk","bucket","keys","pages"]),ls=new Set(["sync","async","copy","control"]),Sn=new Set(["live","planned","retired"]),Ln=new Set(["zone","machine","process"]),Le=new Set(["store","log"]),En={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var Ut=(t)=>t.nodes||[];function Pe(t){let e={},s={},n={},a=(i,c,r)=>{for(let d of i)e[d.id]=d,s[d.id]=c,n[d.id]=r,a(Ut(d),d.id,r+1)};return a(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let c=[];for(let r=i;r!=null;r=s[r])c.unshift(r);return c}}}function Rn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let h of["name","title"])if(typeof t[h]!=="string"||!t[h].trim())e.push(`"${h}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(h,l)=>{if(typeof h!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(h))e.push(`${l}: id "${h}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[h])e.push(`id "${h}" is used by a ${s[h]} and a ${l}; ids are unique across the doc`);else s[h]=l};for(let h of t.groups||[])n(h.id,"group");let a=(h)=>{for(let l of h){n(l.id,"node");let g=`node "${l.id}"`;if(!l.name)e.push(`${g}: "name" is required`);if(!l.role)e.push(`${g}: "role" is required`);if(!is.has(l.kind))e.push(`${g}: "kind" is "${l.kind}", not one of ${[...is].join(", ")}`);if(l.shape!=null&&!rs.has(l.shape))e.push(`${g}: "shape" is "${l.shape}", not one of ${[...rs].join(", ")}`);if(l.status!=null&&!Sn.has(l.status))e.push(`${g}: "status" is "${l.status}", not live, planned or retired`);if(Le.has(l.kind)&&!cs.has(l.medium))e.push(`${g}: a ${l.kind} node needs "medium", one of ${[...cs].join(", ")}`);if(!Le.has(l.kind)){for(let f of["medium","tag","holds"])if(l[f]!=null)e.push(`${g}: only store and log nodes take "${f}"`)}if(l.shape==="store"&&!Le.has(l.kind))e.push(`${g}: the store shape belongs to store and log nodes`);a(Ut(l))}};a(t.nodes);for(let h of t.stories||[])n(h.id,"story");let{node:o}=Pe(t),i=Object.fromEntries((t.groups||[]).map((h)=>[h.id,h]));for(let h of t.groups||[]){if(!Ln.has(h.kind||"zone"))e.push(`group "${h.id}": "kind" is "${h.kind}", not zone, machine or process`);if((h.kind||"zone")==="process"&&(!i[h.in]||i[h.in].kind!=="machine"))e.push(`group "${h.id}": a process group needs "in" naming a machine group`);if((h.kind||"zone")!=="process"&&h.in!=null)e.push(`group "${h.id}": only a process group takes "in"`)}for(let h of Object.values(o))if(h.group!=null&&!i[h.group])e.push(`node "${h.id}": "group" names "${h.group}", which is not a group`);let c=(h,l)=>{if(!o[l])e.push(`${h} names "${l}", which is not a node`)};(t.edges||[]).forEach((h,l)=>{if(c(`edge ${l+1} "from"`,h.from),c(`edge ${l+1} "to"`,h.to),h.from===h.to)e.push(`edge ${l+1} joins "${h.from}" to itself`);if(h.kind!=null&&!ls.has(h.kind))e.push(`edge ${l+1}: "kind" is "${h.kind}", not one of ${[...ls].join(", ")}`)});let r=(h,l)=>l.forEach((g,f)=>{if(c(`${h} step ${f+1} "from"`,g.from),c(`${h} step ${f+1} "to"`,g.to),!g.say)e.push(`${h} step ${f+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');r("path",t.path.steps||[]),(t.path.steps||[]).forEach((h,l)=>{if(h.waitsFor!=null&&!(Number.isInteger(h.waitsFor)&&h.waitsFor>=1&&h.waitsFor<=l))e.push(`path step ${l+1}: "waitsFor" is ${h.waitsFor}, which is not an earlier step`)})}let d=new Set;for(let h of t.stories||[]){if(!h.label)e.push(`story "${h.id}": "label" is required`);else if(d.has(h.label))e.push(`story label "${h.label}" is used twice`);if(d.add(h.label),h.tone!=null&&!["ok","fail","pending"].includes(h.tone))e.push(`story "${h.id}": "tone" is "${h.tone}", not ok, fail or pending`);r(`story "${h.id}"`,h.steps||[]),(h.steps||[]).forEach((l,g)=>{if(l.mark!=null&&!["risk","stop"].includes(l.mark))e.push(`story "${h.id}" step ${g+1}: "mark" is "${l.mark}", not risk or stop`);if(l.waitsFor!=null)e.push(`story "${h.id}" step ${g+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((h,l)=>{if(h.on==null===(h.edge==null))e.push(`note ${l+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(h.on!=null)c(`note ${l+1} "on"`,h.on);if(h.edge!=null&&!(t.edges||[]).some((g)=>g.from===h.edge.from&&g.to===h.edge.to||g.from===h.edge.to&&g.to===h.edge.from))e.push(`note ${l+1}: no edge joins "${h.edge.from}" and "${h.edge.to}"`)}),t.start&&t.start.node!=null)c('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((h)=>h.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function He(t,e){let s=Pe(t),n=e==null?t.nodes:Ut(s.node[e]),a=e==null?[]:s.chain(e),o={},i={};for(let y of n){o[y.id]=y.id,i[y.id]=y.id;for(let x of Ut(y))o[x.id]=x.id,i[x.id]=y.id}let c={},r=(y)=>{if(Object.hasOwn(o,y))return[o[y],!1];let x=s.chain(y);if(a.every((E,T)=>x[T]===E))return[x.length>a.length+1?o[x[a.length+1]]:null,!1];let $=0;while($<x.length&&x[$]===a[$])$+=1;return[$===x.length?null:x[$],!0]},d=(y,x)=>{let[$,E]=r(y),[T,H]=r(x);if($==null||T==null||E&&H)return null;for(let[j,I]of[[$,E],[T,H]])if(I)c[j]=!0,i[j]=j;if(i[$]===i[T]&&$===i[$]!==(T===i[T]))$=$===i[$]?T:$,T=$;return[$,T]},h=[],l=new Set;for(let y of t.edges||[]){let x=d(y.from,y.to);if(!x||x[0]===x[1])continue;let $=y.kind||"sync",E=`${x[0]}|${x[1]}|${$}`;if(l.has(E))continue;l.add(E),h.push({from:x[0],to:x[1],...y.label?{label:y.label}:{},style:$})}let g=(y,x)=>{let $=[],E=[],T=null;return y.forEach((H)=>{let j=d(H.from,H.to);if(!j){T=null,E.push(null);return}let I=i[j[0]]===i[j[1]]?i[j[0]]:null;if(I&&T&&T.box===I){T.n+=1,Object.assign(T.step,{from:I,to:I,say:`${T.say} (and ${T.n-1} more)`}),E.push($.length);return}let K={from:j[0],to:j[1],say:H.say,...x(H)};$.push(K),E.push($.length),T=I?{box:I,step:K,say:H.say,n:1}:null}),{out:$,at:E}},f=t.path&&g(t.path.steps||[],()=>({}));if(f)f.out.forEach((y,x)=>{let $=t.path.steps.find((T,H)=>f.at[H]===x+1&&T.waitsFor!=null),E=$&&f.at[$.waitsFor-1];if(E&&E<=x&&i[y.from]!==i[y.to])y.waitsFor=E});let p=(t.stories||[]).map((y)=>({st:y,w:g(y.steps||[],(x)=>x.mark?{mark:x.mark}:{})})).filter((y)=>y.w.out.length),b=(y)=>{let x=Ut(y),$={id:y.id,kind:y.kind,name:y.name,role:y.role};if(y.group&&!c[y.id])$.group=y.group;if(Le.has(y.kind)){if($.medium=y.medium,y.tag)$.tag=y.tag;if(y.holds)$.contents=y.holds}for(let E of["about","critical","status","badges","lane"])if(y[E]!=null)$[E]=y[E];if(x.length)$.parts=x.map(u);return $},u=(y)=>{let x=y.shape||En[y.kind],$={id:y.id,shape:x,name:y.name,role:y.role};if(x==="store"){if($.medium=y.medium,y.tag)$.tag=y.tag}for(let E of["about","status","badges"])if(y[E]!=null)$[E]=y[E];return $},m=(y)=>{let x=s.node[y];return{id:y,kind:"external",name:x.name,role:x.role,...x.about?{about:x.about}:{},...x.status?{status:x.status}:{}}},w=[...n.map(b),...Object.keys(c).map(m)],S=new Set(w.map((y)=>y.group).filter(Boolean));for(let y of t.groups||[])if(S.has(y.id)&&y.kind==="process")S.add(y.in);let L=(t.groups||[]).filter((y)=>S.has(y.id)).map((y)=>({id:y.id,label:y.label,kind:y.kind||"zone",...y.in?{in:y.in}:{}})),C=[];for(let y of t.notes||[]){if(y.on!=null){if(o[y.on]===y.on)C.push({on:y.on,text:y.text});continue}let x=d(y.edge.from,y.edge.to);if(x&&x[0]!==x[1]&&h.some(($)=>$.from===x[0]&&$.to===x[1]||$.from===x[1]&&$.to===x[0]))C.push({link:{from:x[0],to:x[1]},text:y.text})}let B=e==null?null:s.node[e],W={title:B?B.claim||`${B.name}: ${B.role}`:t.title,blocks:w};if(L.length)W.groups=L;if(h.length)W.links=h;if(f&&f.out.length)W.path={title:t.path.title,steps:f.out};if(p.length)W.stories=p.map(({st:y,w:x})=>({id:y.id,label:y.label,...y.title?{title:y.title}:{},...y.tone?{tone:y.tone}:{},steps:x.out}));if(C.length)W.notes=C;if(t.lanes)W.lanes=t.lanes;return W}var Tn=String.raw`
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
`,Cn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Bn=()=>`<div class="arch-key" aria-label="Key">${Cn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,An=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),zn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Tn,(s?e:document.head).append(n)};function ds(t,e,s={}){zn(t);let n=e,a=null,o=[],i=null,c=s.state||{},r=c.focus??null,d=document.createElement("div");d.className="arch",t.replaceChildren(d);let h=(p)=>{if(s.onState)s.onState({...r!=null?{focus:r}:{},...p})},l=(p,b)=>{r=p,i.update(He(n,r),b||{}),h(b||{})},g={trail:()=>r==null?[]:[n.name,...a.chain(r).slice(0,-1).map((p)=>a.node[p].name)],here:()=>r==null?n.name:a.node[r].name,up:(p)=>{let b=a.chain(r),u=p===0?null:b[p-1];l(u,{block:b[p]})},deeper:(p)=>{let b=a.node[p];if(!b)return null;let u=r==null?a.depth[p]===1:a.parent[p]===r,m=r==null?a.depth[p]===2:a.parent[a.parent[p]]===r;if(u&&Ut(b).some((w)=>Ut(w).length))return`Zoom into ${b.name}`;if(m&&Ut(b).length)return`Zoom into ${b.name}`;if(!u&&!m)return`Go to ${b.name}`;return null},down:(p)=>{let b=r==null?a.depth[p]===1:a.parent[p]===r,u=r==null?a.depth[p]===2:a.parent[a.parent[p]]===r;if(b)l(p,{});else if(u)l(a.parent[p],{block:p});else l(a.parent[p],{block:p})}},f=()=>{if(o=Rn(n),o.length){if(i)i.destroy(),i=null;d.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${o.length===1?"a problem":`${o.length} problems`} to fix</b><ul>${o.map((m)=>`<li>${An(m)}</li>`).join("")}</ul></div>`;return}if(a=Pe(n),r!=null&&!a.node[r])r=null;let p=He(n,r),b=je(p,{derived:!0});if(b.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${b.join("; ")}`);if(i){i.update(p);return}d.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Bn()}`;let u={story:c.story,block:c.block,part:c.part};if(!s.state&&n.start){if(n.start.story)u.story=n.start.story;if(n.start.node){let m=a.parent[n.start.node];if(r=m==null?null:a.parent[m],u.block=m==null?n.start.node:m,m!=null)u.part=n.start.node}}i=os(d.querySelector(".arch-map"),He(n,r),{skin:"clean",nav:g,derived:!0,fill:s.fill,compact:s.compact,state:u,onState:h})};return f(),{get problems(){return o},get ready(){return i?i.ready:Promise.resolve()},update(p){n=p,f()},show(p){if(!i)return;let b=p.focus??null;if(b!==r)l(b,p);else i.show(p)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var On={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},jn=/(^|\.)slack\.com$/i,Hn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,hs=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function k(t){return String(t??"").replace(/[&<>"']/g,(e)=>On[e])}function Tt(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function fe(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function vt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function Ct(t){let e=vt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Qt(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let a=Math.floor(s/60),o=s%60;return o?`${a}h ${o}m`:`${a}h`}function Lt(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(hs.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!jn.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function ie(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(Hn.test(e))return e;if(hs.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function ps(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),a=e%60,o=String(a).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${o}`;return`${n}:${o}`}function Jt(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function J(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";return"plain"}function We(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function us(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let c=We(i);if(c)n.set(c,i)}let a=new Set,o=t.firstChild;for(let i of Array.from(e.childNodes)){let c=We(i),r=c?n.get(c)??null:o,h=r!==null&&!a.has(r)&&r.nodeType===i.nodeType&&r.nodeName===i.nodeName&&(Boolean(c)||!We(r))?r:i.cloneNode(!0);if(h!==o)t.insertBefore(h,o);if(a.add(h),h.nodeType===3){if(h.textContent!==i.textContent)h.textContent=i.textContent}else if(h.nodeType===1){let l=h,g=i,f=l.tagName==="DETAILS",p=l.tagName==="INPUT"||l.tagName==="TEXTAREA";for(let b of Array.from(l.attributes)){if(f&&b.name==="open")continue;if(p&&(b.name==="value"||b.name==="checked"))continue;if(!g.hasAttribute(b.name))l.removeAttribute(b.name)}for(let b of Array.from(g.attributes)){if(f&&b.name==="open")continue;if(p&&(b.name==="value"||b.name==="checked"))continue;if(l.getAttribute(b.name)!==b.value)l.setAttribute(b.name,b.value)}if(!l.hasAttribute("data-preserve")&&!p)us(l,g)}o=h.nextSibling}for(let i of s)if(!a.has(i))i.remove()}function fs(t,e){let s=document.createElement("template");s.innerHTML=e,us(t,s.content)}var Pn=`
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
`.trim();function ms(t){return t.replace(/<\/script/gi,"<\\/script")}function Wn(t){return`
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
`.trim()}var Dn="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:";function gs(t,e){let s=`${Pn}
${e.css??""}`,n=e.html??'<div id="app" data-kit-component="custom"></div>',a=e.code?`<script>${ms(e.code)}</script>`:"";return`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${Dn}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${s}</style></head><body>${n}<script>${ms(Wn(t))}</script>${a}</body></html>`}var bs=`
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
.cc-table-scroll tr.cc-row-tone.tone-good td { background: var(--cc-good-soft); }
.cc-table-scroll tr.cc-row-tone.tone-warn td { background: var(--cc-warn-soft); }
.cc-table-scroll tr.cc-row-tone.tone-bad td { background: var(--cc-bad-soft); }
.cc-table-scroll td.cc-cell-tone { font-weight: 600; }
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
  border: 1px solid var(--cc-line-strong);
  margin-top: 1px;
}
.cc-howto-num.tone-good { background: var(--cc-good-soft); color: var(--cc-good); border-color: #b9d9c5; }
.cc-howto-num.tone-working { background: var(--cc-accent-soft); color: var(--cc-accent); border-color: #b5cbe3; }
.cc-howto-num.tone-warn { background: var(--cc-warn-soft); color: var(--cc-warn); border-color: #ebd3a7; }
.cc-howto-num.tone-bad { background: var(--cc-bad-soft); color: var(--cc-bad); border-color: #e4b7b2; }
.cc-howto-body { display: grid; gap: 7px; min-width: 0; }
.cc-howto-head { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; min-width: 0; }
.cc-howto-head strong { font-size: 14px; color: var(--cc-ink); line-height: 1.35; }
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
.cc-checklist-detail { font-size: 12.5px; color: var(--cc-muted); line-height: 1.45; }

.cc-timeline { list-style: none; padding: 0 0 0 14px; border-left: 2px solid var(--cc-line); display: grid; gap: 12px; }
.cc-timeline li { position: relative; padding-left: 12px; display: grid; gap: 2px; }
.cc-timeline li::before { content: ""; position: absolute; left: -20px; top: 5px; width: 9px; height: 9px; border-radius: 50%; background: var(--cc-paper); box-shadow: inset 0 0 0 2px var(--cc-accent); }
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
  .cc-arch-host { --smap-max-h: 1600px; }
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
`.trim();var Fn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Ee(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function gt(t,e,s=""){let n=Lt(t);if(!n)return`<span${s?` class="${k(s)}"`:""}>${k(e)}</span>`;return`<button type="button" class="cc-link${s?` ${k(s)}`:""}" data-cc-open="${k(n)}">${k(e)}</button>`}function q(t){let e=[],s=(a)=>{return e.push(a),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(a,o)=>s(`<code>${k(o)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(a,o,i)=>{let c=o.startsWith("https://")||o.startsWith("#/")?o:`#/item/${encodeURIComponent(o)}`;return s(gt(c,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(a,o,i)=>s(gt(o,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(a,o)=>s(gt(o,Ee(o)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(a,o,i)=>s(gt(i,o))).replace(Fn,(a)=>s(gt(a,Ee(a))));return n=k(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(a,o)=>e[Number(o)]??"")}function ws(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function De(t,e){let s=t.map((a)=>`<th scope="col">${q(a)}</th>`).join(""),n=e.map((a)=>{let o=Array.isArray(a)?a:a.cells,i=!Array.isArray(a)&&a.tone?` class="cc-row-tone tone-${a.tone}"`:"",c=o.map((r)=>{if(typeof r==="string")return`<td>${q(r)}</td>`;return`<td${r.tone?` class="cc-cell-tone tone-${r.tone}"`:""}>${q(r.text)}</td>`}).join("");return`<tr${i}>${c}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function pt(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let a=e[n];if(!a.trim()){n++;continue}if(a.match(/^\s*```([^\s]*)/)){let r=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))r.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${k(r.join(`
`))}</code></pre>`);continue}let i=a.match(/^(#{1,4})\s+(.+)/);if(i){let r=Math.min(6,i[1].length+2);s.push(`<h${r} class="cc-md-h">${q(i[2])}</h${r}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(a)){s.push("<hr>"),n++;continue}if(a.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let r=ws(a),d=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())d.push(ws(e[n])),n++;s.push(De(r,d));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(a)){let r=/^\s*\d+\./.test(a),d=[];while(n<e.length&&(r?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let h=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(l,g)=>g.toLowerCase()==="x"?"✓ ":"○ ");d.push(`<li>${q(h)}</li>`),n++}s.push(`<${r?"ol":"ul"} class="cc-list">${d.join("")}</${r?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(a)){let r=[];while(n<e.length&&/^\s*>/.test(e[n]))r.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${q(r.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let c=[a];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))c.push(e[n]),n++;s.push(`<p>${q(c.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var re=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],xs=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Nn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function te(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),a=n==="json"||n==="jsonc",o="",i=0;for(let r of s.matchAll(Nn)){let d=r.index??0;if(d>i)o+=k(s.slice(i,d));let h=r[0];if(h.startsWith("//")||h.startsWith("#")||h.startsWith("--"))o+=`<span class="tok-com">${k(h)}</span>`;else if(h[0]==='"'||h[0]==="'"||h[0]==="`")o+=`<span class="tok-str">${k(h)}</span>`;else if(/^\d/.test(h))o+=`<span class="tok-num">${k(h)}</span>`;else if(!a&&(xs.has(h)||xs.has(h.toUpperCase())&&n==="sql"))o+=`<span class="tok-kw">${k(h)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(h)&&!a)o+=`<span class="tok-type">${k(h)}</span>`;else o+=k(h);i=d+h.length}if(i<s.length)o+=k(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${k(e)}</span></div>`:""}<pre class="cc-code"><code>${o}</code></pre></div>`}function In(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((l)=>({x:l.x,y:Number(l.y)||0,series:l.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",a=n==="area"?"area":n==="line"?"line":"bar",o=e.encoding??{},i=String(o.x?.field??"x"),c=String(o.y?.field??"y"),r=o.color?.field?String(o.color.field):void 0,h=(e.data?.values??[]).map((l)=>({x:typeof l[i]==="number"?l[i]:String(l[i]??""),y:Number(l[c])||0,series:r?String(l[r]??""):void 0}));return{chartType:a,data:h,xLabel:typeof o.x?.title==="string"?o.x.title:void 0,yLabel:typeof o.y?.title==="string"?o.y.title:void 0}}function ks(t){let{chartType:e,data:s,xLabel:n,yLabel:a}=In(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let o=Array.from(new Set(s.map((y)=>y.series??"value"))),i=Array.from(new Set(s.map((y)=>String(y.x)))),c=Math.max(1,...s.map((y)=>y.y)),r=Math.pow(10,Math.floor(Math.log10(c)))/2,d=Math.ceil(c/r)*r,h=560,l=240,g=48,f=18,p=o.length>1?30:16,b=n?44:30,u=h-g-f,m=l-p-b,w=[];for(let y=0;y<=4;y++){let x=d*y/4,$=p+m-x/d*m;w.push(`<line x1="${g}" y1="${$}" x2="${h-f}" y2="${$}" stroke="#ecefe9"/><text x="${g-8}" y="${$+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(x)?x:x.toFixed(1)}</text>`)}let S=[],L=[],C=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let y=u/i.length,x=Math.min(y*0.72,64*o.length),$=Math.max(6,x/o.length-2);i.forEach((E,T)=>{let H=g+T*y+y/2;if(T%C===0){let j=E.length>12?`${E.slice(0,11)}…`:E;L.push(`<text x="${H}" y="${l-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(j)}</text>`)}o.forEach((j,I)=>{let K=s.find((ut)=>String(ut.x)===E&&(ut.series??"value")===j);if(!K)return;let U=Math.max(0,K.y)/d*m,O=H-x/2+I*($+2),V=p+m-U,it=re[I%re.length];S.push(`<rect x="${O}" y="${V}" width="${$}" height="${U}" rx="3" fill="${it}"><title>${k(`${E}: ${K.y}`)}</title></rect>`)})})}else{let y=(x)=>i.length===1?g+u/2:g+x/(i.length-1)*u;i.forEach((x,$)=>{if($%C===0||$===i.length-1){let E=x.length>12?`${x.slice(0,11)}…`:x;L.push(`<text x="${y($)}" y="${l-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(E)}</text>`)}}),o.forEach((x,$)=>{let E=re[$%re.length],T=i.map((j,I)=>{let K=s.find((U)=>String(U.x)===j&&(U.series??"value")===x);return K?{x:y(I),y:p+m-Math.max(0,K.y)/d*m,cat:j,val:K.y}:null}).filter((j)=>j!==null);if(!T.length)return;let H=T.map((j,I)=>`${I===0?"M":"L"}${j.x},${j.y}`).join(" ");if(e==="area"){let j=p+m,I=`${H} L${T[T.length-1].x},${j} L${T[0].x},${j} Z`;S.push(`<path d="${I}" fill="${E}" fill-opacity="0.14"/>`)}S.push(`<path d="${H}" fill="none" stroke="${E}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let j of T)S.push(`<circle cx="${j.x}" cy="${j.y}" r="3.2" fill="${E}"><title>${k(`${j.cat}: ${j.val}`)}</title></circle>`)})}let B=o.length>1?o.map((y,x)=>`<rect x="${g+x*110}" y="8" width="10" height="10" rx="2" fill="${re[x%re.length]}"/><text x="${g+x*110+14}" y="17" font-size="10.5" fill="#424e46">${k(y)}</text>`).join(""):"",W=(n?`<text x="${g+u/2}" y="${l-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${k(n)}</text>`:"")+(a?`<text x="12" y="${p+m/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${p+m/2})">${k(a)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${h} ${l}" role="img" aria-label="Chart">${B}${w.join("")}<line x1="${g}" y1="${p+m}" x2="${h-f}" y2="${p+m}" stroke="#cfd8d1"/>${S.join("")}${L.join("")}${W}</svg>`}function Fe(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?ie(t.poster):null,a=n?"metadata":"auto",o=t.chapters?.length?[...t.chapters].sort((r,d)=>r.at-d.at):[],i=o.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${k(e)}">${o.map((r,d)=>`<button type="button" class="cc-chapter${d===0?" on":""}" data-cc-seek="${k(e)}" data-cc-at="${k(r.at)}" aria-pressed="${d===0?"true":"false"}"><time>${k(ps(r.at))}</time><span>${k(r.label)}</span></button>`).join("")}</nav>`:"",c=t.caption?`<figcaption>${q(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${k(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${a}" src="${k(s)}"${n?` poster="${k(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${k(t.alt)}"`:""} data-key="vid-${k(e)}" data-cc-video="${k(e)}" data-preserve></video></div>${i}${c}</figure>`}function ce(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${q(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${k(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${k(s)}" data-cc-zoom-alt="${k(t.alt)}"${t.caption?` data-cc-zoom-caption="${k(t.caption)}"`:""} aria-label="Inspect image: ${k(t.alt)}"><img class="cc-image" src="${k(s)}" alt="${k(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function ys(t,e){return Fe(t,e)}function vs(t,e){return ce(t,e)}function Ms(t){return`<div class="cc-prose">${pt(t.text)}</div>`}function Ss(t,e,s){if("beats"in t){if(!t.beats.length)return"";let a=Math.min(Math.max(0,s),t.beats.length-1),o=t.beats[a],i=t.beats.map((d,h)=>`<button type="button" class="cc-step-btn${h===a?" on":h<a?" seen":""}" data-cc-step="${k(e)}" data-index="${h}" aria-current="${h===a?"step":"false"}"><span class="cc-step-n">${h+1}</span><span>${k(d.label)}</span></button>`).join(""),c=a>0?`<button type="button" class="cc-btn ghost" data-cc-step="${k(e)}" data-index="${a-1}">‹ Back</button>`:"<span></span>",r=a<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${k(e)}" data-index="${a+1}">Next: ${k(t.beats[a+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${k(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${pt(o.text)}</div></div><div class="cc-step-foot">${c}${r}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${k(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((a)=>`<blockquote class="cc-quote">${q(a)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${q(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${q(t.matters)}</p></div>${n}</div>`}function Ls(t){let e=k(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${k(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${pt(t.text)}</div></div>`}function Es(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${k(t.title||"Risk to weigh")}</strong><div class="cc-prose">${pt(t.text)}</div></div></div>`}function Rs(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?te(s.code,s.language??""):"",a=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let c=i.match(/^([+-])\s+/);return`<li class="${c?c[1]==="+"?"plus":"minus":""}">${q(c?i.slice(c[0].length):i)}</li>`}).join("")}</ul>`:"",o=s.consequence?`<p class="cc-compare-text">${q(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${k(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${o}${n}${a}</article>`}).join("")}</div>`}function $s(t,e,s,n){let a=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${a}"><span class="cc-eyebrow">${k(e)}</span><div class="cc-prose">${pt(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${a}"><span class="cc-eyebrow">${k(t.label??e)}</span>${ce(t,s)}</div>`}function Ts(t,e="ba"){let s=`<div class="cc-ba">${$s(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${$s(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${q(t.caption)}</figcaption></figure>`}function Cs(t){return De(t.columns,t.rows)}function Bs(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,a)=>{let o=n.label===t.recommended,i=o?'<span class="cc-rec">Recommended</span>':"",c=n.detail?`<span class="cc-opt-detail">${q(n.detail)}</span>`:"",r=n.cost?`<span class="cc-opt-cost">${q(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${o?" recommended":""}" data-cc-answer="${k(t.card)}" data-cc-label="${k(n.label)}" data-key-idx="${a+1}"><span class="cc-choice-top"><strong>${k(n.label)}</strong><kbd>${a+1}</kbd></span>${i}${c}${r}</button>`;return`<div class="cc-choice static${o?" recommended":""}"><span class="cc-choice-top"><strong>${k(n.label)}</strong></span>${i}${c}${r}</div>`}).join("")}</div>`}function As(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((a)=>{let o=J(a.state),i=a.label?`<strong class="cc-status-item-label">${q(a.label)}</strong>`:"";return`<li class="cc-status-item tone-${o}"><span class="cc-dot tone-${o}" aria-hidden="true"></span><span class="cc-state-pill tone-${o}">${k(a.state)}</span><div class="cc-status-item-body">${i}<span>${q(a.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=J(e);return`<p class="cc-status-line tone-${s}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${k(e)}</strong><span>${q(t.text??"")}</span></p>`}var _n=8,zs=3;function me(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Os(t){return J(t)==="good"||me(t)}function qn(t){return vt(t.finished)??vt(t.started)??vt(t.queued)}function ge(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ne(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${Ct(t)}`}function js(t,e){let n=2*Math.PI*20,a=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${k(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${a.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function le(t,e,s,n,a,o){let i=J(t.state),c=vt(t.queued),r=vt(t.started),d=vt(t.finished),h=i==="working",l=Os(t.state),g=r??(l?d??c??e:c??e),f=d??(h?n:r??g),p=Math.max(e,Math.min(e+s,g)),b=Math.max(p,Math.min(e+s,f)),u=(p-e)/s*100,m=Math.max(2,(b-p)/s*100),w=Math.max(0,f-g),S=l?r!=null&&d!=null?Qt(Math.max(0,d-r)):"":r!=null?Qt(w):"queued",L="";if(c!=null&&r!=null&&r>c){let O=Math.max(e,c),V=(O-e)/s*100,it=Math.max(1,(p-O)/s*100);L=`<span class="cc-task-qbar" style="left:${V.toFixed(2)}%;width:${it.toFixed(2)}%" title="Queued ${k(Qt(r-c))}"></span>`}let C=Lt(t.href),B=C?`<button type="button" class="cc-link cc-task-title" data-cc-open="${k(C)}">${k(t.title)}</button>`:`<span class="cc-task-title">${k(t.title)}</span>`,W=a?`<span class="cc-task-role">${k(t.role)}</span>`:"",y=t.dollars!=null&&t.dollars>0?fe(t.dollars):"",x=[S,y].filter(Boolean).join(" · "),$=x?`<span class="cc-task-mobile-meta">${k(x)}</span>`:"",E='<span class="cc-muted">—</span>';if(t.record){let O=Lt(t.record.url??t.record.href),V=t.record.kind?`<em class="cc-rec-kind">${k(t.record.kind)}</em>`:"";E=O?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${k(O)}">${V}<span>${k(t.record.title)}</span></button>`:`<span class="cc-task-rec">${V}<span>${k(t.record.title)}</span></span>`}let T=t.reason||t.progress,H=T?`<div class="cc-task-note tone-${i}">${k(T)}</div>`:"",j=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${k(t.id)}"><summary>${Tt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((O)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${k(O.role)}</strong><span>${k(O.reason??O.status)}</span></li>`).join("")}</ul></details>`:"",I=(O)=>o?Ne(O):Ct(O),K=r!=null?d!=null?o&&ge(r)===ge(d)?`${Ne(r)}–${Ct(d)}`:`${I(r)}–${I(d)}`:l?I(r):`${I(r)}–now`:!l&&c!=null?`queued ${I(c)}`:"",U=K&&S?`${K} (${S})`:K||S;return`<div class="cc-task-row" data-key="task-${k(t.id)}" data-state="${k(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${B}
      </div>
      <div class="cc-task-sub">
        ${W}
        <span class="cc-state-pill tone-${i}">${k(t.state)}</span>
        ${$}
      </div>
      ${H}
      ${j}
    </div>
    <div class="cc-task-bar-col"${U?` title="${k(U)}"`:""}>
      <div class="cc-task-track">
        ${L}
        <span class="cc-task-bar tone-${i}${h?" live":""}" style="left:${u.toFixed(2)}%;width:${m.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${k(S)}</span>
    </div>
    <div class="cc-task-cost">${k(y)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${E}</div>
  </div>`}function Gn(t){let e=t.filter((d)=>J(d.state)==="good").length,s=t.filter((d)=>J(d.state)==="working").length,n=t.filter((d)=>J(d.state)==="warn").length,a=t.filter((d)=>J(d.state)==="bad").length,o=t.filter((d)=>me(d.state)).length,i=t.length-o,c=[];if(s)c.push(`<span class="cc-stat working"><strong>${s}</strong><small>working</small></span>`);if(n)c.push(`<span class="cc-stat warn"><strong>${n}</strong><small>held</small></span>`);if(a)c.push(`<span class="cc-stat bad"><strong>${a}</strong><small>failed</small></span>`);if(o)c.push(`<span class="cc-stat"><strong>${o}</strong><small>stopped</small></span>`);let r=t.map((d)=>{let h=J(d.state),l=Lt(d.href),g=l?gt(l,d.title,"cc-link"):`<span class="cc-checklist-title">${q(d.title)}</span>`,f=d.role?`<span class="cc-role">${k(d.role)}</span>`:"",p=d.detail?`<p class="cc-checklist-detail">${q(d.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${h}"><span class="cc-dot tone-${h}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${g}${f}</div>${p}</div><span class="cc-state-pill tone-${h}">${k(d.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-head">
      ${js(e,i)}
      <div class="cc-tasks-summary">
        <span class="cc-stat"><strong>${e} / ${i}</strong><small>tasks done</small></span>
        ${c.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${r}</ul>
  </div>`}function Hs(t,e,s){if(!e.length&&t.tasks?.length)return Gn(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((x)=>J(x.state)==="good").length,a=e.filter((x)=>J(x.state)==="working").length,o=e.filter((x)=>J(x.state)==="warn").length,i=e.filter((x)=>J(x.state)==="bad").length,c=e.filter((x)=>me(x.state)).length,r=e.length-c,d=e.reduce((x,$)=>x+($.dollars??0),0),h=[],l=[];for(let x of e){let $=vt(x.queued),E=vt(x.started),T=vt(x.finished);if($!=null)h.push($);if(E!=null)h.push(E);if(T!=null)l.push(T);else if(J(x.state)==="working")l.push(s);else if(E!=null)l.push(E)}let g=h.length?Math.min(...h):s-60000,f=l.length?Math.max(...l):s,p=Math.max(60000,f-g),b=g+p,u=ge(g)!==ge(b),m=null,w=null,S=[0,0.333,0.666,1].map((x,$)=>{let E=g+p*x,T;if($===3&&a>0&&Math.abs(b-s)<5000)T="now";else if(u){let j=ge(E);if(j!==m)m=j,T=Ne(E);else T=Ct(E)}else T=Ct(E);let H=T===w?"":T;return w=T,`<span>${k(H)}</span>`}),L=[`<span class="cc-stat"><strong>${k(fe(d))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${k(Qt(b-g))}</strong><small>elapsed</small></span>`,a?`<span class="cc-stat tone-working"><strong>${a}</strong><small>working</small></span>`:"",o?`<span class="cc-stat tone-warn"><strong>${o}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",c?`<span class="cc-stat tone-plain"><strong>${c}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),C=Array.from(new Set(e.map((x)=>x.role))),B=(t.groupByRole??!0)&&C.length>1,W=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${S.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,y;if(e.length<=_n)if(B)y=C.map((x)=>{let $=e.filter((j)=>j.role===x),E=$.filter((j)=>J(j.state)==="good").length,T=$.filter((j)=>!me(j.state)).length,H=$.map((j)=>le(j,g,p,s,!1,u)).join("");return`<div class="cc-swimlane" data-key="lane-${k(x)}"><div class="cc-swimlane-head"><strong>${k(x)}</strong><span>${E}/${T} done</span></div>${H}</div>`}).join("");else y=e.map((x)=>le(x,g,p,s,!0,u)).join("");else{let x=[],$=[];for(let H of e)if(Os(H.state))$.push(H);else x.push(H);let E="";if(x.length)if(B)E=C.filter((H)=>x.some((j)=>j.role===H)).map((H)=>{let j=e.filter((O)=>O.role===H),I=j.filter((O)=>J(O.state)==="good").length,K=j.filter((O)=>!me(O.state)).length,U=x.filter((O)=>O.role===H).map((O)=>le(O,g,p,s,!1,u)).join("");return`<div class="cc-swimlane" data-key="lane-${k(H)}"><div class="cc-swimlane-head"><strong>${k(H)}</strong><span>${I}/${K} done</span></div>${U}</div>`}).join("");else E=x.map((H)=>le(H,g,p,s,!0,u)).join("");let T="";if($.length){let H=$.map((O,V)=>({task:O,idx:V,at:qn(O)})).sort((O,V)=>{if(O.at!=null&&V.at!=null){if(O.at!==V.at)return V.at-O.at}else if(O.at!=null)return-1;else if(V.at!=null)return 1;return O.idx-V.idx}).map((O)=>O.task),j=H.slice(0,zs).map((O)=>le(O,g,p,s,!0,u)).join(""),I=H.slice(zs),K=I.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${I.length} more finished</summary><div class="cc-tasks-more-rows">${I.map((O)=>le(O,g,p,s,!0,u)).join("")}</div></details>`:"";T=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${x.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",c?`${c} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${j}${K}</div>`}y=`${E}${T}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${js(n,r)}<div class="cc-tasks-stats">${L}</div></div>
    ${W}
    <div class="cc-tasks-body">${y}</div>
  </div>`}function be(t,e,s){let n=`cc-card-${Jt(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function Vn(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function Kn(t,e="plain"){if(t==="plain"||t==="good"||t==="warn"||t==="bad"||t==="working")return t;return e}function Zt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Ps(t){let e=Zt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function Un(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function Qn(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Ws(t,e){if(!e.length)return"";let s=[...e].sort((o,i)=>Ps(o.state)-Ps(i.state)),n=s.map((o)=>{let i=Zt(o.state),c=o.url?gt(o.url,o.name):`<span>${k(o.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${c}</span><span class="cc-state-pill tone-${i}">${k(o.state)}</span></li>`}).join(""),a=s.some((o)=>Zt(o.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${k(t)}"${a?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function Zn(t,e,s){if(!e)return"";if(typeof e==="string"){let r={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[d,h]=r[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${h}">${k(d)}</span>`),""}if(Qn(e)){let r=e.items??[],d=e.total??r.length,h=e.passed??r.filter((b)=>Zt(b.state)==="good"||["skipped","neutral"].includes(b.state.toLowerCase())).length,l=e.failed??r.filter((b)=>Zt(b.state)==="bad").length,g=e.pending??r.filter((b)=>Zt(b.state)==="warn").length,f=l>0||e.state==="fail"?"bad":g>0||e.state==="pending"?"warn":d>0||e.state==="pass"?"good":"plain",p;if(d>0){let b=l>0?` · ${l} failed`:g>0?` · ${g} running`:"";p=`${h}/${d} checks${b}`}else{let b={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};p=e.state&&b[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${f}">${k(p)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${k(e.failing.join(", "))}</span>`);return Ws(t,r)}let n=Object.entries(e);if(!n.length)return"";let a=n.map(([r,d])=>({name:r,state:String(d)})),o=a.filter((r)=>Zt(r.state)==="good"||["skipped","neutral"].includes(r.state.toLowerCase())).length,c=a.some((r)=>Zt(r.state)==="bad")?"bad":o===a.length?"good":"warn";return s.push(`<span class="cc-fact tone-${c}">${o}/${a.length} checks</span>`),Ws(t,a)}function Yn(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,a]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${a}">${k(n)}</span>`);return}if(t.decision){let[n,a]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${a}">${k(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${q(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let a=Un(n.state),o=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${a}">${k(n.author)} · ${k(o)}</span>`)}}function Re(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Ds(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Fs(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function Xn(t,e){if(!t.media?.length)return"";let s=t.media.filter((o)=>o.kind==="video"),n=t.media.filter((o)=>o.kind==="image"),a=[];if(s.length){let o=s.map((i,c)=>Fe(i,`${e}-vid-${c}`)).join("");a.push(`<div class="cc-pr-videos">${o}</div>`)}if(n.length){let o=n.map((i,c)=>ce(i,`${e}-img-${c}`)).join("");a.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${o}</div>`)}if(!a.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${a.join("")}</section>`}function Jn(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((a,o)=>{let i=`${s}-diag-${o}`,c=a.title?`<span class="cc-eyebrow">${k(a.title)}</span>`:"",r=a.caption?`<figcaption>${q(a.caption)}</figcaption>`:"";if(a.arch)return e?.archMounts.push({key:i,doc:a.arch}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${k(i)}" data-preserve data-cc-arch-key="${k(i)}"></div>${r}</figure></div>`;let d=a.format??"mermaid";return e?.visualMounts?.push({key:i,format:d,source:a.source??""}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual" data-cc-visual="${k(d)}" data-cc-visual-key="${k(i)}">${te(a.source??"",d)}${r}</figure></div>`}).join("")}</section>`}var ta=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function ea(t){let e=t.sections;if(!e)return"";let s=[];for(let[a,o]of ta){let i=e[a];if(!i||!i.trim())continue;let c=a==="stored_data"?" highlight-warn":a==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${c}" data-pr-body="${k(a)}"><span class="cc-eyebrow">${k(o)}</span><div class="cc-prose">${pt(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${k(t.id)}"><summary>Full description</summary><div class="cc-prose">${pt(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${pt(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function sa(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Fs(e),n=e.items??[],a=n.length?`<ol class="cc-stack-list">${n.map((c,r)=>{let d=c.key??(c.number!=null?`#${c.number}`:""),h=c.url??c.href,l=d?h?gt(h,d):`<strong>${k(d)}</strong>`:"",g=c.title?`<span class="cc-stack-title">${k(c.title)}</span>`:"",f=c.head?`<code class="cc-head">${k(c.head.slice(0,7))}</code>`:"",p=c.status?`<span class="cc-state-pill tone-${J(c.status)}">${k(c.status)}</span>`:"";return`<li class="cc-stack-item${c.current?" current":""}"${c.current?' aria-current="step"':""}><span class="cc-stack-idx">${r+1}</span><span class="cc-stack-main">${l}${g}</span><span class="cc-stack-meta">${f}${p}</span></li>`}).join("")}</ol>`:"",o="";if(e.decides&&n.length){let c=n.filter((r)=>!r.current);if(c.length){let r=c.map((d)=>{let h=d.key??(d.number!=null?`#${d.number}`:d.title??"");return d.head?`${h} at ${d.head.slice(0,7)}`:h}).join(", ");o=`<p class="cc-stack-decides">One tap also decides ${k(r)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${k(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${k(s||"Stack")}</span></div>${i}${a}${o}</section>`}function Ns(t){return`<details class="cc-fold-inline" data-key="ask-${k(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${k(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function na(t){let e=t.card??t.id,s=t.options.map(Vn),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${q(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${q(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${pt(t.body)}</div>`:"",a=t.facts?.length?`<div class="cc-facts">${t.facts.map((d)=>`<span class="cc-fact">${k(d.label)}: ${q(d.value)}</span>`).join("")}</div>`:"",o=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${k(t.answered.label)}</strong>${t.answered.at?` · ${k(Ct(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),c=`<div class="cc-choices">${s.map((d,h)=>{let l=d.label===t.recommended;return`<button type="button" class="cc-choice${l?" recommended":""}" data-cc-answer="${k(e)}" data-cc-label="${k(d.label)}" data-key-idx="${h+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${k(d.label)}</strong><kbd>${h+1}</kbd></span>${l?'<span class="cc-rec">Recommended</span>':""}${d.detail?`<span class="cc-opt-detail">${q(d.detail)}</span>`:""}${d.cost?`<span class="cc-opt-cost">${q(d.cost)}</span>`:""}</button>`}).join("")}</div>`,r=t.href?gt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${k(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${r}</div>
    <h3 class="cc-card-title">${k(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${q(t.why)}</p>`:""}
    ${n}
    ${a}
    ${c}
    ${o}
    ${Ns(e)}
  </article>`}function aa(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((a)=>Boolean(a&&a.trim().toLowerCase()===s))}function Is(t,e,s="pr"){let n=t.card??t.id,a=t.options??[],o=t.key??Re(t.repo,t.number)??t.id,i=t.url??Ds(t.repo,t.number)??t.href,c=t.status?`<span class="cc-state-pill tone-${Kn(t.tone,J(t.status))}">${k(t.status)}</span>`:"",r=Fs(t.stack),d=r?`<span class="cc-pill">${k(r)}</span>`:"",h=[];if(t.branch&&t.base)h.push(`<code class="cc-pr-ref">${k(t.branch)} → ${k(t.base)}</code>`);else if(t.base)h.push(`<code class="cc-pr-ref">→ ${k(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)h.push(`<span class="cc-df-count"><b class="add">+${k(t.additions??0)}</b> <b class="del">−${k(t.deletions??0)}</b></span>`);if(t.head)h.push(`<code class="cc-head">${k(t.head.slice(0,7))}</code>`);let l=[];if(t.author)l.push(`<span class="cc-muted">by ${k(t.author)}</span>`);if(t.labels?.length)for(let V of t.labels)l.push(`<span class="cc-pill">${k(V)}</span>`);let g=l.length?`<div class="cc-pr-meta">${l.join("")}</div>`:"",f=t.headline??t.title,p=t.headline&&t.title&&t.headline!==t.title&&!aa(t,o)?`<p class="cc-card-why">${k(t.title)}</p>`:"",b=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${q(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${q(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${q(t.lead.downstream)}</p></div>`:""}</div>`:"",u=[];if(t.risk)u.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${pt(t.risk)}</div></div>`);if(t.blocker)u.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${pt(t.blocker)}</div></div>`);let m=u.length?`<div class="cc-pr-alerts">${u.join("")}</div>`:"",w=[],S=Zn(t.id,t.checks,w);Yn(t.review,w);let L=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(L!=null)w.push(`<span class="cc-fact">${k(Tt(L,"file"))}</span>`);let C=w.length?`<div class="cc-facts">${w.join("")}</div>`:"",B=Xn(t,`${s}-${t.id}`),W=Jn(t,e,`${s}-${t.id}`),y=ea(t),x=sa(t),$=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${k(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((V)=>`<li><code>${k(V)}</code></li>`).join("")}</ul></details>`:"",E=new Set(t.carried??[]),T=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!E.has(t.askedHead)),H=t.answered?.head,j=Boolean(t.answered&&!t.answered.error&&H&&t.head&&H!==t.head&&!E.has(H)),I=T?`<p class="cc-pr-stale">Asked at <code>${k(t.askedHead.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:j?`<p class="cc-pr-stale">Decided at <code>${k(H.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:"",K=Boolean(t.answered&&!t.answered.error&&!j),U=a.length?`<div class="cc-pr-picks">${a.map((V)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(V)?" primary":""}" data-cc-answer="${k(n)}" data-cc-label="${k(V)}"${t.head?` data-cc-head="${k(t.head)}"`:""}${K?" disabled":""}><span>${k(V)}</span></button>`}).join("")}</div>`:"",O=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${k(t.answered.label)}</strong>${H?` · <code>${k(H.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${k(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?gt(i,o):k(o)}</span>${c}${d}</div>
      ${h.length?`<div class="cc-pr-top-right">${h.join("")}</div>`:""}
    </div>
    ${g}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${k(f)}</h3>${p}</div>
    ${b}
    ${m}
    ${C}
    ${S}
    ${B}
    ${W}
    ${y}
    ${x}
    ${$}
    ${I}
    ${t.refused?`<p class="cc-error">${k(t.refused)}</p>`:""}
    ${U}
    ${O}
    ${t.card||a.length?Ns(n):""}
  </article>`}function Ie(t){let e=J(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=Lt(t.href??`#/item/${encodeURIComponent(t.id)}`),a=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${k(n)}"><span class="cc-dot tone-${e}"></span><span>${q(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${q(t.title)}</span></span>`,o=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${k(t.id)}"><summary>${Tt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((c)=>`<li><span class="cc-dot tone-bad"></span><strong>${k(c.role)}</strong><span>${k(c.reason??c.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${k(t.id)}"><summary>Full brief</summary><div class="cc-prose">${pt(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${k(t.id)}">
    <div class="cc-work-row-head">${a}<span class="cc-state-pill tone-${e}">${k(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${k(s)}</p>`:""}
    ${o}
    ${i}
  </div>`}function _s(t,e,s,n,a,o=null,i){let c=t.items?.length?new Set(t.items):null,r=s.filter((b)=>!c||c.has(b.id)||Boolean(o&&b.card&&c.has(b.card))),d=n.filter((b)=>!c||c.has(b.id)||c.has(b.key??"")||Boolean(o&&b.card&&c.has(b.card))),h=o?r.map((b,u)=>be(o,`${e}:cards:decision:${b.id}:${u}`,{...b,kind:"decision",card:b.card??b.id,blockKind:"cards"})):r.map(na),l=o?d.map((b,u)=>be(o,`${e}:cards:pr:${b.id}:${u}`,{...b,kind:"pr",card:b.card??b.id,blockKind:"cards"})):d.map((b,u)=>Is(b,i,`${e}:pr:${u}`)),g=new Set([...s.map((b)=>b.id),...n.map((b)=>b.id)]),f=a.filter((b)=>!g.has(b.id)&&(!c||c.has(b.id))).map(Ie),p=[...h,...l,...f];if(!p.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${p.join("")}</div>`}function _e(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function oa(t,e){let s=t.change??t.key??Re(t.repo,t.number),n=e.find((h)=>s!=null&&(h.id===s||h.key===s)||t.repo!=null&&t.number!=null&&h.repo===t.repo&&h.number===t.number);if(!n&&!_e(t))return null;let a=n?.repo??t.repo,o=n?.number??t.number,i=n?.key??t.key??Re(a,o)??t.change,c=n?.id??t.id??i??"pr",r=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,d=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:c,key:i,repo:a,number:o,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??c,headline:n?.headline??t.headline,url:n?.url??t.url??Ds(a,o),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:r,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:d,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function qs(t,e,s,n=null,a){let o=oa(t,s),i=t.change??t.key??Re(t.repo,t.number)??"change";if(n){let c=o?{...o,kind:"pr",card:o.card??o.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return be(n,`${e}:change:${c.id}`,c)}if(!o)return`<p class="cc-empty">Change ${k(i)} is not in the live rows.</p>`;return Is(o,a,e)}function Gs(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ie).join("")}</div>`}function Vs(t,e){if(t.steps?.length){let o=new Map(e.map((r)=>[r.id,r])),i=t.steps.map((r)=>{let d=r.items??r.orders??[];if(d.length){let p=d.map((w)=>o.get(w)).filter((w)=>Boolean(w)),b=p.filter((w)=>J(w.status)==="good").length,u=p.length||d.length,m=p.some((w)=>J(w.status)==="bad");return{label:r.label,total:u,done:b,bad:m,pct:u?Math.round(b/u*100):0,sub:`${b} of ${u}`,state:void 0}}if(r.total!=null&&r.total>0){let p=Math.min(r.done??0,r.total),b=r.state?J(r.state)==="bad":!1;return{label:r.label,total:r.total,done:p,bad:b,pct:Math.round(p/r.total*100),sub:r.text??`${p} of ${r.total}`,state:r.state}}let h=r.state??"waiting",l=J(h),g=l==="good"?1:0,f=l==="good"||l==="bad"?100:l==="working"?50:0;return{label:r.label,total:1,done:g,bad:l==="bad",pct:f,sub:r.text??h,state:h}}),c=i.findIndex((r)=>r.done<r.total);return`<ol class="cc-progress-steps">${i.map((r,d)=>{let h=r.state?J(r.state):null;return`<li class="${r.done===r.total&&r.total>0?"done":r.bad?"bad":h==="working"?"now":!r.state&&d===c?"now":""}"><i style="--done:${r.pct}%"></i><strong>${q(r.label)}</strong><small>${q(r.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((o)=>t.items.includes(o.id)):e,n=s.filter((o)=>J(o.status)==="good").length,a=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${a.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ie).join("")}</div>
  </div>`}function Ks(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((c,r)=>{let d=c.state?J(c.state):"plain",h=c.state?`<span class="cc-state-pill tone-${d}">${k(c.state)}</span>`:"",l=c.text?`<div class="cc-prose">${pt(c.text)}</div>`:"",g=c.image?`<div class="cc-howto-media">${ce(c.image,`${s}-step-${r}`)}</div>`:"";return`<li class="cc-howto-step tone-${d}"><span class="cc-howto-num tone-${d}" aria-hidden="true">${r+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${q(c.label)}</strong>${h}</div>${l}${g}</div></li>`}).join("")}</ol>`;let a=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let r=(i.items??i.orders??[]).map((f)=>a.get(f)??{id:f,title:f,status:"working"}),d=r.filter((f)=>J(f.status)==="good").length,h=r.length?Math.round(d/r.length*100):0,l=d===r.length&&r.length>0?"good":r.some((f)=>J(f.status)==="bad")?"bad":d>0?"warn":"plain",g=r.map((f)=>{let p=J(f.status),b=f.href??`#/item/${encodeURIComponent(f.id)}`;return`<li>${gt(b,f.title)}<span class="cc-state-pill tone-${p}">${k(f.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${l}"><div class="cc-path-head"><strong>${k(i.label)}</strong><span>${d} of ${r.length} done</span><i style="--done:${h}%"></i></div><ul>${g}</ul></li>`}).join("")}</ol>`}var ia={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},ra={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},ca=/^(\d{4})-(\d{2})-(\d{2})$/;function Qs(t){if(typeof t!=="string")return null;let e=t.trim().match(ca);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function la(t,e,s){let n=Qs(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let a=vt(t);if(a==null)return String(t);if(e)return`${new Date(a).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${Ct(a)}`;return Ct(a)}function Zs(t,e){let n=(!e.length&&t.events?.length?t.events.map((d,h)=>({id:`ev-${h}`,at:d.at,kind:d.kind??"",text:d.text,detail:d.detail,tone:d.tone,url:d.url,href:d.href})):e.map((d)=>({id:d.id,at:d.at,kind:d.kind,text:d.text,detail:d.detail,tone:void 0,url:d.url,href:d.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let a=new Set,o=new Set;for(let d of n){let h=Qs(d.at);if(h!=null){let g=new Date(h);a.add(`${g.getUTCFullYear()}-${g.getUTCMonth()}-${g.getUTCDate()}`),o.add(g.getUTCFullYear());continue}let l=vt(d.at);if(l!=null){let g=new Date(l);a.add(`${g.getFullYear()}-${g.getMonth()}-${g.getDate()}`),o.add(g.getFullYear())}}let i=a.size>1,c=o.size>1;return`<ol class="cc-timeline">${n.map((d,h)=>{let l=d.id??`${d.at}:${d.kind}:${h}`,g=d.kind?ia[d.kind]??d.kind:"",f=Lt(d.href??d.url),p=f?gt(f,d.text):q(d.text),b=d.tone?` class="tone-${d.tone}"`:"",u=g?`<strong>${k(g)}</strong> `:"",m=d.detail?`<span class="cc-muted">${q(d.detail)}</span> `:"";return`<li data-key="mom-${k(l)}"${b}><time>${k(la(d.at,i,c))}</time><p>${u}${m}${p}</p></li>`}).join("")}</ol>`}function Ge(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,a=s.mine?" mine":s.bot?" bot":"",o=s.url?` ${gt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Ge(e.get(s.id)??[],e);return`<div class="cc-df-note${a}"><strong>${k(n)}</strong>${o}<div class="cc-prose">${pt(s.body)}</div>${i}</div>`}).join("")}function da(t,e,s,n){let a=e.filter((h)=>h.path===t.path&&!h.reply_to),o=new Map;for(let h of a)if(h.line!=null){let l=`${h.side??"RIGHT"}:${h.line}`,g=o.get(l)??[];g.push(h),o.set(l,g)}let i=a.filter((h)=>h.line==null),c=a.some((h)=>h.bot||h.mine),r=ra[t.status??"modified"]??t.status??"",d=(t.hunks??[]).map((h)=>{let l=h.lines.map((g)=>{let f=[...g.new!=null?o.get(`RIGHT:${g.new}`)??[]:[],...g.old!=null?o.get(`LEFT:${g.old}`)??[]:[]],p=g.kind==="add"?"+":g.kind==="del"?"−":" ",b=f.length?`<tr class="cc-df-notes"><td colspan="3">${Ge(f,s)}</td></tr>`:"";return`<tr class="cc-df-${k(g.kind)}"><td class="cc-df-n">${k(g.old??"")}</td><td class="cc-df-n">${k(g.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${p}</span>${k(g.text)}</td></tr>${b}`}).join("");return`<div class="cc-df-hunk">${h.why?`<p class="cc-df-why"><strong>Why:</strong> ${q(h.why)}</p>`:""}<div class="cc-df-sec">Line ${k(h.new)}${h.section?` · ${k(h.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${l}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${k(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${r?`<em>${k(r)}</em> `:""}${k(t.path)}${t.was?` <small>from ${k(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${k(t.added)}</b> <b class="del">−${k(t.removed)}</b>${a.length?` <span class="cc-pill${c?" warn":""}">${Tt(a.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Ge(i,s)}</div>`:""}
    ${d||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function Ys(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let a=n.comments??[],o=new Map;for(let f of a){if(!f.reply_to)continue;let p=o.get(f.reply_to)??[];p.push(f),o.set(f.reply_to,p)}let i=n.files.reduce((f,p)=>f+(Number(p.added)||0),0),c=n.files.reduce((f,p)=>f+(Number(p.removed)||0),0),r=Number(n.more)||0,d=n.files.findIndex((f)=>a.some((p)=>p.path===f.path)),h=d>=0?d:0,l=`<div class="cc-df-head">${n.title?`<strong>${k(n.title)}</strong>`:""}<span>${Tt(n.files.length+r,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${c}</b></span></div>`,g=n.files.map((f,p)=>da(f,a,o,p===h)).join("");return`<div class="cc-df" data-key="diff-${k(n.id)}">${l}${g}${r?`<p class="cc-muted">${Tt(r,"more file")} not shown.</p>`:""}</div>`}).join("")}var Us=96,qe=1200,ha={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},pa=["path","file_path","command","pattern","query","url","prompt","title"];function we(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=Us)return e;return`${e.slice(0,Us-1)}…`}function ua(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function fa(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function ma(t){if(t.description?.trim())return we(t.description);let e=ua(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return we(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let r of pa){let d=e[r];if(typeof d==="string"&&d.trim()){n=d.trim();break}}let a=fa(t.tool),o=ha[a],i=n?we(n):"";if(o)return i?`${o[0]} ${i}`:o[1];let c=a?`${a[0].toUpperCase()}${a.slice(1)}`:t.tool;return i?`${c}: ${i}`:c}function ga(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return we(s);return t.reason?we(t.reason):""}function ba(t){if(t.length<=qe)return t;return`${t.slice(0,qe)}
… (${t.length-qe} more chars truncated)`}function wa(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Qt(t)}function xa(t){let e=t.at!=null?Ct(t.at):"",s=t.duration_ms!=null?wa(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function ka(t,e){let s=t.run?e.find((a)=>a.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function Xs(t,e,s,n,a){let o=ka(t,e);if(!o)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=J(o.status),c=vt(o.started),r=vt(o.finished),d=i==="working",h=c!=null&&(r!=null||d)?Qt((r??s)-c):null,l=o.role.toLowerCase()==="job",g;if(o.result&&l){let y=ga(o),x=o.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,$=y&&y.toLowerCase()!==o.status.toLowerCase()?`<span>${k(y)}</span>`:"";g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(o.status)}</strong>${$}</p><details class="cc-fold-inline cc-run-output" data-key="output-${k(o.id)}"><summary>Output <span class="cc-pill">${Tt(x,"line")}</span></summary><pre class="cc-pre"><code>${k(o.result)}</code></pre></details></section>`}else if(o.result)g=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${k(o.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${pt(o.result)}</div></details></section>`;else g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(o.status)}</strong>${o.progress||o.reason?`<span>${k(o.progress??o.reason)}</span>`:""}</p></section>`;let f=o.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${o.produced.map((y,x)=>{let $=Lt(y.href),E=Lt(y.url),T=$??E,H=T?gt(T,y.title):`<strong>${k(y.title)}</strong>`,j=E?Ee(E):"",I=E&&($||j&&j!==y.title)?gt(E,j,"cc-subtle-link"):"",K=y.body?`<details class="cc-fold-inline" data-key="prod-${k(o.id)}-${x}"><summary>Read record</summary><div class="cc-prose">${pt(y.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${k(o.id)}-${x}"><div class="cc-produced-head">${y.kind?`<span class="cc-pill">${k(y.kind)}</span>`:""}${H}${I}${y.path?`<code class="cc-path-code">${k(y.path)}</code>`:""}</div>${K}</div>`}).join("")}</div></section>`:"",p=n.get(o.id),b=p&&(p.status==="loaded"||p.steps.length>0)?p.steps:o.steps,u=Boolean(b?.length||p||o.has_steps===!0||o.step_count!=null&&o.step_count>0||a&&o.has_steps!==!1),m="";if(u){let y=p?.status==="loaded"||Boolean(o.steps?.length)?"1":p?.status==="loading"?"loading":"0",x=b?.length??(o.step_count!=null?Number(o.step_count)||0:void 0),$;if(p?.status==="error"&&!p.steps.length)$=`<p class="cc-error">${k(p.error??"Failed to load tool calls.")}</p>`;else if(p?.status==="loading"&&!p.steps.length)$='<p class="cc-muted">Loading tool calls…</p>';else if(b!=null)if(!b.length)$=d?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let T=b.map((I,K)=>{let U=I.ok!==!1,O=ma(I),V=xa(I),it=U?"":'<span class="cc-step-status tone-bad">failed</span>',ut=`<span class="cc-dot tone-${U?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${k(O)}</span>${it}${V?`<span class="cc-step-meta">${k(V)}</span>`:""}`,Bt=`rstep-${k(o.id)}-${k(I.id??String(K))}`;if(I.input||I.output){let Dt=I.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${k(I.input)}</code></pre></div>`:"",rt=I.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${k(ba(I.output))}</code></pre></div>`:"";return`<li data-key="${Bt}"><details><summary>${ut}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${k(I.tool)}</code></div>${Dt}${rt}</div></details></li>`}return`<li class="cc-step-plain" data-key="${Bt}">${ut}</li>`}).join(""),H=p?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':p?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${k(o.id)}" data-after="${k(p.next)}">Load more calls</button></div>`:"",j=p?.status==="error"?`<p class="cc-error">${k(p.error??"Failed to load more tool calls.")}</p>`:"";$=`<ol class="cc-run-steps">${T}</ol>${H}${j}`}else $='<p class="cc-muted">Open to load tool calls.</p>';let E=x!=null&&(b!=null||x>0)?` <span class="cc-pill">${p?.next!=null?`First ${Tt(x,"call")}`:Tt(x,"call")}</span>`:"";m=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${k(o.id)}" data-cc-steps-run="${k(o.id)}" data-cc-steps-loaded="${y}"${d?' data-cc-steps-live="1"':""}><summary>What it did${E}</summary>${$}</details></section>`}let w=[];if(o.dollars!=null)w.push(["Spend",fe(o.dollars)]);if(o.model)w.push(["Model",o.model]);if(h)w.push(["Duration",h]);if(o.host)w.push(["Host",o.host]);if(o.about)w.push(["For",o.about]);let S=o.tokens?Object.entries(o.tokens):[],L=[];if(o.attach)L.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${k(o.attach)}</code></pre></div>`);if(S.length)L.push(`<dl class="cc-facts-grid">${S.map(([y,x])=>`<div class="cc-fact-box"><dt>${k(`${y} tokens`)}</dt><dd>${k(Number(x).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let C=L.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${k(o.id)}"><summary>Details</summary><div class="cc-run-details-body">${L.join("")}</div></details>`:"",B=w.length||C?`<section class="cc-run-section" data-run-section="facts">${w.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${w.map(([y,x])=>`<div class="cc-fact-box"><dt>${k(y)}</dt><dd>${k(x)}</dd></div>`).join("")}</dl>`:""}${C}</section>`:"",W=o.title&&o.title!==t.title?o.title:"";return`<div class="cc-run" data-key="run-${k(o.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${k(o.status)}</span><strong>${k(o.role)}</strong>${W?`<span class="cc-muted">${k(W)}</span>`:""}</div>
    ${g}
    ${f}
    ${m}
    ${B}
  </div>`}function Te(t,e){return t.id??`${t.kind}-${e}-${Jt(t.title??t.kind)}`}function Ke(t,e,s){let n=s?t[s]:void 0,a=e?t[e]:void 0,o=t.all,i={};for(let c of[o,a,n]){if(!c)continue;for(let[r,d]of Object.entries(c))if(d!==void 0)i[r]=d}return i}function ya(t){return`<section class="cc-glance tone-${k(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${k(t.tone)}" aria-hidden="true"></span><strong>${k(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${q(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${q(t.next)}</strong>${t.why?`<span class="cc-glance-why">${q(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function va(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${k(e)}" data-preserve data-cc-arch-key="${k(e)}"></div>`}function $a(t,e,s){let n=(e.decisions??[]).find((a)=>a.card===s||a.id===s);if(n)return n;for(let a of Object.values(t)){let o=a.decisions?.find((i)=>i.card===s||i.id===s);if(o)return o}return}function Ma(t,e){for(let s of Object.values(t)){let n=s.prs?.find((a)=>a.id===e||a.key===e);if(n)return n}return}function Sa(t,e,s,n){let a="scope"in t?t.scope:void 0,o=Ke(n.rows,a,t.id);switch(t.kind){case"text":return Ms(t);case"story":return Ss(t,e,n.storySteps.get(e)??0);case"callout":return Ls(t);case"risk":return Es(t);case"compare":return Rs(t);case"before_after":return Ts(t,e);case"table":return Cs(t);case"options":{if(n.hostedCards){let i=t.card?$a(n.rows,o,t.card):void 0,c=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return be(n.hostedCards,`${e}:options:${c.id}:${s}`,c)}return Bs(t)}case"status":return As(t);case"change":{let i=o.prs??[],c=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),r=n.hostedCards&&c&&!i.some((d)=>d.id===c||d.key===c)?Ma(n.rows,c):void 0;return qs(t,`${e}:${s}`,r?[...i,r]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return ys(t,`${e}:${s}`);case"image":return vs(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${q(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${va(n,`${e}:${s}`,t.arch)}${i}</figure>`;let c=t.format??"mermaid";return n.visualMounts?.push({key:e,format:c,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${k(c)}" data-cc-visual-key="${k(e)}">${te(t.source??"",c)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${q(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${k(e)}">${ks(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${q(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${te(t.source,t.language??"")}${i}</figure>`}case"diff":return Ys(t,o.diffs??[]);case"tasks":{let i=t.items?.length?(o.tasks??[]).filter((c)=>t.items.includes(c.id)):o.tasks??[];return Hs(t,i,n.now)}case"cards":return _s(t,`${e}:${s}`,o.decisions??[],o.prs??[],o.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return Gs(t,o.items??[]);case"progress":return Vs(t,o.items??[]);case"path":return Ks(t,o.items??[],`${e}:${s}`);case"timeline":return Zs(t,o.moments??[]);case"run":return Xs(t,o.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${k(e)}" data-preserve data-cc-custom-key="${k(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${k(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${k(e)}"></iframe></div>`}default:return""}}function Ve(t,e,s,n,a=!1){let o=Sa(t,e,s,n),i=k(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${o}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(a)return`<div class="cc-tab-inner cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${o}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${o}</section>`}let c=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,r=t.kind==="change"&&_e(t),d=!a&&!r&&t.title?`<h2 class="cc-block-title">${k(t.title)}</h2>`:"",h=!a&&c?`<p class="cc-block-intro">${q(t.text)}</p>`:"",l=`${d}${h}${o}`;if(a)return`<div class="cc-tab-inner" data-key="${k(e)}" data-cc-block="${i}">${l}</div>`;return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${l}</section>`}function La(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((a)=>a.b.kind==="change"?a.b.repo:void 0).filter((a)=>Boolean(a)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function Js(t,e){let s=[],n=new Set;for(let a=0;a<t.blocks.length;a++){let o=t.blocks[a],i=Te(o,a);if(o.group){if(n.has(o.group))continue;n.add(o.group);let c=o.group,r=t.blocks.map((f,p)=>({b:f,idx:p,key:Te(f,p)})).filter((f)=>f.b.group===c),d=`grp-${Jt(c)}`,h=Math.min(e.groupTabs.get(d)??0,r.length-1),l=r[h],g=r.map((f,p)=>{let b=La(f.b,r);return`<button type="button" role="tab" aria-selected="${p===h}" class="cc-tab${p===h?" on":""}" data-cc-tab="${k(d)}" data-index="${p}">${k(b)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${k(d)}" data-cc-group-key="${k(d)}" data-cc-group-len="${r.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${k(c)}</h2><div class="cc-tablist" role="tablist">${g}</div></div><div class="cc-tabpanel" role="tabpanel">${Ve(l.b,l.key,l.idx,e,!0)}</div></section>`);continue}if(o.fold){let c=o.title||o.kind.replace(/_/g," "),r=o.text&&o.kind!=="text"&&o.kind!=="callout"&&o.kind!=="risk"&&o.kind!=="status"?`<span>${k(o.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${k(i)}"><summary><strong>${k(c)}</strong>${r}</summary><div class="cc-fold-body">${Ve(o,i,a,e,!0)}</div></details>`);continue}s.push(Ve(o,i,a,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${k(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${q(t.summary)}</p>`:""}
    </header>
    ${t.glance?ya(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Ea(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let a=0;a<s.length;a++){let o=s[a].id;if(o)n.set(o,a)}for(let a of e){let o=a.id?n.get(a.id):void 0;if(o!=null)s[o]=a;else{if(a.id)n.set(a.id,s.length);s.push(a)}}return s}class Ue extends HTMLElement{#t;#h;#r=null;#s=null;#a={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#o=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=bs,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#V(e)),this.#t.addEventListener("input",(e)=>this.#K(e)),this.#t.addEventListener("submit",(e)=>this.#Q(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#q(e),!0),this.addEventListener("keydown",(e)=>this.#Z(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#a}set rows(t){this.#a={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#o.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#a={...this.#a,[t]:{...this.#a[t]??{},...e??{}}};else{let s={...this.#a};for(let[n,a]of Object.entries(t))s[n]={...s[n]??{},...a};this.#a=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#a,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#o,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},a=Js(this.#s,n);if(fs(this.#h,a),this.#G(),this.#j(),this.#z(),this.#P(t),this.#H(e),this.#F(),this.#b)this.#D(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#H(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let a=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!a)continue;let o=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===a){if(a.dataset.archState=i.ready?"ready":"loading",i.digest!==o)i.digest=o,i.handle.update(n);continue}if(i)i.handle.destroy();a.dataset.archState="loading";let c=ds(a,n,{compact:!1}),r={host:a,handle:c,digest:o,ready:!1};this.#i.set(s,r),c.ready.then(()=>{if(this.#i.get(s)?.handle===c)r.ready=!0,a.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#P(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,a]of this.#d)if(!s.has(n))a.el.remove(),this.#d.delete(n);for(let{slotName:n,card:a}of t){let o=JSON.stringify(a),i=this.#d.get(n);if(i&&i.digest===o&&i.renderer===e)continue;let c=i?.el??document.createElement("div");if(c.className="cc-card-host",c.slot=n,c.dataset.ccCardHost=a.card??a.id,!i)this.appendChild(c);c.replaceChildren(),this.#d.set(n,{el:c,digest:o,renderer:e}),e(a,c)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#z());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),a=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,o=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",a>0)if(a>o*1.45){let i=Math.round(Math.min(a,Math.max(o*1.15,a*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(a)}px`}#z(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#W(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let a=t.querySelector(":scope > figcaption"),o=Array.from(t.childNodes).filter((c)=>c!==a);if(!o.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let c of o)n.appendChild(c);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),a)t.insertBefore(s,a);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#D(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:a}of t){let o=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!o)continue;o.dataset.ccVisualState="loading",Promise.resolve(e(o,n,a)).then(()=>{if(o.isConnected)this.#W(o)}).catch(()=>{}).finally(()=>{if(o.isConnected)o.dataset.ccVisualState="ready"})}}#F(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Te(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let a=Jt(`${s.html??""}
${s.css??""}
${s.code??""}`),o=this.#l.get(e);if(!o||o.iframe!==n||o.digest!==a){let i={iframe:n,block:s,key:e,digest:a,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=gs(e,s)}else if(o.block=s,o.ready)this.#O(o)}}#O(t){let e=t.block.scope??"all",s=Ke(this.#a,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#O(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let a=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(a,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let a=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(a,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let a=Array.isArray(e.picks)?e.picks.filter((o)=>typeof o?.card==="string"&&typeof o?.label==="string"):[];if(a.length)this.#n("cc-answers",{picks:a,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let a=Lt(e.route);if(a)this.#n("cc-open",{route:a,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let a=e.closest("[data-cc-step]");if(a?.dataset.ccStep&&a.dataset.index!=null){this.#c.set(a.dataset.ccStep,Number(a.dataset.index)),this.#e();return}let o=e.closest("[data-cc-tab]");if(o?.dataset.ccTab&&o.dataset.index!=null){this.#x.set(o.dataset.ccTab,Number(o.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let c=e.closest("[data-cc-seek]");if(c?.dataset.ccSeek&&c.dataset.ccAt!=null){let d=c.dataset.ccSeek,h=Number(c.dataset.ccAt),l=this.#t.querySelector(`video[data-cc-video="${CSS.escape(d)}"]`);if(l&&Number.isFinite(h))l.currentTime=h,this.#L(d,h);return}let r=e.closest("[data-cc-zoom-src]");if(r?.dataset.ccZoomSrc){let d=ie(r.dataset.ccZoomSrc);if(d){let h=r.dataset.ccZoomAlt??"",l=r.dataset.ccZoomCaption||h;this.#_(d,h,l)}return}}#_(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(c)=>{if(c.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let a=document.createElement("figure");a.className="cc-lightbox-figure";let o=document.createElement("img");if(o.className="cc-lightbox-img",o.src=t,o.alt=e,a.append(o),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,a.append(i)}this.#r.replaceChildren(n,a),this.#r.showModal()}#q(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#G(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),a=0;for(let o=0;o<n.length;o++)if(Number(n[o].dataset.ccAt??0)<=e+0.05)a=o;for(let o=0;o<n.length;o++){let i=o===a;n[o].classList.toggle("on",i),n[o].setAttribute("aria-pressed",String(i))}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#o.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let a=s.dataset.ccStepsLive==="1";if(a)t.add(n);let o=this.#k.has(n);if(!s.open||!a&&!o)continue;let i=this.#o.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#o.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let a=this.#w;if(!a)return;let o=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#o.set(t,{...n,refreshing:!0});else this.#o.set(t,{status:"loading",steps:o}),this.#e();Promise.resolve().then(()=>a(t,e)).then((c)=>{if(this.#p.get(t)!==i)return;let r=Array.isArray(c)?{steps:c}:c;this.#o.set(t,{status:"loaded",steps:Ea(o,r.steps),next:r.next}),this.#e()}).catch((c)=>{if(this.#p.get(t)!==i)return;let r=c instanceof Error?c.message:String(c);this.#o.set(t,{status:"error",steps:o,error:r}),this.#e()})}#Q(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Z(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;if(t.composedPath().some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,a=Number(s.dataset.ccStoryLen??0),o=this.#c.get(n)??0;if(o<a-1)t.preventDefault(),this.#c.set(n,o+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,a=this.#c.get(n)??0;if(a>0)t.preventDefault(),this.#c.set(n,a-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,a=Number(s.dataset.ccGroupLen??0);if(a>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+a)%a;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function tn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,Ue)}tn();export{tn as defineCcPage,Ue as CcPage};
