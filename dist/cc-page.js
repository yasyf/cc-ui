var pn=String.raw`
  --smap-d-paper: #fbfaf5; --smap-d-ink: #1f2633; --smap-d-line: #e3e0d4;
  --wb-marker: #2453d4; --wb-marker-soft: rgba(36, 83, 212, .12);
  --wb-red: #c9302a; --wb-red-soft: rgba(201, 48, 42, .1);
  --wb-green: #1d8a4b; --wb-green-soft: rgba(29, 138, 75, .12);
  --wb-amber: #a86f12; --wb-amber-soft: rgba(214, 150, 20, .14); --wb-hl: #ffd84d;
  --wb-tint-blue: rgba(36, 83, 212, .18); --wb-tint-green: rgba(29, 138, 75, .2); --wb-tint-amber: rgba(214, 150, 20, .24);
  --wb-tint-red: rgba(201, 48, 42, .16); --wb-tint-grey: rgba(31, 38, 51, .14);
  --wb-sticky: #fff3a8; --wb-sticky-ink: #3b3417;
  --wb-shadow: 0 10px 30px rgba(31, 38, 51, .12), 0 2px 6px rgba(31, 38, 51, .08);`,ns=String.raw`
  --smap-d-paper: #1a1d21; --smap-d-ink: #ece8dc; --smap-d-line: #353a42;
  --wb-marker: #86a8ff; --wb-marker-soft: rgba(134, 168, 255, .14);
  --wb-red: #ff7c6e; --wb-red-soft: rgba(255, 124, 110, .12);
  --wb-green: #63d293; --wb-green-soft: rgba(99, 210, 147, .13);
  --wb-amber: #f0b44c; --wb-amber-soft: rgba(240, 180, 76, .14); --wb-hl: #8a7215;
  --wb-tint-blue: rgba(134, 168, 255, .24); --wb-tint-green: rgba(99, 210, 147, .22); --wb-tint-amber: rgba(240, 180, 76, .24);
  --wb-tint-red: rgba(255, 124, 110, .2); --wb-tint-grey: rgba(236, 232, 220, .13);
  --wb-sticky: #4a4220; --wb-sticky-ink: #f6edc4;
  --wb-shadow: 0 10px 30px rgba(0, 0, 0, .45), 0 2px 6px rgba(0, 0, 0, .3);`;var un=String.raw`
.smap {${pn}
  --wb-paper: var(--smap-paper, var(--smap-d-paper)); --wb-ink: var(--smap-ink, var(--smap-d-ink)); --wb-line: var(--smap-line, var(--smap-d-line));
  --wb-paper-2: color-mix(in srgb, var(--wb-ink) 6%, var(--wb-paper)); --wb-dot: color-mix(in srgb, var(--wb-ink) 16%, var(--wb-paper));
  --wb-ink-2: color-mix(in srgb, var(--wb-ink) 74%, var(--wb-paper)); --wb-ink-3: color-mix(in srgb, var(--wb-ink) 55%, var(--wb-paper));
  --wb-card: color-mix(in srgb, var(--wb-ink) 3%, var(--wb-paper));
  --hand: ${'"Shantell Sans", ui-rounded, system-ui, sans-serif'}; --smap-sans: ${'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'};
  display: grid; grid-template-rows: auto auto auto auto; background: var(--wb-paper); color: var(--wb-ink); font: 14px/1.45 var(--smap-sans); min-width: 0; border-radius: inherit; overflow: hidden;
}
@media screen and (prefers-color-scheme: dark) { :root:not([data-theme="light"]):not([data-print]) .smap {${ns} } }
@media screen { :root[data-theme="dark"]:not([data-print]) .smap {${ns} } }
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
.smap.dialog.scroll-y > .smap-canvas { overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; scrollbar-width: none; }
.smap.dialog.scroll-y > .smap-canvas::-webkit-scrollbar { display: none; }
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
.smap-dialog { padding: 0; margin: 0; border: 0; width: 100vw; height: 100vh; height: 100dvh; max-width: 100vw; max-height: 100dvh; background: var(--wb-paper, #fbfaf5); overflow: hidden; overscroll-behavior: contain; }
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
`,ls={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},fn={...ls,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ds={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:13,weight:650,lh:16,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:13,weight:700,lh:16,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},mn={...ds,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},os={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},gn={sketch:{ty:ls,glimpse:fn,ly:os,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ds,glimpse:mn,ly:{...os,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var bn={main:0,background:1,control:2},je=["Main path","Background","Control"],wn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},xn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},as={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},kn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},is=new Set(["service","worker","app"]),me=new Set(["store","log"]),yn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},Le={ok:"✓",fail:"✗",warn:"!",info:""},vn={ok:"ok",fail:"fail",pending:"wait"},wt=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),St=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},ge=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),gt=(t,e,s)=>Math.max(e,Math.min(s,t)),ct=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),Ee=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),le=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),$n=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),Re=null,Te=new Map,pt=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Te.has(s))Re=Re||document.createElement("canvas").getContext("2d"),Re.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Te.set(s,Re.measureText(t).width);return Te.get(s)},Mn=(t,e,s)=>{if(pt(t,s)<=e)return[t];let n=[],a="";for(let o of t.split(/(?<=[/_.:-])/))for(let i of pt(o,s)>e?[...o]:[o])if(a&&pt(a+i,s)>e)n.push(a),a=i;else a+=i;if(a)n.push(a);return n},ut=(t,e,s)=>{let n=[],a="";for(let o of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>Mn(i,e,s))){let i=a?`${a} ${o}`:o;if(!a||pt(i,s)<=e)a=i;else n.push(a),a=o}if(a)n.push(a);return n},Sn=(t,e,s,n=!1)=>{let a=ut(t,e,s),o=e;if(!n&&a.length>2){let r=ut(t,e*1.3,s);if(r.length<a.length)a=r,o=e*1.3}if(a.length<2)return a;let i=Math.min(o,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((r)=>pt(r,s)))),d=o;while(d-i>2){let r=(i+d)/2;if(ut(t,r,s).length<=a.length)d=r;else i=r}return ut(t,d,s)},hs=0,De=new Set,be=!1,He=()=>be||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,rs=!1,Ln=()=>{if(rs)return;rs=!0;let t=()=>{for(let e of De)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{be=!0,t()}),addEventListener("afterprint",()=>{be=!1,t()})},We=null,En=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},Rn=()=>{if(!We){let t=En().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));We=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Te.clear(),hs+=1})}return We},Tn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=un,(s?e:document.head).append(n)},Cn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Bn=()=>{let t=(n,a)=>{let o=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",a.fill||"none"),i.setAttribute("stroke",a.stroke||"#000"),i.setAttribute("stroke-width",a.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),a.strokeLineDash)i.setAttribute("stroke-dasharray",a.strokeLineDash.join(" "));return o.append(i),o},e=(n,a)=>`M ${n.map(([o,i])=>`${o} ${i}`).join(" L ")}${a?" Z":""}`,s=(n,a,o,i)=>`M ${n-o/2} ${a} A ${o/2} ${i/2} 0 1 0 ${n+o/2} ${a} A ${o/2} ${i/2} 0 1 0 ${n-o/2} ${a} Z`;return{line:(n,a,o,i,d)=>t(`M ${n} ${a} L ${o} ${i}`,d),linearPath:(n,a)=>t(e(n,!1),a),polygon:(n,a)=>t(e(n,!0),a),path:(n,a)=>t(n,a),circle:(n,a,o,i)=>t(s(n,a,o,o),i),ellipse:(n,a,o,i,d)=>t(s(n,a,o,i),d),rectangle:(n,a,o,i,d)=>{let r=Math.max(0,Math.min(8,o/4,i/4));return t(`M ${n+r} ${a} H ${n+o-r} Q ${n+o} ${a} ${n+o} ${a+r} V ${a+i-r} Q ${n+o} ${a+i} ${n+o-r} ${a+i} H ${n+r} Q ${n} ${a+i} ${n} ${a+i-r} V ${a+r} Q ${n} ${a} ${n+r} ${a} Z`,d)}}};function cs(t,e,s,n){let a=Object.entries(t),o=n||[],i=(f,b,h,l,m,w)=>{let v=Math.min(f,h),M=Math.max(f,h),C=Math.min(b,l),B=Math.max(b,l);return M>m.x-w&&v<m.x+m.w+w&&B>m.y-w&&C<m.y+m.h+w},d=(f,b,h)=>{for(let l=0;l<f.length-1;l++){let[m,w]=f[l],[v,M]=f[l+1];for(let[C,B]of a){if(C===b&&l===0||C===h&&l===f.length-2)continue;if(i(m,w,v,M,B,7))return!0}}return!1},r=(f)=>f.slice(1).reduce((b,h,l)=>b+Math.abs(h[0]-f[l][0])+Math.abs(h[1]-f[l][1]),0),u=(f,b)=>{let h=0;for(let l=0;l<f.length-1;l++){let[m,w]=f[l],[v,M]=f[l+1];for(let C of b)for(let B=0;B<C.length-1;B++){let[z,x]=C[B],[k,$]=C[B+1],R=w===M;if(R===(x===$)){if(R&&Math.abs(w-x)<6&&Math.min(m,v)<Math.max(z,k)&&Math.min(z,k)<Math.max(m,v))h+=2;if(!R&&Math.abs(m-z)<6&&Math.min(w,M)<Math.max(x,$)&&Math.min(x,$)<Math.max(w,M))h+=2;continue}let[P,W,D]=R?[m,v,w]:[z,k,x],[N,V,j]=R?[z,x,$]:[m,w,M];if(N>Math.min(P,W)&&N<Math.max(P,W)&&D>Math.min(V,j)&&D<Math.max(V,j))h+=1}}return h},c=(f,b)=>{let h=t[f],l=t[b],m=[],w=h.x+h.w/2,v=h.y+h.h/2,M=l.x+l.w/2,C=l.y+l.h/2,B=Math.max(h.y,l.y),z=Math.min(h.y+h.h,l.y+l.h);if(z-B>=22){let j=(B+z)/2;if(h.x+h.w<=l.x)m.push({pts:[[h.x+h.w,j],[l.x,j]],straight:!0});else if(l.x+l.w<=h.x)m.push({pts:[[h.x,j],[l.x+l.w,j]],straight:!0})}let x=Math.max(h.x,l.x),k=Math.min(h.x+h.w,l.x+l.w);if(k-x>=22){let j=(x+k)/2;if(h.y+h.h<=l.y)m.push({pts:[[j,h.y+h.h],[j,l.y]],straight:!0});else if(l.y+l.h<=h.y)m.push({pts:[[j,h.y],[j,l.y+l.h]],straight:!0})}let $=gt(C,h.y+14,h.y+h.h-14),R=gt(v,l.y+14,l.y+l.h-14),O=gt(M,h.x+14,h.x+h.w-14),P=gt(w,l.x+14,l.x+l.w-14),W=(j,tt)=>tt>j.x+j.w?j.x+j.w:j.x,D=(j,tt)=>tt>j.y+j.h?j.y+j.h:j.y,N=(j,tt)=>tt>=j.x+j.w||tt<=j.x,V=(j,tt)=>tt>=j.y+j.h||tt<=j.y;if(V(l,$)&&N(h,P))m.push({pts:[[W(h,P),$],[P,$],[P,D(l,$)]]});if(N(l,O)&&V(h,R))m.push({pts:[[O,D(h,R)],[O,R],[W(l,O),R]]});for(let j of e){if(!N(h,j)||!N(l,j))continue;if(Math.abs($-R)<1)m.push({pts:[[W(h,j),$],[W(l,j),R]],straight:!0,via:!0});else m.push({pts:[[W(h,j),$],[j,$],[j,R],[W(l,j),R]],gut:["v",j]})}for(let j of s){if(!V(h,j)||!V(l,j))continue;if(Math.abs(O-P)<1)continue;m.push({pts:[[O,D(h,j)],[O,j],[P,j],[P,D(l,j)]],gut:["h",j]})}return m},p=(f,b,h)=>{let l=0;for(let m=0;m<f.length-1;m++){let[w,v]=f[m],[M,C]=f[m+1];for(let[B,z]of a){if(B===b&&m===0||B===h&&m===f.length-2)continue;if(i(w,v,M,C,z,7))l+=1}}return l},g=(f,b)=>{let h=t[f],l=t[b],m=h.y+h.h/2,w=l.y+l.h/2,v=h.x+h.w/2,M=l.x+l.w/2,C=($,R)=>R>=$.x+$.w||R<=$.x,B=($,R)=>R>=$.y+$.h||R<=$.y,z=($,R)=>R>$.x+$.w?$.x+$.w:$.x,x=($,R)=>R>$.y+$.h?$.y+$.h:$.y,k=[];for(let $ of s){for(let R of e){if(!C(h,R))continue;for(let O of e){if(!C(l,O))continue;k.push({pts:[[z(h,R),m],[R,m],[R,$],[O,$],[O,w],[z(l,O),w]]})}if(B(l,$))k.push({pts:[[z(h,R),m],[R,m],[R,$],[M,$],[M,x(l,$)]]})}if(B(h,$)){for(let R of e)if(C(l,R))k.push({pts:[[v,x(h,$)],[v,$],[R,$],[R,w],[z(l,R),w]]})}}return k.map(($)=>({...$,pts:$.pts.filter((R,O,P)=>O===0||R[0]!==P[O-1][0]||R[1]!==P[O-1][1])}))};return(f,b,h,l=null,m=200)=>{let w=null,v=(M)=>r(M.pts)+(M.pts.length-2)*48+u(M.pts,h)*36+o.reduce((C,B)=>C+M.pts.slice(1).filter((z,x)=>i(M.pts[x][0],M.pts[x][1],z[0],z[1],B,2)).length,0)*400+(l!=null&&M.gut?.[0]==="v"&&Math.abs(M.gut[1]-l)>1?m:0);for(let M of[...c(f,b),...g(f,b)]){if(M.via)continue;if(d(M.pts,f,b))continue;let C=v(M);if(!w||C<w.score)w={...M,score:C}}if(w)return w;for(let M of[...c(f,b),...g(f,b)]){if(M.via)continue;let C=p(M.pts,f,b)*2000+v(M);if(!w||C<w.score)w={...M,score:C,loose:!0}}return w}}function Pe(t,e=null){let s=new Map;t.forEach((o)=>{if(!o||!o.gut)return;let i=1,[d,r]=o.gut,[u,c]=[o.pts[i],o.pts[i+1]],p=d==="v"?Math.min(u[1],c[1]):Math.min(u[0],c[0]),g=d==="v"?Math.max(u[1],c[1]):Math.max(u[0],c[0]),f=`${d}${Math.round(r)}`;if(!s.has(f))s.set(f,[]);s.get(f).push({r:o,kind:d,at:r,lo:p,hi:g})});let n=(o,i)=>{if(!e)return!0;let d=o.at+i;return!e.some((r)=>o.kind==="v"?o.lo<r.y+r.h+7&&o.hi>r.y-7&&d>r.x-8&&d<r.x+r.w+8:o.lo<r.x+r.w+7&&o.hi>r.x-7&&d>r.y-8&&d<r.y+r.h+8)},a=e?[0,10,-10,20,-20,30,-30,40,-40,50,-50,60,-60]:[0,10,-10,20,-20,30,-30,40,-40];for(let o of s.values()){let i=[];for(let d of o){let r=0;for(let c of a)if(n(d,c)&&!i.some((p)=>p.off===c&&p.lo<d.hi+14&&d.lo<p.hi+14)){r=c;break}i.push({off:r,lo:d.lo,hi:d.hi});let u=d.kind==="v"?0:1;d.r.pts[1][u]+=r,d.r.pts[2][u]+=r}}}function Fe(t,e=null,s=!1){let n=t.map((h)=>({...h})),a=[],o=(h)=>e?Math.max(0,e.x0-h.x)+Math.max(0,h.x+h.w-e.x1):0,i=(h)=>s&&h>0?1e4+h*20:h*8,d=(h,[[l,m],[w,v]])=>{let M=Math.ceil(Math.hypot(w-l,v-m)/3);for(let C=0;C<=M;C++){let B=l+(w-l)*C/M,z=m+(v-m)*C/M;if(B>h.x&&B<h.x+h.w&&z>h.y&&z<h.y+h.h)return!0}return!1},r=(h)=>n.every((l)=>!(h.x<l.x+l.w&&l.x<h.x+h.w&&h.y<l.y+l.h&&l.y<h.y+h.h))&&!a.some((l)=>d(h,l)),u=(h,l)=>{for(let m=0;m<h.length-1;m++){let[w,v]=h[m],[M,C]=h[m+1];if(Math.max(w,M)>l.x&&Math.min(w,M)<l.x+l.w&&Math.max(v,C)>l.y&&Math.min(v,C)<l.y+l.h)return!0}return!1},c=(h,l,m)=>[[gt(l,h.x,h.x+h.w),gt(m,h.y,h.y+h.h)],[l,m]],p=(h,[l,m],[w,v])=>{let M=(w-l)**2+(v-m)**2,C=M?gt(((h.x+h.w/2-l)*(w-l)+(h.y+h.h/2-m)*(v-m))/M,0.15,0.85):0.5;return c(h,l+(w-l)*C,m+(v-m)*C)},g=([[h,l],[m,w]])=>{let v=Math.ceil(Math.hypot(m-h,w-l)/4);for(let M=1;M<v;M++){let C=h+(m-h)*M/v,B=l+(w-l)*M/v;if(n.some((z)=>C>z.x&&C<z.x+z.w&&B>z.y&&B<z.y+z.h))return!0}return!1},f=(h,l,m,w,v,M,C,B)=>{let z=(k,$)=>{if(!r(k))return null;let R=w.filter((D)=>u(D,k)).length,O=C?C(k):null;if(v&&(v==="clear"&&R||!O))return null;let P=O?w.filter((D)=>D!==B&&u(D,{x:Math.min(O[0][0],O[1][0]),y:Math.min(O[0][1],O[1][1]),w:Math.max(1,Math.abs(O[1][0]-O[0][0])),h:Math.max(1,Math.abs(O[1][1]-O[0][1]))})).length:0,W=o(k);return{r:k,cost:R,ox:W,lc:P,score:R*4000+i(W)+P*14+$*0.4}},x=null;for(let k=30;k<=(M||520);k+=14){let $=null;for(let R=0;R<24;R++){let O=R/24*Math.PI*2,P=z({x:l+Math.cos(O)*k-h.w/2,y:m+Math.sin(O)*k-h.h/2,w:h.w,h:h.h},k);if(P&&(!$||P.score<$.score))$=P}if($){if(!x||$.score<x.score)x=$;if(!$.cost&&!$.ox&&!$.lc)return $.r}}if(s&&e&&e.x1-h.w>=e.x0&&(!x||x.cost||x.ox)){let k=e.x0,$=e.x1-h.w,R=[],O=(N)=>{let V=gt(N,k,$);if(!R.some((j)=>Math.abs(j-V)<4))R.push(V)};for(let N of[l-h.w/2,l-h.w-5,l+5,k,$])O(N);for(let N=k+20;N<$;N+=24)O(N);let P=M||520,W=B?.length?Math.min(...B.map((N)=>N[1])):m,D=B?.length?Math.max(...B.map((N)=>N[1])):m;for(let N of n)for(let V of[N.y+N.h+0.5,N.y-h.h-0.5]){let j=V+h.h/2;if(j<W-P||j>D+P)continue;for(let tt of R){let ft=z({x:tt,y:V,w:h.w,h:h.h},Math.hypot(tt+h.w/2-l,j-m));if(ft&&(!x||ft.score<x.score))x=ft}}}return x?x.r:null},b=(h,l,m,w)=>{let v=[];for(let N=0;N<l.length-1;N++)v.push([l[N],l[N+1],Math.abs(l[N+1][0]-l[N][0])+Math.abs(l[N+1][1]-l[N][1])]);v.sort((N,V)=>V[2]-N[2]);let M=null;if(v.forEach(([N,V,j],tt)=>{if(j<10)return;let ft=Math.abs(N[1]-V[1])<Math.abs(N[0]-V[0]),Bt=Math.min(90,Math.ceil(j/(s?8:12))),Et=e&&!ft&&j>(s?40:120)?Array.from({length:Bt},(at,mt)=>(mt+0.5)/Bt):[0.5,0.38,0.62,0.26,0.74,0.14,0.86],lt=e?s?[5,11,18,26,36,48,62]:[5,13,24,38,52,68]:[5,13,24,38];for(let at of Et){let mt=N[0]+(V[0]-N[0])*at,bt=N[1]+(V[1]-N[1])*at,Wt=s&&e?gt(mt-h.w/2,e.x0,Math.max(e.x0,e.x1-h.w)):mt-h.w/2;for(let dt of lt){let Gt=ft?[[mt-h.w/2,bt-h.h-dt],[mt-h.w/2,bt+dt],...Wt!==mt-h.w/2?[[Wt,bt-h.h-dt],[Wt,bt+dt]]:[]]:[[mt+dt,bt-h.h/2],[mt-h.w-dt,bt-h.h/2]];for(let[oe,Pt]of Gt){let rt={x:oe,y:Pt,w:h.w,h:h.h};if(!r(rt))continue;let Ot=m.filter((vt)=>u(vt,rt)).length,Ft=ft?{x:rt.x,y:rt.y>bt?bt+0.5:rt.y+rt.h,w:rt.w,h:Math.max(0,(rt.y>bt?rt.y-bt:bt-rt.y-rt.h)-0.5)}:{x:rt.x>mt?mt+0.5:rt.x+rt.w,y:rt.y,w:Math.max(0,(rt.x>mt?rt.x-mt:mt-rt.x-rt.w)-0.5),h:rt.h},qt=Ft.w>0&&Ft.h>0?m.filter((vt)=>vt!==l&&u(vt,Ft)).length:0,Dt=o(rt),Rt=Math.abs(at-0.5)*30+dt*1.1+tt*8+Ot*4000+qt*400+i(Dt);if(!M||Rt<M.cost)M={r:rt,cost:Rt,n:Ot,ox:Dt}}}}}),M&&!M.n&&!M.ox)return n.push(M.r),{r:M.r,leader:null};let[C,B]=v[0]||[l[0],l[l.length-1]],z=(C[0]+B[0])/2,x=(C[1]+B[1])/2,k=w?(N)=>p(N,C,B):(N)=>c(N,z,x),$=(N)=>v.flatMap(([V,j])=>[0.5,0.3,0.7,0.15,0.85].map((tt)=>c(N,V[0]+(j[0]-V[0])*tt,V[1]+(j[1]-V[1])*tt))).find((V)=>!g(V))||null,R=(N)=>{let V=k(N);return g(V)?$(N):V},O=f(h,z,x,m,"clear",e?360:140,R,l);if(M&&!M.n&&!(s&&M.ox)&&(!O||o(O)>=M.ox))return n.push(M.r),{r:M.r,leader:null};let P=(s?O&&!o(O):O)?O:f(h,z,x,m,"clear",520,R,l);if(s&&M&&!M.ox&&(!P||o(P)>0))return n.push(M.r),{r:M.r,leader:null};if(M&&!P)return n.push(M.r),{r:M.r,leader:null};let W=(s&&P&&o(P)?null:P)||f(h,z,x,m,"tied",520,R,l)||(s?P:null)||f(h,z,x,m,null,520,null,l);if(!W)return null;let D=R(W);if(n.push(W),D)a.push(D);return{r:W,leader:D}};return b.around=(h,l,m,w)=>{let v=[],M=($)=>s&&e?gt($,e.x0,Math.max(e.x0,e.x1-h.w)):$;for(let $ of[12,26,44])v.push([l.x+l.w+$,l.y+l.h-h.h+8],[l.x+l.w+$,l.y-4],[M(l.x+l.w-h.w+20),l.y+l.h+$],[M(l.x),l.y+l.h+$],[M(l.x+l.w-h.w),l.y-h.h-$],...s?[[M(l.x),l.y-h.h-$]]:[],[l.x-h.w-$,l.y+l.h-h.h],[l.x-h.w-$,l.y]);let C=($)=>w?Math.max(0,w.x-$.x)+Math.max(0,$.x+$.w-w.x-w.w)+Math.max(0,w.y-$.y)+Math.max(0,$.y+$.h-w.y-w.h):0,B=($)=>m.filter((R)=>u(R,$)).length,z=null,x=null;if(v.forEach(([$,R],O)=>{let P={x:$,y:R,w:h.w,h:h.h};if(!r(P))return;let W=B(P),D=o(P),N=O+W*4000+C(P)*0.6+i(D);if(!z||N<z.cost)z={r:P,cost:N,n:W,ox:D};if(!W&&(!x||D<x.ox))x={r:P,n:0,ox:D}}),z&&(z.n||z.ox)){let $=l.x+l.w/2,R=l.y+l.h/2;for(let O of[!1,!0]){let P=O&&z.n?x:null;for(let W=30;W<=260&&(z.n||z.ox&&!O);W+=14)for(let D=0;D<24;D++){let N=D/24*Math.PI*2,V={x:$+Math.cos(N)*W-h.w/2,y:R+Math.sin(N)*W-h.h/2,w:h.w,h:h.h};if(!r(V)||B(V)||!O&&C(V))continue;let j=o(V);if(!e||!j){z={r:V,n:0,ox:0},P=null;break}if(O&&z.n&&(!P||j<P.ox))P={r:V,n:0,ox:j}}if(P)z=P}}let k=z?z.r:f(h,l.x+l.w/2,l.y+l.h/2,m);if(k)n.push(k);return k},b.add=(h)=>n.push(h),b.free=r,b}var ce=(t,e)=>{let s=t.slice(1).map((n,a)=>{let o=t[a],i=Math.abs(n[1]-o[1])<Math.abs(n[0]-o[0]);return{h:i,off:e*(i?Math.sign(n[0]-o[0]):Math.sign(n[1]-o[1]))}});return t.map(([n,a],o)=>{let i=n,d=a;for(let r of o===0?[s[0]]:o===t.length-1?[s[s.length-1]]:[s[o-1],s[o]])if(r.h)d=a+r.off;else i=n-r.off;return[i,d]})};function Ie(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],a=t.links||[],o=t.stories||[],i=t.path&&t.path.steps||[],d={},r={},u=(l,m)=>{if(Object.hasOwn(d,l))s.push(`id "${l}" is used twice; ids are unique across groups, blocks, parts and stories`);else d[l]=m};for(let l of n)u(l.id,"group");for(let l of t.blocks){u(l.id,"block"),r[l.id]=l.id;for(let m of l.parts||[])u(m.id,"part"),r[m.id]=l.id}for(let l of o)u(l.id,"story");let c=ge(n);for(let l of n)if((l.kind||"zone")==="process"){if(!l.in)s.push(`group "${l.id}": a process group needs "in" naming the machine group it runs on`);else if(!c[l.in]||c[l.in].kind!=="machine")s.push(`group "${l.id}": "in" names "${l.in}", which is not a machine group`)}else if(l.in)s.push(`group "${l.id}": only a process group takes "in"`);let p=(l,m,w)=>{if(d[w]!=="block"&&d[w]!=="part")s.push(`${l}: "${m}" names "${w}", which is not a block or part`)};for(let l of t.blocks){if(l.group&&d[l.group]!=="group")s.push(`block "${l.id}": "group" names "${l.group}", which is not a group`);let m=me.has(l.kind);if(m&&!l.medium)s.push(`block "${l.id}": a ${l.kind} block needs a "medium"`);if(!m){for(let w of["medium","tag","contents"])if(l[w]!=null)s.push(`block "${l.id}": only store and log blocks take "${w}"`)}for(let w of l.parts||[]){if(w.shape==="store"&&!w.medium)s.push(`part "${w.id}": a store part needs a "medium"`);if(w.shape!=="store"){for(let v of["medium","tag"])if(w[v]!=null)s.push(`part "${w.id}": only a store part takes "${v}"`)}}}a.forEach((l,m)=>{if(p(`link ${m+1}`,"from",l.from),p(`link ${m+1}`,"to",l.to),l.from===l.to)s.push(`link ${m+1}: joins "${l.from}" to itself`);else if(r[l.from]&&r[l.from]===r[l.to]&&(l.from===r[l.from]||l.to===r[l.to]))s.push(`link ${m+1}: joins block "${r[l.from]}" to one of its own parts`)}),i.forEach((l,m)=>{if(p(`path step ${m+1}`,"from",l.from),p(`path step ${m+1}`,"to",l.to),l.waitsFor!=null&&!(Number.isInteger(l.waitsFor)&&l.waitsFor>=1&&l.waitsFor<=m))s.push(`path step ${m+1}: "waitsFor" is ${l.waitsFor}, which is not an earlier step`);else if(l.waitsFor!=null&&r[l.from]&&r[l.from]===r[l.to])s.push(`path step ${m+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${r[l.from]}"`);if(l.mark!=null)s.push(`path step ${m+1}: "mark" belongs only on story steps`)});let g=new Set;for(let l of o){if(g.has(l.label))s.push(`story label "${l.label}" is used twice`);g.add(l.label),(l.steps||[]).forEach((m,w)=>{if(p(`story "${l.id}" step ${w+1}`,"from",m.from),p(`story "${l.id}" step ${w+1}`,"to",m.to),m.waitsFor!=null)s.push(`story "${l.id}" step ${w+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((l,m)=>{if(l.link==null){p(`note ${m+1}`,"on",l.on);return}if(l.on!=null)s.push(`note ${m+1}: give "on" or "link", not both`);if(p(`note ${m+1}`,"link.from",l.link.from),p(`note ${m+1}`,"link.to",l.link.to),!a.some((w)=>w.from===l.link.from&&w.to===l.link.to||w.from===l.link.to&&w.to===l.link.from))s.push(`note ${m+1}: no link joins "${l.link.from}" and "${l.link.to}"`)});let f=t.start||{};if(f.story!=null&&d[f.story]!=="story")s.push(`start: "story" names "${f.story}", which is not a story`);if(f.block!=null){let l=t.blocks.find((m)=>m.id===f.block);if(!l)s.push(`start: "block" names "${f.block}", which is not a block`);else if(!(l.parts||[]).length&&!(l.contents||[]).length)s.push(`start: block "${l.id}" has no parts to open`)}if(e.derived)return s;let b=new Set([...a,...i,...o.flatMap((l)=>l.steps||[])].flatMap((l)=>[l.from,l.to]));for(let l of t.blocks)for(let m of l.parts||[])if(!b.has(m.id))s.push(`part "${m.id}" in block "${l.id}" is in no link or step`);let h=new Set(a.filter((l)=>r[l.from]&&r[l.to]&&r[l.from]!==r[l.to]).map((l)=>`${[r[l.from],r[l.to]].sort().join("|")}|${l.style||"sync"}`));if(h.size>12)s.push(`the links roll up to ${h.size} arrows between blocks; keep it to 12`);return s}function An(t){let e={};for(let m of t.blocks){e[m.id]=m.id;for(let w of m.parts||[])e[w.id]=m.id}let s={},n=[],a=t.blocks.map((m,w)=>{let v=me.has(m.kind),M=m.parts||[],C=[];if(v||!M.length)s[m.id]={id:m.id,label:m.name,type:v?"store":m.kind==="actor"?"actor":"component",status:m.status||"live",what:m.about||"",medium:m.medium,tag:m.tag,holds:m.contents||[],badges:[]},C.push(m.id);for(let B of M)s[B.id]={id:B.id,label:B.name,type:B.shape==="store"?"store":"component",status:B.status||"live",what:B.about||"",medium:B.medium,tag:B.tag,holds:[],badges:B.badges||[]},n.push({part:B.id,shape:B.shape,role:B.role}),C.push(B.id);return{id:m.id,kind:m.kind,name:m.name,role:m.role,what:m.about||"",frame:m.group||null,members:C,medium:m.medium,tag:m.tag,status:m.status||"live",critical:!!m.critical,badges:m.badges||[],lane:m.lane||null,open:M.length>0||(m.contents||[]).length>0,index:w}}),o=ge(t.blocks),i=(m)=>{if(s[m])return m;let w=o[m].parts;return(w.find((v)=>v.shape!=="store")||w[0]).id},d={},r=[];(t.links||[]).forEach((m,w)=>{let v=m.style||"sync",M={id:`l${w}`,src:m.from,dst:m.to,from:i(m.from),to:i(m.to),label:m.label||"",kind:v,mode:v==="sync"||v==="control"?"sync":"async",critical:!1,hidden:!!m.hidden};d[M.id]=M;let C=e[m.from],B=e[m.to];if(C===B)return;let z=`${[C,B].sort().join("|")}|${v}`,x=r.find((k)=>k.key===z);if(!x)x={key:z,from:C,to:B,kind:v,label:"",flows:[],hidden:!0},r.push(x);if(!x.label)x.label=M.label;x.flows.push(M.id),x.hidden=x.hidden&&M.hidden});let u=Object.values(d),c=(m)=>{let w=e[m.from],v=e[m.to],M=u.filter((C)=>C.src===m.from&&C.dst===m.to||C.src===m.to&&C.dst===m.from);if(!M.length&&w!==v){if(M=u.filter((C)=>e[C.src]===w&&e[C.dst]===v),!M.length)M=u.filter((C)=>e[C.src]===v&&e[C.dst]===w)}return{from:w,to:v,at:[m.from,m.to],say:m.say,flows:M.map((C)=>C.id)}},p=t.path||{title:"",steps:[]},g={title:p.title,steps:p.steps.map((m)=>({...c(m),waitsFor:m.waitsFor||null}))};for(let m of g.steps)for(let w of m.flows)d[w].critical=!0;let f=(t.stories||[]).map((m)=>({id:m.id,label:m.label,title:m.title||m.label,tone:m.tone||null,steps:m.steps.map((w)=>({...c(w),stop:w.mark==="stop",risk:w.mark==="risk"}))})),b=(m)=>{let w=new Map;return m.forEach((v,M)=>{for(let C of v.flows)if(!w.has(C))w.set(C,M+1)}),w},h={"":b(g.steps)};for(let m of f)h[m.id]=b(m.steps);let l=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((m)=>({id:m.id,scope:m.kind||"zone",label:m.label,parent:m.in||null})),blocks:a,parts:n,items:s,owner:e,flows:d,links:r.map(({key:m,...w})=>w),spine:g,paths:f,walks:h,callouts:(t.notes||[]).map((m)=>m.link?{block:null,link:[m.link.from,m.link.to],text:m.text,source:null}:{block:e[m.on],text:m.text,source:m.on}),lanes:[l.main||je[0],l.background||je[1],l.control||je[2]],start:t.start||null}}var On=0;class Ne{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=gn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++On,this.st={layout:null,stack:!1,cols:0,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Bn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((a)=>{this.markReady=a}),this.interactions(),De.add(this),Ln(),this.ro=new ResizeObserver(()=>{let a=this.canvas.getBoundingClientRect(),o=`${Math.round(a.width)}x${s.dialog?Math.round(a.height):0}`;if(o===this.sized)return;this.sized=o,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),Rn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.canvas.scrollTop=0,this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=ge(t.blocks),this.F=ge(t.frames),this.P=ge(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return vn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(me.has(t.kind))return as[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return me.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=kn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(pt(t.name,this.ty.name)+e.g,this.o.compact?0:pt(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>pt(s,this.ty.name)))+e.g+e.l+e.r+4}blockFooter(t,e){if(this.o.compact)return{pills:[],logOff:null,h:this.unbuilt(t)?26:0};let s=this.tagOf(t),n=[...s?[{text:s,cls:"",w:this.pillW(s)}]:[],...this.unbuilt(t)?[{text:t.status,cls:"warn",w:this.pillW(t.status)}]:[]],a=[];for(let u of n){let c=a[a.length-1];if(c&&c.w+6+u.w<=e)c.items.push({...u,dx:c.w+6}),c.w+=6+u.w;else a.push({w:u.w,items:[{...u,dx:0}]})}let o=t.kind==="log";if(!a.length)return{pills:[],logOff:o?15:null,h:o?26:0};let i=a.flatMap((u,c)=>u.items.map((p)=>({text:p.text,cls:p.cls,dx:p.dx,off:19+(a.length-1-c)*22}))),d=26+(a.length-1)*22;if(!o||a[a.length-1].w+8+68<=e)return{pills:i,logOff:o?15:null,h:d};let r=34+(a.length-1)*22;return{pills:i,logOff:r,h:r+8}}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,a=ut(t.name,n-s.g,this.ty.name),o=this.o.compact?[]:ut(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.blockFooter(t,n),d=this.o.compact?[]:this.stripOf(t),r=this.o.compact?[]:this.heapOf(t).map((c)=>{let p=this.shapeOf(c);return{m:c,lines:ut(p&&p.role?p.role:this.labelOf(c),e-76,this.T.heap)}}),u=r.reduce((c,p)=>c+Math.max(46,p.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:a,role:o,foot:i,strip:d,heaps:r,h:s.t+a.length*this.ty.name.lh+4+o.length*this.T.role.lh+(d.length?44:0)+(u?u+6:0)+i.h+s.b}}heapOf(t){return is.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!is.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,a)=>a===e.path.findIndex((o)=>e.depth[o]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((a,o)=>{if(a.from===a.to){s.push(o);return}let i=this.linkFor(a.from,a.to,!0);if(i>=0){(e[i]=e[i]||[]).push(o);return}let d=this.linkFor(a.to,a.from,!0);if(d>=0){n.push({i:o,link:d});return}s.push(o)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,a=(i,d)=>{let r=n.map((u,c)=>u.from===i&&u.to===d?c:-1).filter((u)=>u>=0);return r.find((u)=>n[u].kind==="sync")??r[0]??-1},o=a(t,e);return o>=0||s?o:a(e,t)}rowsOf(t,e,s,n=!1){let a=this.frameW(),o=n||!s&&this.st.stack&&a>0&&a<460,i=s||(o?Math.min(this.L.labelW,92):this.L.labelW),d=t.map((r)=>{let u=r.text?Sn(r.text,i,e,o):[],c=(u.length?Math.max(...u.map((p)=>pt(p,e))):0)+(r.n!=null?28:0);return{...r,lines:u,w:c,h:Math.max(r.n!=null?22:0,u.length*e.lh)}});return{rows:d,w:Math.max(...d.map((r)=>r.w))+8,h:d.reduce((r,u)=>r+u.h,0)+(d.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((S,T)=>{for(let E of[S.from,S.to])if(!Object.hasOwn(n,E))n[E]=T});let a={};t.links.forEach((S,T)=>{for(let E of[S.from,S.to])if(!Object.hasOwn(a,E))a[E]=T});let o=new Set(Object.keys(n)),i=t.spine.steps.length>0,d=(S)=>t.links.filter((T)=>T.from===S||T.to===S).map((T)=>T.from===S?T.to:T.from),r={};for(let S of t.blocks){let T=t.links.filter((E)=>E.from===S.id||E.to===S.id);if(S.lane)r[S.id]=bn[S.lane];else if(o.has(S.id)||T.some((E)=>E.kind==="sync"&&o.has(E.from===S.id?E.to:E.from)))r[S.id]=0;else if(T.length&&T.every((E)=>E.kind==="control")||S.medium==="keys")r[S.id]=2;else r[S.id]=i?1:0}let u=(S)=>{let T=S.frame&&this.F[S.frame];return!T?null:T.scope==="process"?T.parent:T.id},c=[],p=null;for(let S of t.blocks){let T=u(S);if(!T){if(!p)p={id:null,list:[]},c.push(p);p.list.push(S);continue}p=null;let E=c.find((A)=>A.id===T);if(!E)E={id:T,list:[]},c.push(E);E.list.push(S)}let g=(S)=>Math.min(99,...S.map((T)=>n[T.id]??99)),f=!e&&this.st.cols>0?this.st.cols:0,b={},h={},l=0,m=0;for(let S of c){let T=S.id&&this.F[S.id],E=T&&T.scope==="machine"?[...t.frames.filter((Y)=>Y.scope==="process"&&Y.parent===T.id).map((Y,X)=>({list:S.list.filter((q)=>q.frame===Y.id),i:X})).filter((Y)=>Y.list.length).sort((Y,X)=>g(Y.list)-g(X.list)||Y.i-X.i).map((Y)=>Y.list),S.list.filter((Y)=>Y.frame===T.id)].filter((Y)=>Y.length):[S.list],A=[],I=0;for(let Y of E){let X={},q=new Set;for(let H of[0,1,2]){let U=0;for(let Z of Y.filter((nt)=>r[nt.id]===H)){let nt=d(Z.id).filter((At)=>Object.hasOwn(X,At)).map((At)=>X[At]),$t=H===0||!nt.length?U:Math.min(...nt),Tt=$t;for(let At=0;At<99;At++){let ee=[$t+At,$t-At].find((ss)=>ss>=0&&!q.has(`${H},${ss}`));if(ee!=null){Tt=ee;break}}q.add(`${H},${Tt}`),X[Z.id]=Tt,U=Tt+1}}let _=Math.max(...Object.values(X))+1;A.push({list:Y,rel:X,off:I,width:_}),I+=_}if(f&&S.id&&l>0&&l+I>f)m+=1,l=0;for(let{list:Y,rel:X,off:q}of A)for(let _ of Y){let H=l+q+X[_.id];if(f&&!S.id)h[_.id]=m+Math.floor(H/f),b[_.id]=H%f;else h[_.id]=m,b[_.id]=H}if(f&&!S.id)m+=Math.floor((l+I)/f),l=(l+I)%f;else l+=I}let w={};for(let S of t.blocks)w[S.id]=e?[r[S.id]&&!this.st.stack?1:0,b[S.id]]:[b[S.id],(h[S.id]||0)*3+r[S.id]];let v=(S)=>{let T=[...new Set(t.blocks.map((E)=>w[E.id][S]))].sort((E,A)=>E-A);return Object.fromEntries(T.map((E,A)=>[E,A]))},M=v(0),C=v(1),B={},z={};for(let S of t.blocks)B[S.id]=M[w[S.id][0]],z[S.id]=C[w[S.id][1]];let x=Object.keys(M).length,k=Object.keys(C).length,$=Object.fromEntries(Object.entries(C).map(([S,T])=>[T,Number(S)])),R=Object.fromEntries(Object.entries(M).map(([S,T])=>[T,Number(S)])),O=(S)=>[r[S],n[S]??99,a[S]??99,this.K[S].index],P=(S,T)=>{let E=O(S),A=O(T);for(let I=0;I<E.length;I++)if(E[I]!==A[I])return E[I]-A[I];return 0},W={};for(let S of t.blocks)(W[`${B[S.id]},${z[S.id]}`]=W[`${B[S.id]},${z[S.id]}`]||[]).push(S.id);for(let S of Object.keys(W))W[S].sort(P);let D=Array(x).fill(e?this.L.phone:this.L.minW);for(let S of t.blocks)D[B[S.id]]=Math.max(D[B[S.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(S))),Math.ceil(this.wordW(S)));let N={},V={};for(let S of t.blocks)N[S.id]=this.blockText(S,D[B[S.id]]),V[S.id]=N[S.id].h;this.SM=this.spineMap();let j=(S,T)=>{let E=null;return t.links.forEach((A,I)=>{if(A.from===S&&A.to===T||A.from===T&&A.to===S){let Y=this.linkLabel(I);if(Y)E=!E||Y.w>E.w?Y:E}}),E},tt=(S,T)=>{let E=null;for(let A of this.SM.rails){let I=t.links[A.link];if(I.from===S&&I.to===T||I.from===T&&I.to===S){let Y=this.rowsOf([{n:A.i,text:t.spine.steps[A.i].say,tone:"marker"}],this.T.step);E=!E||Y.w>E.w?Y:E}}return E},[ft,Bt]=e?this.L.phoneGutter:this.L.gutter,Et=Array(Math.max(0,x-1)).fill(ft),lt=Array(Math.max(0,k-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),at={},mt=(S)=>{let T=S.frame&&this.F[S.frame];return!T?[]:T.parent?[T.id,T.parent]:[T.id]},bt=(S,T)=>{let E=mt(S),A=mt(T);return(E.filter((I)=>!A.includes(I)).length+A.filter((I)=>!E.includes(I)).length)*this.L.frame},Wt=(S,T)=>t.links.some((E,A)=>(E.from===S&&E.to===T||E.from===T&&E.to===S)&&[...this.SM.on[A]||[],...this.SM.rails.filter((I)=>I.link===A).map((I)=>I.i)].some((I)=>t.spine.steps[I].waitsFor));if(!s)for(let S of t.blocks)for(let T of t.blocks){if(S.id>=T.id)continue;let E=j(S.id,T.id),A=tt(S.id,T.id);if(!E&&!A)continue;let I=Math.max(E?E.w:0,A?A.w:0),Y=Math.max(E?E.h:0,A?A.h:0),X=bt(S,T)+(Wt(S.id,T.id)?36:0);if(z[S.id]===z[T.id]&&Math.abs(B[S.id]-B[T.id])===1){let q=Math.min(B[S.id],B[T.id]);Et[q]=gt(Math.max(Et[q],I+18+X),ft,Bt+X)}if(B[S.id]===B[T.id]&&Math.abs(z[S.id]-z[T.id])===1){let q=Math.min(z[S.id],z[T.id]);lt[q]=gt(Math.max(lt[q],Y+20+X),lt[q],130+X)}if(B[S.id]===B[T.id]&&z[S.id]===z[T.id]){let q=W[`${B[S.id]},${z[S.id]}`],_=q.indexOf(S.id),H=q.indexOf(T.id);if(Math.abs(_-H)===1)at[q[Math.max(_,H)]]=Math.max(at[q[Math.max(_,H)]]||0,Y+16)}}if(!s)for(let S of this.SM.free){let T=t.spine.steps[S];if(!T.waitsFor)continue;if(z[T.from]===z[T.to]&&Math.abs(B[T.from]-B[T.to])===1){let E=Math.min(B[T.from],B[T.to]);Et[E]=Math.max(Et[E],(this.waitSize(T.waitsFor,80).w+14)/0.7)}if(B[T.from]===B[T.to]&&Math.abs(z[T.from]-z[T.to])===1){let E=Math.min(z[T.from],z[T.to]);lt[E]=Math.max(lt[E],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let dt=this.frameW(),Gt=!s&&this.st.stack&&dt>0&&dt<460,oe=Gt||!s&&this.st.cols>0;if(Gt){if(x===1){let E=[];for(let H=0;H<k;H++)for(let U of W[`0,${H}`]||[])E.push({id:U,j:H});let A=Object.fromEntries(E.map((H,U)=>[H.id,U])),I=Array(Math.max(0,E.length-1)).fill(0),Y=Array(Math.max(0,E.length-1)).fill(0),X=(H,U,Z)=>{if(!Z||A[H]==null||A[U]==null)return;for(let nt=Math.min(A[H],A[U]);nt<Math.max(A[H],A[U]);nt++)I[nt]=Math.max(I[nt],Z)},q=(H)=>this.rowsOf(H,this.T.step).h,_=(H,U)=>{if(H.from!==H.to||A[H.from]==null||A[H.from]>=Y.length)return;Y[A[H.from]]=Math.max(Y[A[H.from]],q([{n:U,text:H.say,tone:H.risk?"red":H.stop?"ink2":"marker"}]))};t.links.forEach((H,U)=>X(H.from,H.to,this.linkLabel(U)?.h||0));for(let H of this.SM.rails){let U=t.links[H.link];X(U.from,U.to,q([{n:H.i,text:t.spine.steps[H.i].say,tone:"marker"}]))}this.SM.free.forEach((H)=>_(t.spine.steps[H],H));for(let H of t.paths){let U={};H.steps.forEach((Z,nt)=>{if(Z.from===Z.to){_(Z,nt);return}let $t=this.linkFor(Z.from,Z.to),Tt=$t>=0?`${$t}:${t.links[$t].from===Z.from?"f":"r"}`:`l:${nt}`;(U[Tt]=U[Tt]||{a:Z.from,b:Z.to,rows:[]}).rows.push({n:nt,text:Z.say,tone:Z.risk?"red":Z.stop?"ink2":"marker"})});for(let Z of Object.values(U))X(Z.a,Z.b,q(Z.rows))}for(let H=0;H<E.length-1;H++){let U=E[H],Z=E[H+1],nt=Math.max(I[H]?I[H]+(U.j===Z.j?20:24):0,Y[H]?Y[H]+26:0);if(!nt)continue;if(U.j===Z.j)at[Z.id]=Math.max(at[Z.id]||0,nt);else lt[U.j]=Math.max(lt[U.j],nt)}}else{let E=Math.max(0,...t.links.map((A,I)=>this.linkLabel(I)?.h||0));if(E)for(let A=0;A<lt.length;A++)lt[A]=Math.max(lt[A],E+24)}let S=Math.min(this.L.labelW,Math.max(68,dt-D[0]-88)),T=Math.max(68,Math.floor(Math.min(D[0],dt-8)-36));for(let E of t.paths){let A={},I={},Y={},X={},q=(_,H,U,Z)=>{_[H]=_[H]?{h:_[H].h+U+12,pad:Math.max(_[H].pad,Z)}:{h:U,pad:Z}};E.steps.forEach((_)=>{if(_.from===_.to)return;let H=this.linkFor(_.from,_.to);if(H>=0)(A[H]=A[H]||new Set).add(t.links[H].from===_.from?"f":"r")}),E.steps.forEach((_,H)=>{if(_.from===_.to){if(dt-D[0]>=150)return;let nt=z[_.from];if(nt==null)return;let $t=this.rowsOf([{n:H,text:_.say,tone:_.risk?"red":_.stop?"ink2":"marker"}],this.T.step,T,!0).h,Tt=W[`${B[_.from]},${nt}`],At=Tt.indexOf(_.from),ee=34+(this.K[_.from].badges.length?14:0);if(At>0)q(X,_.from,$t,ee);else if(nt>0)q(Y,nt-1,$t,ee);else if(Tt.length>1)q(X,Tt[1],$t,ee);else if(lt.length)q(Y,0,$t,ee);return}let U=this.linkFor(_.from,_.to),Z=U>=0?A[U].size>1?`${U}:${t.links[U].from===_.from?"f":"r"}`:String(U):`loose:${H}`;(I[Z]=I[Z]||{from:_.from,to:_.to,rows:[]}).rows.push({n:H,text:_.say,tone:_.risk?"red":_.stop?"ink2":"marker"})});for(let _ of Object.values(I)){let H=this.rowsOf(_.rows,this.T.step,S,!0).h,U=z[_.from],Z=z[_.to];if(U==null||Z==null)continue;if(U===Z){let nt=W[`${B[_.from]},${U}`],$t=nt.indexOf(_.from),Tt=nt.indexOf(_.to);if(Math.abs($t-Tt)===1){let At=nt[Math.max($t,Tt)];q(X,At,H,24+(this.K[At].badges.length?14:0))}}else if(Math.abs(U-Z)===1){let nt=Math.min(U,Z),$t=U<Z?_.to:_.from;q(Y,nt,H,28+(this.K[$t].badges.length?14:0))}else{let nt=Math.min(U,Z);lt[nt]=Math.max(lt[nt],Math.min(H+24,120))}}for(let[_,{h:H,pad:U}]of Object.entries(X))at[_]=Math.max(at[_]||0,H+U);for(let[_,{h:H,pad:U}]of Object.entries(Y))lt[_]=Math.max(lt[_],H+U)}}let Pt={};if(oe)(t.callouts||[]).forEach((S,T)=>{if(S.link||!S.block||B[S.block]==null)return;let E=D[B[S.block]],A=Math.max(96,(dt?Math.min(E,dt-24):E)-24),I=ut(S.text,A,this.T.note),Y=Math.max(...I.map((q)=>pt(q,this.T.note)))+24,X=I.length*this.T.note.lh+18;(Pt[S.block]=Pt[S.block]||[]).push({ci:T,c:S,lines:I,w:Y,h:X})});let rt=(S)=>Pt[S]?Pt[S].reduce((T,E)=>T+E.h+10,0):0;for(let S of Object.values(W))for(let T=1;T<S.length;T++){let E=rt(S[T-1]);if(E)at[S[T]]=E+(at[S[T]]?Math.max(18,at[S[T]]+(this.K[S[T]].badges.length?14:0)):18)}let Ot=(S,T)=>T===0?0:Math.max(this.L.stack,at[S]||0),Ft=(S)=>S.reduce((T,E,A)=>T+V[E]+Ot(E,A),0),qt={};for(let S of Object.values(W)){let T=0;S.forEach((E,A)=>{T+=Ot(E,A),qt[E]=T,T+=V[E]})}for(let S of Object.values(W)){let T=S[0];if(this.K[T].kind!=="service")continue;let E=d(T).filter((A)=>z[A]===z[T]&&B[A]!==B[T]&&this.K[W[`${B[A]},${z[A]}`][0]].kind!=="service").map((A)=>qt[A]+Math.min(V[A],80));V[T]=Math.max(V[T],...E)}let Dt=Array(k).fill(0),Rt=Array(k).fill(0);for(let[S,T]of Object.entries(W)){let E=Number(S.split(",")[1]),A=Ft(T);Dt[E]=Math.max(Dt[E],A),Rt[E]=Math.max(Rt[E],A+rt(T[T.length-1]))}let vt=i&&!s&&new Set(Object.values(e?R:$).map((S)=>S%3)).size>1,Qt=this.L.margin+(!e&&vt?this.L.lane:0),_t=[],Zt=Qt;for(let S=0;S<x;S++)_t[S]=Zt,Zt+=D[S]+(S<x-1?Et[S]:0);let Kt=Zt,fe=Kt-Qt,ze=dt?Math.min(Math.max(fe,300),Math.max(60,dt-6)):Math.max(fe,300),Nt=s?[]:ut(t.thesis,ze,this.ty.thesis),It=this.L.margin,Xt=It+Nt.length*this.ty.thesis.lh,Jt=Xt+(s?14:e&&vt?64:62),L=[],F=Jt;for(let S=0;S<k;S++)L[S]=F,F+=Rt[S]+(S<k-1?lt[S]:0);let G=F,Q={};for(let[S,T]of Object.entries(W)){let[E,A]=S.split(",").map(Number),I=L[A];T.forEach((Y,X)=>{I+=Ot(Y,X),Q[Y]={x:_t[E],y:I,w:D[E],h:V[Y]},I+=V[Y]})}let K=new Map,et={};for(let[S,T]of Object.entries(Pt)){let E=Q[S];if(!E)continue;let A=E.y+E.h+10;for(let I of T){let Y={x:E.x+Math.max(0,(E.w-I.w)/2),y:A,w:I.w,h:I.h},X=ct(Y,4);K.set(I.ci,{r:X,inner:Y,lines:I.lines,text:I.c.text}),et[`__note_${I.ci}`]=X,A+=I.h+10}}let st=(S,T)=>{let E=S.map((q)=>Q[q]),A=Math.min(...E.map((q)=>q.x)),I=Math.min(...E.map((q)=>q.y)),Y=Math.max(...E.map((q)=>q.x+q.w)),X=Math.max(...S.map((q)=>Q[q].y+Q[q].h+Math.max(this.sil(this.K[q])==="chip"?8:0,rt(q))));return{x:A-T,y:I-T,w:Y-A+T*2,h:X-I+T*2}},it=(S)=>{let T=Math.min(...S.map((A)=>A.x)),E=Math.min(...S.map((A)=>A.y));return{x:T,y:E,w:Math.max(...S.map((A)=>A.x+A.w))-T,h:Math.max(...S.map((A)=>A.y+A.h))-E}},ht=[],kt={};for(let S of t.frames){if(S.scope==="machine")continue;let T=t.blocks.filter((A)=>A.frame===S.id).map((A)=>A.id);if(!T.length)continue;let E=st(T,this.L.frame);if(S.scope==="process")kt[S.id]=E;ht.push({f:S,rect:E})}for(let S of t.frames.filter((T)=>T.scope==="machine")){let T=t.blocks.filter((A)=>A.frame===S.id).map((A)=>A.id),E=[...T.length?[st(T,this.L.frame)]:[],...t.frames.filter((A)=>A.parent===S.id&&kt[A.id]).map((A)=>ct(kt[A.id],this.L.inset))];if(E.length)ht.push({f:S,rect:it(E)})}ht.sort((S,T)=>(S.f.scope==="machine"?0:1)-(T.f.scope==="machine"?0:1));let Mt=Nt.length?Math.max(...Nt.map((S)=>pt(S,this.ty.thesis)))+6:0,zt=[...t.blocks.map((S)=>ct(Q[S.id],S.critical&&!s?14:2)),...Object.values(et),...t.blocks.map((S)=>this.marksZone(S.id,Q[S.id])).filter(Boolean),...Mt?[{x:Qt,y:It,w:Mt,h:Xt-It+8}]:[]],te=[...zt];for(let S of ht){let T=pt(S.f.label,this.ty.frame)+10,E=this.ty.frame.lh+2,A=S.rect,I={x:A.x+14,y:A.y-E/2,w:T,h:E},Y={x:A.x+14,y:A.y+A.h-E/2,w:T,h:E},X=S.f.scope==="process"?[Y,{...Y,x:A.x+A.w-14-T},I]:[I,{...I,x:A.x+A.w-14-T}],q=(U)=>te.filter((Z)=>Ee(ct(U,2),Z)),_=(U)=>!q(U).length,H=X.find(_);if(!H&&S.f.scope!=="process"){let U={...I,y:Math.min(...q(I).map((nt)=>nt.y))-E-3},Z=U.y+E/2;if(A.y-Z<=40&&_(U))H=U,S.rect={...A,y:Z,h:A.h+A.y-Z}}if(!H&&s){S.label=null;continue}if(!H)H=[...X,Y,{...Y,x:A.x+A.w-14-T}].map((U)=>[U,te.reduce((Z,nt)=>Z+Ee(U,nt),0)]).sort((U,Z)=>U[1]-Z[1])[0][0];S.label=H,te.push(ct(H,3))}let $e=[];if(vt&&e)for(let S=0;S<x;S++){let T=t.blocks.filter((A)=>B[A.id]===S).map((A)=>r[A.id]),E=R[S]===0?t.lanes[0]:T.every((A)=>A===2)?t.lanes[2]:t.lanes[1];$e.push({text:E,x:_t[S],y:Jt-40,w:D[S],vertical:!1})}else if(vt)for(let S=0;S<k;S++)$e.push({text:t.lanes[$[S]%3],x:this.L.margin-6,y:L[S],h:Dt[S],vertical:!0});let Me=[...Object.values(Q),...Object.values(et),...ht.flatMap((S)=>S.label?[S.rect,S.label]:[S.rect]),...Nt.length?[{x:Qt,y:It,w:Math.max(fe,Mt),h:Xt-It}]:[]],Se=it(Me),ae=this.st.stack&&x===1?22:40,ie=[_t[0]-ae,..._t.slice(0,-1).map((S,T)=>S+D[T]+Et[T]/2),Kt+ae],re=[Jt-26,...L.slice(0,-1).map((S,T)=>S+Rt[T]+lt[T]/2),G+40];return{box:Q,text:N,frames:ht,lanes:$e,thesis:{x:Qt,y:It,lines:Nt,w:Mt},vg:ie,hg:re,ext:Se,colX:_t,colW:D,rowY:L,rowH:Dt,gx:B,gy:z,col:b,fixed:zt,noteSpots:K,noteObs:et}}route(){let t=this.G,e=this.B,s=cs({...t.box,...t.noteObs},t.vg,t.hg,t.frames.map((g)=>g.label).filter(Boolean)),n=this.st.stack&&t.colX.length===1?t.vg[t.vg.length-1]:null,a=n==null?null:new Set((e.callouts||[]).filter((g)=>g.link).map((g)=>{let[f,b]=g.link.map((h)=>e.owner[h]);return e.links.findIndex((h)=>h.from===f&&h.to===b||h.from===b&&h.to===f)}).filter((g)=>g>=0)),o=n==null?null:new Set(e.paths.flatMap((g)=>g.steps.filter((f)=>f.from!==f.to).map((f)=>this.linkFor(f.from,f.to))).filter((g)=>g>=0)),i=e.links.map((g,f)=>f).sort((g,f)=>(this.SM.on[f]?1:0)-(this.SM.on[g]?1:0)||(this.rec.has(g)?1:0)-(this.rec.has(f)?1:0)||(e.links[g].kind==="sync"?0:1)-(e.links[f].kind==="sync"?0:1)||g-f),d=[],r=[],u={};for(let g of i){let f=e.links[g],b=!this.SM.on[g]&&(a?.has(g)||o?.has(g))?n:null,h=s(f.from,f.to,d,b,a?.has(g)?200:40),l=[f.from,f.to].sort().join("|"),m=u[l]=(u[l]||0)+1;if(m>1&&h.straight){let w=(m%2===0?1:-1)*Math.ceil((m-1)/2)*10,v=h.pts[0][1]===h.pts[1][1]?1:0;for(let M of h.pts)M[v]+=w}r[g]=h,d.push(h.pts)}Pe(r),this.spread(r);let c=[...r.filter(Boolean).map((g)=>g.pts),...this.SM.rails.map((g)=>ce([...r[g.link].pts].reverse(),-13))],p=(g)=>c.some((f)=>this.crossesRect(f,ct(g,3)));for(let g of t.frames){let f=g.label;if(!f||!p(f))continue;let b=[...t.fixed,...t.frames.filter((w)=>w!==g&&w.label).map((w)=>ct(w.label,3))],h=(w)=>!p(w)&&b.every((v)=>!Ee(w,v)),m=[...new Set([f.y,g.rect.y-f.h/2,g.rect.y+g.rect.h-f.h/2])].flatMap((w)=>Array.from({length:Math.max(0,Math.floor((g.rect.w-f.w-28)/12)+1)},(v,M)=>({...f,x:g.rect.x+14+M*12,y:w}))).find(h);if(m)Object.assign(f,m)}this.go=s,this.taken=d,this.routes=r}spread(t){let e=new Map,s=this.B;t.forEach((a,o)=>{if(!a||a.loose)return;let i=s.links[o];[[0,i.from],[a.pts.length-1,i.to]].forEach(([d,r])=>{let u=a.pts[d],c=this.G.box[r],p=Math.abs(u[0]-c.x)<1?"l":Math.abs(u[0]-c.x-c.w)<1?"r":Math.abs(u[1]-c.y)<1?"t":"b",g=`${r}:${p}`;if(!e.has(g))e.set(g,[]);e.get(g).push({r:a,pi:d,ax:p==="l"||p==="r"?1:0,bx:c})})});let n=(a,o)=>{if(a.r.straight)for(let i of a.r.pts)i[a.ax]+=o;else{a.r.pts[a.pi][a.ax]+=o;let i=a.pi===0?1:a.pi-1;a.r.pts[i][a.ax]+=o}};for(let a of e.values()){if(a.length<2)continue;a.sort((o,i)=>o.r.pts[o.pi][o.ax]-i.r.pts[i.pi][i.ax]);for(let o=1;o<a.length;o++){let i=a[o-1].r.pts[a[o-1].pi][a[o-1].ax],d=a[o],r=d.r.pts[d.pi][d.ax];if(r-i>=16)continue;let u=d.ax===1?d.bx.y+d.bx.h-8:d.bx.x+d.bx.w-8;n(d,Math.min(i+16,u)-r)}}for(let[a,o]of e){if(!a.endsWith(":t"))continue;let i=o[0].bx,d=this.marksZone(a.slice(0,-2),i);if(!d)continue;let r=d.x-10;for(let u of[...o].sort((c,p)=>p.r.pts[p.pi][0]-c.r.pts[c.pi][0])){let c=u.r.pts[u.pi][0];if(c<=r){r=c-16;continue}if(r<i.x+8)break;n(u,r-c),r-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>ct(s,3));for(let s of Object.values(t.noteObs||{}))e.push(ct(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,a]=t[s],[o,i]=t[s+1];if(Math.max(n,o)>e.x&&Math.min(n,o)<e.x+e.w&&Math.max(a,i)>e.y&&Math.min(a,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[a,o]of Object.entries(e||{}))if(o!=null)n.setAttribute(a,o);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,a,o,i){let d=this.el("text",{x:e,y:s,"font-size":a.size,"font-weight":a.weight,class:`${a.sans?"t-sans ":""}${o||""}`,"text-anchor":i||"start"},t);return n.forEach((r,u)=>{let c=this.el("tspan",{x:e,dy:u===0?0:a.lh},d);c.textContent=r}),d}render(){this.G=this.arrange(),this.route();let t=this.G;if(this.band=this.frameBand(),this.band&&t.thesis.lines.length)t.thesis.x=gt(t.thesis.x,this.band.x0,Math.max(this.band.x0,this.band.x1-t.thesis.w)),t.ext=this.union([...Object.values(t.box),...Object.values(t.noteObs),...t.frames.flatMap((o)=>o.label?[o.rect,o.label]:[o.rect]),{x:t.thesis.x,y:t.thesis.y,w:t.thesis.w,h:t.thesis.lines.length*this.ty.thesis.lh}]);this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let a=this.el("g",{class:"overview"},this.svg);this.layers={ov:a,frames:this.el("g",{},a),lanes:this.el("g",{class:"lanes"},a),links:this.el("g",{},a),captions:this.el("g",{},a),spineRing:this.el("g",{class:"spine"},a),pathRing:this.el("g",{},a),blocks:this.el("g",{},a),spine:this.el("g",{class:"spine"},a),labels:this.el("g",{},a),notes:this.el("g",{},a),path:this.el("g",{class:"pathlayer"},a),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let o of this.B.blocks)this.drawBlock(o);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,a)=>{if(n&&!this.rec.has(a))for(let[o,i]of n.pts)t.push({x:o-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=St(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((a)=>pt(a,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=xn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=St(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let a=t.label;if(a)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),a.x+5,a.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),a=pt(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],o=this.text(this.layers.lanes,t.x,s,a,this.T.lane,"t-caps t-ink3","middle");o.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),o.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(p,g,f)=>this.R(p,g,f),s=(p)=>this.O(p);return{gear:(p,g,f,b)=>{e("k-ink2",t.circle(g,f,b*2,s({strokeWidth:1.6})),p),e("k-ink2",t.circle(g,f,b*0.8,s({strokeWidth:1.3})),p);for(let h=0;h<8;h++){let l=h*Math.PI/4;e("k-ink2",t.line(g+Math.cos(l)*b,f+Math.sin(l)*b,g+Math.cos(l)*(b+4),f+Math.sin(l)*(b+4),s({strokeWidth:2,roughness:0.6})),p)}},person:(p,g,f,b,h)=>{let l=h||"k-ink2";e(l,t.circle(g,f,16*b,s({strokeWidth:1.6})),p),e(l,t.line(g,f+8*b,g,f+30*b,s({strokeWidth:1.6})),p),e(l,t.line(g-11*b,f+16*b,g+11*b,f+16*b,s({strokeWidth:1.6})),p),e(l,t.line(g,f+30*b,g-9*b,f+44*b,s({strokeWidth:1.6})),p),e(l,t.line(g,f+30*b,g+9*b,f+44*b,s({strokeWidth:1.6})),p)},key:(p,g,f,b,h)=>{let l=h||"k-ink2";e(l,t.circle(g,f,34*b,s({strokeWidth:1.8})),p),e(l,t.circle(g,f,10*b,s({strokeWidth:1.4})),p),e(l,t.line(g+17*b,f,g+78*b,f,s({strokeWidth:2})),p),e(l,t.line(g+60*b,f,g+60*b,f+13*b,s({strokeWidth:2})),p),e(l,t.line(g+72*b,f,g+72*b,f+10*b,s({strokeWidth:2})),p)},cycle:(p,g,f,b,h,l)=>{let m=h||"k-ink2",w=l||1.8,v=-0.3,M=Math.PI*1.65,C=(R)=>[g+Math.cos(R)*b,f+Math.sin(R)*b],[B,z]=C(-0.3),[x,k]=C(M);e(m,t.path(`M ${B} ${z} A ${b} ${b} 0 1 1 ${x} ${k}`,s({strokeWidth:w})),p);let $=Math.atan2(Math.cos(M),-Math.sin(M));e(m,t.line(x,k,x-Math.cos($-0.5)*7,k-Math.sin($-0.5)*7,s({strokeWidth:w})),p),e(m,t.line(x,k,x-Math.cos($+0.5)*7,k-Math.sin($+0.5)*7,s({strokeWidth:w})),p)},plug:(p,g,f)=>{e("k-ink2",t.rectangle(g-8,f-4,16,12,s({strokeWidth:1.6})),p),e("k-ink2",t.line(g-4,f-4,g-4,f-11,s({strokeWidth:1.8})),p),e("k-ink2",t.line(g+4,f-4,g+4,f-11,s({strokeWidth:1.8})),p),e("k-ink2",t.line(g,f+8,g,f+14,s({strokeWidth:1.6})),p)},shield:(p,g,f)=>e("k-ink2",t.path(`M ${g} ${f-9} L ${g+8} ${f-6} L ${g+7} ${f+3} Q ${g+4} ${f+8} ${g} ${f+10} Q ${g-4} ${f+8} ${g-7} ${f+3} L ${g-8} ${f-6} Z`,s({strokeWidth:1.5})),p),prompt:(p,g,f)=>{e("k-ink2",t.linearPath([[g-7,f-5],[g-1,f],[g-7,f+5]],s({strokeWidth:1.6})),p),e("k-ink2",t.line(g+1,f+6,g+8,f+6,s({strokeWidth:1.6})),p)},sheet:(p,g,f)=>{e("k-ink2",t.polygon([[g-7,f-9],[g+3,f-9],[g+7,f-5],[g+7,f+9],[g-7,f+9]],s({strokeWidth:1.4})),p)}}}glyph(t,e,s,n,a,o){let i=this.rc,d=o||"k-ink2",r=a/44,u=Math.max(1.1,1.7*Math.min(1,r*1.15)),c=(x)=>this.O({strokeWidth:u,roughness:0.7,bowing:0.6,...x}),p=(x)=>s+x*r,g=(x)=>n+x*r,f=(x)=>this.R(d,x,e),b=(x,k,$,R,O)=>f(i.line(p(x),g(k),p($),g(R),c(O))),h=(x,k)=>f(i.linearPath(x.map(([$,R])=>[p($),g(R)]),c(k))),l=(x,k)=>f(i.polygon(x.map(([$,R])=>[p($),g(R)]),c(k))),m=(x,k,$,R)=>f(i.circle(p(x),g(k),$*r,c(R))),w=(x,k,$,R,O)=>f(i.rectangle(p(x),g(k),$*r,R*r,c(O))),v=(x,k,$,R,O)=>f(i.ellipse(p(x),g(k),$*r,R*r,c(O))),M=(x,k)=>f(i.path(x.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,($,R,O)=>`${p(+R)} ${g(+O)}`),c(k))),C=(x,k,$)=>{h([[x-Math.cos($-0.55)*6,k-Math.sin($-0.55)*6],[x,k],[x-Math.cos($+0.55)*6,k-Math.sin($+0.55)*6]])},B=(x,k,$,R)=>{b(x,k,$,R),C($,R,Math.atan2(R-k,$-x))},z={relay:()=>{b(-20,-7,20,-7),b(-20,7,20,7),B(-14,-1,10,-1),B(14,13,-10,13),h([[-20,-15],[-20,15]]),h([[20,-15],[20,15]])},gate:()=>{b(-20,20,20,20),b(0,2,0,20,{strokeWidth:u*1.4}),m(0,-2,9),b(4,-2,22,-2),b(-2,2,-11,17),b(-2,-6,-11,-21),w(-6,16,12,4)},router:()=>{b(-21,0,-6,0),B(-6,0,18,-15),B(-6,0,20,0),B(-6,0,18,15),m(-6,0,5)},guard:()=>{l([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),h([[-7,0],[-2,6],[8,-7]],{strokeWidth:u*1.3})},queue:()=>{for(let x of[-13,0,13])b(-21,x+6,8,x+6,{strokeWidth:u*0.7}),w(-19,x-4,7,8),w(-9,x-4,7,8);b(12,-19,12,19,{strokeWidth:u*1.6}),B(13,0,22,0)},pool:()=>{w(-12,-19,30,22),w(-16,-12,30,22),w(-20,-5,30,22),m(-5,6,8),b(-5,1,-5,6),b(-5,6,-1,8)},log:()=>{for(let x=0;x<4;x++)w(-21+x*10,-3,9,12);b(19,-3,19,9,{strokeLineDash:[2,3]}),B(14,-20,14,-7)},recovery:()=>{v(0,-2,16,6),b(-8,-2,-8,8),b(8,-2,8,8),M("M -8,8 Q 0,12 8,8"),M("M 13,-14 A 18 18 0 1 1 -14,-13"),C(-14,-13,-2.3)},handoff:()=>{w(-22,-9,14,18,{strokeLineDash:[4,3]}),w(8,-9,14,18),B(-6,0,6,0),l([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{M("M -21,0 Q 0,-20 21,0"),M("M -21,0 Q 0,20 21,0"),m(0,0,13),m(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{m(-10,0,18),m(-10,0,6),b(-1,0,21,0),b(15,0,15,7),b(20,0,20,5)},budget:()=>{M("M -19,8 A 19 19 0 0 1 19,8");for(let x of[-160,-125,-90,-55,-20]){let k=x*Math.PI/180;b(Math.cos(k)*15,8+Math.sin(k)*15,Math.cos(k)*19,8+Math.sin(k)*19)}B(0,8,11,-5),b(-21,13,21,13)},timer:()=>{m(0,0,38),b(0,0,0,-12),b(0,0,9,5);for(let[x,k]of[[0,-16],[16,0],[0,16],[-16,0]])b(x*0.85,k*0.85,x,k)},uploader:()=>{M("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),B(0,20,0,-6),b(-12,20,12,20)},codec:()=>{M("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),M("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),b(-3,-3,3,-3),b(-3,4,3,4)},compactor:()=>{for(let x of[-9,0,9])b(-6,x,6,x,{strokeWidth:u*1.3});B(-21,0,-10,0),B(21,0,10,0),b(-21,-14,-21,14),b(21,-14,21,14)},sweeper:()=>{b(16,-20,-2,4,{strokeWidth:u*1.3}),l([[-2,2],[5,8],[-6,20],[-18,12]]);for(let x of[0.3,0.6])b(-2+7*x,2+6*x,-18+18*x,12+8*x);m(12,16,2.5),m(18,12,2)},cache:()=>{l([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{m(0,0,36),b(-6,-9,-6,4,{strokeWidth:u*1.5}),b(6,-9,6,4,{strokeWidth:u*1.5}),b(0,10,0,16)},ui:()=>{w(-21,-15,42,30),b(-21,-7,21,-7);for(let x=0;x<3;x++)m(-16+x*6,-11,3);w(-15,-2,14,11),b(4,0,15,0),b(4,6,12,6)},tool:()=>{w(-21,-15,42,30),h([[-13,-6],[-5,0],[-13,6]],{strokeWidth:u*1.3}),b(-1,7,11,7,{strokeWidth:u*1.3})},docs:()=>{l([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),h([[6,-20],[6,-11],[15,-11]]);for(let x of[-4,3,10])b(-8,x,9,x,{strokeWidth:u*0.8})},sdk:()=>{l([[-15,-6],[5,-6],[5,16],[-15,16]]),l([[-15,-6],[-6,-16],[14,-16],[5,-6]]),l([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{m(0,0,22),m(0,0,8);for(let x=0;x<8;x++){let k=x*Math.PI/4;b(Math.cos(k)*11,Math.sin(k)*11,Math.cos(k)*16,Math.sin(k)*16,{strokeWidth:u*1.4})}}};(z[t]||z.module)()}storeGlyph(t,e,s,n,a,o){let i=a/44,d={x:s-20*i,y:n-16*i,w:40*i,h:30*i},r=as[t]||"pages";if(r==="key"){this.glyph("keys",e,s,n,a,o);return}this.outline(r,e,d,{cls:o||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let a=this.rc,o=(l,m)=>this.R(l,m,e),{mini:i,cls:d,...r}=n,u=(l)=>this.O({...r,...l}),{x:c,y:p,w:g,h:f}=s,b=d||"k-ink",h=i||1;if(t==="cylinder"){let l=10*h;o(b,a.ellipse(c+g/2,p+l,g,l*2,u())),o(b,a.line(c,p+l,c,p+f-l,u())),o(b,a.line(c+g,p+l,c+g,p+f-l,u())),o(b,a.path(`M ${c} ${p+f-l} A ${g/2} ${l} 0 0 0 ${c+g} ${p+f-l}`,u()));return}if(t==="bucket"){let l=13*h,m=Math.min(16*h,g*0.08);o(b,a.ellipse(c+g/2,p+l,g,l*2,u())),o(b,a.line(c,p+l,c+m,p+f,u())),o(b,a.line(c+g,p+l,c+g-m,p+f,u())),o(b,a.path(`M ${c+m} ${p+f} Q ${c+g/2} ${p+f+9*h} ${c+g-m} ${p+f}`,u()));return}if(t==="key"||t==="external"){let l=12*h;o(b,a.path(`M ${c+l} ${p} L ${c+g-l} ${p} Q ${c+g} ${p} ${c+g} ${p+l} L ${c+g} ${p+f-l} Q ${c+g} ${p+f} ${c+g-l} ${p+f} L ${c+l} ${p+f} Q ${c} ${p+f} ${c} ${p+f-l} L ${c} ${p+l} Q ${c} ${p} ${c+l} ${p} Z`,u()));return}if(t==="page"){o(b,a.polygon([[c,p],[c+g-18,p],[c+g,p+18],[c+g,p+f],[c,p+f]],u())),o(b,a.polygon([[c+g-18,p],[c+g-18,p+18],[c+g,p+18]],u({strokeWidth:1.4})));return}if(o(b,a.rectangle(c,p,g,f,u())),t==="service")o(b,a.line(c+6,p+4,c+6,p+f-4,u({strokeWidth:1.4})));if(t==="app"){o(b,a.line(c,p+20,c+g,p+20,u({strokeWidth:1.6})));for(let l=0;l<3;l++)o("k-ink2",a.circle(c+13+l*12,p+10,6,u({strokeWidth:1.2})))}if(t==="package")o(b,a.line(c,p+14,c+g,p+14,u({strokeWidth:1.4}))),o("k-ink2",a.line(c+g/2,p,c+g/2,p+14,u({strokeWidth:1.4})));if(t==="pages")o("k-ink3",a.linearPath([[c+6,p],[c+6,p-6],[c+g+6,p-6],[c+g+6,p+f-6],[c+g,p+f-6]],u({strokeWidth:1.3})));if(t==="chip")for(let l=0;l<7;l++){let m=c+(l+0.5)*g/7;o(b,a.line(m,p+f,m,p+f+8*h,u({strokeWidth:1.8*Math.max(h,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],a=n.k,o=this.sil(t),{x:i,y:d,w:r,h:u}=s;this.seed=St(`block-${t.id}`);let c=!!this.o.compact,p=this.el("g",{class:"block","data-block":t.id,tabindex:c?null:0,role:c?null:"button","aria-label":c?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:d-8,width:r+16,height:u+16},p);let g=this.el("g",{class:"ring"},p);this.R("k-hl",this.rc.rectangle(i-7,d-7,r+14,u+14,this.O({strokeWidth:5,roughness:1.8})),g),this.el("rect",{class:"paper",x:i+2,y:d+2,width:r-4,height:u-4,rx:6},p);let f=this.doodle(),b=this.unbuilt(t),h={strokeWidth:2.3,...b?{strokeLineDash:[9,6],roughness:1.5}:{}};if(o==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,d+u-15,r-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),p);if(this.outline(o,p,s,h),p.addEventListener("click",(w)=>{if(this.dragMoved)return;w.stopPropagation(),this.pickShape(t.id)}),p.addEventListener("keydown",(w)=>{if(w.key==="Enter"||w.key===" ")w.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:p,box:s},c){if(this.text(p,i+a.l,d+a.t+this.ty.name.size-3,n.name,this.ty.name,""),b)this.pill(p,i+a.l,d+u-a.b-19,t.status,"warn");this.drawBadges(t,p);return}if(o==="actor")f.person(p,i+r-22,d+16,0.62),this.R("k-ink2",this.rc.rectangle(i+r-44,d+22,11,19,this.O({strokeWidth:1.3})),p);if(o==="service")f.gear(p,i+r-21,d+25,7);if(o==="worker")f.cycle(p,i+r-21,d+25,8);if(o==="external")f.plug(p,i+r-21,d+25);if(o==="key")f.key(p,i+r-42,d+28,0.38);if(n.foot.logOff!=null)for(let w=0;w<4;w++)this.R("k-ink2",this.rc.rectangle(i+r-a.r-68+w*17,d+u-a.b-n.foot.logOff,13,9,this.O({strokeWidth:1.1,roughness:0.7})),p);let l=d+a.t+this.ty.name.size-3;this.text(p,i+a.l,l,n.name,this.ty.name,""),l+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(p,i+a.l,l,n.role,this.T.role,"t-ink2");let m=d+a.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(p,i+a.l,m,n.strip),m+=44;for(let w of n.heaps){let v=Math.max(46,w.lines.length*this.T.heap.lh+18);this.drawHeapIn(p,w,{x:i+10,y:m,w:r-20,h:v}),m+=v+8}for(let w of n.foot.pills)this.pill(p,i+a.l+w.dx,d+u-a.b-w.off,w.text,w.cls);this.drawBadges(t,p)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let a=this.el("g",{class:"strip"},t);n.forEach((o,i)=>{let d=e+16+i*46;if(this.glyph((this.shapeOf(o)||{}).shape||"module",a,d,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(d+19,s+18,d+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),a)}),this.el("title",{},a).textContent=n.map((o)=>this.labelOf(o)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return pt(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,a){let o=this.pillW(n),i=this.el("g",{class:`pill ${a}`},t);return this.el("rect",{x:e,y:s,width:o,height:19,rx:9.5},i),this.text(i,e+7,s+14,[n.toUpperCase()],this.T.tag,`t-caps ${a==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+o}markList(t,e,s,n){let a=n.size+9;return t.map((o)=>{let i=o.tone==="ask",d=i?`? ${o.text}`:Le[o.tone]?`${Le[o.tone]} ${o.text}`:o.text,r=pt(d,n)+16,u=e-r;return e=u-6,i?{d:o,label:d,ask:i,x:u,y:s-3,w:r,h:27,ty:n}:{d:o,label:d,ask:i,x:u,y:s-a/2+7,w:r,h:a,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((o)=>o.x)),a=Math.min(...s.map((o)=>o.y));return{x:n-4,y:a-3,w:Math.max(...s.map((o)=>o.x+o.w))-n+8,h:Math.max(...s.map((o)=>o.y+o.h))-a+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=ct(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let d=this.el("g",{class:"bub"},t);this.el("title",{},d).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(d,e.x,e.y,e.w),this.text(d,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let a={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],o=this.el("g",{class:`bd ${yn[e.d.tone]}`},t);this.el("title",{},o).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},o),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},o);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},o);if(Le[e.d.tone]){let d=this.el("tspan",{class:a},i);d.textContent=Le[e.d.tone];let r=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":a},i);r.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${a}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let o=1;o<t.length-1;o++){let[i,d]=t[o-1],[r,u]=t[o],[c,p]=t[o+1],g=Math.hypot(r-i,u-d)||1,f=Math.hypot(c-r,p-u)||1,b=Math.min(s,g/2,f/2);n+=` L ${r-(r-i)/g*b} ${u-(u-d)/g*b} Q ${r} ${u} ${r+(c-r)/f*b} ${u+(p-u)/f*b}`}let a=t[t.length-1];return`${n} L ${a[0]} ${a[1]}`}drawArrow(t,e,s,n,a,o,i){this.R(o,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[d,r]=e[e.length-2],[u,c]=e[e.length-1],p=Math.atan2(c-r,u-d),g=9+s*1.6,f=(l)=>[u-Math.cos(p)*l,c-Math.sin(p)*l],b=(l,m)=>[u-Math.cos(p)*(l+g)+Math.cos(p+Math.PI/2)*m*g*0.5,c-Math.sin(p)*(l+g)+Math.sin(p+Math.PI/2)*m*g*0.5];if(a==="fill"){let[l,m,w]=[f(0),b(0,1),b(0,-1)];this.el("path",{d:`M ${l[0]} ${l[1]} L ${m[0]} ${m[1]} L ${w[0]} ${w[1]} Z`,class:i},t);return}let h=(l)=>{let m=f(l),w=b(l,1),v=b(l,-1);this.R(o,this.rc.linearPath([w,m,v],this.O({strokeWidth:s,roughness:0.6})),t)};if(h(0),a==="double")h(7)}drawAck(){if(this.o.compact)return;this.seed=St("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((v)=>this.SM.on[v].includes(t)),n=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,[a,o]=n;if(this.band&&n.length>2){let v=-1;for(let M=0;M<n.length-1;M++){let C=Math.hypot(n[M+1][0]-n[M][0],n[M+1][1]-n[M][1]);if(C>v)v=C,a=n[M],o=n[M+1]}}let i=Math.abs(a[1]-o[1])<Math.abs(a[0]-o[0]),d=(v)=>{let M=a[0]+(o[0]-a[0])*v,C=a[1]+(o[1]-a[1])*v;return{cx:M,cy:C,bar:i?{x:M-4,y:C-19,w:8,h:38}:{x:M-19,y:C-4,w:38,h:8}}},r=this.obstacles(),u=(v)=>r.reduce((M,C)=>M+Ee(ct(v.bar,2),C),0),c=[0.3,0.2,0.42,0.12,0.55,0.65].map(d).filter((v)=>this.place.free(ct(v.bar,6))),p=[...this.routes.filter(Boolean).map((v)=>v.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],g=(v)=>!p.some((M)=>this.crossesRect(M,v)),f=[this.waitSize(e,140),this.waitSize(e,80)],b=({cx:v,cy:M,bar:C},B)=>(i?[[C.x+C.w+3,M-B.h-3],[C.x+C.w+3,M+3],[C.x-B.w-3,M-B.h-3],[C.x-B.w-3,M+3],[v-B.w/2,C.y-B.h-2],[v-B.w/2,C.y+C.h+2]]:[[C.x+C.w+4,M-B.h/2],[C.x-B.w-4,M-B.h/2],[v+3,C.y-B.h-2],[v+3,C.y+C.h+2]]).map(([z,x])=>({x:z,y:x,w:B.w,h:B.h})),h=(v)=>!this.band||v.x>=this.band.x0&&v.x+v.w<=this.band.x1,l=[!0,!1].flatMap((v)=>[!0,!1].flatMap((M)=>c.flatMap((C)=>f.flatMap((B)=>b(C,B).filter((z)=>this.place.free(z)&&(!v||h(z))&&(!M||g(z))).map((z)=>({x:C,r:z,z:B}))))))[0],m=l?l.x:c[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(d).reduce((v,M)=>u(M)<u(v)?M:v);this.place.add(ct(m.bar,3)),this.checks[`bar${t}`]=ct(m.bar,3);let w=l?{r:l.r,z:l.z}:{r:this.place.around(f[0],ct(m.bar,4),p),z:f[0]};if(l)this.place.add(w.r);if(w.r)this.checks[`lab${t}`]=w.r;return{...m,horiz:i,cap:w}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:a,horiz:o,cap:i}=this.bars[t],d=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},d).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:a.x,y:a.y,width:a.w,height:a.h},d),this.R("k-red",this.rc.rectangle(a.x,a.y,a.w,a.h,this.O({strokeWidth:1.8,roughness:0.6})),d);for(let u=1;u<4;u++){let c=u/4;if(o)this.R("k-red",this.rc.line(a.x,a.y+a.h*c-3,a.x+a.w,a.y+a.h*c+3,this.O({strokeWidth:2.2,roughness:0.4})),d);else this.R("k-red",this.rc.line(a.x+a.w*c-3,a.y,a.x+a.w*c+3,a.y+a.h,this.O({strokeWidth:2.2,roughness:0.4})),d)}if(this.el("circle",{cx:o?s:a.x,cy:o?a.y:n,r:4,class:"disc stop"},d),this.placed.push(ct(a,4)),!i.r)return;let r=this.el("g",{class:"ack-lab"},d);this.drawRows(r,i.r,i.z,"plain"),r.querySelectorAll("text").forEach((u)=>u.setAttribute("class","t-red halo")),this.placed.push(i.r)}fitInline(){return!!(this.o.noCompact&&!this.o.dialog&&!this.o.fill)}wideInline(){return this.fitInline()&&this.st.layout==="wide"}frameW(t=this.st.stack){if(!this.fitInline()&&!(this.o.dialog&&t))return 0;let e=this.canvas.getBoundingClientRect().width;return e?Math.max(0,Math.floor(e/0.84-this.margin(!1,t)*2)-2):0}stepLabelW(t,e=[],s=null){if(!this.st.stack||!this.band||!this.G?.colX?.length)return 0;let{x0:n,x1:a}=this.band,o=this.G.colX[0],i=o+this.G.colW[0],d=36;if(!t||t.length<2){let g=i;if(s){for(let h of e)for(let l=0;l<h.length-1;l++)if(Math.abs(h[l][0]-h[l+1][0])<1&&h[l][0]>g&&Math.min(h[l][1],h[l+1][1])<s.y+s.h+16&&Math.max(h[l][1],h[l+1][1])>s.y-12)g=h[l][0]}let f=[12,26,44].map((h)=>i+8+h).find((h)=>h>g)??g+4,b=a-f-d;return b>=68?Math.min(this.L.labelW,Math.floor(b)):Math.max(68,Math.floor(Math.min(this.G.colW[0],a-n-8)-d))}let r=[t[0],t[1],-1];for(let g=0;g<t.length-1;g++){let f=Math.abs(t[g+1][0]-t[g][0])+Math.abs(t[g+1][1]-t[g][1]);if(f>r[2])r=[t[g],t[g+1],f]}let[u,c]=r;if(Math.abs(u[0]-c[0])<1&&u[0]>=o){let g=Math.min(u[1],c[1]),f=Math.max(u[1],c[1]),b=Math.max(u[0],i);for(let h of e)for(let l=0;l<h.length-1;l++)if(Math.abs(h[l][0]-h[l+1][0])<1&&h[l][0]>b&&Math.min(h[l][1],h[l+1][1])<f&&Math.max(h[l][1],h[l+1][1])>g)b=h[l][0];if(u[0]>i||b>i){let h=a-(b+(u[0]>i?12:6))-d;if(h>=68)return Math.min(this.L.labelW,Math.floor(h));if(u[0]>i)return Math.min(this.L.labelW,Math.max(68,Math.floor(u[0]-6-n-d)))}}let p=Math.abs(u[0]-c[0])<1?u[0]<o?a-(u[0]+6):Math.max(a-(u[0]+6),u[0]-6-n):a-n-8;return Math.min(this.L.labelW,Math.max(68,Math.floor(p-d)))}frameBand(){let t=this.frameW();if(!t||!this.G?.colX?.length)return null;let e=[...Object.values(this.G.box),...Object.values(this.G.noteObs||{}),...this.G.frames.flatMap((i)=>i.label?[i.rect,i.label]:[i.rect])];this.routes.forEach((i,d)=>{if(i&&!this.rec.has(d))for(let[r,u]of i.pts)e.push({x:r-6,y:u-6,w:12,h:12})});for(let i of this.SM?.rails||[]){let d=this.routes[i.link];if(!d)continue;let r=this.B.spine.steps[i.i]?.waitsFor?24:6;for(let[u,c]of ce([...d.pts].reverse(),-13))e.push({x:u-r,y:c-r,w:r*2,h:r*2})}let s=Math.min(...e.map((i)=>i.x)),n=Math.max(...e.map((i)=>i.x+i.w)),a=Math.max(0,t-(n-s)),o=this.st.stack?Math.max(0,Math.min(a,26-(this.G.colX[0]-s))):a/2;return{x0:s-o,x1:n+(a-o)}}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}dialogBand(){if(!this.o.dialog||!this.G?.ext)return null;let t=this.canvas.getBoundingClientRect().width,e=t?Math.max(0,Math.floor(t/0.84-this.margin(!1,this.st.stack)*2)-2):0;if(!e)return null;let s=Math.max(0,e-this.G.ext.w);return{x0:this.G.ext.x-s/2,x1:this.G.ext.x+this.G.ext.w+s/2}}drawLinks(){let t=this.B,e=Fe(this.obstacles(),this.band||this.stackBand(),this.st.stack);this.place=e,this.placed=[];let s=this.G.frames.map(({rect:c})=>[[c.x,c.y],[c.x+c.w,c.y],[c.x+c.w,c.y+c.h],[c.x,c.y+c.h],[c.x,c.y]]),n=[...this.routes.filter(Boolean).map((c)=>c.pts),...s];this.labEls=[],this.linkEls=[],this.storyLinks=new Set;let a=(c,p,g)=>{let f=e(c,p,g);if(f)this.placed.push(f.r);return f};this.leads=[];let o=(c,p,g)=>{if(!p||!p.leader)return;this.leads.push(p.leader),this.R(`${g||"k-ink3"} lead`,this.rc.line(p.leader[0][0],p.leader[0][1],p.leader[1][0],p.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),c)};this.leader=o,this.railPts={};for(let c of this.SM.rails)this.railPts[c.i]=ce([...this.routes[c.link].pts].reverse(),-13);this.loosePts={};for(let c of this.SM.free){let p=t.spine.steps[c];if(p.from!==p.to)this.loosePts[c]=this.loose(p.from,p.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((c,p)=>{if(c.waitsFor)this.bars[p]=this.waitBar(p,c.waitsFor)});let i=this.layers.spine,d=(c)=>{let p=t.spine.steps[c],g=this.el("g",{class:"step","data-step":c},i);this.seed=St(`spine-free-${c}`),this.drawLoose(g,p,t.spine.steps,"marker",!1,this.T.step,c,this.el("g",{class:"step","data-step":c},this.layers.spineRing),e,n),this.wireStep(g,c,null)},r=this.st.stack?this.SM.free.filter((c)=>t.spine.steps[c].from===t.spine.steps[c].to):[];for(let c of r)d(c);let u=t.links.map((c,p)=>p).sort((c,p)=>(this.SM.on[p]?1:0)-(this.SM.on[c]?1:0)||(this.rec.has(c)?1:0)-(this.rec.has(p)?1:0)||c-p);for(let c of u){let p=t.links[c],g=this.routes[c],f=!!this.SM.on[c],b=this.rec.has(c)&&!f?" rec":"",h=this.el("g",{class:`link${b}`,"data-link":c},this.layers.links);this.drawLink(h,c,g.pts),this.linkEls[c]=h;let l=this.linkLabel(c);if(!l)continue;let m=a(l,g.pts,n.filter((v)=>v!==g.pts));if(!m)continue;let w=this.el("g",{class:`lab${b}`,"data-link":c},this.layers.labels);if(o(w,m),this.drawRows(w,m.r,l,f?"spine":"plain",f?(v,M)=>this.wireStep(v,M.n,null):null),f&&p.label){let v=this.rowsOf([{text:p.label}],this.T.link),M=this.el("g",{class:"lab plain gone","data-link":c},this.layers.labels);this.drawRows(M,{x:m.r.x+(m.r.w-v.w)/2,y:m.r.y+(m.r.h-v.h)/2,w:v.w,h:v.h},v,"plain"),this.labEls.push({g:M,i:c,plain:!0})}this.labEls.push({g:w,i:c,spine:f})}for(let c of this.SM.rails){let p=this.railPts[c.i];this.seed=St(`rail-${c.i}`);let g=this.el("g",{class:"step","data-step":c.i},i);this.drawArrow(g,p,1.6,null,"open","k-marker","fh-marker");let f=this.rowsOf([{n:c.i,text:t.spine.steps[c.i].say,tone:"marker"}],this.T.step),b=a(f,p,n);if(b)o(g,b,"k-marker"),this.drawRows(g,b.r,f,"spine");this.wireStep(g,c.i,null)}for(let c of this.SM.free)if(!r.includes(c))d(c);this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,a]=[t,e].sort(),o=this.go(n,a,this.taken).pts;return{pts:ce(n===t?o:[...o].reverse(),9)}}drawLoose(t,e,s,n,a,o,i,d,r,u=[]){let c=e.from===e.to?null:this.loose(e.from,e.to,s),p=this.stepLabelW(c?c.pts:null,u,e.from===e.to?this.G.box[e.from]:null),g=this.rowsOf([{n:i,text:e.say,tone:n}],o,p||void 0,!!p),f=this.el("g",{class:"step","data-step":i}),b=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",h=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let w=this.G.box[e.from],v=this.heapBox(e),M=d||t;if(v){let z=this.el("g",{class:"hl"},M);this.R("k-hl",this.rc.rectangle(v.x-4,v.y-4,v.w+8,v.h+8,this.O({strokeWidth:8,roughness:1.2})),z),this.R(b,this.rc.rectangle(v.x-3,v.y-3,v.w+6,v.h+6,this.O({strokeWidth:2.4,roughness:1.1})),M);let x=r.around(g,{x:w.x,y:v.y,w:w.w,h:w.y+w.h-v.y},u);if(x){let k=(D,N,V,j)=>N<V?[N,V-3]:D>j?[D,j+3]:Array(2).fill((Math.max(D,V)+Math.min(N,j))/2),[$,R]=k(x.x,x.x+x.w,v.x,v.x+v.w),[O,P]=k(x.y,x.y+x.h,v.y,v.y+v.h),W=[[$,O],[R,P]];this.drawArrow(t,W,2,a?[8,6]:null,"fill",b,b.replace("k-","fh-")),this.drawRows(f,x,g,h),this.placed.push(x)}return t.append(f),f}let C=this.el("g",{class:"hl"},M);this.R("k-hl",this.rc.rectangle(w.x-9,w.y-9,w.w+18,w.h+18,this.O({strokeWidth:9,roughness:1.2})),C),this.R(b,this.rc.rectangle(w.x-6,w.y-6,w.w+12,w.h+12,this.O({strokeWidth:2.4,roughness:1.3,...a?{strokeLineDash:[10,7]}:{}})),M);let B=r.around(g,ct(w,8),u);if(B)this.drawRows(f,B,g,h),this.placed.push(B);return t.append(f),f}let l=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(c.pts),this.O({strokeWidth:12,roughness:0.5})),l),this.drawArrow(this.el("g",{class:"loose"},t),c.pts,2.6,a?[11,8]:null,"fill",b,b.replace("k-","fh-"));let m=r(g,c.pts,[...u,c.pts],u.length>0);if(m)this.leader(f,m,b),this.drawRows(f,m.r,g,h),this.placed.push(m.r);return t.append(f),f}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((a)=>t.at.includes(a)||t.flows.some((o)=>this.flows[o]&&(this.flows[o].from===a||this.flows[o].to===a)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,a){let o=e.y+3;for(let i of s.rows){let d=this.el("g",{},t);this.el("rect",{x:e.x,y:o-2,width:e.w,height:i.h+4,fill:"transparent"},d);let r=e.x+4;if(i.n!=null){let g=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:r+11,cy:o+11,r:11,class:`disc${g}`},d),this.text(d,r+11,o+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),r+=28}let u=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",c=s.ty.lh,p=i.n!=null&&i.lines.length===1?o+11-c/2:o;if(this.text(d,r,p+s.ty.size-2,i.lines,s.ty,`${u} halo`),a&&i.n!=null)a(d,i);o+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s,n)=>{let a=this.G.noteSpots&&this.G.noteSpots.get(n);if(a){this.placed.push(a.r),this.drawSticky(this.layers.notes,a.inner,a.lines,a.text);return}let o=this.st.stack&&this.band?Math.min(130,Math.max(84,this.band.x1-(this.G.colX[0]+this.G.colW[0])-52)):this.st.stack?130:176,i=ut(s.text,o,this.T.note),d=Math.max(...i.map((p)=>pt(p,this.T.note)))+24,r=i.length*this.T.note.lh+18;if(s.link){let[p,g]=s.link.map((l)=>this.B.owner[l]),f=this.B.links.findIndex((l)=>l.from===p&&l.to===g||l.from===g&&l.to===p),b=f>=0&&this.routes[f];if(!b)return;let h=this.place({w:d+8,h:r+8},b.pts,e);if(!h)return;if(this.placed.push(h.r),h.leader)this.R("k-ink3 lead",this.rc.line(h.leader[0][0],h.leader[0][1],h.leader[1][0],h.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,ct(h.r,-4),i,s.text);return}let u=this.G.box[s.block];if(!u)return;let c=this.place.around({w:d+8,h:r+8},ct(u,2),e,this.extent());if(!c)return;this.placed.push(c),this.drawSticky(this.layers.notes,ct(c,-4),i,s.text)})}drawLink(t,e,s){let n=this.B.links[e],a=!!this.SM.on[e],o=wn[n.kind];this.seed=St(`link-${e}-${n.from}-${n.to}`),t.replaceChildren(),this.drawArrow(t,s,a?2.8:o.sw,a?null:o.dash,a?"fill":o.head,a?"k-marker":o.cls,a?"fh-marker":o.fh)}storyRoutes(t,e){let s=this.G,n=this.st.stack&&s.colX.length===1,a=n?s.vg[0]:null,o=n?s.vg[s.vg.length-1]:null,i=n?this.band||this.stackBand()||this.dialogBand():null,d=i?t.steps.flatMap((p,g)=>{let f=p.from===p.to?null:this.routes[this.linkFor(p.from,p.to)];if(!f?.straight||Math.abs(f.pts[0][0]-f.pts[1][0])>=1)return[];let b=Math.min(f.pts[0][1],f.pts[1][1]),h=Math.max(f.pts[0][1],f.pts[1][1]),l=this.stepLabelW(f.pts,[[[o,b],[o,h]]]),m=this.rowsOf([{n:g,text:p.say}],this.T.step,l||void 0,!!l).w;if(f.pts[0][0]+5+m<=o||o+5+m<=i.x1)return[];return[[b,h]]}):[],r=[],u=[],c={};for(let p of t.steps){if(p.from===p.to)continue;let g=this.linkFor(p.from,p.to);if(g<0||u[g])continue;let f=this.B.links[g],b=!1;if(d.length&&!this.routes[g]?.straight){let w=s.box[f.from],v=s.box[f.to],M=gt(v.y+v.h/2,w.y+14,w.y+w.h-14),C=gt(w.y+w.h/2,v.y+14,v.y+v.h-14);b=d.some(([B,z])=>Math.min(M,C)<z&&Math.max(M,C)>B)}let h=this.go(f.from,f.to,b?[]:r,b?a:o,40),l=[f.from,f.to].sort().join("|"),m=c[l]=(c[l]||0)+1;if(m>1&&h.straight){let w=(m%2===0?1:-1)*Math.ceil((m-1)/2)*10,v=h.pts[0][1]===h.pts[1][1]?1:0;for(let M of h.pts)M[v]+=w}u[g]=h,r.push(h.pts)}return Pe(u,e),this.spread(u),u}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((m)=>m.flows)):null;this.litLinks=e?new Set(this.B.links.map((m,w)=>m.flows.some((v)=>s.has(v))?w:-1).filter((m)=>m>=0)):null;let n=e&&this.st.layout==="tall"?[...Object.values(this.G.box),...[...this.G.noteSpots?.values()||[]].map((m)=>m.inner)]:null,a=n?this.storyRoutes(e,n):null,o=new Set;for(let m of new Set([...this.storyLinks||[],...Object.keys(a||{}).map(Number)])){let w=this.linkEls?.[m];if(!w)continue;let v=a?.[m];if(v)o.add(m);this.drawLink(w,m,(v||this.routes[m]).pts)}this.storyLinks=o;for(let m of this.labEls||[]){let w=e&&e.steps.some((M)=>M.from!==M.to&&this.linkFor(M.from,M.to)===m.i),v=!!e&&!this.litLinks.has(m.i);m.g.classList.toggle("gone",m.plain?!e||w||v:m.spine&&!!e||!!w||v)}if(!e)return;let i=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((m)=>m instanceof Element?this.boxOf(m):m);for(let m of this.labEls||[])if(!m.g.classList.contains("gone"))i.push(this.boxOf(m.g));let d=!!(this.band&&(this.st.stack||this.wideInline())),r=Fe(i,this.band||this.stackBand()||this.dialogBand(),this.st.stack||d),u={};e.steps.forEach((m)=>{if(m.from!==m.to){let w=this.linkFor(m.from,m.to);if(w>=0){let v=this.B.links[w].from===m.from?"f":"r";(u[w]=u[w]||new Set).add(v)}}});let c={};e.steps.forEach((m,w)=>{if(m.from!==m.to){let v=this.linkFor(m.from,m.to);if(v>=0){let M=u[v].size>1?`${v}:${this.B.links[v].from===m.from?"f":"r"}`:String(v);(c[M]=c[M]||[]).push(w)}}});let p=e.steps.map((m)=>{if(m.from===m.to)return null;let w=this.linkFor(m.from,m.to);if(w<0)return null;let v=(a?.[w]||this.routes[w]).pts;if(this.B.links[w].from===m.from)return v;if(u[w].size<=1)return[...v].reverse();let C=[...v].reverse(),B=ce(C,-11);return n&&B.length>2&&n.some((z)=>this.crossesRect(B.slice(1,-1),ct(z,4)))?ce(C,11):B}),g=e.steps.map((m)=>m.from!==m.to&&this.linkFor(m.from,m.to)<0?this.loose(m.from,m.to,e.steps).pts:null),f=d?[...this.routes.filter((m,w)=>m&&this.litLinks.has(w)&&!a?.[w]).map((m)=>m.pts),...p.filter(Boolean)]:this.routes.filter(Boolean).map((m)=>m.pts),b=[],h=new Set,l=this.st.stack&&this.band?e.steps.map((m,w)=>w).sort((m,w)=>(e.steps[w].from===e.steps[w].to?1:0)-(e.steps[m].from===e.steps[m].to?1:0)||m-w):e.steps.map((m,w)=>w);for(let m of l){let w=e.steps[m],v=w.risk?"red":w.stop?"ink2":"marker",M=w.from===w.to?-1:this.linkFor(w.from,w.to);this.seed=St(`path-${e.id}-${m}`);let C=this.el("g",{class:"step","data-step":m},t);if(M<0){let B=this.drawLoose(C,w,e.steps,v,!!w.risk,this.T.step,m,this.el("g",{class:"step","data-step":m},this.layers.pathRing),r,[...f,...g.filter((z,x)=>z&&x!==m)]);if(w.stop){let z=this.boxOf(C);this.octagon(C,z.x-12,z.y+11)}this.wireStep(B,m,e),b.push(B)}else{let B=this.B.links[M].from===w.from,z=u[M].size>1,x=p[m],k=z?`${M}:${B?"f":"r"}`:String(M),$=this.el("g",{class:"hl"},C);this.R("k-hl",this.rc.path(this.arrowPath(x),this.O({strokeWidth:12,roughness:0.5})),$);let R=v==="red"?"k-red":v==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(C,x,2.8,w.risk?[11,8]:null,"fill",R,R.replace("k-","fh-")),w.stop){let O=x.length>2?x[Math.floor(x.length/2)]:[(x[0][0]+x[1][0])/2,(x[0][1]+x[1][1])/2];this.octagon(C,O[0],O[1]),r.add({x:O[0]-12,y:O[1]-12,w:24,h:24})}if(!h.has(k)){h.add(k);let O=c[k].map((V)=>{let j=e.steps[V];return{n:V,text:j.say,tone:j.risk?"red":j.stop?"ink2":"marker"}}),P=[...f,...g.filter(Boolean)],W=this.stepLabelW(x,P),D=this.rowsOf(O,this.T.step,W||void 0,!!W),N=r(D,x,P,!0);if(N){let V=this.el("g",{class:"step","data-step":m},t);this.leader(V,N,"k-marker"),this.drawRows(V,N.r,D,"spine",(j,tt)=>this.wireStep(j,tt.n,e)),b.push(V)}}}this.wireStep(C,m,e)}t.append(...b)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(a,o)=>[e+Math.cos(Math.PI/8+o*Math.PI/4)*10,s+Math.sin(Math.PI/8+o*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((a)=>a.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((k)=>this.items[k]),n=new Set(s),a=(k)=>this.items[k]&&this.items[k].type==="component",o=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=o&&o.scope==="process"?this.B.blocks.filter((k)=>k.id!==t&&k.frame===o.id).map((k)=>k.id):[],d=(k)=>{if(n.has(k))return k;let $=this.blockOf[k];if(!$||$===t)return null;return i.includes($)?`sib:${$}`:`ghost:${$}`},r=Object.values(this.flows).filter((k)=>n.has(k.from)||n.has(k.to)),u=this.walkFlows(),c=e.kind==="worker",p=(k)=>k.kind!=="control"&&(c||k.critical||k.mode==="sync"),g=r.filter((k)=>n.has(k.to)&&a(k.to)&&!n.has(k.from)&&d(k.from)&&k.kind!=="control"),f=g.filter((k)=>u.has(k.id)).sort((k,$)=>u.get(k.id)-u.get($.id)),b=g.filter((k)=>k.kind==="sync"),h=[...new Set((f.length?f:b.length?b:g).map((k)=>k.to))],l={},m=(k)=>{l[k]=0;let $=[k];while($.length){let R=$.shift();for(let O of r){if(O.from!==R||!n.has(O.to)||!a(O.to)||Object.hasOwn(l,O.to)||!p(O))continue;l[O.to]=l[R]+1,$.push(O.to)}}};for(let k of h)if(!Object.hasOwn(l,k))m(k);if(!Object.keys(l).length&&s.some(a))m(s.find(a));let w=(k)=>r.some(($)=>u.has($.id)&&($.from===k||$.to===k)),v=Object.keys(l).sort((k,$)=>l[k]-l[$]||(w($)?1:0)-(w(k)?1:0)||s.indexOf(k)-s.indexOf($)),M=new Set(v),C={};for(let k of s){if(!a(k)||M.has(k))continue;let $=r.filter((O)=>O.kind==="control"&&(O.from===k&&M.has(O.to)||O.to===k&&M.has(O.from)));if(!$.length)continue;let R=$.map((O)=>O.from===k?O.to:O.from).sort((O,P)=>l[O]-l[P])[0];C[k]=R}let B=s.filter((k)=>this.items[k].type==="store"&&this.items[k].medium==="memory"),z=s.filter((k)=>a(k)&&!M.has(k)&&!C[k]),x=s.filter((k)=>!a(k)&&!B.includes(k));return{b:e,ids:s,mine:n,node:d,touching:r,path:v,depth:l,guards:C,heap:B,rest:z,others:x,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,a=ut(s.label,n,this.T.member),o=this.shapeOf(t),i=o&&o.role?ut(o.role,n,this.T.mrole):[],d=s.status!=="live",r=o&&o.shape==="guard"?20:0;return{name:a,role:i,h:Math.max(78,14+a.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(d?20:0)+14+r)}}memberPath(t,e){let{x:s,y:n,w:a,h:o}=e;if(t==="gate")return`M ${s} ${n} L ${s+a} ${n+o*0.12} L ${s+a} ${n+o*0.88} L ${s} ${n+o} Z`;if(t==="relay")return`M ${s} ${n} H ${s+a-16} L ${s+a} ${n+o/2} L ${s+a-16} ${n+o} H ${s} L ${s+8} ${n+o/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+a} V ${n+o-24} Q ${s+a} ${n+o-8} ${s+a/2} ${n+o} Q ${s} ${n+o-8} ${s} ${n+o-24} Z`;let i=t==="watcher"?Math.min(o/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+a} V ${n+o} H ${s} Z`;return`M ${s+i} ${n} H ${s+a-i} Q ${s+a} ${n} ${s+a} ${n+i} V ${n+o-i} Q ${s+a} ${n+o} ${s+a-i} ${n+o} H ${s+i} Q ${s} ${n+o} ${s} ${n+o-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>pt(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[a,o]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,d=ut(e.name,n-i-12,this.T.link);return{w:n,h:a+d.length*this.T.link.lh+o,name:d,sil:s,top:a,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,a=this.G.box[e],o=me.has(n.kind),i=this.walkFlows(),d={},r={},u=60,c=30,p=ut(n.name,520,this.T.title),g=ut(n.role,560,this.T.role),f=p.length*this.T.title.lh+g.length*this.T.role.lh+50,b=new Map;for(let L of s.touching){let F=s.node(L.from),G=s.node(L.to);if(!F||!G||F===G)continue;let Q=[F,G].sort().join("|");if(!b.has(Q))b.set(Q,{a:F,z:G,flows:[],back:!1,nums:[]});let K=b.get(Q);if(K.flows.push(L),F!==K.a)K.back=!0}for(let[L,F]of i){let G=this.flows[L];if(!G)continue;let Q=s.node(G.from),K=s.node(G.to);if(Q&&K&&Q!==K){let et=b.get([Q,K].sort().join("|"));if(et)et.nums.push([F,G]);continue}if(Q&&Q===K&&Q.startsWith("ghost:")){let et=[...b.values()].filter((st)=>(st.a===Q||st.z===Q)&&st.nums.length).sort((st,it)=>it.flows.filter((ht)=>ht.critical).length-st.flows.filter((ht)=>ht.critical).length)[0];if(et)et.nums.push([F,G])}}let h=[...b.values()];for(let L of h){L.nums.sort((Q,K)=>Q[0]-K[0]),L.strength=Math.max(...L.flows.map((Q)=>Q.kind==="control"?0:Q.mode==="async"?1:2));let F=L.flows.find((Q)=>s.node(Q.from)===L.a&&i.has(Q.id))||L.flows.find((Q)=>s.node(Q.from)===L.a)||L.flows[0],G=L.flows.map((Q)=>Q.label).find(Boolean);if(L.size=L.nums.length?this.rowsOf(L.nums.map(([Q,K])=>({n:Q-1,text:K.label||this.walkSteps()[Q-1].say,tone:"marker"})),this.T.link,104):G?this.rowsOf([{text:F.label||G}],this.T.link,104):null,F&&s.node(F.from)!==L.a)[L.a,L.z]=[L.z,L.a]}let l=new Set(s.path),m=(L)=>L.nums.length>0||[L.a,L.z].some((F)=>s.heap.includes(F)||F.startsWith("sib:"))||l.has(L.a)&&l.has(L.z)||s.guards[L.a]===L.z||s.guards[L.z]===L.a||(l.has(L.a)||l.has(L.z))&&s.mine.has(L.a)&&s.mine.has(L.z);for(let L of h)L.tier=m(L)?0:2;let w=(L)=>L.strength*10+L.flows.filter((F)=>F.critical).length;for(let L of new Set(h.flatMap((F)=>[F.a,F.z]))){if(l.has(L)||h.some((G)=>G.tier<2&&(G.a===L||G.z===L)))continue;let F=h.filter((G)=>G.a===L||G.z===L).sort((G,Q)=>w(Q)-w(G))[0];if(F)F.tier=1}let v=(L,F)=>Math.max(0,...h.filter((G)=>G.size&&G.tier<2&&(G.a===L&&G.z===F||G.a===F&&G.z===L)).map((G)=>G.size.w));if(o){let L=s.ids.filter((st)=>this.items[st].type==="store"),F=s.ids.filter((st)=>this.items[st].type!=="store"),G=f;for(let st of L){let it=this.contentsCard(this.items[st]);d[st]={x:0,y:G,w:it.w,h:it.h},r[st]={kind:"card",card:it},G+=it.h+u}let Q=Math.max(...L.map((st)=>d[st].w)),K=Math.max(90,...F.map((st)=>Math.max(...L.map((it)=>v(st,it)+30)))),et=f;for(let st of F){let it=this.memberW(st,200),ht=this.memberSize(st,it);d[st]={x:Q+K,y:et,w:it,h:ht.h},r[st]={kind:"member",size:ht},et+=ht.h+u}}else{let L=[];for(let E of s.path)(L[s.depth[E]]=L[s.depth[E]]||[]).push(E);let F={},G={};L.forEach((E,A)=>E.forEach((I,Y)=>{F[I]=A,G[I]=Y}));let Q={};for(let[E,A]of Object.entries(s.guards))(Q[A]=Q[A]||[]).push(E);for(let[E,A]of Object.entries(Q)){let I=F[E],Y=Math.min(...L[I].map((_)=>G[_])),X=Math.max(...L[I].map((_)=>G[_])),q=Y;A.forEach((_,H)=>{if(F[_]=I,H%2===0)q-=1,G[_]=q;else X+=1,G[_]=X;L[I].push(_)})}let K=Object.keys(F),et=L.length,st=L.map((E)=>Math.max(...E.map((A)=>this.memberW(A,196)))),it={};for(let E of K)it[E]=this.memberSize(E,st[F[E]]);let ht=[...new Set(K.map((E)=>G[E]))].sort((E,A)=>E-A),kt=Object.fromEntries(ht.map((E)=>[E,Math.max(...K.filter((A)=>G[A]===E).map((A)=>it[A].h))])),Mt=[];for(let E=0;E<et-1;E++){let A=64;for(let I of L[E])for(let Y of L[E+1])if(G[I]===G[Y])A=Math.max(A,v(I,Y)+24);Mt[E]=Math.min(A,150)}let zt=[],te=0;for(let E=0;E<et;E++)zt[E]=te,te+=st[E]+(E<et-1?Mt[E]:0);let $e=te,Me={};ht.slice(0,-1).forEach((E,A)=>{let I=ht[A+1],Y=52;for(let X of K)for(let q of K)if(G[X]===E&&G[q]===I&&F[X]===F[q])Y=Math.max(Y,v(X,q)?h.find((_)=>_.a===X&&_.z===q||_.a===q&&_.z===X).size.h+22:0);Me[E]=Math.min(Y,110)});let Se={},ae=f;ht.forEach((E)=>{Se[E]=ae,ae+=kt[E]+(Me[E]||0)});for(let E of K){let A=st[F[E]];d[E]={x:zt[F[E]],y:Se[E in G?G[E]:0]+(kt[G[E]]-it[E].h)/2,w:A,h:it[E].h},r[E]={kind:"member",size:it[E]}}let ie=ae,re=s.heap;if(re.length){let E=K.filter((U)=>h.some((Z)=>Z.a===U&&re.includes(Z.z)||Z.z===U&&re.includes(Z.a))).map((U)=>F[U]),A=E.length?Math.min(...E):0,I=E.length?Math.max(...E):et-1;if(I===A&&et>1)if(I<et-1)I+=1;else A-=1;let Y=et?zt[A]:0,X=Math.max(et?zt[I]+st[I]-Y:0,420),q=X-120-this.pillW("in memory"),_=re.map((U)=>{let Z=this.shapeOf(U);return{m:U,name:ut(this.labelOf(U),q,this.T.member),role:ut(Z&&Z.role?Z.role:this.items[U].what||"",q,this.T.mrole)}}),H=ie+u-12;for(let U of _){let Z=Math.max(70,16+U.name.length*this.T.member.lh+U.role.length*this.T.mrole.lh+16);d[U.m]={x:Y,y:H,w:X,h:Z},r[U.m]={kind:"heap",lines:U},H+=Z+18}ie=H-18}let T=[...[...s.rest,...s.others].map((E)=>({id:E,w:this.memberW(E,196),h:this.memberSize(E,this.memberW(E,196)).h})),...s.sibs.map((E)=>({id:`sib:${E}`,w:226,h:this.sibSize(E).h}))];if(T.length){let E={...d},A=(q)=>{let _=h.filter((H)=>H.a===q||H.z===q).map((H)=>H.a===q?H.z:H.a).filter((H)=>E[H]).map((H)=>E[H].x+E[H].w/2);return _.length?_.reduce((H,U)=>H+U,0)/_.length:null};T.forEach((q,_)=>{let H=A(q.id);q.want=H==null?q.id.startsWith("sib:")?1/0:_*1000:H}),T.sort((q,_)=>(q.id.startsWith("sib:")?1:0)-(_.id.startsWith("sib:")?1:0)||q.want-_.want);let I=ie+u+10,Y=Math.max(...T.map((q)=>q.h)),X=0;for(let q of T){let _=Number.isFinite(q.want)?q.want-q.w/2:X,H=Math.max(X,Math.min(_,X+40));d[q.id]={x:H,y:I+(Y-q.h)/2,w:q.w,h:q.h},r[q.id]=q.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(q.id.slice(4))}:{kind:"member",size:this.memberSize(q.id,q.w)},X=H+q.w+52}ie=I+Y}}let M=Object.values(d),C=Math.max(...M.map((L)=>L.x+L.w),pt(p[0],this.T.title)+40),B=Math.max(...M.map((L)=>L.y+L.h)),z={x:-c,y:0,w:C+c*2,h:B+c},x=[...new Set(h.flatMap((L)=>[L.a,L.z]).filter((L)=>L.startsWith("ghost:")))].map((L)=>L.slice(6)),k=(L)=>{if(this.K[L].kind==="actor")return!0;let G=s.touching.filter((K)=>(this.blockOf[K.from]===L||this.blockOf[K.to]===L)&&K.kind!=="control"),Q=G.filter((K)=>i.has(K.id)).sort((K,et)=>i.get(K.id)-i.get(et.id))[0]||G.find((K)=>K.kind==="sync");if(Q)return this.blockOf[Q.from]===L&&s.path.includes(Q.to);return this.G.col[L]<this.G.col[e]},$=(L)=>{let F=h.filter((K)=>K.a===`ghost:${L}`||K.z===`ghost:${L}`).map((K)=>K.a===`ghost:${L}`?K.z:K.a).filter((K)=>d[K]),G=F.filter((K)=>s.path.includes(K)).sort((K,et)=>s.depth[K]-s.depth[et]),Q=(k(L)&&G.length?G.slice(0,1):F).map((K)=>d[K].y+d[K].h/2);return Q.length?Q.reduce((K,et)=>K+et,0)/Q.length:B/2},R=(L)=>gt(Math.max(0,...h.filter((F)=>F.size&&F.tier<2&&L.some((G)=>F.a===`ghost:${G}`||F.z===`ghost:${G}`)).map((F)=>F.size.w))+24,64,160),O=x.filter(k),P=x.filter((L)=>!k(L)),W=(L,F)=>{let G=L.map((K)=>({o:K,s:this.ghostSize(K),c:$(K)})).sort((K,et)=>K.c-et.c),Q=-1/0;for(let K of G){let et=Math.max(Q+26,K.c-K.s.h/2);d[`ghost:${K.o}`]={x:F(K.s.w),y:et,w:K.s.w,h:K.s.h},r[`ghost:${K.o}`]={kind:"ghost",size:K.s,o:K.o},Q=et+K.s.h}},D=R(O),N=R(P);W(O,(L)=>z.x-D-L),W(P,()=>z.x+z.w+N);let V=Object.values(d),j=Math.min(z.x,...V.map((L)=>L.x))-30,tt=Math.min(0,...V.map((L)=>L.y))-26,ft=Math.max(z.x+z.w,...V.map((L)=>L.x+L.w))+30,Bt=Math.max(z.y+z.h,...V.map((L)=>L.y+L.h))+30,Et=ft-j,lt=Bt-tt,at=Math.min(a.w/Et,a.h/lt)*1.25,mt=[a.x+a.w/2,a.y+a.h/2],bt=mt[0]-Et*at/2-j*at,Wt=mt[1]-lt*at/2-tt*at,dt=this.el("g",{class:"inside-art",transform:`translate(${bt} ${Wt}) scale(${at})`},t);this.inK=at,this.inBox={x:bt+j*at,y:Wt+tt*at,w:Et*at,h:lt*at};let Gt=s.path[0]&&d[s.path[0]],oe=O.length?d[`ghost:${O[0]}`]:Gt;this.inAnchor={x:bt+(oe?Math.min(oe.x,z.x)-30:j)*at,y:Wt+(Gt?Gt.y+Gt.h/2:lt/2)*at},this.seed=St(`inside-${e}`);let Pt=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(z.x,z.y,z.w,z.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),dt);let rt=this.el("g",{class:"in-title"},dt);this.text(rt,z.x+22,40,p,this.T.title,""),this.text(rt,z.x+22,40+(p.length-1)*this.T.title.lh+28,g,this.T.role,"t-ink2");let Ot=[{x:z.x+14,y:8,w:Math.max(pt(p[0],this.T.title),...g.map((L)=>pt(L,this.T.role)))+20,h:f-30}];if(Pt){let L=Pt.toUpperCase(),F=pt(L,this.T.lane)+16,G=this.text(dt,z.x+z.w-F-8,24,[L],this.T.lane,"t-caps t-ink3");G.setAttribute("letter-spacing","1.2"),G.classList.add("in-tag"),Ot.push({x:z.x+z.w-F-14,y:8,w:F+12,h:24})}let Ft={};for(let[L,F]of Object.entries(d))if(Ot.push(ct(F,5)),r[L].kind==="member"||r[L].kind==="card"||r[L].kind==="heap")Ft[L]=this.marksOf(L,F),Ot.push(...Ft[L].map((G)=>ct(G,2)));let qt=[],Dt=[],Rt=[...new Set(Object.values(d).flatMap((L)=>[L.x,L.x+L.w]))].sort((L,F)=>L-F);for(let L=0;L<Rt.length-1;L++)if(Rt[L+1]-Rt[L]>30&&!Object.values(d).some((F)=>F.x<Rt[L]+1&&F.x+F.w>Rt[L+1]-1))qt.push((Rt[L]+Rt[L+1])/2);qt.push(j+14,ft-14);let vt=[...new Set(Object.values(d).flatMap((L)=>[L.y,L.y+L.h]))].sort((L,F)=>L-F);for(let L=0;L<vt.length-1;L++)if(vt[L+1]-vt[L]>26&&!Object.values(d).some((F)=>F.y<vt[L]+1&&F.y+F.h>vt[L+1]-1))Dt.push((vt[L]+vt[L+1])/2);Dt.push(Bt-14,f-11,tt+14);let Qt=cs(d,qt,Dt,Ot.slice(0,Pt?2:1)),_t=[],Zt=[...h].sort((L,F)=>L.tier-F.tier||F.nums.length-L.nums.length||F.strength-L.strength||(L.a.startsWith("ghost:")?1:0)-(F.a.startsWith("ghost:")?1:0)),Kt=new Map;for(let L of Zt){let F=Qt(L.a,L.z,_t);Kt.set(L,F),_t.push(F.pts)}Pe([...Kt.values()]);let fe=this.el("g",{},dt),ze=this.el("g",{},dt),Nt=this.el("g",{},dt),It=this.el("g",{},dt);for(let[L,F]of Object.entries(d)){let G=r[L];if(G.kind==="member")this.drawMember(Nt,L,F,G.size,Ft[L]);else if(G.kind==="card")this.drawCard(Nt,{id:L,...F,...G.card},Ft[L]);else if(G.kind==="heap")this.drawHeap(Nt,L,F,G.lines,Ft[L]);else if(G.kind==="sib")this.drawSib(Nt,L.slice(4),F,G.size);else if(G.kind==="ghost")this.drawGhost(fe,G.o,F,G.size)}let Xt=Fe(Ot),Jt=[...Kt.values()].map((L)=>L.pts);for(let L of Zt){let F=Kt.get(L),G=L.nums.length>0,Q=L.a.startsWith("ghost:")||L.z.startsWith("ghost:"),K=L.tier===2,et=this.el("g",{class:`edge${G?" lit":""}${K?" faint":""}`,"data-a":L.a,"data-b":L.z},ze);this.el("path",{d:this.arrowPath(F.pts),class:"hit"},et);let st=G?"k-marker":K||L.strength===0?"k-ink3":L.strength===1||Q?"k-ink2":"k-ink";if(this.seed=St(`edge-${L.a}-${L.z}`),this.drawArrow(et,F.pts,G?2.6:L.strength===0?1.5:1.9,G?null:L.strength===0?[2,6]:L.strength===1?[9,7]:null,L.strength===2||G?"fill":"open",st,st.replace("k-","fh-")),L.back)this.drawArrow(et,[...F.pts].reverse().slice(0,2),1.4,null,"open",st,st.replace("k-","fh-"));if(!L.size)continue;let it=Xt(L.size,F.pts,Jt.filter((kt)=>kt!==F.pts));if(!it)continue;let ht=this.el("g",{class:`elab${G?" lit":""}${K?" faint":""}`,"data-a":L.a,"data-b":L.z},It);if(it.leader)this.R("k-ink3",this.rc.line(it.leader[0][0],it.leader[0][1],it.leader[1][0],it.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),ht);this.drawRows(ht,it.r,L.size,G?"spine":"plain"),this.el("title",{},ht).textContent=L.flows.map((kt)=>kt.label).filter(Boolean).join("; ")}for(let L of this.B.callouts||[]){let F=ut(L.text,170,this.T.note),G=Math.max(...F.map((kt)=>pt(kt,this.T.note)))+24,Q=F.length*this.T.note.lh+18,K=null;if(L.link){let kt=Zt.find((zt)=>zt.a===L.link[0]&&zt.z===L.link[1]||zt.a===L.link[1]&&zt.z===L.link[0]),Mt=kt&&Xt({w:G,h:Q},Kt.get(kt).pts,Jt);if(Mt&&Mt.leader)this.R("k-ink3",this.rc.line(Mt.leader[0][0],Mt.leader[0][1],Mt.leader[1][0],Mt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),It);K=Mt&&Mt.r}else{let kt=d[L.source]||(L.block===e?d[s.path[0]]:null);if(!kt)continue;K=Xt.around({w:G,h:Q},kt,Jt,z)}if(!K)continue;this.drawSticky(It,K,F,L.text);let et=bt+(K.x-30)*at,st=Wt+(K.y-30)*at,it=Math.max(this.inBox.x+this.inBox.w,bt+(K.x+K.w+30)*at),ht=Math.max(this.inBox.y+this.inBox.h,Wt+(K.y+K.h+30)*at);this.inBox={x:Math.min(this.inBox.x,et),y:Math.min(this.inBox.y,st),w:0,h:0},this.inBox.w=it-this.inBox.x,this.inBox.h=ht-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,et)}}sibSize(t){let e=this.K[t],s=ut(e.name,200,this.T.member),n=ut(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=St(`note-${n}`);let a=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:St(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),a),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),a),this.text(a,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),a}contentsCard(t){let e=t.holds.map((o)=>{let i=ut(o.text,340,this.T.hold),d=o.note?ut(o.note,340,this.T.small):[];return{h:o,what:i,sub:d,height:i.length*this.T.hold.lh+d.length*this.T.small.lh+14}}),s=ut(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((o,i)=>o+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let a=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),a),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let o=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,o+9,i.h.sealed);this.text(n,e.x+40,o+13,i.what,this.T.hold,"");let d=o+13+(i.what.length-1)*this.T.hold.lh;for(let r of i.sub)d+=this.T.small.lh,this.text(n,e.x+40,d,[r],this.T.small,"t-ink3");o+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((a)=>{if(a.dataset.a===e||a.dataset.b===e)a.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,a){let o=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${o.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let d=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),d);let r=o.status!=="live",u=o.type==="actor",c=o.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=St(`member-${e}`),c==="pool")for(let b of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+b,s.y-b,s.w,s.h,this.O({strokeWidth:1.2})),i);let p=this.memberPath(c,s),g=this.O({strokeWidth:2,...r||u?{strokeLineDash:[7,6]}:{}});if(c==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:p},i),this.R(u?"k-ink2":"k-ink",this.rc.path(p,g),i),c==="queue")for(let b of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*b,s.y,s.x+s.w*b,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(c==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(c==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(o.type==="store")this.storeGlyph(o.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(c,i,s.x+32,s.y+38,40,"k-ink2");let f=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,f,n.name,this.T.member,""),f+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,f,n.role,this.T.mrole,"t-ink2");if(r)this.pill(i,s.x+62,s.y+s.h-26,o.status,"warn");this.drawMarks(i,e,a||[]),this.hoverEdges(i,e),i.addEventListener("click",(b)=>{if(this.dragMoved)return;b.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(b)=>{if(b.key==="Enter")b.preventDefault(),b.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,a){let o=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${o.label}, inside the process`},t);this.seed=St(`heap-${e}`);let d=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),d),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,a||[]),this.hoverEdges(i,e),i.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(r)=>{if(r.key==="Enter")r.preventDefault(),r.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let a=this.K[e],o=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${a.name}, in the same process`},t);this.seed=St(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},o),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),o),this.text(o,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(o,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),a.members.filter((d)=>this.items[d]&&this.items[d].type==="component").slice(0,5).forEach((d,r)=>this.glyph((this.shapeOf(d)||{}).shape||"module",o,s.x+26+r*40,s.y+s.h-22,26,"k-ink3")),o.addEventListener("click",(d)=>{if(this.dragMoved)return;d.stopPropagation(),this.goTo(e)}),o.addEventListener("keydown",(d)=>{if(d.key==="Enter"||d.key===" ")d.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let a=this.K[e],o=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${a.name}`},t);this.seed=St(`ghost-${e}`);let i=this.doodle(),d={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},o),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),o),i.person(o,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),o),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),o);else if(n.sil==="chip")this.outline("chip",o,{x:s.x,y:s.y,w:s.w,h:s.h-9},d);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,o,s,d);else if(this.outline("key",o,s,{...d,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(o,s.x+14,s.y+s.h/2,0.3);this.text(o,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),o.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.goTo(e)}),o.addEventListener("keydown",(r)=>{if(r.key==="Enter"||r.key===" ")r.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,a=0,o=!this.o.dialog&&He();if(this.root.classList.toggle("printing",o),this.root.classList.toggle("inline-fit",this.fitInline()&&!o),!this.o.dialog&&!o&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),d=this.sizeOf(e,!1,!1,0);s=Math.min(t/d.w,i/d.h)<0.84;let r=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let u=this.sizeOf("wide",!0,!1,0);if(Math.min(t/u.w,i/u.h)<r)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1,0).w<r}if(!s&&!o&&this.fitInline()&&e==="wide"){let i=this.sizeOf("wide",!1,!1,0);if(t/i.w<0.84){for(let d=Math.max(1,i.cols)-1;d>=1;d--)if(a=d,t/this.sizeOf("wide",!1,!1,d).w>=0.84)break;if(t/this.sizeOf("wide",!1,!1,a).w<0.84)e="tall",a=0}}if(!s&&e==="tall")n=this.B.paths.length>0&&t<480||t/this.sizeOf("tall",!1,!1,0).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n,a)!==this.key)this.lay(e,s,n,a);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(o);if(cancelAnimationFrame(this.anim),this.setVB(o?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s,n=0){let a=this.frameW(s);return`${this.rev}|${t}|${hs}|${e}|${s}|${n}|${a}`}lay(t,e,s,n=0){this.key=this.layoutKey(t,e,s,n),this.st.layout=t,this.st.stack=s,this.st.cols=n,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s,n=0){let a=this.layoutKey(t,e,s,n);if(!this.full[a]){if(a!==this.key)this.lay(t,e,s,n);let o=this.margin(e,s);this.full[a]={w:this.G.ext.w+o*2,h:this.G.ext.h+o*2,cols:this.G.colX.length}}return this.full[a]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let r=this.st.shape&&this.inBox?null:this.extentBox(),u=r?r.w+e*2:this.inBox.w*1.06,c=r?r.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(u)} / ${Math.round(c)}`,this.canvas.style.height="auto";return}let s=this.fitInline()?this.extentBox():this.G.ext,n=s.w+e*2,a=s.h+e*2;this.canvas.style.aspectRatio="";let o=this.canvas.getBoundingClientRect().width,i=this.o.compact?o/n:Math.max(o/n,0.84),d=this.fitInline()&&(this.st.cols>0||this.st.layout==="tall")?1:1.25;this.canvas.style.height=`${Math.ceil(this.o.fill?this.maxH():this.fitInline()?Math.min(a*i,a*d):Math.min(this.maxH(),a*i,a*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,a=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-a/2,w:n,h:a}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,a=n?this.union([this.G.ext,n]):this.G.ext,o={x:a.x-s,y:a.y-s,w:a.w+s*2,h:a.h+s*2},i=Math.min(1.25,t.width/o.w,t.height/o.h);if(i>=0.84)return this.center(o,i);let d=this.st.layout==="tall",r=this.G.thesis,u=r.lines.length?{x:r.x,y:r.y,w:Math.max(...r.lines.map((v)=>pt(v,this.ty.thesis))),h:r.lines.length*this.ty.thesis.lh}:null,c=ct(this.union([...Object.values(this.G.box),...this.G.frames.map((v)=>v.rect),...u?[u]:[]]),s),p=t.width/o.w>=0.84?o:c,g=(v,M,C)=>C<M?(M+C)/2:gt(v,M,C),f=n&&this.wideInline()&&u?this.union([n,u]):n,b=(v)=>{if(!n)return o.w<=v?o.x+o.w/2-v/2:g(o.x+o.w/2-v/2,c.x+c.w-v,c.x);return f&&c.w<=v?g(f.x+f.w/2-v/2,Math.max(o.x,c.x+c.w-v),Math.min(o.x+o.w-v,c.x)):g(f?f.x+f.w/2-v/2:o.x,o.x,o.x+o.w-v)};if(this.o.dialog&&d){let v=Math.min(1,Math.max(0.84,t.width/o.w)),M=Math.ceil(o.h*v);if(M>t.height+1){let C=t.width/v;return{x:b(C),y:o.y,w:C,h:M/v,scrollH:M}}}let h=d?Math.max(0.84,Math.min(t.width/p.w,Math.max(0.84,t.height/o.h),1.25)):0.84;if(d&&n&&(n.w+s*2>t.width/h||n.h+s*2>t.height/h))h=Math.max(0.84,Math.min(h,t.width/(n.w+s*2),t.height/(n.h+s*2)));let l=t.width/h,m=t.height/h;if(!d&&f&&(f.w+s*2>l||f.h+s*2>m))return this.fitAspect(ct(f,s));let w=d&&n&&n.h+s*2>m?n.y-s:f?f.y+f.h/2-m/2:o.y;return{x:d?b(l):g(f?f.x+f.w/2-l/2:o.x,o.x,o.x+o.w-l),y:g(w,o.y,o.y+o.h-m),w:l,h:m}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let a=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(a,1.25));let o=18/this.ty.name.size;if(a>=o)return this.center(n,Math.min(a,1.25));let i=Math.min(1,Math.max(o,t.width/n.w,t.height/n.h)),d=t.width/i,r=t.height/i;return{x:n.w>d?n.x:n.x-(d-n.w)/2,y:n.h>r?n.y:n.y-(r-n.h)/2,w:d,h:r}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:a,w:o,h:i}=t;if(o/i>s){let d=o/s;a-=(d-i)/2,i=d}else{let d=i*s;n-=(d-o)/2,o=d}return{x:n,y:a,w:o,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,a=t.w*n,o=t.h*n,i=this.inBox,d=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-d<o*0.75?d:gt(this.inAnchor.y-o*0.42,d,i.y+i.h*1.03-o),w:a,h:o}}freezeScroll(){if(!this.scrollY||!this.st.vb)return;let t=this.canvas.getBoundingClientRect(),e=this.svg.getBoundingClientRect().height||t.height,s=this.st.vb,n=this.canvas.scrollTop;this.setVB({x:s.x,y:s.y+n/e*s.h,w:s.w,h:t.height/e*s.h})}setVB(t){let e=t.scrollH||0;if(e){if(!this.scrollY)this.scrollY=!0,this.root.classList.add("scroll-y"),this.canvas.scrollTop=0;this.svg.style.height=`${e}px`}else if(this.scrollY)this.scrollY=!1,this.root.classList.remove("scroll-y"),this.svg.style.height="",this.canvas.scrollTop=0;if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let s=this.canvas.getBoundingClientRect().width;if(s)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/s)})`);let n=this.st.shape&&this.inBox?this.inBox:this.G.ext,a={fl:n.x<t.x-4,ft:n.y<t.y-4,fr:n.x+n.w>t.x+t.w+4,fb:n.y+n.h>t.y+t.h+4};for(let[o,i]of Object.entries(a))this.svg.style.setProperty(`--${o}`,i?o==="fl"||o==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(a).some(Boolean))}storyScroll(t){let e=this.st.story&&this.path(this.st.story);if(!e||!this.G||!this.blockEls)return 0;let s=this.o.home||this.B.start&&this.B.start.story;if(s&&this.st.story===s)return 0;let n=[...new Set(e.steps.flatMap((h)=>[h.from,h.to]))].filter((h)=>this.G.box[h]&&this.blockEls[h]);if(!n.length)return 0;let a=this.canvas.getBoundingClientRect();if(!a.height)return 0;let o=16,i=Math.max(0,this.canvas.scrollHeight-this.canvas.clientHeight),d=(h)=>{let l=this.blockEls[h].g.getBoundingClientRect();return l.height?[this.canvas.scrollTop+l.top-a.top,this.canvas.scrollTop+l.bottom-a.top]:null},r=n.reduce((h,l)=>this.G.box[l].y<this.G.box[h].y?l:h),u=d(r);if(!u)return 0;let c=u[1]+o<=a.height?0:gt(u[0]-o,0,i),p=this.path(s||t),g=p?new Set(p.steps.flatMap((h)=>[h.from,h.to])):null,f=g?[...new Set(e.steps.map((h)=>h.to))].filter((h)=>!g.has(h)&&this.G.box[h]&&this.blockEls[h]).map(d).filter(Boolean):[],b=f.length?Math.max(...f.map((h)=>h[1])):0;return b&&b+o>c+a.height&&(g.has(r)||b-u[0]+o*2<=a.height)?gt(b+o-a.height,0,i):c}animateTo(t,e,s,n){if(cancelAnimationFrame(this.anim),t.scrollH){this.setVB(t),this.canvas.scrollTop=s?this.storyScroll(n):0;return}if(this.scrollY)this.freezeScroll();if(this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let a={...this.st.vb},o=performance.now(),i=e||520,d=(u)=>u<0.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,r=(u)=>{let c=Math.min(1,(u-o)/i),p=d(c);if(this.setVB({x:a.x+(t.x-a.x)*p,y:a.y+(t.y-a.y)*p,w:a.w+(t.w-a.w)*p,h:a.h+(t.h-a.h)*p}),c<1)this.anim=requestAnimationFrame(r)};this.anim=requestAnimationFrame(r)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,d)=>{let r=this.canvas.getBoundingClientRect(),u=this.st.vb;return[u.x+(i-r.left)/r.width*u.w,u.y+(d-r.top)/r.height*u.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e),scrollTop:this.canvas.scrollTop}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let d=this.canvas.getBoundingClientRect(),r=s.vb.w/d.width;if(e.size===1){if(this.scrollY&&i.pointerType==="touch")return;let[u,c]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],p=i.clientX-u,g=i.clientY-c;if(Math.hypot(p,g)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)if(cancelAnimationFrame(this.anim),this.scrollY)this.canvas.scrollTop=s.scrollTop-g;else this.setVB({...s.vb,x:s.vb.x-p*r,y:s.vb.y-g*r})}else if(e.size===2&&s.pts.size===2){if(this.scrollY){this.freezeScroll(),s={vb:{...this.st.vb},pts:new Map(e),scrollTop:0};return}let[u,c]=[...e.values()],[p,g]=[...s.pts.values()],f=Math.hypot(p[0]-g[0],p[1]-g[1])/Math.max(Math.hypot(u[0]-c[0],u[1]-c[1]),1),b=(p[0]+g[0])/2,h=(p[1]+g[1])/2,l=s.vb.x+(b-d.left)*r,m=s.vb.y+(h-d.top)*r;this.dragMoved=!0,this.setVB({x:l-(l-s.vb.x)*f,y:m-(m-s.vb.y)*f,w:s.vb.w*f,h:s.vb.h*f})}});let a=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e),scrollTop:this.canvas.scrollTop}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",a),t.addEventListener("pointercancel",a),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;if(this.scrollY&&!i.ctrlKey&&!i.metaKey)return;if(i.preventDefault(),this.scrollY)this.freezeScroll();cancelAnimationFrame(this.anim);let d=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[r,u]=n(i.clientX,i.clientY),c=this.st.vb;this.setVB({x:r-(r-c.x)*d,y:u-(u-c.y)*d,w:c.w*d,h:c.h*d}),this.zoomed(r,u)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let o=(i)=>{if(this.scrollY)this.freezeScroll();let d=this.st.vb,r=d.x+d.w/2,u=d.y+d.h/2;this.animateTo({x:r-d.w*i/2,y:u-d.h*i/2,w:d.w*i,h:d.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let d=i.target.closest("button")&&i.target.closest("button").dataset.z;if(d==="open"){this.o.onOpen(this.view());return}if(d==="close"){this.o.onClose();return}if(!d||!this.st.vb)return;if(d==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else o(d==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([a,o])=>this.openable(a)&&t>=o.x&&t<=o.x+o.w&&e>=o.y&&e<=o.y+o.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(t){let e=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G){if(this.fitInline())this.sizeCanvas(He());this.animateTo(this.home())}if(e&&!t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus(!0);let a=!n&&t.block&&this.K[t.block]?t.block:null;if(a!==this.st.sel)this.st.sel=a,this.applyFocus(),this.renderReadout()}setStory(t,e){let s=this.st.story;if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape){if(this.fitInline())this.sizeCanvas(He());this.animateTo(this.home(),0,!e,s)}if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((a)=>({id:a.id,label:a.label,tone:this.pathTone(a),title:a.title})),n=(a,o)=>`<button type="button" class="smap-chip${a.tone?` ${a.tone}`:""}" data-s="${wt(a.id||"")}"${o==null?"":` aria-pressed="${o}"`}${a.title?` title="${wt(a.title)}"`:""}>${wt(a.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((a)=>n(a,String((a.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((a)=>n(a)).join("")}`,t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(a.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((a)=>a.addEventListener("click",()=>this.o.onOpen({story:a.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=wt(e?e.here():"Whole system"),a=s.map((o,i)=>`<button type="button" data-up="${i}">${wt(o)}</button>`);if(!this.st.shape)a.push(`<b>${n}</b>`);else{let o=wt(this.K[this.st.shape].name);if(a.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${o}</button>`:`<b>${o}</b>`),this.st.part)a.push(`<b>${wt(this.labelOf(this.st.part))}</b>`)}t.innerHTML=a.join(" › "),t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(o.dataset.up)e.up(Number(o.dataset.up));else if(o.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(u)=>`<ol>${u.map((c,p)=>`<li class="${c.risk?"risk":c.stop?"stop":""}"><span class="n">${p+1}</span>${wt(c.say)}${c.waitsFor?` (waits for step ${c.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let u=this.st.part?this.shapeOf(s):null,c=this.st.part?this.labelOf(s):this.K[s].name,p=this.st.part?u?u.role:"":this.K[s].role,g=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${wt(c)}</b>${p?` · ${wt(p)}`:""}${g?`. ${wt(g)}`:""}`;let f=this.o.nav&&this.o.nav.deeper(s);if(f)n+=` <button type="button" class="smap-deeper" data-down="${wt(s)}">${wt(f)} ›</button>`}else if(t)n=`<b>${wt(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((c)=>c.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let a=this.B.spine.steps,o=!s&&t?t.id:null,i=(u)=>u.label&&u.title&&u.label!==u.title?`${u.label}: ${u.title}`:u.title||u.label,d=this.B.paths.filter((u)=>u.steps.length&&u.id!==o).map((u)=>`<div class="smap-storyline" data-story="${wt(u.id)}">${u.tone?`<span class="smap-story-dot ${wt(u.tone)}"></span>`:""}<b>${wt(i(u))}</b> ${e(u.steps)}</div>`).join("");this.readout.innerHTML=`${n}${a.length?`<div class="smap-pathline"><b>${wt(this.B.spine.title)}</b> ${e(a)}</div>`:""}${d}`;let r=this.readout.querySelector(".smap-deeper");if(r)r.addEventListener("click",()=>this.o.nav.down(r.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await le(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,a=t?".inside-art":".overview",o=(h)=>[...e.querySelectorAll(h.split(",").map((l)=>`${a} ${l.trim()}`).join(", "))],i=(h,l)=>{let m=h.getBoundingClientRect();return{x:m.x+l,y:m.y+l,w:m.width-2*l,h:m.height-2*l}},d=(h,l)=>h.w>0&&h.h>0&&l.w>0&&l.h>0&&h.x<l.x+l.w&&l.x<h.x+h.w&&h.y<l.y+l.h&&l.y<h.y+h.h,r=(h)=>Number(h.getAttribute("font-size"))*h.getScreenCTM().a,u=(h)=>Math.min(99,...o(h).filter((l)=>l.textContent.trim()).map(r)),c=t?[...o(".part > rect.paper, .part > rect.paper2").map((h)=>[`part "${this.labelOf(h.parentNode.dataset.part)}"`,i(h,1)]),...o(".ghostcard > rect.paper, .sibcard > rect.paper").map((h)=>[h.parentNode.getAttribute("aria-label"),i(h,1)]),...o(".in-title text, .in-tag").map((h)=>["the title",i(h,1)])]:[...o(".block").map((h)=>{let l=h.querySelector("rect.hit").getBoundingClientRect(),m=12*n;return[`block "${this.nameOf(h.dataset.block)}"`,{x:l.x+m,y:l.y+m,w:l.width-2*m,h:l.height-2*m}]}),...o(".thesis text, .lanes text").map((h)=>[`the title "${h.textContent.slice(0,24)}"`,i(h,1)])];for(let h of o(".bd, .bub"))c.push([h.classList.contains("bd")?"a badge":"a question badge",i(h,1)]);let p=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",g=[];for(let h of o(".note"))g.push({el:h,r:i(h,4),say:h.textContent.slice(0,32)});for(let h of o(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!h.textContent.trim())continue;g.push({el:h.closest(p.split(",").map((l)=>`${a} ${l.trim()}`).join(", ")),r:i(h,1),say:h.textContent.slice(0,32)})}let f=[];g.forEach((h,l)=>{for(let[m,w]of c)if(d(h.r,w))f.push(`label "${h.say}" overlaps ${m}`);for(let m=l+1;m<g.length;m++)if(g[m].el!==h.el&&d(h.r,g[m].r))f.push(`labels "${h.say}" and "${g[m].say}" overlap`)});let b=t?{note:u(".note text"),part:u(".part > text"),edge:u(".elab text:not(.t-paper)")}:{note:u(".note text"),step:u(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:u(".block > text")};return{clash:[...new Set(f)],font:b,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((f,b)=>[f,b])),n=(f)=>{for(let b=f;b&&b!==t;b=b.parentNode){let h=getComputedStyle(b);if(h.display==="none"||h.visibility==="hidden"||Number(h.opacity)<0.35)return!1}return!0},a=(f)=>{if(!f.startsWith("rgb"))return 0;let b=f.slice(f.indexOf("(")+1,f.indexOf(")")).split(",").map(Number);return b.length===4?b[3]:1},o=(f)=>{let b=f.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height}},i=(f,b)=>Math.max(0,Math.min(f.x+f.w,b.x+b.w)-Math.max(f.x,b.x))*Math.max(0,Math.min(f.y+f.h,b.y+b.h)-Math.max(f.y,b.y)),d=o(t),r=(f)=>f.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||f.parentNode,u=e.filter((f)=>f.tagName==="text"&&f.textContent.trim()&&n(f)).map((f)=>({t:f,r:o(f),i:s.get(f),u:r(f)})).filter((f)=>f.r.w>1&&i(f.r,d)>0),c=e.filter((f)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(f.tagName)&&n(f)).map((f)=>{let b=getComputedStyle(f);return{e:f,r:o(f),i:s.get(f),fill:b.fill!=="none"&&!b.fill.startsWith("url(")&&a(b.fill)*Number(b.fillOpacity)>=0.6,stroke:b.stroke!=="none"&&a(b.stroke)*Number(b.strokeOpacity)>=0.3&&parseFloat(b.strokeWidth)>0.4}}).filter((f)=>f.fill||f.stroke),p=[];for(let f of u)for(let b of c){if(b.i<=f.i||f.u.contains(b.e))continue;let h=i(f.r,b.r);if(!h)continue;let l=f.t.textContent.slice(0,32);if(b.fill){if(h>6&&h/(f.r.w*f.r.h)>0.04)p.push(`a shape is drawn over "${l}"`);continue}let m=b.e.getScreenCTM().inverse(),w=0;for(let v=f.r.y+2;v<f.r.y+f.r.h-1;v+=2.5)for(let M=f.r.x+1;M<f.r.x+f.r.w-1;M+=2.5)if(b.e.isPointInStroke(new DOMPoint(M,v).matrixTransform(m)))w++;if(w>=3)p.push(`a line is drawn through "${l}"`)}let g=[...t.querySelectorAll(".note")].filter(n).map((f)=>[f.textContent.slice(0,32),o(f)]);for(let f of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(f)||getComputedStyle(f).fill!=="none")continue;let b=f.getTotalLength(),h=f.getScreenCTM();for(let[l,m]of g){let w=0;for(let v=0;v<=b;v+=4){let M=f.getPointAtLength(v).matrixTransform(h);if(M.x>m.x+2&&M.x<m.x+m.w-2&&M.y>m.y+2&&M.y<m.y+m.h-2)w++}if(w>=3)p.push(`an arrow runs under the sticky note "${l}"`)}}return[...new Set(p)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==$n(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),a=n.getTotalLength(),o=[];for(let i=0;i<=a;i+=3)o.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:o}}),e=[];return t.forEach((s,n)=>{for(let a of t.slice(n+1))if(s.pts.filter((i)=>a.pts.some((d)=>Math.hypot(i.x-d.x,i.y-d.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,a.n)} and ${Math.max(s.n,a.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(a)=>a.getClientRects().length&&!a.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((a)=>a.textContent.trim()&&t(a)).map((a)=>[a,ct(this.boxOf(a),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((a)=>[a,ct(this.boxOf(a.querySelector("rect.hit")),-10)]),n=[];for(let a of this.svg.querySelectorAll(".overview .lead")){if(!t(a))continue;let o=a.parentNode,i=a.querySelector("path"),d=i.getTotalLength(),r=[];for(let p=0;p<=d;p+=2)r.push(i.getPointAtLength(p));let u=o.textContent.trim().slice(0,32),c=(p)=>r.filter((g)=>g.x>p.x&&g.x<p.x+p.w&&g.y>p.y&&g.y<p.y+p.h).length>=2;for(let[p,g]of s)if(c(g))n.push(`the leader to "${u}" runs through block "${this.nameOf(p.dataset.block)}"`);for(let[p,g]of e)if(!o.contains(p)&&!p.closest(".block")&&c(g))n.push(`the leader to "${u}" runs through "${p.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(o)=>o.left<t.left-2||o.right>t.right+2||!e&&(o.top<t.top-2||o.bottom>t.bottom+2);for(let o of this.svg.querySelectorAll(".overview .block"))if(n(o.getBoundingClientRect()))s.push(`block "${this.nameOf(o.dataset.block)}" is off screen when the map opens`);for(let o of this.svg.querySelectorAll(".overview > g > .frame"))if(n(o.getBoundingClientRect()))s.push(`group "${this.F[o.dataset.frame].label}" is off screen when the map opens`);let a=this.svg.querySelector(".overview .thesis");if(a&&n(a.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,d)=>s.push({view:t,rule:i,text:d}),a=!!this.st.shape,o=this.clashes(a);for(let i of o.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,d=a?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[r,u]of Object.entries(d))if(o.font[r]<u)n("font",`${r} text renders at ${o.font[r].toFixed(1)} px, want at least ${u}`)}if(a)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!a)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,a,o)=>{a(),await le(2),e.push(...this.check(`${t}${n}`,o))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((a)=>a.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await le(2),e}destroy(){this.gone=!0,De.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function ps(t,e,s){if(Tn(t),s.font!==!1&&s.skin!=="clean")Cn();let n=null,a=null,o=null,i=null,d=null,r=[],u,c=new Promise((m)=>{u=m}),p=(m)=>{if(s.onState)s.onState(m)},g=()=>{if(o&&o.open)o.close()},f=async(m)=>{if(!o)o=document.createElement("dialog"),o.className="smap-dialog",o.addEventListener("cancel",(v)=>{if(v.preventDefault(),!a.escape())g()}),t.append(o);if(o.setAttribute("aria-label",i.thesis),!o.open)o.showModal();if(!a)a=new Ne(o,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:m,home:s.state&&s.state.story,onState:(v)=>{if(n)if(n.mode)n.want=v;else n.show(v);p(v)},onOpen:()=>{},onClose:g});else a.canvas.scrollTop=0,a.refresh(),a.show(m);let w=()=>{if(a.scrollY&&!a.st.shape)a.canvas.scrollTop=a.storyScroll()};return w(),await a.ready,w(),a},b=(m,w)=>{let v=JSON.stringify(m);if(v===d){if(w)l.show(w);return}if(d=v,r=Ie(m,{derived:s.derived}),r.length){if(n)n.destroy();if(a)a.destroy();if(o)o.remove();n=null,a=null,o=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${r.length===1?"a problem":`${r.length} problems`} to fix</b><ul>${r.map((M)=>`<li>${wt(M)}</li>`).join("")}</ul></div></div>`,u();return}if(i=An(m),!n)t.replaceChildren(),n=new Ne(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:p,onOpen:(M)=>{f(M)},onClose:g}),n.ready.then(u);else n.setModel(i,w);if(a)a.setModel(i,w)},l={get problems(){return r},ready:c,update:b,show(m){if(o&&o.open)a.show(m);if(n)n.show(m)},async reset(){if(g(),n)await n.reset()},audit:async(m={})=>{if(await c,r.length)return r.map((M)=>({view:"home",rule:"valid",text:M}));let w=n;w.root.classList.add("still"),await le(2);let v=w.check("home",{home:!0,fit:!0});if(m.all){if(!w.o.compact)v.push(...await w.walk(""));else{let M=await f({});M.root.classList.add("still"),await M.reset(),v.push(...M.check("dialog home",{home:!0,fit:M.st.layout==="tall"}),...await M.walk("dialog ")),M.root.classList.remove("still"),g()}if(await w.reset(),be=!0,w.refresh(),await le(2),w.o.compact)v.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else v.push(...w.check("print",{}));be=!1,w.refresh(),await le(2)}return w.root.classList.remove("still"),v},destroy(){if(n)n.destroy();if(a)a.destroy();if(o)o.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=l,b(e),l}var us=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),fs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),ms=new Set(["memory","disk","bucket","keys","pages"]),gs=new Set(["sync","async","copy","control"]),zn=new Set(["live","planned","retired"]),jn=new Set(["zone","machine","process"]),Ce=new Set(["store","log"]),Hn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var Vt=(t)=>t.nodes||[];function _e(t){let e={},s={},n={},a=(i,d,r)=>{for(let u of i)e[u.id]=u,s[u.id]=d,n[u.id]=r,a(Vt(u),u.id,r+1)};return a(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let d=[];for(let r=i;r!=null;r=s[r])d.unshift(r);return d}}}function Wn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let c of["name","title"])if(typeof t[c]!=="string"||!t[c].trim())e.push(`"${c}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(c,p)=>{if(typeof c!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(c))e.push(`${p}: id "${c}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[c])e.push(`id "${c}" is used by a ${s[c]} and a ${p}; ids are unique across the doc`);else s[c]=p};for(let c of t.groups||[])n(c.id,"group");let a=(c)=>{for(let p of c){n(p.id,"node");let g=`node "${p.id}"`;if(!p.name)e.push(`${g}: "name" is required`);if(!p.role)e.push(`${g}: "role" is required`);if(!us.has(p.kind))e.push(`${g}: "kind" is "${p.kind}", not one of ${[...us].join(", ")}`);if(p.shape!=null&&!fs.has(p.shape))e.push(`${g}: "shape" is "${p.shape}", not one of ${[...fs].join(", ")}`);if(p.status!=null&&!zn.has(p.status))e.push(`${g}: "status" is "${p.status}", not live, planned or retired`);if(Ce.has(p.kind)&&!ms.has(p.medium))e.push(`${g}: a ${p.kind} node needs "medium", one of ${[...ms].join(", ")}`);if(!Ce.has(p.kind)){for(let f of["medium","tag","holds"])if(p[f]!=null)e.push(`${g}: only store and log nodes take "${f}"`)}if(p.shape==="store"&&!Ce.has(p.kind))e.push(`${g}: the store shape belongs to store and log nodes`);a(Vt(p))}};a(t.nodes);for(let c of t.stories||[])n(c.id,"story");let{node:o}=_e(t),i=Object.fromEntries((t.groups||[]).map((c)=>[c.id,c]));for(let c of t.groups||[]){if(!jn.has(c.kind||"zone"))e.push(`group "${c.id}": "kind" is "${c.kind}", not zone, machine or process`);if((c.kind||"zone")==="process"&&(!i[c.in]||i[c.in].kind!=="machine"))e.push(`group "${c.id}": a process group needs "in" naming a machine group`);if((c.kind||"zone")!=="process"&&c.in!=null)e.push(`group "${c.id}": only a process group takes "in"`)}for(let c of Object.values(o))if(c.group!=null&&!i[c.group])e.push(`node "${c.id}": "group" names "${c.group}", which is not a group`);let d=(c,p)=>{if(!o[p])e.push(`${c} names "${p}", which is not a node`)};(t.edges||[]).forEach((c,p)=>{if(d(`edge ${p+1} "from"`,c.from),d(`edge ${p+1} "to"`,c.to),c.from===c.to)e.push(`edge ${p+1} joins "${c.from}" to itself`);if(c.kind!=null&&!gs.has(c.kind))e.push(`edge ${p+1}: "kind" is "${c.kind}", not one of ${[...gs].join(", ")}`)});let r=(c,p)=>p.forEach((g,f)=>{if(d(`${c} step ${f+1} "from"`,g.from),d(`${c} step ${f+1} "to"`,g.to),!g.say)e.push(`${c} step ${f+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');r("path",t.path.steps||[]),(t.path.steps||[]).forEach((c,p)=>{if(c.waitsFor!=null&&!(Number.isInteger(c.waitsFor)&&c.waitsFor>=1&&c.waitsFor<=p))e.push(`path step ${p+1}: "waitsFor" is ${c.waitsFor}, which is not an earlier step`)})}let u=new Set;for(let c of t.stories||[]){if(!c.label)e.push(`story "${c.id}": "label" is required`);else if(u.has(c.label))e.push(`story label "${c.label}" is used twice`);if(u.add(c.label),c.tone!=null&&!["ok","fail","pending"].includes(c.tone))e.push(`story "${c.id}": "tone" is "${c.tone}", not ok, fail or pending`);r(`story "${c.id}"`,c.steps||[]),(c.steps||[]).forEach((p,g)=>{if(p.mark!=null&&!["risk","stop"].includes(p.mark))e.push(`story "${c.id}" step ${g+1}: "mark" is "${p.mark}", not risk or stop`);if(p.waitsFor!=null)e.push(`story "${c.id}" step ${g+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((c,p)=>{if(c.on==null===(c.edge==null))e.push(`note ${p+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(c.on!=null)d(`note ${p+1} "on"`,c.on);if(c.edge!=null&&!(t.edges||[]).some((g)=>g.from===c.edge.from&&g.to===c.edge.to||g.from===c.edge.to&&g.to===c.edge.from))e.push(`note ${p+1}: no edge joins "${c.edge.from}" and "${c.edge.to}"`)}),t.start&&t.start.node!=null)d('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((c)=>c.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Ge(t,e){let s=_e(t),n=e==null?t.nodes:Vt(s.node[e]),a=e==null?[]:s.chain(e),o={},i={};for(let x of n){o[x.id]=x.id,i[x.id]=x.id;for(let k of Vt(x))o[k.id]=k.id,i[k.id]=x.id}let d={},r=(x)=>{if(Object.hasOwn(o,x))return[o[x],!1];let k=s.chain(x);if(a.every((R,O)=>k[O]===R))return[k.length>a.length+1?o[k[a.length+1]]:null,!1];let $=0;while($<k.length&&k[$]===a[$])$+=1;return[$===k.length?null:k[$],!0]},u=(x,k)=>{let[$,R]=r(x),[O,P]=r(k);if($==null||O==null||R&&P)return null;for(let[W,D]of[[$,R],[O,P]])if(D)d[W]=!0,i[W]=W;if(i[$]===i[O]&&$===i[$]!==(O===i[O]))$=$===i[$]?O:$,O=$;return[$,O]},c=[],p=new Set;for(let x of t.edges||[]){let k=u(x.from,x.to);if(!k||k[0]===k[1])continue;let $=x.kind||"sync",R=`${k[0]}|${k[1]}|${$}`;if(p.has(R))continue;p.add(R),c.push({from:k[0],to:k[1],...x.label?{label:x.label}:{},style:$})}let g=(x,k)=>{let $=[],R=[],O=null;return x.forEach((P)=>{let W=u(P.from,P.to);if(!W){O=null,R.push(null);return}let D=i[W[0]]===i[W[1]]?i[W[0]]:null;if(D&&O&&O.box===D){O.n+=1,Object.assign(O.step,{from:D,to:D,say:`${O.say} (and ${O.n-1} more)`}),R.push($.length);return}let N={from:W[0],to:W[1],say:P.say,...k(P)};$.push(N),R.push($.length),O=D?{box:D,step:N,say:P.say,n:1}:null}),{out:$,at:R}},f=t.path&&g(t.path.steps||[],()=>({}));if(f)f.out.forEach((x,k)=>{let $=t.path.steps.find((O,P)=>f.at[P]===k+1&&O.waitsFor!=null),R=$&&f.at[$.waitsFor-1];if(R&&R<=k&&i[x.from]!==i[x.to])x.waitsFor=R});let b=(t.stories||[]).map((x)=>({st:x,w:g(x.steps||[],(k)=>k.mark?{mark:k.mark}:{})})).filter((x)=>x.w.out.length),h=(x)=>{let k=Vt(x),$={id:x.id,kind:x.kind,name:x.name,role:x.role};if(x.group&&!d[x.id])$.group=x.group;if(Ce.has(x.kind)){if($.medium=x.medium,x.tag)$.tag=x.tag;if(x.holds)$.contents=x.holds}for(let R of["about","critical","status","badges","lane"])if(x[R]!=null)$[R]=x[R];if(k.length)$.parts=k.map(l);return $},l=(x)=>{let k=x.shape||Hn[x.kind],$={id:x.id,shape:k,name:x.name,role:x.role};if(k==="store"){if($.medium=x.medium,x.tag)$.tag=x.tag}for(let R of["about","status","badges"])if(x[R]!=null)$[R]=x[R];return $},m=(x)=>{let k=s.node[x];return{id:x,kind:"external",name:k.name,role:k.role,...k.about?{about:k.about}:{},...k.status?{status:k.status}:{}}},w=[...n.map(h),...Object.keys(d).map(m)],v=new Set(w.map((x)=>x.group).filter(Boolean));for(let x of t.groups||[])if(v.has(x.id)&&x.kind==="process")v.add(x.in);let M=(t.groups||[]).filter((x)=>v.has(x.id)).map((x)=>({id:x.id,label:x.label,kind:x.kind||"zone",...x.in?{in:x.in}:{}})),C=[];for(let x of t.notes||[]){if(x.on!=null){if(o[x.on]===x.on)C.push({on:x.on,text:x.text});continue}let k=u(x.edge.from,x.edge.to);if(k&&k[0]!==k[1]&&c.some(($)=>$.from===k[0]&&$.to===k[1]||$.from===k[1]&&$.to===k[0]))C.push({link:{from:k[0],to:k[1]},text:x.text})}let B=e==null?null:s.node[e],z={title:B?B.claim||`${B.name}: ${B.role}`:t.title,blocks:w};if(M.length)z.groups=M;if(c.length)z.links=c;if(f&&f.out.length)z.path={title:t.path.title,steps:f.out};if(b.length)z.stories=b.map(({st:x,w:k})=>({id:x.id,label:x.label,...x.title?{title:x.title}:{},...x.tone?{tone:x.tone}:{},steps:k.out}));if(C.length)z.notes=C;if(t.lanes)z.lanes=t.lanes;return z}var Pn=String.raw`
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
`,Fn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Dn=()=>`<div class="arch-key" aria-label="Key">${Fn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Nn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),In=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Pn,(s?e:document.head).append(n)};function bs(t,e,s={}){In(t);let n=e,a=null,o=[],i=null,d=s.state||{},r=d.focus??null,u=document.createElement("div");u.className="arch",t.replaceChildren(u);let c=(b)=>{if(s.onState)s.onState({...r!=null?{focus:r}:{},...b})},p=(b,h)=>{r=b,i.update(Ge(n,r),h||{}),c(h||{})},g={trail:()=>r==null?[]:[n.name,...a.chain(r).slice(0,-1).map((b)=>a.node[b].name)],here:()=>r==null?n.name:a.node[r].name,up:(b)=>{let h=a.chain(r),l=b===0?null:h[b-1];p(l,{block:h[b]})},deeper:(b)=>{let h=a.node[b];if(!h)return null;let l=r==null?a.depth[b]===1:a.parent[b]===r,m=r==null?a.depth[b]===2:a.parent[a.parent[b]]===r;if(l&&Vt(h).some((w)=>Vt(w).length))return`Zoom into ${h.name}`;if(m&&Vt(h).length)return`Zoom into ${h.name}`;if(!l&&!m)return`Go to ${h.name}`;return null},down:(b)=>{let h=r==null?a.depth[b]===1:a.parent[b]===r,l=r==null?a.depth[b]===2:a.parent[a.parent[b]]===r;if(h)p(b,{});else if(l)p(a.parent[b],{block:b});else p(a.parent[b],{block:b})}},f=()=>{if(o=Wn(n),o.length){if(i)i.destroy(),i=null;u.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${o.length===1?"a problem":`${o.length} problems`} to fix</b><ul>${o.map((m)=>`<li>${Nn(m)}</li>`).join("")}</ul></div>`;return}if(a=_e(n),r!=null&&!a.node[r])r=null;let b=Ge(n,r),h=Ie(b,{derived:!0});if(h.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${h.join("; ")}`);if(i){i.update(b);return}u.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Dn()}`;let l={story:d.story,block:d.block,part:d.part};if(!s.state&&n.start){if(n.start.story)l.story=n.start.story;if(n.start.node){let m=a.parent[n.start.node];if(r=m==null?null:a.parent[m],l.block=m==null?n.start.node:m,m!=null)l.part=n.start.node}}i=ps(u.querySelector(".arch-map"),Ge(n,r),{skin:"clean",nav:g,derived:!0,fill:s.fill,compact:s.compact,state:l,onState:c})};return f(),{get problems(){return o},get ready(){return i?i.ready:Promise.resolve()},update(b){n=b,f()},show(b){if(!i)return;let h=b.focus??null;if(h!==r)p(h,b);else i.show(b)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var Gn={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},_n=/(^|\.)slack\.com$/i,qn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,ws=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function y(t){return String(t??"").replace(/[&<>"']/g,(e)=>Gn[e])}function jt(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function we(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function Lt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function Ht(t){let e=Lt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Ut(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let a=Math.floor(s/60),o=s%60;return o?`${a}h ${o}m`:`${a}h`}function Ct(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!_n.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function de(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(qn.test(e))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function xs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),a=e%60,o=String(a).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${o}`;return`${n}:${o}`}function se(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function ot(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function qe(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ks(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let d=qe(i);if(d)n.set(d,i)}let a=new Set,o=t.firstChild;for(let i of Array.from(e.childNodes)){let d=qe(i),r=d?n.get(d)??null:o,c=r!==null&&!a.has(r)&&r.nodeType===i.nodeType&&r.nodeName===i.nodeName&&(Boolean(d)||!qe(r))?r:i.cloneNode(!0);if(c!==o)t.insertBefore(c,o);if(a.add(c),c.nodeType===3){if(c.textContent!==i.textContent)c.textContent=i.textContent}else if(c.nodeType===1){let p=c,g=i,f=p.tagName==="DETAILS",b=p.tagName==="INPUT"||p.tagName==="TEXTAREA";for(let h of Array.from(p.attributes)){if(f&&h.name==="open")continue;if(b&&(h.name==="value"||h.name==="checked"))continue;if(!g.hasAttribute(h.name))p.removeAttribute(h.name)}for(let h of Array.from(g.attributes)){if(f&&h.name==="open")continue;if(b&&(h.name==="value"||h.name==="checked"))continue;if(p.getAttribute(h.name)!==h.value)p.setAttribute(h.name,h.value)}if(!p.hasAttribute("data-preserve")&&!b)ks(p,g)}o=c.nextSibling}for(let i of s)if(!a.has(i))i.remove()}function ys(t,e){let s=document.createElement("template");s.innerHTML=e,ks(t,s.content)}var Kn=`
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
`.trim();function vs(t){return t.replace(/<\/script/gi,"<\\/script")}function Vn(t){return`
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
`.trim()}var Un="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:";function $s(t,e){let s=`${Kn}
${e.css??""}`,n=e.html??'<div id="app" data-kit-component="custom"></div>',a=e.code?`<script>${vs(e.code)}</script>`:"";return`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${Un}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${s}</style></head><body>${n}<script>${vs(Vn(t))}</script>${a}</body></html>`}var Ms=`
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
`.trim();var Yn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Be(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function yt(t,e,s=""){let n=Ct(t);if(!n)return`<span${s?` class="${y(s)}"`:""}>${y(e)}</span>`;return`<button type="button" class="cc-link${s?` ${y(s)}`:""}" data-cc-open="${y(n)}">${y(e)}</button>`}function J(t){let e=[],s=(a)=>{return e.push(a),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(a,o)=>s(`<code>${y(o)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(a,o,i)=>{let d=o.startsWith("https://")||o.startsWith("#/")?o:`#/item/${encodeURIComponent(o)}`;return s(yt(d,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(a,o,i)=>s(yt(o,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(a,o)=>s(yt(o,Be(o)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(a,o,i)=>s(yt(i,o))).replace(Yn,(a)=>s(yt(a,Be(a))));return n=y(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(a,o)=>e[Number(o)]??"")}function Ss(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function Ke(t,e){let s=t.map((a)=>`<th scope="col">${J(a)}</th>`).join(""),n=e.map((a)=>{let o=Array.isArray(a)?a:a.cells,i=!Array.isArray(a)&&a.tone?` class="cc-row-tone tone-${y(a.tone)}"`:"",d=o.map((r)=>{if(typeof r==="string")return`<td>${J(r)}</td>`;return`<td${r.tone?` class="cc-cell-tone tone-${y(r.tone)}"`:""}>${J(r.text)}</td>`}).join("");return`<tr${i}>${d}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function xt(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let a=e[n];if(!a.trim()){n++;continue}if(a.match(/^\s*```([^\s]*)/)){let r=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))r.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${y(r.join(`
`))}</code></pre>`);continue}let i=a.match(/^(#{1,4})\s+(.+)/);if(i){let r=Math.min(6,i[1].length+2);s.push(`<h${r} class="cc-md-h">${J(i[2])}</h${r}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(a)){s.push("<hr>"),n++;continue}if(a.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let r=Ss(a),u=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())u.push(Ss(e[n])),n++;s.push(Ke(r,u));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(a)){let r=/^\s*\d+\./.test(a),u=[];while(n<e.length&&(r?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let c=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(p,g)=>g.toLowerCase()==="x"?"✓ ":"○ ");u.push(`<li>${J(c)}</li>`),n++}s.push(`<${r?"ol":"ul"} class="cc-list">${u.join("")}</${r?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(a)){let r=[];while(n<e.length&&/^\s*>/.test(e[n]))r.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${J(r.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let d=[a];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))d.push(e[n]),n++;s.push(`<p>${J(d.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var he=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Ls=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Qn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function ne(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),a=n==="json"||n==="jsonc",o="",i=0;for(let r of s.matchAll(Qn)){let u=r.index??0;if(u>i)o+=y(s.slice(i,u));let c=r[0];if(c.startsWith("//")||c.startsWith("#")||c.startsWith("--"))o+=`<span class="tok-com">${y(c)}</span>`;else if(c[0]==='"'||c[0]==="'"||c[0]==="`")o+=`<span class="tok-str">${y(c)}</span>`;else if(/^\d/.test(c))o+=`<span class="tok-num">${y(c)}</span>`;else if(!a&&(Ls.has(c)||Ls.has(c.toUpperCase())&&n==="sql"))o+=`<span class="tok-kw">${y(c)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(c)&&!a)o+=`<span class="tok-type">${y(c)}</span>`;else o+=y(c);i=u+c.length}if(i<s.length)o+=y(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${y(e)}</span></div>`:""}<pre class="cc-code"><code>${o}</code></pre></div>`}function Zn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((p)=>({x:p.x,y:Number(p.y)||0,series:p.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",a=n==="area"?"area":n==="line"?"line":"bar",o=e.encoding??{},i=String(o.x?.field??"x"),d=String(o.y?.field??"y"),r=o.color?.field?String(o.color.field):void 0,c=(e.data?.values??[]).map((p)=>({x:typeof p[i]==="number"?p[i]:String(p[i]??""),y:Number(p[d])||0,series:r?String(p[r]??""):void 0}));return{chartType:a,data:c,xLabel:typeof o.x?.title==="string"?o.x.title:void 0,yLabel:typeof o.y?.title==="string"?o.y.title:void 0}}function Es(t){let{chartType:e,data:s,xLabel:n,yLabel:a}=Zn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let o=Array.from(new Set(s.map((x)=>x.series??"value"))),i=Array.from(new Set(s.map((x)=>String(x.x)))),d=Math.max(1,...s.map((x)=>x.y)),r=Math.pow(10,Math.floor(Math.log10(d)))/2,u=Math.ceil(d/r)*r,c=560,p=240,g=48,f=18,b=o.length>1?30:16,h=n?44:30,l=c-g-f,m=p-b-h,w=[];for(let x=0;x<=4;x++){let k=u*x/4,$=b+m-k/u*m;w.push(`<line x1="${g}" y1="${$}" x2="${c-f}" y2="${$}" stroke="#ecefe9"/><text x="${g-8}" y="${$+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(k)?k:k.toFixed(1)}</text>`)}let v=[],M=[],C=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let x=l/i.length,k=Math.min(x*0.72,64*o.length),$=Math.max(6,k/o.length-2);i.forEach((R,O)=>{let P=g+O*x+x/2;if(O%C===0){let W=R.length>12?`${R.slice(0,11)}…`:R;M.push(`<text x="${P}" y="${p-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(W)}</text>`)}o.forEach((W,D)=>{let N=s.find((Bt)=>String(Bt.x)===R&&(Bt.series??"value")===W);if(!N)return;let V=Math.max(0,N.y)/u*m,j=P-k/2+D*($+2),tt=b+m-V,ft=he[D%he.length];v.push(`<rect x="${j}" y="${tt}" width="${$}" height="${V}" rx="3" fill="${ft}"><title>${y(`${R}: ${N.y}`)}</title></rect>`)})})}else{let x=(k)=>i.length===1?g+l/2:g+k/(i.length-1)*l;i.forEach((k,$)=>{if($%C===0||$===i.length-1){let R=k.length>12?`${k.slice(0,11)}…`:k;M.push(`<text x="${x($)}" y="${p-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(R)}</text>`)}}),o.forEach((k,$)=>{let R=he[$%he.length],O=i.map((W,D)=>{let N=s.find((V)=>String(V.x)===W&&(V.series??"value")===k);return N?{x:x(D),y:b+m-Math.max(0,N.y)/u*m,cat:W,val:N.y}:null}).filter((W)=>W!==null);if(!O.length)return;let P=O.map((W,D)=>`${D===0?"M":"L"}${W.x},${W.y}`).join(" ");if(e==="area"){let W=b+m,D=`${P} L${O[O.length-1].x},${W} L${O[0].x},${W} Z`;v.push(`<path d="${D}" fill="${R}" fill-opacity="0.14"/>`)}v.push(`<path d="${P}" fill="none" stroke="${R}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let W of O)v.push(`<circle cx="${W.x}" cy="${W.y}" r="3.2" fill="${R}"><title>${y(`${W.cat}: ${W.val}`)}</title></circle>`)})}let B=o.length>1?o.map((x,k)=>`<rect x="${g+k*110}" y="8" width="10" height="10" rx="2" fill="${he[k%he.length]}"/><text x="${g+k*110+14}" y="17" font-size="10.5" fill="#424e46">${y(x)}</text>`).join(""):"",z=(n?`<text x="${g+l/2}" y="${p-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${y(n)}</text>`:"")+(a?`<text x="12" y="${b+m/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${b+m/2})">${y(a)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${c} ${p}" role="img" aria-label="Chart">${B}${w.join("")}<line x1="${g}" y1="${b+m}" x2="${c-f}" y2="${b+m}" stroke="#cfd8d1"/>${v.join("")}${M.join("")}${z}</svg>`}function Ve(t,e){let s=de(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?de(t.poster):null,a=n?"metadata":"auto",o=t.chapters?.length?[...t.chapters].sort((r,u)=>r.at-u.at):[],i=o.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${y(e)}">${o.map((r,u)=>`<button type="button" class="cc-chapter${u===0?" on":""}" data-cc-seek="${y(e)}" data-cc-at="${y(r.at)}" aria-pressed="${u===0?"true":"false"}"><time>${y(xs(r.at))}</time><span>${y(r.label)}</span></button>`).join("")}</nav>`:"",d=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${y(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${a}" src="${y(s)}"${n?` poster="${y(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${y(t.alt)}"`:""} data-key="vid-${y(e)}" data-cc-video="${y(e)}" data-preserve></video></div>${i}${d}</figure>`}function pe(t,e){let s=de(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${y(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${y(s)}" data-cc-zoom-alt="${y(t.alt)}"${t.caption?` data-cc-zoom-caption="${y(t.caption)}"`:""} aria-label="Inspect image: ${y(t.alt)}"><img class="cc-image" src="${y(s)}" alt="${y(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function Rs(t,e){return Ve(t,e)}function Ts(t,e){return pe(t,e)}function Bs(t){return`<div class="cc-prose">${xt(t.text)}</div>`}function As(t,e,s){if("beats"in t){if(!t.beats.length)return"";let a=Math.min(Math.max(0,s),t.beats.length-1),o=t.beats[a],i=t.beats.map((u,c)=>`<button type="button" class="cc-step-btn${c===a?" on":c<a?" seen":""}" data-cc-step="${y(e)}" data-index="${c}" aria-current="${c===a?"step":"false"}"><span class="cc-step-n">${c+1}</span><span>${y(u.label)}</span></button>`).join(""),d=a>0?`<button type="button" class="cc-btn ghost" data-cc-step="${y(e)}" data-index="${a-1}">‹ Back</button>`:"<span></span>",r=a<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${y(e)}" data-index="${a+1}">Next: ${y(t.beats[a+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${y(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${xt(o.text)}</div></div><div class="cc-step-foot">${d}${r}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${y(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((a)=>`<blockquote class="cc-quote">${J(a)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${J(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${J(t.matters)}</p></div>${n}</div>`}function Os(t){let e=y(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${y(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${xt(t.text)}</div></div>`}function zs(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${y(t.title||"Risk to weigh")}</strong><div class="cc-prose">${xt(t.text)}</div></div></div>`}function js(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?ne(s.code,s.language??""):"",a=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let d=i.match(/^([+-])\s+/);return`<li class="${d?d[1]==="+"?"plus":"minus":""}">${J(d?i.slice(d[0].length):i)}</li>`}).join("")}</ul>`:"",o=s.consequence?`<p class="cc-compare-text">${J(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${y(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${o}${n}${a}</article>`}).join("")}</div>`}function Cs(t,e,s,n){let a=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${a}"><span class="cc-eyebrow">${y(e)}</span><div class="cc-prose">${xt(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${a}"><span class="cc-eyebrow">${y(t.label??e)}</span>${pe(t,s)}</div>`}function Hs(t,e="ba"){let s=`<div class="cc-ba">${Cs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${Cs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${J(t.caption)}</figcaption></figure>`}function Ws(t){return Ke(t.columns,t.rows)}function Ps(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,a)=>{let o=n.label===t.recommended,i=o?'<span class="cc-rec">Recommended</span>':"",d=n.detail?`<span class="cc-opt-detail">${J(n.detail)}</span>`:"",r=n.cost?`<span class="cc-opt-cost">${J(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${o?" recommended":""}" data-cc-answer="${y(t.card)}" data-cc-label="${y(n.label)}" data-key-idx="${a+1}"><span class="cc-choice-top"><strong>${y(n.label)}</strong><kbd>${a+1}</kbd></span>${i}${d}${r}</button>`;return`<div class="cc-choice static${o?" recommended":""}"><span class="cc-choice-top"><strong>${y(n.label)}</strong></span>${i}${d}${r}</div>`}).join("")}</div>`}function Fs(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((o)=>{let i=ot(o.state),d=o.state==="skipped"||o.state==="stopped"?" inactive":"",r=o.label?`<strong class="cc-status-item-label">${J(o.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${d}" data-state="${y(o.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${y(o.state)}</span><div class="cc-status-item-body">${r}<span>${J(o.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=ot(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${y(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${y(e)}</strong><span>${J(t.text??"")}</span></p>`}var Xn=8,Ds=3;function xe(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Ns(t){return t.toLowerCase()==="skipped"}function Is(t){return xe(t)||Ns(t)}function Gs(t){return ot(t)==="good"||Is(t)}function Jn(t){return Lt(t.finished)??Lt(t.started)??Lt(t.queued)}function ke(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ue(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${Ht(t)}`}function _s(t,e){let n=2*Math.PI*20,a=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${y(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${a.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function ue(t,e,s,n,a,o){let i=ot(t.state),d=Lt(t.queued),r=Lt(t.started),u=Lt(t.finished),c=i==="working",p=Gs(t.state),g=r??(p?u??d??e:d??e),f=u??(c?n:r??g),b=Math.max(e,Math.min(e+s,g)),h=Math.max(b,Math.min(e+s,f)),l=(b-e)/s*100,m=Math.max(2,(h-b)/s*100),w=Math.max(0,f-g),v=p?r!=null&&u!=null?Ut(Math.max(0,u-r)):"":r!=null?Ut(w):"queued",M="";if(d!=null&&r!=null&&r>d){let j=Math.max(e,d),tt=(j-e)/s*100,ft=Math.max(1,(b-j)/s*100);M=`<span class="cc-task-qbar" style="left:${tt.toFixed(2)}%;width:${ft.toFixed(2)}%" title="Queued ${y(Ut(r-d))}"></span>`}let C=Ct(t.href),B=C?`<button type="button" class="cc-link cc-task-title" data-cc-open="${y(C)}">${y(t.title)}</button>`:`<span class="cc-task-title">${y(t.title)}</span>`,z=a?`<span class="cc-task-role">${y(t.role)}</span>`:"",x=t.dollars!=null&&t.dollars>0?we(t.dollars):"",k=[v,x].filter(Boolean).join(" · "),$=k?`<span class="cc-task-mobile-meta">${y(k)}</span>`:"",R='<span class="cc-muted">—</span>';if(t.record){let j=Ct(t.record.url??t.record.href),tt=t.record.kind?`<em class="cc-rec-kind">${y(t.record.kind)}</em>`:"";R=j?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${y(j)}">${tt}<span>${y(t.record.title)}</span></button>`:`<span class="cc-task-rec">${tt}<span>${y(t.record.title)}</span></span>`}let O=t.reason||t.progress,P=O?`<div class="cc-task-note tone-${i}">${y(O)}</div>`:"",W=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${y(t.id)}"><summary>${jt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((j)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${y(j.role)}</strong><span>${y(j.reason??j.status)}</span></li>`).join("")}</ul></details>`:"",D=(j)=>o?Ue(j):Ht(j),N=r!=null?u!=null?o&&ke(r)===ke(u)?`${Ue(r)}–${Ht(u)}`:`${D(r)}–${D(u)}`:p?D(r):`${D(r)}–now`:!p&&d!=null?`queued ${D(d)}`:"",V=N&&v?`${N} (${v})`:N||v;return`<div class="cc-task-row" data-key="task-${y(t.id)}" data-state="${y(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${B}
      </div>
      <div class="cc-task-sub">
        ${z}
        <span class="cc-state-pill tone-${i}">${y(t.state)}</span>
        ${$}
      </div>
      ${P}
      ${W}
    </div>
    <div class="cc-task-bar-col"${V?` title="${y(V)}"`:""}>
      <div class="cc-task-track">
        ${M}
        <span class="cc-task-bar tone-${i}${c?" live":""}" style="left:${l.toFixed(2)}%;width:${m.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${y(v)}</span>
    </div>
    <div class="cc-task-cost">${y(x)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${R}</div>
  </div>`}function to(t){let e=t.filter((g)=>ot(g.state)==="good").length,s=t.filter((g)=>ot(g.state)==="working").length,n=t.filter((g)=>ot(g.state)==="todo").length,a=t.filter((g)=>ot(g.state)==="warn").length,o=t.filter((g)=>g.state==="blocked").length,i=t.filter((g)=>g.state==="failed").length,d=t.filter((g)=>Ns(g.state)).length,r=t.filter((g)=>xe(g.state)).length,u=t.length-r-d,c=[];if(s)c.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)c.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(a)c.push(`<span class="cc-stat tone-warn"><strong>${a}</strong><small>waiting</small></span>`);if(o)c.push(`<span class="cc-stat tone-bad"><strong>${o}</strong><small>blocked</small></span>`);if(i)c.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(d)c.push(`<span class="cc-stat tone-plain"><strong>${d}</strong><small>skipped</small></span>`);if(r)c.push(`<span class="cc-stat tone-plain"><strong>${r}</strong><small>stopped</small></span>`);let p=t.map((g)=>{let f=ot(g.state),b=Is(g.state)?" inactive":"",h=Ct(g.href),l=h?yt(h,g.title,"cc-link"):`<span class="cc-checklist-title">${J(g.title)}</span>`,m=g.role?`<span class="cc-role">${y(g.role)}</span>`:"",w=g.detail?`<p class="cc-checklist-detail">${J(g.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${f}${b}" data-state="${y(g.state)}"><span class="cc-dot tone-${f}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${l}${m}</div>${w}</div><span class="cc-state-pill tone-${f}">${y(g.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${_s(e,u)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${u}</strong><small>tasks done</small></span>
        ${c.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${p}</ul>
  </div>`}function qs(t,e,s){if(!e.length&&t.tasks?.length)return to(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((k)=>ot(k.state)==="good").length,a=e.filter((k)=>ot(k.state)==="working").length,o=e.filter((k)=>ot(k.state)==="warn").length,i=e.filter((k)=>ot(k.state)==="bad").length,d=e.filter((k)=>xe(k.state)).length,r=e.length-d,u=e.reduce((k,$)=>k+($.dollars??0),0),c=[],p=[];for(let k of e){let $=Lt(k.queued),R=Lt(k.started),O=Lt(k.finished);if($!=null)c.push($);if(R!=null)c.push(R);if(O!=null)p.push(O);else if(ot(k.state)==="working")p.push(s);else if(R!=null)p.push(R)}let g=c.length?Math.min(...c):s-60000,f=p.length?Math.max(...p):s,b=Math.max(60000,f-g),h=g+b,l=ke(g)!==ke(h),m=null,w=null,v=[0,0.333,0.666,1].map((k,$)=>{let R=g+b*k,O;if($===3&&a>0&&Math.abs(h-s)<5000)O="now";else if(l){let W=ke(R);if(W!==m)m=W,O=Ue(R);else O=Ht(R)}else O=Ht(R);let P=O===w?"":O;return w=O,`<span>${y(P)}</span>`}),M=[`<span class="cc-stat"><strong>${y(we(u))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${y(Ut(h-g))}</strong><small>elapsed</small></span>`,a?`<span class="cc-stat tone-working"><strong>${a}</strong><small>working</small></span>`:"",o?`<span class="cc-stat tone-warn"><strong>${o}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",d?`<span class="cc-stat tone-plain"><strong>${d}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),C=Array.from(new Set(e.map((k)=>k.role))),B=(t.groupByRole??!0)&&C.length>1,z=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${v.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,x;if(e.length<=Xn)if(B)x=C.map((k)=>{let $=e.filter((W)=>W.role===k),R=$.filter((W)=>ot(W.state)==="good").length,O=$.filter((W)=>!xe(W.state)).length,P=$.map((W)=>ue(W,g,b,s,!1,l)).join("");return`<div class="cc-swimlane" data-key="lane-${y(k)}"><div class="cc-swimlane-head"><strong>${y(k)}</strong><span>${R}/${O} done</span></div>${P}</div>`}).join("");else x=e.map((k)=>ue(k,g,b,s,!0,l)).join("");else{let k=[],$=[];for(let P of e)if(Gs(P.state))$.push(P);else k.push(P);let R="";if(k.length)if(B)R=C.filter((P)=>k.some((W)=>W.role===P)).map((P)=>{let W=e.filter((j)=>j.role===P),D=W.filter((j)=>ot(j.state)==="good").length,N=W.filter((j)=>!xe(j.state)).length,V=k.filter((j)=>j.role===P).map((j)=>ue(j,g,b,s,!1,l)).join("");return`<div class="cc-swimlane" data-key="lane-${y(P)}"><div class="cc-swimlane-head"><strong>${y(P)}</strong><span>${D}/${N} done</span></div>${V}</div>`}).join("");else R=k.map((P)=>ue(P,g,b,s,!0,l)).join("");let O="";if($.length){let P=$.map((j,tt)=>({task:j,idx:tt,at:Jn(j)})).sort((j,tt)=>{if(j.at!=null&&tt.at!=null){if(j.at!==tt.at)return tt.at-j.at}else if(j.at!=null)return-1;else if(tt.at!=null)return 1;return j.idx-tt.idx}).map((j)=>j.task),W=P.slice(0,Ds).map((j)=>ue(j,g,b,s,!0,l)).join(""),D=P.slice(Ds),N=D.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${D.length} more finished</summary><div class="cc-tasks-more-rows">${D.map((j)=>ue(j,g,b,s,!0,l)).join("")}</div></details>`:"";O=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${k.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",d?`${d} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${W}${N}</div>`}x=`${R}${O}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${_s(n,r)}<div class="cc-tasks-stats">${M}</div></div>
    ${z}
    <div class="cc-tasks-body">${x}</div>
  </div>`}function ye(t,e,s){let n=`cc-card-${se(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function eo(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function so(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function Yt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Ks(t){let e=Yt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function no(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function oo(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Vs(t,e){if(!e.length)return"";let s=[...e].sort((o,i)=>Ks(o.state)-Ks(i.state)),n=s.map((o)=>{let i=Yt(o.state),d=o.url?yt(o.url,o.name):`<span>${y(o.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${d}</span><span class="cc-state-pill tone-${i}">${y(o.state)}</span></li>`}).join(""),a=s.some((o)=>Yt(o.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${y(t)}"${a?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function ao(t,e,s){if(!e)return"";if(typeof e==="string"){let r={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[u,c]=r[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${c}">${y(u)}</span>`),""}if(oo(e)){let r=e.items??[],u=e.total??r.length,c=e.passed??r.filter((h)=>Yt(h.state)==="good"||["skipped","neutral"].includes(h.state.toLowerCase())).length,p=e.failed??r.filter((h)=>Yt(h.state)==="bad").length,g=e.pending??r.filter((h)=>Yt(h.state)==="warn").length,f=p>0||e.state==="fail"?"bad":g>0||e.state==="pending"?"warn":u>0||e.state==="pass"?"good":"plain",b;if(u>0){let h=p>0?` · ${p} failed`:g>0?` · ${g} running`:"";b=`${c}/${u} checks${h}`}else{let h={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};b=e.state&&h[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${f}">${y(b)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${y(e.failing.join(", "))}</span>`);return Vs(t,r)}let n=Object.entries(e);if(!n.length)return"";let a=n.map(([r,u])=>({name:r,state:String(u)})),o=a.filter((r)=>Yt(r.state)==="good"||["skipped","neutral"].includes(r.state.toLowerCase())).length,d=a.some((r)=>Yt(r.state)==="bad")?"bad":o===a.length?"good":"warn";return s.push(`<span class="cc-fact tone-${d}">${o}/${a.length} checks</span>`),Vs(t,a)}function io(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,a]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${a}">${y(n)}</span>`);return}if(t.decision){let[n,a]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${a}">${y(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${J(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let a=no(n.state),o=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${a}">${y(n.author)} · ${y(o)}</span>`)}}function Ae(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Us(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Ys(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function ro(t,e){if(!t.media?.length)return"";let s=t.media.filter((o)=>o.kind==="video"),n=t.media.filter((o)=>o.kind==="image"),a=[];if(s.length){let o=s.map((i,d)=>Ve(i,`${e}-vid-${d}`)).join("");a.push(`<div class="cc-pr-videos">${o}</div>`)}if(n.length){let o=n.map((i,d)=>pe(i,`${e}-img-${d}`)).join("");a.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${o}</div>`)}if(!a.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${a.join("")}</section>`}function co(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((a,o)=>{let i=`${s}-diag-${o}`,d=a.title?`<span class="cc-eyebrow">${y(a.title)}</span>`:"",r=a.caption?`<figcaption>${J(a.caption)}</figcaption>`:"";if(a.arch)return e?.archMounts.push({key:i,doc:a.arch}),`<div class="cc-pr-diagram">${d}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${y(i)}" data-preserve data-cc-arch-key="${y(i)}"></div>${r}</figure></div>`;let u=a.format??"mermaid";return e?.visualMounts?.push({key:i,format:u,source:a.source??""}),`<div class="cc-pr-diagram">${d}<figure class="cc-visual" data-cc-visual="${y(u)}" data-cc-visual-key="${y(i)}">${ne(a.source??"",u)}${r}</figure></div>`}).join("")}</section>`}var lo=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function ho(t){let e=t.sections;if(!e)return"";let s=[];for(let[a,o]of lo){let i=e[a];if(!i||!i.trim())continue;let d=a==="stored_data"?" highlight-warn":a==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${d}" data-pr-body="${y(a)}"><span class="cc-eyebrow">${y(o)}</span><div class="cc-prose">${xt(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${y(t.id)}"><summary>Full description</summary><div class="cc-prose">${xt(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${xt(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function po(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Ys(e),n=e.items??[],a=n.length?`<ol class="cc-stack-list">${n.map((d,r)=>{let u=d.key??(d.number!=null?`#${d.number}`:""),c=d.url??d.href,p=u?c?yt(c,u):`<strong>${y(u)}</strong>`:"",g=d.title?`<span class="cc-stack-title">${y(d.title)}</span>`:"",f=d.head?`<code class="cc-head">${y(d.head.slice(0,7))}</code>`:"",b=d.status?`<span class="cc-state-pill tone-${ot(d.status)}">${y(d.status)}</span>`:"";return`<li class="cc-stack-item${d.current?" current":""}"${d.current?' aria-current="step"':""}><span class="cc-stack-idx">${r+1}</span><span class="cc-stack-main">${p}${g}</span><span class="cc-stack-meta">${f}${b}</span></li>`}).join("")}</ol>`:"",o="";if(e.decides&&n.length){let d=n.filter((r)=>!r.current);if(d.length){let r=d.map((u)=>{let c=u.key??(u.number!=null?`#${u.number}`:u.title??"");return u.head?`${c} at ${u.head.slice(0,7)}`:c}).join(", ");o=`<p class="cc-stack-decides">One tap also decides ${y(r)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${y(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${y(s||"Stack")}</span></div>${i}${a}${o}</section>`}function Qs(t){return`<details class="cc-fold-inline" data-key="ask-${y(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${y(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function uo(t){let e=t.card??t.id,s=t.options.map(eo),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${J(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${J(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${xt(t.body)}</div>`:"",a=t.facts?.length?`<div class="cc-facts">${t.facts.map((u)=>`<span class="cc-fact">${y(u.label)}: ${J(u.value)}</span>`).join("")}</div>`:"",o=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${y(t.answered.label)}</strong>${t.answered.at?` · ${y(Ht(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),d=`<div class="cc-choices">${s.map((u,c)=>{let p=u.label===t.recommended;return`<button type="button" class="cc-choice${p?" recommended":""}" data-cc-answer="${y(e)}" data-cc-label="${y(u.label)}" data-key-idx="${c+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${y(u.label)}</strong><kbd>${c+1}</kbd></span>${p?'<span class="cc-rec">Recommended</span>':""}${u.detail?`<span class="cc-opt-detail">${J(u.detail)}</span>`:""}${u.cost?`<span class="cc-opt-cost">${J(u.cost)}</span>`:""}</button>`}).join("")}</div>`,r=t.href?yt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${y(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${r}</div>
    <h3 class="cc-card-title">${y(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${J(t.why)}</p>`:""}
    ${n}
    ${a}
    ${d}
    ${o}
    ${Qs(e)}
  </article>`}function fo(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((a)=>Boolean(a&&a.trim().toLowerCase()===s))}function Zs(t,e,s="pr"){let n=t.card??t.id,a=t.options??[],o=t.key??Ae(t.repo,t.number)??t.id,i=t.url??Us(t.repo,t.number)??t.href,d=t.status?`<span class="cc-state-pill tone-${so(t.tone,ot(t.status))}">${y(t.status)}</span>`:"",r=Ys(t.stack),u=r?`<span class="cc-pill">${y(r)}</span>`:"",c=[];if(t.branch&&t.base)c.push(`<code class="cc-pr-ref">${y(t.branch)} → ${y(t.base)}</code>`);else if(t.base)c.push(`<code class="cc-pr-ref">→ ${y(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)c.push(`<span class="cc-df-count"><b class="add">+${y(t.additions??0)}</b> <b class="del">−${y(t.deletions??0)}</b></span>`);if(t.head)c.push(`<code class="cc-head">${y(t.head.slice(0,7))}</code>`);let p=[];if(t.author)p.push(`<span class="cc-muted">by ${y(t.author)}</span>`);if(t.labels?.length)for(let tt of t.labels)p.push(`<span class="cc-pill">${y(tt)}</span>`);let g=p.length?`<div class="cc-pr-meta">${p.join("")}</div>`:"",f=t.headline??t.title,b=t.headline&&t.title&&t.headline!==t.title&&!fo(t,o)?`<p class="cc-card-why">${y(t.title)}</p>`:"",h=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${J(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${J(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${J(t.lead.downstream)}</p></div>`:""}</div>`:"",l=[];if(t.risk)l.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${xt(t.risk)}</div></div>`);if(t.blocker)l.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${xt(t.blocker)}</div></div>`);let m=l.length?`<div class="cc-pr-alerts">${l.join("")}</div>`:"",w=[],v=ao(t.id,t.checks,w);io(t.review,w);let M=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(M!=null)w.push(`<span class="cc-fact">${y(jt(M,"file"))}</span>`);let C=w.length?`<div class="cc-facts">${w.join("")}</div>`:"",B=ro(t,`${s}-${t.id}`),z=co(t,e,`${s}-${t.id}`),x=ho(t),k=po(t),$=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${y(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((tt)=>`<li><code>${y(tt)}</code></li>`).join("")}</ul></details>`:"",R=new Set(t.carried??[]),O=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!R.has(t.askedHead)),P=t.answered?.head,W=Boolean(t.answered&&!t.answered.error&&P&&t.head&&P!==t.head&&!R.has(P)),D=O?`<p class="cc-pr-stale">Asked at <code>${y(t.askedHead.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:W?`<p class="cc-pr-stale">Decided at <code>${y(P.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:"",N=Boolean(t.answered&&!t.answered.error&&!W),V=a.length?`<div class="cc-pr-picks">${a.map((tt)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(tt)?" primary":""}" data-cc-answer="${y(n)}" data-cc-label="${y(tt)}"${t.head?` data-cc-head="${y(t.head)}"`:""}${N?" disabled":""}><span>${y(tt)}</span></button>`}).join("")}</div>`:"",j=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${y(t.answered.label)}</strong>${P?` · <code>${y(P.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${y(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?yt(i,o):y(o)}</span>${d}${u}</div>
      ${c.length?`<div class="cc-pr-top-right">${c.join("")}</div>`:""}
    </div>
    ${g}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${y(f)}</h3>${b}</div>
    ${h}
    ${m}
    ${C}
    ${v}
    ${B}
    ${z}
    ${x}
    ${k}
    ${$}
    ${D}
    ${t.refused?`<p class="cc-error">${y(t.refused)}</p>`:""}
    ${V}
    ${j}
    ${t.card||a.length?Qs(n):""}
  </article>`}function Ye(t){let e=ot(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=Ct(t.href??`#/item/${encodeURIComponent(t.id)}`),a=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${y(n)}"><span class="cc-dot tone-${e}"></span><span>${J(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${J(t.title)}</span></span>`,o=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${y(t.id)}"><summary>${jt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((d)=>`<li><span class="cc-dot tone-bad"></span><strong>${y(d.role)}</strong><span>${y(d.reason??d.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${y(t.id)}"><summary>Full brief</summary><div class="cc-prose">${xt(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${y(t.id)}">
    <div class="cc-work-row-head">${a}<span class="cc-state-pill tone-${e}">${y(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${y(s)}</p>`:""}
    ${o}
    ${i}
  </div>`}function Xs(t,e,s,n,a,o=null,i){let d=t.items?.length?new Set(t.items):null,r=s.filter((h)=>!d||d.has(h.id)||Boolean(o&&h.card&&d.has(h.card))),u=n.filter((h)=>!d||d.has(h.id)||d.has(h.key??"")||Boolean(o&&h.card&&d.has(h.card))),c=o?r.map((h,l)=>ye(o,`${e}:cards:decision:${h.id}:${l}`,{...h,kind:"decision",card:h.card??h.id,blockKind:"cards"})):r.map(uo),p=o?u.map((h,l)=>ye(o,`${e}:cards:pr:${h.id}:${l}`,{...h,kind:"pr",card:h.card??h.id,blockKind:"cards"})):u.map((h,l)=>Zs(h,i,`${e}:pr:${l}`)),g=new Set([...s.map((h)=>h.id),...n.map((h)=>h.id)]),f=a.filter((h)=>!g.has(h.id)&&(!d||d.has(h.id))).map(Ye),b=[...c,...p,...f];if(!b.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${b.join("")}</div>`}function Qe(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function mo(t,e){let s=t.change??t.key??Ae(t.repo,t.number),n=e.find((c)=>s!=null&&(c.id===s||c.key===s)||t.repo!=null&&t.number!=null&&c.repo===t.repo&&c.number===t.number);if(!n&&!Qe(t))return null;let a=n?.repo??t.repo,o=n?.number??t.number,i=n?.key??t.key??Ae(a,o)??t.change,d=n?.id??t.id??i??"pr",r=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,u=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:d,key:i,repo:a,number:o,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??d,headline:n?.headline??t.headline,url:n?.url??t.url??Us(a,o),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:r,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:u,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Js(t,e,s,n=null,a){let o=mo(t,s),i=t.change??t.key??Ae(t.repo,t.number)??"change";if(n){let d=o?{...o,kind:"pr",card:o.card??o.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return ye(n,`${e}:change:${d.id}`,d)}if(!o)return`<p class="cc-empty">Change ${y(i)} is not in the live rows.</p>`;return Zs(o,a,e)}function tn(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ye).join("")}</div>`}function en(t,e){if(t.steps?.length){let o=new Map(e.map((r)=>[r.id,r])),i=t.steps.map((r)=>{let u=r.items??r.orders??[];if(u.length){let b=u.map((w)=>o.get(w)).filter((w)=>Boolean(w)),h=b.filter((w)=>ot(w.status)==="good").length,l=b.length||u.length,m=b.some((w)=>ot(w.status)==="bad");return{label:r.label,total:l,done:h,bad:m,pct:l?Math.round(h/l*100):0,sub:`${h} of ${l}`,state:void 0}}if(r.total!=null&&r.total>0){let b=r.done!=null?Math.min(r.done,r.total):r.state&&ot(r.state)==="good"?r.total:0,h=r.state?ot(r.state)==="bad":!1;return{label:r.label,total:r.total,done:b,bad:h,pct:Math.round(b/r.total*100),sub:r.text??`${b} of ${r.total}`,state:r.state}}let c=r.state??"todo",p=ot(c),g=p==="good"?1:0,f=p==="good"||p==="bad"?100:p==="working"?50:0;return{label:r.label,total:1,done:g,bad:p==="bad",pct:f,sub:r.text??c,state:c}}),d=i.findIndex((r)=>r.done<r.total);return`<ol class="cc-progress-steps">${i.map((r,u)=>{let c=r.state?ot(r.state):null,p=c==="good"||r.done===r.total&&r.total>0&&!r.bad?"done":r.bad?"bad":c==="working"?"now":c==="warn"?"warn":c==="todo"?"todo":c==="plain"?"muted":!r.state&&u===d?"now":"",g=r.state?` data-state="${y(r.state)}"`:"";return`<li class="${p}"${g}><i style="--done:${r.pct}%"></i><strong>${J(r.label)}</strong><small>${J(r.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((o)=>t.items.includes(o.id)):e,n=s.filter((o)=>ot(o.status)==="good").length,a=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${a.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ye).join("")}</div>
  </div>`}function sn(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((d,r)=>{let u=d.state?ot(d.state):"plain",c=d.state==="skipped"||d.state==="stopped"?" inactive":"",p=d.state?` data-state="${y(d.state)}"`:"",g=d.state?`<span class="cc-state-pill tone-${u}">${y(d.state)}</span>`:"",f=d.text?`<div class="cc-prose">${xt(d.text)}</div>`:"",b=d.image?`<div class="cc-howto-media">${pe(d.image,`${s}-step-${r}`)}</div>`:"";return`<li class="cc-howto-step tone-${u}${c}"${p}><span class="cc-howto-num tone-${u}" aria-hidden="true">${r+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${J(d.label)}</strong>${g}</div>${f}${b}</div></li>`}).join("")}</ol>`;let a=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let r=(i.items??i.orders??[]).map((f)=>a.get(f)??{id:f,title:f,status:"working"}),u=r.filter((f)=>ot(f.status)==="good").length,c=r.length?Math.round(u/r.length*100):0,p=u===r.length&&r.length>0?"good":r.some((f)=>ot(f.status)==="bad")?"bad":u>0?"warn":"plain",g=r.map((f)=>{let b=ot(f.status),h=f.href??`#/item/${encodeURIComponent(f.id)}`;return`<li>${yt(h,f.title)}<span class="cc-state-pill tone-${b}">${y(f.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${p}"><div class="cc-path-head"><strong>${y(i.label)}</strong><span>${u} of ${r.length} done</span><i style="--done:${c}%"></i></div><ul>${g}</ul></li>`}).join("")}</ol>`}var go={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},bo={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},wo=/^(\d{4})-(\d{2})-(\d{2})$/;function on(t){if(typeof t!=="string")return null;let e=t.trim().match(wo);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function xo(t,e,s){let n=on(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let a=Lt(t);if(a==null)return String(t);if(e)return`${new Date(a).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${Ht(a)}`;return Ht(a)}function an(t,e){let n=(!e.length&&t.events?.length?t.events.map((u,c)=>({id:`ev-${c}`,at:u.at,kind:u.kind??"",text:u.text,detail:u.detail,tone:u.tone,url:u.url,href:u.href})):e.map((u)=>({id:u.id,at:u.at,kind:u.kind,text:u.text,detail:u.detail,tone:void 0,url:u.url,href:u.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let a=new Set,o=new Set;for(let u of n){let c=on(u.at);if(c!=null){let g=new Date(c);a.add(`${g.getUTCFullYear()}-${g.getUTCMonth()}-${g.getUTCDate()}`),o.add(g.getUTCFullYear());continue}let p=Lt(u.at);if(p!=null){let g=new Date(p);a.add(`${g.getFullYear()}-${g.getMonth()}-${g.getDate()}`),o.add(g.getFullYear())}}let i=a.size>1,d=o.size>1;return`<ol class="cc-timeline">${n.map((u,c)=>{let p=u.id??`${u.at}:${u.kind}:${c}`,g=u.kind?go[u.kind]??u.kind:"",f=Ct(u.href??u.url),b=f?yt(f,u.text):J(u.text),h=u.tone?` class="tone-${y(u.tone)}"`:"",l=g?`<strong>${y(g)}</strong> `:"",m=u.detail?`<span class="cc-muted">${J(u.detail)}</span> `:"";return`<li data-key="mom-${y(p)}"${h}><time>${y(xo(u.at,i,d))}</time><p>${l}${m}${b}</p></li>`}).join("")}</ol>`}function Xe(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,a=s.mine?" mine":s.bot?" bot":"",o=s.url?` ${yt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Xe(e.get(s.id)??[],e);return`<div class="cc-df-note${a}"><strong>${y(n)}</strong>${o}<div class="cc-prose">${xt(s.body)}</div>${i}</div>`}).join("")}function ko(t,e,s,n){let a=e.filter((c)=>c.path===t.path&&!c.reply_to),o=new Map;for(let c of a)if(c.line!=null){let p=`${c.side??"RIGHT"}:${c.line}`,g=o.get(p)??[];g.push(c),o.set(p,g)}let i=a.filter((c)=>c.line==null),d=a.some((c)=>c.bot||c.mine),r=bo[t.status??"modified"]??t.status??"",u=(t.hunks??[]).map((c)=>{let p=c.lines.map((g)=>{let f=[...g.new!=null?o.get(`RIGHT:${g.new}`)??[]:[],...g.old!=null?o.get(`LEFT:${g.old}`)??[]:[]],b=g.kind==="add"?"+":g.kind==="del"?"−":" ",h=f.length?`<tr class="cc-df-notes"><td colspan="3">${Xe(f,s)}</td></tr>`:"";return`<tr class="cc-df-${y(g.kind)}"><td class="cc-df-n">${y(g.old??"")}</td><td class="cc-df-n">${y(g.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${b}</span>${y(g.text)}</td></tr>${h}`}).join("");return`<div class="cc-df-hunk">${c.why?`<p class="cc-df-why"><strong>Why:</strong> ${J(c.why)}</p>`:""}<div class="cc-df-sec">Line ${y(c.new)}${c.section?` · ${y(c.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${p}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${y(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${r?`<em>${y(r)}</em> `:""}${y(t.path)}${t.was?` <small>from ${y(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${y(t.added)}</b> <b class="del">−${y(t.removed)}</b>${a.length?` <span class="cc-pill${d?" warn":""}">${jt(a.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Xe(i,s)}</div>`:""}
    ${u||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function rn(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let a=n.comments??[],o=new Map;for(let f of a){if(!f.reply_to)continue;let b=o.get(f.reply_to)??[];b.push(f),o.set(f.reply_to,b)}let i=n.files.reduce((f,b)=>f+(Number(b.added)||0),0),d=n.files.reduce((f,b)=>f+(Number(b.removed)||0),0),r=Number(n.more)||0,u=n.files.findIndex((f)=>a.some((b)=>b.path===f.path)),c=u>=0?u:0,p=`<div class="cc-df-head">${n.title?`<strong>${y(n.title)}</strong>`:""}<span>${jt(n.files.length+r,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${d}</b></span></div>`,g=n.files.map((f,b)=>ko(f,a,o,b===c)).join("");return`<div class="cc-df" data-key="diff-${y(n.id)}">${p}${g}${r?`<p class="cc-muted">${jt(r,"more file")} not shown.</p>`:""}</div>`}).join("")}var nn=96,Ze=1200,yo={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},vo=["path","file_path","command","pattern","query","url","prompt","title"];function ve(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=nn)return e;return`${e.slice(0,nn-1)}…`}function $o(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function Mo(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function So(t){if(t.description?.trim())return ve(t.description);let e=$o(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return ve(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let r of vo){let u=e[r];if(typeof u==="string"&&u.trim()){n=u.trim();break}}let a=Mo(t.tool),o=yo[a],i=n?ve(n):"";if(o)return i?`${o[0]} ${i}`:o[1];let d=a?`${a[0].toUpperCase()}${a.slice(1)}`:t.tool;return i?`${d}: ${i}`:d}function Lo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return ve(s);return t.reason?ve(t.reason):""}function Eo(t){if(t.length<=Ze)return t;return`${t.slice(0,Ze)}
… (${t.length-Ze} more chars truncated)`}function Ro(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Ut(t)}function To(t){let e=t.at!=null?Ht(t.at):"",s=t.duration_ms!=null?Ro(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Co(t,e){let s=t.run?e.find((a)=>a.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function cn(t,e,s,n,a){let o=Co(t,e);if(!o)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=ot(o.status),d=Lt(o.started),r=Lt(o.finished),u=i==="working",c=d!=null&&(r!=null||u)?Ut((r??s)-d):null,p=o.role.toLowerCase()==="job",g;if(o.result&&p){let x=Lo(o),k=o.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,$=x&&x.toLowerCase()!==o.status.toLowerCase()?`<span>${y(x)}</span>`:"";g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(o.status)}</strong>${$}</p><details class="cc-fold-inline cc-run-output" data-key="output-${y(o.id)}"><summary>Output <span class="cc-pill">${jt(k,"line")}</span></summary><pre class="cc-pre"><code>${y(o.result)}</code></pre></details></section>`}else if(o.result)g=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${y(o.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${xt(o.result)}</div></details></section>`;else g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(o.status)}</strong>${o.progress||o.reason?`<span>${y(o.progress??o.reason)}</span>`:""}</p></section>`;let f=o.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${o.produced.map((x,k)=>{let $=Ct(x.href),R=Ct(x.url),O=$??R,P=O?yt(O,x.title):`<strong>${y(x.title)}</strong>`,W=R?Be(R):"",D=R&&($||W&&W!==x.title)?yt(R,W,"cc-subtle-link"):"",N=x.body?`<details class="cc-fold-inline" data-key="prod-${y(o.id)}-${k}"><summary>Read record</summary><div class="cc-prose">${xt(x.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${y(o.id)}-${k}"><div class="cc-produced-head">${x.kind?`<span class="cc-pill">${y(x.kind)}</span>`:""}${P}${D}${x.path?`<code class="cc-path-code">${y(x.path)}</code>`:""}</div>${N}</div>`}).join("")}</div></section>`:"",b=n.get(o.id),h=b&&(b.status==="loaded"||b.steps.length>0)?b.steps:o.steps,l=Boolean(h?.length||b||o.has_steps===!0||o.step_count!=null&&o.step_count>0||a&&o.has_steps!==!1),m="";if(l){let x=b?.status==="loaded"||Boolean(o.steps?.length)?"1":b?.status==="loading"?"loading":"0",k=h?.length??(o.step_count!=null?Number(o.step_count)||0:void 0),$;if(b?.status==="error"&&!b.steps.length)$=`<p class="cc-error">${y(b.error??"Failed to load tool calls.")}</p>`;else if(b?.status==="loading"&&!b.steps.length)$='<p class="cc-muted">Loading tool calls…</p>';else if(h!=null)if(!h.length)$=u?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let O=h.map((D,N)=>{let V=D.ok!==!1,j=So(D),tt=To(D),ft=V?"":'<span class="cc-step-status tone-bad">failed</span>',Bt=`<span class="cc-dot tone-${V?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${y(j)}</span>${ft}${tt?`<span class="cc-step-meta">${y(tt)}</span>`:""}`,Et=`rstep-${y(o.id)}-${y(D.id??String(N))}`;if(D.input||D.output){let lt=D.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${y(D.input)}</code></pre></div>`:"",at=D.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${y(Eo(D.output))}</code></pre></div>`:"";return`<li data-key="${Et}"><details><summary>${Bt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${y(D.tool)}</code></div>${lt}${at}</div></details></li>`}return`<li class="cc-step-plain" data-key="${Et}">${Bt}</li>`}).join(""),P=b?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':b?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${y(o.id)}" data-after="${y(b.next)}">Load more calls</button></div>`:"",W=b?.status==="error"?`<p class="cc-error">${y(b.error??"Failed to load more tool calls.")}</p>`:"";$=`<ol class="cc-run-steps">${O}</ol>${P}${W}`}else $='<p class="cc-muted">Open to load tool calls.</p>';let R=k!=null&&(h!=null||k>0)?` <span class="cc-pill">${b?.next!=null?`First ${jt(k,"call")}`:jt(k,"call")}</span>`:"";m=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${y(o.id)}" data-cc-steps-run="${y(o.id)}" data-cc-steps-loaded="${x}"${u?' data-cc-steps-live="1"':""}><summary>What it did${R}</summary>${$}</details></section>`}let w=[];if(o.dollars!=null)w.push(["Spend",we(o.dollars)]);if(o.model)w.push(["Model",o.model]);if(c)w.push(["Duration",c]);if(o.host)w.push(["Host",o.host]);if(o.about)w.push(["For",o.about]);let v=o.tokens?Object.entries(o.tokens):[],M=[];if(o.attach)M.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${y(o.attach)}</code></pre></div>`);if(v.length)M.push(`<dl class="cc-facts-grid">${v.map(([x,k])=>`<div class="cc-fact-box"><dt>${y(`${x} tokens`)}</dt><dd>${y(Number(k).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let C=M.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${y(o.id)}"><summary>Details</summary><div class="cc-run-details-body">${M.join("")}</div></details>`:"",B=w.length||C?`<section class="cc-run-section" data-run-section="facts">${w.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${w.map(([x,k])=>`<div class="cc-fact-box"><dt>${y(x)}</dt><dd>${y(k)}</dd></div>`).join("")}</dl>`:""}${C}</section>`:"",z=o.title&&o.title!==t.title?o.title:"";return`<div class="cc-run" data-key="run-${y(o.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${y(o.status)}</span><strong>${y(o.role)}</strong>${z?`<span class="cc-muted">${y(z)}</span>`:""}</div>
    ${g}
    ${f}
    ${m}
    ${B}
  </div>`}function Oe(t,e){return t.id??`${t.kind}-${e}-${se(t.title??t.kind)}`}function ts(t,e,s){let n=s?t[s]:void 0,a=e?t[e]:void 0,o=t.all,i={};for(let d of[o,a,n]){if(!d)continue;for(let[r,u]of Object.entries(d))if(u!==void 0)i[r]=u}return i}function Bo(t){return`<section class="cc-glance tone-${y(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${y(t.tone)}" aria-hidden="true"></span><strong>${y(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${J(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${J(t.next)}</strong>${t.why?`<span class="cc-glance-why">${J(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function Ao(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${y(e)}" data-preserve data-cc-arch-key="${y(e)}"></div>`}function Oo(t,e,s){let n=(e.decisions??[]).find((a)=>a.card===s||a.id===s);if(n)return n;for(let a of Object.values(t)){let o=a.decisions?.find((i)=>i.card===s||i.id===s);if(o)return o}return}function zo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((a)=>a.id===e||a.key===e);if(n)return n}return}function jo(t,e,s,n){let a="scope"in t?t.scope:void 0,o=ts(n.rows,a,t.id);switch(t.kind){case"text":return Bs(t);case"story":return As(t,e,n.storySteps.get(e)??0);case"callout":return Os(t);case"risk":return zs(t);case"compare":return js(t);case"before_after":return Hs(t,e);case"table":return Ws(t);case"options":{if(n.hostedCards){let i=t.card?Oo(n.rows,o,t.card):void 0,d=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return ye(n.hostedCards,`${e}:options:${d.id}:${s}`,d)}return Ps(t)}case"status":return Fs(t);case"change":{let i=o.prs??[],d=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),r=n.hostedCards&&d&&!i.some((u)=>u.id===d||u.key===d)?zo(n.rows,d):void 0;return Js(t,`${e}:${s}`,r?[...i,r]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return Rs(t,`${e}:${s}`);case"image":return Ts(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${Ao(n,`${e}:${s}`,t.arch)}${i}</figure>`;let d=t.format??"mermaid";return n.visualMounts?.push({key:e,format:d,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${y(d)}" data-cc-visual-key="${y(e)}">${ne(t.source??"",d)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${y(e)}">${Es(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${ne(t.source,t.language??"")}${i}</figure>`}case"diff":return rn(t,o.diffs??[]);case"tasks":{let i=t.items?.length?(o.tasks??[]).filter((d)=>t.items.includes(d.id)):o.tasks??[];return qs(t,i,n.now)}case"cards":return Xs(t,`${e}:${s}`,o.decisions??[],o.prs??[],o.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return tn(t,o.items??[]);case"progress":return en(t,o.items??[]);case"path":return sn(t,o.items??[],`${e}:${s}`);case"timeline":return an(t,o.moments??[]);case"run":return cn(t,o.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${y(e)}" data-preserve data-cc-custom-key="${y(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${y(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${y(e)}"></iframe></div>`}default:return""}}function Je(t,e,s,n,a=!1){let o=jo(t,e,s,n),i=y(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${o}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(a)return`<div class="cc-tab-inner cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${o}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${o}</section>`}let d=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,r=t.kind==="change"&&Qe(t),u=!a&&!r&&t.title?`<h2 class="cc-block-title">${y(t.title)}</h2>`:"",c=!a&&d?`<p class="cc-block-intro">${J(t.text)}</p>`:"",p=`${u}${c}${o}`;if(a)return`<div class="cc-tab-inner" data-key="${y(e)}" data-cc-block="${i}">${p}</div>`;return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${p}</section>`}function Ho(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((a)=>a.b.kind==="change"?a.b.repo:void 0).filter((a)=>Boolean(a)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function ln(t,e){let s=[],n=new Set;for(let a=0;a<t.blocks.length;a++){let o=t.blocks[a],i=Oe(o,a);if(o.group){if(n.has(o.group))continue;n.add(o.group);let d=o.group,r=t.blocks.map((f,b)=>({b:f,idx:b,key:Oe(f,b)})).filter((f)=>f.b.group===d),u=`grp-${se(d)}`,c=Math.min(e.groupTabs.get(u)??0,r.length-1),p=r[c],g=r.map((f,b)=>{let h=Ho(f.b,r);return`<button type="button" role="tab" aria-selected="${b===c}" class="cc-tab${b===c?" on":""}" data-cc-tab="${y(u)}" data-index="${b}">${y(h)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${y(u)}" data-cc-group-key="${y(u)}" data-cc-group-len="${r.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${y(d)}</h2><div class="cc-tablist" role="tablist">${g}</div></div><div class="cc-tabpanel" role="tabpanel">${Je(p.b,p.key,p.idx,e,!0)}</div></section>`);continue}if(o.fold){let d=o.title||o.kind.replace(/_/g," "),r=o.text&&o.kind!=="text"&&o.kind!=="callout"&&o.kind!=="risk"&&o.kind!=="status"?`<span>${y(o.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${y(i)}"><summary><strong>${y(d)}</strong>${r}</summary><div class="cc-fold-body">${Je(o,i,a,e,!0)}</div></details>`);continue}s.push(Je(o,i,a,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${y(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${J(t.summary)}</p>`:""}
    </header>
    ${t.glance?Bo(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Wo(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let a=0;a<s.length;a++){let o=s[a].id;if(o)n.set(o,a)}for(let a of e){let o=a.id?n.get(a.id):void 0;if(o!=null)s[o]=a;else{if(a.id)n.set(a.id,s.length);s.push(a)}}return s}var dn="[data-cc-arch-key], [data-smap], .smap, dialog.smap-dialog";class es extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=Ms,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#K(e)),this.#t.addEventListener("input",(e)=>this.#V(e)),this.#t.addEventListener("submit",(e)=>this.#Y(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#_(e),!0),this.addEventListener("keydown",(e)=>this.#Z(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,a]of Object.entries(t))s[n]={...s[n]??{},...a};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},a=ln(this.#s,n);if(ys(this.#h,a),this.#q(),this.#j(),this.#O(),this.#W(t),this.#H(e),this.#D(),this.#b)this.#F(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#H(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let a=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!a)continue;let o=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===a){if(a.dataset.archState=i.ready?"ready":"loading",i.digest!==o)i.digest=o,i.handle.update(n);continue}if(i)i.handle.destroy();a.dataset.archState="loading";let d=bs(a,n,{compact:!1}),r={host:a,handle:d,digest:o,ready:!1};this.#i.set(s,r),d.ready.then(()=>{if(this.#i.get(s)?.handle===d)r.ready=!0,a.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#W(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,a]of this.#d)if(!s.has(n))a.el.remove(),this.#d.delete(n);for(let{slotName:n,card:a}of t){let o=JSON.stringify(a),i=this.#d.get(n);if(i&&i.digest===o&&i.renderer===e)continue;let d=i?.el??document.createElement("div");if(d.className="cc-card-host",d.slot=n,d.dataset.ccCardHost=a.card??a.id,!i)this.appendChild(d);d.replaceChildren(),this.#d.set(n,{el:d,digest:o,renderer:e}),e(a,d)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#O());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),a=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,o=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",a>0)if(a>o*1.45){let i=Math.round(Math.min(a,Math.max(o*1.15,a*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(a)}px`}#O(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#P(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let a=t.querySelector(":scope > figcaption"),o=Array.from(t.childNodes).filter((d)=>d!==a);if(!o.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let d of o)n.appendChild(d);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),a)t.insertBefore(s,a);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#F(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:a}of t){let o=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!o)continue;o.dataset.ccVisualState="loading",Promise.resolve(e(o,n,a)).then(()=>{if(o.isConnected)this.#P(o)}).catch(()=>{}).finally(()=>{if(o.isConnected)o.dataset.ccVisualState="ready"})}}#D(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Oe(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let a=se(`${s.html??""}
${s.css??""}
${s.code??""}`),o=this.#l.get(e);if(!o||o.iframe!==n||o.digest!==a){let i={iframe:n,block:s,key:e,digest:a,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=$s(e,s)}else if(o.block=s,o.ready)this.#z(o)}}#z(t){let e=t.block.scope??"all",s=ts(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#z(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let a=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(a,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let a=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(a,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let a=Array.isArray(e.picks)?e.picks.filter((o)=>typeof o?.card==="string"&&typeof o?.label==="string"):[];if(a.length)this.#n("cc-answers",{picks:a,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let a=Ct(e.route);if(a)this.#n("cc-open",{route:a,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let a=e.closest("[data-cc-step]");if(a?.dataset.ccStep&&a.dataset.index!=null){this.#c.set(a.dataset.ccStep,Number(a.dataset.index)),this.#e();return}let o=e.closest("[data-cc-tab]");if(o?.dataset.ccTab&&o.dataset.index!=null){this.#x.set(o.dataset.ccTab,Number(o.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let d=e.closest("[data-cc-seek]");if(d?.dataset.ccSeek&&d.dataset.ccAt!=null){let u=d.dataset.ccSeek,c=Number(d.dataset.ccAt),p=this.#t.querySelector(`video[data-cc-video="${CSS.escape(u)}"]`);if(p&&Number.isFinite(c))p.currentTime=c,this.#L(u,c);return}let r=e.closest("[data-cc-zoom-src]");if(r?.dataset.ccZoomSrc){let u=de(r.dataset.ccZoomSrc);if(u){let c=r.dataset.ccZoomAlt??"",p=r.dataset.ccZoomCaption||c;this.#G(u,c,p)}return}}#G(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(d)=>{if(d.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let a=document.createElement("figure");a.className="cc-lightbox-figure";let o=document.createElement("img");if(o.className="cc-lightbox-img",o.src=t,o.alt=e,a.append(o),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,a.append(i)}this.#r.replaceChildren(n,a),this.#r.showModal()}#_(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#q(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),a=0;for(let o=0;o<n.length;o++)if(Number(n[o].dataset.ccAt??0)<=e+0.05)a=o;for(let o=0;o<n.length;o++){let i=o===a;n[o].classList.toggle("on",i),n[o].setAttribute("aria-pressed",String(i))}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let a=s.dataset.ccStepsLive==="1";if(a)t.add(n);let o=this.#k.has(n);if(!s.open||!a&&!o)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let a=this.#w;if(!a)return;let o=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:o}),this.#e();Promise.resolve().then(()=>a(t,e)).then((d)=>{if(this.#p.get(t)!==i)return;let r=Array.isArray(d)?{steps:d}:d;this.#a.set(t,{status:"loaded",steps:Wo(o,r.steps),next:r.next}),this.#e()}).catch((d)=>{if(this.#p.get(t)!==i)return;let r=d instanceof Error?d.message:String(d);this.#a.set(t,{status:"error",steps:o,error:r}),this.#e()})}#Y(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Q(t){if(this.#t.querySelector("dialog.smap-dialog[open]")||this.querySelector("dialog.smap-dialog[open]"))return!0;for(let s of t){if(s===this)break;if(s instanceof Element&&s.matches(dn))return!0}let e=this.#t.activeElement;if(!e&&document.activeElement&&document.activeElement!==this&&this.contains(document.activeElement))e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return Boolean(e?.closest(dn))}#Z(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;let e=t.composedPath();if(e.some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,a=Number(s.dataset.ccStoryLen??0),o=this.#c.get(n)??0;if(o<a-1)t.preventDefault(),this.#c.set(n,o+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,a=this.#c.get(n)??0;if(a>0)t.preventDefault(),this.#c.set(n,a-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,a=Number(s.dataset.ccGroupLen??0);if(a>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+a)%a;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){if(this.#Q(e))return;let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function hn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,es)}hn();export{hn as defineCcPage,es as CcPage};
