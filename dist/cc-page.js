var nn=String.raw`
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
  --wb-shadow: 0 10px 30px rgba(0, 0, 0, .45), 0 2px 6px rgba(0, 0, 0, .3);`;var on=String.raw`
.smap {${nn}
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
`,ss={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},an={...ss,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ns={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:12.5,weight:650,lh:15,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:12,weight:700,lh:15,sans:!0},tag:{size:11,weight:700,lh:13,sans:!0},lane:{size:11.5,weight:650,lh:14,sans:!0},disc:{size:12,weight:700,lh:15,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},rn={...ns,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},Ze={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},cn={sketch:{ty:ss,glimpse:an,ly:Ze,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ns,glimpse:rn,ly:{...Ze,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var ln={main:0,background:1,control:2},Ce=["Main path","Background","Control"],dn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},hn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},Ye={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},pn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},Xe=new Set(["service","worker","app"]),he=new Set(["store","log"]),un={ok:"pass",fail:"fail",warn:"warn",info:"wait"},ye={ok:"✓",fail:"✗",warn:"!",info:""},fn={ok:"ok",fail:"fail",pending:"wait"},ht=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),yt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},pe=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),Bt=(t,e,s)=>Math.max(e,Math.min(s,t)),at=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),ve=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),ae=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),mn=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),$e=null,Se=new Map,ot=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Se.has(s))$e=$e||document.createElement("canvas").getContext("2d"),$e.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Se.set(s,$e.measureText(t).width);return Se.get(s)},gn=(t,e,s)=>{if(ot(t,s)<=e)return[t];let n=[],o="";for(let a of t.split(/(?<=[/_.:-])/))for(let i of ot(a,s)>e?[...a]:[a])if(o&&ot(o+i,s)>e)n.push(o),o=i;else o+=i;if(o)n.push(o);return n},lt=(t,e,s)=>{let n=[],o="";for(let a of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>gn(i,e,s))){let i=o?`${o} ${a}`:a;if(!o||ot(i,s)<=e)o=i;else n.push(o),o=a}if(o)n.push(o);return n},bn=(t,e,s)=>{let n=lt(t,e,s),o=e;if(n.length>2){let c=lt(t,e*1.3,s);if(c.length<n.length)n=c,o=e*1.3}if(n.length<2)return n;let a=Math.min(o,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((c)=>ot(c,s)))),i=o;while(i-a>2){let c=(a+i)/2;if(lt(t,c,s).length<=n.length)i=c;else a=c}return lt(t,i,s)},os=0,ze=new Set,ue=!1,wn=()=>ue||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,Je=!1,xn=()=>{if(Je)return;Je=!0;let t=()=>{for(let e of ze)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{ue=!0,t()}),addEventListener("afterprint",()=>{ue=!1,t()})},Be=null,kn=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},yn=()=>{if(!Be){let t=kn().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));Be=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Se.clear(),os+=1})}return Be},vn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=on,(s?e:document.head).append(n)},$n=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Mn=()=>{let t=(n,o)=>{let a=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",o.fill||"none"),i.setAttribute("stroke",o.stroke||"#000"),i.setAttribute("stroke-width",o.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),o.strokeLineDash)i.setAttribute("stroke-dasharray",o.strokeLineDash.join(" "));return a.append(i),a},e=(n,o)=>`M ${n.map(([a,i])=>`${a} ${i}`).join(" L ")}${o?" Z":""}`,s=(n,o,a,i)=>`M ${n-a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n+a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n-a/2} ${o} Z`;return{line:(n,o,a,i,c)=>t(`M ${n} ${o} L ${a} ${i}`,c),linearPath:(n,o)=>t(e(n,!1),o),polygon:(n,o)=>t(e(n,!0),o),path:(n,o)=>t(n,o),circle:(n,o,a,i)=>t(s(n,o,a,a),i),ellipse:(n,o,a,i,c)=>t(s(n,o,a,i),c),rectangle:(n,o,a,i,c)=>{let r=Math.max(0,Math.min(8,a/4,i/4));return t(`M ${n+r} ${o} H ${n+a-r} Q ${n+a} ${o} ${n+a} ${o+r} V ${o+i-r} Q ${n+a} ${o+i} ${n+a-r} ${o+i} H ${n+r} Q ${n} ${o+i} ${n} ${o+i-r} V ${o+r} Q ${n} ${o} ${n+r} ${o} Z`,c)}}};function ts(t,e,s,n){let o=Object.entries(t),a=n||[],i=(p,h,b,u,g,w)=>{let S=Math.min(p,b),L=Math.max(p,b),C=Math.min(h,u),B=Math.max(h,u);return L>g.x-w&&S<g.x+g.w+w&&B>g.y-w&&C<g.y+g.h+w},c=(p,h,b)=>{for(let u=0;u<p.length-1;u++){let[g,w]=p[u],[S,L]=p[u+1];for(let[C,B]of o){if(C===h&&u===0||C===b&&u===p.length-2)continue;if(i(g,w,S,L,B,7))return!0}}return!1},r=(p)=>p.slice(1).reduce((h,b,u)=>h+Math.abs(b[0]-p[u][0])+Math.abs(b[1]-p[u][1]),0),f=(p,h)=>{let b=0;for(let u=0;u<p.length-1;u++){let[g,w]=p[u],[S,L]=p[u+1];for(let C of h)for(let B=0;B<C.length-1;B++){let[H,y]=C[B],[x,$]=C[B+1],E=w===L;if(E===(y===$)){if(E&&Math.abs(w-y)<6&&Math.min(g,S)<Math.max(H,x)&&Math.min(H,x)<Math.max(g,S))b+=2;if(!E&&Math.abs(g-H)<6&&Math.min(w,L)<Math.max(y,$)&&Math.min(y,$)<Math.max(w,L))b+=2;continue}let[F,O,N]=E?[g,S,w]:[H,x,y],[K,U,j]=E?[H,y,$]:[g,w,L];if(K>Math.min(F,O)&&K<Math.max(F,O)&&N>Math.min(U,j)&&N<Math.max(U,j))b+=1}}return b},d=(p,h)=>{let b=t[p],u=t[h],g=[],w=b.x+b.w/2,S=b.y+b.h/2,L=u.x+u.w/2,C=u.y+u.h/2,B=Math.max(b.y,u.y),H=Math.min(b.y+b.h,u.y+u.h);if(H-B>=22){let j=(B+H)/2;if(b.x+b.w<=u.x)g.push({pts:[[b.x+b.w,j],[u.x,j]],straight:!0});else if(u.x+u.w<=b.x)g.push({pts:[[b.x,j],[u.x+u.w,j]],straight:!0})}let y=Math.max(b.x,u.x),x=Math.min(b.x+b.w,u.x+u.w);if(x-y>=22){let j=(y+x)/2;if(b.y+b.h<=u.y)g.push({pts:[[j,b.y+b.h],[j,u.y]],straight:!0});else if(u.y+u.h<=b.y)g.push({pts:[[j,b.y],[j,u.y+u.h]],straight:!0})}let $=Bt(C,b.y+14,b.y+b.h-14),E=Bt(S,u.y+14,u.y+u.h-14),T=Bt(L,b.x+14,b.x+b.w-14),F=Bt(w,u.x+14,u.x+u.w-14),O=(j,V)=>V>j.x+j.w?j.x+j.w:j.x,N=(j,V)=>V>j.y+j.h?j.y+j.h:j.y,K=(j,V)=>V>=j.x+j.w||V<=j.x,U=(j,V)=>V>=j.y+j.h||V<=j.y;if(U(u,$)&&K(b,F))g.push({pts:[[O(b,F),$],[F,$],[F,N(u,$)]]});if(K(u,T)&&U(b,E))g.push({pts:[[T,N(b,E)],[T,E],[O(u,T),E]]});for(let j of e){if(!K(b,j)||!K(u,j))continue;if(Math.abs($-E)<1)g.push({pts:[[O(b,j),$],[O(u,j),E]],straight:!0,via:!0});else g.push({pts:[[O(b,j),$],[j,$],[j,E],[O(u,j),E]],gut:["v",j]})}for(let j of s){if(!U(b,j)||!U(u,j))continue;if(Math.abs(T-F)<1)continue;g.push({pts:[[T,N(b,j)],[T,j],[F,j],[F,N(u,j)]],gut:["h",j]})}return g},l=(p,h,b)=>{let u=0;for(let g=0;g<p.length-1;g++){let[w,S]=p[g],[L,C]=p[g+1];for(let[B,H]of o){if(B===h&&g===0||B===b&&g===p.length-2)continue;if(i(w,S,L,C,H,7))u+=1}}return u},m=(p,h)=>{let b=t[p],u=t[h],g=b.y+b.h/2,w=u.y+u.h/2,S=b.x+b.w/2,L=u.x+u.w/2,C=($,E)=>E>=$.x+$.w||E<=$.x,B=($,E)=>E>=$.y+$.h||E<=$.y,H=($,E)=>E>$.x+$.w?$.x+$.w:$.x,y=($,E)=>E>$.y+$.h?$.y+$.h:$.y,x=[];for(let $ of s){for(let E of e){if(!C(b,E))continue;for(let T of e){if(!C(u,T))continue;x.push({pts:[[H(b,E),g],[E,g],[E,$],[T,$],[T,w],[H(u,T),w]]})}if(B(u,$))x.push({pts:[[H(b,E),g],[E,g],[E,$],[L,$],[L,y(u,$)]]})}if(B(b,$)){for(let E of e)if(C(u,E))x.push({pts:[[S,y(b,$)],[S,$],[E,$],[E,w],[H(u,E),w]]})}}return x.map(($)=>({...$,pts:$.pts.filter((E,T,F)=>T===0||E[0]!==F[T-1][0]||E[1]!==F[T-1][1])}))};return(p,h,b)=>{let u=null,g=(w)=>r(w.pts)+(w.pts.length-2)*48+f(w.pts,b)*36+a.reduce((S,L)=>S+w.pts.slice(1).filter((C,B)=>i(w.pts[B][0],w.pts[B][1],C[0],C[1],L,2)).length,0)*400;for(let w of[...d(p,h),...m(p,h)]){if(w.via)continue;if(c(w.pts,p,h))continue;let S=g(w);if(!u||S<u.score)u={...w,score:S}}if(u)return u;for(let w of[...d(p,h),...m(p,h)]){if(w.via)continue;let S=l(w.pts,p,h)*2000+g(w);if(!u||S<u.score)u={...w,score:S,loose:!0}}return u}}function es(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[o,a]=s.gut,[i,c]=[s.pts[n],s.pts[n+1]],r=o==="v"?Math.min(i[1],c[1]):Math.min(i[0],c[0]),f=o==="v"?Math.max(i[1],c[1]):Math.max(i[0],c[0]),d=`${o}${Math.round(a)}`;if(!e.has(d))e.set(d,[]);e.get(d).push({r:s,kind:o,lo:r,hi:f})});for(let s of e.values()){let n=[];for(let o of s){let a=0;for(let c of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((r)=>r.off===c&&r.lo<o.hi+14&&o.lo<r.hi+14)){a=c;break}n.push({off:a,lo:o.lo,hi:o.hi});let i=o.kind==="v"?0:1;o.r.pts[1][i]+=a,o.r.pts[2][i]+=a}}}function Ae(t,e=null){let s=t.map((p)=>({...p})),n=[],o=(p)=>e?Math.max(0,e.x0-p.x)+Math.max(0,p.x+p.w-e.x1):0,a=(p,[[h,b],[u,g]])=>{let w=Math.ceil(Math.hypot(u-h,g-b)/3);for(let S=0;S<=w;S++){let L=h+(u-h)*S/w,C=b+(g-b)*S/w;if(L>p.x&&L<p.x+p.w&&C>p.y&&C<p.y+p.h)return!0}return!1},i=(p)=>s.every((h)=>!(p.x<h.x+h.w&&h.x<p.x+p.w&&p.y<h.y+h.h&&h.y<p.y+p.h))&&!n.some((h)=>a(p,h)),c=(p,h)=>{for(let b=0;b<p.length-1;b++){let[u,g]=p[b],[w,S]=p[b+1];if(Math.max(u,w)>h.x&&Math.min(u,w)<h.x+h.w&&Math.max(g,S)>h.y&&Math.min(g,S)<h.y+h.h)return!0}return!1},r=(p,h,b)=>[[Bt(h,p.x,p.x+p.w),Bt(b,p.y,p.y+p.h)],[h,b]],f=(p,[h,b],[u,g])=>{let w=(u-h)**2+(g-b)**2,S=w?Bt(((p.x+p.w/2-h)*(u-h)+(p.y+p.h/2-b)*(g-b))/w,0.15,0.85):0.5;return r(p,h+(u-h)*S,b+(g-b)*S)},d=([[p,h],[b,u]])=>{let g=Math.ceil(Math.hypot(b-p,u-h)/4);for(let w=1;w<g;w++){let S=p+(b-p)*w/g,L=h+(u-h)*w/g;if(s.some((C)=>S>C.x&&S<C.x+C.w&&L>C.y&&L<C.y+C.h))return!0}return!1},l=(p,h,b,u,g,w,S,L)=>{let C=null;for(let B=30;B<=(w||520);B+=14){let H=null;for(let y=0;y<24;y++){let x=y/24*Math.PI*2,$={x:h+Math.cos(x)*B-p.w/2,y:b+Math.sin(x)*B-p.h/2,w:p.w,h:p.h};if(!i($))continue;let E=u.filter((K)=>c(K,$)).length,T=S?S($):null;if(g&&(g==="clear"&&E||!T))continue;let F=T?u.filter((K)=>K!==L&&c(K,{x:Math.min(T[0][0],T[1][0]),y:Math.min(T[0][1],T[1][1]),w:Math.max(1,Math.abs(T[1][0]-T[0][0])),h:Math.max(1,Math.abs(T[1][1]-T[0][1]))})).length:0,O=o($),N=E*4000+O*8+F*14+B*0.4;if(!H||N<H.score)H={r:$,cost:E,ox:O,lc:F,score:N}}if(H){if(!C||H.score<C.score)C=H;if(!H.cost&&!H.ox&&!H.lc)return H.r}}return C?C.r:null},m=(p,h,b,u)=>{let g=[];for(let O=0;O<h.length-1;O++)g.push([h[O],h[O+1],Math.abs(h[O+1][0]-h[O][0])+Math.abs(h[O+1][1]-h[O][1])]);g.sort((O,N)=>N[2]-O[2]);let w=null;if(g.forEach(([O,N,K],U)=>{if(K<10)return;let j=Math.abs(O[1]-N[1])<Math.abs(O[0]-N[0]);for(let V of[0.5,0.38,0.62,0.26,0.74,0.14,0.86]){let it=O[0]+(N[0]-O[0])*V,gt=O[1]+(N[1]-O[1])*V;for(let $t of[5,13,24,38]){let Dt=j?[[it-p.w/2,gt-p.h-$t],[it-p.w/2,gt+$t]]:[[it+$t,gt-p.h/2],[it-p.w-$t,gt-p.h/2]];for(let[rt,Vt]of Dt){let Rt={x:rt,y:Vt,w:p.w,h:p.h};if(!i(Rt))continue;let Ot=b.filter((Ft)=>c(Ft,Rt)).length,bt=o(Rt),Tt=Math.abs(V-0.5)*30+$t*1.1+U*8+Ot*4000+bt*8;if(!w||Tt<w.cost)w={r:Rt,cost:Tt,n:Ot,ox:bt}}}}}),w&&!w.n&&!w.ox)return s.push(w.r),{r:w.r,leader:null};let[S,L]=g[0]||[h[0],h[h.length-1]],C=(S[0]+L[0])/2,B=(S[1]+L[1])/2,H=u?(O)=>f(O,S,L):(O)=>r(O,C,B),y=(O)=>g.flatMap(([N,K])=>[0.5,0.3,0.7,0.15,0.85].map((U)=>r(O,N[0]+(K[0]-N[0])*U,N[1]+(K[1]-N[1])*U))).find((N)=>!d(N))||null,x=(O)=>{let N=H(O);return d(N)?y(O):N},$=l(p,C,B,b,"clear",e?220:140,x,h);if(w&&!w.n&&(!$||o($)>=w.ox))return s.push(w.r),{r:w.r,leader:null};let E=$||l(p,C,B,b,"clear",520,x,h);if(w&&!E)return s.push(w.r),{r:w.r,leader:null};let T=E||l(p,C,B,b,"tied",520,x,h)||l(p,C,B,b,null,520,null,h);if(!T)return null;let F=x(T);if(s.push(T),F)n.push(F);return{r:T,leader:F}};return m.around=(p,h,b,u)=>{let g=[];for(let B of[12,26,44])g.push([h.x+h.w+B,h.y+h.h-p.h+8],[h.x+h.w+B,h.y-4],[h.x+h.w-p.w+20,h.y+h.h+B],[h.x,h.y+h.h+B],[h.x+h.w-p.w,h.y-p.h-B],[h.x-p.w-B,h.y+h.h-p.h],[h.x-p.w-B,h.y]);let w=(B)=>u?Math.max(0,u.x-B.x)+Math.max(0,B.x+B.w-u.x-u.w)+Math.max(0,u.y-B.y)+Math.max(0,B.y+B.h-u.y-u.h):0,S=(B)=>b.filter((H)=>c(H,B)).length,L=null;if(g.forEach(([B,H],y)=>{let x={x:B,y:H,w:p.w,h:p.h};if(!i(x))return;let $=S(x),E=o(x),T=y+$*4000+w(x)*0.6+E*8;if(!L||T<L.cost)L={r:x,cost:T,n:$,ox:E}}),L&&(L.n||L.ox)){let B=h.x+h.w/2,H=h.y+h.h/2;for(let y of[!1,!0])for(let x=30;x<=260&&(L.n||L.ox&&!y);x+=14)for(let $=0;$<24;$++){let E=$/24*Math.PI*2,T={x:B+Math.cos(E)*x-p.w/2,y:H+Math.sin(E)*x-p.h/2,w:p.w,h:p.h};if(i(T)&&!S(T)&&(!e||!o(T)||y&&L.n)&&(y||!w(T))){L={r:T,n:0,ox:o(T)};break}}}let C=L?L.r:l(p,h.x+h.w/2,h.y+h.h/2,b);if(C)s.push(C);return C},m.add=(p)=>s.push(p),m.free=i,m}var Me=(t,e)=>{let s=t.slice(1).map((n,o)=>{let a=t[o],i=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]);return{h:i,off:e*(i?Math.sign(n[0]-a[0]):Math.sign(n[1]-a[1]))}});return t.map(([n,o],a)=>{let i=n,c=o;for(let r of a===0?[s[0]]:a===t.length-1?[s[s.length-1]]:[s[a-1],s[a]])if(r.h)c=o+r.off;else i=n-r.off;return[i,c]})};function je(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],o=t.links||[],a=t.stories||[],i=t.path&&t.path.steps||[],c={},r={},f=(u,g)=>{if(Object.hasOwn(c,u))s.push(`id "${u}" is used twice; ids are unique across groups, blocks, parts and stories`);else c[u]=g};for(let u of n)f(u.id,"group");for(let u of t.blocks){f(u.id,"block"),r[u.id]=u.id;for(let g of u.parts||[])f(g.id,"part"),r[g.id]=u.id}for(let u of a)f(u.id,"story");let d=pe(n);for(let u of n)if((u.kind||"zone")==="process"){if(!u.in)s.push(`group "${u.id}": a process group needs "in" naming the machine group it runs on`);else if(!d[u.in]||d[u.in].kind!=="machine")s.push(`group "${u.id}": "in" names "${u.in}", which is not a machine group`)}else if(u.in)s.push(`group "${u.id}": only a process group takes "in"`);let l=(u,g,w)=>{if(c[w]!=="block"&&c[w]!=="part")s.push(`${u}: "${g}" names "${w}", which is not a block or part`)};for(let u of t.blocks){if(u.group&&c[u.group]!=="group")s.push(`block "${u.id}": "group" names "${u.group}", which is not a group`);let g=he.has(u.kind);if(g&&!u.medium)s.push(`block "${u.id}": a ${u.kind} block needs a "medium"`);if(!g){for(let w of["medium","tag","contents"])if(u[w]!=null)s.push(`block "${u.id}": only store and log blocks take "${w}"`)}for(let w of u.parts||[]){if(w.shape==="store"&&!w.medium)s.push(`part "${w.id}": a store part needs a "medium"`);if(w.shape!=="store"){for(let S of["medium","tag"])if(w[S]!=null)s.push(`part "${w.id}": only a store part takes "${S}"`)}}}o.forEach((u,g)=>{if(l(`link ${g+1}`,"from",u.from),l(`link ${g+1}`,"to",u.to),u.from===u.to)s.push(`link ${g+1}: joins "${u.from}" to itself`);else if(r[u.from]&&r[u.from]===r[u.to]&&(u.from===r[u.from]||u.to===r[u.to]))s.push(`link ${g+1}: joins block "${r[u.from]}" to one of its own parts`)}),i.forEach((u,g)=>{if(l(`path step ${g+1}`,"from",u.from),l(`path step ${g+1}`,"to",u.to),u.waitsFor!=null&&!(Number.isInteger(u.waitsFor)&&u.waitsFor>=1&&u.waitsFor<=g))s.push(`path step ${g+1}: "waitsFor" is ${u.waitsFor}, which is not an earlier step`);else if(u.waitsFor!=null&&r[u.from]&&r[u.from]===r[u.to])s.push(`path step ${g+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${r[u.from]}"`);if(u.mark!=null)s.push(`path step ${g+1}: "mark" belongs only on story steps`)});let m=new Set;for(let u of a){if(m.has(u.label))s.push(`story label "${u.label}" is used twice`);m.add(u.label),(u.steps||[]).forEach((g,w)=>{if(l(`story "${u.id}" step ${w+1}`,"from",g.from),l(`story "${u.id}" step ${w+1}`,"to",g.to),g.waitsFor!=null)s.push(`story "${u.id}" step ${w+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((u,g)=>{if(u.link==null){l(`note ${g+1}`,"on",u.on);return}if(u.on!=null)s.push(`note ${g+1}: give "on" or "link", not both`);if(l(`note ${g+1}`,"link.from",u.link.from),l(`note ${g+1}`,"link.to",u.link.to),!o.some((w)=>w.from===u.link.from&&w.to===u.link.to||w.from===u.link.to&&w.to===u.link.from))s.push(`note ${g+1}: no link joins "${u.link.from}" and "${u.link.to}"`)});let p=t.start||{};if(p.story!=null&&c[p.story]!=="story")s.push(`start: "story" names "${p.story}", which is not a story`);if(p.block!=null){let u=t.blocks.find((g)=>g.id===p.block);if(!u)s.push(`start: "block" names "${p.block}", which is not a block`);else if(!(u.parts||[]).length&&!(u.contents||[]).length)s.push(`start: block "${u.id}" has no parts to open`)}if(e.derived)return s;let h=new Set([...o,...i,...a.flatMap((u)=>u.steps||[])].flatMap((u)=>[u.from,u.to]));for(let u of t.blocks)for(let g of u.parts||[])if(!h.has(g.id))s.push(`part "${g.id}" in block "${u.id}" is in no link or step`);let b=new Set(o.filter((u)=>r[u.from]&&r[u.to]&&r[u.from]!==r[u.to]).map((u)=>`${[r[u.from],r[u.to]].sort().join("|")}|${u.style||"sync"}`));if(b.size>12)s.push(`the links roll up to ${b.size} arrows between blocks; keep it to 12`);return s}function Sn(t){let e={};for(let g of t.blocks){e[g.id]=g.id;for(let w of g.parts||[])e[w.id]=g.id}let s={},n=[],o=t.blocks.map((g,w)=>{let S=he.has(g.kind),L=g.parts||[],C=[];if(S||!L.length)s[g.id]={id:g.id,label:g.name,type:S?"store":g.kind==="actor"?"actor":"component",status:g.status||"live",what:g.about||"",medium:g.medium,tag:g.tag,holds:g.contents||[],badges:[]},C.push(g.id);for(let B of L)s[B.id]={id:B.id,label:B.name,type:B.shape==="store"?"store":"component",status:B.status||"live",what:B.about||"",medium:B.medium,tag:B.tag,holds:[],badges:B.badges||[]},n.push({part:B.id,shape:B.shape,role:B.role}),C.push(B.id);return{id:g.id,kind:g.kind,name:g.name,role:g.role,what:g.about||"",frame:g.group||null,members:C,medium:g.medium,tag:g.tag,status:g.status||"live",critical:!!g.critical,badges:g.badges||[],lane:g.lane||null,open:L.length>0||(g.contents||[]).length>0,index:w}}),a=pe(t.blocks),i=(g)=>{if(s[g])return g;let w=a[g].parts;return(w.find((S)=>S.shape!=="store")||w[0]).id},c={},r=[];(t.links||[]).forEach((g,w)=>{let S=g.style||"sync",L={id:`l${w}`,src:g.from,dst:g.to,from:i(g.from),to:i(g.to),label:g.label||"",kind:S,mode:S==="sync"||S==="control"?"sync":"async",critical:!1,hidden:!!g.hidden};c[L.id]=L;let C=e[g.from],B=e[g.to];if(C===B)return;let H=`${[C,B].sort().join("|")}|${S}`,y=r.find((x)=>x.key===H);if(!y)y={key:H,from:C,to:B,kind:S,label:"",flows:[],hidden:!0},r.push(y);if(!y.label)y.label=L.label;y.flows.push(L.id),y.hidden=y.hidden&&L.hidden});let f=Object.values(c),d=(g)=>{let w=e[g.from],S=e[g.to],L=f.filter((C)=>C.src===g.from&&C.dst===g.to||C.src===g.to&&C.dst===g.from);if(!L.length&&w!==S){if(L=f.filter((C)=>e[C.src]===w&&e[C.dst]===S),!L.length)L=f.filter((C)=>e[C.src]===S&&e[C.dst]===w)}return{from:w,to:S,at:[g.from,g.to],say:g.say,flows:L.map((C)=>C.id)}},l=t.path||{title:"",steps:[]},m={title:l.title,steps:l.steps.map((g)=>({...d(g),waitsFor:g.waitsFor||null}))};for(let g of m.steps)for(let w of g.flows)c[w].critical=!0;let p=(t.stories||[]).map((g)=>({id:g.id,label:g.label,title:g.title||g.label,tone:g.tone||null,steps:g.steps.map((w)=>({...d(w),stop:w.mark==="stop",risk:w.mark==="risk"}))})),h=(g)=>{let w=new Map;return g.forEach((S,L)=>{for(let C of S.flows)if(!w.has(C))w.set(C,L+1)}),w},b={"":h(m.steps)};for(let g of p)b[g.id]=h(g.steps);let u=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((g)=>({id:g.id,scope:g.kind||"zone",label:g.label,parent:g.in||null})),blocks:o,parts:n,items:s,owner:e,flows:c,links:r.map(({key:g,...w})=>w),spine:m,paths:p,walks:b,callouts:(t.notes||[]).map((g)=>g.link?{block:null,link:[g.link.from,g.link.to],text:g.text,source:null}:{block:e[g.on],text:g.text,source:g.on}),lanes:[u.main||Ce[0],u.background||Ce[1],u.control||Ce[2]],start:t.start||null}}var Ln=0;class Oe{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=cn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++Ln,this.st={layout:null,stack:!1,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Mn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((o)=>{this.markReady=o}),this.interactions(),ze.add(this),xn(),this.ro=new ResizeObserver(()=>{let o=this.canvas.getBoundingClientRect(),a=`${Math.round(o.width)}x${s.dialog?Math.round(o.height):0}`;if(a===this.sized)return;this.sized=a,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),yn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=pe(t.blocks),this.F=pe(t.frames),this.P=pe(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return fn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(he.has(t.kind))return Ye[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return he.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=pn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(ot(t.name,this.ty.name)+e.g,this.o.compact?0:ot(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>ot(s,this.ty.name)))+e.g+e.l+e.r+4}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,o=lt(t.name,n-s.g,this.ty.name),a=this.o.compact?[]:lt(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.unbuilt(t)||!this.o.compact&&(this.tagOf(t)||t.kind==="log")?26:0,c=this.o.compact?[]:this.stripOf(t),r=this.o.compact?[]:this.heapOf(t).map((d)=>{let l=this.shapeOf(d);return{m:d,lines:lt(l&&l.role?l.role:this.labelOf(d),e-76,this.T.heap)}}),f=r.reduce((d,l)=>d+Math.max(46,l.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:o,role:a,foot:i,strip:c,heaps:r,h:s.t+o.length*this.ty.name.lh+4+a.length*this.T.role.lh+(c.length?44:0)+(f?f+6:0)+i+s.b}}heapOf(t){return Xe.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!Xe.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,o)=>o===e.path.findIndex((a)=>e.depth[a]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((o,a)=>{if(o.from===o.to){s.push(a);return}let i=this.linkFor(o.from,o.to,!0);if(i>=0){(e[i]=e[i]||[]).push(a);return}let c=this.linkFor(o.to,o.from,!0);if(c>=0){n.push({i:a,link:c});return}s.push(a)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,o=(i,c)=>{let r=n.map((f,d)=>f.from===i&&f.to===c?d:-1).filter((f)=>f>=0);return r.find((f)=>n[f].kind==="sync")??r[0]??-1},a=o(t,e);return a>=0||s?a:o(e,t)}rowsOf(t,e,s){let n=t.map((o)=>{let a=o.text?bn(o.text,s||this.L.labelW,e):[],i=(a.length?Math.max(...a.map((c)=>ot(c,e))):0)+(o.n!=null?28:0);return{...o,lines:a,w:i,h:Math.max(o.n!=null?22:0,a.length*e.lh)}});return{rows:n,w:Math.max(...n.map((o)=>o.w))+8,h:n.reduce((o,a)=>o+a.h,0)+(n.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((v,R)=>{for(let z of[v.from,v.to])if(!Object.hasOwn(n,z))n[z]=R});let o={};t.links.forEach((v,R)=>{for(let z of[v.from,v.to])if(!Object.hasOwn(o,z))o[z]=R});let a=new Set(Object.keys(n)),i=t.spine.steps.length>0,c=(v)=>t.links.filter((R)=>R.from===v||R.to===v).map((R)=>R.from===v?R.to:R.from),r={};for(let v of t.blocks){let R=t.links.filter((z)=>z.from===v.id||z.to===v.id);if(v.lane)r[v.id]=ln[v.lane];else if(a.has(v.id)||R.some((z)=>z.kind==="sync"&&a.has(z.from===v.id?z.to:z.from)))r[v.id]=0;else if(R.length&&R.every((z)=>z.kind==="control")||v.medium==="keys")r[v.id]=2;else r[v.id]=i?1:0}let f=(v)=>{let R=v.frame&&this.F[v.frame];return!R?null:R.scope==="process"?R.parent:R.id},d=[],l=null;for(let v of t.blocks){let R=f(v);if(!R){if(!l)l={id:null,list:[]},d.push(l);l.list.push(v);continue}l=null;let z=d.find((A)=>A.id===R);if(!z)z={id:R,list:[]},d.push(z);z.list.push(v)}let m=(v)=>Math.min(99,...v.map((R)=>n[R.id]??99)),p={},h=0;for(let v of d){let R=v.id&&this.F[v.id],z=R&&R.scope==="machine"?[...t.frames.filter((A)=>A.scope==="process"&&A.parent===R.id).map((A,_)=>({list:v.list.filter((et)=>et.frame===A.id),i:_})).filter((A)=>A.list.length).sort((A,_)=>m(A.list)-m(_.list)||A.i-_.i).map((A)=>A.list),v.list.filter((A)=>A.frame===R.id)].filter((A)=>A.length):[v.list];for(let A of z){let _={},et=new Set;for(let Q of[0,1,2]){let Ct=0;for(let ut of A.filter((ct)=>r[ct.id]===Q)){let ct=c(ut.id).filter((Lt)=>Object.hasOwn(_,Lt)).map((Lt)=>_[Lt]),ft=Q===0||!ct.length?Ct:Math.min(...ct),Gt=ft;for(let Lt=0;Lt<99;Lt++){let I=[ft+Lt,ft-Lt].find((tt)=>tt>=0&&!et.has(`${Q},${tt}`));if(I!=null){Gt=I;break}}et.add(`${Q},${Gt}`),_[ut.id]=Gt,Ct=Gt+1}}let St=Math.max(...Object.values(_))+1;for(let Q of A)p[Q.id]=h+_[Q.id];h+=St}}let b={};for(let v of t.blocks)b[v.id]=e?[r[v.id]&&!this.st.stack?1:0,p[v.id]]:[p[v.id],r[v.id]];let u=(v)=>{let R=[...new Set(t.blocks.map((z)=>b[z.id][v]))].sort((z,A)=>z-A);return Object.fromEntries(R.map((z,A)=>[z,A]))},g=u(0),w=u(1),S={},L={};for(let v of t.blocks)S[v.id]=g[b[v.id][0]],L[v.id]=w[b[v.id][1]];let C=Object.keys(g).length,B=Object.keys(w).length,H=Object.fromEntries(Object.entries(w).map(([v,R])=>[R,Number(v)])),y=Object.fromEntries(Object.entries(g).map(([v,R])=>[R,Number(v)])),x=(v)=>[r[v],n[v]??99,o[v]??99,this.K[v].index],$=(v,R)=>{let z=x(v),A=x(R);for(let _=0;_<z.length;_++)if(z[_]!==A[_])return z[_]-A[_];return 0},E={};for(let v of t.blocks)(E[`${S[v.id]},${L[v.id]}`]=E[`${S[v.id]},${L[v.id]}`]||[]).push(v.id);for(let v of Object.keys(E))E[v].sort($);let T=Array(C).fill(e?this.L.phone:this.L.minW);for(let v of t.blocks)T[S[v.id]]=Math.max(T[S[v.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(v))),Math.ceil(this.wordW(v)));let F={},O={};for(let v of t.blocks)F[v.id]=this.blockText(v,T[S[v.id]]),O[v.id]=F[v.id].h;this.SM=this.spineMap();let N=(v,R)=>{let z=null;return t.links.forEach((A,_)=>{if(A.from===v&&A.to===R||A.from===R&&A.to===v){let et=this.linkLabel(_);if(et)z=!z||et.w>z.w?et:z}}),z},K=(v,R)=>{let z=null;for(let A of this.SM.rails){let _=t.links[A.link];if(_.from===v&&_.to===R||_.from===R&&_.to===v){let et=this.rowsOf([{n:A.i,text:t.spine.steps[A.i].say,tone:"marker"}],this.T.step);z=!z||et.w>z.w?et:z}}return z},[U,j]=e?this.L.phoneGutter:this.L.gutter,V=Array(Math.max(0,C-1)).fill(U),it=Array(Math.max(0,B-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),gt={},$t=(v)=>{let R=v.frame&&this.F[v.frame];return!R?[]:R.parent?[R.id,R.parent]:[R.id]},Dt=(v,R)=>{let z=$t(v),A=$t(R);return(z.filter((_)=>!A.includes(_)).length+A.filter((_)=>!z.includes(_)).length)*this.L.frame},rt=(v,R)=>t.links.some((z,A)=>(z.from===v&&z.to===R||z.from===R&&z.to===v)&&[...this.SM.on[A]||[],...this.SM.rails.filter((_)=>_.link===A).map((_)=>_.i)].some((_)=>t.spine.steps[_].waitsFor));if(!s)for(let v of t.blocks)for(let R of t.blocks){if(v.id>=R.id)continue;let z=N(v.id,R.id),A=K(v.id,R.id);if(!z&&!A)continue;let _=Math.max(z?z.w:0,A?A.w:0),et=Math.max(z?z.h:0,A?A.h:0),St=Dt(v,R)+(rt(v.id,R.id)?36:0);if(L[v.id]===L[R.id]&&Math.abs(S[v.id]-S[R.id])===1){let Q=Math.min(S[v.id],S[R.id]);V[Q]=Bt(Math.max(V[Q],_+18+St),U,j+St)}if(S[v.id]===S[R.id]&&Math.abs(L[v.id]-L[R.id])===1){let Q=Math.min(L[v.id],L[R.id]);it[Q]=Bt(Math.max(it[Q],et+20+St),it[Q],130+St)}if(S[v.id]===S[R.id]&&L[v.id]===L[R.id]){let Q=E[`${S[v.id]},${L[v.id]}`],Ct=Q.indexOf(v.id),ut=Q.indexOf(R.id);if(Math.abs(Ct-ut)===1)gt[Q[Math.max(Ct,ut)]]=Math.max(gt[Q[Math.max(Ct,ut)]]||0,et+16)}}if(!s)for(let v of this.SM.free){let R=t.spine.steps[v];if(!R.waitsFor)continue;if(L[R.from]===L[R.to]&&Math.abs(S[R.from]-S[R.to])===1){let z=Math.min(S[R.from],S[R.to]);V[z]=Math.max(V[z],(this.waitSize(R.waitsFor,80).w+14)/0.7)}if(S[R.from]===S[R.to]&&Math.abs(L[R.from]-L[R.to])===1){let z=Math.min(L[R.from],L[R.to]);it[z]=Math.max(it[z],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let Vt=(v,R)=>R===0?0:Math.max(this.L.stack,gt[v]||0),Rt=(v)=>v.reduce((R,z,A)=>R+O[z]+Vt(z,A),0),Ot={};for(let v of Object.values(E)){let R=0;v.forEach((z,A)=>{R+=Vt(z,A),Ot[z]=R,R+=O[z]})}for(let v of Object.values(E)){let R=v[0];if(this.K[R].kind!=="service")continue;let z=c(R).filter((A)=>L[A]===L[R]&&S[A]!==S[R]&&this.K[E[`${S[A]},${L[A]}`][0]].kind!=="service").map((A)=>Ot[A]+Math.min(O[A],80));O[R]=Math.max(O[R],...z)}let bt=Array(B).fill(0);for(let[v,R]of Object.entries(E)){let z=Number(v.split(",")[1]);bt[z]=Math.max(bt[z],Rt(R))}let Tt=i&&!s&&new Set(Object.values(e?y:H)).size>1,Ft=this.L.margin+(!e&&Tt?this.L.lane:0),Nt=[],ee=Ft;for(let v=0;v<C;v++)Nt[v]=ee,ee+=T[v]+(v<C-1?V[v]:0);let Kt=ee,qt=Kt-Ft,It=s?[]:lt(t.thesis,Math.max(qt,300),this.ty.thesis),_t=this.L.margin,jt=_t+It.length*this.ty.thesis.lh,Ht=jt+(s?14:e&&Tt?64:62),Yt=[],se=Ht;for(let v=0;v<B;v++)Yt[v]=se,se+=bt[v]+(v<B-1?it[v]:0);let de=se,Mt={};for(let[v,R]of Object.entries(E)){let[z,A]=v.split(",").map(Number),_=Yt[A];R.forEach((et,St)=>{_+=Vt(et,St),Mt[et]={x:Nt[z],y:_,w:T[z],h:O[et]},_+=O[et]})}let xe=(v,R)=>{let z=v.map((Q)=>Mt[Q]),A=Math.min(...z.map((Q)=>Q.x)),_=Math.min(...z.map((Q)=>Q.y)),et=Math.max(...z.map((Q)=>Q.x+Q.w)),St=Math.max(...v.map((Q)=>Mt[Q].y+Mt[Q].h+(this.sil(this.K[Q])==="chip"?8:0)));return{x:A-R,y:_-R,w:et-A+R*2,h:St-_+R*2}},ke=(v)=>{let R=Math.min(...v.map((A)=>A.x)),z=Math.min(...v.map((A)=>A.y));return{x:R,y:z,w:Math.max(...v.map((A)=>A.x+A.w))-R,h:Math.max(...v.map((A)=>A.y+A.h))-z}},Pt=[],Xt={};for(let v of t.frames){if(v.scope==="machine")continue;let R=t.blocks.filter((A)=>A.frame===v.id).map((A)=>A.id);if(!R.length)continue;let z=xe(R,this.L.frame);if(v.scope==="process")Xt[v.id]=z;Pt.push({f:v,rect:z})}for(let v of t.frames.filter((R)=>R.scope==="machine")){let R=t.blocks.filter((A)=>A.frame===v.id).map((A)=>A.id),z=[...R.length?[xe(R,this.L.frame)]:[],...t.frames.filter((A)=>A.parent===v.id&&Xt[A.id]).map((A)=>at(Xt[A.id],this.L.inset))];if(z.length)Pt.push({f:v,rect:ke(z)})}Pt.sort((v,R)=>(v.f.scope==="machine"?0:1)-(R.f.scope==="machine"?0:1));let ne=It.length?Math.max(...It.map((v)=>ot(v,this.ty.thesis)))+6:0,oe=[...t.blocks.map((v)=>at(Mt[v.id],v.critical&&!s?14:2)),...t.blocks.map((v)=>this.marksZone(v.id,Mt[v.id])).filter(Boolean),...ne?[{x:Ft,y:_t,w:ne,h:jt-_t+8}]:[]],M=[...oe];for(let v of Pt){let R=ot(v.f.label,this.ty.frame)+10,z=this.ty.frame.lh+2,A=v.rect,_={x:A.x+14,y:A.y-z/2,w:R,h:z},et={x:A.x+14,y:A.y+A.h-z/2,w:R,h:z},St=v.f.scope==="process"?[et,{...et,x:A.x+A.w-14-R},_]:[_,{..._,x:A.x+A.w-14-R}],Q=(ct)=>M.filter((ft)=>ve(at(ct,2),ft)),Ct=(ct)=>!Q(ct).length,ut=St.find(Ct);if(!ut&&v.f.scope!=="process"){let ct={..._,y:Math.min(...Q(_).map((Gt)=>Gt.y))-z-3},ft=ct.y+z/2;if(A.y-ft<=40&&Ct(ct))ut=ct,v.rect={...A,y:ft,h:A.h+A.y-ft}}if(!ut&&s){v.label=null;continue}if(!ut)ut=[...St,et,{...et,x:A.x+A.w-14-R}].map((ct)=>[ct,M.reduce((ft,Gt)=>ft+ve(ct,Gt),0)]).sort((ct,ft)=>ct[1]-ft[1])[0][0];v.label=ut,M.push(at(ut,3))}let P=[];if(Tt&&e)for(let v=0;v<C;v++){let R=t.blocks.filter((A)=>S[A.id]===v).map((A)=>r[A.id]),z=y[v]===0?t.lanes[0]:R.every((A)=>A===2)?t.lanes[2]:t.lanes[1];P.push({text:z,x:Nt[v],y:Ht-40,w:T[v],vertical:!1})}else if(Tt)for(let v=0;v<B;v++)P.push({text:t.lanes[H[v]],x:this.L.margin-6,y:Yt[v],h:bt[v],vertical:!0});let W=[...Object.values(Mt),...Pt.flatMap((v)=>v.label?[v.rect,v.label]:[v.rect]),...It.length?[{x:Ft,y:_t,w:Math.max(qt,...It.map((v)=>ot(v,this.ty.thesis)+6)),h:jt-_t}]:[]],G=ke(W),D=this.st.stack&&C===1?22:40,Y=[Nt[0]-D,...Nt.slice(0,-1).map((v,R)=>v+T[R]+V[R]/2),Kt+D],X=[Ht-26,...Yt.slice(0,-1).map((v,R)=>v+bt[R]+it[R]/2),de+40];return{box:Mt,text:F,frames:Pt,lanes:P,thesis:{x:Ft,y:_t,lines:It,w:qt},vg:Y,hg:X,ext:G,colX:Nt,colW:T,rowY:Yt,rowH:bt,gx:S,gy:L,col:p,fixed:oe}}route(){let t=this.G,e=this.B,s=ts(t.box,t.vg,t.hg,t.frames.map((f)=>f.label).filter(Boolean)),n=e.links.map((f,d)=>d).sort((f,d)=>(this.SM.on[d]?1:0)-(this.SM.on[f]?1:0)||(this.rec.has(f)?1:0)-(this.rec.has(d)?1:0)||(e.links[f].kind==="sync"?0:1)-(e.links[d].kind==="sync"?0:1)||f-d),o=[],a=[],i={};for(let f of n){let d=e.links[f],l=s(d.from,d.to,o),m=[d.from,d.to].sort().join("|"),p=i[m]=(i[m]||0)+1;if(p>1&&l.straight){let h=(p%2===0?1:-1)*Math.ceil((p-1)/2)*10,b=l.pts[0][1]===l.pts[1][1]?1:0;for(let u of l.pts)u[b]+=h}a[f]=l,o.push(l.pts)}es(a),this.spread(a);let c=[...a.filter(Boolean).map((f)=>f.pts),...this.SM.rails.map((f)=>Me([...a[f.link].pts].reverse(),-13))],r=(f)=>c.some((d)=>this.crossesRect(d,at(f,3)));for(let f of t.frames){let d=f.label;if(!d||!r(d))continue;let l=[...t.fixed,...t.frames.filter((b)=>b!==f&&b.label).map((b)=>at(b.label,3))],m=(b)=>!r(b)&&l.every((u)=>!ve(b,u)),h=[...new Set([d.y,f.rect.y-d.h/2,f.rect.y+f.rect.h-d.h/2])].flatMap((b)=>Array.from({length:Math.max(0,Math.floor((f.rect.w-d.w-28)/12)+1)},(u,g)=>({...d,x:f.rect.x+14+g*12,y:b}))).find(m);if(h)Object.assign(d,h)}this.go=s,this.taken=o,this.routes=a}spread(t){let e=new Map,s=this.B;t.forEach((o,a)=>{if(!o||o.loose)return;let i=s.links[a];[[0,i.from],[o.pts.length-1,i.to]].forEach(([c,r])=>{let f=o.pts[c],d=this.G.box[r],l=Math.abs(f[0]-d.x)<1?"l":Math.abs(f[0]-d.x-d.w)<1?"r":Math.abs(f[1]-d.y)<1?"t":"b",m=`${r}:${l}`;if(!e.has(m))e.set(m,[]);e.get(m).push({r:o,pi:c,ax:l==="l"||l==="r"?1:0,bx:d})})});let n=(o,a)=>{if(o.r.straight)for(let i of o.r.pts)i[o.ax]+=a;else{o.r.pts[o.pi][o.ax]+=a;let i=o.pi===0?1:o.pi-1;o.r.pts[i][o.ax]+=a}};for(let o of e.values()){if(o.length<2)continue;o.sort((a,i)=>a.r.pts[a.pi][a.ax]-i.r.pts[i.pi][i.ax]);for(let a=1;a<o.length;a++){let i=o[a-1].r.pts[o[a-1].pi][o[a-1].ax],c=o[a],r=c.r.pts[c.pi][c.ax];if(r-i>=16)continue;let f=c.ax===1?c.bx.y+c.bx.h-8:c.bx.x+c.bx.w-8;n(c,Math.min(i+16,f)-r)}}for(let[o,a]of e){if(!o.endsWith(":t"))continue;let i=a[0].bx,c=this.marksZone(o.slice(0,-2),i);if(!c)continue;let r=c.x-10;for(let f of[...a].sort((d,l)=>l.r.pts[l.pi][0]-d.r.pts[d.pi][0])){let d=f.r.pts[f.pi][0];if(d<=r){r=d-16;continue}if(r<i.x+8)break;n(f,r-d),r-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>at(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,o]=t[s],[a,i]=t[s+1];if(Math.max(n,a)>e.x&&Math.min(n,a)<e.x+e.w&&Math.max(o,i)>e.y&&Math.min(o,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[o,a]of Object.entries(e||{}))if(a!=null)n.setAttribute(o,a);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,o,a,i){let c=this.el("text",{x:e,y:s,"font-size":o.size,"font-weight":o.weight,class:`${o.sans?"t-sans ":""}${a||""}`,"text-anchor":i||"start"},t);return n.forEach((r,f)=>{let d=this.el("tspan",{x:e,dy:f===0?0:o.lh},c);d.textContent=r}),c}render(){this.G=this.arrange(),this.route();let t=this.G;this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let o=this.el("g",{class:"overview"},this.svg);this.layers={ov:o,frames:this.el("g",{},o),lanes:this.el("g",{class:"lanes"},o),links:this.el("g",{},o),captions:this.el("g",{},o),spineRing:this.el("g",{class:"spine"},o),pathRing:this.el("g",{},o),blocks:this.el("g",{},o),spine:this.el("g",{class:"spine"},o),labels:this.el("g",{},o),notes:this.el("g",{},o),path:this.el("g",{class:"pathlayer"},o),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let a of this.B.blocks)this.drawBlock(a);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,o)=>{if(n&&!this.rec.has(o))for(let[a,i]of n.pts)t.push({x:a-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=yt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((o)=>ot(o,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=hn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=yt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let o=t.label;if(o)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),o.x+5,o.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),o=ot(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],a=this.text(this.layers.lanes,t.x,s,o,this.T.lane,"t-caps t-ink3","middle");a.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),a.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(l,m,p)=>this.R(l,m,p),s=(l)=>this.O(l);return{gear:(l,m,p,h)=>{e("k-ink2",t.circle(m,p,h*2,s({strokeWidth:1.6})),l),e("k-ink2",t.circle(m,p,h*0.8,s({strokeWidth:1.3})),l);for(let b=0;b<8;b++){let u=b*Math.PI/4;e("k-ink2",t.line(m+Math.cos(u)*h,p+Math.sin(u)*h,m+Math.cos(u)*(h+4),p+Math.sin(u)*(h+4),s({strokeWidth:2,roughness:0.6})),l)}},person:(l,m,p,h,b)=>{let u=b||"k-ink2";e(u,t.circle(m,p,16*h,s({strokeWidth:1.6})),l),e(u,t.line(m,p+8*h,m,p+30*h,s({strokeWidth:1.6})),l),e(u,t.line(m-11*h,p+16*h,m+11*h,p+16*h,s({strokeWidth:1.6})),l),e(u,t.line(m,p+30*h,m-9*h,p+44*h,s({strokeWidth:1.6})),l),e(u,t.line(m,p+30*h,m+9*h,p+44*h,s({strokeWidth:1.6})),l)},key:(l,m,p,h,b)=>{let u=b||"k-ink2";e(u,t.circle(m,p,34*h,s({strokeWidth:1.8})),l),e(u,t.circle(m,p,10*h,s({strokeWidth:1.4})),l),e(u,t.line(m+17*h,p,m+78*h,p,s({strokeWidth:2})),l),e(u,t.line(m+60*h,p,m+60*h,p+13*h,s({strokeWidth:2})),l),e(u,t.line(m+72*h,p,m+72*h,p+10*h,s({strokeWidth:2})),l)},cycle:(l,m,p,h,b,u)=>{let g=b||"k-ink2",w=u||1.8,S=-0.3,L=Math.PI*1.65,C=(E)=>[m+Math.cos(E)*h,p+Math.sin(E)*h],[B,H]=C(-0.3),[y,x]=C(L);e(g,t.path(`M ${B} ${H} A ${h} ${h} 0 1 1 ${y} ${x}`,s({strokeWidth:w})),l);let $=Math.atan2(Math.cos(L),-Math.sin(L));e(g,t.line(y,x,y-Math.cos($-0.5)*7,x-Math.sin($-0.5)*7,s({strokeWidth:w})),l),e(g,t.line(y,x,y-Math.cos($+0.5)*7,x-Math.sin($+0.5)*7,s({strokeWidth:w})),l)},plug:(l,m,p)=>{e("k-ink2",t.rectangle(m-8,p-4,16,12,s({strokeWidth:1.6})),l),e("k-ink2",t.line(m-4,p-4,m-4,p-11,s({strokeWidth:1.8})),l),e("k-ink2",t.line(m+4,p-4,m+4,p-11,s({strokeWidth:1.8})),l),e("k-ink2",t.line(m,p+8,m,p+14,s({strokeWidth:1.6})),l)},shield:(l,m,p)=>e("k-ink2",t.path(`M ${m} ${p-9} L ${m+8} ${p-6} L ${m+7} ${p+3} Q ${m+4} ${p+8} ${m} ${p+10} Q ${m-4} ${p+8} ${m-7} ${p+3} L ${m-8} ${p-6} Z`,s({strokeWidth:1.5})),l),prompt:(l,m,p)=>{e("k-ink2",t.linearPath([[m-7,p-5],[m-1,p],[m-7,p+5]],s({strokeWidth:1.6})),l),e("k-ink2",t.line(m+1,p+6,m+8,p+6,s({strokeWidth:1.6})),l)},sheet:(l,m,p)=>{e("k-ink2",t.polygon([[m-7,p-9],[m+3,p-9],[m+7,p-5],[m+7,p+9],[m-7,p+9]],s({strokeWidth:1.4})),l)}}}glyph(t,e,s,n,o,a){let i=this.rc,c=a||"k-ink2",r=o/44,f=Math.max(1.1,1.7*Math.min(1,r*1.15)),d=(y)=>this.O({strokeWidth:f,roughness:0.7,bowing:0.6,...y}),l=(y)=>s+y*r,m=(y)=>n+y*r,p=(y)=>this.R(c,y,e),h=(y,x,$,E,T)=>p(i.line(l(y),m(x),l($),m(E),d(T))),b=(y,x)=>p(i.linearPath(y.map(([$,E])=>[l($),m(E)]),d(x))),u=(y,x)=>p(i.polygon(y.map(([$,E])=>[l($),m(E)]),d(x))),g=(y,x,$,E)=>p(i.circle(l(y),m(x),$*r,d(E))),w=(y,x,$,E,T)=>p(i.rectangle(l(y),m(x),$*r,E*r,d(T))),S=(y,x,$,E,T)=>p(i.ellipse(l(y),m(x),$*r,E*r,d(T))),L=(y,x)=>p(i.path(y.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,($,E,T)=>`${l(+E)} ${m(+T)}`),d(x))),C=(y,x,$)=>{b([[y-Math.cos($-0.55)*6,x-Math.sin($-0.55)*6],[y,x],[y-Math.cos($+0.55)*6,x-Math.sin($+0.55)*6]])},B=(y,x,$,E)=>{h(y,x,$,E),C($,E,Math.atan2(E-x,$-y))},H={relay:()=>{h(-20,-7,20,-7),h(-20,7,20,7),B(-14,-1,10,-1),B(14,13,-10,13),b([[-20,-15],[-20,15]]),b([[20,-15],[20,15]])},gate:()=>{h(-20,20,20,20),h(0,2,0,20,{strokeWidth:f*1.4}),g(0,-2,9),h(4,-2,22,-2),h(-2,2,-11,17),h(-2,-6,-11,-21),w(-6,16,12,4)},router:()=>{h(-21,0,-6,0),B(-6,0,18,-15),B(-6,0,20,0),B(-6,0,18,15),g(-6,0,5)},guard:()=>{u([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),b([[-7,0],[-2,6],[8,-7]],{strokeWidth:f*1.3})},queue:()=>{for(let y of[-13,0,13])h(-21,y+6,8,y+6,{strokeWidth:f*0.7}),w(-19,y-4,7,8),w(-9,y-4,7,8);h(12,-19,12,19,{strokeWidth:f*1.6}),B(13,0,22,0)},pool:()=>{w(-12,-19,30,22),w(-16,-12,30,22),w(-20,-5,30,22),g(-5,6,8),h(-5,1,-5,6),h(-5,6,-1,8)},log:()=>{for(let y=0;y<4;y++)w(-21+y*10,-3,9,12);h(19,-3,19,9,{strokeLineDash:[2,3]}),B(14,-20,14,-7)},recovery:()=>{S(0,-2,16,6),h(-8,-2,-8,8),h(8,-2,8,8),L("M -8,8 Q 0,12 8,8"),L("M 13,-14 A 18 18 0 1 1 -14,-13"),C(-14,-13,-2.3)},handoff:()=>{w(-22,-9,14,18,{strokeLineDash:[4,3]}),w(8,-9,14,18),B(-6,0,6,0),u([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{L("M -21,0 Q 0,-20 21,0"),L("M -21,0 Q 0,20 21,0"),g(0,0,13),g(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{g(-10,0,18),g(-10,0,6),h(-1,0,21,0),h(15,0,15,7),h(20,0,20,5)},budget:()=>{L("M -19,8 A 19 19 0 0 1 19,8");for(let y of[-160,-125,-90,-55,-20]){let x=y*Math.PI/180;h(Math.cos(x)*15,8+Math.sin(x)*15,Math.cos(x)*19,8+Math.sin(x)*19)}B(0,8,11,-5),h(-21,13,21,13)},timer:()=>{g(0,0,38),h(0,0,0,-12),h(0,0,9,5);for(let[y,x]of[[0,-16],[16,0],[0,16],[-16,0]])h(y*0.85,x*0.85,y,x)},uploader:()=>{L("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),B(0,20,0,-6),h(-12,20,12,20)},codec:()=>{L("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),L("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),h(-3,-3,3,-3),h(-3,4,3,4)},compactor:()=>{for(let y of[-9,0,9])h(-6,y,6,y,{strokeWidth:f*1.3});B(-21,0,-10,0),B(21,0,10,0),h(-21,-14,-21,14),h(21,-14,21,14)},sweeper:()=>{h(16,-20,-2,4,{strokeWidth:f*1.3}),u([[-2,2],[5,8],[-6,20],[-18,12]]);for(let y of[0.3,0.6])h(-2+7*y,2+6*y,-18+18*y,12+8*y);g(12,16,2.5),g(18,12,2)},cache:()=>{u([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{g(0,0,36),h(-6,-9,-6,4,{strokeWidth:f*1.5}),h(6,-9,6,4,{strokeWidth:f*1.5}),h(0,10,0,16)},ui:()=>{w(-21,-15,42,30),h(-21,-7,21,-7);for(let y=0;y<3;y++)g(-16+y*6,-11,3);w(-15,-2,14,11),h(4,0,15,0),h(4,6,12,6)},tool:()=>{w(-21,-15,42,30),b([[-13,-6],[-5,0],[-13,6]],{strokeWidth:f*1.3}),h(-1,7,11,7,{strokeWidth:f*1.3})},docs:()=>{u([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),b([[6,-20],[6,-11],[15,-11]]);for(let y of[-4,3,10])h(-8,y,9,y,{strokeWidth:f*0.8})},sdk:()=>{u([[-15,-6],[5,-6],[5,16],[-15,16]]),u([[-15,-6],[-6,-16],[14,-16],[5,-6]]),u([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{g(0,0,22),g(0,0,8);for(let y=0;y<8;y++){let x=y*Math.PI/4;h(Math.cos(x)*11,Math.sin(x)*11,Math.cos(x)*16,Math.sin(x)*16,{strokeWidth:f*1.4})}}};(H[t]||H.module)()}storeGlyph(t,e,s,n,o,a){let i=o/44,c={x:s-20*i,y:n-16*i,w:40*i,h:30*i},r=Ye[t]||"pages";if(r==="key"){this.glyph("keys",e,s,n,o,a);return}this.outline(r,e,c,{cls:a||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let o=this.rc,a=(u,g)=>this.R(u,g,e),{mini:i,cls:c,...r}=n,f=(u)=>this.O({...r,...u}),{x:d,y:l,w:m,h:p}=s,h=c||"k-ink",b=i||1;if(t==="cylinder"){let u=10*b;a(h,o.ellipse(d+m/2,l+u,m,u*2,f())),a(h,o.line(d,l+u,d,l+p-u,f())),a(h,o.line(d+m,l+u,d+m,l+p-u,f())),a(h,o.path(`M ${d} ${l+p-u} A ${m/2} ${u} 0 0 0 ${d+m} ${l+p-u}`,f()));return}if(t==="bucket"){let u=13*b,g=Math.min(16*b,m*0.08);a(h,o.ellipse(d+m/2,l+u,m,u*2,f())),a(h,o.line(d,l+u,d+g,l+p,f())),a(h,o.line(d+m,l+u,d+m-g,l+p,f())),a(h,o.path(`M ${d+g} ${l+p} Q ${d+m/2} ${l+p+9*b} ${d+m-g} ${l+p}`,f()));return}if(t==="key"||t==="external"){let u=12*b;a(h,o.path(`M ${d+u} ${l} L ${d+m-u} ${l} Q ${d+m} ${l} ${d+m} ${l+u} L ${d+m} ${l+p-u} Q ${d+m} ${l+p} ${d+m-u} ${l+p} L ${d+u} ${l+p} Q ${d} ${l+p} ${d} ${l+p-u} L ${d} ${l+u} Q ${d} ${l} ${d+u} ${l} Z`,f()));return}if(t==="page"){a(h,o.polygon([[d,l],[d+m-18,l],[d+m,l+18],[d+m,l+p],[d,l+p]],f())),a(h,o.polygon([[d+m-18,l],[d+m-18,l+18],[d+m,l+18]],f({strokeWidth:1.4})));return}if(a(h,o.rectangle(d,l,m,p,f())),t==="service")a(h,o.line(d+6,l+4,d+6,l+p-4,f({strokeWidth:1.4})));if(t==="app"){a(h,o.line(d,l+20,d+m,l+20,f({strokeWidth:1.6})));for(let u=0;u<3;u++)a("k-ink2",o.circle(d+13+u*12,l+10,6,f({strokeWidth:1.2})))}if(t==="package")a(h,o.line(d,l+14,d+m,l+14,f({strokeWidth:1.4}))),a("k-ink2",o.line(d+m/2,l,d+m/2,l+14,f({strokeWidth:1.4})));if(t==="pages")a("k-ink3",o.linearPath([[d+6,l],[d+6,l-6],[d+m+6,l-6],[d+m+6,l+p-6],[d+m,l+p-6]],f({strokeWidth:1.3})));if(t==="chip")for(let u=0;u<7;u++){let g=d+(u+0.5)*m/7;a(h,o.line(g,l+p,g,l+p+8*b,f({strokeWidth:1.8*Math.max(b,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],o=n.k,a=this.sil(t),{x:i,y:c,w:r,h:f}=s;this.seed=yt(`block-${t.id}`);let d=!!this.o.compact,l=this.el("g",{class:"block","data-block":t.id,tabindex:d?null:0,role:d?null:"button","aria-label":d?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:c-8,width:r+16,height:f+16},l);let m=this.el("g",{class:"ring"},l);this.R("k-hl",this.rc.rectangle(i-7,c-7,r+14,f+14,this.O({strokeWidth:5,roughness:1.8})),m),this.el("rect",{class:"paper",x:i+2,y:c+2,width:r-4,height:f-4,rx:6},l);let p=this.doodle(),h=this.unbuilt(t),b={strokeWidth:2.3,...h?{strokeLineDash:[9,6],roughness:1.5}:{}};if(a==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,c+f-15,r-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),l);if(this.outline(a,l,s,b),l.addEventListener("click",(C)=>{if(this.dragMoved)return;C.stopPropagation(),this.pickShape(t.id)}),l.addEventListener("keydown",(C)=>{if(C.key==="Enter"||C.key===" ")C.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:l,box:s},d){if(this.text(l,i+o.l,c+o.t+this.ty.name.size-3,n.name,this.ty.name,""),h)this.pill(l,i+o.l,c+f-o.b-19,t.status,"warn");this.drawBadges(t,l);return}if(a==="actor")p.person(l,i+r-22,c+16,0.62),this.R("k-ink2",this.rc.rectangle(i+r-44,c+22,11,19,this.O({strokeWidth:1.3})),l);if(a==="service")p.gear(l,i+r-21,c+25,7);if(a==="worker")p.cycle(l,i+r-21,c+25,8);if(a==="external")p.plug(l,i+r-21,c+25);if(a==="key")p.key(l,i+r-42,c+28,0.38);if(t.kind==="log")for(let C=0;C<4;C++)this.R("k-ink2",this.rc.rectangle(i+r-o.r-68+C*17,c+f-o.b-15,13,9,this.O({strokeWidth:1.1,roughness:0.7})),l);let u=c+o.t+this.ty.name.size-3;this.text(l,i+o.l,u,n.name,this.ty.name,""),u+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(l,i+o.l,u,n.role,this.T.role,"t-ink2");let g=c+o.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(l,i+o.l,g,n.strip),g+=44;for(let C of n.heaps){let B=Math.max(46,C.lines.length*this.T.heap.lh+18);this.drawHeapIn(l,C,{x:i+10,y:g,w:r-20,h:B}),g+=B+8}let w=this.tagOf(t),S=c+f-o.b-19,L=i+o.l;if(w)L=this.pill(l,L,S,w,"")+6;if(h)this.pill(l,L,S,t.status,"warn");this.drawBadges(t,l)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let o=this.el("g",{class:"strip"},t);n.forEach((a,i)=>{let c=e+16+i*46;if(this.glyph((this.shapeOf(a)||{}).shape||"module",o,c,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(c+19,s+18,c+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),o)}),this.el("title",{},o).textContent=n.map((a)=>this.labelOf(a)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return ot(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,o){let a=this.pillW(n),i=this.el("g",{class:`pill ${o}`},t);return this.el("rect",{x:e,y:s,width:a,height:17,rx:8.5},i),this.text(i,e+7,s+12.5,[n.toUpperCase()],this.T.tag,`t-caps ${o==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+a}markList(t,e,s,n){let o=n.size+9;return t.map((a)=>{let i=a.tone==="ask",c=i?`? ${a.text}`:ye[a.tone]?`${ye[a.tone]} ${a.text}`:a.text,r=ot(c,n)+16,f=e-r;return e=f-6,i?{d:a,label:c,ask:i,x:f,y:s-3,w:r,h:27,ty:n}:{d:a,label:c,ask:i,x:f,y:s-o/2+7,w:r,h:o,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((a)=>a.x)),o=Math.min(...s.map((a)=>a.y));return{x:n-4,y:o-3,w:Math.max(...s.map((a)=>a.x+a.w))-n+8,h:Math.max(...s.map((a)=>a.y+a.h))-o+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=at(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let c=this.el("g",{class:"bub"},t);this.el("title",{},c).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(c,e.x,e.y,e.w),this.text(c,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let o={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],a=this.el("g",{class:`bd ${un[e.d.tone]}`},t);this.el("title",{},a).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},a),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},a);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},a);if(ye[e.d.tone]){let c=this.el("tspan",{class:o},i);c.textContent=ye[e.d.tone];let r=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":o},i);r.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${o}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let a=1;a<t.length-1;a++){let[i,c]=t[a-1],[r,f]=t[a],[d,l]=t[a+1],m=Math.hypot(r-i,f-c)||1,p=Math.hypot(d-r,l-f)||1,h=Math.min(s,m/2,p/2);n+=` L ${r-(r-i)/m*h} ${f-(f-c)/m*h} Q ${r} ${f} ${r+(d-r)/p*h} ${f+(l-f)/p*h}`}let o=t[t.length-1];return`${n} L ${o[0]} ${o[1]}`}drawArrow(t,e,s,n,o,a,i){this.R(a,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[c,r]=e[e.length-2],[f,d]=e[e.length-1],l=Math.atan2(d-r,f-c),m=9+s*1.6,p=(u)=>[f-Math.cos(l)*u,d-Math.sin(l)*u],h=(u,g)=>[f-Math.cos(l)*(u+m)+Math.cos(l+Math.PI/2)*g*m*0.5,d-Math.sin(l)*(u+m)+Math.sin(l+Math.PI/2)*g*m*0.5];if(o==="fill"){let[u,g,w]=[p(0),h(0,1),h(0,-1)];this.el("path",{d:`M ${u[0]} ${u[1]} L ${g[0]} ${g[1]} L ${w[0]} ${w[1]} Z`,class:i},t);return}let b=(u)=>{let g=p(u),w=h(u,1),S=h(u,-1);this.R(a,this.rc.linearPath([w,g,S],this.O({strokeWidth:s,roughness:0.6})),t)};if(b(0),o==="double")b(7)}drawAck(){if(this.o.compact)return;this.seed=yt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((g)=>this.SM.on[g].includes(t)),[n,o]=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,a=Math.abs(n[1]-o[1])<Math.abs(n[0]-o[0]),i=(g)=>{let w=n[0]+(o[0]-n[0])*g,S=n[1]+(o[1]-n[1])*g;return{cx:w,cy:S,bar:a?{x:w-4,y:S-19,w:8,h:38}:{x:w-19,y:S-4,w:38,h:8}}},c=this.obstacles(),r=(g)=>c.reduce((w,S)=>w+ve(at(g.bar,2),S),0),f=[0.3,0.2,0.42,0.12,0.55,0.65].map(i).filter((g)=>this.place.free(at(g.bar,6))),d=[...this.routes.filter(Boolean).map((g)=>g.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],l=(g)=>!d.some((w)=>this.crossesRect(w,g)),m=[this.waitSize(e,140),this.waitSize(e,80)],p=({cx:g,cy:w,bar:S},L)=>(a?[[S.x+S.w+3,w-L.h-3],[S.x+S.w+3,w+3],[S.x-L.w-3,w-L.h-3],[S.x-L.w-3,w+3],[g-L.w/2,S.y-L.h-2],[g-L.w/2,S.y+S.h+2]]:[[S.x+S.w+4,w-L.h/2],[S.x-L.w-4,w-L.h/2],[g+3,S.y-L.h-2],[g+3,S.y+S.h+2]]).map(([C,B])=>({x:C,y:B,w:L.w,h:L.h})),h=[!0,!1].flatMap((g)=>f.flatMap((w)=>m.flatMap((S)=>p(w,S).filter((L)=>this.place.free(L)&&(!g||l(L))).map((L)=>({x:w,r:L,z:S})))))[0],b=h?h.x:f[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(i).reduce((g,w)=>r(w)<r(g)?w:g);this.place.add(at(b.bar,3)),this.checks[`bar${t}`]=at(b.bar,3);let u=h?{r:h.r,z:h.z}:{r:this.place.around(m[0],at(b.bar,4),d),z:m[0]};if(h)this.place.add(u.r);if(u.r)this.checks[`lab${t}`]=u.r;return{...b,horiz:a,cap:u}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:o,horiz:a,cap:i}=this.bars[t],c=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},c).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:o.x,y:o.y,width:o.w,height:o.h},c),this.R("k-red",this.rc.rectangle(o.x,o.y,o.w,o.h,this.O({strokeWidth:1.8,roughness:0.6})),c);for(let f=1;f<4;f++){let d=f/4;if(a)this.R("k-red",this.rc.line(o.x,o.y+o.h*d-3,o.x+o.w,o.y+o.h*d+3,this.O({strokeWidth:2.2,roughness:0.4})),c);else this.R("k-red",this.rc.line(o.x+o.w*d-3,o.y,o.x+o.w*d+3,o.y+o.h,this.O({strokeWidth:2.2,roughness:0.4})),c)}if(this.el("circle",{cx:a?s:o.x,cy:a?o.y:n,r:4,class:"disc stop"},c),!i.r)return;let r=this.el("g",{class:"ack-lab"},c);this.drawRows(r,i.r,i.z,"plain"),r.querySelectorAll("text").forEach((f)=>f.setAttribute("class","t-red halo")),this.placed.push(i.r)}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}drawLinks(){let t=this.B,e=Ae(this.obstacles(),this.stackBand());this.place=e,this.placed=[];let s=this.G.frames.map(({rect:r})=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h],[r.x,r.y]]),n=[...this.routes.filter(Boolean).map((r)=>r.pts),...s];this.labEls=[],this.linkEls=[];let o=(r,f,d)=>{let l=e(r,f,d);if(l)this.placed.push(l.r);return l};this.leads=[];let a=(r,f,d)=>{if(!f||!f.leader)return;this.leads.push(f.leader),this.R(`${d||"k-ink3"} lead`,this.rc.line(f.leader[0][0],f.leader[0][1],f.leader[1][0],f.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),r)};this.leader=a,this.railPts={};for(let r of this.SM.rails)this.railPts[r.i]=Me([...this.routes[r.link].pts].reverse(),-13);this.loosePts={};for(let r of this.SM.free){let f=t.spine.steps[r];if(f.from!==f.to)this.loosePts[r]=this.loose(f.from,f.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((r,f)=>{if(r.waitsFor)this.bars[f]=this.waitBar(f,r.waitsFor)});let i=t.links.map((r,f)=>f).sort((r,f)=>(this.SM.on[f]?1:0)-(this.SM.on[r]?1:0)||(this.rec.has(r)?1:0)-(this.rec.has(f)?1:0)||r-f);for(let r of i){let f=t.links[r],d=this.routes[r],l=!!this.SM.on[r],m=dn[f.kind];this.seed=yt(`link-${r}-${f.from}-${f.to}`);let p=this.rec.has(r)&&!l?" rec":"",h=this.el("g",{class:`link${p}`,"data-link":r},this.layers.links);this.drawArrow(h,d.pts,l?2.8:m.sw,l?null:m.dash,l?"fill":m.head,l?"k-marker":m.cls,l?"fh-marker":m.fh),this.linkEls[r]=h;let b=this.linkLabel(r);if(!b)continue;let u=o(b,d.pts,n.filter((w)=>w!==d.pts));if(!u)continue;let g=this.el("g",{class:`lab${p}`,"data-link":r},this.layers.labels);if(a(g,u),this.drawRows(g,u.r,b,l?"spine":"plain",l?(w,S)=>this.wireStep(w,S.n,null):null),l&&f.label){let w=this.rowsOf([{text:f.label}],this.T.link),S=this.el("g",{class:"lab plain gone","data-link":r},this.layers.labels);this.drawRows(S,{x:u.r.x+(u.r.w-w.w)/2,y:u.r.y+(u.r.h-w.h)/2,w:w.w,h:w.h},w,"plain"),this.labEls.push({g:S,i:r,plain:!0})}this.labEls.push({g,i:r,spine:l})}let c=this.layers.spine;for(let r of this.SM.rails){let f=this.railPts[r.i];this.seed=yt(`rail-${r.i}`);let d=this.el("g",{class:"step","data-step":r.i},c);this.drawArrow(d,f,1.6,null,"open","k-marker","fh-marker");let l=this.rowsOf([{n:r.i,text:t.spine.steps[r.i].say,tone:"marker"}],this.T.step),m=o(l,f,n);if(m)a(d,m,"k-marker"),this.drawRows(d,m.r,l,"spine");this.wireStep(d,r.i,null)}for(let r of this.SM.free){let f=t.spine.steps[r],d=this.el("g",{class:"step","data-step":r},c);this.seed=yt(`spine-free-${r}`),this.drawLoose(d,f,t.spine.steps,"marker",!1,this.T.step,r,this.el("g",{class:"step","data-step":r},this.layers.spineRing),e,n),this.wireStep(d,r,null)}this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,o]=[t,e].sort(),a=this.go(n,o,this.taken).pts;return{pts:Me(n===t?a:[...a].reverse(),9)}}drawLoose(t,e,s,n,o,a,i,c,r,f=[]){let d=this.rowsOf([{n:i,text:e.say,tone:n}],a),l=this.el("g",{class:"step","data-step":i}),m=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",p=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let g=this.G.box[e.from],w=this.heapBox(e),S=c||t;if(w){let B=this.el("g",{class:"hl"},S);this.R("k-hl",this.rc.rectangle(w.x-4,w.y-4,w.w+8,w.h+8,this.O({strokeWidth:8,roughness:1.2})),B),this.R(m,this.rc.rectangle(w.x-3,w.y-3,w.w+6,w.h+6,this.O({strokeWidth:2.4,roughness:1.1})),S);let H=r.around(d,{x:g.x,y:w.y,w:g.w,h:g.y+g.h-w.y},f);if(H){let y=(O,N,K,U)=>N<K?[N,K-3]:O>U?[O,U+3]:Array(2).fill((Math.max(O,K)+Math.min(N,U))/2),[x,$]=y(H.x,H.x+H.w,w.x,w.x+w.w),[E,T]=y(H.y,H.y+H.h,w.y,w.y+w.h),F=[[x,E],[$,T]];this.drawArrow(t,F,2,o?[8,6]:null,"fill",m,m.replace("k-","fh-")),this.drawRows(l,H,d,p),this.placed.push(H)}return t.append(l),l}let L=this.el("g",{class:"hl"},S);this.R("k-hl",this.rc.rectangle(g.x-9,g.y-9,g.w+18,g.h+18,this.O({strokeWidth:9,roughness:1.2})),L),this.R(m,this.rc.rectangle(g.x-6,g.y-6,g.w+12,g.h+12,this.O({strokeWidth:2.4,roughness:1.3,...o?{strokeLineDash:[10,7]}:{}})),S);let C=r.around(d,at(g,8),f);if(C)this.drawRows(l,C,d,p),this.placed.push(C);return t.append(l),l}let h=this.loose(e.from,e.to,s),b=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(h.pts),this.O({strokeWidth:12,roughness:0.5})),b),this.drawArrow(this.el("g",{class:"loose"},t),h.pts,2.6,o?[11,8]:null,"fill",m,m.replace("k-","fh-"));let u=r(d,h.pts,[...f,h.pts],f.length>0);if(u)this.leader(l,u,m),this.drawRows(l,u.r,d,p),this.placed.push(u.r);return t.append(l),l}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((o)=>t.at.includes(o)||t.flows.some((a)=>this.flows[a]&&(this.flows[a].from===o||this.flows[a].to===o)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,o){let a=e.y+3;for(let i of s.rows){let c=this.el("g",{},t);this.el("rect",{x:e.x,y:a-2,width:e.w,height:i.h+4,fill:"transparent"},c);let r=e.x+4;if(i.n!=null){let m=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:r+11,cy:a+11,r:11,class:`disc${m}`},c),this.text(c,r+11,a+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),r+=28}let f=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",d=s.ty.lh,l=i.n!=null&&i.lines.length===1?a+11-d/2:a;if(this.text(c,r,l+s.ty.size-2,i.lines,s.ty,`${f} halo`),o&&i.n!=null)o(c,i);a+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s)=>{let n=lt(s.text,this.st.stack?130:176,this.T.note),o=Math.max(...n.map((r)=>ot(r,this.T.note)))+24,a=n.length*this.T.note.lh+18;if(s.link){let[r,f]=s.link.map((p)=>this.B.owner[p]),d=this.B.links.findIndex((p)=>p.from===r&&p.to===f||p.from===f&&p.to===r),l=d>=0&&this.routes[d];if(!l)return;let m=this.place({w:o+8,h:a+8},l.pts,e);if(!m)return;if(this.placed.push(m.r),m.leader)this.R("k-ink3 lead",this.rc.line(m.leader[0][0],m.leader[0][1],m.leader[1][0],m.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,at(m.r,-4),n,s.text);return}let i=this.G.box[s.block];if(!i)return;let c=this.place.around({w:o+8,h:a+8},at(i,2),e,this.extent());if(!c)return;this.placed.push(c),this.drawSticky(this.layers.notes,at(c,-4),n,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((l)=>l.flows)):null;this.litLinks=e?new Set(this.B.links.map((l,m)=>l.flows.some((p)=>s.has(p))?m:-1).filter((l)=>l>=0)):null;for(let l of this.labEls||[]){let m=e&&e.steps.some((h)=>h.from!==h.to&&this.linkFor(h.from,h.to)===l.i),p=!!e&&!this.litLinks.has(l.i);l.g.classList.toggle("gone",l.plain?!e||m||p:l.spine&&!!e||!!m||p)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((l)=>l instanceof Element?this.boxOf(l):l);for(let l of this.labEls||[])if(!l.g.classList.contains("gone"))n.push(this.boxOf(l.g));let o=Ae(n,this.stackBand()),a={};e.steps.forEach((l)=>{if(l.from!==l.to){let m=this.linkFor(l.from,l.to);if(m>=0){let p=this.B.links[m].from===l.from?"f":"r";(a[m]=a[m]||new Set).add(p)}}});let i={};e.steps.forEach((l,m)=>{if(l.from!==l.to){let p=this.linkFor(l.from,l.to);if(p>=0){let h=a[p].size>1?`${p}:${this.B.links[p].from===l.from?"f":"r"}`:String(p);(i[h]=i[h]||[]).push(m)}}});let c=this.routes.filter(Boolean).map((l)=>l.pts),r=e.steps.map((l)=>l.from!==l.to&&this.linkFor(l.from,l.to)<0?this.loose(l.from,l.to,e.steps).pts:null),f=[],d=new Set;e.steps.forEach((l,m)=>{let p=l.risk?"red":l.stop?"ink2":"marker",h=l.from===l.to?-1:this.linkFor(l.from,l.to);this.seed=yt(`path-${e.id}-${m}`);let b=this.el("g",{class:"step","data-step":m},t);if(h<0){let u=this.drawLoose(b,l,e.steps,p,!!l.risk,this.T.step,m,this.el("g",{class:"step","data-step":m},this.layers.pathRing),o,[...c,...r.filter((g,w)=>g&&w!==m)]);if(l.stop){let g=this.boxOf(b);this.octagon(b,g.x-12,g.y+11)}this.wireStep(u,m,e),f.push(u)}else{let u=this.routes[h].pts,g=this.B.links[h].from===l.from,w=a[h].size>1,S=g?u:w?Me([...u].reverse(),-11):[...u].reverse(),L=w?`${h}:${g?"f":"r"}`:String(h),C=this.el("g",{class:"hl"},b);this.R("k-hl",this.rc.path(this.arrowPath(S),this.O({strokeWidth:12,roughness:0.5})),C);let B=p==="red"?"k-red":p==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(b,S,2.8,l.risk?[11,8]:null,"fill",B,B.replace("k-","fh-")),l.stop){let H=S.length>2?S[Math.floor(S.length/2)]:[(S[0][0]+S[1][0])/2,(S[0][1]+S[1][1])/2];this.octagon(b,H[0],H[1])}if(!d.has(L)){d.add(L);let H=i[L].map(($)=>{let E=e.steps[$];return{n:$,text:E.say,tone:E.risk?"red":E.stop?"ink2":"marker"}}),y=this.rowsOf(H,this.T.step),x=o(y,S,c,!0);if(x){let $=this.el("g",{class:"step","data-step":m},t);this.leader($,x,"k-marker"),this.drawRows($,x.r,y,"spine",(E,T)=>this.wireStep(E,T.n,e)),f.push($)}}}this.wireStep(b,m,e)}),t.append(...f)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(o,a)=>[e+Math.cos(Math.PI/8+a*Math.PI/4)*10,s+Math.sin(Math.PI/8+a*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((o)=>o.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes, .thesis").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((x)=>this.items[x]),n=new Set(s),o=(x)=>this.items[x]&&this.items[x].type==="component",a=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=a&&a.scope==="process"?this.B.blocks.filter((x)=>x.id!==t&&x.frame===a.id).map((x)=>x.id):[],c=(x)=>{if(n.has(x))return x;let $=this.blockOf[x];if(!$||$===t)return null;return i.includes($)?`sib:${$}`:`ghost:${$}`},r=Object.values(this.flows).filter((x)=>n.has(x.from)||n.has(x.to)),f=this.walkFlows(),d=e.kind==="worker",l=(x)=>x.kind!=="control"&&(d||x.critical||x.mode==="sync"),m=r.filter((x)=>n.has(x.to)&&o(x.to)&&!n.has(x.from)&&c(x.from)&&x.kind!=="control"),p=m.filter((x)=>f.has(x.id)).sort((x,$)=>f.get(x.id)-f.get($.id)),h=m.filter((x)=>x.kind==="sync"),b=[...new Set((p.length?p:h.length?h:m).map((x)=>x.to))],u={},g=(x)=>{u[x]=0;let $=[x];while($.length){let E=$.shift();for(let T of r){if(T.from!==E||!n.has(T.to)||!o(T.to)||Object.hasOwn(u,T.to)||!l(T))continue;u[T.to]=u[E]+1,$.push(T.to)}}};for(let x of b)if(!Object.hasOwn(u,x))g(x);if(!Object.keys(u).length&&s.some(o))g(s.find(o));let w=(x)=>r.some(($)=>f.has($.id)&&($.from===x||$.to===x)),S=Object.keys(u).sort((x,$)=>u[x]-u[$]||(w($)?1:0)-(w(x)?1:0)||s.indexOf(x)-s.indexOf($)),L=new Set(S),C={};for(let x of s){if(!o(x)||L.has(x))continue;let $=r.filter((T)=>T.kind==="control"&&(T.from===x&&L.has(T.to)||T.to===x&&L.has(T.from)));if(!$.length)continue;let E=$.map((T)=>T.from===x?T.to:T.from).sort((T,F)=>u[T]-u[F])[0];C[x]=E}let B=s.filter((x)=>this.items[x].type==="store"&&this.items[x].medium==="memory"),H=s.filter((x)=>o(x)&&!L.has(x)&&!C[x]),y=s.filter((x)=>!o(x)&&!B.includes(x));return{b:e,ids:s,mine:n,node:c,touching:r,path:S,depth:u,guards:C,heap:B,rest:H,others:y,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,o=lt(s.label,n,this.T.member),a=this.shapeOf(t),i=a&&a.role?lt(a.role,n,this.T.mrole):[],c=s.status!=="live",r=a&&a.shape==="guard"?20:0;return{name:o,role:i,h:Math.max(78,14+o.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(c?20:0)+14+r)}}memberPath(t,e){let{x:s,y:n,w:o,h:a}=e;if(t==="gate")return`M ${s} ${n} L ${s+o} ${n+a*0.12} L ${s+o} ${n+a*0.88} L ${s} ${n+a} Z`;if(t==="relay")return`M ${s} ${n} H ${s+o-16} L ${s+o} ${n+a/2} L ${s+o-16} ${n+a} H ${s} L ${s+8} ${n+a/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+o} V ${n+a-24} Q ${s+o} ${n+a-8} ${s+o/2} ${n+a} Q ${s} ${n+a-8} ${s} ${n+a-24} Z`;let i=t==="watcher"?Math.min(a/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+o} V ${n+a} H ${s} Z`;return`M ${s+i} ${n} H ${s+o-i} Q ${s+o} ${n} ${s+o} ${n+i} V ${n+a-i} Q ${s+o} ${n+a} ${s+o-i} ${n+a} H ${s+i} Q ${s} ${n+a} ${s} ${n+a-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>ot(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[o,a]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,c=lt(e.name,n-i-12,this.T.link);return{w:n,h:o+c.length*this.T.link.lh+a,name:c,sil:s,top:o,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,o=this.G.box[e],a=he.has(n.kind),i=this.walkFlows(),c={},r={},f=60,d=30,l=lt(n.name,520,this.T.title),m=lt(n.role,560,this.T.role),p=l.length*this.T.title.lh+m.length*this.T.role.lh+50,h=new Map;for(let M of s.touching){let P=s.node(M.from),W=s.node(M.to);if(!P||!W||P===W)continue;let G=[P,W].sort().join("|");if(!h.has(G))h.set(G,{a:P,z:W,flows:[],back:!1,nums:[]});let D=h.get(G);if(D.flows.push(M),P!==D.a)D.back=!0}for(let[M,P]of i){let W=this.flows[M];if(!W)continue;let G=s.node(W.from),D=s.node(W.to);if(G&&D&&G!==D){let Y=h.get([G,D].sort().join("|"));if(Y)Y.nums.push([P,W]);continue}if(G&&G===D&&G.startsWith("ghost:")){let Y=[...h.values()].filter((X)=>(X.a===G||X.z===G)&&X.nums.length).sort((X,v)=>v.flows.filter((R)=>R.critical).length-X.flows.filter((R)=>R.critical).length)[0];if(Y)Y.nums.push([P,W])}}let b=[...h.values()];for(let M of b){M.nums.sort((G,D)=>G[0]-D[0]),M.strength=Math.max(...M.flows.map((G)=>G.kind==="control"?0:G.mode==="async"?1:2));let P=M.flows.find((G)=>s.node(G.from)===M.a&&i.has(G.id))||M.flows.find((G)=>s.node(G.from)===M.a)||M.flows[0],W=M.flows.map((G)=>G.label).find(Boolean);if(M.size=M.nums.length?this.rowsOf(M.nums.map(([G,D])=>({n:G-1,text:D.label||this.walkSteps()[G-1].say,tone:"marker"})),this.T.link,104):W?this.rowsOf([{text:P.label||W}],this.T.link,104):null,P&&s.node(P.from)!==M.a)[M.a,M.z]=[M.z,M.a]}let u=new Set(s.path),g=(M)=>M.nums.length>0||[M.a,M.z].some((P)=>s.heap.includes(P)||P.startsWith("sib:"))||u.has(M.a)&&u.has(M.z)||s.guards[M.a]===M.z||s.guards[M.z]===M.a||(u.has(M.a)||u.has(M.z))&&s.mine.has(M.a)&&s.mine.has(M.z);for(let M of b)M.tier=g(M)?0:2;let w=(M)=>M.strength*10+M.flows.filter((P)=>P.critical).length;for(let M of new Set(b.flatMap((P)=>[P.a,P.z]))){if(u.has(M)||b.some((W)=>W.tier<2&&(W.a===M||W.z===M)))continue;let P=b.filter((W)=>W.a===M||W.z===M).sort((W,G)=>w(G)-w(W))[0];if(P)P.tier=1}let S=(M,P)=>Math.max(0,...b.filter((W)=>W.size&&W.tier<2&&(W.a===M&&W.z===P||W.a===P&&W.z===M)).map((W)=>W.size.w));if(a){let M=s.ids.filter((X)=>this.items[X].type==="store"),P=s.ids.filter((X)=>this.items[X].type!=="store"),W=p;for(let X of M){let v=this.contentsCard(this.items[X]);c[X]={x:0,y:W,w:v.w,h:v.h},r[X]={kind:"card",card:v},W+=v.h+f}let G=Math.max(...M.map((X)=>c[X].w)),D=Math.max(90,...P.map((X)=>Math.max(...M.map((v)=>S(X,v)+30)))),Y=p;for(let X of P){let v=this.memberW(X,200),R=this.memberSize(X,v);c[X]={x:G+D,y:Y,w:v,h:R.h},r[X]={kind:"member",size:R},Y+=R.h+f}}else{let M=[];for(let I of s.path)(M[s.depth[I]]=M[s.depth[I]]||[]).push(I);let P={},W={};M.forEach((I,tt)=>I.forEach((dt,xt)=>{P[dt]=tt,W[dt]=xt}));let G={};for(let[I,tt]of Object.entries(s.guards))(G[tt]=G[tt]||[]).push(I);for(let[I,tt]of Object.entries(G)){let dt=P[I],xt=Math.min(...M[dt].map((st)=>W[st])),kt=Math.max(...M[dt].map((st)=>W[st])),Z=xt;tt.forEach((st,nt)=>{if(P[st]=dt,nt%2===0)Z-=1,W[st]=Z;else kt+=1,W[st]=kt;M[dt].push(st)})}let D=Object.keys(P),Y=M.length,X=M.map((I)=>Math.max(...I.map((tt)=>this.memberW(tt,196)))),v={};for(let I of D)v[I]=this.memberSize(I,X[P[I]]);let R=[...new Set(D.map((I)=>W[I]))].sort((I,tt)=>I-tt),z=Object.fromEntries(R.map((I)=>[I,Math.max(...D.filter((tt)=>W[tt]===I).map((tt)=>v[tt].h))])),A=[];for(let I=0;I<Y-1;I++){let tt=64;for(let dt of M[I])for(let xt of M[I+1])if(W[dt]===W[xt])tt=Math.max(tt,S(dt,xt)+24);A[I]=Math.min(tt,150)}let _=[],et=0;for(let I=0;I<Y;I++)_[I]=et,et+=X[I]+(I<Y-1?A[I]:0);let St=et,Q={};R.slice(0,-1).forEach((I,tt)=>{let dt=R[tt+1],xt=52;for(let kt of D)for(let Z of D)if(W[kt]===I&&W[Z]===dt&&P[kt]===P[Z])xt=Math.max(xt,S(kt,Z)?b.find((st)=>st.a===kt&&st.z===Z||st.a===Z&&st.z===kt).size.h+22:0);Q[I]=Math.min(xt,110)});let Ct={},ut=p;R.forEach((I)=>{Ct[I]=ut,ut+=z[I]+(Q[I]||0)});for(let I of D){let tt=X[P[I]];c[I]={x:_[P[I]],y:Ct[I in W?W[I]:0]+(z[W[I]]-v[I].h)/2,w:tt,h:v[I].h},r[I]={kind:"member",size:v[I]}}let ct=ut,ft=s.heap;if(ft.length){let I=D.filter((wt)=>b.some((Wt)=>Wt.a===wt&&ft.includes(Wt.z)||Wt.z===wt&&ft.includes(Wt.a))).map((wt)=>P[wt]),tt=I.length?Math.min(...I):0,dt=I.length?Math.max(...I):Y-1;if(dt===tt&&Y>1)if(dt<Y-1)dt+=1;else tt-=1;let xt=Y?_[tt]:0,kt=Math.max(Y?_[dt]+X[dt]-xt:0,420),Z=kt-120-this.pillW("in memory"),st=ft.map((wt)=>{let Wt=this.shapeOf(wt);return{m:wt,name:lt(this.labelOf(wt),Z,this.T.member),role:lt(Wt&&Wt.role?Wt.role:this.items[wt].what||"",Z,this.T.mrole)}}),nt=ct+f-12;for(let wt of st){let Wt=Math.max(70,16+wt.name.length*this.T.member.lh+wt.role.length*this.T.mrole.lh+16);c[wt.m]={x:xt,y:nt,w:kt,h:Wt},r[wt.m]={kind:"heap",lines:wt},nt+=Wt+18}ct=nt-18}let Lt=[...[...s.rest,...s.others].map((I)=>({id:I,w:this.memberW(I,196),h:this.memberSize(I,this.memberW(I,196)).h})),...s.sibs.map((I)=>({id:`sib:${I}`,w:226,h:this.sibSize(I).h}))];if(Lt.length){let I={...c},tt=(Z)=>{let st=b.filter((nt)=>nt.a===Z||nt.z===Z).map((nt)=>nt.a===Z?nt.z:nt.a).filter((nt)=>I[nt]).map((nt)=>I[nt].x+I[nt].w/2);return st.length?st.reduce((nt,wt)=>nt+wt,0)/st.length:null};Lt.forEach((Z,st)=>{let nt=tt(Z.id);Z.want=nt==null?Z.id.startsWith("sib:")?1/0:st*1000:nt}),Lt.sort((Z,st)=>(Z.id.startsWith("sib:")?1:0)-(st.id.startsWith("sib:")?1:0)||Z.want-st.want);let dt=ct+f+10,xt=Math.max(...Lt.map((Z)=>Z.h)),kt=0;for(let Z of Lt){let st=Number.isFinite(Z.want)?Z.want-Z.w/2:kt,nt=Math.max(kt,Math.min(st,kt+40));c[Z.id]={x:nt,y:dt+(xt-Z.h)/2,w:Z.w,h:Z.h},r[Z.id]=Z.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(Z.id.slice(4))}:{kind:"member",size:this.memberSize(Z.id,Z.w)},kt=nt+Z.w+52}ct=dt+xt}}let L=Object.values(c),C=Math.max(...L.map((M)=>M.x+M.w),ot(l[0],this.T.title)+40),B=Math.max(...L.map((M)=>M.y+M.h)),H={x:-d,y:0,w:C+d*2,h:B+d},y=[...new Set(b.flatMap((M)=>[M.a,M.z]).filter((M)=>M.startsWith("ghost:")))].map((M)=>M.slice(6)),x=(M)=>{if(this.K[M].kind==="actor")return!0;let W=s.touching.filter((D)=>(this.blockOf[D.from]===M||this.blockOf[D.to]===M)&&D.kind!=="control"),G=W.filter((D)=>i.has(D.id)).sort((D,Y)=>i.get(D.id)-i.get(Y.id))[0]||W.find((D)=>D.kind==="sync");if(G)return this.blockOf[G.from]===M&&s.path.includes(G.to);return this.G.col[M]<this.G.col[e]},$=(M)=>{let P=b.filter((D)=>D.a===`ghost:${M}`||D.z===`ghost:${M}`).map((D)=>D.a===`ghost:${M}`?D.z:D.a).filter((D)=>c[D]),W=P.filter((D)=>s.path.includes(D)).sort((D,Y)=>s.depth[D]-s.depth[Y]),G=(x(M)&&W.length?W.slice(0,1):P).map((D)=>c[D].y+c[D].h/2);return G.length?G.reduce((D,Y)=>D+Y,0)/G.length:B/2},E=(M)=>Bt(Math.max(0,...b.filter((P)=>P.size&&P.tier<2&&M.some((W)=>P.a===`ghost:${W}`||P.z===`ghost:${W}`)).map((P)=>P.size.w))+24,64,160),T=y.filter(x),F=y.filter((M)=>!x(M)),O=(M,P)=>{let W=M.map((D)=>({o:D,s:this.ghostSize(D),c:$(D)})).sort((D,Y)=>D.c-Y.c),G=-1/0;for(let D of W){let Y=Math.max(G+26,D.c-D.s.h/2);c[`ghost:${D.o}`]={x:P(D.s.w),y:Y,w:D.s.w,h:D.s.h},r[`ghost:${D.o}`]={kind:"ghost",size:D.s,o:D.o},G=Y+D.s.h}},N=E(T),K=E(F);O(T,(M)=>H.x-N-M),O(F,()=>H.x+H.w+K);let U=Object.values(c),j=Math.min(H.x,...U.map((M)=>M.x))-30,V=Math.min(0,...U.map((M)=>M.y))-26,it=Math.max(H.x+H.w,...U.map((M)=>M.x+M.w))+30,gt=Math.max(H.y+H.h,...U.map((M)=>M.y+M.h))+30,$t=it-j,Dt=gt-V,rt=Math.min(o.w/$t,o.h/Dt)*1.25,Vt=[o.x+o.w/2,o.y+o.h/2],Rt=Vt[0]-$t*rt/2-j*rt,Ot=Vt[1]-Dt*rt/2-V*rt,bt=this.el("g",{class:"inside-art",transform:`translate(${Rt} ${Ot}) scale(${rt})`},t);this.inK=rt,this.inBox={x:Rt+j*rt,y:Ot+V*rt,w:$t*rt,h:Dt*rt};let Tt=s.path[0]&&c[s.path[0]],Ft=T.length?c[`ghost:${T[0]}`]:Tt;this.inAnchor={x:Rt+(Ft?Math.min(Ft.x,H.x)-30:j)*rt,y:Ot+(Tt?Tt.y+Tt.h/2:Dt/2)*rt},this.seed=yt(`inside-${e}`);let Nt=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(H.x,H.y,H.w,H.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),bt);let ee=this.el("g",{class:"in-title"},bt);this.text(ee,H.x+22,40,l,this.T.title,""),this.text(ee,H.x+22,40+(l.length-1)*this.T.title.lh+28,m,this.T.role,"t-ink2");let Kt=[{x:H.x+14,y:8,w:Math.max(ot(l[0],this.T.title),...m.map((M)=>ot(M,this.T.role)))+20,h:p-30}];if(Nt){let M=Nt.toUpperCase(),P=ot(M,this.T.lane)+16,W=this.text(bt,H.x+H.w-P-8,24,[M],this.T.lane,"t-caps t-ink3");W.setAttribute("letter-spacing","1.2"),W.classList.add("in-tag"),Kt.push({x:H.x+H.w-P-14,y:8,w:P+12,h:24})}let qt={};for(let[M,P]of Object.entries(c))if(Kt.push(at(P,5)),r[M].kind==="member"||r[M].kind==="card"||r[M].kind==="heap")qt[M]=this.marksOf(M,P),Kt.push(...qt[M].map((W)=>at(W,2)));let It=[],_t=[],jt=[...new Set(Object.values(c).flatMap((M)=>[M.x,M.x+M.w]))].sort((M,P)=>M-P);for(let M=0;M<jt.length-1;M++)if(jt[M+1]-jt[M]>30&&!Object.values(c).some((P)=>P.x<jt[M]+1&&P.x+P.w>jt[M+1]-1))It.push((jt[M]+jt[M+1])/2);It.push(j+14,it-14);let Ht=[...new Set(Object.values(c).flatMap((M)=>[M.y,M.y+M.h]))].sort((M,P)=>M-P);for(let M=0;M<Ht.length-1;M++)if(Ht[M+1]-Ht[M]>26&&!Object.values(c).some((P)=>P.y<Ht[M]+1&&P.y+P.h>Ht[M+1]-1))_t.push((Ht[M]+Ht[M+1])/2);_t.push(gt-14,p-11,V+14);let Yt=ts(c,It,_t,Kt.slice(0,Nt?2:1)),se=[],de=[...b].sort((M,P)=>M.tier-P.tier||P.nums.length-M.nums.length||P.strength-M.strength||(M.a.startsWith("ghost:")?1:0)-(P.a.startsWith("ghost:")?1:0)),Mt=new Map;for(let M of de){let P=Yt(M.a,M.z,se);Mt.set(M,P),se.push(P.pts)}es([...Mt.values()]);let xe=this.el("g",{},bt),ke=this.el("g",{},bt),Pt=this.el("g",{},bt),Xt=this.el("g",{},bt);for(let[M,P]of Object.entries(c)){let W=r[M];if(W.kind==="member")this.drawMember(Pt,M,P,W.size,qt[M]);else if(W.kind==="card")this.drawCard(Pt,{id:M,...P,...W.card},qt[M]);else if(W.kind==="heap")this.drawHeap(Pt,M,P,W.lines,qt[M]);else if(W.kind==="sib")this.drawSib(Pt,M.slice(4),P,W.size);else if(W.kind==="ghost")this.drawGhost(xe,W.o,P,W.size)}let ne=Ae(Kt),oe=[...Mt.values()].map((M)=>M.pts);for(let M of de){let P=Mt.get(M),W=M.nums.length>0,G=M.a.startsWith("ghost:")||M.z.startsWith("ghost:"),D=M.tier===2,Y=this.el("g",{class:`edge${W?" lit":""}${D?" faint":""}`,"data-a":M.a,"data-b":M.z},ke);this.el("path",{d:this.arrowPath(P.pts),class:"hit"},Y);let X=W?"k-marker":D||M.strength===0?"k-ink3":M.strength===1||G?"k-ink2":"k-ink";if(this.seed=yt(`edge-${M.a}-${M.z}`),this.drawArrow(Y,P.pts,W?2.6:M.strength===0?1.5:1.9,W?null:M.strength===0?[2,6]:M.strength===1?[9,7]:null,M.strength===2||W?"fill":"open",X,X.replace("k-","fh-")),M.back)this.drawArrow(Y,[...P.pts].reverse().slice(0,2),1.4,null,"open",X,X.replace("k-","fh-"));if(!M.size)continue;let v=ne(M.size,P.pts,oe.filter((z)=>z!==P.pts));if(!v)continue;let R=this.el("g",{class:`elab${W?" lit":""}${D?" faint":""}`,"data-a":M.a,"data-b":M.z},Xt);if(v.leader)this.R("k-ink3",this.rc.line(v.leader[0][0],v.leader[0][1],v.leader[1][0],v.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),R);this.drawRows(R,v.r,M.size,W?"spine":"plain"),this.el("title",{},R).textContent=M.flows.map((z)=>z.label).filter(Boolean).join("; ")}for(let M of this.B.callouts||[]){let P=lt(M.text,170,this.T.note),W=Math.max(...P.map((z)=>ot(z,this.T.note)))+24,G=P.length*this.T.note.lh+18,D=null;if(M.link){let z=de.find((_)=>_.a===M.link[0]&&_.z===M.link[1]||_.a===M.link[1]&&_.z===M.link[0]),A=z&&ne({w:W,h:G},Mt.get(z).pts,oe);if(A&&A.leader)this.R("k-ink3",this.rc.line(A.leader[0][0],A.leader[0][1],A.leader[1][0],A.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),Xt);D=A&&A.r}else{let z=c[M.source]||(M.block===e?c[s.path[0]]:null);if(!z)continue;D=ne.around({w:W,h:G},z,oe,H)}if(!D)continue;this.drawSticky(Xt,D,P,M.text);let Y=Rt+(D.x-30)*rt,X=Ot+(D.y-30)*rt,v=Math.max(this.inBox.x+this.inBox.w,Rt+(D.x+D.w+30)*rt),R=Math.max(this.inBox.y+this.inBox.h,Ot+(D.y+D.h+30)*rt);this.inBox={x:Math.min(this.inBox.x,Y),y:Math.min(this.inBox.y,X),w:0,h:0},this.inBox.w=v-this.inBox.x,this.inBox.h=R-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,Y)}}sibSize(t){let e=this.K[t],s=lt(e.name,200,this.T.member),n=lt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=yt(`note-${n}`);let o=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:yt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),o),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),o),this.text(o,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),o}contentsCard(t){let e=t.holds.map((a)=>{let i=lt(a.text,340,this.T.hold),c=a.note?lt(a.note,340,this.T.small):[];return{h:a,what:i,sub:c,height:i.length*this.T.hold.lh+c.length*this.T.small.lh+14}}),s=lt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((a,i)=>a+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let o=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),o),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let a=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,a+9,i.h.sealed);this.text(n,e.x+40,a+13,i.what,this.T.hold,"");let c=a+13+(i.what.length-1)*this.T.hold.lh;for(let r of i.sub)c+=this.T.small.lh,this.text(n,e.x+40,c,[r],this.T.small,"t-ink3");a+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((o)=>{if(o.dataset.a===e||o.dataset.b===e)o.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let c=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c);let r=a.status!=="live",f=a.type==="actor",d=a.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=yt(`member-${e}`),d==="pool")for(let h of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+h,s.y-h,s.w,s.h,this.O({strokeWidth:1.2})),i);let l=this.memberPath(d,s),m=this.O({strokeWidth:2,...r||f?{strokeLineDash:[7,6]}:{}});if(d==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:l},i),this.R(f?"k-ink2":"k-ink",this.rc.path(l,m),i),d==="queue")for(let h of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*h,s.y,s.x+s.w*h,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(d==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(d==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(a.type==="store")this.storeGlyph(a.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(d,i,s.x+32,s.y+38,40,"k-ink2");let p=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,p,n.name,this.T.member,""),p+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,p,n.role,this.T.mrole,"t-ink2");if(r)this.pill(i,s.x+62,s.y+s.h-26,a.status,"warn");this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(h)=>{if(this.dragMoved)return;h.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(h)=>{if(h.key==="Enter")h.preventDefault(),h.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}, inside the process`},t);this.seed=yt(`heap-${e}`);let c=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(r)=>{if(r.key==="Enter")r.preventDefault(),r.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${o.name}, in the same process`},t);this.seed=yt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),a),this.text(a,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(a,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),o.members.filter((c)=>this.items[c]&&this.items[c].type==="component").slice(0,5).forEach((c,r)=>this.glyph((this.shapeOf(c)||{}).shape||"module",a,s.x+26+r*40,s.y+s.h-22,26,"k-ink3")),a.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(c)=>{if(c.key==="Enter"||c.key===" ")c.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${o.name}`},t);this.seed=yt(`ghost-${e}`);let i=this.doodle(),c={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),a),i.person(a,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),a),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),a);else if(n.sil==="chip")this.outline("chip",a,{x:s.x,y:s.y,w:s.w,h:s.h-9},c);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,a,s,c);else if(this.outline("key",a,s,{...c,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(a,s.x+14,s.y+s.h/2,0.3);this.text(a,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),a.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(r)=>{if(r.key==="Enter"||r.key===" ")r.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,o=!this.o.dialog&&wn();if(this.root.classList.toggle("printing",o),!this.o.dialog&&!o&&!this.o.fill&&!(this.o.noCompact&&e==="wide")){let a=this.maxH(),i=this.sizeOf(e,!1,!1);s=Math.min(t/i.w,a/i.h)<0.84;let c=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let r=this.sizeOf("wide",!0,!1);if(Math.min(t/r.w,a/r.h)<c)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1).w<c}if(!s&&e==="tall")n=t/this.sizeOf("tall",!1,!1).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n)!==this.key)this.lay(e,s,n);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(o);if(cancelAnimationFrame(this.anim),this.setVB(o?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s){return`${this.rev}|${t}|${os}|${e}|${s}`}lay(t,e,s){this.key=this.layoutKey(t,e,s),this.st.layout=t,this.st.stack=s,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s){let n=this.layoutKey(t,e,s);if(!this.full[n]){if(n!==this.key)this.lay(t,e,s);let o=this.margin(e,s);this.full[n]={w:this.G.ext.w+o*2,h:this.G.ext.h+o*2}}return this.full[n]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let c=this.st.shape&&this.inBox?null:this.extentBox(),r=c?c.w+e*2:this.inBox.w*1.06,f=c?c.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(r)} / ${Math.round(f)}`,this.canvas.style.height="auto";return}let s=this.G.ext,n=s.w+e*2,o=s.h+e*2;this.canvas.style.aspectRatio="";let a=this.canvas.getBoundingClientRect().width,i=this.o.compact?a/n:Math.max(a/n,0.84);this.canvas.style.height=`${Math.round(this.o.fill?this.maxH():Math.min(this.maxH(),o*i,o*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,o=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-o/2,w:n,h:o}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,o=n?this.union([this.G.ext,n]):this.G.ext,a={x:o.x-s,y:o.y-s,w:o.w+s*2,h:o.h+s*2},i=Math.min(1.25,t.width/a.w,t.height/a.h);if(i>=0.84)return this.center(a,i);let c=this.st.layout==="tall",r=this.G.thesis,f=at(this.union([...Object.values(this.G.box),...this.G.frames.map((u)=>u.rect),...r.lines.length?[{x:r.x,y:r.y,w:Math.max(...r.lines.map((u)=>ot(u,this.ty.thesis))),h:r.lines.length*this.ty.thesis.lh}]:[]]),s),d=t.width/a.w>=0.84?a:f,l=c?Math.min(t.width/d.w,Math.max(0.84,t.height/a.h),1.25):0.84,m=t.width/l,p=t.height/l;if(n&&(n.w+s*2>m||n.h+s*2>p))return this.fitAspect(at(n,s));let h=(u,g,w)=>w<g?(g+w)/2:Bt(u,g,w),b=a.w<=m?a.x+a.w/2-m/2:h(a.x+a.w/2-m/2,f.x+f.w-m,f.x);return{x:c&&!n?b:h(n?n.x+n.w/2-m/2:a.x,a.x,a.x+a.w-m),y:h(n?n.y+n.h/2-p/2:a.y,a.y,a.y+a.h-p),w:m,h:p}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let o=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(o,1.25));let a=18/this.ty.name.size;if(o>=a)return this.center(n,Math.min(o,1.25));let i=Math.min(1,Math.max(a,t.width/n.w,t.height/n.h)),c=t.width/i,r=t.height/i;return{x:n.w>c?n.x:n.x-(c-n.w)/2,y:n.h>r?n.y:n.y-(r-n.h)/2,w:c,h:r}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:o,w:a,h:i}=t;if(a/i>s){let c=a/s;o-=(c-i)/2,i=c}else{let c=i*s;n-=(c-a)/2,a=c}return{x:n,y:o,w:a,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,o=t.w*n,a=t.h*n,i=this.inBox,c=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-c<a*0.75?c:Bt(this.inAnchor.y-a*0.42,c,i.y+i.h*1.03-a),w:o,h:a}}setVB(t){if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let e=this.canvas.getBoundingClientRect().width;if(e)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/e)})`);let s=this.st.shape&&this.inBox?this.inBox:this.G.ext,n={fl:s.x<t.x-4,ft:s.y<t.y-4,fr:s.x+s.w>t.x+t.w+4,fb:s.y+s.h>t.y+t.h+4};for(let[o,a]of Object.entries(n))this.svg.style.setProperty(`--${o}`,a?o==="fl"||o==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(n).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),o=e||520,a=(c)=>c<0.5?4*c*c*c:1-Math.pow(-2*c+2,3)/2,i=(c)=>{let r=Math.min(1,(c-n)/o),f=a(r);if(this.setVB({x:s.x+(t.x-s.x)*f,y:s.y+(t.y-s.y)*f,w:s.w+(t.w-s.w)*f,h:s.h+(t.h-s.h)*f}),r<1)this.anim=requestAnimationFrame(i)};this.anim=requestAnimationFrame(i)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,c)=>{let r=this.canvas.getBoundingClientRect(),f=this.st.vb;return[f.x+(i-r.left)/r.width*f.w,f.y+(c-r.top)/r.height*f.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e)}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let c=this.canvas.getBoundingClientRect(),r=s.vb.w/c.width;if(e.size===1){let[f,d]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],l=i.clientX-f,m=i.clientY-d;if(Math.hypot(l,m)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)cancelAnimationFrame(this.anim),this.setVB({...s.vb,x:s.vb.x-l*r,y:s.vb.y-m*r})}else if(e.size===2&&s.pts.size===2){let[f,d]=[...e.values()],[l,m]=[...s.pts.values()],p=Math.hypot(l[0]-m[0],l[1]-m[1])/Math.max(Math.hypot(f[0]-d[0],f[1]-d[1]),1),h=(l[0]+m[0])/2,b=(l[1]+m[1])/2,u=s.vb.x+(h-c.left)*r,g=s.vb.y+(b-c.top)*r;this.dragMoved=!0,this.setVB({x:u-(u-s.vb.x)*p,y:g-(g-s.vb.y)*p,w:s.vb.w*p,h:s.vb.h*p})}});let o=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e)}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;i.preventDefault(),cancelAnimationFrame(this.anim);let c=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[r,f]=n(i.clientX,i.clientY),d=this.st.vb;this.setVB({x:r-(r-d.x)*c,y:f-(f-d.y)*c,w:d.w*c,h:d.h*c}),this.zoomed(r,f)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let a=(i)=>{let c=this.st.vb,r=c.x+c.w/2,f=c.y+c.h/2;this.animateTo({x:r-c.w*i/2,y:f-c.h*i/2,w:c.w*i,h:c.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let c=i.target.closest("button")&&i.target.closest("button").dataset.z;if(c==="open"){this.o.onOpen(this.view());return}if(c==="close"){this.o.onClose();return}if(!c||!this.st.vb)return;if(c==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else a(c==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([o,a])=>this.openable(o)&&t>=a.x&&t<=a.x+a.w&&e>=a.y&&e<=a.y+a.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G)this.animateTo(this.home());if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let o=!n&&t.block&&this.K[t.block]?t.block:null;if(o!==this.st.sel)this.st.sel=o,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape)this.animateTo(this.home());if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((o)=>({id:o.id,label:o.label,tone:this.pathTone(o),title:o.title})),n=(o,a)=>`<button type="button" class="smap-chip${o.tone?` ${o.tone}`:""}" data-s="${ht(o.id||"")}"${a==null?"":` aria-pressed="${a}"`}${o.title?` title="${ht(o.title)}"`:""}>${ht(o.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((o)=>n(o,String((o.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((o)=>n(o)).join("")}`,t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(o.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((o)=>o.addEventListener("click",()=>this.o.onOpen({story:o.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=ht(e?e.here():"Whole system"),o=s.map((a,i)=>`<button type="button" data-up="${i}">${ht(a)}</button>`);if(!this.st.shape)o.push(`<b>${n}</b>`);else{let a=ht(this.K[this.st.shape].name);if(o.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${a}</button>`:`<b>${a}</b>`),this.st.part)o.push(`<b>${ht(this.labelOf(this.st.part))}</b>`)}t.innerHTML=o.join(" › "),t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(a.dataset.up)e.up(Number(a.dataset.up));else if(a.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(f)=>`<ol>${f.map((d,l)=>`<li class="${d.risk?"risk":d.stop?"stop":""}"><span class="n">${l+1}</span>${ht(d.say)}${d.waitsFor?` (waits for step ${d.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let f=this.st.part?this.shapeOf(s):null,d=this.st.part?this.labelOf(s):this.K[s].name,l=this.st.part?f?f.role:"":this.K[s].role,m=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${ht(d)}</b>${l?` · ${ht(l)}`:""}${m?`. ${ht(m)}`:""}`;let p=this.o.nav&&this.o.nav.deeper(s);if(p)n+=` <button type="button" class="smap-deeper" data-down="${ht(s)}">${ht(p)} ›</button>`}else if(t)n=`<b>${ht(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((d)=>d.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let o=this.B.spine.steps,a=!s&&t?t.id:null,i=(f)=>f.label&&f.title&&f.label!==f.title?`${f.label}: ${f.title}`:f.title||f.label,c=this.B.paths.filter((f)=>f.steps.length&&f.id!==a).map((f)=>`<div class="smap-storyline" data-story="${ht(f.id)}">${f.tone?`<span class="smap-story-dot ${ht(f.tone)}"></span>`:""}<b>${ht(i(f))}</b> ${e(f.steps)}</div>`).join("");this.readout.innerHTML=`${n}${o.length?`<div class="smap-pathline"><b>${ht(this.B.spine.title)}</b> ${e(o)}</div>`:""}${c}`;let r=this.readout.querySelector(".smap-deeper");if(r)r.addEventListener("click",()=>this.o.nav.down(r.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await ae(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,o=t?".inside-art":".overview",a=(b)=>[...e.querySelectorAll(b.split(",").map((u)=>`${o} ${u.trim()}`).join(", "))],i=(b,u)=>{let g=b.getBoundingClientRect();return{x:g.x+u,y:g.y+u,w:g.width-2*u,h:g.height-2*u}},c=(b,u)=>b.w>0&&b.h>0&&u.w>0&&u.h>0&&b.x<u.x+u.w&&u.x<b.x+b.w&&b.y<u.y+u.h&&u.y<b.y+b.h,r=(b)=>Number(b.getAttribute("font-size"))*b.getScreenCTM().a,f=(b)=>Math.min(99,...a(b).filter((u)=>u.textContent.trim()).map(r)),d=t?[...a(".part > rect.paper, .part > rect.paper2").map((b)=>[`part "${this.labelOf(b.parentNode.dataset.part)}"`,i(b,1)]),...a(".ghostcard > rect.paper, .sibcard > rect.paper").map((b)=>[b.parentNode.getAttribute("aria-label"),i(b,1)]),...a(".in-title text, .in-tag").map((b)=>["the title",i(b,1)])]:[...a(".block").map((b)=>{let u=b.querySelector("rect.hit").getBoundingClientRect(),g=12*n;return[`block "${this.nameOf(b.dataset.block)}"`,{x:u.x+g,y:u.y+g,w:u.width-2*g,h:u.height-2*g}]}),...a(".thesis text, .lanes text").map((b)=>[`the title "${b.textContent.slice(0,24)}"`,i(b,1)])];for(let b of a(".bd, .bub"))d.push([b.classList.contains("bd")?"a badge":"a question badge",i(b,1)]);let l=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",m=[];for(let b of a(".note"))m.push({el:b,r:i(b,4),say:b.textContent.slice(0,32)});for(let b of a(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!b.textContent.trim())continue;m.push({el:b.closest(l.split(",").map((u)=>`${o} ${u.trim()}`).join(", ")),r:i(b,1),say:b.textContent.slice(0,32)})}let p=[];m.forEach((b,u)=>{for(let[g,w]of d)if(c(b.r,w))p.push(`label "${b.say}" overlaps ${g}`);for(let g=u+1;g<m.length;g++)if(m[g].el!==b.el&&c(b.r,m[g].r))p.push(`labels "${b.say}" and "${m[g].say}" overlap`)});let h=t?{note:f(".note text"),part:f(".part > text"),edge:f(".elab text:not(.t-paper)")}:{note:f(".note text"),step:f(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:f(".block > text")};return{clash:[...new Set(p)],font:h,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((p,h)=>[p,h])),n=(p)=>{for(let h=p;h&&h!==t;h=h.parentNode){let b=getComputedStyle(h);if(b.display==="none"||b.visibility==="hidden"||Number(b.opacity)<0.35)return!1}return!0},o=(p)=>{if(!p.startsWith("rgb"))return 0;let h=p.slice(p.indexOf("(")+1,p.indexOf(")")).split(",").map(Number);return h.length===4?h[3]:1},a=(p)=>{let h=p.getBoundingClientRect();return{x:h.x,y:h.y,w:h.width,h:h.height}},i=(p,h)=>Math.max(0,Math.min(p.x+p.w,h.x+h.w)-Math.max(p.x,h.x))*Math.max(0,Math.min(p.y+p.h,h.y+h.h)-Math.max(p.y,h.y)),c=a(t),r=(p)=>p.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||p.parentNode,f=e.filter((p)=>p.tagName==="text"&&p.textContent.trim()&&n(p)).map((p)=>({t:p,r:a(p),i:s.get(p),u:r(p)})).filter((p)=>p.r.w>1&&i(p.r,c)>0),d=e.filter((p)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(p.tagName)&&n(p)).map((p)=>{let h=getComputedStyle(p);return{e:p,r:a(p),i:s.get(p),fill:h.fill!=="none"&&!h.fill.startsWith("url(")&&o(h.fill)*Number(h.fillOpacity)>=0.6,stroke:h.stroke!=="none"&&o(h.stroke)*Number(h.strokeOpacity)>=0.3&&parseFloat(h.strokeWidth)>0.4}}).filter((p)=>p.fill||p.stroke),l=[];for(let p of f)for(let h of d){if(h.i<=p.i||p.u.contains(h.e))continue;let b=i(p.r,h.r);if(!b)continue;let u=p.t.textContent.slice(0,32);if(h.fill){if(b>6&&b/(p.r.w*p.r.h)>0.04)l.push(`a shape is drawn over "${u}"`);continue}let g=h.e.getScreenCTM().inverse(),w=0;for(let S=p.r.y+2;S<p.r.y+p.r.h-1;S+=2.5)for(let L=p.r.x+1;L<p.r.x+p.r.w-1;L+=2.5)if(h.e.isPointInStroke(new DOMPoint(L,S).matrixTransform(g)))w++;if(w>=3)l.push(`a line is drawn through "${u}"`)}let m=[...t.querySelectorAll(".note")].filter(n).map((p)=>[p.textContent.slice(0,32),a(p)]);for(let p of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(p)||getComputedStyle(p).fill!=="none")continue;let h=p.getTotalLength(),b=p.getScreenCTM();for(let[u,g]of m){let w=0;for(let S=0;S<=h;S+=4){let L=p.getPointAtLength(S).matrixTransform(b);if(L.x>g.x+2&&L.x<g.x+g.w-2&&L.y>g.y+2&&L.y<g.y+g.h-2)w++}if(w>=3)l.push(`an arrow runs under the sticky note "${u}"`)}}return[...new Set(l)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==mn(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),o=n.getTotalLength(),a=[];for(let i=0;i<=o;i+=3)a.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:a}}),e=[];return t.forEach((s,n)=>{for(let o of t.slice(n+1))if(s.pts.filter((i)=>o.pts.some((c)=>Math.hypot(i.x-c.x,i.y-c.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,o.n)} and ${Math.max(s.n,o.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(o)=>o.getClientRects().length&&!o.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((o)=>o.textContent.trim()&&t(o)).map((o)=>[o,at(this.boxOf(o),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((o)=>[o,at(this.boxOf(o.querySelector("rect.hit")),-10)]),n=[];for(let o of this.svg.querySelectorAll(".overview .lead")){if(!t(o))continue;let a=o.parentNode,i=o.querySelector("path"),c=i.getTotalLength(),r=[];for(let l=0;l<=c;l+=2)r.push(i.getPointAtLength(l));let f=a.textContent.trim().slice(0,32),d=(l)=>r.filter((m)=>m.x>l.x&&m.x<l.x+l.w&&m.y>l.y&&m.y<l.y+l.h).length>=2;for(let[l,m]of s)if(d(m))n.push(`the leader to "${f}" runs through block "${this.nameOf(l.dataset.block)}"`);for(let[l,m]of e)if(!a.contains(l)&&!l.closest(".block")&&d(m))n.push(`the leader to "${f}" runs through "${l.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(a)=>a.left<t.left-2||a.right>t.right+2||!e&&(a.top<t.top-2||a.bottom>t.bottom+2);for(let a of this.svg.querySelectorAll(".overview .block"))if(n(a.getBoundingClientRect()))s.push(`block "${this.nameOf(a.dataset.block)}" is off screen when the map opens`);for(let a of this.svg.querySelectorAll(".overview > g > .frame"))if(n(a.getBoundingClientRect()))s.push(`group "${this.F[a.dataset.frame].label}" is off screen when the map opens`);let o=this.svg.querySelector(".overview .thesis");if(o&&n(o.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,c)=>s.push({view:t,rule:i,text:c}),o=!!this.st.shape,a=this.clashes(o);for(let i of a.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,c=o?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[r,f]of Object.entries(c))if(a.font[r]<f)n("font",`${r} text renders at ${a.font[r].toFixed(1)} px, want at least ${f}`)}if(o)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!o)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,o,a)=>{o(),await ae(2),e.push(...this.check(`${t}${n}`,a))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((o)=>o.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await ae(2),e}destroy(){this.gone=!0,ze.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function as(t,e,s){if(vn(t),s.font!==!1&&s.skin!=="clean")$n();let n=null,o=null,a=null,i=null,c=null,r=[],f,d=new Promise((g)=>{f=g}),l=(g)=>{if(s.onState)s.onState(g)},m=()=>{if(a&&a.open)a.close()},p=async(g)=>{if(!a)a=document.createElement("dialog"),a.className="smap-dialog",a.addEventListener("cancel",(w)=>{if(w.preventDefault(),!o.escape())m()}),t.append(a);if(a.setAttribute("aria-label",i.thesis),!a.open)a.showModal();if(!o)o=new Oe(a,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:g,onState:(w)=>{if(n.mode)n.want=w;l(w)},onOpen:()=>{},onClose:m});else o.refresh(),o.show(g);return await o.ready,o},h=(g,w)=>{let S=JSON.stringify(g);if(S===c){if(w)u.show(w);return}if(c=S,r=je(g,{derived:s.derived}),r.length){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();n=null,o=null,a=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${r.length===1?"a problem":`${r.length} problems`} to fix</b><ul>${r.map((L)=>`<li>${ht(L)}</li>`).join("")}</ul></div></div>`,f();return}if(i=Sn(g),!n)t.replaceChildren(),n=new Oe(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:l,onOpen:(L)=>{p(L)},onClose:m}),n.ready.then(f);else n.setModel(i,w);if(o)o.setModel(i,w)},u={get problems(){return r},ready:d,update:h,show(g){if(a&&a.open)o.show(g);else if(n)n.show(g)},async reset(){if(m(),n)await n.reset()},audit:async(g={})=>{if(await d,r.length)return r.map((L)=>({view:"home",rule:"valid",text:L}));let w=n;w.root.classList.add("still"),await ae(2);let S=w.check("home",{home:!0,fit:!0});if(g.all){if(!w.o.compact)S.push(...await w.walk(""));else{let L=await p({});L.root.classList.add("still"),await L.reset(),S.push(...L.check("dialog home",{home:!0,fit:L.st.layout==="tall"}),...await L.walk("dialog ")),L.root.classList.remove("still"),m()}if(await w.reset(),ue=!0,w.refresh(),await ae(2),w.o.compact)S.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else S.push(...w.check("print",{}));ue=!1,w.refresh(),await ae(2)}return w.root.classList.remove("still"),S},destroy(){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=u,h(e),u}var is=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),rs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),cs=new Set(["memory","disk","bucket","keys","pages"]),ls=new Set(["sync","async","copy","control"]),En=new Set(["live","planned","retired"]),Rn=new Set(["zone","machine","process"]),Le=new Set(["store","log"]),Tn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var Ut=(t)=>t.nodes||[];function Pe(t){let e={},s={},n={},o=(i,c,r)=>{for(let f of i)e[f.id]=f,s[f.id]=c,n[f.id]=r,o(Ut(f),f.id,r+1)};return o(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let c=[];for(let r=i;r!=null;r=s[r])c.unshift(r);return c}}}function Cn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let d of["name","title"])if(typeof t[d]!=="string"||!t[d].trim())e.push(`"${d}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(d,l)=>{if(typeof d!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(d))e.push(`${l}: id "${d}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[d])e.push(`id "${d}" is used by a ${s[d]} and a ${l}; ids are unique across the doc`);else s[d]=l};for(let d of t.groups||[])n(d.id,"group");let o=(d)=>{for(let l of d){n(l.id,"node");let m=`node "${l.id}"`;if(!l.name)e.push(`${m}: "name" is required`);if(!l.role)e.push(`${m}: "role" is required`);if(!is.has(l.kind))e.push(`${m}: "kind" is "${l.kind}", not one of ${[...is].join(", ")}`);if(l.shape!=null&&!rs.has(l.shape))e.push(`${m}: "shape" is "${l.shape}", not one of ${[...rs].join(", ")}`);if(l.status!=null&&!En.has(l.status))e.push(`${m}: "status" is "${l.status}", not live, planned or retired`);if(Le.has(l.kind)&&!cs.has(l.medium))e.push(`${m}: a ${l.kind} node needs "medium", one of ${[...cs].join(", ")}`);if(!Le.has(l.kind)){for(let p of["medium","tag","holds"])if(l[p]!=null)e.push(`${m}: only store and log nodes take "${p}"`)}if(l.shape==="store"&&!Le.has(l.kind))e.push(`${m}: the store shape belongs to store and log nodes`);o(Ut(l))}};o(t.nodes);for(let d of t.stories||[])n(d.id,"story");let{node:a}=Pe(t),i=Object.fromEntries((t.groups||[]).map((d)=>[d.id,d]));for(let d of t.groups||[]){if(!Rn.has(d.kind||"zone"))e.push(`group "${d.id}": "kind" is "${d.kind}", not zone, machine or process`);if((d.kind||"zone")==="process"&&(!i[d.in]||i[d.in].kind!=="machine"))e.push(`group "${d.id}": a process group needs "in" naming a machine group`);if((d.kind||"zone")!=="process"&&d.in!=null)e.push(`group "${d.id}": only a process group takes "in"`)}for(let d of Object.values(a))if(d.group!=null&&!i[d.group])e.push(`node "${d.id}": "group" names "${d.group}", which is not a group`);let c=(d,l)=>{if(!a[l])e.push(`${d} names "${l}", which is not a node`)};(t.edges||[]).forEach((d,l)=>{if(c(`edge ${l+1} "from"`,d.from),c(`edge ${l+1} "to"`,d.to),d.from===d.to)e.push(`edge ${l+1} joins "${d.from}" to itself`);if(d.kind!=null&&!ls.has(d.kind))e.push(`edge ${l+1}: "kind" is "${d.kind}", not one of ${[...ls].join(", ")}`)});let r=(d,l)=>l.forEach((m,p)=>{if(c(`${d} step ${p+1} "from"`,m.from),c(`${d} step ${p+1} "to"`,m.to),!m.say)e.push(`${d} step ${p+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');r("path",t.path.steps||[]),(t.path.steps||[]).forEach((d,l)=>{if(d.waitsFor!=null&&!(Number.isInteger(d.waitsFor)&&d.waitsFor>=1&&d.waitsFor<=l))e.push(`path step ${l+1}: "waitsFor" is ${d.waitsFor}, which is not an earlier step`)})}let f=new Set;for(let d of t.stories||[]){if(!d.label)e.push(`story "${d.id}": "label" is required`);else if(f.has(d.label))e.push(`story label "${d.label}" is used twice`);if(f.add(d.label),d.tone!=null&&!["ok","fail","pending"].includes(d.tone))e.push(`story "${d.id}": "tone" is "${d.tone}", not ok, fail or pending`);r(`story "${d.id}"`,d.steps||[]),(d.steps||[]).forEach((l,m)=>{if(l.mark!=null&&!["risk","stop"].includes(l.mark))e.push(`story "${d.id}" step ${m+1}: "mark" is "${l.mark}", not risk or stop`);if(l.waitsFor!=null)e.push(`story "${d.id}" step ${m+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((d,l)=>{if(d.on==null===(d.edge==null))e.push(`note ${l+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(d.on!=null)c(`note ${l+1} "on"`,d.on);if(d.edge!=null&&!(t.edges||[]).some((m)=>m.from===d.edge.from&&m.to===d.edge.to||m.from===d.edge.to&&m.to===d.edge.from))e.push(`note ${l+1}: no edge joins "${d.edge.from}" and "${d.edge.to}"`)}),t.start&&t.start.node!=null)c('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((d)=>d.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function He(t,e){let s=Pe(t),n=e==null?t.nodes:Ut(s.node[e]),o=e==null?[]:s.chain(e),a={},i={};for(let y of n){a[y.id]=y.id,i[y.id]=y.id;for(let x of Ut(y))a[x.id]=x.id,i[x.id]=y.id}let c={},r=(y)=>{if(Object.hasOwn(a,y))return[a[y],!1];let x=s.chain(y);if(o.every((E,T)=>x[T]===E))return[x.length>o.length+1?a[x[o.length+1]]:null,!1];let $=0;while($<x.length&&x[$]===o[$])$+=1;return[$===x.length?null:x[$],!0]},f=(y,x)=>{let[$,E]=r(y),[T,F]=r(x);if($==null||T==null||E&&F)return null;for(let[O,N]of[[$,E],[T,F]])if(N)c[O]=!0,i[O]=O;if(i[$]===i[T]&&$===i[$]!==(T===i[T]))$=$===i[$]?T:$,T=$;return[$,T]},d=[],l=new Set;for(let y of t.edges||[]){let x=f(y.from,y.to);if(!x||x[0]===x[1])continue;let $=y.kind||"sync",E=`${x[0]}|${x[1]}|${$}`;if(l.has(E))continue;l.add(E),d.push({from:x[0],to:x[1],...y.label?{label:y.label}:{},style:$})}let m=(y,x)=>{let $=[],E=[],T=null;return y.forEach((F)=>{let O=f(F.from,F.to);if(!O){T=null,E.push(null);return}let N=i[O[0]]===i[O[1]]?i[O[0]]:null;if(N&&T&&T.box===N){T.n+=1,Object.assign(T.step,{from:N,to:N,say:`${T.say} (and ${T.n-1} more)`}),E.push($.length);return}let K={from:O[0],to:O[1],say:F.say,...x(F)};$.push(K),E.push($.length),T=N?{box:N,step:K,say:F.say,n:1}:null}),{out:$,at:E}},p=t.path&&m(t.path.steps||[],()=>({}));if(p)p.out.forEach((y,x)=>{let $=t.path.steps.find((T,F)=>p.at[F]===x+1&&T.waitsFor!=null),E=$&&p.at[$.waitsFor-1];if(E&&E<=x&&i[y.from]!==i[y.to])y.waitsFor=E});let h=(t.stories||[]).map((y)=>({st:y,w:m(y.steps||[],(x)=>x.mark?{mark:x.mark}:{})})).filter((y)=>y.w.out.length),b=(y)=>{let x=Ut(y),$={id:y.id,kind:y.kind,name:y.name,role:y.role};if(y.group&&!c[y.id])$.group=y.group;if(Le.has(y.kind)){if($.medium=y.medium,y.tag)$.tag=y.tag;if(y.holds)$.contents=y.holds}for(let E of["about","critical","status","badges","lane"])if(y[E]!=null)$[E]=y[E];if(x.length)$.parts=x.map(u);return $},u=(y)=>{let x=y.shape||Tn[y.kind],$={id:y.id,shape:x,name:y.name,role:y.role};if(x==="store"){if($.medium=y.medium,y.tag)$.tag=y.tag}for(let E of["about","status","badges"])if(y[E]!=null)$[E]=y[E];return $},g=(y)=>{let x=s.node[y];return{id:y,kind:"external",name:x.name,role:x.role,...x.about?{about:x.about}:{},...x.status?{status:x.status}:{}}},w=[...n.map(b),...Object.keys(c).map(g)],S=new Set(w.map((y)=>y.group).filter(Boolean));for(let y of t.groups||[])if(S.has(y.id)&&y.kind==="process")S.add(y.in);let L=(t.groups||[]).filter((y)=>S.has(y.id)).map((y)=>({id:y.id,label:y.label,kind:y.kind||"zone",...y.in?{in:y.in}:{}})),C=[];for(let y of t.notes||[]){if(y.on!=null){if(a[y.on]===y.on)C.push({on:y.on,text:y.text});continue}let x=f(y.edge.from,y.edge.to);if(x&&x[0]!==x[1]&&d.some(($)=>$.from===x[0]&&$.to===x[1]||$.from===x[1]&&$.to===x[0]))C.push({link:{from:x[0],to:x[1]},text:y.text})}let B=e==null?null:s.node[e],H={title:B?B.claim||`${B.name}: ${B.role}`:t.title,blocks:w};if(L.length)H.groups=L;if(d.length)H.links=d;if(p&&p.out.length)H.path={title:t.path.title,steps:p.out};if(h.length)H.stories=h.map(({st:y,w:x})=>({id:y.id,label:y.label,...y.title?{title:y.title}:{},...y.tone?{tone:y.tone}:{},steps:x.out}));if(C.length)H.notes=C;if(t.lanes)H.lanes=t.lanes;return H}var Bn=String.raw`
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
`,An=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],zn=()=>`<div class="arch-key" aria-label="Key">${An.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,On=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),jn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Bn,(s?e:document.head).append(n)};function ds(t,e,s={}){jn(t);let n=e,o=null,a=[],i=null,c=s.state||{},r=c.focus??null,f=document.createElement("div");f.className="arch",t.replaceChildren(f);let d=(h)=>{if(s.onState)s.onState({...r!=null?{focus:r}:{},...h})},l=(h,b)=>{r=h,i.update(He(n,r),b||{}),d(b||{})},m={trail:()=>r==null?[]:[n.name,...o.chain(r).slice(0,-1).map((h)=>o.node[h].name)],here:()=>r==null?n.name:o.node[r].name,up:(h)=>{let b=o.chain(r),u=h===0?null:b[h-1];l(u,{block:b[h]})},deeper:(h)=>{let b=o.node[h];if(!b)return null;let u=r==null?o.depth[h]===1:o.parent[h]===r,g=r==null?o.depth[h]===2:o.parent[o.parent[h]]===r;if(u&&Ut(b).some((w)=>Ut(w).length))return`Zoom into ${b.name}`;if(g&&Ut(b).length)return`Zoom into ${b.name}`;if(!u&&!g)return`Go to ${b.name}`;return null},down:(h)=>{let b=r==null?o.depth[h]===1:o.parent[h]===r,u=r==null?o.depth[h]===2:o.parent[o.parent[h]]===r;if(b)l(h,{});else if(u)l(o.parent[h],{block:h});else l(o.parent[h],{block:h})}},p=()=>{if(a=Cn(n),a.length){if(i)i.destroy(),i=null;f.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${a.length===1?"a problem":`${a.length} problems`} to fix</b><ul>${a.map((g)=>`<li>${On(g)}</li>`).join("")}</ul></div>`;return}if(o=Pe(n),r!=null&&!o.node[r])r=null;let h=He(n,r),b=je(h,{derived:!0});if(b.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${b.join("; ")}`);if(i){i.update(h);return}f.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":zn()}`;let u={story:c.story,block:c.block,part:c.part};if(!s.state&&n.start){if(n.start.story)u.story=n.start.story;if(n.start.node){let g=o.parent[n.start.node];if(r=g==null?null:o.parent[g],u.block=g==null?n.start.node:g,g!=null)u.part=n.start.node}}i=as(f.querySelector(".arch-map"),He(n,r),{skin:"clean",nav:m,derived:!0,fill:s.fill,compact:s.compact,state:u,onState:d})};return p(),{get problems(){return a},get ready(){return i?i.ready:Promise.resolve()},update(h){n=h,p()},show(h){if(!i)return;let b=h.focus??null;if(b!==r)l(b,h);else i.show(h)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var Hn={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Pn=/(^|\.)slack\.com$/i,Wn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,hs=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function k(t){return String(t??"").replace(/[&<>"']/g,(e)=>Hn[e])}function At(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function fe(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function vt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function zt(t){let e=vt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Qt(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let o=Math.floor(s/60),a=s%60;return a?`${o}h ${a}m`:`${o}h`}function Et(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(hs.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!Pn.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function ie(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(Wn.test(e))return e;if(hs.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function ps(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60,a=String(o).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${a}`;return`${n}:${a}`}function Jt(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function J(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function We(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function us(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let c=We(i);if(c)n.set(c,i)}let o=new Set,a=t.firstChild;for(let i of Array.from(e.childNodes)){let c=We(i),r=c?n.get(c)??null:a,d=r!==null&&!o.has(r)&&r.nodeType===i.nodeType&&r.nodeName===i.nodeName&&(Boolean(c)||!We(r))?r:i.cloneNode(!0);if(d!==a)t.insertBefore(d,a);if(o.add(d),d.nodeType===3){if(d.textContent!==i.textContent)d.textContent=i.textContent}else if(d.nodeType===1){let l=d,m=i,p=l.tagName==="DETAILS",h=l.tagName==="INPUT"||l.tagName==="TEXTAREA";for(let b of Array.from(l.attributes)){if(p&&b.name==="open")continue;if(h&&(b.name==="value"||b.name==="checked"))continue;if(!m.hasAttribute(b.name))l.removeAttribute(b.name)}for(let b of Array.from(m.attributes)){if(p&&b.name==="open")continue;if(h&&(b.name==="value"||b.name==="checked"))continue;if(l.getAttribute(b.name)!==b.value)l.setAttribute(b.name,b.value)}if(!l.hasAttribute("data-preserve")&&!h)us(l,m)}a=d.nextSibling}for(let i of s)if(!o.has(i))i.remove()}function fs(t,e){let s=document.createElement("template");s.innerHTML=e,us(t,s.content)}var Dn=`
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
`.trim();function ms(t){return t.replace(/<\/script/gi,"<\\/script")}function Fn(t){return`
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
`.trim()}var Nn="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:";function gs(t,e){let s=`${Dn}
${e.css??""}`,n=e.html??'<div id="app" data-kit-component="custom"></div>',o=e.code?`<script>${ms(e.code)}</script>`:"";return`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${Nn}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${s}</style></head><body>${n}<script>${ms(Fn(t))}</script>${o}</body></html>`}var bs=`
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
`.trim();var In=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Ee(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function mt(t,e,s=""){let n=Et(t);if(!n)return`<span${s?` class="${k(s)}"`:""}>${k(e)}</span>`;return`<button type="button" class="cc-link${s?` ${k(s)}`:""}" data-cc-open="${k(n)}">${k(e)}</button>`}function q(t){let e=[],s=(o)=>{return e.push(o),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(o,a)=>s(`<code>${k(a)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(o,a,i)=>{let c=a.startsWith("https://")||a.startsWith("#/")?a:`#/item/${encodeURIComponent(a)}`;return s(mt(c,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(o,a,i)=>s(mt(a,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(o,a)=>s(mt(a,Ee(a)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(o,a,i)=>s(mt(i,a))).replace(In,(o)=>s(mt(o,Ee(o))));return n=k(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(o,a)=>e[Number(a)]??"")}function ws(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function De(t,e){let s=t.map((o)=>`<th scope="col">${q(o)}</th>`).join(""),n=e.map((o)=>{let a=Array.isArray(o)?o:o.cells,i=!Array.isArray(o)&&o.tone?` class="cc-row-tone tone-${k(o.tone)}"`:"",c=a.map((r)=>{if(typeof r==="string")return`<td>${q(r)}</td>`;return`<td${r.tone?` class="cc-cell-tone tone-${k(r.tone)}"`:""}>${q(r.text)}</td>`}).join("");return`<tr${i}>${c}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function pt(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let o=e[n];if(!o.trim()){n++;continue}if(o.match(/^\s*```([^\s]*)/)){let r=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))r.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${k(r.join(`
`))}</code></pre>`);continue}let i=o.match(/^(#{1,4})\s+(.+)/);if(i){let r=Math.min(6,i[1].length+2);s.push(`<h${r} class="cc-md-h">${q(i[2])}</h${r}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(o)){s.push("<hr>"),n++;continue}if(o.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let r=ws(o),f=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())f.push(ws(e[n])),n++;s.push(De(r,f));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(o)){let r=/^\s*\d+\./.test(o),f=[];while(n<e.length&&(r?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let d=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(l,m)=>m.toLowerCase()==="x"?"✓ ":"○ ");f.push(`<li>${q(d)}</li>`),n++}s.push(`<${r?"ol":"ul"} class="cc-list">${f.join("")}</${r?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(o)){let r=[];while(n<e.length&&/^\s*>/.test(e[n]))r.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${q(r.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let c=[o];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))c.push(e[n]),n++;s.push(`<p>${q(c.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var re=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],xs=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),_n=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function te(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),o=n==="json"||n==="jsonc",a="",i=0;for(let r of s.matchAll(_n)){let f=r.index??0;if(f>i)a+=k(s.slice(i,f));let d=r[0];if(d.startsWith("//")||d.startsWith("#")||d.startsWith("--"))a+=`<span class="tok-com">${k(d)}</span>`;else if(d[0]==='"'||d[0]==="'"||d[0]==="`")a+=`<span class="tok-str">${k(d)}</span>`;else if(/^\d/.test(d))a+=`<span class="tok-num">${k(d)}</span>`;else if(!o&&(xs.has(d)||xs.has(d.toUpperCase())&&n==="sql"))a+=`<span class="tok-kw">${k(d)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(d)&&!o)a+=`<span class="tok-type">${k(d)}</span>`;else a+=k(d);i=f+d.length}if(i<s.length)a+=k(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${k(e)}</span></div>`:""}<pre class="cc-code"><code>${a}</code></pre></div>`}function qn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((l)=>({x:l.x,y:Number(l.y)||0,series:l.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",o=n==="area"?"area":n==="line"?"line":"bar",a=e.encoding??{},i=String(a.x?.field??"x"),c=String(a.y?.field??"y"),r=a.color?.field?String(a.color.field):void 0,d=(e.data?.values??[]).map((l)=>({x:typeof l[i]==="number"?l[i]:String(l[i]??""),y:Number(l[c])||0,series:r?String(l[r]??""):void 0}));return{chartType:o,data:d,xLabel:typeof a.x?.title==="string"?a.x.title:void 0,yLabel:typeof a.y?.title==="string"?a.y.title:void 0}}function ks(t){let{chartType:e,data:s,xLabel:n,yLabel:o}=qn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let a=Array.from(new Set(s.map((y)=>y.series??"value"))),i=Array.from(new Set(s.map((y)=>String(y.x)))),c=Math.max(1,...s.map((y)=>y.y)),r=Math.pow(10,Math.floor(Math.log10(c)))/2,f=Math.ceil(c/r)*r,d=560,l=240,m=48,p=18,h=a.length>1?30:16,b=n?44:30,u=d-m-p,g=l-h-b,w=[];for(let y=0;y<=4;y++){let x=f*y/4,$=h+g-x/f*g;w.push(`<line x1="${m}" y1="${$}" x2="${d-p}" y2="${$}" stroke="#ecefe9"/><text x="${m-8}" y="${$+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(x)?x:x.toFixed(1)}</text>`)}let S=[],L=[],C=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let y=u/i.length,x=Math.min(y*0.72,64*a.length),$=Math.max(6,x/a.length-2);i.forEach((E,T)=>{let F=m+T*y+y/2;if(T%C===0){let O=E.length>12?`${E.slice(0,11)}…`:E;L.push(`<text x="${F}" y="${l-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(O)}</text>`)}a.forEach((O,N)=>{let K=s.find((gt)=>String(gt.x)===E&&(gt.series??"value")===O);if(!K)return;let U=Math.max(0,K.y)/f*g,j=F-x/2+N*($+2),V=h+g-U,it=re[N%re.length];S.push(`<rect x="${j}" y="${V}" width="${$}" height="${U}" rx="3" fill="${it}"><title>${k(`${E}: ${K.y}`)}</title></rect>`)})})}else{let y=(x)=>i.length===1?m+u/2:m+x/(i.length-1)*u;i.forEach((x,$)=>{if($%C===0||$===i.length-1){let E=x.length>12?`${x.slice(0,11)}…`:x;L.push(`<text x="${y($)}" y="${l-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(E)}</text>`)}}),a.forEach((x,$)=>{let E=re[$%re.length],T=i.map((O,N)=>{let K=s.find((U)=>String(U.x)===O&&(U.series??"value")===x);return K?{x:y(N),y:h+g-Math.max(0,K.y)/f*g,cat:O,val:K.y}:null}).filter((O)=>O!==null);if(!T.length)return;let F=T.map((O,N)=>`${N===0?"M":"L"}${O.x},${O.y}`).join(" ");if(e==="area"){let O=h+g,N=`${F} L${T[T.length-1].x},${O} L${T[0].x},${O} Z`;S.push(`<path d="${N}" fill="${E}" fill-opacity="0.14"/>`)}S.push(`<path d="${F}" fill="none" stroke="${E}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let O of T)S.push(`<circle cx="${O.x}" cy="${O.y}" r="3.2" fill="${E}"><title>${k(`${O.cat}: ${O.val}`)}</title></circle>`)})}let B=a.length>1?a.map((y,x)=>`<rect x="${m+x*110}" y="8" width="10" height="10" rx="2" fill="${re[x%re.length]}"/><text x="${m+x*110+14}" y="17" font-size="10.5" fill="#424e46">${k(y)}</text>`).join(""):"",H=(n?`<text x="${m+u/2}" y="${l-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${k(n)}</text>`:"")+(o?`<text x="12" y="${h+g/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${h+g/2})">${k(o)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${d} ${l}" role="img" aria-label="Chart">${B}${w.join("")}<line x1="${m}" y1="${h+g}" x2="${d-p}" y2="${h+g}" stroke="#cfd8d1"/>${S.join("")}${L.join("")}${H}</svg>`}function Fe(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?ie(t.poster):null,o=n?"metadata":"auto",a=t.chapters?.length?[...t.chapters].sort((r,f)=>r.at-f.at):[],i=a.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${k(e)}">${a.map((r,f)=>`<button type="button" class="cc-chapter${f===0?" on":""}" data-cc-seek="${k(e)}" data-cc-at="${k(r.at)}" aria-pressed="${f===0?"true":"false"}"><time>${k(ps(r.at))}</time><span>${k(r.label)}</span></button>`).join("")}</nav>`:"",c=t.caption?`<figcaption>${q(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${k(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${o}" src="${k(s)}"${n?` poster="${k(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${k(t.alt)}"`:""} data-key="vid-${k(e)}" data-cc-video="${k(e)}" data-preserve></video></div>${i}${c}</figure>`}function ce(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${q(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${k(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${k(s)}" data-cc-zoom-alt="${k(t.alt)}"${t.caption?` data-cc-zoom-caption="${k(t.caption)}"`:""} aria-label="Inspect image: ${k(t.alt)}"><img class="cc-image" src="${k(s)}" alt="${k(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function ys(t,e){return Fe(t,e)}function vs(t,e){return ce(t,e)}function Ms(t){return`<div class="cc-prose">${pt(t.text)}</div>`}function Ss(t,e,s){if("beats"in t){if(!t.beats.length)return"";let o=Math.min(Math.max(0,s),t.beats.length-1),a=t.beats[o],i=t.beats.map((f,d)=>`<button type="button" class="cc-step-btn${d===o?" on":d<o?" seen":""}" data-cc-step="${k(e)}" data-index="${d}" aria-current="${d===o?"step":"false"}"><span class="cc-step-n">${d+1}</span><span>${k(f.label)}</span></button>`).join(""),c=o>0?`<button type="button" class="cc-btn ghost" data-cc-step="${k(e)}" data-index="${o-1}">‹ Back</button>`:"<span></span>",r=o<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${k(e)}" data-index="${o+1}">Next: ${k(t.beats[o+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${k(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${pt(a.text)}</div></div><div class="cc-step-foot">${c}${r}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${k(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((o)=>`<blockquote class="cc-quote">${q(o)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${q(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${q(t.matters)}</p></div>${n}</div>`}function Ls(t){let e=k(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${k(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${pt(t.text)}</div></div>`}function Es(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${k(t.title||"Risk to weigh")}</strong><div class="cc-prose">${pt(t.text)}</div></div></div>`}function Rs(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?te(s.code,s.language??""):"",o=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let c=i.match(/^([+-])\s+/);return`<li class="${c?c[1]==="+"?"plus":"minus":""}">${q(c?i.slice(c[0].length):i)}</li>`}).join("")}</ul>`:"",a=s.consequence?`<p class="cc-compare-text">${q(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${k(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${a}${n}${o}</article>`}).join("")}</div>`}function $s(t,e,s,n){let o=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${o}"><span class="cc-eyebrow">${k(e)}</span><div class="cc-prose">${pt(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${o}"><span class="cc-eyebrow">${k(t.label??e)}</span>${ce(t,s)}</div>`}function Ts(t,e="ba"){let s=`<div class="cc-ba">${$s(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${$s(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${q(t.caption)}</figcaption></figure>`}function Cs(t){return De(t.columns,t.rows)}function Bs(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,o)=>{let a=n.label===t.recommended,i=a?'<span class="cc-rec">Recommended</span>':"",c=n.detail?`<span class="cc-opt-detail">${q(n.detail)}</span>`:"",r=n.cost?`<span class="cc-opt-cost">${q(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${a?" recommended":""}" data-cc-answer="${k(t.card)}" data-cc-label="${k(n.label)}" data-key-idx="${o+1}"><span class="cc-choice-top"><strong>${k(n.label)}</strong><kbd>${o+1}</kbd></span>${i}${c}${r}</button>`;return`<div class="cc-choice static${a?" recommended":""}"><span class="cc-choice-top"><strong>${k(n.label)}</strong></span>${i}${c}${r}</div>`}).join("")}</div>`}function As(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((a)=>{let i=J(a.state),c=a.state==="skipped"||a.state==="stopped"?" inactive":"",r=a.label?`<strong class="cc-status-item-label">${q(a.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${c}" data-state="${k(a.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${k(a.state)}</span><div class="cc-status-item-body">${r}<span>${q(a.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=J(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${k(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${k(e)}</strong><span>${q(t.text??"")}</span></p>`}var Gn=8,zs=3;function me(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Os(t){return t.toLowerCase()==="skipped"}function js(t){return me(t)||Os(t)}function Hs(t){return J(t)==="good"||js(t)}function Vn(t){return vt(t.finished)??vt(t.started)??vt(t.queued)}function ge(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ne(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${zt(t)}`}function Ps(t,e){let n=2*Math.PI*20,o=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${k(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${o.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function le(t,e,s,n,o,a){let i=J(t.state),c=vt(t.queued),r=vt(t.started),f=vt(t.finished),d=i==="working",l=Hs(t.state),m=r??(l?f??c??e:c??e),p=f??(d?n:r??m),h=Math.max(e,Math.min(e+s,m)),b=Math.max(h,Math.min(e+s,p)),u=(h-e)/s*100,g=Math.max(2,(b-h)/s*100),w=Math.max(0,p-m),S=l?r!=null&&f!=null?Qt(Math.max(0,f-r)):"":r!=null?Qt(w):"queued",L="";if(c!=null&&r!=null&&r>c){let j=Math.max(e,c),V=(j-e)/s*100,it=Math.max(1,(h-j)/s*100);L=`<span class="cc-task-qbar" style="left:${V.toFixed(2)}%;width:${it.toFixed(2)}%" title="Queued ${k(Qt(r-c))}"></span>`}let C=Et(t.href),B=C?`<button type="button" class="cc-link cc-task-title" data-cc-open="${k(C)}">${k(t.title)}</button>`:`<span class="cc-task-title">${k(t.title)}</span>`,H=o?`<span class="cc-task-role">${k(t.role)}</span>`:"",y=t.dollars!=null&&t.dollars>0?fe(t.dollars):"",x=[S,y].filter(Boolean).join(" · "),$=x?`<span class="cc-task-mobile-meta">${k(x)}</span>`:"",E='<span class="cc-muted">—</span>';if(t.record){let j=Et(t.record.url??t.record.href),V=t.record.kind?`<em class="cc-rec-kind">${k(t.record.kind)}</em>`:"";E=j?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${k(j)}">${V}<span>${k(t.record.title)}</span></button>`:`<span class="cc-task-rec">${V}<span>${k(t.record.title)}</span></span>`}let T=t.reason||t.progress,F=T?`<div class="cc-task-note tone-${i}">${k(T)}</div>`:"",O=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${k(t.id)}"><summary>${At(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((j)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${k(j.role)}</strong><span>${k(j.reason??j.status)}</span></li>`).join("")}</ul></details>`:"",N=(j)=>a?Ne(j):zt(j),K=r!=null?f!=null?a&&ge(r)===ge(f)?`${Ne(r)}–${zt(f)}`:`${N(r)}–${N(f)}`:l?N(r):`${N(r)}–now`:!l&&c!=null?`queued ${N(c)}`:"",U=K&&S?`${K} (${S})`:K||S;return`<div class="cc-task-row" data-key="task-${k(t.id)}" data-state="${k(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${B}
      </div>
      <div class="cc-task-sub">
        ${H}
        <span class="cc-state-pill tone-${i}">${k(t.state)}</span>
        ${$}
      </div>
      ${F}
      ${O}
    </div>
    <div class="cc-task-bar-col"${U?` title="${k(U)}"`:""}>
      <div class="cc-task-track">
        ${L}
        <span class="cc-task-bar tone-${i}${d?" live":""}" style="left:${u.toFixed(2)}%;width:${g.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${k(S)}</span>
    </div>
    <div class="cc-task-cost">${k(y)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${E}</div>
  </div>`}function Kn(t){let e=t.filter((m)=>J(m.state)==="good").length,s=t.filter((m)=>J(m.state)==="working").length,n=t.filter((m)=>J(m.state)==="todo").length,o=t.filter((m)=>J(m.state)==="warn").length,a=t.filter((m)=>m.state==="blocked").length,i=t.filter((m)=>m.state==="failed").length,c=t.filter((m)=>Os(m.state)).length,r=t.filter((m)=>me(m.state)).length,f=t.length-r-c,d=[];if(s)d.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)d.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(o)d.push(`<span class="cc-stat tone-warn"><strong>${o}</strong><small>waiting</small></span>`);if(a)d.push(`<span class="cc-stat tone-bad"><strong>${a}</strong><small>blocked</small></span>`);if(i)d.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(c)d.push(`<span class="cc-stat tone-plain"><strong>${c}</strong><small>skipped</small></span>`);if(r)d.push(`<span class="cc-stat tone-plain"><strong>${r}</strong><small>stopped</small></span>`);let l=t.map((m)=>{let p=J(m.state),h=js(m.state)?" inactive":"",b=Et(m.href),u=b?mt(b,m.title,"cc-link"):`<span class="cc-checklist-title">${q(m.title)}</span>`,g=m.role?`<span class="cc-role">${k(m.role)}</span>`:"",w=m.detail?`<p class="cc-checklist-detail">${q(m.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${p}${h}" data-state="${k(m.state)}"><span class="cc-dot tone-${p}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${u}${g}</div>${w}</div><span class="cc-state-pill tone-${p}">${k(m.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${Ps(e,f)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${f}</strong><small>tasks done</small></span>
        ${d.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${l}</ul>
  </div>`}function Ws(t,e,s){if(!e.length&&t.tasks?.length)return Kn(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((x)=>J(x.state)==="good").length,o=e.filter((x)=>J(x.state)==="working").length,a=e.filter((x)=>J(x.state)==="warn").length,i=e.filter((x)=>J(x.state)==="bad").length,c=e.filter((x)=>me(x.state)).length,r=e.length-c,f=e.reduce((x,$)=>x+($.dollars??0),0),d=[],l=[];for(let x of e){let $=vt(x.queued),E=vt(x.started),T=vt(x.finished);if($!=null)d.push($);if(E!=null)d.push(E);if(T!=null)l.push(T);else if(J(x.state)==="working")l.push(s);else if(E!=null)l.push(E)}let m=d.length?Math.min(...d):s-60000,p=l.length?Math.max(...l):s,h=Math.max(60000,p-m),b=m+h,u=ge(m)!==ge(b),g=null,w=null,S=[0,0.333,0.666,1].map((x,$)=>{let E=m+h*x,T;if($===3&&o>0&&Math.abs(b-s)<5000)T="now";else if(u){let O=ge(E);if(O!==g)g=O,T=Ne(E);else T=zt(E)}else T=zt(E);let F=T===w?"":T;return w=T,`<span>${k(F)}</span>`}),L=[`<span class="cc-stat"><strong>${k(fe(f))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${k(Qt(b-m))}</strong><small>elapsed</small></span>`,o?`<span class="cc-stat tone-working"><strong>${o}</strong><small>working</small></span>`:"",a?`<span class="cc-stat tone-warn"><strong>${a}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",c?`<span class="cc-stat tone-plain"><strong>${c}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),C=Array.from(new Set(e.map((x)=>x.role))),B=(t.groupByRole??!0)&&C.length>1,H=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${S.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,y;if(e.length<=Gn)if(B)y=C.map((x)=>{let $=e.filter((O)=>O.role===x),E=$.filter((O)=>J(O.state)==="good").length,T=$.filter((O)=>!me(O.state)).length,F=$.map((O)=>le(O,m,h,s,!1,u)).join("");return`<div class="cc-swimlane" data-key="lane-${k(x)}"><div class="cc-swimlane-head"><strong>${k(x)}</strong><span>${E}/${T} done</span></div>${F}</div>`}).join("");else y=e.map((x)=>le(x,m,h,s,!0,u)).join("");else{let x=[],$=[];for(let F of e)if(Hs(F.state))$.push(F);else x.push(F);let E="";if(x.length)if(B)E=C.filter((F)=>x.some((O)=>O.role===F)).map((F)=>{let O=e.filter((j)=>j.role===F),N=O.filter((j)=>J(j.state)==="good").length,K=O.filter((j)=>!me(j.state)).length,U=x.filter((j)=>j.role===F).map((j)=>le(j,m,h,s,!1,u)).join("");return`<div class="cc-swimlane" data-key="lane-${k(F)}"><div class="cc-swimlane-head"><strong>${k(F)}</strong><span>${N}/${K} done</span></div>${U}</div>`}).join("");else E=x.map((F)=>le(F,m,h,s,!0,u)).join("");let T="";if($.length){let F=$.map((j,V)=>({task:j,idx:V,at:Vn(j)})).sort((j,V)=>{if(j.at!=null&&V.at!=null){if(j.at!==V.at)return V.at-j.at}else if(j.at!=null)return-1;else if(V.at!=null)return 1;return j.idx-V.idx}).map((j)=>j.task),O=F.slice(0,zs).map((j)=>le(j,m,h,s,!0,u)).join(""),N=F.slice(zs),K=N.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${N.length} more finished</summary><div class="cc-tasks-more-rows">${N.map((j)=>le(j,m,h,s,!0,u)).join("")}</div></details>`:"";T=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${x.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",c?`${c} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${O}${K}</div>`}y=`${E}${T}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${Ps(n,r)}<div class="cc-tasks-stats">${L}</div></div>
    ${H}
    <div class="cc-tasks-body">${y}</div>
  </div>`}function be(t,e,s){let n=`cc-card-${Jt(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function Un(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function Qn(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function Zt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Ds(t){let e=Zt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function Zn(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function Yn(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Fs(t,e){if(!e.length)return"";let s=[...e].sort((a,i)=>Ds(a.state)-Ds(i.state)),n=s.map((a)=>{let i=Zt(a.state),c=a.url?mt(a.url,a.name):`<span>${k(a.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${c}</span><span class="cc-state-pill tone-${i}">${k(a.state)}</span></li>`}).join(""),o=s.some((a)=>Zt(a.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${k(t)}"${o?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function Xn(t,e,s){if(!e)return"";if(typeof e==="string"){let r={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[f,d]=r[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${d}">${k(f)}</span>`),""}if(Yn(e)){let r=e.items??[],f=e.total??r.length,d=e.passed??r.filter((b)=>Zt(b.state)==="good"||["skipped","neutral"].includes(b.state.toLowerCase())).length,l=e.failed??r.filter((b)=>Zt(b.state)==="bad").length,m=e.pending??r.filter((b)=>Zt(b.state)==="warn").length,p=l>0||e.state==="fail"?"bad":m>0||e.state==="pending"?"warn":f>0||e.state==="pass"?"good":"plain",h;if(f>0){let b=l>0?` · ${l} failed`:m>0?` · ${m} running`:"";h=`${d}/${f} checks${b}`}else{let b={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};h=e.state&&b[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${p}">${k(h)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${k(e.failing.join(", "))}</span>`);return Fs(t,r)}let n=Object.entries(e);if(!n.length)return"";let o=n.map(([r,f])=>({name:r,state:String(f)})),a=o.filter((r)=>Zt(r.state)==="good"||["skipped","neutral"].includes(r.state.toLowerCase())).length,c=o.some((r)=>Zt(r.state)==="bad")?"bad":a===o.length?"good":"warn";return s.push(`<span class="cc-fact tone-${c}">${a}/${o.length} checks</span>`),Fs(t,o)}function Jn(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,o]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${k(n)}</span>`);return}if(t.decision){let[n,o]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${k(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${q(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let o=Zn(n.state),a=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${o}">${k(n.author)} · ${k(a)}</span>`)}}function Re(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Ns(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Is(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function to(t,e){if(!t.media?.length)return"";let s=t.media.filter((a)=>a.kind==="video"),n=t.media.filter((a)=>a.kind==="image"),o=[];if(s.length){let a=s.map((i,c)=>Fe(i,`${e}-vid-${c}`)).join("");o.push(`<div class="cc-pr-videos">${a}</div>`)}if(n.length){let a=n.map((i,c)=>ce(i,`${e}-img-${c}`)).join("");o.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${a}</div>`)}if(!o.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${o.join("")}</section>`}function eo(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((o,a)=>{let i=`${s}-diag-${a}`,c=o.title?`<span class="cc-eyebrow">${k(o.title)}</span>`:"",r=o.caption?`<figcaption>${q(o.caption)}</figcaption>`:"";if(o.arch)return e?.archMounts.push({key:i,doc:o.arch}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${k(i)}" data-preserve data-cc-arch-key="${k(i)}"></div>${r}</figure></div>`;let f=o.format??"mermaid";return e?.visualMounts?.push({key:i,format:f,source:o.source??""}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual" data-cc-visual="${k(f)}" data-cc-visual-key="${k(i)}">${te(o.source??"",f)}${r}</figure></div>`}).join("")}</section>`}var so=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function no(t){let e=t.sections;if(!e)return"";let s=[];for(let[o,a]of so){let i=e[o];if(!i||!i.trim())continue;let c=o==="stored_data"?" highlight-warn":o==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${c}" data-pr-body="${k(o)}"><span class="cc-eyebrow">${k(a)}</span><div class="cc-prose">${pt(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${k(t.id)}"><summary>Full description</summary><div class="cc-prose">${pt(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${pt(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function oo(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Is(e),n=e.items??[],o=n.length?`<ol class="cc-stack-list">${n.map((c,r)=>{let f=c.key??(c.number!=null?`#${c.number}`:""),d=c.url??c.href,l=f?d?mt(d,f):`<strong>${k(f)}</strong>`:"",m=c.title?`<span class="cc-stack-title">${k(c.title)}</span>`:"",p=c.head?`<code class="cc-head">${k(c.head.slice(0,7))}</code>`:"",h=c.status?`<span class="cc-state-pill tone-${J(c.status)}">${k(c.status)}</span>`:"";return`<li class="cc-stack-item${c.current?" current":""}"${c.current?' aria-current="step"':""}><span class="cc-stack-idx">${r+1}</span><span class="cc-stack-main">${l}${m}</span><span class="cc-stack-meta">${p}${h}</span></li>`}).join("")}</ol>`:"",a="";if(e.decides&&n.length){let c=n.filter((r)=>!r.current);if(c.length){let r=c.map((f)=>{let d=f.key??(f.number!=null?`#${f.number}`:f.title??"");return f.head?`${d} at ${f.head.slice(0,7)}`:d}).join(", ");a=`<p class="cc-stack-decides">One tap also decides ${k(r)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${k(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${k(s||"Stack")}</span></div>${i}${o}${a}</section>`}function _s(t){return`<details class="cc-fold-inline" data-key="ask-${k(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${k(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function ao(t){let e=t.card??t.id,s=t.options.map(Un),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${q(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${q(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${pt(t.body)}</div>`:"",o=t.facts?.length?`<div class="cc-facts">${t.facts.map((f)=>`<span class="cc-fact">${k(f.label)}: ${q(f.value)}</span>`).join("")}</div>`:"",a=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${k(t.answered.label)}</strong>${t.answered.at?` · ${k(zt(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),c=`<div class="cc-choices">${s.map((f,d)=>{let l=f.label===t.recommended;return`<button type="button" class="cc-choice${l?" recommended":""}" data-cc-answer="${k(e)}" data-cc-label="${k(f.label)}" data-key-idx="${d+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${k(f.label)}</strong><kbd>${d+1}</kbd></span>${l?'<span class="cc-rec">Recommended</span>':""}${f.detail?`<span class="cc-opt-detail">${q(f.detail)}</span>`:""}${f.cost?`<span class="cc-opt-cost">${q(f.cost)}</span>`:""}</button>`}).join("")}</div>`,r=t.href?mt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${k(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${r}</div>
    <h3 class="cc-card-title">${k(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${q(t.why)}</p>`:""}
    ${n}
    ${o}
    ${c}
    ${a}
    ${_s(e)}
  </article>`}function io(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((o)=>Boolean(o&&o.trim().toLowerCase()===s))}function qs(t,e,s="pr"){let n=t.card??t.id,o=t.options??[],a=t.key??Re(t.repo,t.number)??t.id,i=t.url??Ns(t.repo,t.number)??t.href,c=t.status?`<span class="cc-state-pill tone-${Qn(t.tone,J(t.status))}">${k(t.status)}</span>`:"",r=Is(t.stack),f=r?`<span class="cc-pill">${k(r)}</span>`:"",d=[];if(t.branch&&t.base)d.push(`<code class="cc-pr-ref">${k(t.branch)} → ${k(t.base)}</code>`);else if(t.base)d.push(`<code class="cc-pr-ref">→ ${k(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)d.push(`<span class="cc-df-count"><b class="add">+${k(t.additions??0)}</b> <b class="del">−${k(t.deletions??0)}</b></span>`);if(t.head)d.push(`<code class="cc-head">${k(t.head.slice(0,7))}</code>`);let l=[];if(t.author)l.push(`<span class="cc-muted">by ${k(t.author)}</span>`);if(t.labels?.length)for(let V of t.labels)l.push(`<span class="cc-pill">${k(V)}</span>`);let m=l.length?`<div class="cc-pr-meta">${l.join("")}</div>`:"",p=t.headline??t.title,h=t.headline&&t.title&&t.headline!==t.title&&!io(t,a)?`<p class="cc-card-why">${k(t.title)}</p>`:"",b=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${q(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${q(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${q(t.lead.downstream)}</p></div>`:""}</div>`:"",u=[];if(t.risk)u.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${pt(t.risk)}</div></div>`);if(t.blocker)u.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${pt(t.blocker)}</div></div>`);let g=u.length?`<div class="cc-pr-alerts">${u.join("")}</div>`:"",w=[],S=Xn(t.id,t.checks,w);Jn(t.review,w);let L=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(L!=null)w.push(`<span class="cc-fact">${k(At(L,"file"))}</span>`);let C=w.length?`<div class="cc-facts">${w.join("")}</div>`:"",B=to(t,`${s}-${t.id}`),H=eo(t,e,`${s}-${t.id}`),y=no(t),x=oo(t),$=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${k(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((V)=>`<li><code>${k(V)}</code></li>`).join("")}</ul></details>`:"",E=new Set(t.carried??[]),T=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!E.has(t.askedHead)),F=t.answered?.head,O=Boolean(t.answered&&!t.answered.error&&F&&t.head&&F!==t.head&&!E.has(F)),N=T?`<p class="cc-pr-stale">Asked at <code>${k(t.askedHead.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:O?`<p class="cc-pr-stale">Decided at <code>${k(F.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:"",K=Boolean(t.answered&&!t.answered.error&&!O),U=o.length?`<div class="cc-pr-picks">${o.map((V)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(V)?" primary":""}" data-cc-answer="${k(n)}" data-cc-label="${k(V)}"${t.head?` data-cc-head="${k(t.head)}"`:""}${K?" disabled":""}><span>${k(V)}</span></button>`}).join("")}</div>`:"",j=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${k(t.answered.label)}</strong>${F?` · <code>${k(F.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${k(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?mt(i,a):k(a)}</span>${c}${f}</div>
      ${d.length?`<div class="cc-pr-top-right">${d.join("")}</div>`:""}
    </div>
    ${m}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${k(p)}</h3>${h}</div>
    ${b}
    ${g}
    ${C}
    ${S}
    ${B}
    ${H}
    ${y}
    ${x}
    ${$}
    ${N}
    ${t.refused?`<p class="cc-error">${k(t.refused)}</p>`:""}
    ${U}
    ${j}
    ${t.card||o.length?_s(n):""}
  </article>`}function Ie(t){let e=J(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=Et(t.href??`#/item/${encodeURIComponent(t.id)}`),o=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${k(n)}"><span class="cc-dot tone-${e}"></span><span>${q(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${q(t.title)}</span></span>`,a=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${k(t.id)}"><summary>${At(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((c)=>`<li><span class="cc-dot tone-bad"></span><strong>${k(c.role)}</strong><span>${k(c.reason??c.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${k(t.id)}"><summary>Full brief</summary><div class="cc-prose">${pt(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${k(t.id)}">
    <div class="cc-work-row-head">${o}<span class="cc-state-pill tone-${e}">${k(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${k(s)}</p>`:""}
    ${a}
    ${i}
  </div>`}function Gs(t,e,s,n,o,a=null,i){let c=t.items?.length?new Set(t.items):null,r=s.filter((b)=>!c||c.has(b.id)||Boolean(a&&b.card&&c.has(b.card))),f=n.filter((b)=>!c||c.has(b.id)||c.has(b.key??"")||Boolean(a&&b.card&&c.has(b.card))),d=a?r.map((b,u)=>be(a,`${e}:cards:decision:${b.id}:${u}`,{...b,kind:"decision",card:b.card??b.id,blockKind:"cards"})):r.map(ao),l=a?f.map((b,u)=>be(a,`${e}:cards:pr:${b.id}:${u}`,{...b,kind:"pr",card:b.card??b.id,blockKind:"cards"})):f.map((b,u)=>qs(b,i,`${e}:pr:${u}`)),m=new Set([...s.map((b)=>b.id),...n.map((b)=>b.id)]),p=o.filter((b)=>!m.has(b.id)&&(!c||c.has(b.id))).map(Ie),h=[...d,...l,...p];if(!h.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${h.join("")}</div>`}function _e(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function ro(t,e){let s=t.change??t.key??Re(t.repo,t.number),n=e.find((d)=>s!=null&&(d.id===s||d.key===s)||t.repo!=null&&t.number!=null&&d.repo===t.repo&&d.number===t.number);if(!n&&!_e(t))return null;let o=n?.repo??t.repo,a=n?.number??t.number,i=n?.key??t.key??Re(o,a)??t.change,c=n?.id??t.id??i??"pr",r=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,f=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:c,key:i,repo:o,number:a,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??c,headline:n?.headline??t.headline,url:n?.url??t.url??Ns(o,a),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:r,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:f,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Vs(t,e,s,n=null,o){let a=ro(t,s),i=t.change??t.key??Re(t.repo,t.number)??"change";if(n){let c=a?{...a,kind:"pr",card:a.card??a.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return be(n,`${e}:change:${c.id}`,c)}if(!a)return`<p class="cc-empty">Change ${k(i)} is not in the live rows.</p>`;return qs(a,o,e)}function Ks(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ie).join("")}</div>`}function Us(t,e){if(t.steps?.length){let a=new Map(e.map((r)=>[r.id,r])),i=t.steps.map((r)=>{let f=r.items??r.orders??[];if(f.length){let h=f.map((w)=>a.get(w)).filter((w)=>Boolean(w)),b=h.filter((w)=>J(w.status)==="good").length,u=h.length||f.length,g=h.some((w)=>J(w.status)==="bad");return{label:r.label,total:u,done:b,bad:g,pct:u?Math.round(b/u*100):0,sub:`${b} of ${u}`,state:void 0}}if(r.total!=null&&r.total>0){let h=r.done!=null?Math.min(r.done,r.total):r.state&&J(r.state)==="good"?r.total:0,b=r.state?J(r.state)==="bad":!1;return{label:r.label,total:r.total,done:h,bad:b,pct:Math.round(h/r.total*100),sub:r.text??`${h} of ${r.total}`,state:r.state}}let d=r.state??"todo",l=J(d),m=l==="good"?1:0,p=l==="good"||l==="bad"?100:l==="working"?50:0;return{label:r.label,total:1,done:m,bad:l==="bad",pct:p,sub:r.text??d,state:d}}),c=i.findIndex((r)=>r.done<r.total);return`<ol class="cc-progress-steps">${i.map((r,f)=>{let d=r.state?J(r.state):null,l=d==="good"||r.done===r.total&&r.total>0&&!r.bad?"done":r.bad?"bad":d==="working"?"now":d==="warn"?"warn":d==="todo"?"todo":d==="plain"?"muted":!r.state&&f===c?"now":"",m=r.state?` data-state="${k(r.state)}"`:"";return`<li class="${l}"${m}><i style="--done:${r.pct}%"></i><strong>${q(r.label)}</strong><small>${q(r.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((a)=>t.items.includes(a.id)):e,n=s.filter((a)=>J(a.status)==="good").length,o=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${o.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ie).join("")}</div>
  </div>`}function Qs(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((c,r)=>{let f=c.state?J(c.state):"plain",d=c.state==="skipped"||c.state==="stopped"?" inactive":"",l=c.state?` data-state="${k(c.state)}"`:"",m=c.state?`<span class="cc-state-pill tone-${f}">${k(c.state)}</span>`:"",p=c.text?`<div class="cc-prose">${pt(c.text)}</div>`:"",h=c.image?`<div class="cc-howto-media">${ce(c.image,`${s}-step-${r}`)}</div>`:"";return`<li class="cc-howto-step tone-${f}${d}"${l}><span class="cc-howto-num tone-${f}" aria-hidden="true">${r+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${q(c.label)}</strong>${m}</div>${p}${h}</div></li>`}).join("")}</ol>`;let o=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let r=(i.items??i.orders??[]).map((p)=>o.get(p)??{id:p,title:p,status:"working"}),f=r.filter((p)=>J(p.status)==="good").length,d=r.length?Math.round(f/r.length*100):0,l=f===r.length&&r.length>0?"good":r.some((p)=>J(p.status)==="bad")?"bad":f>0?"warn":"plain",m=r.map((p)=>{let h=J(p.status),b=p.href??`#/item/${encodeURIComponent(p.id)}`;return`<li>${mt(b,p.title)}<span class="cc-state-pill tone-${h}">${k(p.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${l}"><div class="cc-path-head"><strong>${k(i.label)}</strong><span>${f} of ${r.length} done</span><i style="--done:${d}%"></i></div><ul>${m}</ul></li>`}).join("")}</ol>`}var co={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},lo={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},ho=/^(\d{4})-(\d{2})-(\d{2})$/;function Ys(t){if(typeof t!=="string")return null;let e=t.trim().match(ho);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function po(t,e,s){let n=Ys(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let o=vt(t);if(o==null)return String(t);if(e)return`${new Date(o).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${zt(o)}`;return zt(o)}function Xs(t,e){let n=(!e.length&&t.events?.length?t.events.map((f,d)=>({id:`ev-${d}`,at:f.at,kind:f.kind??"",text:f.text,detail:f.detail,tone:f.tone,url:f.url,href:f.href})):e.map((f)=>({id:f.id,at:f.at,kind:f.kind,text:f.text,detail:f.detail,tone:void 0,url:f.url,href:f.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let o=new Set,a=new Set;for(let f of n){let d=Ys(f.at);if(d!=null){let m=new Date(d);o.add(`${m.getUTCFullYear()}-${m.getUTCMonth()}-${m.getUTCDate()}`),a.add(m.getUTCFullYear());continue}let l=vt(f.at);if(l!=null){let m=new Date(l);o.add(`${m.getFullYear()}-${m.getMonth()}-${m.getDate()}`),a.add(m.getFullYear())}}let i=o.size>1,c=a.size>1;return`<ol class="cc-timeline">${n.map((f,d)=>{let l=f.id??`${f.at}:${f.kind}:${d}`,m=f.kind?co[f.kind]??f.kind:"",p=Et(f.href??f.url),h=p?mt(p,f.text):q(f.text),b=f.tone?` class="tone-${k(f.tone)}"`:"",u=m?`<strong>${k(m)}</strong> `:"",g=f.detail?`<span class="cc-muted">${q(f.detail)}</span> `:"";return`<li data-key="mom-${k(l)}"${b}><time>${k(po(f.at,i,c))}</time><p>${u}${g}${h}</p></li>`}).join("")}</ol>`}function Ge(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,o=s.mine?" mine":s.bot?" bot":"",a=s.url?` ${mt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Ge(e.get(s.id)??[],e);return`<div class="cc-df-note${o}"><strong>${k(n)}</strong>${a}<div class="cc-prose">${pt(s.body)}</div>${i}</div>`}).join("")}function uo(t,e,s,n){let o=e.filter((d)=>d.path===t.path&&!d.reply_to),a=new Map;for(let d of o)if(d.line!=null){let l=`${d.side??"RIGHT"}:${d.line}`,m=a.get(l)??[];m.push(d),a.set(l,m)}let i=o.filter((d)=>d.line==null),c=o.some((d)=>d.bot||d.mine),r=lo[t.status??"modified"]??t.status??"",f=(t.hunks??[]).map((d)=>{let l=d.lines.map((m)=>{let p=[...m.new!=null?a.get(`RIGHT:${m.new}`)??[]:[],...m.old!=null?a.get(`LEFT:${m.old}`)??[]:[]],h=m.kind==="add"?"+":m.kind==="del"?"−":" ",b=p.length?`<tr class="cc-df-notes"><td colspan="3">${Ge(p,s)}</td></tr>`:"";return`<tr class="cc-df-${k(m.kind)}"><td class="cc-df-n">${k(m.old??"")}</td><td class="cc-df-n">${k(m.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${h}</span>${k(m.text)}</td></tr>${b}`}).join("");return`<div class="cc-df-hunk">${d.why?`<p class="cc-df-why"><strong>Why:</strong> ${q(d.why)}</p>`:""}<div class="cc-df-sec">Line ${k(d.new)}${d.section?` · ${k(d.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${l}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${k(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${r?`<em>${k(r)}</em> `:""}${k(t.path)}${t.was?` <small>from ${k(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${k(t.added)}</b> <b class="del">−${k(t.removed)}</b>${o.length?` <span class="cc-pill${c?" warn":""}">${At(o.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Ge(i,s)}</div>`:""}
    ${f||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function Js(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let o=n.comments??[],a=new Map;for(let p of o){if(!p.reply_to)continue;let h=a.get(p.reply_to)??[];h.push(p),a.set(p.reply_to,h)}let i=n.files.reduce((p,h)=>p+(Number(h.added)||0),0),c=n.files.reduce((p,h)=>p+(Number(h.removed)||0),0),r=Number(n.more)||0,f=n.files.findIndex((p)=>o.some((h)=>h.path===p.path)),d=f>=0?f:0,l=`<div class="cc-df-head">${n.title?`<strong>${k(n.title)}</strong>`:""}<span>${At(n.files.length+r,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${c}</b></span></div>`,m=n.files.map((p,h)=>uo(p,o,a,h===d)).join("");return`<div class="cc-df" data-key="diff-${k(n.id)}">${l}${m}${r?`<p class="cc-muted">${At(r,"more file")} not shown.</p>`:""}</div>`}).join("")}var Zs=96,qe=1200,fo={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},mo=["path","file_path","command","pattern","query","url","prompt","title"];function we(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=Zs)return e;return`${e.slice(0,Zs-1)}…`}function go(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function bo(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function wo(t){if(t.description?.trim())return we(t.description);let e=go(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return we(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let r of mo){let f=e[r];if(typeof f==="string"&&f.trim()){n=f.trim();break}}let o=bo(t.tool),a=fo[o],i=n?we(n):"";if(a)return i?`${a[0]} ${i}`:a[1];let c=o?`${o[0].toUpperCase()}${o.slice(1)}`:t.tool;return i?`${c}: ${i}`:c}function xo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return we(s);return t.reason?we(t.reason):""}function ko(t){if(t.length<=qe)return t;return`${t.slice(0,qe)}
… (${t.length-qe} more chars truncated)`}function yo(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Qt(t)}function vo(t){let e=t.at!=null?zt(t.at):"",s=t.duration_ms!=null?yo(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function $o(t,e){let s=t.run?e.find((o)=>o.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function tn(t,e,s,n,o){let a=$o(t,e);if(!a)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=J(a.status),c=vt(a.started),r=vt(a.finished),f=i==="working",d=c!=null&&(r!=null||f)?Qt((r??s)-c):null,l=a.role.toLowerCase()==="job",m;if(a.result&&l){let y=xo(a),x=a.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,$=y&&y.toLowerCase()!==a.status.toLowerCase()?`<span>${k(y)}</span>`:"";m=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(a.status)}</strong>${$}</p><details class="cc-fold-inline cc-run-output" data-key="output-${k(a.id)}"><summary>Output <span class="cc-pill">${At(x,"line")}</span></summary><pre class="cc-pre"><code>${k(a.result)}</code></pre></details></section>`}else if(a.result)m=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${k(a.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${pt(a.result)}</div></details></section>`;else m=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(a.status)}</strong>${a.progress||a.reason?`<span>${k(a.progress??a.reason)}</span>`:""}</p></section>`;let p=a.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${a.produced.map((y,x)=>{let $=Et(y.href),E=Et(y.url),T=$??E,F=T?mt(T,y.title):`<strong>${k(y.title)}</strong>`,O=E?Ee(E):"",N=E&&($||O&&O!==y.title)?mt(E,O,"cc-subtle-link"):"",K=y.body?`<details class="cc-fold-inline" data-key="prod-${k(a.id)}-${x}"><summary>Read record</summary><div class="cc-prose">${pt(y.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${k(a.id)}-${x}"><div class="cc-produced-head">${y.kind?`<span class="cc-pill">${k(y.kind)}</span>`:""}${F}${N}${y.path?`<code class="cc-path-code">${k(y.path)}</code>`:""}</div>${K}</div>`}).join("")}</div></section>`:"",h=n.get(a.id),b=h&&(h.status==="loaded"||h.steps.length>0)?h.steps:a.steps,u=Boolean(b?.length||h||a.has_steps===!0||a.step_count!=null&&a.step_count>0||o&&a.has_steps!==!1),g="";if(u){let y=h?.status==="loaded"||Boolean(a.steps?.length)?"1":h?.status==="loading"?"loading":"0",x=b?.length??(a.step_count!=null?Number(a.step_count)||0:void 0),$;if(h?.status==="error"&&!h.steps.length)$=`<p class="cc-error">${k(h.error??"Failed to load tool calls.")}</p>`;else if(h?.status==="loading"&&!h.steps.length)$='<p class="cc-muted">Loading tool calls…</p>';else if(b!=null)if(!b.length)$=f?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let T=b.map((N,K)=>{let U=N.ok!==!1,j=wo(N),V=vo(N),it=U?"":'<span class="cc-step-status tone-bad">failed</span>',gt=`<span class="cc-dot tone-${U?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${k(j)}</span>${it}${V?`<span class="cc-step-meta">${k(V)}</span>`:""}`,$t=`rstep-${k(a.id)}-${k(N.id??String(K))}`;if(N.input||N.output){let Dt=N.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${k(N.input)}</code></pre></div>`:"",rt=N.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${k(ko(N.output))}</code></pre></div>`:"";return`<li data-key="${$t}"><details><summary>${gt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${k(N.tool)}</code></div>${Dt}${rt}</div></details></li>`}return`<li class="cc-step-plain" data-key="${$t}">${gt}</li>`}).join(""),F=h?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':h?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${k(a.id)}" data-after="${k(h.next)}">Load more calls</button></div>`:"",O=h?.status==="error"?`<p class="cc-error">${k(h.error??"Failed to load more tool calls.")}</p>`:"";$=`<ol class="cc-run-steps">${T}</ol>${F}${O}`}else $='<p class="cc-muted">Open to load tool calls.</p>';let E=x!=null&&(b!=null||x>0)?` <span class="cc-pill">${h?.next!=null?`First ${At(x,"call")}`:At(x,"call")}</span>`:"";g=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${k(a.id)}" data-cc-steps-run="${k(a.id)}" data-cc-steps-loaded="${y}"${f?' data-cc-steps-live="1"':""}><summary>What it did${E}</summary>${$}</details></section>`}let w=[];if(a.dollars!=null)w.push(["Spend",fe(a.dollars)]);if(a.model)w.push(["Model",a.model]);if(d)w.push(["Duration",d]);if(a.host)w.push(["Host",a.host]);if(a.about)w.push(["For",a.about]);let S=a.tokens?Object.entries(a.tokens):[],L=[];if(a.attach)L.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${k(a.attach)}</code></pre></div>`);if(S.length)L.push(`<dl class="cc-facts-grid">${S.map(([y,x])=>`<div class="cc-fact-box"><dt>${k(`${y} tokens`)}</dt><dd>${k(Number(x).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let C=L.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${k(a.id)}"><summary>Details</summary><div class="cc-run-details-body">${L.join("")}</div></details>`:"",B=w.length||C?`<section class="cc-run-section" data-run-section="facts">${w.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${w.map(([y,x])=>`<div class="cc-fact-box"><dt>${k(y)}</dt><dd>${k(x)}</dd></div>`).join("")}</dl>`:""}${C}</section>`:"",H=a.title&&a.title!==t.title?a.title:"";return`<div class="cc-run" data-key="run-${k(a.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${k(a.status)}</span><strong>${k(a.role)}</strong>${H?`<span class="cc-muted">${k(H)}</span>`:""}</div>
    ${m}
    ${p}
    ${g}
    ${B}
  </div>`}function Te(t,e){return t.id??`${t.kind}-${e}-${Jt(t.title??t.kind)}`}function Ke(t,e,s){let n=s?t[s]:void 0,o=e?t[e]:void 0,a=t.all,i={};for(let c of[a,o,n]){if(!c)continue;for(let[r,f]of Object.entries(c))if(f!==void 0)i[r]=f}return i}function Mo(t){return`<section class="cc-glance tone-${k(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${k(t.tone)}" aria-hidden="true"></span><strong>${k(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${q(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${q(t.next)}</strong>${t.why?`<span class="cc-glance-why">${q(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function So(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${k(e)}" data-preserve data-cc-arch-key="${k(e)}"></div>`}function Lo(t,e,s){let n=(e.decisions??[]).find((o)=>o.card===s||o.id===s);if(n)return n;for(let o of Object.values(t)){let a=o.decisions?.find((i)=>i.card===s||i.id===s);if(a)return a}return}function Eo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((o)=>o.id===e||o.key===e);if(n)return n}return}function Ro(t,e,s,n){let o="scope"in t?t.scope:void 0,a=Ke(n.rows,o,t.id);switch(t.kind){case"text":return Ms(t);case"story":return Ss(t,e,n.storySteps.get(e)??0);case"callout":return Ls(t);case"risk":return Es(t);case"compare":return Rs(t);case"before_after":return Ts(t,e);case"table":return Cs(t);case"options":{if(n.hostedCards){let i=t.card?Lo(n.rows,a,t.card):void 0,c=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return be(n.hostedCards,`${e}:options:${c.id}:${s}`,c)}return Bs(t)}case"status":return As(t);case"change":{let i=a.prs??[],c=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),r=n.hostedCards&&c&&!i.some((f)=>f.id===c||f.key===c)?Eo(n.rows,c):void 0;return Vs(t,`${e}:${s}`,r?[...i,r]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return ys(t,`${e}:${s}`);case"image":return vs(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${q(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${So(n,`${e}:${s}`,t.arch)}${i}</figure>`;let c=t.format??"mermaid";return n.visualMounts?.push({key:e,format:c,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${k(c)}" data-cc-visual-key="${k(e)}">${te(t.source??"",c)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${q(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${k(e)}">${ks(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${q(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${te(t.source,t.language??"")}${i}</figure>`}case"diff":return Js(t,a.diffs??[]);case"tasks":{let i=t.items?.length?(a.tasks??[]).filter((c)=>t.items.includes(c.id)):a.tasks??[];return Ws(t,i,n.now)}case"cards":return Gs(t,`${e}:${s}`,a.decisions??[],a.prs??[],a.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return Ks(t,a.items??[]);case"progress":return Us(t,a.items??[]);case"path":return Qs(t,a.items??[],`${e}:${s}`);case"timeline":return Xs(t,a.moments??[]);case"run":return tn(t,a.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${k(e)}" data-preserve data-cc-custom-key="${k(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${k(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${k(e)}"></iframe></div>`}default:return""}}function Ve(t,e,s,n,o=!1){let a=Ro(t,e,s,n),i=k(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${a}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(o)return`<div class="cc-tab-inner cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${a}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${a}</section>`}let c=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,r=t.kind==="change"&&_e(t),f=!o&&!r&&t.title?`<h2 class="cc-block-title">${k(t.title)}</h2>`:"",d=!o&&c?`<p class="cc-block-intro">${q(t.text)}</p>`:"",l=`${f}${d}${a}`;if(o)return`<div class="cc-tab-inner" data-key="${k(e)}" data-cc-block="${i}">${l}</div>`;return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${l}</section>`}function To(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((o)=>o.b.kind==="change"?o.b.repo:void 0).filter((o)=>Boolean(o)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function en(t,e){let s=[],n=new Set;for(let o=0;o<t.blocks.length;o++){let a=t.blocks[o],i=Te(a,o);if(a.group){if(n.has(a.group))continue;n.add(a.group);let c=a.group,r=t.blocks.map((p,h)=>({b:p,idx:h,key:Te(p,h)})).filter((p)=>p.b.group===c),f=`grp-${Jt(c)}`,d=Math.min(e.groupTabs.get(f)??0,r.length-1),l=r[d],m=r.map((p,h)=>{let b=To(p.b,r);return`<button type="button" role="tab" aria-selected="${h===d}" class="cc-tab${h===d?" on":""}" data-cc-tab="${k(f)}" data-index="${h}">${k(b)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${k(f)}" data-cc-group-key="${k(f)}" data-cc-group-len="${r.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${k(c)}</h2><div class="cc-tablist" role="tablist">${m}</div></div><div class="cc-tabpanel" role="tabpanel">${Ve(l.b,l.key,l.idx,e,!0)}</div></section>`);continue}if(a.fold){let c=a.title||a.kind.replace(/_/g," "),r=a.text&&a.kind!=="text"&&a.kind!=="callout"&&a.kind!=="risk"&&a.kind!=="status"?`<span>${k(a.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${k(i)}"><summary><strong>${k(c)}</strong>${r}</summary><div class="cc-fold-body">${Ve(a,i,o,e,!0)}</div></details>`);continue}s.push(Ve(a,i,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${k(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${q(t.summary)}</p>`:""}
    </header>
    ${t.glance?Mo(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Co(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let o=0;o<s.length;o++){let a=s[o].id;if(a)n.set(a,o)}for(let o of e){let a=o.id?n.get(o.id):void 0;if(a!=null)s[a]=o;else{if(o.id)n.set(o.id,s.length);s.push(o)}}return s}class Ue extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=bs,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#V(e)),this.#t.addEventListener("input",(e)=>this.#K(e)),this.#t.addEventListener("submit",(e)=>this.#Q(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#q(e),!0),this.addEventListener("keydown",(e)=>this.#Z(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,o]of Object.entries(t))s[n]={...s[n]??{},...o};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},o=en(this.#s,n);if(fs(this.#h,o),this.#G(),this.#j(),this.#z(),this.#P(t),this.#H(e),this.#F(),this.#b)this.#D(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#H(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let o=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!o)continue;let a=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===o){if(o.dataset.archState=i.ready?"ready":"loading",i.digest!==a)i.digest=a,i.handle.update(n);continue}if(i)i.handle.destroy();o.dataset.archState="loading";let c=ds(o,n,{compact:!1}),r={host:o,handle:c,digest:a,ready:!1};this.#i.set(s,r),c.ready.then(()=>{if(this.#i.get(s)?.handle===c)r.ready=!0,o.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#P(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,o]of this.#d)if(!s.has(n))o.el.remove(),this.#d.delete(n);for(let{slotName:n,card:o}of t){let a=JSON.stringify(o),i=this.#d.get(n);if(i&&i.digest===a&&i.renderer===e)continue;let c=i?.el??document.createElement("div");if(c.className="cc-card-host",c.slot=n,c.dataset.ccCardHost=o.card??o.id,!i)this.appendChild(c);c.replaceChildren(),this.#d.set(n,{el:c,digest:a,renderer:e}),e(o,c)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#z());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),o=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,a=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",o>0)if(o>a*1.45){let i=Math.round(Math.min(o,Math.max(a*1.15,o*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(o)}px`}#z(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#W(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let o=t.querySelector(":scope > figcaption"),a=Array.from(t.childNodes).filter((c)=>c!==o);if(!a.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let c of a)n.appendChild(c);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),o)t.insertBefore(s,o);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#D(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:o}of t){let a=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!a)continue;a.dataset.ccVisualState="loading",Promise.resolve(e(a,n,o)).then(()=>{if(a.isConnected)this.#W(a)}).catch(()=>{}).finally(()=>{if(a.isConnected)a.dataset.ccVisualState="ready"})}}#F(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Te(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let o=Jt(`${s.html??""}
${s.css??""}
${s.code??""}`),a=this.#l.get(e);if(!a||a.iframe!==n||a.digest!==o){let i={iframe:n,block:s,key:e,digest:o,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=gs(e,s)}else if(a.block=s,a.ready)this.#O(a)}}#O(t){let e=t.block.scope??"all",s=Ke(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#O(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let o=Array.isArray(e.picks)?e.picks.filter((a)=>typeof a?.card==="string"&&typeof a?.label==="string"):[];if(o.length)this.#n("cc-answers",{picks:o,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let o=Et(e.route);if(o)this.#n("cc-open",{route:o,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let o=e.closest("[data-cc-step]");if(o?.dataset.ccStep&&o.dataset.index!=null){this.#c.set(o.dataset.ccStep,Number(o.dataset.index)),this.#e();return}let a=e.closest("[data-cc-tab]");if(a?.dataset.ccTab&&a.dataset.index!=null){this.#x.set(a.dataset.ccTab,Number(a.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let c=e.closest("[data-cc-seek]");if(c?.dataset.ccSeek&&c.dataset.ccAt!=null){let f=c.dataset.ccSeek,d=Number(c.dataset.ccAt),l=this.#t.querySelector(`video[data-cc-video="${CSS.escape(f)}"]`);if(l&&Number.isFinite(d))l.currentTime=d,this.#L(f,d);return}let r=e.closest("[data-cc-zoom-src]");if(r?.dataset.ccZoomSrc){let f=ie(r.dataset.ccZoomSrc);if(f){let d=r.dataset.ccZoomAlt??"",l=r.dataset.ccZoomCaption||d;this.#_(f,d,l)}return}}#_(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(c)=>{if(c.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let o=document.createElement("figure");o.className="cc-lightbox-figure";let a=document.createElement("img");if(a.className="cc-lightbox-img",a.src=t,a.alt=e,o.append(a),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,o.append(i)}this.#r.replaceChildren(n,o),this.#r.showModal()}#q(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#G(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),o=0;for(let a=0;a<n.length;a++)if(Number(n[a].dataset.ccAt??0)<=e+0.05)o=a;for(let a=0;a<n.length;a++){let i=a===o;n[a].classList.toggle("on",i),n[a].setAttribute("aria-pressed",String(i))}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let o=s.dataset.ccStepsLive==="1";if(o)t.add(n);let a=this.#k.has(n);if(!s.open||!o&&!a)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let o=this.#w;if(!o)return;let a=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:a}),this.#e();Promise.resolve().then(()=>o(t,e)).then((c)=>{if(this.#p.get(t)!==i)return;let r=Array.isArray(c)?{steps:c}:c;this.#a.set(t,{status:"loaded",steps:Co(a,r.steps),next:r.next}),this.#e()}).catch((c)=>{if(this.#p.get(t)!==i)return;let r=c instanceof Error?c.message:String(c);this.#a.set(t,{status:"error",steps:a,error:r}),this.#e()})}#Q(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Z(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;if(t.composedPath().some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=Number(s.dataset.ccStoryLen??0),a=this.#c.get(n)??0;if(a<o-1)t.preventDefault(),this.#c.set(n,a+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=this.#c.get(n)??0;if(o>0)t.preventDefault(),this.#c.set(n,o-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,o=Number(s.dataset.ccGroupLen??0);if(o>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+o)%o;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function sn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,Ue)}sn();export{sn as defineCcPage,Ue as CcPage};
