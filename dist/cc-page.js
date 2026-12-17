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
`,ls={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},fn={...ls,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ds={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:13,weight:650,lh:16,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:13,weight:700,lh:16,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},mn={...ds,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},os={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},gn={sketch:{ty:ls,glimpse:fn,ly:os,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ds,glimpse:mn,ly:{...os,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var bn={main:0,background:1,control:2},je=["Main path","Background","Control"],wn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},xn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},as={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},kn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},is=new Set(["service","worker","app"]),me=new Set(["store","log"]),yn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},Le={ok:"✓",fail:"✗",warn:"!",info:""},vn={ok:"ok",fail:"fail",pending:"wait"},ft=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),yt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},ge=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),mt=(t,e,s)=>Math.max(e,Math.min(s,t)),rt=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),Ee=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),le=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),$n=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),Re=null,Te=new Map,ht=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Te.has(s))Re=Re||document.createElement("canvas").getContext("2d"),Re.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Te.set(s,Re.measureText(t).width);return Te.get(s)},Mn=(t,e,s)=>{if(ht(t,s)<=e)return[t];let n=[],a="";for(let o of t.split(/(?<=[/_.:-])/))for(let i of ht(o,s)>e?[...o]:[o])if(a&&ht(a+i,s)>e)n.push(a),a=i;else a+=i;if(a)n.push(a);return n},pt=(t,e,s)=>{let n=[],a="";for(let o of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>Mn(i,e,s))){let i=a?`${a} ${o}`:o;if(!a||ht(i,s)<=e)a=i;else n.push(a),a=o}if(a)n.push(a);return n},Sn=(t,e,s,n=!1)=>{let a=pt(t,e,s),o=e;if(!n&&a.length>2){let c=pt(t,e*1.3,s);if(c.length<a.length)a=c,o=e*1.3}if(a.length<2)return a;let i=Math.min(o,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((c)=>ht(c,s)))),d=o;while(d-i>2){let c=(i+d)/2;if(pt(t,c,s).length<=a.length)d=c;else i=c}return pt(t,d,s)},hs=0,De=new Set,be=!1,He=()=>be||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,rs=!1,Ln=()=>{if(rs)return;rs=!0;let t=()=>{for(let e of De)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{be=!0,t()}),addEventListener("afterprint",()=>{be=!1,t()})},We=null,En=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},Rn=()=>{if(!We){let t=En().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));We=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Te.clear(),hs+=1})}return We},Tn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=un,(s?e:document.head).append(n)},Cn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Bn=()=>{let t=(n,a)=>{let o=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",a.fill||"none"),i.setAttribute("stroke",a.stroke||"#000"),i.setAttribute("stroke-width",a.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),a.strokeLineDash)i.setAttribute("stroke-dasharray",a.strokeLineDash.join(" "));return o.append(i),o},e=(n,a)=>`M ${n.map(([o,i])=>`${o} ${i}`).join(" L ")}${a?" Z":""}`,s=(n,a,o,i)=>`M ${n-o/2} ${a} A ${o/2} ${i/2} 0 1 0 ${n+o/2} ${a} A ${o/2} ${i/2} 0 1 0 ${n-o/2} ${a} Z`;return{line:(n,a,o,i,d)=>t(`M ${n} ${a} L ${o} ${i}`,d),linearPath:(n,a)=>t(e(n,!1),a),polygon:(n,a)=>t(e(n,!0),a),path:(n,a)=>t(n,a),circle:(n,a,o,i)=>t(s(n,a,o,o),i),ellipse:(n,a,o,i,d)=>t(s(n,a,o,i),d),rectangle:(n,a,o,i,d)=>{let c=Math.max(0,Math.min(8,o/4,i/4));return t(`M ${n+c} ${a} H ${n+o-c} Q ${n+o} ${a} ${n+o} ${a+c} V ${a+i-c} Q ${n+o} ${a+i} ${n+o-c} ${a+i} H ${n+c} Q ${n} ${a+i} ${n} ${a+i-c} V ${a+c} Q ${n} ${a} ${n+c} ${a} Z`,d)}}};function cs(t,e,s,n){let a=Object.entries(t),o=n||[],i=(f,b,h,r,u,w)=>{let $=Math.min(f,h),M=Math.max(f,h),C=Math.min(b,r),B=Math.max(b,r);return M>u.x-w&&$<u.x+u.w+w&&B>u.y-w&&C<u.y+u.h+w},d=(f,b,h)=>{for(let r=0;r<f.length-1;r++){let[u,w]=f[r],[$,M]=f[r+1];for(let[C,B]of a){if(C===b&&r===0||C===h&&r===f.length-2)continue;if(i(u,w,$,M,B,7))return!0}}return!1},c=(f)=>f.slice(1).reduce((b,h,r)=>b+Math.abs(h[0]-f[r][0])+Math.abs(h[1]-f[r][1]),0),m=(f,b)=>{let h=0;for(let r=0;r<f.length-1;r++){let[u,w]=f[r],[$,M]=f[r+1];for(let C of b)for(let B=0;B<C.length-1;B++){let[z,x]=C[B],[k,v]=C[B+1],R=w===M;if(R===(x===v)){if(R&&Math.abs(w-x)<6&&Math.min(u,$)<Math.max(z,k)&&Math.min(z,k)<Math.max(u,$))h+=2;if(!R&&Math.abs(u-z)<6&&Math.min(w,M)<Math.max(x,v)&&Math.min(x,v)<Math.max(w,M))h+=2;continue}let[P,W,D]=R?[u,$,w]:[z,k,x],[N,V,j]=R?[z,x,v]:[u,w,M];if(N>Math.min(P,W)&&N<Math.max(P,W)&&D>Math.min(V,j)&&D<Math.max(V,j))h+=1}}return h},l=(f,b)=>{let h=t[f],r=t[b],u=[],w=h.x+h.w/2,$=h.y+h.h/2,M=r.x+r.w/2,C=r.y+r.h/2,B=Math.max(h.y,r.y),z=Math.min(h.y+h.h,r.y+r.h);if(z-B>=22){let j=(B+z)/2;if(h.x+h.w<=r.x)u.push({pts:[[h.x+h.w,j],[r.x,j]],straight:!0});else if(r.x+r.w<=h.x)u.push({pts:[[h.x,j],[r.x+r.w,j]],straight:!0})}let x=Math.max(h.x,r.x),k=Math.min(h.x+h.w,r.x+r.w);if(k-x>=22){let j=(x+k)/2;if(h.y+h.h<=r.y)u.push({pts:[[j,h.y+h.h],[j,r.y]],straight:!0});else if(r.y+r.h<=h.y)u.push({pts:[[j,h.y],[j,r.y+r.h]],straight:!0})}let v=mt(C,h.y+14,h.y+h.h-14),R=mt($,r.y+14,r.y+r.h-14),O=mt(M,h.x+14,h.x+h.w-14),P=mt(w,r.x+14,r.x+r.w-14),W=(j,tt)=>tt>j.x+j.w?j.x+j.w:j.x,D=(j,tt)=>tt>j.y+j.h?j.y+j.h:j.y,N=(j,tt)=>tt>=j.x+j.w||tt<=j.x,V=(j,tt)=>tt>=j.y+j.h||tt<=j.y;if(V(r,v)&&N(h,P))u.push({pts:[[W(h,P),v],[P,v],[P,D(r,v)]]});if(N(r,O)&&V(h,R))u.push({pts:[[O,D(h,R)],[O,R],[W(r,O),R]]});for(let j of e){if(!N(h,j)||!N(r,j))continue;if(Math.abs(v-R)<1)u.push({pts:[[W(h,j),v],[W(r,j),R]],straight:!0,via:!0});else u.push({pts:[[W(h,j),v],[j,v],[j,R],[W(r,j),R]],gut:["v",j]})}for(let j of s){if(!V(h,j)||!V(r,j))continue;if(Math.abs(O-P)<1)continue;u.push({pts:[[O,D(h,j)],[O,j],[P,j],[P,D(r,j)]],gut:["h",j]})}return u},p=(f,b,h)=>{let r=0;for(let u=0;u<f.length-1;u++){let[w,$]=f[u],[M,C]=f[u+1];for(let[B,z]of a){if(B===b&&u===0||B===h&&u===f.length-2)continue;if(i(w,$,M,C,z,7))r+=1}}return r},g=(f,b)=>{let h=t[f],r=t[b],u=h.y+h.h/2,w=r.y+r.h/2,$=h.x+h.w/2,M=r.x+r.w/2,C=(v,R)=>R>=v.x+v.w||R<=v.x,B=(v,R)=>R>=v.y+v.h||R<=v.y,z=(v,R)=>R>v.x+v.w?v.x+v.w:v.x,x=(v,R)=>R>v.y+v.h?v.y+v.h:v.y,k=[];for(let v of s){for(let R of e){if(!C(h,R))continue;for(let O of e){if(!C(r,O))continue;k.push({pts:[[z(h,R),u],[R,u],[R,v],[O,v],[O,w],[z(r,O),w]]})}if(B(r,v))k.push({pts:[[z(h,R),u],[R,u],[R,v],[M,v],[M,x(r,v)]]})}if(B(h,v)){for(let R of e)if(C(r,R))k.push({pts:[[$,x(h,v)],[$,v],[R,v],[R,w],[z(r,R),w]]})}}return k.map((v)=>({...v,pts:v.pts.filter((R,O,P)=>O===0||R[0]!==P[O-1][0]||R[1]!==P[O-1][1])}))};return(f,b,h,r=null,u=200)=>{let w=null,$=(M)=>c(M.pts)+(M.pts.length-2)*48+m(M.pts,h)*36+o.reduce((C,B)=>C+M.pts.slice(1).filter((z,x)=>i(M.pts[x][0],M.pts[x][1],z[0],z[1],B,2)).length,0)*400+(r!=null&&M.gut?.[0]==="v"&&Math.abs(M.gut[1]-r)>1?u:0);for(let M of[...l(f,b),...g(f,b)]){if(M.via)continue;if(d(M.pts,f,b))continue;let C=$(M);if(!w||C<w.score)w={...M,score:C}}if(w)return w;for(let M of[...l(f,b),...g(f,b)]){if(M.via)continue;let C=p(M.pts,f,b)*2000+$(M);if(!w||C<w.score)w={...M,score:C,loose:!0}}return w}}function Pe(t,e=null){let s=new Map;t.forEach((o)=>{if(!o||!o.gut)return;let i=1,[d,c]=o.gut,[m,l]=[o.pts[i],o.pts[i+1]],p=d==="v"?Math.min(m[1],l[1]):Math.min(m[0],l[0]),g=d==="v"?Math.max(m[1],l[1]):Math.max(m[0],l[0]),f=`${d}${Math.round(c)}`;if(!s.has(f))s.set(f,[]);s.get(f).push({r:o,kind:d,at:c,lo:p,hi:g})});let n=(o,i)=>{if(!e)return!0;let d=o.at+i;return!e.some((c)=>o.kind==="v"?o.lo<c.y+c.h+7&&o.hi>c.y-7&&d>c.x-8&&d<c.x+c.w+8:o.lo<c.x+c.w+7&&o.hi>c.x-7&&d>c.y-8&&d<c.y+c.h+8)},a=e?[0,10,-10,20,-20,30,-30,40,-40,50,-50,60,-60]:[0,10,-10,20,-20,30,-30,40,-40];for(let o of s.values()){let i=[];for(let d of o){let c=0;for(let l of a)if(n(d,l)&&!i.some((p)=>p.off===l&&p.lo<d.hi+14&&d.lo<p.hi+14)){c=l;break}i.push({off:c,lo:d.lo,hi:d.hi});let m=d.kind==="v"?0:1;d.r.pts[1][m]+=c,d.r.pts[2][m]+=c}}}function Fe(t,e=null,s=!1){let n=t.map((h)=>({...h})),a=[],o=(h)=>e?Math.max(0,e.x0-h.x)+Math.max(0,h.x+h.w-e.x1):0,i=(h)=>s&&h>0?1e4+h*20:h*8,d=(h,[[r,u],[w,$]])=>{let M=Math.ceil(Math.hypot(w-r,$-u)/3);for(let C=0;C<=M;C++){let B=r+(w-r)*C/M,z=u+($-u)*C/M;if(B>h.x&&B<h.x+h.w&&z>h.y&&z<h.y+h.h)return!0}return!1},c=(h)=>n.every((r)=>!(h.x<r.x+r.w&&r.x<h.x+h.w&&h.y<r.y+r.h&&r.y<h.y+h.h))&&!a.some((r)=>d(h,r)),m=(h,r)=>{for(let u=0;u<h.length-1;u++){let[w,$]=h[u],[M,C]=h[u+1];if(Math.max(w,M)>r.x&&Math.min(w,M)<r.x+r.w&&Math.max($,C)>r.y&&Math.min($,C)<r.y+r.h)return!0}return!1},l=(h,r,u)=>[[mt(r,h.x,h.x+h.w),mt(u,h.y,h.y+h.h)],[r,u]],p=(h,[r,u],[w,$])=>{let M=(w-r)**2+($-u)**2,C=M?mt(((h.x+h.w/2-r)*(w-r)+(h.y+h.h/2-u)*($-u))/M,0.15,0.85):0.5;return l(h,r+(w-r)*C,u+($-u)*C)},g=([[h,r],[u,w]])=>{let $=Math.ceil(Math.hypot(u-h,w-r)/4);for(let M=1;M<$;M++){let C=h+(u-h)*M/$,B=r+(w-r)*M/$;if(n.some((z)=>C>z.x&&C<z.x+z.w&&B>z.y&&B<z.y+z.h))return!0}return!1},f=(h,r,u,w,$,M,C,B)=>{let z=(k,v)=>{if(!c(k))return null;let R=w.filter((D)=>m(D,k)).length,O=C?C(k):null;if($&&($==="clear"&&R||!O))return null;let P=O?w.filter((D)=>D!==B&&m(D,{x:Math.min(O[0][0],O[1][0]),y:Math.min(O[0][1],O[1][1]),w:Math.max(1,Math.abs(O[1][0]-O[0][0])),h:Math.max(1,Math.abs(O[1][1]-O[0][1]))})).length:0,W=o(k);return{r:k,cost:R,ox:W,lc:P,score:R*4000+i(W)+P*14+v*0.4}},x=null;for(let k=30;k<=(M||520);k+=14){let v=null;for(let R=0;R<24;R++){let O=R/24*Math.PI*2,P=z({x:r+Math.cos(O)*k-h.w/2,y:u+Math.sin(O)*k-h.h/2,w:h.w,h:h.h},k);if(P&&(!v||P.score<v.score))v=P}if(v){if(!x||v.score<x.score)x=v;if(!v.cost&&!v.ox&&!v.lc)return v.r}}if(s&&e&&e.x1-h.w>=e.x0&&(!x||x.cost||x.ox)){let k=e.x0,v=e.x1-h.w,R=[],O=(N)=>{let V=mt(N,k,v);if(!R.some((j)=>Math.abs(j-V)<4))R.push(V)};for(let N of[r-h.w/2,r-h.w-5,r+5,k,v])O(N);for(let N=k+20;N<v;N+=24)O(N);let P=M||520,W=B?.length?Math.min(...B.map((N)=>N[1])):u,D=B?.length?Math.max(...B.map((N)=>N[1])):u;for(let N of n)for(let V of[N.y+N.h+0.5,N.y-h.h-0.5]){let j=V+h.h/2;if(j<W-P||j>D+P)continue;for(let tt of R){let ut=z({x:tt,y:V,w:h.w,h:h.h},Math.hypot(tt+h.w/2-r,j-u));if(ut&&(!x||ut.score<x.score))x=ut}}}return x?x.r:null},b=(h,r,u,w)=>{let $=[];for(let N=0;N<r.length-1;N++)$.push([r[N],r[N+1],Math.abs(r[N+1][0]-r[N][0])+Math.abs(r[N+1][1]-r[N][1])]);$.sort((N,V)=>V[2]-N[2]);let M=null;if($.forEach(([N,V,j],tt)=>{if(j<10)return;let ut=Math.abs(N[1]-V[1])<Math.abs(N[0]-V[0]),Rt=Math.min(90,Math.ceil(j/(s?8:12))),$t=e&&!ut&&j>(s?40:120)?Array.from({length:Rt},(at,Mt)=>(Mt+0.5)/Rt):[0.5,0.38,0.62,0.26,0.74,0.14,0.86],ct=e?s?[5,11,18,26,36,48,62]:[5,13,24,38,52,68]:[5,13,24,38];for(let at of $t){let Mt=N[0]+(V[0]-N[0])*at,St=N[1]+(V[1]-N[1])*at,Ht=s&&e?mt(Mt-h.w/2,e.x0,Math.max(e.x0,e.x1-h.w)):Mt-h.w/2;for(let lt of ct){let Gt=ut?[[Mt-h.w/2,St-h.h-lt],[Mt-h.w/2,St+lt],...Ht!==Mt-h.w/2?[[Ht,St-h.h-lt],[Ht,St+lt]]:[]]:[[Mt+lt,St-h.h/2],[Mt-h.w-lt,St-h.h/2]];for(let[oe,Wt]of Gt){let Pt={x:oe,y:Wt,w:h.w,h:h.h};if(!c(Pt))continue;let Ct=u.filter((Dt)=>m(Dt,Pt)).length,Ft=o(Pt),_t=Math.abs(at-0.5)*30+lt*1.1+tt*8+Ct*4000+i(Ft);if(!M||_t<M.cost)M={r:Pt,cost:_t,n:Ct,ox:Ft}}}}}),M&&!M.n&&!M.ox)return n.push(M.r),{r:M.r,leader:null};let[C,B]=$[0]||[r[0],r[r.length-1]],z=(C[0]+B[0])/2,x=(C[1]+B[1])/2,k=w?(N)=>p(N,C,B):(N)=>l(N,z,x),v=(N)=>$.flatMap(([V,j])=>[0.5,0.3,0.7,0.15,0.85].map((tt)=>l(N,V[0]+(j[0]-V[0])*tt,V[1]+(j[1]-V[1])*tt))).find((V)=>!g(V))||null,R=(N)=>{let V=k(N);return g(V)?v(N):V},O=f(h,z,x,u,"clear",e?360:140,R,r);if(M&&!M.n&&!(s&&M.ox)&&(!O||o(O)>=M.ox))return n.push(M.r),{r:M.r,leader:null};let P=(s?O&&!o(O):O)?O:f(h,z,x,u,"clear",520,R,r);if(s&&M&&!M.ox&&(!P||o(P)>0))return n.push(M.r),{r:M.r,leader:null};if(M&&!P)return n.push(M.r),{r:M.r,leader:null};let W=(s&&P&&o(P)?null:P)||f(h,z,x,u,"tied",520,R,r)||(s?P:null)||f(h,z,x,u,null,520,null,r);if(!W)return null;let D=R(W);if(n.push(W),D)a.push(D);return{r:W,leader:D}};return b.around=(h,r,u,w)=>{let $=[],M=(v)=>s&&e?mt(v,e.x0,Math.max(e.x0,e.x1-h.w)):v;for(let v of[12,26,44])$.push([r.x+r.w+v,r.y+r.h-h.h+8],[r.x+r.w+v,r.y-4],[M(r.x+r.w-h.w+20),r.y+r.h+v],[M(r.x),r.y+r.h+v],[M(r.x+r.w-h.w),r.y-h.h-v],...s?[[M(r.x),r.y-h.h-v]]:[],[r.x-h.w-v,r.y+r.h-h.h],[r.x-h.w-v,r.y]);let C=(v)=>w?Math.max(0,w.x-v.x)+Math.max(0,v.x+v.w-w.x-w.w)+Math.max(0,w.y-v.y)+Math.max(0,v.y+v.h-w.y-w.h):0,B=(v)=>u.filter((R)=>m(R,v)).length,z=null,x=null;if($.forEach(([v,R],O)=>{let P={x:v,y:R,w:h.w,h:h.h};if(!c(P))return;let W=B(P),D=o(P),N=O+W*4000+C(P)*0.6+i(D);if(!z||N<z.cost)z={r:P,cost:N,n:W,ox:D};if(!W&&(!x||D<x.ox))x={r:P,n:0,ox:D}}),z&&(z.n||z.ox)){let v=r.x+r.w/2,R=r.y+r.h/2;for(let O of[!1,!0]){let P=O&&z.n?x:null;for(let W=30;W<=260&&(z.n||z.ox&&!O);W+=14)for(let D=0;D<24;D++){let N=D/24*Math.PI*2,V={x:v+Math.cos(N)*W-h.w/2,y:R+Math.sin(N)*W-h.h/2,w:h.w,h:h.h};if(!c(V)||B(V)||!O&&C(V))continue;let j=o(V);if(!e||!j){z={r:V,n:0,ox:0},P=null;break}if(O&&z.n&&(!P||j<P.ox))P={r:V,n:0,ox:j}}if(P)z=P}}let k=z?z.r:f(h,r.x+r.w/2,r.y+r.h/2,u);if(k)n.push(k);return k},b.add=(h)=>n.push(h),b.free=c,b}var ce=(t,e)=>{let s=t.slice(1).map((n,a)=>{let o=t[a],i=Math.abs(n[1]-o[1])<Math.abs(n[0]-o[0]);return{h:i,off:e*(i?Math.sign(n[0]-o[0]):Math.sign(n[1]-o[1]))}});return t.map(([n,a],o)=>{let i=n,d=a;for(let c of o===0?[s[0]]:o===t.length-1?[s[s.length-1]]:[s[o-1],s[o]])if(c.h)d=a+c.off;else i=n-c.off;return[i,d]})};function Ie(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],a=t.links||[],o=t.stories||[],i=t.path&&t.path.steps||[],d={},c={},m=(r,u)=>{if(Object.hasOwn(d,r))s.push(`id "${r}" is used twice; ids are unique across groups, blocks, parts and stories`);else d[r]=u};for(let r of n)m(r.id,"group");for(let r of t.blocks){m(r.id,"block"),c[r.id]=r.id;for(let u of r.parts||[])m(u.id,"part"),c[u.id]=r.id}for(let r of o)m(r.id,"story");let l=ge(n);for(let r of n)if((r.kind||"zone")==="process"){if(!r.in)s.push(`group "${r.id}": a process group needs "in" naming the machine group it runs on`);else if(!l[r.in]||l[r.in].kind!=="machine")s.push(`group "${r.id}": "in" names "${r.in}", which is not a machine group`)}else if(r.in)s.push(`group "${r.id}": only a process group takes "in"`);let p=(r,u,w)=>{if(d[w]!=="block"&&d[w]!=="part")s.push(`${r}: "${u}" names "${w}", which is not a block or part`)};for(let r of t.blocks){if(r.group&&d[r.group]!=="group")s.push(`block "${r.id}": "group" names "${r.group}", which is not a group`);let u=me.has(r.kind);if(u&&!r.medium)s.push(`block "${r.id}": a ${r.kind} block needs a "medium"`);if(!u){for(let w of["medium","tag","contents"])if(r[w]!=null)s.push(`block "${r.id}": only store and log blocks take "${w}"`)}for(let w of r.parts||[]){if(w.shape==="store"&&!w.medium)s.push(`part "${w.id}": a store part needs a "medium"`);if(w.shape!=="store"){for(let $ of["medium","tag"])if(w[$]!=null)s.push(`part "${w.id}": only a store part takes "${$}"`)}}}a.forEach((r,u)=>{if(p(`link ${u+1}`,"from",r.from),p(`link ${u+1}`,"to",r.to),r.from===r.to)s.push(`link ${u+1}: joins "${r.from}" to itself`);else if(c[r.from]&&c[r.from]===c[r.to]&&(r.from===c[r.from]||r.to===c[r.to]))s.push(`link ${u+1}: joins block "${c[r.from]}" to one of its own parts`)}),i.forEach((r,u)=>{if(p(`path step ${u+1}`,"from",r.from),p(`path step ${u+1}`,"to",r.to),r.waitsFor!=null&&!(Number.isInteger(r.waitsFor)&&r.waitsFor>=1&&r.waitsFor<=u))s.push(`path step ${u+1}: "waitsFor" is ${r.waitsFor}, which is not an earlier step`);else if(r.waitsFor!=null&&c[r.from]&&c[r.from]===c[r.to])s.push(`path step ${u+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${c[r.from]}"`);if(r.mark!=null)s.push(`path step ${u+1}: "mark" belongs only on story steps`)});let g=new Set;for(let r of o){if(g.has(r.label))s.push(`story label "${r.label}" is used twice`);g.add(r.label),(r.steps||[]).forEach((u,w)=>{if(p(`story "${r.id}" step ${w+1}`,"from",u.from),p(`story "${r.id}" step ${w+1}`,"to",u.to),u.waitsFor!=null)s.push(`story "${r.id}" step ${w+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((r,u)=>{if(r.link==null){p(`note ${u+1}`,"on",r.on);return}if(r.on!=null)s.push(`note ${u+1}: give "on" or "link", not both`);if(p(`note ${u+1}`,"link.from",r.link.from),p(`note ${u+1}`,"link.to",r.link.to),!a.some((w)=>w.from===r.link.from&&w.to===r.link.to||w.from===r.link.to&&w.to===r.link.from))s.push(`note ${u+1}: no link joins "${r.link.from}" and "${r.link.to}"`)});let f=t.start||{};if(f.story!=null&&d[f.story]!=="story")s.push(`start: "story" names "${f.story}", which is not a story`);if(f.block!=null){let r=t.blocks.find((u)=>u.id===f.block);if(!r)s.push(`start: "block" names "${f.block}", which is not a block`);else if(!(r.parts||[]).length&&!(r.contents||[]).length)s.push(`start: block "${r.id}" has no parts to open`)}if(e.derived)return s;let b=new Set([...a,...i,...o.flatMap((r)=>r.steps||[])].flatMap((r)=>[r.from,r.to]));for(let r of t.blocks)for(let u of r.parts||[])if(!b.has(u.id))s.push(`part "${u.id}" in block "${r.id}" is in no link or step`);let h=new Set(a.filter((r)=>c[r.from]&&c[r.to]&&c[r.from]!==c[r.to]).map((r)=>`${[c[r.from],c[r.to]].sort().join("|")}|${r.style||"sync"}`));if(h.size>12)s.push(`the links roll up to ${h.size} arrows between blocks; keep it to 12`);return s}function An(t){let e={};for(let u of t.blocks){e[u.id]=u.id;for(let w of u.parts||[])e[w.id]=u.id}let s={},n=[],a=t.blocks.map((u,w)=>{let $=me.has(u.kind),M=u.parts||[],C=[];if($||!M.length)s[u.id]={id:u.id,label:u.name,type:$?"store":u.kind==="actor"?"actor":"component",status:u.status||"live",what:u.about||"",medium:u.medium,tag:u.tag,holds:u.contents||[],badges:[]},C.push(u.id);for(let B of M)s[B.id]={id:B.id,label:B.name,type:B.shape==="store"?"store":"component",status:B.status||"live",what:B.about||"",medium:B.medium,tag:B.tag,holds:[],badges:B.badges||[]},n.push({part:B.id,shape:B.shape,role:B.role}),C.push(B.id);return{id:u.id,kind:u.kind,name:u.name,role:u.role,what:u.about||"",frame:u.group||null,members:C,medium:u.medium,tag:u.tag,status:u.status||"live",critical:!!u.critical,badges:u.badges||[],lane:u.lane||null,open:M.length>0||(u.contents||[]).length>0,index:w}}),o=ge(t.blocks),i=(u)=>{if(s[u])return u;let w=o[u].parts;return(w.find(($)=>$.shape!=="store")||w[0]).id},d={},c=[];(t.links||[]).forEach((u,w)=>{let $=u.style||"sync",M={id:`l${w}`,src:u.from,dst:u.to,from:i(u.from),to:i(u.to),label:u.label||"",kind:$,mode:$==="sync"||$==="control"?"sync":"async",critical:!1,hidden:!!u.hidden};d[M.id]=M;let C=e[u.from],B=e[u.to];if(C===B)return;let z=`${[C,B].sort().join("|")}|${$}`,x=c.find((k)=>k.key===z);if(!x)x={key:z,from:C,to:B,kind:$,label:"",flows:[],hidden:!0},c.push(x);if(!x.label)x.label=M.label;x.flows.push(M.id),x.hidden=x.hidden&&M.hidden});let m=Object.values(d),l=(u)=>{let w=e[u.from],$=e[u.to],M=m.filter((C)=>C.src===u.from&&C.dst===u.to||C.src===u.to&&C.dst===u.from);if(!M.length&&w!==$){if(M=m.filter((C)=>e[C.src]===w&&e[C.dst]===$),!M.length)M=m.filter((C)=>e[C.src]===$&&e[C.dst]===w)}return{from:w,to:$,at:[u.from,u.to],say:u.say,flows:M.map((C)=>C.id)}},p=t.path||{title:"",steps:[]},g={title:p.title,steps:p.steps.map((u)=>({...l(u),waitsFor:u.waitsFor||null}))};for(let u of g.steps)for(let w of u.flows)d[w].critical=!0;let f=(t.stories||[]).map((u)=>({id:u.id,label:u.label,title:u.title||u.label,tone:u.tone||null,steps:u.steps.map((w)=>({...l(w),stop:w.mark==="stop",risk:w.mark==="risk"}))})),b=(u)=>{let w=new Map;return u.forEach(($,M)=>{for(let C of $.flows)if(!w.has(C))w.set(C,M+1)}),w},h={"":b(g.steps)};for(let u of f)h[u.id]=b(u.steps);let r=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((u)=>({id:u.id,scope:u.kind||"zone",label:u.label,parent:u.in||null})),blocks:a,parts:n,items:s,owner:e,flows:d,links:c.map(({key:u,...w})=>w),spine:g,paths:f,walks:h,callouts:(t.notes||[]).map((u)=>u.link?{block:null,link:[u.link.from,u.link.to],text:u.text,source:null}:{block:e[u.on],text:u.text,source:u.on}),lanes:[r.main||je[0],r.background||je[1],r.control||je[2]],start:t.start||null}}var On=0;class Ne{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=gn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++On,this.st={layout:null,stack:!1,cols:0,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Bn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((a)=>{this.markReady=a}),this.interactions(),De.add(this),Ln(),this.ro=new ResizeObserver(()=>{let a=this.canvas.getBoundingClientRect(),o=`${Math.round(a.width)}x${s.dialog?Math.round(a.height):0}`;if(o===this.sized)return;this.sized=o,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),Rn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.canvas.scrollTop=0,this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=ge(t.blocks),this.F=ge(t.frames),this.P=ge(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return vn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(me.has(t.kind))return as[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return me.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=kn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(ht(t.name,this.ty.name)+e.g,this.o.compact?0:ht(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>ht(s,this.ty.name)))+e.g+e.l+e.r+4}blockFooter(t,e){if(this.o.compact)return{pills:[],logOff:null,h:this.unbuilt(t)?26:0};let s=this.tagOf(t),n=[...s?[{text:s,cls:"",w:this.pillW(s)}]:[],...this.unbuilt(t)?[{text:t.status,cls:"warn",w:this.pillW(t.status)}]:[]],a=[];for(let m of n){let l=a[a.length-1];if(l&&l.w+6+m.w<=e)l.items.push({...m,dx:l.w+6}),l.w+=6+m.w;else a.push({w:m.w,items:[{...m,dx:0}]})}let o=t.kind==="log";if(!a.length)return{pills:[],logOff:o?15:null,h:o?26:0};let i=a.flatMap((m,l)=>m.items.map((p)=>({text:p.text,cls:p.cls,dx:p.dx,off:19+(a.length-1-l)*22}))),d=26+(a.length-1)*22;if(!o||a[a.length-1].w+8+68<=e)return{pills:i,logOff:o?15:null,h:d};let c=34+(a.length-1)*22;return{pills:i,logOff:c,h:c+8}}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,a=pt(t.name,n-s.g,this.ty.name),o=this.o.compact?[]:pt(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.blockFooter(t,n),d=this.o.compact?[]:this.stripOf(t),c=this.o.compact?[]:this.heapOf(t).map((l)=>{let p=this.shapeOf(l);return{m:l,lines:pt(p&&p.role?p.role:this.labelOf(l),e-76,this.T.heap)}}),m=c.reduce((l,p)=>l+Math.max(46,p.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:a,role:o,foot:i,strip:d,heaps:c,h:s.t+a.length*this.ty.name.lh+4+o.length*this.T.role.lh+(d.length?44:0)+(m?m+6:0)+i.h+s.b}}heapOf(t){return is.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!is.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,a)=>a===e.path.findIndex((o)=>e.depth[o]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((a,o)=>{if(a.from===a.to){s.push(o);return}let i=this.linkFor(a.from,a.to,!0);if(i>=0){(e[i]=e[i]||[]).push(o);return}let d=this.linkFor(a.to,a.from,!0);if(d>=0){n.push({i:o,link:d});return}s.push(o)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,a=(i,d)=>{let c=n.map((m,l)=>m.from===i&&m.to===d?l:-1).filter((m)=>m>=0);return c.find((m)=>n[m].kind==="sync")??c[0]??-1},o=a(t,e);return o>=0||s?o:a(e,t)}rowsOf(t,e,s,n=!1){let a=this.frameW(),o=n||!s&&this.st.stack&&a>0&&a<460,i=s||(o?Math.min(this.L.labelW,92):this.L.labelW),d=t.map((c)=>{let m=c.text?Sn(c.text,i,e,o):[],l=(m.length?Math.max(...m.map((p)=>ht(p,e))):0)+(c.n!=null?28:0);return{...c,lines:m,w:l,h:Math.max(c.n!=null?22:0,m.length*e.lh)}});return{rows:d,w:Math.max(...d.map((c)=>c.w))+8,h:d.reduce((c,m)=>c+m.h,0)+(d.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((S,T)=>{for(let E of[S.from,S.to])if(!Object.hasOwn(n,E))n[E]=T});let a={};t.links.forEach((S,T)=>{for(let E of[S.from,S.to])if(!Object.hasOwn(a,E))a[E]=T});let o=new Set(Object.keys(n)),i=t.spine.steps.length>0,d=(S)=>t.links.filter((T)=>T.from===S||T.to===S).map((T)=>T.from===S?T.to:T.from),c={};for(let S of t.blocks){let T=t.links.filter((E)=>E.from===S.id||E.to===S.id);if(S.lane)c[S.id]=bn[S.lane];else if(o.has(S.id)||T.some((E)=>E.kind==="sync"&&o.has(E.from===S.id?E.to:E.from)))c[S.id]=0;else if(T.length&&T.every((E)=>E.kind==="control")||S.medium==="keys")c[S.id]=2;else c[S.id]=i?1:0}let m=(S)=>{let T=S.frame&&this.F[S.frame];return!T?null:T.scope==="process"?T.parent:T.id},l=[],p=null;for(let S of t.blocks){let T=m(S);if(!T){if(!p)p={id:null,list:[]},l.push(p);p.list.push(S);continue}p=null;let E=l.find((A)=>A.id===T);if(!E)E={id:T,list:[]},l.push(E);E.list.push(S)}let g=(S)=>Math.min(99,...S.map((T)=>n[T.id]??99)),f=!e&&this.st.cols>0?this.st.cols:0,b={},h={},r=0,u=0;for(let S of l){let T=S.id&&this.F[S.id],E=T&&T.scope==="machine"?[...t.frames.filter((Y)=>Y.scope==="process"&&Y.parent===T.id).map((Y,X)=>({list:S.list.filter((q)=>q.frame===Y.id),i:X})).filter((Y)=>Y.list.length).sort((Y,X)=>g(Y.list)-g(X.list)||Y.i-X.i).map((Y)=>Y.list),S.list.filter((Y)=>Y.frame===T.id)].filter((Y)=>Y.length):[S.list],A=[],I=0;for(let Y of E){let X={},q=new Set;for(let H of[0,1,2]){let U=0;for(let Z of Y.filter((nt)=>c[nt.id]===H)){let nt=d(Z.id).filter((Tt)=>Object.hasOwn(X,Tt)).map((Tt)=>X[Tt]),xt=H===0||!nt.length?U:Math.min(...nt),Lt=xt;for(let Tt=0;Tt<99;Tt++){let ee=[xt+Tt,xt-Tt].find((ss)=>ss>=0&&!q.has(`${H},${ss}`));if(ee!=null){Lt=ee;break}}q.add(`${H},${Lt}`),X[Z.id]=Lt,U=Lt+1}}let _=Math.max(...Object.values(X))+1;A.push({list:Y,rel:X,off:I,width:_}),I+=_}if(f&&S.id&&r>0&&r+I>f)u+=1,r=0;for(let{list:Y,rel:X,off:q}of A)for(let _ of Y){let H=r+q+X[_.id];if(f&&!S.id)h[_.id]=u+Math.floor(H/f),b[_.id]=H%f;else h[_.id]=u,b[_.id]=H}if(f&&!S.id)u+=Math.floor((r+I)/f),r=(r+I)%f;else r+=I}let w={};for(let S of t.blocks)w[S.id]=e?[c[S.id]&&!this.st.stack?1:0,b[S.id]]:[b[S.id],(h[S.id]||0)*3+c[S.id]];let $=(S)=>{let T=[...new Set(t.blocks.map((E)=>w[E.id][S]))].sort((E,A)=>E-A);return Object.fromEntries(T.map((E,A)=>[E,A]))},M=$(0),C=$(1),B={},z={};for(let S of t.blocks)B[S.id]=M[w[S.id][0]],z[S.id]=C[w[S.id][1]];let x=Object.keys(M).length,k=Object.keys(C).length,v=Object.fromEntries(Object.entries(C).map(([S,T])=>[T,Number(S)])),R=Object.fromEntries(Object.entries(M).map(([S,T])=>[T,Number(S)])),O=(S)=>[c[S],n[S]??99,a[S]??99,this.K[S].index],P=(S,T)=>{let E=O(S),A=O(T);for(let I=0;I<E.length;I++)if(E[I]!==A[I])return E[I]-A[I];return 0},W={};for(let S of t.blocks)(W[`${B[S.id]},${z[S.id]}`]=W[`${B[S.id]},${z[S.id]}`]||[]).push(S.id);for(let S of Object.keys(W))W[S].sort(P);let D=Array(x).fill(e?this.L.phone:this.L.minW);for(let S of t.blocks)D[B[S.id]]=Math.max(D[B[S.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(S))),Math.ceil(this.wordW(S)));let N={},V={};for(let S of t.blocks)N[S.id]=this.blockText(S,D[B[S.id]]),V[S.id]=N[S.id].h;this.SM=this.spineMap();let j=(S,T)=>{let E=null;return t.links.forEach((A,I)=>{if(A.from===S&&A.to===T||A.from===T&&A.to===S){let Y=this.linkLabel(I);if(Y)E=!E||Y.w>E.w?Y:E}}),E},tt=(S,T)=>{let E=null;for(let A of this.SM.rails){let I=t.links[A.link];if(I.from===S&&I.to===T||I.from===T&&I.to===S){let Y=this.rowsOf([{n:A.i,text:t.spine.steps[A.i].say,tone:"marker"}],this.T.step);E=!E||Y.w>E.w?Y:E}}return E},[ut,Rt]=e?this.L.phoneGutter:this.L.gutter,$t=Array(Math.max(0,x-1)).fill(ut),ct=Array(Math.max(0,k-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),at={},Mt=(S)=>{let T=S.frame&&this.F[S.frame];return!T?[]:T.parent?[T.id,T.parent]:[T.id]},St=(S,T)=>{let E=Mt(S),A=Mt(T);return(E.filter((I)=>!A.includes(I)).length+A.filter((I)=>!E.includes(I)).length)*this.L.frame},Ht=(S,T)=>t.links.some((E,A)=>(E.from===S&&E.to===T||E.from===T&&E.to===S)&&[...this.SM.on[A]||[],...this.SM.rails.filter((I)=>I.link===A).map((I)=>I.i)].some((I)=>t.spine.steps[I].waitsFor));if(!s)for(let S of t.blocks)for(let T of t.blocks){if(S.id>=T.id)continue;let E=j(S.id,T.id),A=tt(S.id,T.id);if(!E&&!A)continue;let I=Math.max(E?E.w:0,A?A.w:0),Y=Math.max(E?E.h:0,A?A.h:0),X=St(S,T)+(Ht(S.id,T.id)?36:0);if(z[S.id]===z[T.id]&&Math.abs(B[S.id]-B[T.id])===1){let q=Math.min(B[S.id],B[T.id]);$t[q]=mt(Math.max($t[q],I+18+X),ut,Rt+X)}if(B[S.id]===B[T.id]&&Math.abs(z[S.id]-z[T.id])===1){let q=Math.min(z[S.id],z[T.id]);ct[q]=mt(Math.max(ct[q],Y+20+X),ct[q],130+X)}if(B[S.id]===B[T.id]&&z[S.id]===z[T.id]){let q=W[`${B[S.id]},${z[S.id]}`],_=q.indexOf(S.id),H=q.indexOf(T.id);if(Math.abs(_-H)===1)at[q[Math.max(_,H)]]=Math.max(at[q[Math.max(_,H)]]||0,Y+16)}}if(!s)for(let S of this.SM.free){let T=t.spine.steps[S];if(!T.waitsFor)continue;if(z[T.from]===z[T.to]&&Math.abs(B[T.from]-B[T.to])===1){let E=Math.min(B[T.from],B[T.to]);$t[E]=Math.max($t[E],(this.waitSize(T.waitsFor,80).w+14)/0.7)}if(B[T.from]===B[T.to]&&Math.abs(z[T.from]-z[T.to])===1){let E=Math.min(z[T.from],z[T.to]);ct[E]=Math.max(ct[E],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let lt=this.frameW(),Gt=!s&&this.st.stack&&lt>0&&lt<460,oe=Gt||!s&&this.st.cols>0;if(Gt){if(x===1){let E=[];for(let H=0;H<k;H++)for(let U of W[`0,${H}`]||[])E.push({id:U,j:H});let A=Object.fromEntries(E.map((H,U)=>[H.id,U])),I=Array(Math.max(0,E.length-1)).fill(0),Y=Array(Math.max(0,E.length-1)).fill(0),X=(H,U,Z)=>{if(!Z||A[H]==null||A[U]==null)return;for(let nt=Math.min(A[H],A[U]);nt<Math.max(A[H],A[U]);nt++)I[nt]=Math.max(I[nt],Z)},q=(H)=>this.rowsOf(H,this.T.step).h,_=(H,U)=>{if(H.from!==H.to||A[H.from]==null||A[H.from]>=Y.length)return;Y[A[H.from]]=Math.max(Y[A[H.from]],q([{n:U,text:H.say,tone:H.risk?"red":H.stop?"ink2":"marker"}]))};t.links.forEach((H,U)=>X(H.from,H.to,this.linkLabel(U)?.h||0));for(let H of this.SM.rails){let U=t.links[H.link];X(U.from,U.to,q([{n:H.i,text:t.spine.steps[H.i].say,tone:"marker"}]))}this.SM.free.forEach((H)=>_(t.spine.steps[H],H));for(let H of t.paths){let U={};H.steps.forEach((Z,nt)=>{if(Z.from===Z.to){_(Z,nt);return}let xt=this.linkFor(Z.from,Z.to),Lt=xt>=0?`${xt}:${t.links[xt].from===Z.from?"f":"r"}`:`l:${nt}`;(U[Lt]=U[Lt]||{a:Z.from,b:Z.to,rows:[]}).rows.push({n:nt,text:Z.say,tone:Z.risk?"red":Z.stop?"ink2":"marker"})});for(let Z of Object.values(U))X(Z.a,Z.b,q(Z.rows))}for(let H=0;H<E.length-1;H++){let U=E[H],Z=E[H+1],nt=Math.max(I[H]?I[H]+(U.j===Z.j?20:24):0,Y[H]?Y[H]+26:0);if(!nt)continue;if(U.j===Z.j)at[Z.id]=Math.max(at[Z.id]||0,nt);else ct[U.j]=Math.max(ct[U.j],nt)}}else{let E=Math.max(0,...t.links.map((A,I)=>this.linkLabel(I)?.h||0));if(E)for(let A=0;A<ct.length;A++)ct[A]=Math.max(ct[A],E+24)}let S=Math.min(this.L.labelW,Math.max(68,lt-D[0]-88)),T=Math.max(68,Math.floor(Math.min(D[0],lt-8)-36));for(let E of t.paths){let A={},I={},Y={},X={},q=(_,H,U,Z)=>{_[H]=_[H]?{h:_[H].h+U+12,pad:Math.max(_[H].pad,Z)}:{h:U,pad:Z}};E.steps.forEach((_)=>{if(_.from===_.to)return;let H=this.linkFor(_.from,_.to);if(H>=0)(A[H]=A[H]||new Set).add(t.links[H].from===_.from?"f":"r")}),E.steps.forEach((_,H)=>{if(_.from===_.to){if(lt-D[0]>=150)return;let nt=z[_.from];if(nt==null)return;let xt=this.rowsOf([{n:H,text:_.say,tone:_.risk?"red":_.stop?"ink2":"marker"}],this.T.step,T,!0).h,Lt=W[`${B[_.from]},${nt}`],Tt=Lt.indexOf(_.from),ee=34+(this.K[_.from].badges.length?14:0);if(Tt>0)q(X,_.from,xt,ee);else if(nt>0)q(Y,nt-1,xt,ee);else if(Lt.length>1)q(X,Lt[1],xt,ee);else if(ct.length)q(Y,0,xt,ee);return}let U=this.linkFor(_.from,_.to),Z=U>=0?A[U].size>1?`${U}:${t.links[U].from===_.from?"f":"r"}`:String(U):`loose:${H}`;(I[Z]=I[Z]||{from:_.from,to:_.to,rows:[]}).rows.push({n:H,text:_.say,tone:_.risk?"red":_.stop?"ink2":"marker"})});for(let _ of Object.values(I)){let H=this.rowsOf(_.rows,this.T.step,S,!0).h,U=z[_.from],Z=z[_.to];if(U==null||Z==null)continue;if(U===Z){let nt=W[`${B[_.from]},${U}`],xt=nt.indexOf(_.from),Lt=nt.indexOf(_.to);if(Math.abs(xt-Lt)===1){let Tt=nt[Math.max(xt,Lt)];q(X,Tt,H,24+(this.K[Tt].badges.length?14:0))}}else if(Math.abs(U-Z)===1){let nt=Math.min(U,Z),xt=U<Z?_.to:_.from;q(Y,nt,H,28+(this.K[xt].badges.length?14:0))}else{let nt=Math.min(U,Z);ct[nt]=Math.max(ct[nt],Math.min(H+24,120))}}for(let[_,{h:H,pad:U}]of Object.entries(X))at[_]=Math.max(at[_]||0,H+U);for(let[_,{h:H,pad:U}]of Object.entries(Y))ct[_]=Math.max(ct[_],H+U)}}let Wt={};if(oe)(t.callouts||[]).forEach((S,T)=>{if(S.link||!S.block||B[S.block]==null)return;let E=D[B[S.block]],A=Math.max(96,(lt?Math.min(E,lt-24):E)-24),I=pt(S.text,A,this.T.note),Y=Math.max(...I.map((q)=>ht(q,this.T.note)))+24,X=I.length*this.T.note.lh+18;(Wt[S.block]=Wt[S.block]||[]).push({ci:T,c:S,lines:I,w:Y,h:X})});let Pt=(S)=>Wt[S]?Wt[S].reduce((T,E)=>T+E.h+10,0):0;for(let S of Object.values(W))for(let T=1;T<S.length;T++){let E=Pt(S[T-1]);if(E)at[S[T]]=E+(at[S[T]]?Math.max(18,at[S[T]]+(this.K[S[T]].badges.length?14:0)):18)}let Ct=(S,T)=>T===0?0:Math.max(this.L.stack,at[S]||0),Ft=(S)=>S.reduce((T,E,A)=>T+V[E]+Ct(E,A),0),_t={};for(let S of Object.values(W)){let T=0;S.forEach((E,A)=>{T+=Ct(E,A),_t[E]=T,T+=V[E]})}for(let S of Object.values(W)){let T=S[0];if(this.K[T].kind!=="service")continue;let E=d(T).filter((A)=>z[A]===z[T]&&B[A]!==B[T]&&this.K[W[`${B[A]},${z[A]}`][0]].kind!=="service").map((A)=>_t[A]+Math.min(V[A],80));V[T]=Math.max(V[T],...E)}let Dt=Array(k).fill(0),Bt=Array(k).fill(0);for(let[S,T]of Object.entries(W)){let E=Number(S.split(",")[1]),A=Ft(T);Dt[E]=Math.max(Dt[E],A),Bt[E]=Math.max(Bt[E],A+Pt(T[T.length-1]))}let At=i&&!s&&new Set(Object.values(e?R:v).map((S)=>S%3)).size>1,Qt=this.L.margin+(!e&&At?this.L.lane:0),qt=[],Zt=Qt;for(let S=0;S<x;S++)qt[S]=Zt,Zt+=D[S]+(S<x-1?$t[S]:0);let Kt=Zt,fe=Kt-Qt,ze=lt?Math.min(Math.max(fe,300),Math.max(60,lt-6)):Math.max(fe,300),Nt=s?[]:pt(t.thesis,ze,this.ty.thesis),It=this.L.margin,Xt=It+Nt.length*this.ty.thesis.lh,Jt=Xt+(s?14:e&&At?64:62),L=[],F=Jt;for(let S=0;S<k;S++)L[S]=F,F+=Bt[S]+(S<k-1?ct[S]:0);let G=F,Q={};for(let[S,T]of Object.entries(W)){let[E,A]=S.split(",").map(Number),I=L[A];T.forEach((Y,X)=>{I+=Ct(Y,X),Q[Y]={x:qt[E],y:I,w:D[E],h:V[Y]},I+=V[Y]})}let K=new Map,et={};for(let[S,T]of Object.entries(Wt)){let E=Q[S];if(!E)continue;let A=E.y+E.h+10;for(let I of T){let Y={x:E.x+Math.max(0,(E.w-I.w)/2),y:A,w:I.w,h:I.h},X=rt(Y,4);K.set(I.ci,{r:X,inner:Y,lines:I.lines,text:I.c.text}),et[`__note_${I.ci}`]=X,A+=I.h+10}}let st=(S,T)=>{let E=S.map((q)=>Q[q]),A=Math.min(...E.map((q)=>q.x)),I=Math.min(...E.map((q)=>q.y)),Y=Math.max(...E.map((q)=>q.x+q.w)),X=Math.max(...S.map((q)=>Q[q].y+Q[q].h+Math.max(this.sil(this.K[q])==="chip"?8:0,Pt(q))));return{x:A-T,y:I-T,w:Y-A+T*2,h:X-I+T*2}},it=(S)=>{let T=Math.min(...S.map((A)=>A.x)),E=Math.min(...S.map((A)=>A.y));return{x:T,y:E,w:Math.max(...S.map((A)=>A.x+A.w))-T,h:Math.max(...S.map((A)=>A.y+A.h))-E}},dt=[],bt={};for(let S of t.frames){if(S.scope==="machine")continue;let T=t.blocks.filter((A)=>A.frame===S.id).map((A)=>A.id);if(!T.length)continue;let E=st(T,this.L.frame);if(S.scope==="process")bt[S.id]=E;dt.push({f:S,rect:E})}for(let S of t.frames.filter((T)=>T.scope==="machine")){let T=t.blocks.filter((A)=>A.frame===S.id).map((A)=>A.id),E=[...T.length?[st(T,this.L.frame)]:[],...t.frames.filter((A)=>A.parent===S.id&&bt[A.id]).map((A)=>rt(bt[A.id],this.L.inset))];if(E.length)dt.push({f:S,rect:it(E)})}dt.sort((S,T)=>(S.f.scope==="machine"?0:1)-(T.f.scope==="machine"?0:1));let kt=Nt.length?Math.max(...Nt.map((S)=>ht(S,this.ty.thesis)))+6:0,Ot=[...t.blocks.map((S)=>rt(Q[S.id],S.critical&&!s?14:2)),...Object.values(et),...t.blocks.map((S)=>this.marksZone(S.id,Q[S.id])).filter(Boolean),...kt?[{x:Qt,y:It,w:kt,h:Xt-It+8}]:[]],te=[...Ot];for(let S of dt){let T=ht(S.f.label,this.ty.frame)+10,E=this.ty.frame.lh+2,A=S.rect,I={x:A.x+14,y:A.y-E/2,w:T,h:E},Y={x:A.x+14,y:A.y+A.h-E/2,w:T,h:E},X=S.f.scope==="process"?[Y,{...Y,x:A.x+A.w-14-T},I]:[I,{...I,x:A.x+A.w-14-T}],q=(U)=>te.filter((Z)=>Ee(rt(U,2),Z)),_=(U)=>!q(U).length,H=X.find(_);if(!H&&S.f.scope!=="process"){let U={...I,y:Math.min(...q(I).map((nt)=>nt.y))-E-3},Z=U.y+E/2;if(A.y-Z<=40&&_(U))H=U,S.rect={...A,y:Z,h:A.h+A.y-Z}}if(!H&&s){S.label=null;continue}if(!H)H=[...X,Y,{...Y,x:A.x+A.w-14-T}].map((U)=>[U,te.reduce((Z,nt)=>Z+Ee(U,nt),0)]).sort((U,Z)=>U[1]-Z[1])[0][0];S.label=H,te.push(rt(H,3))}let $e=[];if(At&&e)for(let S=0;S<x;S++){let T=t.blocks.filter((A)=>B[A.id]===S).map((A)=>c[A.id]),E=R[S]===0?t.lanes[0]:T.every((A)=>A===2)?t.lanes[2]:t.lanes[1];$e.push({text:E,x:qt[S],y:Jt-40,w:D[S],vertical:!1})}else if(At)for(let S=0;S<k;S++)$e.push({text:t.lanes[v[S]%3],x:this.L.margin-6,y:L[S],h:Dt[S],vertical:!0});let Me=[...Object.values(Q),...Object.values(et),...dt.flatMap((S)=>S.label?[S.rect,S.label]:[S.rect]),...Nt.length?[{x:Qt,y:It,w:Math.max(fe,kt),h:Xt-It}]:[]],Se=it(Me),ae=this.st.stack&&x===1?22:40,ie=[qt[0]-ae,...qt.slice(0,-1).map((S,T)=>S+D[T]+$t[T]/2),Kt+ae],re=[Jt-26,...L.slice(0,-1).map((S,T)=>S+Bt[T]+ct[T]/2),G+40];return{box:Q,text:N,frames:dt,lanes:$e,thesis:{x:Qt,y:It,lines:Nt,w:kt},vg:ie,hg:re,ext:Se,colX:qt,colW:D,rowY:L,rowH:Dt,gx:B,gy:z,col:b,fixed:Ot,noteSpots:K,noteObs:et}}route(){let t=this.G,e=this.B,s=cs({...t.box,...t.noteObs},t.vg,t.hg,t.frames.map((g)=>g.label).filter(Boolean)),n=this.st.stack&&t.colX.length===1?t.vg[t.vg.length-1]:null,a=n==null?null:new Set((e.callouts||[]).filter((g)=>g.link).map((g)=>{let[f,b]=g.link.map((h)=>e.owner[h]);return e.links.findIndex((h)=>h.from===f&&h.to===b||h.from===b&&h.to===f)}).filter((g)=>g>=0)),o=n==null?null:new Set(e.paths.flatMap((g)=>g.steps.filter((f)=>f.from!==f.to).map((f)=>this.linkFor(f.from,f.to))).filter((g)=>g>=0)),i=e.links.map((g,f)=>f).sort((g,f)=>(this.SM.on[f]?1:0)-(this.SM.on[g]?1:0)||(this.rec.has(g)?1:0)-(this.rec.has(f)?1:0)||(e.links[g].kind==="sync"?0:1)-(e.links[f].kind==="sync"?0:1)||g-f),d=[],c=[],m={};for(let g of i){let f=e.links[g],b=!this.SM.on[g]&&(a?.has(g)||o?.has(g))?n:null,h=s(f.from,f.to,d,b,a?.has(g)?200:40),r=[f.from,f.to].sort().join("|"),u=m[r]=(m[r]||0)+1;if(u>1&&h.straight){let w=(u%2===0?1:-1)*Math.ceil((u-1)/2)*10,$=h.pts[0][1]===h.pts[1][1]?1:0;for(let M of h.pts)M[$]+=w}c[g]=h,d.push(h.pts)}Pe(c),this.spread(c);let l=[...c.filter(Boolean).map((g)=>g.pts),...this.SM.rails.map((g)=>ce([...c[g.link].pts].reverse(),-13))],p=(g)=>l.some((f)=>this.crossesRect(f,rt(g,3)));for(let g of t.frames){let f=g.label;if(!f||!p(f))continue;let b=[...t.fixed,...t.frames.filter((w)=>w!==g&&w.label).map((w)=>rt(w.label,3))],h=(w)=>!p(w)&&b.every(($)=>!Ee(w,$)),u=[...new Set([f.y,g.rect.y-f.h/2,g.rect.y+g.rect.h-f.h/2])].flatMap((w)=>Array.from({length:Math.max(0,Math.floor((g.rect.w-f.w-28)/12)+1)},($,M)=>({...f,x:g.rect.x+14+M*12,y:w}))).find(h);if(u)Object.assign(f,u)}this.go=s,this.taken=d,this.routes=c}spread(t){let e=new Map,s=this.B;t.forEach((a,o)=>{if(!a||a.loose)return;let i=s.links[o];[[0,i.from],[a.pts.length-1,i.to]].forEach(([d,c])=>{let m=a.pts[d],l=this.G.box[c],p=Math.abs(m[0]-l.x)<1?"l":Math.abs(m[0]-l.x-l.w)<1?"r":Math.abs(m[1]-l.y)<1?"t":"b",g=`${c}:${p}`;if(!e.has(g))e.set(g,[]);e.get(g).push({r:a,pi:d,ax:p==="l"||p==="r"?1:0,bx:l})})});let n=(a,o)=>{if(a.r.straight)for(let i of a.r.pts)i[a.ax]+=o;else{a.r.pts[a.pi][a.ax]+=o;let i=a.pi===0?1:a.pi-1;a.r.pts[i][a.ax]+=o}};for(let a of e.values()){if(a.length<2)continue;a.sort((o,i)=>o.r.pts[o.pi][o.ax]-i.r.pts[i.pi][i.ax]);for(let o=1;o<a.length;o++){let i=a[o-1].r.pts[a[o-1].pi][a[o-1].ax],d=a[o],c=d.r.pts[d.pi][d.ax];if(c-i>=16)continue;let m=d.ax===1?d.bx.y+d.bx.h-8:d.bx.x+d.bx.w-8;n(d,Math.min(i+16,m)-c)}}for(let[a,o]of e){if(!a.endsWith(":t"))continue;let i=o[0].bx,d=this.marksZone(a.slice(0,-2),i);if(!d)continue;let c=d.x-10;for(let m of[...o].sort((l,p)=>p.r.pts[p.pi][0]-l.r.pts[l.pi][0])){let l=m.r.pts[m.pi][0];if(l<=c){c=l-16;continue}if(c<i.x+8)break;n(m,c-l),c-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>rt(s,3));for(let s of Object.values(t.noteObs||{}))e.push(rt(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,a]=t[s],[o,i]=t[s+1];if(Math.max(n,o)>e.x&&Math.min(n,o)<e.x+e.w&&Math.max(a,i)>e.y&&Math.min(a,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[a,o]of Object.entries(e||{}))if(o!=null)n.setAttribute(a,o);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,a,o,i){let d=this.el("text",{x:e,y:s,"font-size":a.size,"font-weight":a.weight,class:`${a.sans?"t-sans ":""}${o||""}`,"text-anchor":i||"start"},t);return n.forEach((c,m)=>{let l=this.el("tspan",{x:e,dy:m===0?0:a.lh},d);l.textContent=c}),d}render(){this.G=this.arrange(),this.route();let t=this.G;if(this.band=this.frameBand(),this.band&&t.thesis.lines.length)t.thesis.x=mt(t.thesis.x,this.band.x0,Math.max(this.band.x0,this.band.x1-t.thesis.w)),t.ext=this.union([...Object.values(t.box),...Object.values(t.noteObs),...t.frames.flatMap((o)=>o.label?[o.rect,o.label]:[o.rect]),{x:t.thesis.x,y:t.thesis.y,w:t.thesis.w,h:t.thesis.lines.length*this.ty.thesis.lh}]);this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let a=this.el("g",{class:"overview"},this.svg);this.layers={ov:a,frames:this.el("g",{},a),lanes:this.el("g",{class:"lanes"},a),links:this.el("g",{},a),captions:this.el("g",{},a),spineRing:this.el("g",{class:"spine"},a),pathRing:this.el("g",{},a),blocks:this.el("g",{},a),spine:this.el("g",{class:"spine"},a),labels:this.el("g",{},a),notes:this.el("g",{},a),path:this.el("g",{class:"pathlayer"},a),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let o of this.B.blocks)this.drawBlock(o);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,a)=>{if(n&&!this.rec.has(a))for(let[o,i]of n.pts)t.push({x:o-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=yt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((a)=>ht(a,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=xn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=yt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let a=t.label;if(a)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),a.x+5,a.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),a=ht(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],o=this.text(this.layers.lanes,t.x,s,a,this.T.lane,"t-caps t-ink3","middle");o.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),o.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(p,g,f)=>this.R(p,g,f),s=(p)=>this.O(p);return{gear:(p,g,f,b)=>{e("k-ink2",t.circle(g,f,b*2,s({strokeWidth:1.6})),p),e("k-ink2",t.circle(g,f,b*0.8,s({strokeWidth:1.3})),p);for(let h=0;h<8;h++){let r=h*Math.PI/4;e("k-ink2",t.line(g+Math.cos(r)*b,f+Math.sin(r)*b,g+Math.cos(r)*(b+4),f+Math.sin(r)*(b+4),s({strokeWidth:2,roughness:0.6})),p)}},person:(p,g,f,b,h)=>{let r=h||"k-ink2";e(r,t.circle(g,f,16*b,s({strokeWidth:1.6})),p),e(r,t.line(g,f+8*b,g,f+30*b,s({strokeWidth:1.6})),p),e(r,t.line(g-11*b,f+16*b,g+11*b,f+16*b,s({strokeWidth:1.6})),p),e(r,t.line(g,f+30*b,g-9*b,f+44*b,s({strokeWidth:1.6})),p),e(r,t.line(g,f+30*b,g+9*b,f+44*b,s({strokeWidth:1.6})),p)},key:(p,g,f,b,h)=>{let r=h||"k-ink2";e(r,t.circle(g,f,34*b,s({strokeWidth:1.8})),p),e(r,t.circle(g,f,10*b,s({strokeWidth:1.4})),p),e(r,t.line(g+17*b,f,g+78*b,f,s({strokeWidth:2})),p),e(r,t.line(g+60*b,f,g+60*b,f+13*b,s({strokeWidth:2})),p),e(r,t.line(g+72*b,f,g+72*b,f+10*b,s({strokeWidth:2})),p)},cycle:(p,g,f,b,h,r)=>{let u=h||"k-ink2",w=r||1.8,$=-0.3,M=Math.PI*1.65,C=(R)=>[g+Math.cos(R)*b,f+Math.sin(R)*b],[B,z]=C(-0.3),[x,k]=C(M);e(u,t.path(`M ${B} ${z} A ${b} ${b} 0 1 1 ${x} ${k}`,s({strokeWidth:w})),p);let v=Math.atan2(Math.cos(M),-Math.sin(M));e(u,t.line(x,k,x-Math.cos(v-0.5)*7,k-Math.sin(v-0.5)*7,s({strokeWidth:w})),p),e(u,t.line(x,k,x-Math.cos(v+0.5)*7,k-Math.sin(v+0.5)*7,s({strokeWidth:w})),p)},plug:(p,g,f)=>{e("k-ink2",t.rectangle(g-8,f-4,16,12,s({strokeWidth:1.6})),p),e("k-ink2",t.line(g-4,f-4,g-4,f-11,s({strokeWidth:1.8})),p),e("k-ink2",t.line(g+4,f-4,g+4,f-11,s({strokeWidth:1.8})),p),e("k-ink2",t.line(g,f+8,g,f+14,s({strokeWidth:1.6})),p)},shield:(p,g,f)=>e("k-ink2",t.path(`M ${g} ${f-9} L ${g+8} ${f-6} L ${g+7} ${f+3} Q ${g+4} ${f+8} ${g} ${f+10} Q ${g-4} ${f+8} ${g-7} ${f+3} L ${g-8} ${f-6} Z`,s({strokeWidth:1.5})),p),prompt:(p,g,f)=>{e("k-ink2",t.linearPath([[g-7,f-5],[g-1,f],[g-7,f+5]],s({strokeWidth:1.6})),p),e("k-ink2",t.line(g+1,f+6,g+8,f+6,s({strokeWidth:1.6})),p)},sheet:(p,g,f)=>{e("k-ink2",t.polygon([[g-7,f-9],[g+3,f-9],[g+7,f-5],[g+7,f+9],[g-7,f+9]],s({strokeWidth:1.4})),p)}}}glyph(t,e,s,n,a,o){let i=this.rc,d=o||"k-ink2",c=a/44,m=Math.max(1.1,1.7*Math.min(1,c*1.15)),l=(x)=>this.O({strokeWidth:m,roughness:0.7,bowing:0.6,...x}),p=(x)=>s+x*c,g=(x)=>n+x*c,f=(x)=>this.R(d,x,e),b=(x,k,v,R,O)=>f(i.line(p(x),g(k),p(v),g(R),l(O))),h=(x,k)=>f(i.linearPath(x.map(([v,R])=>[p(v),g(R)]),l(k))),r=(x,k)=>f(i.polygon(x.map(([v,R])=>[p(v),g(R)]),l(k))),u=(x,k,v,R)=>f(i.circle(p(x),g(k),v*c,l(R))),w=(x,k,v,R,O)=>f(i.rectangle(p(x),g(k),v*c,R*c,l(O))),$=(x,k,v,R,O)=>f(i.ellipse(p(x),g(k),v*c,R*c,l(O))),M=(x,k)=>f(i.path(x.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,(v,R,O)=>`${p(+R)} ${g(+O)}`),l(k))),C=(x,k,v)=>{h([[x-Math.cos(v-0.55)*6,k-Math.sin(v-0.55)*6],[x,k],[x-Math.cos(v+0.55)*6,k-Math.sin(v+0.55)*6]])},B=(x,k,v,R)=>{b(x,k,v,R),C(v,R,Math.atan2(R-k,v-x))},z={relay:()=>{b(-20,-7,20,-7),b(-20,7,20,7),B(-14,-1,10,-1),B(14,13,-10,13),h([[-20,-15],[-20,15]]),h([[20,-15],[20,15]])},gate:()=>{b(-20,20,20,20),b(0,2,0,20,{strokeWidth:m*1.4}),u(0,-2,9),b(4,-2,22,-2),b(-2,2,-11,17),b(-2,-6,-11,-21),w(-6,16,12,4)},router:()=>{b(-21,0,-6,0),B(-6,0,18,-15),B(-6,0,20,0),B(-6,0,18,15),u(-6,0,5)},guard:()=>{r([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),h([[-7,0],[-2,6],[8,-7]],{strokeWidth:m*1.3})},queue:()=>{for(let x of[-13,0,13])b(-21,x+6,8,x+6,{strokeWidth:m*0.7}),w(-19,x-4,7,8),w(-9,x-4,7,8);b(12,-19,12,19,{strokeWidth:m*1.6}),B(13,0,22,0)},pool:()=>{w(-12,-19,30,22),w(-16,-12,30,22),w(-20,-5,30,22),u(-5,6,8),b(-5,1,-5,6),b(-5,6,-1,8)},log:()=>{for(let x=0;x<4;x++)w(-21+x*10,-3,9,12);b(19,-3,19,9,{strokeLineDash:[2,3]}),B(14,-20,14,-7)},recovery:()=>{$(0,-2,16,6),b(-8,-2,-8,8),b(8,-2,8,8),M("M -8,8 Q 0,12 8,8"),M("M 13,-14 A 18 18 0 1 1 -14,-13"),C(-14,-13,-2.3)},handoff:()=>{w(-22,-9,14,18,{strokeLineDash:[4,3]}),w(8,-9,14,18),B(-6,0,6,0),r([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{M("M -21,0 Q 0,-20 21,0"),M("M -21,0 Q 0,20 21,0"),u(0,0,13),u(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{u(-10,0,18),u(-10,0,6),b(-1,0,21,0),b(15,0,15,7),b(20,0,20,5)},budget:()=>{M("M -19,8 A 19 19 0 0 1 19,8");for(let x of[-160,-125,-90,-55,-20]){let k=x*Math.PI/180;b(Math.cos(k)*15,8+Math.sin(k)*15,Math.cos(k)*19,8+Math.sin(k)*19)}B(0,8,11,-5),b(-21,13,21,13)},timer:()=>{u(0,0,38),b(0,0,0,-12),b(0,0,9,5);for(let[x,k]of[[0,-16],[16,0],[0,16],[-16,0]])b(x*0.85,k*0.85,x,k)},uploader:()=>{M("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),B(0,20,0,-6),b(-12,20,12,20)},codec:()=>{M("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),M("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),b(-3,-3,3,-3),b(-3,4,3,4)},compactor:()=>{for(let x of[-9,0,9])b(-6,x,6,x,{strokeWidth:m*1.3});B(-21,0,-10,0),B(21,0,10,0),b(-21,-14,-21,14),b(21,-14,21,14)},sweeper:()=>{b(16,-20,-2,4,{strokeWidth:m*1.3}),r([[-2,2],[5,8],[-6,20],[-18,12]]);for(let x of[0.3,0.6])b(-2+7*x,2+6*x,-18+18*x,12+8*x);u(12,16,2.5),u(18,12,2)},cache:()=>{r([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{u(0,0,36),b(-6,-9,-6,4,{strokeWidth:m*1.5}),b(6,-9,6,4,{strokeWidth:m*1.5}),b(0,10,0,16)},ui:()=>{w(-21,-15,42,30),b(-21,-7,21,-7);for(let x=0;x<3;x++)u(-16+x*6,-11,3);w(-15,-2,14,11),b(4,0,15,0),b(4,6,12,6)},tool:()=>{w(-21,-15,42,30),h([[-13,-6],[-5,0],[-13,6]],{strokeWidth:m*1.3}),b(-1,7,11,7,{strokeWidth:m*1.3})},docs:()=>{r([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),h([[6,-20],[6,-11],[15,-11]]);for(let x of[-4,3,10])b(-8,x,9,x,{strokeWidth:m*0.8})},sdk:()=>{r([[-15,-6],[5,-6],[5,16],[-15,16]]),r([[-15,-6],[-6,-16],[14,-16],[5,-6]]),r([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{u(0,0,22),u(0,0,8);for(let x=0;x<8;x++){let k=x*Math.PI/4;b(Math.cos(k)*11,Math.sin(k)*11,Math.cos(k)*16,Math.sin(k)*16,{strokeWidth:m*1.4})}}};(z[t]||z.module)()}storeGlyph(t,e,s,n,a,o){let i=a/44,d={x:s-20*i,y:n-16*i,w:40*i,h:30*i},c=as[t]||"pages";if(c==="key"){this.glyph("keys",e,s,n,a,o);return}this.outline(c,e,d,{cls:o||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let a=this.rc,o=(r,u)=>this.R(r,u,e),{mini:i,cls:d,...c}=n,m=(r)=>this.O({...c,...r}),{x:l,y:p,w:g,h:f}=s,b=d||"k-ink",h=i||1;if(t==="cylinder"){let r=10*h;o(b,a.ellipse(l+g/2,p+r,g,r*2,m())),o(b,a.line(l,p+r,l,p+f-r,m())),o(b,a.line(l+g,p+r,l+g,p+f-r,m())),o(b,a.path(`M ${l} ${p+f-r} A ${g/2} ${r} 0 0 0 ${l+g} ${p+f-r}`,m()));return}if(t==="bucket"){let r=13*h,u=Math.min(16*h,g*0.08);o(b,a.ellipse(l+g/2,p+r,g,r*2,m())),o(b,a.line(l,p+r,l+u,p+f,m())),o(b,a.line(l+g,p+r,l+g-u,p+f,m())),o(b,a.path(`M ${l+u} ${p+f} Q ${l+g/2} ${p+f+9*h} ${l+g-u} ${p+f}`,m()));return}if(t==="key"||t==="external"){let r=12*h;o(b,a.path(`M ${l+r} ${p} L ${l+g-r} ${p} Q ${l+g} ${p} ${l+g} ${p+r} L ${l+g} ${p+f-r} Q ${l+g} ${p+f} ${l+g-r} ${p+f} L ${l+r} ${p+f} Q ${l} ${p+f} ${l} ${p+f-r} L ${l} ${p+r} Q ${l} ${p} ${l+r} ${p} Z`,m()));return}if(t==="page"){o(b,a.polygon([[l,p],[l+g-18,p],[l+g,p+18],[l+g,p+f],[l,p+f]],m())),o(b,a.polygon([[l+g-18,p],[l+g-18,p+18],[l+g,p+18]],m({strokeWidth:1.4})));return}if(o(b,a.rectangle(l,p,g,f,m())),t==="service")o(b,a.line(l+6,p+4,l+6,p+f-4,m({strokeWidth:1.4})));if(t==="app"){o(b,a.line(l,p+20,l+g,p+20,m({strokeWidth:1.6})));for(let r=0;r<3;r++)o("k-ink2",a.circle(l+13+r*12,p+10,6,m({strokeWidth:1.2})))}if(t==="package")o(b,a.line(l,p+14,l+g,p+14,m({strokeWidth:1.4}))),o("k-ink2",a.line(l+g/2,p,l+g/2,p+14,m({strokeWidth:1.4})));if(t==="pages")o("k-ink3",a.linearPath([[l+6,p],[l+6,p-6],[l+g+6,p-6],[l+g+6,p+f-6],[l+g,p+f-6]],m({strokeWidth:1.3})));if(t==="chip")for(let r=0;r<7;r++){let u=l+(r+0.5)*g/7;o(b,a.line(u,p+f,u,p+f+8*h,m({strokeWidth:1.8*Math.max(h,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],a=n.k,o=this.sil(t),{x:i,y:d,w:c,h:m}=s;this.seed=yt(`block-${t.id}`);let l=!!this.o.compact,p=this.el("g",{class:"block","data-block":t.id,tabindex:l?null:0,role:l?null:"button","aria-label":l?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:d-8,width:c+16,height:m+16},p);let g=this.el("g",{class:"ring"},p);this.R("k-hl",this.rc.rectangle(i-7,d-7,c+14,m+14,this.O({strokeWidth:5,roughness:1.8})),g),this.el("rect",{class:"paper",x:i+2,y:d+2,width:c-4,height:m-4,rx:6},p);let f=this.doodle(),b=this.unbuilt(t),h={strokeWidth:2.3,...b?{strokeLineDash:[9,6],roughness:1.5}:{}};if(o==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,d+m-15,c-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),p);if(this.outline(o,p,s,h),p.addEventListener("click",(w)=>{if(this.dragMoved)return;w.stopPropagation(),this.pickShape(t.id)}),p.addEventListener("keydown",(w)=>{if(w.key==="Enter"||w.key===" ")w.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:p,box:s},l){if(this.text(p,i+a.l,d+a.t+this.ty.name.size-3,n.name,this.ty.name,""),b)this.pill(p,i+a.l,d+m-a.b-19,t.status,"warn");this.drawBadges(t,p);return}if(o==="actor")f.person(p,i+c-22,d+16,0.62),this.R("k-ink2",this.rc.rectangle(i+c-44,d+22,11,19,this.O({strokeWidth:1.3})),p);if(o==="service")f.gear(p,i+c-21,d+25,7);if(o==="worker")f.cycle(p,i+c-21,d+25,8);if(o==="external")f.plug(p,i+c-21,d+25);if(o==="key")f.key(p,i+c-42,d+28,0.38);if(n.foot.logOff!=null)for(let w=0;w<4;w++)this.R("k-ink2",this.rc.rectangle(i+c-a.r-68+w*17,d+m-a.b-n.foot.logOff,13,9,this.O({strokeWidth:1.1,roughness:0.7})),p);let r=d+a.t+this.ty.name.size-3;this.text(p,i+a.l,r,n.name,this.ty.name,""),r+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(p,i+a.l,r,n.role,this.T.role,"t-ink2");let u=d+a.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(p,i+a.l,u,n.strip),u+=44;for(let w of n.heaps){let $=Math.max(46,w.lines.length*this.T.heap.lh+18);this.drawHeapIn(p,w,{x:i+10,y:u,w:c-20,h:$}),u+=$+8}for(let w of n.foot.pills)this.pill(p,i+a.l+w.dx,d+m-a.b-w.off,w.text,w.cls);this.drawBadges(t,p)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let a=this.el("g",{class:"strip"},t);n.forEach((o,i)=>{let d=e+16+i*46;if(this.glyph((this.shapeOf(o)||{}).shape||"module",a,d,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(d+19,s+18,d+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),a)}),this.el("title",{},a).textContent=n.map((o)=>this.labelOf(o)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return ht(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,a){let o=this.pillW(n),i=this.el("g",{class:`pill ${a}`},t);return this.el("rect",{x:e,y:s,width:o,height:19,rx:9.5},i),this.text(i,e+7,s+14,[n.toUpperCase()],this.T.tag,`t-caps ${a==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+o}markList(t,e,s,n){let a=n.size+9;return t.map((o)=>{let i=o.tone==="ask",d=i?`? ${o.text}`:Le[o.tone]?`${Le[o.tone]} ${o.text}`:o.text,c=ht(d,n)+16,m=e-c;return e=m-6,i?{d:o,label:d,ask:i,x:m,y:s-3,w:c,h:27,ty:n}:{d:o,label:d,ask:i,x:m,y:s-a/2+7,w:c,h:a,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((o)=>o.x)),a=Math.min(...s.map((o)=>o.y));return{x:n-4,y:a-3,w:Math.max(...s.map((o)=>o.x+o.w))-n+8,h:Math.max(...s.map((o)=>o.y+o.h))-a+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=rt(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let d=this.el("g",{class:"bub"},t);this.el("title",{},d).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(d,e.x,e.y,e.w),this.text(d,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let a={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],o=this.el("g",{class:`bd ${yn[e.d.tone]}`},t);this.el("title",{},o).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},o),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},o);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},o);if(Le[e.d.tone]){let d=this.el("tspan",{class:a},i);d.textContent=Le[e.d.tone];let c=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":a},i);c.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${a}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let o=1;o<t.length-1;o++){let[i,d]=t[o-1],[c,m]=t[o],[l,p]=t[o+1],g=Math.hypot(c-i,m-d)||1,f=Math.hypot(l-c,p-m)||1,b=Math.min(s,g/2,f/2);n+=` L ${c-(c-i)/g*b} ${m-(m-d)/g*b} Q ${c} ${m} ${c+(l-c)/f*b} ${m+(p-m)/f*b}`}let a=t[t.length-1];return`${n} L ${a[0]} ${a[1]}`}drawArrow(t,e,s,n,a,o,i){this.R(o,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[d,c]=e[e.length-2],[m,l]=e[e.length-1],p=Math.atan2(l-c,m-d),g=9+s*1.6,f=(r)=>[m-Math.cos(p)*r,l-Math.sin(p)*r],b=(r,u)=>[m-Math.cos(p)*(r+g)+Math.cos(p+Math.PI/2)*u*g*0.5,l-Math.sin(p)*(r+g)+Math.sin(p+Math.PI/2)*u*g*0.5];if(a==="fill"){let[r,u,w]=[f(0),b(0,1),b(0,-1)];this.el("path",{d:`M ${r[0]} ${r[1]} L ${u[0]} ${u[1]} L ${w[0]} ${w[1]} Z`,class:i},t);return}let h=(r)=>{let u=f(r),w=b(r,1),$=b(r,-1);this.R(o,this.rc.linearPath([w,u,$],this.O({strokeWidth:s,roughness:0.6})),t)};if(h(0),a==="double")h(7)}drawAck(){if(this.o.compact)return;this.seed=yt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find(($)=>this.SM.on[$].includes(t)),n=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,[a,o]=n;if(this.band&&n.length>2){let $=-1;for(let M=0;M<n.length-1;M++){let C=Math.hypot(n[M+1][0]-n[M][0],n[M+1][1]-n[M][1]);if(C>$)$=C,a=n[M],o=n[M+1]}}let i=Math.abs(a[1]-o[1])<Math.abs(a[0]-o[0]),d=($)=>{let M=a[0]+(o[0]-a[0])*$,C=a[1]+(o[1]-a[1])*$;return{cx:M,cy:C,bar:i?{x:M-4,y:C-19,w:8,h:38}:{x:M-19,y:C-4,w:38,h:8}}},c=this.obstacles(),m=($)=>c.reduce((M,C)=>M+Ee(rt($.bar,2),C),0),l=[0.3,0.2,0.42,0.12,0.55,0.65].map(d).filter(($)=>this.place.free(rt($.bar,6))),p=[...this.routes.filter(Boolean).map(($)=>$.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],g=($)=>!p.some((M)=>this.crossesRect(M,$)),f=[this.waitSize(e,140),this.waitSize(e,80)],b=({cx:$,cy:M,bar:C},B)=>(i?[[C.x+C.w+3,M-B.h-3],[C.x+C.w+3,M+3],[C.x-B.w-3,M-B.h-3],[C.x-B.w-3,M+3],[$-B.w/2,C.y-B.h-2],[$-B.w/2,C.y+C.h+2]]:[[C.x+C.w+4,M-B.h/2],[C.x-B.w-4,M-B.h/2],[$+3,C.y-B.h-2],[$+3,C.y+C.h+2]]).map(([z,x])=>({x:z,y:x,w:B.w,h:B.h})),h=($)=>!this.band||$.x>=this.band.x0&&$.x+$.w<=this.band.x1,r=[!0,!1].flatMap(($)=>[!0,!1].flatMap((M)=>l.flatMap((C)=>f.flatMap((B)=>b(C,B).filter((z)=>this.place.free(z)&&(!$||h(z))&&(!M||g(z))).map((z)=>({x:C,r:z,z:B}))))))[0],u=r?r.x:l[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(d).reduce(($,M)=>m(M)<m($)?M:$);this.place.add(rt(u.bar,3)),this.checks[`bar${t}`]=rt(u.bar,3);let w=r?{r:r.r,z:r.z}:{r:this.place.around(f[0],rt(u.bar,4),p),z:f[0]};if(r)this.place.add(w.r);if(w.r)this.checks[`lab${t}`]=w.r;return{...u,horiz:i,cap:w}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:a,horiz:o,cap:i}=this.bars[t],d=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},d).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:a.x,y:a.y,width:a.w,height:a.h},d),this.R("k-red",this.rc.rectangle(a.x,a.y,a.w,a.h,this.O({strokeWidth:1.8,roughness:0.6})),d);for(let m=1;m<4;m++){let l=m/4;if(o)this.R("k-red",this.rc.line(a.x,a.y+a.h*l-3,a.x+a.w,a.y+a.h*l+3,this.O({strokeWidth:2.2,roughness:0.4})),d);else this.R("k-red",this.rc.line(a.x+a.w*l-3,a.y,a.x+a.w*l+3,a.y+a.h,this.O({strokeWidth:2.2,roughness:0.4})),d)}if(this.el("circle",{cx:o?s:a.x,cy:o?a.y:n,r:4,class:"disc stop"},d),this.placed.push(rt(a,4)),!i.r)return;let c=this.el("g",{class:"ack-lab"},d);this.drawRows(c,i.r,i.z,"plain"),c.querySelectorAll("text").forEach((m)=>m.setAttribute("class","t-red halo")),this.placed.push(i.r)}fitInline(){return!!(this.o.noCompact&&!this.o.dialog&&!this.o.fill)}wideInline(){return this.fitInline()&&this.st.layout==="wide"}frameW(t=this.st.stack){if(!this.fitInline()&&!(this.o.dialog&&t))return 0;let e=this.canvas.getBoundingClientRect().width;return e?Math.max(0,Math.floor(e/0.84-this.margin(!1,t)*2)-2):0}stepLabelW(t,e=[],s=null){if(!this.st.stack||!this.band||!this.G?.colX?.length)return 0;let{x0:n,x1:a}=this.band,o=this.G.colX[0],i=o+this.G.colW[0],d=36;if(!t||t.length<2){let g=i;if(s){for(let h of e)for(let r=0;r<h.length-1;r++)if(Math.abs(h[r][0]-h[r+1][0])<1&&h[r][0]>g&&Math.min(h[r][1],h[r+1][1])<s.y+s.h+16&&Math.max(h[r][1],h[r+1][1])>s.y-12)g=h[r][0]}let f=[12,26,44].map((h)=>i+8+h).find((h)=>h>g)??g+4,b=a-f-d;return b>=68?Math.min(this.L.labelW,Math.floor(b)):Math.max(68,Math.floor(Math.min(this.G.colW[0],a-n-8)-d))}let c=[t[0],t[1],-1];for(let g=0;g<t.length-1;g++){let f=Math.abs(t[g+1][0]-t[g][0])+Math.abs(t[g+1][1]-t[g][1]);if(f>c[2])c=[t[g],t[g+1],f]}let[m,l]=c;if(Math.abs(m[0]-l[0])<1&&m[0]>=o){let g=Math.min(m[1],l[1]),f=Math.max(m[1],l[1]),b=Math.max(m[0],i);for(let h of e)for(let r=0;r<h.length-1;r++)if(Math.abs(h[r][0]-h[r+1][0])<1&&h[r][0]>b&&Math.min(h[r][1],h[r+1][1])<f&&Math.max(h[r][1],h[r+1][1])>g)b=h[r][0];if(m[0]>i||b>i){let h=a-(b+(m[0]>i?12:6))-d;if(h>=68)return Math.min(this.L.labelW,Math.floor(h));if(m[0]>i)return Math.min(this.L.labelW,Math.max(68,Math.floor(m[0]-6-n-d)))}}let p=Math.abs(m[0]-l[0])<1?m[0]<o?a-(m[0]+6):Math.max(a-(m[0]+6),m[0]-6-n):a-n-8;return Math.min(this.L.labelW,Math.max(68,Math.floor(p-d)))}frameBand(){let t=this.frameW();if(!t||!this.G?.colX?.length)return null;let e=[...Object.values(this.G.box),...Object.values(this.G.noteObs||{}),...this.G.frames.flatMap((i)=>i.label?[i.rect,i.label]:[i.rect])];this.routes.forEach((i,d)=>{if(i&&!this.rec.has(d))for(let[c,m]of i.pts)e.push({x:c-6,y:m-6,w:12,h:12})});for(let i of this.SM?.rails||[]){let d=this.routes[i.link];if(!d)continue;let c=this.B.spine.steps[i.i]?.waitsFor?24:6;for(let[m,l]of ce([...d.pts].reverse(),-13))e.push({x:m-c,y:l-c,w:c*2,h:c*2})}let s=Math.min(...e.map((i)=>i.x)),n=Math.max(...e.map((i)=>i.x+i.w)),a=Math.max(0,t-(n-s)),o=this.st.stack?Math.max(0,Math.min(a,26-(this.G.colX[0]-s))):a/2;return{x0:s-o,x1:n+(a-o)}}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}dialogBand(){if(!this.o.dialog||!this.G?.ext)return null;let t=this.canvas.getBoundingClientRect().width,e=t?Math.max(0,Math.floor(t/0.84-this.margin(!1,this.st.stack)*2)-2):0;if(!e)return null;let s=Math.max(0,e-this.G.ext.w);return{x0:this.G.ext.x-s/2,x1:this.G.ext.x+this.G.ext.w+s/2}}drawLinks(){let t=this.B,e=Fe(this.obstacles(),this.band||this.stackBand(),this.st.stack);this.place=e,this.placed=[];let s=this.G.frames.map(({rect:l})=>[[l.x,l.y],[l.x+l.w,l.y],[l.x+l.w,l.y+l.h],[l.x,l.y+l.h],[l.x,l.y]]),n=[...this.routes.filter(Boolean).map((l)=>l.pts),...s];this.labEls=[],this.linkEls=[],this.storyLinks=new Set;let a=(l,p,g)=>{let f=e(l,p,g);if(f)this.placed.push(f.r);return f};this.leads=[];let o=(l,p,g)=>{if(!p||!p.leader)return;this.leads.push(p.leader),this.R(`${g||"k-ink3"} lead`,this.rc.line(p.leader[0][0],p.leader[0][1],p.leader[1][0],p.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),l)};this.leader=o,this.railPts={};for(let l of this.SM.rails)this.railPts[l.i]=ce([...this.routes[l.link].pts].reverse(),-13);this.loosePts={};for(let l of this.SM.free){let p=t.spine.steps[l];if(p.from!==p.to)this.loosePts[l]=this.loose(p.from,p.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((l,p)=>{if(l.waitsFor)this.bars[p]=this.waitBar(p,l.waitsFor)});let i=this.layers.spine,d=(l)=>{let p=t.spine.steps[l],g=this.el("g",{class:"step","data-step":l},i);this.seed=yt(`spine-free-${l}`),this.drawLoose(g,p,t.spine.steps,"marker",!1,this.T.step,l,this.el("g",{class:"step","data-step":l},this.layers.spineRing),e,n),this.wireStep(g,l,null)},c=this.st.stack?this.SM.free.filter((l)=>t.spine.steps[l].from===t.spine.steps[l].to):[];for(let l of c)d(l);let m=t.links.map((l,p)=>p).sort((l,p)=>(this.SM.on[p]?1:0)-(this.SM.on[l]?1:0)||(this.rec.has(l)?1:0)-(this.rec.has(p)?1:0)||l-p);for(let l of m){let p=t.links[l],g=this.routes[l],f=!!this.SM.on[l],b=this.rec.has(l)&&!f?" rec":"",h=this.el("g",{class:`link${b}`,"data-link":l},this.layers.links);this.drawLink(h,l,g.pts),this.linkEls[l]=h;let r=this.linkLabel(l);if(!r)continue;let u=a(r,g.pts,n.filter(($)=>$!==g.pts));if(!u)continue;let w=this.el("g",{class:`lab${b}`,"data-link":l},this.layers.labels);if(o(w,u),this.drawRows(w,u.r,r,f?"spine":"plain",f?($,M)=>this.wireStep($,M.n,null):null),f&&p.label){let $=this.rowsOf([{text:p.label}],this.T.link),M=this.el("g",{class:"lab plain gone","data-link":l},this.layers.labels);this.drawRows(M,{x:u.r.x+(u.r.w-$.w)/2,y:u.r.y+(u.r.h-$.h)/2,w:$.w,h:$.h},$,"plain"),this.labEls.push({g:M,i:l,plain:!0})}this.labEls.push({g:w,i:l,spine:f})}for(let l of this.SM.rails){let p=this.railPts[l.i];this.seed=yt(`rail-${l.i}`);let g=this.el("g",{class:"step","data-step":l.i},i);this.drawArrow(g,p,1.6,null,"open","k-marker","fh-marker");let f=this.rowsOf([{n:l.i,text:t.spine.steps[l.i].say,tone:"marker"}],this.T.step),b=a(f,p,n);if(b)o(g,b,"k-marker"),this.drawRows(g,b.r,f,"spine");this.wireStep(g,l.i,null)}for(let l of this.SM.free)if(!c.includes(l))d(l);this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,a]=[t,e].sort(),o=this.go(n,a,this.taken).pts;return{pts:ce(n===t?o:[...o].reverse(),9)}}drawLoose(t,e,s,n,a,o,i,d,c,m=[]){let l=e.from===e.to?null:this.loose(e.from,e.to,s),p=this.stepLabelW(l?l.pts:null,m,e.from===e.to?this.G.box[e.from]:null),g=this.rowsOf([{n:i,text:e.say,tone:n}],o,p||void 0,!!p),f=this.el("g",{class:"step","data-step":i}),b=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",h=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let w=this.G.box[e.from],$=this.heapBox(e),M=d||t;if($){let z=this.el("g",{class:"hl"},M);this.R("k-hl",this.rc.rectangle($.x-4,$.y-4,$.w+8,$.h+8,this.O({strokeWidth:8,roughness:1.2})),z),this.R(b,this.rc.rectangle($.x-3,$.y-3,$.w+6,$.h+6,this.O({strokeWidth:2.4,roughness:1.1})),M);let x=c.around(g,{x:w.x,y:$.y,w:w.w,h:w.y+w.h-$.y},m);if(x){let k=(D,N,V,j)=>N<V?[N,V-3]:D>j?[D,j+3]:Array(2).fill((Math.max(D,V)+Math.min(N,j))/2),[v,R]=k(x.x,x.x+x.w,$.x,$.x+$.w),[O,P]=k(x.y,x.y+x.h,$.y,$.y+$.h),W=[[v,O],[R,P]];this.drawArrow(t,W,2,a?[8,6]:null,"fill",b,b.replace("k-","fh-")),this.drawRows(f,x,g,h),this.placed.push(x)}return t.append(f),f}let C=this.el("g",{class:"hl"},M);this.R("k-hl",this.rc.rectangle(w.x-9,w.y-9,w.w+18,w.h+18,this.O({strokeWidth:9,roughness:1.2})),C),this.R(b,this.rc.rectangle(w.x-6,w.y-6,w.w+12,w.h+12,this.O({strokeWidth:2.4,roughness:1.3,...a?{strokeLineDash:[10,7]}:{}})),M);let B=c.around(g,rt(w,8),m);if(B)this.drawRows(f,B,g,h),this.placed.push(B);return t.append(f),f}let r=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(l.pts),this.O({strokeWidth:12,roughness:0.5})),r),this.drawArrow(this.el("g",{class:"loose"},t),l.pts,2.6,a?[11,8]:null,"fill",b,b.replace("k-","fh-"));let u=c(g,l.pts,[...m,l.pts],m.length>0);if(u)this.leader(f,u,b),this.drawRows(f,u.r,g,h),this.placed.push(u.r);return t.append(f),f}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((a)=>t.at.includes(a)||t.flows.some((o)=>this.flows[o]&&(this.flows[o].from===a||this.flows[o].to===a)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,a){let o=e.y+3;for(let i of s.rows){let d=this.el("g",{},t);this.el("rect",{x:e.x,y:o-2,width:e.w,height:i.h+4,fill:"transparent"},d);let c=e.x+4;if(i.n!=null){let g=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:c+11,cy:o+11,r:11,class:`disc${g}`},d),this.text(d,c+11,o+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),c+=28}let m=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",l=s.ty.lh,p=i.n!=null&&i.lines.length===1?o+11-l/2:o;if(this.text(d,c,p+s.ty.size-2,i.lines,s.ty,`${m} halo`),a&&i.n!=null)a(d,i);o+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s,n)=>{let a=this.G.noteSpots&&this.G.noteSpots.get(n);if(a){this.placed.push(a.r),this.drawSticky(this.layers.notes,a.inner,a.lines,a.text);return}let o=this.st.stack&&this.band?Math.min(130,Math.max(84,this.band.x1-(this.G.colX[0]+this.G.colW[0])-52)):this.st.stack?130:176,i=pt(s.text,o,this.T.note),d=Math.max(...i.map((p)=>ht(p,this.T.note)))+24,c=i.length*this.T.note.lh+18;if(s.link){let[p,g]=s.link.map((r)=>this.B.owner[r]),f=this.B.links.findIndex((r)=>r.from===p&&r.to===g||r.from===g&&r.to===p),b=f>=0&&this.routes[f];if(!b)return;let h=this.place({w:d+8,h:c+8},b.pts,e);if(!h)return;if(this.placed.push(h.r),h.leader)this.R("k-ink3 lead",this.rc.line(h.leader[0][0],h.leader[0][1],h.leader[1][0],h.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,rt(h.r,-4),i,s.text);return}let m=this.G.box[s.block];if(!m)return;let l=this.place.around({w:d+8,h:c+8},rt(m,2),e,this.extent());if(!l)return;this.placed.push(l),this.drawSticky(this.layers.notes,rt(l,-4),i,s.text)})}drawLink(t,e,s){let n=this.B.links[e],a=!!this.SM.on[e],o=wn[n.kind];this.seed=yt(`link-${e}-${n.from}-${n.to}`),t.replaceChildren(),this.drawArrow(t,s,a?2.8:o.sw,a?null:o.dash,a?"fill":o.head,a?"k-marker":o.cls,a?"fh-marker":o.fh)}storyRoutes(t,e){let s=this.G,n=this.st.stack&&s.colX.length===1,a=n?s.vg[0]:null,o=n?s.vg[s.vg.length-1]:null,i=n?this.band||this.stackBand()||this.dialogBand():null,d=i?t.steps.flatMap((p,g)=>{let f=p.from===p.to?null:this.routes[this.linkFor(p.from,p.to)];if(!f?.straight||Math.abs(f.pts[0][0]-f.pts[1][0])>=1)return[];let b=Math.min(f.pts[0][1],f.pts[1][1]),h=Math.max(f.pts[0][1],f.pts[1][1]),r=this.stepLabelW(f.pts,[[[o,b],[o,h]]]),u=this.rowsOf([{n:g,text:p.say}],this.T.step,r||void 0,!!r).w;if(f.pts[0][0]+5+u<=o||o+5+u<=i.x1)return[];return[[b,h]]}):[],c=[],m=[],l={};for(let p of t.steps){if(p.from===p.to)continue;let g=this.linkFor(p.from,p.to);if(g<0||m[g])continue;let f=this.B.links[g],b=!1;if(d.length&&!this.routes[g]?.straight){let w=s.box[f.from],$=s.box[f.to],M=mt($.y+$.h/2,w.y+14,w.y+w.h-14),C=mt(w.y+w.h/2,$.y+14,$.y+$.h-14);b=d.some(([B,z])=>Math.min(M,C)<z&&Math.max(M,C)>B)}let h=this.go(f.from,f.to,b?[]:c,b?a:o,40),r=[f.from,f.to].sort().join("|"),u=l[r]=(l[r]||0)+1;if(u>1&&h.straight){let w=(u%2===0?1:-1)*Math.ceil((u-1)/2)*10,$=h.pts[0][1]===h.pts[1][1]?1:0;for(let M of h.pts)M[$]+=w}m[g]=h,c.push(h.pts)}return Pe(m,e),this.spread(m),m}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((u)=>u.flows)):null;this.litLinks=e?new Set(this.B.links.map((u,w)=>u.flows.some(($)=>s.has($))?w:-1).filter((u)=>u>=0)):null;let n=e&&this.st.layout==="tall"?[...Object.values(this.G.box),...[...this.G.noteSpots?.values()||[]].map((u)=>u.inner)]:null,a=n?this.storyRoutes(e,n):null,o=new Set;for(let u of new Set([...this.storyLinks||[],...Object.keys(a||{}).map(Number)])){let w=this.linkEls?.[u];if(!w)continue;let $=a?.[u];if($)o.add(u);this.drawLink(w,u,($||this.routes[u]).pts)}this.storyLinks=o;for(let u of this.labEls||[]){let w=e&&e.steps.some((M)=>M.from!==M.to&&this.linkFor(M.from,M.to)===u.i),$=!!e&&!this.litLinks.has(u.i);u.g.classList.toggle("gone",u.plain?!e||w||$:u.spine&&!!e||!!w||$)}if(!e)return;let i=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((u)=>u instanceof Element?this.boxOf(u):u);for(let u of this.labEls||[])if(!u.g.classList.contains("gone"))i.push(this.boxOf(u.g));let d=!!(this.band&&(this.st.stack||this.wideInline())),c=Fe(i,this.band||this.stackBand()||this.dialogBand(),this.st.stack||d),m={};e.steps.forEach((u)=>{if(u.from!==u.to){let w=this.linkFor(u.from,u.to);if(w>=0){let $=this.B.links[w].from===u.from?"f":"r";(m[w]=m[w]||new Set).add($)}}});let l={};e.steps.forEach((u,w)=>{if(u.from!==u.to){let $=this.linkFor(u.from,u.to);if($>=0){let M=m[$].size>1?`${$}:${this.B.links[$].from===u.from?"f":"r"}`:String($);(l[M]=l[M]||[]).push(w)}}});let p=e.steps.map((u)=>{if(u.from===u.to)return null;let w=this.linkFor(u.from,u.to);if(w<0)return null;let $=(a?.[w]||this.routes[w]).pts;if(this.B.links[w].from===u.from)return $;if(m[w].size<=1)return[...$].reverse();let C=[...$].reverse(),B=ce(C,-11);return n&&B.length>2&&n.some((z)=>this.crossesRect(B.slice(1,-1),rt(z,4)))?ce(C,11):B}),g=e.steps.map((u)=>u.from!==u.to&&this.linkFor(u.from,u.to)<0?this.loose(u.from,u.to,e.steps).pts:null),f=d?[...this.routes.filter((u,w)=>u&&this.litLinks.has(w)&&!a?.[w]).map((u)=>u.pts),...p.filter(Boolean)]:this.routes.filter(Boolean).map((u)=>u.pts),b=[],h=new Set,r=this.st.stack&&this.band?e.steps.map((u,w)=>w).sort((u,w)=>(e.steps[w].from===e.steps[w].to?1:0)-(e.steps[u].from===e.steps[u].to?1:0)||u-w):e.steps.map((u,w)=>w);for(let u of r){let w=e.steps[u],$=w.risk?"red":w.stop?"ink2":"marker",M=w.from===w.to?-1:this.linkFor(w.from,w.to);this.seed=yt(`path-${e.id}-${u}`);let C=this.el("g",{class:"step","data-step":u},t);if(M<0){let B=this.drawLoose(C,w,e.steps,$,!!w.risk,this.T.step,u,this.el("g",{class:"step","data-step":u},this.layers.pathRing),c,[...f,...g.filter((z,x)=>z&&x!==u)]);if(w.stop){let z=this.boxOf(C);this.octagon(C,z.x-12,z.y+11)}this.wireStep(B,u,e),b.push(B)}else{let B=this.B.links[M].from===w.from,z=m[M].size>1,x=p[u],k=z?`${M}:${B?"f":"r"}`:String(M),v=this.el("g",{class:"hl"},C);this.R("k-hl",this.rc.path(this.arrowPath(x),this.O({strokeWidth:12,roughness:0.5})),v);let R=$==="red"?"k-red":$==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(C,x,2.8,w.risk?[11,8]:null,"fill",R,R.replace("k-","fh-")),w.stop){let O=x.length>2?x[Math.floor(x.length/2)]:[(x[0][0]+x[1][0])/2,(x[0][1]+x[1][1])/2];this.octagon(C,O[0],O[1]),c.add({x:O[0]-12,y:O[1]-12,w:24,h:24})}if(!h.has(k)){h.add(k);let O=l[k].map((V)=>{let j=e.steps[V];return{n:V,text:j.say,tone:j.risk?"red":j.stop?"ink2":"marker"}}),P=[...f,...g.filter(Boolean)],W=this.stepLabelW(x,P),D=this.rowsOf(O,this.T.step,W||void 0,!!W),N=c(D,x,P,!0);if(N){let V=this.el("g",{class:"step","data-step":u},t);this.leader(V,N,"k-marker"),this.drawRows(V,N.r,D,"spine",(j,tt)=>this.wireStep(j,tt.n,e)),b.push(V)}}}this.wireStep(C,u,e)}t.append(...b)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(a,o)=>[e+Math.cos(Math.PI/8+o*Math.PI/4)*10,s+Math.sin(Math.PI/8+o*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((a)=>a.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((k)=>this.items[k]),n=new Set(s),a=(k)=>this.items[k]&&this.items[k].type==="component",o=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=o&&o.scope==="process"?this.B.blocks.filter((k)=>k.id!==t&&k.frame===o.id).map((k)=>k.id):[],d=(k)=>{if(n.has(k))return k;let v=this.blockOf[k];if(!v||v===t)return null;return i.includes(v)?`sib:${v}`:`ghost:${v}`},c=Object.values(this.flows).filter((k)=>n.has(k.from)||n.has(k.to)),m=this.walkFlows(),l=e.kind==="worker",p=(k)=>k.kind!=="control"&&(l||k.critical||k.mode==="sync"),g=c.filter((k)=>n.has(k.to)&&a(k.to)&&!n.has(k.from)&&d(k.from)&&k.kind!=="control"),f=g.filter((k)=>m.has(k.id)).sort((k,v)=>m.get(k.id)-m.get(v.id)),b=g.filter((k)=>k.kind==="sync"),h=[...new Set((f.length?f:b.length?b:g).map((k)=>k.to))],r={},u=(k)=>{r[k]=0;let v=[k];while(v.length){let R=v.shift();for(let O of c){if(O.from!==R||!n.has(O.to)||!a(O.to)||Object.hasOwn(r,O.to)||!p(O))continue;r[O.to]=r[R]+1,v.push(O.to)}}};for(let k of h)if(!Object.hasOwn(r,k))u(k);if(!Object.keys(r).length&&s.some(a))u(s.find(a));let w=(k)=>c.some((v)=>m.has(v.id)&&(v.from===k||v.to===k)),$=Object.keys(r).sort((k,v)=>r[k]-r[v]||(w(v)?1:0)-(w(k)?1:0)||s.indexOf(k)-s.indexOf(v)),M=new Set($),C={};for(let k of s){if(!a(k)||M.has(k))continue;let v=c.filter((O)=>O.kind==="control"&&(O.from===k&&M.has(O.to)||O.to===k&&M.has(O.from)));if(!v.length)continue;let R=v.map((O)=>O.from===k?O.to:O.from).sort((O,P)=>r[O]-r[P])[0];C[k]=R}let B=s.filter((k)=>this.items[k].type==="store"&&this.items[k].medium==="memory"),z=s.filter((k)=>a(k)&&!M.has(k)&&!C[k]),x=s.filter((k)=>!a(k)&&!B.includes(k));return{b:e,ids:s,mine:n,node:d,touching:c,path:$,depth:r,guards:C,heap:B,rest:z,others:x,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,a=pt(s.label,n,this.T.member),o=this.shapeOf(t),i=o&&o.role?pt(o.role,n,this.T.mrole):[],d=s.status!=="live",c=o&&o.shape==="guard"?20:0;return{name:a,role:i,h:Math.max(78,14+a.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(d?20:0)+14+c)}}memberPath(t,e){let{x:s,y:n,w:a,h:o}=e;if(t==="gate")return`M ${s} ${n} L ${s+a} ${n+o*0.12} L ${s+a} ${n+o*0.88} L ${s} ${n+o} Z`;if(t==="relay")return`M ${s} ${n} H ${s+a-16} L ${s+a} ${n+o/2} L ${s+a-16} ${n+o} H ${s} L ${s+8} ${n+o/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+a} V ${n+o-24} Q ${s+a} ${n+o-8} ${s+a/2} ${n+o} Q ${s} ${n+o-8} ${s} ${n+o-24} Z`;let i=t==="watcher"?Math.min(o/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+a} V ${n+o} H ${s} Z`;return`M ${s+i} ${n} H ${s+a-i} Q ${s+a} ${n} ${s+a} ${n+i} V ${n+o-i} Q ${s+a} ${n+o} ${s+a-i} ${n+o} H ${s+i} Q ${s} ${n+o} ${s} ${n+o-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>ht(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[a,o]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,d=pt(e.name,n-i-12,this.T.link);return{w:n,h:a+d.length*this.T.link.lh+o,name:d,sil:s,top:a,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,a=this.G.box[e],o=me.has(n.kind),i=this.walkFlows(),d={},c={},m=60,l=30,p=pt(n.name,520,this.T.title),g=pt(n.role,560,this.T.role),f=p.length*this.T.title.lh+g.length*this.T.role.lh+50,b=new Map;for(let L of s.touching){let F=s.node(L.from),G=s.node(L.to);if(!F||!G||F===G)continue;let Q=[F,G].sort().join("|");if(!b.has(Q))b.set(Q,{a:F,z:G,flows:[],back:!1,nums:[]});let K=b.get(Q);if(K.flows.push(L),F!==K.a)K.back=!0}for(let[L,F]of i){let G=this.flows[L];if(!G)continue;let Q=s.node(G.from),K=s.node(G.to);if(Q&&K&&Q!==K){let et=b.get([Q,K].sort().join("|"));if(et)et.nums.push([F,G]);continue}if(Q&&Q===K&&Q.startsWith("ghost:")){let et=[...b.values()].filter((st)=>(st.a===Q||st.z===Q)&&st.nums.length).sort((st,it)=>it.flows.filter((dt)=>dt.critical).length-st.flows.filter((dt)=>dt.critical).length)[0];if(et)et.nums.push([F,G])}}let h=[...b.values()];for(let L of h){L.nums.sort((Q,K)=>Q[0]-K[0]),L.strength=Math.max(...L.flows.map((Q)=>Q.kind==="control"?0:Q.mode==="async"?1:2));let F=L.flows.find((Q)=>s.node(Q.from)===L.a&&i.has(Q.id))||L.flows.find((Q)=>s.node(Q.from)===L.a)||L.flows[0],G=L.flows.map((Q)=>Q.label).find(Boolean);if(L.size=L.nums.length?this.rowsOf(L.nums.map(([Q,K])=>({n:Q-1,text:K.label||this.walkSteps()[Q-1].say,tone:"marker"})),this.T.link,104):G?this.rowsOf([{text:F.label||G}],this.T.link,104):null,F&&s.node(F.from)!==L.a)[L.a,L.z]=[L.z,L.a]}let r=new Set(s.path),u=(L)=>L.nums.length>0||[L.a,L.z].some((F)=>s.heap.includes(F)||F.startsWith("sib:"))||r.has(L.a)&&r.has(L.z)||s.guards[L.a]===L.z||s.guards[L.z]===L.a||(r.has(L.a)||r.has(L.z))&&s.mine.has(L.a)&&s.mine.has(L.z);for(let L of h)L.tier=u(L)?0:2;let w=(L)=>L.strength*10+L.flows.filter((F)=>F.critical).length;for(let L of new Set(h.flatMap((F)=>[F.a,F.z]))){if(r.has(L)||h.some((G)=>G.tier<2&&(G.a===L||G.z===L)))continue;let F=h.filter((G)=>G.a===L||G.z===L).sort((G,Q)=>w(Q)-w(G))[0];if(F)F.tier=1}let $=(L,F)=>Math.max(0,...h.filter((G)=>G.size&&G.tier<2&&(G.a===L&&G.z===F||G.a===F&&G.z===L)).map((G)=>G.size.w));if(o){let L=s.ids.filter((st)=>this.items[st].type==="store"),F=s.ids.filter((st)=>this.items[st].type!=="store"),G=f;for(let st of L){let it=this.contentsCard(this.items[st]);d[st]={x:0,y:G,w:it.w,h:it.h},c[st]={kind:"card",card:it},G+=it.h+m}let Q=Math.max(...L.map((st)=>d[st].w)),K=Math.max(90,...F.map((st)=>Math.max(...L.map((it)=>$(st,it)+30)))),et=f;for(let st of F){let it=this.memberW(st,200),dt=this.memberSize(st,it);d[st]={x:Q+K,y:et,w:it,h:dt.h},c[st]={kind:"member",size:dt},et+=dt.h+m}}else{let L=[];for(let E of s.path)(L[s.depth[E]]=L[s.depth[E]]||[]).push(E);let F={},G={};L.forEach((E,A)=>E.forEach((I,Y)=>{F[I]=A,G[I]=Y}));let Q={};for(let[E,A]of Object.entries(s.guards))(Q[A]=Q[A]||[]).push(E);for(let[E,A]of Object.entries(Q)){let I=F[E],Y=Math.min(...L[I].map((_)=>G[_])),X=Math.max(...L[I].map((_)=>G[_])),q=Y;A.forEach((_,H)=>{if(F[_]=I,H%2===0)q-=1,G[_]=q;else X+=1,G[_]=X;L[I].push(_)})}let K=Object.keys(F),et=L.length,st=L.map((E)=>Math.max(...E.map((A)=>this.memberW(A,196)))),it={};for(let E of K)it[E]=this.memberSize(E,st[F[E]]);let dt=[...new Set(K.map((E)=>G[E]))].sort((E,A)=>E-A),bt=Object.fromEntries(dt.map((E)=>[E,Math.max(...K.filter((A)=>G[A]===E).map((A)=>it[A].h))])),kt=[];for(let E=0;E<et-1;E++){let A=64;for(let I of L[E])for(let Y of L[E+1])if(G[I]===G[Y])A=Math.max(A,$(I,Y)+24);kt[E]=Math.min(A,150)}let Ot=[],te=0;for(let E=0;E<et;E++)Ot[E]=te,te+=st[E]+(E<et-1?kt[E]:0);let $e=te,Me={};dt.slice(0,-1).forEach((E,A)=>{let I=dt[A+1],Y=52;for(let X of K)for(let q of K)if(G[X]===E&&G[q]===I&&F[X]===F[q])Y=Math.max(Y,$(X,q)?h.find((_)=>_.a===X&&_.z===q||_.a===q&&_.z===X).size.h+22:0);Me[E]=Math.min(Y,110)});let Se={},ae=f;dt.forEach((E)=>{Se[E]=ae,ae+=bt[E]+(Me[E]||0)});for(let E of K){let A=st[F[E]];d[E]={x:Ot[F[E]],y:Se[E in G?G[E]:0]+(bt[G[E]]-it[E].h)/2,w:A,h:it[E].h},c[E]={kind:"member",size:it[E]}}let ie=ae,re=s.heap;if(re.length){let E=K.filter((U)=>h.some((Z)=>Z.a===U&&re.includes(Z.z)||Z.z===U&&re.includes(Z.a))).map((U)=>F[U]),A=E.length?Math.min(...E):0,I=E.length?Math.max(...E):et-1;if(I===A&&et>1)if(I<et-1)I+=1;else A-=1;let Y=et?Ot[A]:0,X=Math.max(et?Ot[I]+st[I]-Y:0,420),q=X-120-this.pillW("in memory"),_=re.map((U)=>{let Z=this.shapeOf(U);return{m:U,name:pt(this.labelOf(U),q,this.T.member),role:pt(Z&&Z.role?Z.role:this.items[U].what||"",q,this.T.mrole)}}),H=ie+m-12;for(let U of _){let Z=Math.max(70,16+U.name.length*this.T.member.lh+U.role.length*this.T.mrole.lh+16);d[U.m]={x:Y,y:H,w:X,h:Z},c[U.m]={kind:"heap",lines:U},H+=Z+18}ie=H-18}let T=[...[...s.rest,...s.others].map((E)=>({id:E,w:this.memberW(E,196),h:this.memberSize(E,this.memberW(E,196)).h})),...s.sibs.map((E)=>({id:`sib:${E}`,w:226,h:this.sibSize(E).h}))];if(T.length){let E={...d},A=(q)=>{let _=h.filter((H)=>H.a===q||H.z===q).map((H)=>H.a===q?H.z:H.a).filter((H)=>E[H]).map((H)=>E[H].x+E[H].w/2);return _.length?_.reduce((H,U)=>H+U,0)/_.length:null};T.forEach((q,_)=>{let H=A(q.id);q.want=H==null?q.id.startsWith("sib:")?1/0:_*1000:H}),T.sort((q,_)=>(q.id.startsWith("sib:")?1:0)-(_.id.startsWith("sib:")?1:0)||q.want-_.want);let I=ie+m+10,Y=Math.max(...T.map((q)=>q.h)),X=0;for(let q of T){let _=Number.isFinite(q.want)?q.want-q.w/2:X,H=Math.max(X,Math.min(_,X+40));d[q.id]={x:H,y:I+(Y-q.h)/2,w:q.w,h:q.h},c[q.id]=q.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(q.id.slice(4))}:{kind:"member",size:this.memberSize(q.id,q.w)},X=H+q.w+52}ie=I+Y}}let M=Object.values(d),C=Math.max(...M.map((L)=>L.x+L.w),ht(p[0],this.T.title)+40),B=Math.max(...M.map((L)=>L.y+L.h)),z={x:-l,y:0,w:C+l*2,h:B+l},x=[...new Set(h.flatMap((L)=>[L.a,L.z]).filter((L)=>L.startsWith("ghost:")))].map((L)=>L.slice(6)),k=(L)=>{if(this.K[L].kind==="actor")return!0;let G=s.touching.filter((K)=>(this.blockOf[K.from]===L||this.blockOf[K.to]===L)&&K.kind!=="control"),Q=G.filter((K)=>i.has(K.id)).sort((K,et)=>i.get(K.id)-i.get(et.id))[0]||G.find((K)=>K.kind==="sync");if(Q)return this.blockOf[Q.from]===L&&s.path.includes(Q.to);return this.G.col[L]<this.G.col[e]},v=(L)=>{let F=h.filter((K)=>K.a===`ghost:${L}`||K.z===`ghost:${L}`).map((K)=>K.a===`ghost:${L}`?K.z:K.a).filter((K)=>d[K]),G=F.filter((K)=>s.path.includes(K)).sort((K,et)=>s.depth[K]-s.depth[et]),Q=(k(L)&&G.length?G.slice(0,1):F).map((K)=>d[K].y+d[K].h/2);return Q.length?Q.reduce((K,et)=>K+et,0)/Q.length:B/2},R=(L)=>mt(Math.max(0,...h.filter((F)=>F.size&&F.tier<2&&L.some((G)=>F.a===`ghost:${G}`||F.z===`ghost:${G}`)).map((F)=>F.size.w))+24,64,160),O=x.filter(k),P=x.filter((L)=>!k(L)),W=(L,F)=>{let G=L.map((K)=>({o:K,s:this.ghostSize(K),c:v(K)})).sort((K,et)=>K.c-et.c),Q=-1/0;for(let K of G){let et=Math.max(Q+26,K.c-K.s.h/2);d[`ghost:${K.o}`]={x:F(K.s.w),y:et,w:K.s.w,h:K.s.h},c[`ghost:${K.o}`]={kind:"ghost",size:K.s,o:K.o},Q=et+K.s.h}},D=R(O),N=R(P);W(O,(L)=>z.x-D-L),W(P,()=>z.x+z.w+N);let V=Object.values(d),j=Math.min(z.x,...V.map((L)=>L.x))-30,tt=Math.min(0,...V.map((L)=>L.y))-26,ut=Math.max(z.x+z.w,...V.map((L)=>L.x+L.w))+30,Rt=Math.max(z.y+z.h,...V.map((L)=>L.y+L.h))+30,$t=ut-j,ct=Rt-tt,at=Math.min(a.w/$t,a.h/ct)*1.25,Mt=[a.x+a.w/2,a.y+a.h/2],St=Mt[0]-$t*at/2-j*at,Ht=Mt[1]-ct*at/2-tt*at,lt=this.el("g",{class:"inside-art",transform:`translate(${St} ${Ht}) scale(${at})`},t);this.inK=at,this.inBox={x:St+j*at,y:Ht+tt*at,w:$t*at,h:ct*at};let Gt=s.path[0]&&d[s.path[0]],oe=O.length?d[`ghost:${O[0]}`]:Gt;this.inAnchor={x:St+(oe?Math.min(oe.x,z.x)-30:j)*at,y:Ht+(Gt?Gt.y+Gt.h/2:ct/2)*at},this.seed=yt(`inside-${e}`);let Wt=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(z.x,z.y,z.w,z.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),lt);let Pt=this.el("g",{class:"in-title"},lt);this.text(Pt,z.x+22,40,p,this.T.title,""),this.text(Pt,z.x+22,40+(p.length-1)*this.T.title.lh+28,g,this.T.role,"t-ink2");let Ct=[{x:z.x+14,y:8,w:Math.max(ht(p[0],this.T.title),...g.map((L)=>ht(L,this.T.role)))+20,h:f-30}];if(Wt){let L=Wt.toUpperCase(),F=ht(L,this.T.lane)+16,G=this.text(lt,z.x+z.w-F-8,24,[L],this.T.lane,"t-caps t-ink3");G.setAttribute("letter-spacing","1.2"),G.classList.add("in-tag"),Ct.push({x:z.x+z.w-F-14,y:8,w:F+12,h:24})}let Ft={};for(let[L,F]of Object.entries(d))if(Ct.push(rt(F,5)),c[L].kind==="member"||c[L].kind==="card"||c[L].kind==="heap")Ft[L]=this.marksOf(L,F),Ct.push(...Ft[L].map((G)=>rt(G,2)));let _t=[],Dt=[],Bt=[...new Set(Object.values(d).flatMap((L)=>[L.x,L.x+L.w]))].sort((L,F)=>L-F);for(let L=0;L<Bt.length-1;L++)if(Bt[L+1]-Bt[L]>30&&!Object.values(d).some((F)=>F.x<Bt[L]+1&&F.x+F.w>Bt[L+1]-1))_t.push((Bt[L]+Bt[L+1])/2);_t.push(j+14,ut-14);let At=[...new Set(Object.values(d).flatMap((L)=>[L.y,L.y+L.h]))].sort((L,F)=>L-F);for(let L=0;L<At.length-1;L++)if(At[L+1]-At[L]>26&&!Object.values(d).some((F)=>F.y<At[L]+1&&F.y+F.h>At[L+1]-1))Dt.push((At[L]+At[L+1])/2);Dt.push(Rt-14,f-11,tt+14);let Qt=cs(d,_t,Dt,Ct.slice(0,Wt?2:1)),qt=[],Zt=[...h].sort((L,F)=>L.tier-F.tier||F.nums.length-L.nums.length||F.strength-L.strength||(L.a.startsWith("ghost:")?1:0)-(F.a.startsWith("ghost:")?1:0)),Kt=new Map;for(let L of Zt){let F=Qt(L.a,L.z,qt);Kt.set(L,F),qt.push(F.pts)}Pe([...Kt.values()]);let fe=this.el("g",{},lt),ze=this.el("g",{},lt),Nt=this.el("g",{},lt),It=this.el("g",{},lt);for(let[L,F]of Object.entries(d)){let G=c[L];if(G.kind==="member")this.drawMember(Nt,L,F,G.size,Ft[L]);else if(G.kind==="card")this.drawCard(Nt,{id:L,...F,...G.card},Ft[L]);else if(G.kind==="heap")this.drawHeap(Nt,L,F,G.lines,Ft[L]);else if(G.kind==="sib")this.drawSib(Nt,L.slice(4),F,G.size);else if(G.kind==="ghost")this.drawGhost(fe,G.o,F,G.size)}let Xt=Fe(Ct),Jt=[...Kt.values()].map((L)=>L.pts);for(let L of Zt){let F=Kt.get(L),G=L.nums.length>0,Q=L.a.startsWith("ghost:")||L.z.startsWith("ghost:"),K=L.tier===2,et=this.el("g",{class:`edge${G?" lit":""}${K?" faint":""}`,"data-a":L.a,"data-b":L.z},ze);this.el("path",{d:this.arrowPath(F.pts),class:"hit"},et);let st=G?"k-marker":K||L.strength===0?"k-ink3":L.strength===1||Q?"k-ink2":"k-ink";if(this.seed=yt(`edge-${L.a}-${L.z}`),this.drawArrow(et,F.pts,G?2.6:L.strength===0?1.5:1.9,G?null:L.strength===0?[2,6]:L.strength===1?[9,7]:null,L.strength===2||G?"fill":"open",st,st.replace("k-","fh-")),L.back)this.drawArrow(et,[...F.pts].reverse().slice(0,2),1.4,null,"open",st,st.replace("k-","fh-"));if(!L.size)continue;let it=Xt(L.size,F.pts,Jt.filter((bt)=>bt!==F.pts));if(!it)continue;let dt=this.el("g",{class:`elab${G?" lit":""}${K?" faint":""}`,"data-a":L.a,"data-b":L.z},It);if(it.leader)this.R("k-ink3",this.rc.line(it.leader[0][0],it.leader[0][1],it.leader[1][0],it.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),dt);this.drawRows(dt,it.r,L.size,G?"spine":"plain"),this.el("title",{},dt).textContent=L.flows.map((bt)=>bt.label).filter(Boolean).join("; ")}for(let L of this.B.callouts||[]){let F=pt(L.text,170,this.T.note),G=Math.max(...F.map((bt)=>ht(bt,this.T.note)))+24,Q=F.length*this.T.note.lh+18,K=null;if(L.link){let bt=Zt.find((Ot)=>Ot.a===L.link[0]&&Ot.z===L.link[1]||Ot.a===L.link[1]&&Ot.z===L.link[0]),kt=bt&&Xt({w:G,h:Q},Kt.get(bt).pts,Jt);if(kt&&kt.leader)this.R("k-ink3",this.rc.line(kt.leader[0][0],kt.leader[0][1],kt.leader[1][0],kt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),It);K=kt&&kt.r}else{let bt=d[L.source]||(L.block===e?d[s.path[0]]:null);if(!bt)continue;K=Xt.around({w:G,h:Q},bt,Jt,z)}if(!K)continue;this.drawSticky(It,K,F,L.text);let et=St+(K.x-30)*at,st=Ht+(K.y-30)*at,it=Math.max(this.inBox.x+this.inBox.w,St+(K.x+K.w+30)*at),dt=Math.max(this.inBox.y+this.inBox.h,Ht+(K.y+K.h+30)*at);this.inBox={x:Math.min(this.inBox.x,et),y:Math.min(this.inBox.y,st),w:0,h:0},this.inBox.w=it-this.inBox.x,this.inBox.h=dt-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,et)}}sibSize(t){let e=this.K[t],s=pt(e.name,200,this.T.member),n=pt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=yt(`note-${n}`);let a=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:yt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),a),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),a),this.text(a,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),a}contentsCard(t){let e=t.holds.map((o)=>{let i=pt(o.text,340,this.T.hold),d=o.note?pt(o.note,340,this.T.small):[];return{h:o,what:i,sub:d,height:i.length*this.T.hold.lh+d.length*this.T.small.lh+14}}),s=pt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((o,i)=>o+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let a=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),a),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let o=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,o+9,i.h.sealed);this.text(n,e.x+40,o+13,i.what,this.T.hold,"");let d=o+13+(i.what.length-1)*this.T.hold.lh;for(let c of i.sub)d+=this.T.small.lh,this.text(n,e.x+40,d,[c],this.T.small,"t-ink3");o+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((a)=>{if(a.dataset.a===e||a.dataset.b===e)a.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,a){let o=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${o.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let d=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),d);let c=o.status!=="live",m=o.type==="actor",l=o.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=yt(`member-${e}`),l==="pool")for(let b of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+b,s.y-b,s.w,s.h,this.O({strokeWidth:1.2})),i);let p=this.memberPath(l,s),g=this.O({strokeWidth:2,...c||m?{strokeLineDash:[7,6]}:{}});if(l==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:p},i),this.R(m?"k-ink2":"k-ink",this.rc.path(p,g),i),l==="queue")for(let b of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*b,s.y,s.x+s.w*b,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(l==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(l==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(o.type==="store")this.storeGlyph(o.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(l,i,s.x+32,s.y+38,40,"k-ink2");let f=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,f,n.name,this.T.member,""),f+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,f,n.role,this.T.mrole,"t-ink2");if(c)this.pill(i,s.x+62,s.y+s.h-26,o.status,"warn");this.drawMarks(i,e,a||[]),this.hoverEdges(i,e),i.addEventListener("click",(b)=>{if(this.dragMoved)return;b.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(b)=>{if(b.key==="Enter")b.preventDefault(),b.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,a){let o=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${o.label}, inside the process`},t);this.seed=yt(`heap-${e}`);let d=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),d),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,a||[]),this.hoverEdges(i,e),i.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(c)=>{if(c.key==="Enter")c.preventDefault(),c.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let a=this.K[e],o=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${a.name}, in the same process`},t);this.seed=yt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},o),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),o),this.text(o,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(o,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),a.members.filter((d)=>this.items[d]&&this.items[d].type==="component").slice(0,5).forEach((d,c)=>this.glyph((this.shapeOf(d)||{}).shape||"module",o,s.x+26+c*40,s.y+s.h-22,26,"k-ink3")),o.addEventListener("click",(d)=>{if(this.dragMoved)return;d.stopPropagation(),this.goTo(e)}),o.addEventListener("keydown",(d)=>{if(d.key==="Enter"||d.key===" ")d.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let a=this.K[e],o=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${a.name}`},t);this.seed=yt(`ghost-${e}`);let i=this.doodle(),d={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},o),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),o),i.person(o,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),o),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),o);else if(n.sil==="chip")this.outline("chip",o,{x:s.x,y:s.y,w:s.w,h:s.h-9},d);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,o,s,d);else if(this.outline("key",o,s,{...d,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(o,s.x+14,s.y+s.h/2,0.3);this.text(o,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),o.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.goTo(e)}),o.addEventListener("keydown",(c)=>{if(c.key==="Enter"||c.key===" ")c.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,a=0,o=!this.o.dialog&&He();if(this.root.classList.toggle("printing",o),this.root.classList.toggle("inline-fit",this.fitInline()&&!o),!this.o.dialog&&!o&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),d=this.sizeOf(e,!1,!1,0);s=Math.min(t/d.w,i/d.h)<0.84;let c=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let m=this.sizeOf("wide",!0,!1,0);if(Math.min(t/m.w,i/m.h)<c)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1,0).w<c}if(!s&&!o&&this.fitInline()&&e==="wide"){let i=this.sizeOf("wide",!1,!1,0);if(t/i.w<0.84){for(let d=Math.max(1,i.cols)-1;d>=1;d--)if(a=d,t/this.sizeOf("wide",!1,!1,d).w>=0.84)break;if(t/this.sizeOf("wide",!1,!1,a).w<0.84)e="tall",a=0}}if(!s&&e==="tall")n=this.B.paths.length>0&&t<480||t/this.sizeOf("tall",!1,!1,0).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n,a)!==this.key)this.lay(e,s,n,a);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(o);if(cancelAnimationFrame(this.anim),this.setVB(o?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s,n=0){let a=this.frameW(s);return`${this.rev}|${t}|${hs}|${e}|${s}|${n}|${a}`}lay(t,e,s,n=0){this.key=this.layoutKey(t,e,s,n),this.st.layout=t,this.st.stack=s,this.st.cols=n,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s,n=0){let a=this.layoutKey(t,e,s,n);if(!this.full[a]){if(a!==this.key)this.lay(t,e,s,n);let o=this.margin(e,s);this.full[a]={w:this.G.ext.w+o*2,h:this.G.ext.h+o*2,cols:this.G.colX.length}}return this.full[a]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let c=this.st.shape&&this.inBox?null:this.extentBox(),m=c?c.w+e*2:this.inBox.w*1.06,l=c?c.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(m)} / ${Math.round(l)}`,this.canvas.style.height="auto";return}let s=this.fitInline()?this.extentBox():this.G.ext,n=s.w+e*2,a=s.h+e*2;this.canvas.style.aspectRatio="";let o=this.canvas.getBoundingClientRect().width,i=this.o.compact?o/n:Math.max(o/n,0.84),d=this.fitInline()&&(this.st.cols>0||this.st.layout==="tall")?1:1.25;this.canvas.style.height=`${Math.ceil(this.o.fill?this.maxH():this.fitInline()?Math.min(a*i,a*d):Math.min(this.maxH(),a*i,a*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,a=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-a/2,w:n,h:a}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,a=n?this.union([this.G.ext,n]):this.G.ext,o={x:a.x-s,y:a.y-s,w:a.w+s*2,h:a.h+s*2},i=Math.min(1.25,t.width/o.w,t.height/o.h);if(i>=0.84)return this.center(o,i);let d=this.st.layout==="tall",c=this.G.thesis,m=c.lines.length?{x:c.x,y:c.y,w:Math.max(...c.lines.map(($)=>ht($,this.ty.thesis))),h:c.lines.length*this.ty.thesis.lh}:null,l=rt(this.union([...Object.values(this.G.box),...this.G.frames.map(($)=>$.rect),...m?[m]:[]]),s),p=t.width/o.w>=0.84?o:l,g=($,M,C)=>C<M?(M+C)/2:mt($,M,C),f=n&&this.wideInline()&&m?this.union([n,m]):n,b=($)=>{if(!n)return o.w<=$?o.x+o.w/2-$/2:g(o.x+o.w/2-$/2,l.x+l.w-$,l.x);return f&&l.w<=$?g(f.x+f.w/2-$/2,Math.max(o.x,l.x+l.w-$),Math.min(o.x+o.w-$,l.x)):g(f?f.x+f.w/2-$/2:o.x,o.x,o.x+o.w-$)};if(this.o.dialog&&d){let $=Math.min(1,Math.max(0.84,t.width/o.w)),M=Math.ceil(o.h*$);if(M>t.height+1){let C=t.width/$;return{x:b(C),y:o.y,w:C,h:M/$,scrollH:M}}}let h=d?Math.max(0.84,Math.min(t.width/p.w,Math.max(0.84,t.height/o.h),1.25)):0.84;if(d&&n&&(n.w+s*2>t.width/h||n.h+s*2>t.height/h))h=Math.max(0.84,Math.min(h,t.width/(n.w+s*2),t.height/(n.h+s*2)));let r=t.width/h,u=t.height/h;if(!d&&f&&(f.w+s*2>r||f.h+s*2>u))return this.fitAspect(rt(f,s));let w=d&&n&&n.h+s*2>u?n.y-s:f?f.y+f.h/2-u/2:o.y;return{x:d?b(r):g(f?f.x+f.w/2-r/2:o.x,o.x,o.x+o.w-r),y:g(w,o.y,o.y+o.h-u),w:r,h:u}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let a=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(a,1.25));let o=18/this.ty.name.size;if(a>=o)return this.center(n,Math.min(a,1.25));let i=Math.min(1,Math.max(o,t.width/n.w,t.height/n.h)),d=t.width/i,c=t.height/i;return{x:n.w>d?n.x:n.x-(d-n.w)/2,y:n.h>c?n.y:n.y-(c-n.h)/2,w:d,h:c}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:a,w:o,h:i}=t;if(o/i>s){let d=o/s;a-=(d-i)/2,i=d}else{let d=i*s;n-=(d-o)/2,o=d}return{x:n,y:a,w:o,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,a=t.w*n,o=t.h*n,i=this.inBox,d=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-d<o*0.75?d:mt(this.inAnchor.y-o*0.42,d,i.y+i.h*1.03-o),w:a,h:o}}freezeScroll(){if(!this.scrollY||!this.st.vb)return;let t=this.canvas.getBoundingClientRect(),e=this.svg.getBoundingClientRect().height||t.height,s=this.st.vb,n=this.canvas.scrollTop;this.setVB({x:s.x,y:s.y+n/e*s.h,w:s.w,h:t.height/e*s.h})}setVB(t){let e=t.scrollH||0;if(e){if(!this.scrollY)this.scrollY=!0,this.root.classList.add("scroll-y"),this.canvas.scrollTop=0;this.svg.style.height=`${e}px`}else if(this.scrollY)this.scrollY=!1,this.root.classList.remove("scroll-y"),this.svg.style.height="",this.canvas.scrollTop=0;if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let s=this.canvas.getBoundingClientRect().width;if(s)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/s)})`);let n=this.st.shape&&this.inBox?this.inBox:this.G.ext,a={fl:n.x<t.x-4,ft:n.y<t.y-4,fr:n.x+n.w>t.x+t.w+4,fb:n.y+n.h>t.y+t.h+4};for(let[o,i]of Object.entries(a))this.svg.style.setProperty(`--${o}`,i?o==="fl"||o==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(a).some(Boolean))}storyScroll(t){let e=this.st.story&&this.path(this.st.story);if(!e||!this.G||!this.blockEls)return 0;let s=[...new Set(e.steps.flatMap((r)=>[r.from,r.to]))].filter((r)=>this.G.box[r]&&this.blockEls[r]);if(!s.length)return 0;let n=(r)=>r.reduce((u,w)=>this.G.box[w].y<this.G.box[u].y?w:u),a=this.canvas.getBoundingClientRect();if(!a.height)return 0;let o=16,i=Math.max(0,this.canvas.scrollHeight-this.canvas.clientHeight),d=(r)=>{let u=this.blockEls[r].g.getBoundingClientRect();return u.height?[this.canvas.scrollTop+u.top-a.top,this.canvas.scrollTop+u.bottom-a.top]:null},c=(r)=>r[1]+o<=a.height?0:mt(r[0]-o,0,i),m=n(s),l=d(m);if(!l)return 0;let p=c(l),g=t&&this.path(t),f=g?new Set(g.steps.flatMap((r)=>[r.from,r.to])):null,b=f&&f.has(m)?s.filter((r)=>!f.has(r)):[],h=b.length?d(n(b)):null;return h&&h[0]>=p+a.height?c(h):p}animateTo(t,e,s,n){if(cancelAnimationFrame(this.anim),t.scrollH){this.setVB(t),this.canvas.scrollTop=s?this.storyScroll(n):0;return}if(this.scrollY)this.freezeScroll();if(this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let a={...this.st.vb},o=performance.now(),i=e||520,d=(m)=>m<0.5?4*m*m*m:1-Math.pow(-2*m+2,3)/2,c=(m)=>{let l=Math.min(1,(m-o)/i),p=d(l);if(this.setVB({x:a.x+(t.x-a.x)*p,y:a.y+(t.y-a.y)*p,w:a.w+(t.w-a.w)*p,h:a.h+(t.h-a.h)*p}),l<1)this.anim=requestAnimationFrame(c)};this.anim=requestAnimationFrame(c)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,d)=>{let c=this.canvas.getBoundingClientRect(),m=this.st.vb;return[m.x+(i-c.left)/c.width*m.w,m.y+(d-c.top)/c.height*m.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e),scrollTop:this.canvas.scrollTop}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let d=this.canvas.getBoundingClientRect(),c=s.vb.w/d.width;if(e.size===1){if(this.scrollY&&i.pointerType==="touch")return;let[m,l]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],p=i.clientX-m,g=i.clientY-l;if(Math.hypot(p,g)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)if(cancelAnimationFrame(this.anim),this.scrollY)this.canvas.scrollTop=s.scrollTop-g;else this.setVB({...s.vb,x:s.vb.x-p*c,y:s.vb.y-g*c})}else if(e.size===2&&s.pts.size===2){if(this.scrollY){this.freezeScroll(),s={vb:{...this.st.vb},pts:new Map(e),scrollTop:0};return}let[m,l]=[...e.values()],[p,g]=[...s.pts.values()],f=Math.hypot(p[0]-g[0],p[1]-g[1])/Math.max(Math.hypot(m[0]-l[0],m[1]-l[1]),1),b=(p[0]+g[0])/2,h=(p[1]+g[1])/2,r=s.vb.x+(b-d.left)*c,u=s.vb.y+(h-d.top)*c;this.dragMoved=!0,this.setVB({x:r-(r-s.vb.x)*f,y:u-(u-s.vb.y)*f,w:s.vb.w*f,h:s.vb.h*f})}});let a=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e),scrollTop:this.canvas.scrollTop}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",a),t.addEventListener("pointercancel",a),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;if(this.scrollY&&!i.ctrlKey&&!i.metaKey)return;if(i.preventDefault(),this.scrollY)this.freezeScroll();cancelAnimationFrame(this.anim);let d=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[c,m]=n(i.clientX,i.clientY),l=this.st.vb;this.setVB({x:c-(c-l.x)*d,y:m-(m-l.y)*d,w:l.w*d,h:l.h*d}),this.zoomed(c,m)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let o=(i)=>{if(this.scrollY)this.freezeScroll();let d=this.st.vb,c=d.x+d.w/2,m=d.y+d.h/2;this.animateTo({x:c-d.w*i/2,y:m-d.h*i/2,w:d.w*i,h:d.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let d=i.target.closest("button")&&i.target.closest("button").dataset.z;if(d==="open"){this.o.onOpen(this.view());return}if(d==="close"){this.o.onClose();return}if(!d||!this.st.vb)return;if(d==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else o(d==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([a,o])=>this.openable(a)&&t>=o.x&&t<=o.x+o.w&&e>=o.y&&e<=o.y+o.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(t){let e=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G){if(this.fitInline())this.sizeCanvas(He());this.animateTo(this.home())}if(e&&!t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus(!0);let a=!n&&t.block&&this.K[t.block]?t.block:null;if(a!==this.st.sel)this.st.sel=a,this.applyFocus(),this.renderReadout()}setStory(t,e){let s=this.st.story;if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape){if(this.fitInline())this.sizeCanvas(He());this.animateTo(this.home(),0,!e,s)}if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((a)=>({id:a.id,label:a.label,tone:this.pathTone(a),title:a.title})),n=(a,o)=>`<button type="button" class="smap-chip${a.tone?` ${a.tone}`:""}" data-s="${ft(a.id||"")}"${o==null?"":` aria-pressed="${o}"`}${a.title?` title="${ft(a.title)}"`:""}>${ft(a.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((a)=>n(a,String((a.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((a)=>n(a)).join("")}`,t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(a.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((a)=>a.addEventListener("click",()=>this.o.onOpen({story:a.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=ft(e?e.here():"Whole system"),a=s.map((o,i)=>`<button type="button" data-up="${i}">${ft(o)}</button>`);if(!this.st.shape)a.push(`<b>${n}</b>`);else{let o=ft(this.K[this.st.shape].name);if(a.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${o}</button>`:`<b>${o}</b>`),this.st.part)a.push(`<b>${ft(this.labelOf(this.st.part))}</b>`)}t.innerHTML=a.join(" › "),t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(o.dataset.up)e.up(Number(o.dataset.up));else if(o.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(m)=>`<ol>${m.map((l,p)=>`<li class="${l.risk?"risk":l.stop?"stop":""}"><span class="n">${p+1}</span>${ft(l.say)}${l.waitsFor?` (waits for step ${l.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let m=this.st.part?this.shapeOf(s):null,l=this.st.part?this.labelOf(s):this.K[s].name,p=this.st.part?m?m.role:"":this.K[s].role,g=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${ft(l)}</b>${p?` · ${ft(p)}`:""}${g?`. ${ft(g)}`:""}`;let f=this.o.nav&&this.o.nav.deeper(s);if(f)n+=` <button type="button" class="smap-deeper" data-down="${ft(s)}">${ft(f)} ›</button>`}else if(t)n=`<b>${ft(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((l)=>l.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let a=this.B.spine.steps,o=!s&&t?t.id:null,i=(m)=>m.label&&m.title&&m.label!==m.title?`${m.label}: ${m.title}`:m.title||m.label,d=this.B.paths.filter((m)=>m.steps.length&&m.id!==o).map((m)=>`<div class="smap-storyline" data-story="${ft(m.id)}">${m.tone?`<span class="smap-story-dot ${ft(m.tone)}"></span>`:""}<b>${ft(i(m))}</b> ${e(m.steps)}</div>`).join("");this.readout.innerHTML=`${n}${a.length?`<div class="smap-pathline"><b>${ft(this.B.spine.title)}</b> ${e(a)}</div>`:""}${d}`;let c=this.readout.querySelector(".smap-deeper");if(c)c.addEventListener("click",()=>this.o.nav.down(c.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await le(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,a=t?".inside-art":".overview",o=(h)=>[...e.querySelectorAll(h.split(",").map((r)=>`${a} ${r.trim()}`).join(", "))],i=(h,r)=>{let u=h.getBoundingClientRect();return{x:u.x+r,y:u.y+r,w:u.width-2*r,h:u.height-2*r}},d=(h,r)=>h.w>0&&h.h>0&&r.w>0&&r.h>0&&h.x<r.x+r.w&&r.x<h.x+h.w&&h.y<r.y+r.h&&r.y<h.y+h.h,c=(h)=>Number(h.getAttribute("font-size"))*h.getScreenCTM().a,m=(h)=>Math.min(99,...o(h).filter((r)=>r.textContent.trim()).map(c)),l=t?[...o(".part > rect.paper, .part > rect.paper2").map((h)=>[`part "${this.labelOf(h.parentNode.dataset.part)}"`,i(h,1)]),...o(".ghostcard > rect.paper, .sibcard > rect.paper").map((h)=>[h.parentNode.getAttribute("aria-label"),i(h,1)]),...o(".in-title text, .in-tag").map((h)=>["the title",i(h,1)])]:[...o(".block").map((h)=>{let r=h.querySelector("rect.hit").getBoundingClientRect(),u=12*n;return[`block "${this.nameOf(h.dataset.block)}"`,{x:r.x+u,y:r.y+u,w:r.width-2*u,h:r.height-2*u}]}),...o(".thesis text, .lanes text").map((h)=>[`the title "${h.textContent.slice(0,24)}"`,i(h,1)])];for(let h of o(".bd, .bub"))l.push([h.classList.contains("bd")?"a badge":"a question badge",i(h,1)]);let p=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",g=[];for(let h of o(".note"))g.push({el:h,r:i(h,4),say:h.textContent.slice(0,32)});for(let h of o(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!h.textContent.trim())continue;g.push({el:h.closest(p.split(",").map((r)=>`${a} ${r.trim()}`).join(", ")),r:i(h,1),say:h.textContent.slice(0,32)})}let f=[];g.forEach((h,r)=>{for(let[u,w]of l)if(d(h.r,w))f.push(`label "${h.say}" overlaps ${u}`);for(let u=r+1;u<g.length;u++)if(g[u].el!==h.el&&d(h.r,g[u].r))f.push(`labels "${h.say}" and "${g[u].say}" overlap`)});let b=t?{note:m(".note text"),part:m(".part > text"),edge:m(".elab text:not(.t-paper)")}:{note:m(".note text"),step:m(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:m(".block > text")};return{clash:[...new Set(f)],font:b,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((f,b)=>[f,b])),n=(f)=>{for(let b=f;b&&b!==t;b=b.parentNode){let h=getComputedStyle(b);if(h.display==="none"||h.visibility==="hidden"||Number(h.opacity)<0.35)return!1}return!0},a=(f)=>{if(!f.startsWith("rgb"))return 0;let b=f.slice(f.indexOf("(")+1,f.indexOf(")")).split(",").map(Number);return b.length===4?b[3]:1},o=(f)=>{let b=f.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height}},i=(f,b)=>Math.max(0,Math.min(f.x+f.w,b.x+b.w)-Math.max(f.x,b.x))*Math.max(0,Math.min(f.y+f.h,b.y+b.h)-Math.max(f.y,b.y)),d=o(t),c=(f)=>f.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||f.parentNode,m=e.filter((f)=>f.tagName==="text"&&f.textContent.trim()&&n(f)).map((f)=>({t:f,r:o(f),i:s.get(f),u:c(f)})).filter((f)=>f.r.w>1&&i(f.r,d)>0),l=e.filter((f)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(f.tagName)&&n(f)).map((f)=>{let b=getComputedStyle(f);return{e:f,r:o(f),i:s.get(f),fill:b.fill!=="none"&&!b.fill.startsWith("url(")&&a(b.fill)*Number(b.fillOpacity)>=0.6,stroke:b.stroke!=="none"&&a(b.stroke)*Number(b.strokeOpacity)>=0.3&&parseFloat(b.strokeWidth)>0.4}}).filter((f)=>f.fill||f.stroke),p=[];for(let f of m)for(let b of l){if(b.i<=f.i||f.u.contains(b.e))continue;let h=i(f.r,b.r);if(!h)continue;let r=f.t.textContent.slice(0,32);if(b.fill){if(h>6&&h/(f.r.w*f.r.h)>0.04)p.push(`a shape is drawn over "${r}"`);continue}let u=b.e.getScreenCTM().inverse(),w=0;for(let $=f.r.y+2;$<f.r.y+f.r.h-1;$+=2.5)for(let M=f.r.x+1;M<f.r.x+f.r.w-1;M+=2.5)if(b.e.isPointInStroke(new DOMPoint(M,$).matrixTransform(u)))w++;if(w>=3)p.push(`a line is drawn through "${r}"`)}let g=[...t.querySelectorAll(".note")].filter(n).map((f)=>[f.textContent.slice(0,32),o(f)]);for(let f of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(f)||getComputedStyle(f).fill!=="none")continue;let b=f.getTotalLength(),h=f.getScreenCTM();for(let[r,u]of g){let w=0;for(let $=0;$<=b;$+=4){let M=f.getPointAtLength($).matrixTransform(h);if(M.x>u.x+2&&M.x<u.x+u.w-2&&M.y>u.y+2&&M.y<u.y+u.h-2)w++}if(w>=3)p.push(`an arrow runs under the sticky note "${r}"`)}}return[...new Set(p)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==$n(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),a=n.getTotalLength(),o=[];for(let i=0;i<=a;i+=3)o.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:o}}),e=[];return t.forEach((s,n)=>{for(let a of t.slice(n+1))if(s.pts.filter((i)=>a.pts.some((d)=>Math.hypot(i.x-d.x,i.y-d.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,a.n)} and ${Math.max(s.n,a.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(a)=>a.getClientRects().length&&!a.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((a)=>a.textContent.trim()&&t(a)).map((a)=>[a,rt(this.boxOf(a),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((a)=>[a,rt(this.boxOf(a.querySelector("rect.hit")),-10)]),n=[];for(let a of this.svg.querySelectorAll(".overview .lead")){if(!t(a))continue;let o=a.parentNode,i=a.querySelector("path"),d=i.getTotalLength(),c=[];for(let p=0;p<=d;p+=2)c.push(i.getPointAtLength(p));let m=o.textContent.trim().slice(0,32),l=(p)=>c.filter((g)=>g.x>p.x&&g.x<p.x+p.w&&g.y>p.y&&g.y<p.y+p.h).length>=2;for(let[p,g]of s)if(l(g))n.push(`the leader to "${m}" runs through block "${this.nameOf(p.dataset.block)}"`);for(let[p,g]of e)if(!o.contains(p)&&!p.closest(".block")&&l(g))n.push(`the leader to "${m}" runs through "${p.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(o)=>o.left<t.left-2||o.right>t.right+2||!e&&(o.top<t.top-2||o.bottom>t.bottom+2);for(let o of this.svg.querySelectorAll(".overview .block"))if(n(o.getBoundingClientRect()))s.push(`block "${this.nameOf(o.dataset.block)}" is off screen when the map opens`);for(let o of this.svg.querySelectorAll(".overview > g > .frame"))if(n(o.getBoundingClientRect()))s.push(`group "${this.F[o.dataset.frame].label}" is off screen when the map opens`);let a=this.svg.querySelector(".overview .thesis");if(a&&n(a.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,d)=>s.push({view:t,rule:i,text:d}),a=!!this.st.shape,o=this.clashes(a);for(let i of o.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,d=a?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[c,m]of Object.entries(d))if(o.font[c]<m)n("font",`${c} text renders at ${o.font[c].toFixed(1)} px, want at least ${m}`)}if(a)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!a)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,a,o)=>{a(),await le(2),e.push(...this.check(`${t}${n}`,o))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((a)=>a.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await le(2),e}destroy(){this.gone=!0,De.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function ps(t,e,s){if(Tn(t),s.font!==!1&&s.skin!=="clean")Cn();let n=null,a=null,o=null,i=null,d=null,c=[],m,l=new Promise((u)=>{m=u}),p=(u)=>{if(s.onState)s.onState(u)},g=()=>{if(o&&o.open)o.close()},f=async(u)=>{if(!o)o=document.createElement("dialog"),o.className="smap-dialog",o.addEventListener("cancel",(w)=>{if(w.preventDefault(),!a.escape())g()}),t.append(o);if(o.setAttribute("aria-label",i.thesis),!o.open)o.showModal();if(!a)a=new Ne(o,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:u,onState:(w)=>{if(n)if(n.mode)n.want=w;else n.show(w);p(w)},onOpen:()=>{},onClose:g});else a.canvas.scrollTop=0,a.refresh(),a.show(u);return await a.ready,a},b=(u,w)=>{let $=JSON.stringify(u);if($===d){if(w)r.show(w);return}if(d=$,c=Ie(u,{derived:s.derived}),c.length){if(n)n.destroy();if(a)a.destroy();if(o)o.remove();n=null,a=null,o=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${c.length===1?"a problem":`${c.length} problems`} to fix</b><ul>${c.map((M)=>`<li>${ft(M)}</li>`).join("")}</ul></div></div>`,m();return}if(i=An(u),!n)t.replaceChildren(),n=new Ne(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:p,onOpen:(M)=>{f(M)},onClose:g}),n.ready.then(m);else n.setModel(i,w);if(a)a.setModel(i,w)},r={get problems(){return c},ready:l,update:b,show(u){if(o&&o.open)a.show(u);if(n)n.show(u)},async reset(){if(g(),n)await n.reset()},audit:async(u={})=>{if(await l,c.length)return c.map((M)=>({view:"home",rule:"valid",text:M}));let w=n;w.root.classList.add("still"),await le(2);let $=w.check("home",{home:!0,fit:!0});if(u.all){if(!w.o.compact)$.push(...await w.walk(""));else{let M=await f({});M.root.classList.add("still"),await M.reset(),$.push(...M.check("dialog home",{home:!0,fit:M.st.layout==="tall"}),...await M.walk("dialog ")),M.root.classList.remove("still"),g()}if(await w.reset(),be=!0,w.refresh(),await le(2),w.o.compact)$.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else $.push(...w.check("print",{}));be=!1,w.refresh(),await le(2)}return w.root.classList.remove("still"),$},destroy(){if(n)n.destroy();if(a)a.destroy();if(o)o.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=r,b(e),r}var us=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),fs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),ms=new Set(["memory","disk","bucket","keys","pages"]),gs=new Set(["sync","async","copy","control"]),zn=new Set(["live","planned","retired"]),jn=new Set(["zone","machine","process"]),Ce=new Set(["store","log"]),Hn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var Vt=(t)=>t.nodes||[];function _e(t){let e={},s={},n={},a=(i,d,c)=>{for(let m of i)e[m.id]=m,s[m.id]=d,n[m.id]=c,a(Vt(m),m.id,c+1)};return a(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let d=[];for(let c=i;c!=null;c=s[c])d.unshift(c);return d}}}function Wn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let l of["name","title"])if(typeof t[l]!=="string"||!t[l].trim())e.push(`"${l}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(l,p)=>{if(typeof l!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(l))e.push(`${p}: id "${l}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[l])e.push(`id "${l}" is used by a ${s[l]} and a ${p}; ids are unique across the doc`);else s[l]=p};for(let l of t.groups||[])n(l.id,"group");let a=(l)=>{for(let p of l){n(p.id,"node");let g=`node "${p.id}"`;if(!p.name)e.push(`${g}: "name" is required`);if(!p.role)e.push(`${g}: "role" is required`);if(!us.has(p.kind))e.push(`${g}: "kind" is "${p.kind}", not one of ${[...us].join(", ")}`);if(p.shape!=null&&!fs.has(p.shape))e.push(`${g}: "shape" is "${p.shape}", not one of ${[...fs].join(", ")}`);if(p.status!=null&&!zn.has(p.status))e.push(`${g}: "status" is "${p.status}", not live, planned or retired`);if(Ce.has(p.kind)&&!ms.has(p.medium))e.push(`${g}: a ${p.kind} node needs "medium", one of ${[...ms].join(", ")}`);if(!Ce.has(p.kind)){for(let f of["medium","tag","holds"])if(p[f]!=null)e.push(`${g}: only store and log nodes take "${f}"`)}if(p.shape==="store"&&!Ce.has(p.kind))e.push(`${g}: the store shape belongs to store and log nodes`);a(Vt(p))}};a(t.nodes);for(let l of t.stories||[])n(l.id,"story");let{node:o}=_e(t),i=Object.fromEntries((t.groups||[]).map((l)=>[l.id,l]));for(let l of t.groups||[]){if(!jn.has(l.kind||"zone"))e.push(`group "${l.id}": "kind" is "${l.kind}", not zone, machine or process`);if((l.kind||"zone")==="process"&&(!i[l.in]||i[l.in].kind!=="machine"))e.push(`group "${l.id}": a process group needs "in" naming a machine group`);if((l.kind||"zone")!=="process"&&l.in!=null)e.push(`group "${l.id}": only a process group takes "in"`)}for(let l of Object.values(o))if(l.group!=null&&!i[l.group])e.push(`node "${l.id}": "group" names "${l.group}", which is not a group`);let d=(l,p)=>{if(!o[p])e.push(`${l} names "${p}", which is not a node`)};(t.edges||[]).forEach((l,p)=>{if(d(`edge ${p+1} "from"`,l.from),d(`edge ${p+1} "to"`,l.to),l.from===l.to)e.push(`edge ${p+1} joins "${l.from}" to itself`);if(l.kind!=null&&!gs.has(l.kind))e.push(`edge ${p+1}: "kind" is "${l.kind}", not one of ${[...gs].join(", ")}`)});let c=(l,p)=>p.forEach((g,f)=>{if(d(`${l} step ${f+1} "from"`,g.from),d(`${l} step ${f+1} "to"`,g.to),!g.say)e.push(`${l} step ${f+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');c("path",t.path.steps||[]),(t.path.steps||[]).forEach((l,p)=>{if(l.waitsFor!=null&&!(Number.isInteger(l.waitsFor)&&l.waitsFor>=1&&l.waitsFor<=p))e.push(`path step ${p+1}: "waitsFor" is ${l.waitsFor}, which is not an earlier step`)})}let m=new Set;for(let l of t.stories||[]){if(!l.label)e.push(`story "${l.id}": "label" is required`);else if(m.has(l.label))e.push(`story label "${l.label}" is used twice`);if(m.add(l.label),l.tone!=null&&!["ok","fail","pending"].includes(l.tone))e.push(`story "${l.id}": "tone" is "${l.tone}", not ok, fail or pending`);c(`story "${l.id}"`,l.steps||[]),(l.steps||[]).forEach((p,g)=>{if(p.mark!=null&&!["risk","stop"].includes(p.mark))e.push(`story "${l.id}" step ${g+1}: "mark" is "${p.mark}", not risk or stop`);if(p.waitsFor!=null)e.push(`story "${l.id}" step ${g+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((l,p)=>{if(l.on==null===(l.edge==null))e.push(`note ${p+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(l.on!=null)d(`note ${p+1} "on"`,l.on);if(l.edge!=null&&!(t.edges||[]).some((g)=>g.from===l.edge.from&&g.to===l.edge.to||g.from===l.edge.to&&g.to===l.edge.from))e.push(`note ${p+1}: no edge joins "${l.edge.from}" and "${l.edge.to}"`)}),t.start&&t.start.node!=null)d('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((l)=>l.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Ge(t,e){let s=_e(t),n=e==null?t.nodes:Vt(s.node[e]),a=e==null?[]:s.chain(e),o={},i={};for(let x of n){o[x.id]=x.id,i[x.id]=x.id;for(let k of Vt(x))o[k.id]=k.id,i[k.id]=x.id}let d={},c=(x)=>{if(Object.hasOwn(o,x))return[o[x],!1];let k=s.chain(x);if(a.every((R,O)=>k[O]===R))return[k.length>a.length+1?o[k[a.length+1]]:null,!1];let v=0;while(v<k.length&&k[v]===a[v])v+=1;return[v===k.length?null:k[v],!0]},m=(x,k)=>{let[v,R]=c(x),[O,P]=c(k);if(v==null||O==null||R&&P)return null;for(let[W,D]of[[v,R],[O,P]])if(D)d[W]=!0,i[W]=W;if(i[v]===i[O]&&v===i[v]!==(O===i[O]))v=v===i[v]?O:v,O=v;return[v,O]},l=[],p=new Set;for(let x of t.edges||[]){let k=m(x.from,x.to);if(!k||k[0]===k[1])continue;let v=x.kind||"sync",R=`${k[0]}|${k[1]}|${v}`;if(p.has(R))continue;p.add(R),l.push({from:k[0],to:k[1],...x.label?{label:x.label}:{},style:v})}let g=(x,k)=>{let v=[],R=[],O=null;return x.forEach((P)=>{let W=m(P.from,P.to);if(!W){O=null,R.push(null);return}let D=i[W[0]]===i[W[1]]?i[W[0]]:null;if(D&&O&&O.box===D){O.n+=1,Object.assign(O.step,{from:D,to:D,say:`${O.say} (and ${O.n-1} more)`}),R.push(v.length);return}let N={from:W[0],to:W[1],say:P.say,...k(P)};v.push(N),R.push(v.length),O=D?{box:D,step:N,say:P.say,n:1}:null}),{out:v,at:R}},f=t.path&&g(t.path.steps||[],()=>({}));if(f)f.out.forEach((x,k)=>{let v=t.path.steps.find((O,P)=>f.at[P]===k+1&&O.waitsFor!=null),R=v&&f.at[v.waitsFor-1];if(R&&R<=k&&i[x.from]!==i[x.to])x.waitsFor=R});let b=(t.stories||[]).map((x)=>({st:x,w:g(x.steps||[],(k)=>k.mark?{mark:k.mark}:{})})).filter((x)=>x.w.out.length),h=(x)=>{let k=Vt(x),v={id:x.id,kind:x.kind,name:x.name,role:x.role};if(x.group&&!d[x.id])v.group=x.group;if(Ce.has(x.kind)){if(v.medium=x.medium,x.tag)v.tag=x.tag;if(x.holds)v.contents=x.holds}for(let R of["about","critical","status","badges","lane"])if(x[R]!=null)v[R]=x[R];if(k.length)v.parts=k.map(r);return v},r=(x)=>{let k=x.shape||Hn[x.kind],v={id:x.id,shape:k,name:x.name,role:x.role};if(k==="store"){if(v.medium=x.medium,x.tag)v.tag=x.tag}for(let R of["about","status","badges"])if(x[R]!=null)v[R]=x[R];return v},u=(x)=>{let k=s.node[x];return{id:x,kind:"external",name:k.name,role:k.role,...k.about?{about:k.about}:{},...k.status?{status:k.status}:{}}},w=[...n.map(h),...Object.keys(d).map(u)],$=new Set(w.map((x)=>x.group).filter(Boolean));for(let x of t.groups||[])if($.has(x.id)&&x.kind==="process")$.add(x.in);let M=(t.groups||[]).filter((x)=>$.has(x.id)).map((x)=>({id:x.id,label:x.label,kind:x.kind||"zone",...x.in?{in:x.in}:{}})),C=[];for(let x of t.notes||[]){if(x.on!=null){if(o[x.on]===x.on)C.push({on:x.on,text:x.text});continue}let k=m(x.edge.from,x.edge.to);if(k&&k[0]!==k[1]&&l.some((v)=>v.from===k[0]&&v.to===k[1]||v.from===k[1]&&v.to===k[0]))C.push({link:{from:k[0],to:k[1]},text:x.text})}let B=e==null?null:s.node[e],z={title:B?B.claim||`${B.name}: ${B.role}`:t.title,blocks:w};if(M.length)z.groups=M;if(l.length)z.links=l;if(f&&f.out.length)z.path={title:t.path.title,steps:f.out};if(b.length)z.stories=b.map(({st:x,w:k})=>({id:x.id,label:x.label,...x.title?{title:x.title}:{},...x.tone?{tone:x.tone}:{},steps:k.out}));if(C.length)z.notes=C;if(t.lanes)z.lanes=t.lanes;return z}var Pn=String.raw`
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
`,Fn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Dn=()=>`<div class="arch-key" aria-label="Key">${Fn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Nn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),In=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Pn,(s?e:document.head).append(n)};function bs(t,e,s={}){In(t);let n=e,a=null,o=[],i=null,d=s.state||{},c=d.focus??null,m=document.createElement("div");m.className="arch",t.replaceChildren(m);let l=(b)=>{if(s.onState)s.onState({...c!=null?{focus:c}:{},...b})},p=(b,h)=>{c=b,i.update(Ge(n,c),h||{}),l(h||{})},g={trail:()=>c==null?[]:[n.name,...a.chain(c).slice(0,-1).map((b)=>a.node[b].name)],here:()=>c==null?n.name:a.node[c].name,up:(b)=>{let h=a.chain(c),r=b===0?null:h[b-1];p(r,{block:h[b]})},deeper:(b)=>{let h=a.node[b];if(!h)return null;let r=c==null?a.depth[b]===1:a.parent[b]===c,u=c==null?a.depth[b]===2:a.parent[a.parent[b]]===c;if(r&&Vt(h).some((w)=>Vt(w).length))return`Zoom into ${h.name}`;if(u&&Vt(h).length)return`Zoom into ${h.name}`;if(!r&&!u)return`Go to ${h.name}`;return null},down:(b)=>{let h=c==null?a.depth[b]===1:a.parent[b]===c,r=c==null?a.depth[b]===2:a.parent[a.parent[b]]===c;if(h)p(b,{});else if(r)p(a.parent[b],{block:b});else p(a.parent[b],{block:b})}},f=()=>{if(o=Wn(n),o.length){if(i)i.destroy(),i=null;m.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${o.length===1?"a problem":`${o.length} problems`} to fix</b><ul>${o.map((u)=>`<li>${Nn(u)}</li>`).join("")}</ul></div>`;return}if(a=_e(n),c!=null&&!a.node[c])c=null;let b=Ge(n,c),h=Ie(b,{derived:!0});if(h.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${h.join("; ")}`);if(i){i.update(b);return}m.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Dn()}`;let r={story:d.story,block:d.block,part:d.part};if(!s.state&&n.start){if(n.start.story)r.story=n.start.story;if(n.start.node){let u=a.parent[n.start.node];if(c=u==null?null:a.parent[u],r.block=u==null?n.start.node:u,u!=null)r.part=n.start.node}}i=ps(m.querySelector(".arch-map"),Ge(n,c),{skin:"clean",nav:g,derived:!0,fill:s.fill,compact:s.compact,state:r,onState:l})};return f(),{get problems(){return o},get ready(){return i?i.ready:Promise.resolve()},update(b){n=b,f()},show(b){if(!i)return;let h=b.focus??null;if(h!==c)p(h,b);else i.show(b)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var Gn={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},_n=/(^|\.)slack\.com$/i,qn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,ws=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function y(t){return String(t??"").replace(/[&<>"']/g,(e)=>Gn[e])}function zt(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function we(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function vt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function jt(t){let e=vt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Ut(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let a=Math.floor(s/60),o=s%60;return o?`${a}h ${o}m`:`${a}h`}function Et(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!_n.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function de(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(qn.test(e))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function xs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),a=e%60,o=String(a).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${o}`;return`${n}:${o}`}function se(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function ot(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function qe(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ks(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let d=qe(i);if(d)n.set(d,i)}let a=new Set,o=t.firstChild;for(let i of Array.from(e.childNodes)){let d=qe(i),c=d?n.get(d)??null:o,l=c!==null&&!a.has(c)&&c.nodeType===i.nodeType&&c.nodeName===i.nodeName&&(Boolean(d)||!qe(c))?c:i.cloneNode(!0);if(l!==o)t.insertBefore(l,o);if(a.add(l),l.nodeType===3){if(l.textContent!==i.textContent)l.textContent=i.textContent}else if(l.nodeType===1){let p=l,g=i,f=p.tagName==="DETAILS",b=p.tagName==="INPUT"||p.tagName==="TEXTAREA";for(let h of Array.from(p.attributes)){if(f&&h.name==="open")continue;if(b&&(h.name==="value"||h.name==="checked"))continue;if(!g.hasAttribute(h.name))p.removeAttribute(h.name)}for(let h of Array.from(g.attributes)){if(f&&h.name==="open")continue;if(b&&(h.name==="value"||h.name==="checked"))continue;if(p.getAttribute(h.name)!==h.value)p.setAttribute(h.name,h.value)}if(!p.hasAttribute("data-preserve")&&!b)ks(p,g)}o=l.nextSibling}for(let i of s)if(!a.has(i))i.remove()}function ys(t,e){let s=document.createElement("template");s.innerHTML=e,ks(t,s.content)}var Kn=`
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
`.trim();var Yn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Be(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function wt(t,e,s=""){let n=Et(t);if(!n)return`<span${s?` class="${y(s)}"`:""}>${y(e)}</span>`;return`<button type="button" class="cc-link${s?` ${y(s)}`:""}" data-cc-open="${y(n)}">${y(e)}</button>`}function J(t){let e=[],s=(a)=>{return e.push(a),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(a,o)=>s(`<code>${y(o)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(a,o,i)=>{let d=o.startsWith("https://")||o.startsWith("#/")?o:`#/item/${encodeURIComponent(o)}`;return s(wt(d,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(a,o,i)=>s(wt(o,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(a,o)=>s(wt(o,Be(o)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(a,o,i)=>s(wt(i,o))).replace(Yn,(a)=>s(wt(a,Be(a))));return n=y(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(a,o)=>e[Number(o)]??"")}function Ss(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function Ke(t,e){let s=t.map((a)=>`<th scope="col">${J(a)}</th>`).join(""),n=e.map((a)=>{let o=Array.isArray(a)?a:a.cells,i=!Array.isArray(a)&&a.tone?` class="cc-row-tone tone-${y(a.tone)}"`:"",d=o.map((c)=>{if(typeof c==="string")return`<td>${J(c)}</td>`;return`<td${c.tone?` class="cc-cell-tone tone-${y(c.tone)}"`:""}>${J(c.text)}</td>`}).join("");return`<tr${i}>${d}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function gt(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let a=e[n];if(!a.trim()){n++;continue}if(a.match(/^\s*```([^\s]*)/)){let c=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))c.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${y(c.join(`
`))}</code></pre>`);continue}let i=a.match(/^(#{1,4})\s+(.+)/);if(i){let c=Math.min(6,i[1].length+2);s.push(`<h${c} class="cc-md-h">${J(i[2])}</h${c}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(a)){s.push("<hr>"),n++;continue}if(a.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let c=Ss(a),m=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())m.push(Ss(e[n])),n++;s.push(Ke(c,m));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(a)){let c=/^\s*\d+\./.test(a),m=[];while(n<e.length&&(c?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let l=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(p,g)=>g.toLowerCase()==="x"?"✓ ":"○ ");m.push(`<li>${J(l)}</li>`),n++}s.push(`<${c?"ol":"ul"} class="cc-list">${m.join("")}</${c?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(a)){let c=[];while(n<e.length&&/^\s*>/.test(e[n]))c.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${J(c.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let d=[a];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))d.push(e[n]),n++;s.push(`<p>${J(d.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var he=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Ls=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Qn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function ne(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),a=n==="json"||n==="jsonc",o="",i=0;for(let c of s.matchAll(Qn)){let m=c.index??0;if(m>i)o+=y(s.slice(i,m));let l=c[0];if(l.startsWith("//")||l.startsWith("#")||l.startsWith("--"))o+=`<span class="tok-com">${y(l)}</span>`;else if(l[0]==='"'||l[0]==="'"||l[0]==="`")o+=`<span class="tok-str">${y(l)}</span>`;else if(/^\d/.test(l))o+=`<span class="tok-num">${y(l)}</span>`;else if(!a&&(Ls.has(l)||Ls.has(l.toUpperCase())&&n==="sql"))o+=`<span class="tok-kw">${y(l)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(l)&&!a)o+=`<span class="tok-type">${y(l)}</span>`;else o+=y(l);i=m+l.length}if(i<s.length)o+=y(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${y(e)}</span></div>`:""}<pre class="cc-code"><code>${o}</code></pre></div>`}function Zn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((p)=>({x:p.x,y:Number(p.y)||0,series:p.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",a=n==="area"?"area":n==="line"?"line":"bar",o=e.encoding??{},i=String(o.x?.field??"x"),d=String(o.y?.field??"y"),c=o.color?.field?String(o.color.field):void 0,l=(e.data?.values??[]).map((p)=>({x:typeof p[i]==="number"?p[i]:String(p[i]??""),y:Number(p[d])||0,series:c?String(p[c]??""):void 0}));return{chartType:a,data:l,xLabel:typeof o.x?.title==="string"?o.x.title:void 0,yLabel:typeof o.y?.title==="string"?o.y.title:void 0}}function Es(t){let{chartType:e,data:s,xLabel:n,yLabel:a}=Zn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let o=Array.from(new Set(s.map((x)=>x.series??"value"))),i=Array.from(new Set(s.map((x)=>String(x.x)))),d=Math.max(1,...s.map((x)=>x.y)),c=Math.pow(10,Math.floor(Math.log10(d)))/2,m=Math.ceil(d/c)*c,l=560,p=240,g=48,f=18,b=o.length>1?30:16,h=n?44:30,r=l-g-f,u=p-b-h,w=[];for(let x=0;x<=4;x++){let k=m*x/4,v=b+u-k/m*u;w.push(`<line x1="${g}" y1="${v}" x2="${l-f}" y2="${v}" stroke="#ecefe9"/><text x="${g-8}" y="${v+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(k)?k:k.toFixed(1)}</text>`)}let $=[],M=[],C=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let x=r/i.length,k=Math.min(x*0.72,64*o.length),v=Math.max(6,k/o.length-2);i.forEach((R,O)=>{let P=g+O*x+x/2;if(O%C===0){let W=R.length>12?`${R.slice(0,11)}…`:R;M.push(`<text x="${P}" y="${p-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(W)}</text>`)}o.forEach((W,D)=>{let N=s.find((Rt)=>String(Rt.x)===R&&(Rt.series??"value")===W);if(!N)return;let V=Math.max(0,N.y)/m*u,j=P-k/2+D*(v+2),tt=b+u-V,ut=he[D%he.length];$.push(`<rect x="${j}" y="${tt}" width="${v}" height="${V}" rx="3" fill="${ut}"><title>${y(`${R}: ${N.y}`)}</title></rect>`)})})}else{let x=(k)=>i.length===1?g+r/2:g+k/(i.length-1)*r;i.forEach((k,v)=>{if(v%C===0||v===i.length-1){let R=k.length>12?`${k.slice(0,11)}…`:k;M.push(`<text x="${x(v)}" y="${p-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(R)}</text>`)}}),o.forEach((k,v)=>{let R=he[v%he.length],O=i.map((W,D)=>{let N=s.find((V)=>String(V.x)===W&&(V.series??"value")===k);return N?{x:x(D),y:b+u-Math.max(0,N.y)/m*u,cat:W,val:N.y}:null}).filter((W)=>W!==null);if(!O.length)return;let P=O.map((W,D)=>`${D===0?"M":"L"}${W.x},${W.y}`).join(" ");if(e==="area"){let W=b+u,D=`${P} L${O[O.length-1].x},${W} L${O[0].x},${W} Z`;$.push(`<path d="${D}" fill="${R}" fill-opacity="0.14"/>`)}$.push(`<path d="${P}" fill="none" stroke="${R}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let W of O)$.push(`<circle cx="${W.x}" cy="${W.y}" r="3.2" fill="${R}"><title>${y(`${W.cat}: ${W.val}`)}</title></circle>`)})}let B=o.length>1?o.map((x,k)=>`<rect x="${g+k*110}" y="8" width="10" height="10" rx="2" fill="${he[k%he.length]}"/><text x="${g+k*110+14}" y="17" font-size="10.5" fill="#424e46">${y(x)}</text>`).join(""):"",z=(n?`<text x="${g+r/2}" y="${p-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${y(n)}</text>`:"")+(a?`<text x="12" y="${b+u/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${b+u/2})">${y(a)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${l} ${p}" role="img" aria-label="Chart">${B}${w.join("")}<line x1="${g}" y1="${b+u}" x2="${l-f}" y2="${b+u}" stroke="#cfd8d1"/>${$.join("")}${M.join("")}${z}</svg>`}function Ve(t,e){let s=de(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?de(t.poster):null,a=n?"metadata":"auto",o=t.chapters?.length?[...t.chapters].sort((c,m)=>c.at-m.at):[],i=o.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${y(e)}">${o.map((c,m)=>`<button type="button" class="cc-chapter${m===0?" on":""}" data-cc-seek="${y(e)}" data-cc-at="${y(c.at)}" aria-pressed="${m===0?"true":"false"}"><time>${y(xs(c.at))}</time><span>${y(c.label)}</span></button>`).join("")}</nav>`:"",d=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${y(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${a}" src="${y(s)}"${n?` poster="${y(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${y(t.alt)}"`:""} data-key="vid-${y(e)}" data-cc-video="${y(e)}" data-preserve></video></div>${i}${d}</figure>`}function pe(t,e){let s=de(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${y(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${y(s)}" data-cc-zoom-alt="${y(t.alt)}"${t.caption?` data-cc-zoom-caption="${y(t.caption)}"`:""} aria-label="Inspect image: ${y(t.alt)}"><img class="cc-image" src="${y(s)}" alt="${y(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function Rs(t,e){return Ve(t,e)}function Ts(t,e){return pe(t,e)}function Bs(t){return`<div class="cc-prose">${gt(t.text)}</div>`}function As(t,e,s){if("beats"in t){if(!t.beats.length)return"";let a=Math.min(Math.max(0,s),t.beats.length-1),o=t.beats[a],i=t.beats.map((m,l)=>`<button type="button" class="cc-step-btn${l===a?" on":l<a?" seen":""}" data-cc-step="${y(e)}" data-index="${l}" aria-current="${l===a?"step":"false"}"><span class="cc-step-n">${l+1}</span><span>${y(m.label)}</span></button>`).join(""),d=a>0?`<button type="button" class="cc-btn ghost" data-cc-step="${y(e)}" data-index="${a-1}">‹ Back</button>`:"<span></span>",c=a<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${y(e)}" data-index="${a+1}">Next: ${y(t.beats[a+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${y(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${gt(o.text)}</div></div><div class="cc-step-foot">${d}${c}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${y(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((a)=>`<blockquote class="cc-quote">${J(a)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${J(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${J(t.matters)}</p></div>${n}</div>`}function Os(t){let e=y(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${y(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${gt(t.text)}</div></div>`}function zs(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${y(t.title||"Risk to weigh")}</strong><div class="cc-prose">${gt(t.text)}</div></div></div>`}function js(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?ne(s.code,s.language??""):"",a=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let d=i.match(/^([+-])\s+/);return`<li class="${d?d[1]==="+"?"plus":"minus":""}">${J(d?i.slice(d[0].length):i)}</li>`}).join("")}</ul>`:"",o=s.consequence?`<p class="cc-compare-text">${J(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${y(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${o}${n}${a}</article>`}).join("")}</div>`}function Cs(t,e,s,n){let a=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${a}"><span class="cc-eyebrow">${y(e)}</span><div class="cc-prose">${gt(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${a}"><span class="cc-eyebrow">${y(t.label??e)}</span>${pe(t,s)}</div>`}function Hs(t,e="ba"){let s=`<div class="cc-ba">${Cs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${Cs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${J(t.caption)}</figcaption></figure>`}function Ws(t){return Ke(t.columns,t.rows)}function Ps(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,a)=>{let o=n.label===t.recommended,i=o?'<span class="cc-rec">Recommended</span>':"",d=n.detail?`<span class="cc-opt-detail">${J(n.detail)}</span>`:"",c=n.cost?`<span class="cc-opt-cost">${J(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${o?" recommended":""}" data-cc-answer="${y(t.card)}" data-cc-label="${y(n.label)}" data-key-idx="${a+1}"><span class="cc-choice-top"><strong>${y(n.label)}</strong><kbd>${a+1}</kbd></span>${i}${d}${c}</button>`;return`<div class="cc-choice static${o?" recommended":""}"><span class="cc-choice-top"><strong>${y(n.label)}</strong></span>${i}${d}${c}</div>`}).join("")}</div>`}function Fs(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((o)=>{let i=ot(o.state),d=o.state==="skipped"||o.state==="stopped"?" inactive":"",c=o.label?`<strong class="cc-status-item-label">${J(o.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${d}" data-state="${y(o.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${y(o.state)}</span><div class="cc-status-item-body">${c}<span>${J(o.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=ot(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${y(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${y(e)}</strong><span>${J(t.text??"")}</span></p>`}var Xn=8,Ds=3;function xe(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Ns(t){return t.toLowerCase()==="skipped"}function Is(t){return xe(t)||Ns(t)}function Gs(t){return ot(t)==="good"||Is(t)}function Jn(t){return vt(t.finished)??vt(t.started)??vt(t.queued)}function ke(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ue(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${jt(t)}`}function _s(t,e){let n=2*Math.PI*20,a=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${y(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${a.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function ue(t,e,s,n,a,o){let i=ot(t.state),d=vt(t.queued),c=vt(t.started),m=vt(t.finished),l=i==="working",p=Gs(t.state),g=c??(p?m??d??e:d??e),f=m??(l?n:c??g),b=Math.max(e,Math.min(e+s,g)),h=Math.max(b,Math.min(e+s,f)),r=(b-e)/s*100,u=Math.max(2,(h-b)/s*100),w=Math.max(0,f-g),$=p?c!=null&&m!=null?Ut(Math.max(0,m-c)):"":c!=null?Ut(w):"queued",M="";if(d!=null&&c!=null&&c>d){let j=Math.max(e,d),tt=(j-e)/s*100,ut=Math.max(1,(b-j)/s*100);M=`<span class="cc-task-qbar" style="left:${tt.toFixed(2)}%;width:${ut.toFixed(2)}%" title="Queued ${y(Ut(c-d))}"></span>`}let C=Et(t.href),B=C?`<button type="button" class="cc-link cc-task-title" data-cc-open="${y(C)}">${y(t.title)}</button>`:`<span class="cc-task-title">${y(t.title)}</span>`,z=a?`<span class="cc-task-role">${y(t.role)}</span>`:"",x=t.dollars!=null&&t.dollars>0?we(t.dollars):"",k=[$,x].filter(Boolean).join(" · "),v=k?`<span class="cc-task-mobile-meta">${y(k)}</span>`:"",R='<span class="cc-muted">—</span>';if(t.record){let j=Et(t.record.url??t.record.href),tt=t.record.kind?`<em class="cc-rec-kind">${y(t.record.kind)}</em>`:"";R=j?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${y(j)}">${tt}<span>${y(t.record.title)}</span></button>`:`<span class="cc-task-rec">${tt}<span>${y(t.record.title)}</span></span>`}let O=t.reason||t.progress,P=O?`<div class="cc-task-note tone-${i}">${y(O)}</div>`:"",W=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${y(t.id)}"><summary>${zt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((j)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${y(j.role)}</strong><span>${y(j.reason??j.status)}</span></li>`).join("")}</ul></details>`:"",D=(j)=>o?Ue(j):jt(j),N=c!=null?m!=null?o&&ke(c)===ke(m)?`${Ue(c)}–${jt(m)}`:`${D(c)}–${D(m)}`:p?D(c):`${D(c)}–now`:!p&&d!=null?`queued ${D(d)}`:"",V=N&&$?`${N} (${$})`:N||$;return`<div class="cc-task-row" data-key="task-${y(t.id)}" data-state="${y(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${B}
      </div>
      <div class="cc-task-sub">
        ${z}
        <span class="cc-state-pill tone-${i}">${y(t.state)}</span>
        ${v}
      </div>
      ${P}
      ${W}
    </div>
    <div class="cc-task-bar-col"${V?` title="${y(V)}"`:""}>
      <div class="cc-task-track">
        ${M}
        <span class="cc-task-bar tone-${i}${l?" live":""}" style="left:${r.toFixed(2)}%;width:${u.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${y($)}</span>
    </div>
    <div class="cc-task-cost">${y(x)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${R}</div>
  </div>`}function to(t){let e=t.filter((g)=>ot(g.state)==="good").length,s=t.filter((g)=>ot(g.state)==="working").length,n=t.filter((g)=>ot(g.state)==="todo").length,a=t.filter((g)=>ot(g.state)==="warn").length,o=t.filter((g)=>g.state==="blocked").length,i=t.filter((g)=>g.state==="failed").length,d=t.filter((g)=>Ns(g.state)).length,c=t.filter((g)=>xe(g.state)).length,m=t.length-c-d,l=[];if(s)l.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)l.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(a)l.push(`<span class="cc-stat tone-warn"><strong>${a}</strong><small>waiting</small></span>`);if(o)l.push(`<span class="cc-stat tone-bad"><strong>${o}</strong><small>blocked</small></span>`);if(i)l.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(d)l.push(`<span class="cc-stat tone-plain"><strong>${d}</strong><small>skipped</small></span>`);if(c)l.push(`<span class="cc-stat tone-plain"><strong>${c}</strong><small>stopped</small></span>`);let p=t.map((g)=>{let f=ot(g.state),b=Is(g.state)?" inactive":"",h=Et(g.href),r=h?wt(h,g.title,"cc-link"):`<span class="cc-checklist-title">${J(g.title)}</span>`,u=g.role?`<span class="cc-role">${y(g.role)}</span>`:"",w=g.detail?`<p class="cc-checklist-detail">${J(g.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${f}${b}" data-state="${y(g.state)}"><span class="cc-dot tone-${f}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${r}${u}</div>${w}</div><span class="cc-state-pill tone-${f}">${y(g.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${_s(e,m)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${m}</strong><small>tasks done</small></span>
        ${l.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${p}</ul>
  </div>`}function qs(t,e,s){if(!e.length&&t.tasks?.length)return to(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((k)=>ot(k.state)==="good").length,a=e.filter((k)=>ot(k.state)==="working").length,o=e.filter((k)=>ot(k.state)==="warn").length,i=e.filter((k)=>ot(k.state)==="bad").length,d=e.filter((k)=>xe(k.state)).length,c=e.length-d,m=e.reduce((k,v)=>k+(v.dollars??0),0),l=[],p=[];for(let k of e){let v=vt(k.queued),R=vt(k.started),O=vt(k.finished);if(v!=null)l.push(v);if(R!=null)l.push(R);if(O!=null)p.push(O);else if(ot(k.state)==="working")p.push(s);else if(R!=null)p.push(R)}let g=l.length?Math.min(...l):s-60000,f=p.length?Math.max(...p):s,b=Math.max(60000,f-g),h=g+b,r=ke(g)!==ke(h),u=null,w=null,$=[0,0.333,0.666,1].map((k,v)=>{let R=g+b*k,O;if(v===3&&a>0&&Math.abs(h-s)<5000)O="now";else if(r){let W=ke(R);if(W!==u)u=W,O=Ue(R);else O=jt(R)}else O=jt(R);let P=O===w?"":O;return w=O,`<span>${y(P)}</span>`}),M=[`<span class="cc-stat"><strong>${y(we(m))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${y(Ut(h-g))}</strong><small>elapsed</small></span>`,a?`<span class="cc-stat tone-working"><strong>${a}</strong><small>working</small></span>`:"",o?`<span class="cc-stat tone-warn"><strong>${o}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",d?`<span class="cc-stat tone-plain"><strong>${d}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),C=Array.from(new Set(e.map((k)=>k.role))),B=(t.groupByRole??!0)&&C.length>1,z=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${$.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,x;if(e.length<=Xn)if(B)x=C.map((k)=>{let v=e.filter((W)=>W.role===k),R=v.filter((W)=>ot(W.state)==="good").length,O=v.filter((W)=>!xe(W.state)).length,P=v.map((W)=>ue(W,g,b,s,!1,r)).join("");return`<div class="cc-swimlane" data-key="lane-${y(k)}"><div class="cc-swimlane-head"><strong>${y(k)}</strong><span>${R}/${O} done</span></div>${P}</div>`}).join("");else x=e.map((k)=>ue(k,g,b,s,!0,r)).join("");else{let k=[],v=[];for(let P of e)if(Gs(P.state))v.push(P);else k.push(P);let R="";if(k.length)if(B)R=C.filter((P)=>k.some((W)=>W.role===P)).map((P)=>{let W=e.filter((j)=>j.role===P),D=W.filter((j)=>ot(j.state)==="good").length,N=W.filter((j)=>!xe(j.state)).length,V=k.filter((j)=>j.role===P).map((j)=>ue(j,g,b,s,!1,r)).join("");return`<div class="cc-swimlane" data-key="lane-${y(P)}"><div class="cc-swimlane-head"><strong>${y(P)}</strong><span>${D}/${N} done</span></div>${V}</div>`}).join("");else R=k.map((P)=>ue(P,g,b,s,!0,r)).join("");let O="";if(v.length){let P=v.map((j,tt)=>({task:j,idx:tt,at:Jn(j)})).sort((j,tt)=>{if(j.at!=null&&tt.at!=null){if(j.at!==tt.at)return tt.at-j.at}else if(j.at!=null)return-1;else if(tt.at!=null)return 1;return j.idx-tt.idx}).map((j)=>j.task),W=P.slice(0,Ds).map((j)=>ue(j,g,b,s,!0,r)).join(""),D=P.slice(Ds),N=D.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${D.length} more finished</summary><div class="cc-tasks-more-rows">${D.map((j)=>ue(j,g,b,s,!0,r)).join("")}</div></details>`:"";O=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${k.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",d?`${d} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${W}${N}</div>`}x=`${R}${O}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${_s(n,c)}<div class="cc-tasks-stats">${M}</div></div>
    ${z}
    <div class="cc-tasks-body">${x}</div>
  </div>`}function ye(t,e,s){let n=`cc-card-${se(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function eo(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function so(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function Yt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Ks(t){let e=Yt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function no(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function oo(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Vs(t,e){if(!e.length)return"";let s=[...e].sort((o,i)=>Ks(o.state)-Ks(i.state)),n=s.map((o)=>{let i=Yt(o.state),d=o.url?wt(o.url,o.name):`<span>${y(o.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${d}</span><span class="cc-state-pill tone-${i}">${y(o.state)}</span></li>`}).join(""),a=s.some((o)=>Yt(o.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${y(t)}"${a?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function ao(t,e,s){if(!e)return"";if(typeof e==="string"){let c={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[m,l]=c[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${l}">${y(m)}</span>`),""}if(oo(e)){let c=e.items??[],m=e.total??c.length,l=e.passed??c.filter((h)=>Yt(h.state)==="good"||["skipped","neutral"].includes(h.state.toLowerCase())).length,p=e.failed??c.filter((h)=>Yt(h.state)==="bad").length,g=e.pending??c.filter((h)=>Yt(h.state)==="warn").length,f=p>0||e.state==="fail"?"bad":g>0||e.state==="pending"?"warn":m>0||e.state==="pass"?"good":"plain",b;if(m>0){let h=p>0?` · ${p} failed`:g>0?` · ${g} running`:"";b=`${l}/${m} checks${h}`}else{let h={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};b=e.state&&h[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${f}">${y(b)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${y(e.failing.join(", "))}</span>`);return Vs(t,c)}let n=Object.entries(e);if(!n.length)return"";let a=n.map(([c,m])=>({name:c,state:String(m)})),o=a.filter((c)=>Yt(c.state)==="good"||["skipped","neutral"].includes(c.state.toLowerCase())).length,d=a.some((c)=>Yt(c.state)==="bad")?"bad":o===a.length?"good":"warn";return s.push(`<span class="cc-fact tone-${d}">${o}/${a.length} checks</span>`),Vs(t,a)}function io(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,a]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${a}">${y(n)}</span>`);return}if(t.decision){let[n,a]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${a}">${y(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${J(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let a=no(n.state),o=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${a}">${y(n.author)} · ${y(o)}</span>`)}}function Ae(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Us(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Ys(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function ro(t,e){if(!t.media?.length)return"";let s=t.media.filter((o)=>o.kind==="video"),n=t.media.filter((o)=>o.kind==="image"),a=[];if(s.length){let o=s.map((i,d)=>Ve(i,`${e}-vid-${d}`)).join("");a.push(`<div class="cc-pr-videos">${o}</div>`)}if(n.length){let o=n.map((i,d)=>pe(i,`${e}-img-${d}`)).join("");a.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${o}</div>`)}if(!a.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${a.join("")}</section>`}function co(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((a,o)=>{let i=`${s}-diag-${o}`,d=a.title?`<span class="cc-eyebrow">${y(a.title)}</span>`:"",c=a.caption?`<figcaption>${J(a.caption)}</figcaption>`:"";if(a.arch)return e?.archMounts.push({key:i,doc:a.arch}),`<div class="cc-pr-diagram">${d}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${y(i)}" data-preserve data-cc-arch-key="${y(i)}"></div>${c}</figure></div>`;let m=a.format??"mermaid";return e?.visualMounts?.push({key:i,format:m,source:a.source??""}),`<div class="cc-pr-diagram">${d}<figure class="cc-visual" data-cc-visual="${y(m)}" data-cc-visual-key="${y(i)}">${ne(a.source??"",m)}${c}</figure></div>`}).join("")}</section>`}var lo=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function ho(t){let e=t.sections;if(!e)return"";let s=[];for(let[a,o]of lo){let i=e[a];if(!i||!i.trim())continue;let d=a==="stored_data"?" highlight-warn":a==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${d}" data-pr-body="${y(a)}"><span class="cc-eyebrow">${y(o)}</span><div class="cc-prose">${gt(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${y(t.id)}"><summary>Full description</summary><div class="cc-prose">${gt(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${gt(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function po(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Ys(e),n=e.items??[],a=n.length?`<ol class="cc-stack-list">${n.map((d,c)=>{let m=d.key??(d.number!=null?`#${d.number}`:""),l=d.url??d.href,p=m?l?wt(l,m):`<strong>${y(m)}</strong>`:"",g=d.title?`<span class="cc-stack-title">${y(d.title)}</span>`:"",f=d.head?`<code class="cc-head">${y(d.head.slice(0,7))}</code>`:"",b=d.status?`<span class="cc-state-pill tone-${ot(d.status)}">${y(d.status)}</span>`:"";return`<li class="cc-stack-item${d.current?" current":""}"${d.current?' aria-current="step"':""}><span class="cc-stack-idx">${c+1}</span><span class="cc-stack-main">${p}${g}</span><span class="cc-stack-meta">${f}${b}</span></li>`}).join("")}</ol>`:"",o="";if(e.decides&&n.length){let d=n.filter((c)=>!c.current);if(d.length){let c=d.map((m)=>{let l=m.key??(m.number!=null?`#${m.number}`:m.title??"");return m.head?`${l} at ${m.head.slice(0,7)}`:l}).join(", ");o=`<p class="cc-stack-decides">One tap also decides ${y(c)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${y(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${y(s||"Stack")}</span></div>${i}${a}${o}</section>`}function Qs(t){return`<details class="cc-fold-inline" data-key="ask-${y(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${y(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function uo(t){let e=t.card??t.id,s=t.options.map(eo),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${J(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${J(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${gt(t.body)}</div>`:"",a=t.facts?.length?`<div class="cc-facts">${t.facts.map((m)=>`<span class="cc-fact">${y(m.label)}: ${J(m.value)}</span>`).join("")}</div>`:"",o=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${y(t.answered.label)}</strong>${t.answered.at?` · ${y(jt(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),d=`<div class="cc-choices">${s.map((m,l)=>{let p=m.label===t.recommended;return`<button type="button" class="cc-choice${p?" recommended":""}" data-cc-answer="${y(e)}" data-cc-label="${y(m.label)}" data-key-idx="${l+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${y(m.label)}</strong><kbd>${l+1}</kbd></span>${p?'<span class="cc-rec">Recommended</span>':""}${m.detail?`<span class="cc-opt-detail">${J(m.detail)}</span>`:""}${m.cost?`<span class="cc-opt-cost">${J(m.cost)}</span>`:""}</button>`}).join("")}</div>`,c=t.href?wt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${y(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${c}</div>
    <h3 class="cc-card-title">${y(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${J(t.why)}</p>`:""}
    ${n}
    ${a}
    ${d}
    ${o}
    ${Qs(e)}
  </article>`}function fo(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((a)=>Boolean(a&&a.trim().toLowerCase()===s))}function Zs(t,e,s="pr"){let n=t.card??t.id,a=t.options??[],o=t.key??Ae(t.repo,t.number)??t.id,i=t.url??Us(t.repo,t.number)??t.href,d=t.status?`<span class="cc-state-pill tone-${so(t.tone,ot(t.status))}">${y(t.status)}</span>`:"",c=Ys(t.stack),m=c?`<span class="cc-pill">${y(c)}</span>`:"",l=[];if(t.branch&&t.base)l.push(`<code class="cc-pr-ref">${y(t.branch)} → ${y(t.base)}</code>`);else if(t.base)l.push(`<code class="cc-pr-ref">→ ${y(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)l.push(`<span class="cc-df-count"><b class="add">+${y(t.additions??0)}</b> <b class="del">−${y(t.deletions??0)}</b></span>`);if(t.head)l.push(`<code class="cc-head">${y(t.head.slice(0,7))}</code>`);let p=[];if(t.author)p.push(`<span class="cc-muted">by ${y(t.author)}</span>`);if(t.labels?.length)for(let tt of t.labels)p.push(`<span class="cc-pill">${y(tt)}</span>`);let g=p.length?`<div class="cc-pr-meta">${p.join("")}</div>`:"",f=t.headline??t.title,b=t.headline&&t.title&&t.headline!==t.title&&!fo(t,o)?`<p class="cc-card-why">${y(t.title)}</p>`:"",h=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${J(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${J(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${J(t.lead.downstream)}</p></div>`:""}</div>`:"",r=[];if(t.risk)r.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${gt(t.risk)}</div></div>`);if(t.blocker)r.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${gt(t.blocker)}</div></div>`);let u=r.length?`<div class="cc-pr-alerts">${r.join("")}</div>`:"",w=[],$=ao(t.id,t.checks,w);io(t.review,w);let M=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(M!=null)w.push(`<span class="cc-fact">${y(zt(M,"file"))}</span>`);let C=w.length?`<div class="cc-facts">${w.join("")}</div>`:"",B=ro(t,`${s}-${t.id}`),z=co(t,e,`${s}-${t.id}`),x=ho(t),k=po(t),v=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${y(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((tt)=>`<li><code>${y(tt)}</code></li>`).join("")}</ul></details>`:"",R=new Set(t.carried??[]),O=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!R.has(t.askedHead)),P=t.answered?.head,W=Boolean(t.answered&&!t.answered.error&&P&&t.head&&P!==t.head&&!R.has(P)),D=O?`<p class="cc-pr-stale">Asked at <code>${y(t.askedHead.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:W?`<p class="cc-pr-stale">Decided at <code>${y(P.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:"",N=Boolean(t.answered&&!t.answered.error&&!W),V=a.length?`<div class="cc-pr-picks">${a.map((tt)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(tt)?" primary":""}" data-cc-answer="${y(n)}" data-cc-label="${y(tt)}"${t.head?` data-cc-head="${y(t.head)}"`:""}${N?" disabled":""}><span>${y(tt)}</span></button>`}).join("")}</div>`:"",j=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${y(t.answered.label)}</strong>${P?` · <code>${y(P.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${y(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?wt(i,o):y(o)}</span>${d}${m}</div>
      ${l.length?`<div class="cc-pr-top-right">${l.join("")}</div>`:""}
    </div>
    ${g}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${y(f)}</h3>${b}</div>
    ${h}
    ${u}
    ${C}
    ${$}
    ${B}
    ${z}
    ${x}
    ${k}
    ${v}
    ${D}
    ${t.refused?`<p class="cc-error">${y(t.refused)}</p>`:""}
    ${V}
    ${j}
    ${t.card||a.length?Qs(n):""}
  </article>`}function Ye(t){let e=ot(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=Et(t.href??`#/item/${encodeURIComponent(t.id)}`),a=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${y(n)}"><span class="cc-dot tone-${e}"></span><span>${J(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${J(t.title)}</span></span>`,o=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${y(t.id)}"><summary>${zt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((d)=>`<li><span class="cc-dot tone-bad"></span><strong>${y(d.role)}</strong><span>${y(d.reason??d.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${y(t.id)}"><summary>Full brief</summary><div class="cc-prose">${gt(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${y(t.id)}">
    <div class="cc-work-row-head">${a}<span class="cc-state-pill tone-${e}">${y(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${y(s)}</p>`:""}
    ${o}
    ${i}
  </div>`}function Xs(t,e,s,n,a,o=null,i){let d=t.items?.length?new Set(t.items):null,c=s.filter((h)=>!d||d.has(h.id)||Boolean(o&&h.card&&d.has(h.card))),m=n.filter((h)=>!d||d.has(h.id)||d.has(h.key??"")||Boolean(o&&h.card&&d.has(h.card))),l=o?c.map((h,r)=>ye(o,`${e}:cards:decision:${h.id}:${r}`,{...h,kind:"decision",card:h.card??h.id,blockKind:"cards"})):c.map(uo),p=o?m.map((h,r)=>ye(o,`${e}:cards:pr:${h.id}:${r}`,{...h,kind:"pr",card:h.card??h.id,blockKind:"cards"})):m.map((h,r)=>Zs(h,i,`${e}:pr:${r}`)),g=new Set([...s.map((h)=>h.id),...n.map((h)=>h.id)]),f=a.filter((h)=>!g.has(h.id)&&(!d||d.has(h.id))).map(Ye),b=[...l,...p,...f];if(!b.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${b.join("")}</div>`}function Qe(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function mo(t,e){let s=t.change??t.key??Ae(t.repo,t.number),n=e.find((l)=>s!=null&&(l.id===s||l.key===s)||t.repo!=null&&t.number!=null&&l.repo===t.repo&&l.number===t.number);if(!n&&!Qe(t))return null;let a=n?.repo??t.repo,o=n?.number??t.number,i=n?.key??t.key??Ae(a,o)??t.change,d=n?.id??t.id??i??"pr",c=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,m=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:d,key:i,repo:a,number:o,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??d,headline:n?.headline??t.headline,url:n?.url??t.url??Us(a,o),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:c,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:m,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Js(t,e,s,n=null,a){let o=mo(t,s),i=t.change??t.key??Ae(t.repo,t.number)??"change";if(n){let d=o?{...o,kind:"pr",card:o.card??o.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return ye(n,`${e}:change:${d.id}`,d)}if(!o)return`<p class="cc-empty">Change ${y(i)} is not in the live rows.</p>`;return Zs(o,a,e)}function tn(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ye).join("")}</div>`}function en(t,e){if(t.steps?.length){let o=new Map(e.map((c)=>[c.id,c])),i=t.steps.map((c)=>{let m=c.items??c.orders??[];if(m.length){let b=m.map((w)=>o.get(w)).filter((w)=>Boolean(w)),h=b.filter((w)=>ot(w.status)==="good").length,r=b.length||m.length,u=b.some((w)=>ot(w.status)==="bad");return{label:c.label,total:r,done:h,bad:u,pct:r?Math.round(h/r*100):0,sub:`${h} of ${r}`,state:void 0}}if(c.total!=null&&c.total>0){let b=c.done!=null?Math.min(c.done,c.total):c.state&&ot(c.state)==="good"?c.total:0,h=c.state?ot(c.state)==="bad":!1;return{label:c.label,total:c.total,done:b,bad:h,pct:Math.round(b/c.total*100),sub:c.text??`${b} of ${c.total}`,state:c.state}}let l=c.state??"todo",p=ot(l),g=p==="good"?1:0,f=p==="good"||p==="bad"?100:p==="working"?50:0;return{label:c.label,total:1,done:g,bad:p==="bad",pct:f,sub:c.text??l,state:l}}),d=i.findIndex((c)=>c.done<c.total);return`<ol class="cc-progress-steps">${i.map((c,m)=>{let l=c.state?ot(c.state):null,p=l==="good"||c.done===c.total&&c.total>0&&!c.bad?"done":c.bad?"bad":l==="working"?"now":l==="warn"?"warn":l==="todo"?"todo":l==="plain"?"muted":!c.state&&m===d?"now":"",g=c.state?` data-state="${y(c.state)}"`:"";return`<li class="${p}"${g}><i style="--done:${c.pct}%"></i><strong>${J(c.label)}</strong><small>${J(c.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((o)=>t.items.includes(o.id)):e,n=s.filter((o)=>ot(o.status)==="good").length,a=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${a.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ye).join("")}</div>
  </div>`}function sn(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((d,c)=>{let m=d.state?ot(d.state):"plain",l=d.state==="skipped"||d.state==="stopped"?" inactive":"",p=d.state?` data-state="${y(d.state)}"`:"",g=d.state?`<span class="cc-state-pill tone-${m}">${y(d.state)}</span>`:"",f=d.text?`<div class="cc-prose">${gt(d.text)}</div>`:"",b=d.image?`<div class="cc-howto-media">${pe(d.image,`${s}-step-${c}`)}</div>`:"";return`<li class="cc-howto-step tone-${m}${l}"${p}><span class="cc-howto-num tone-${m}" aria-hidden="true">${c+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${J(d.label)}</strong>${g}</div>${f}${b}</div></li>`}).join("")}</ol>`;let a=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let c=(i.items??i.orders??[]).map((f)=>a.get(f)??{id:f,title:f,status:"working"}),m=c.filter((f)=>ot(f.status)==="good").length,l=c.length?Math.round(m/c.length*100):0,p=m===c.length&&c.length>0?"good":c.some((f)=>ot(f.status)==="bad")?"bad":m>0?"warn":"plain",g=c.map((f)=>{let b=ot(f.status),h=f.href??`#/item/${encodeURIComponent(f.id)}`;return`<li>${wt(h,f.title)}<span class="cc-state-pill tone-${b}">${y(f.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${p}"><div class="cc-path-head"><strong>${y(i.label)}</strong><span>${m} of ${c.length} done</span><i style="--done:${l}%"></i></div><ul>${g}</ul></li>`}).join("")}</ol>`}var go={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},bo={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},wo=/^(\d{4})-(\d{2})-(\d{2})$/;function on(t){if(typeof t!=="string")return null;let e=t.trim().match(wo);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function xo(t,e,s){let n=on(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let a=vt(t);if(a==null)return String(t);if(e)return`${new Date(a).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${jt(a)}`;return jt(a)}function an(t,e){let n=(!e.length&&t.events?.length?t.events.map((m,l)=>({id:`ev-${l}`,at:m.at,kind:m.kind??"",text:m.text,detail:m.detail,tone:m.tone,url:m.url,href:m.href})):e.map((m)=>({id:m.id,at:m.at,kind:m.kind,text:m.text,detail:m.detail,tone:void 0,url:m.url,href:m.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let a=new Set,o=new Set;for(let m of n){let l=on(m.at);if(l!=null){let g=new Date(l);a.add(`${g.getUTCFullYear()}-${g.getUTCMonth()}-${g.getUTCDate()}`),o.add(g.getUTCFullYear());continue}let p=vt(m.at);if(p!=null){let g=new Date(p);a.add(`${g.getFullYear()}-${g.getMonth()}-${g.getDate()}`),o.add(g.getFullYear())}}let i=a.size>1,d=o.size>1;return`<ol class="cc-timeline">${n.map((m,l)=>{let p=m.id??`${m.at}:${m.kind}:${l}`,g=m.kind?go[m.kind]??m.kind:"",f=Et(m.href??m.url),b=f?wt(f,m.text):J(m.text),h=m.tone?` class="tone-${y(m.tone)}"`:"",r=g?`<strong>${y(g)}</strong> `:"",u=m.detail?`<span class="cc-muted">${J(m.detail)}</span> `:"";return`<li data-key="mom-${y(p)}"${h}><time>${y(xo(m.at,i,d))}</time><p>${r}${u}${b}</p></li>`}).join("")}</ol>`}function Xe(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,a=s.mine?" mine":s.bot?" bot":"",o=s.url?` ${wt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Xe(e.get(s.id)??[],e);return`<div class="cc-df-note${a}"><strong>${y(n)}</strong>${o}<div class="cc-prose">${gt(s.body)}</div>${i}</div>`}).join("")}function ko(t,e,s,n){let a=e.filter((l)=>l.path===t.path&&!l.reply_to),o=new Map;for(let l of a)if(l.line!=null){let p=`${l.side??"RIGHT"}:${l.line}`,g=o.get(p)??[];g.push(l),o.set(p,g)}let i=a.filter((l)=>l.line==null),d=a.some((l)=>l.bot||l.mine),c=bo[t.status??"modified"]??t.status??"",m=(t.hunks??[]).map((l)=>{let p=l.lines.map((g)=>{let f=[...g.new!=null?o.get(`RIGHT:${g.new}`)??[]:[],...g.old!=null?o.get(`LEFT:${g.old}`)??[]:[]],b=g.kind==="add"?"+":g.kind==="del"?"−":" ",h=f.length?`<tr class="cc-df-notes"><td colspan="3">${Xe(f,s)}</td></tr>`:"";return`<tr class="cc-df-${y(g.kind)}"><td class="cc-df-n">${y(g.old??"")}</td><td class="cc-df-n">${y(g.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${b}</span>${y(g.text)}</td></tr>${h}`}).join("");return`<div class="cc-df-hunk">${l.why?`<p class="cc-df-why"><strong>Why:</strong> ${J(l.why)}</p>`:""}<div class="cc-df-sec">Line ${y(l.new)}${l.section?` · ${y(l.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${p}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${y(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${c?`<em>${y(c)}</em> `:""}${y(t.path)}${t.was?` <small>from ${y(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${y(t.added)}</b> <b class="del">−${y(t.removed)}</b>${a.length?` <span class="cc-pill${d?" warn":""}">${zt(a.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Xe(i,s)}</div>`:""}
    ${m||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function rn(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let a=n.comments??[],o=new Map;for(let f of a){if(!f.reply_to)continue;let b=o.get(f.reply_to)??[];b.push(f),o.set(f.reply_to,b)}let i=n.files.reduce((f,b)=>f+(Number(b.added)||0),0),d=n.files.reduce((f,b)=>f+(Number(b.removed)||0),0),c=Number(n.more)||0,m=n.files.findIndex((f)=>a.some((b)=>b.path===f.path)),l=m>=0?m:0,p=`<div class="cc-df-head">${n.title?`<strong>${y(n.title)}</strong>`:""}<span>${zt(n.files.length+c,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${d}</b></span></div>`,g=n.files.map((f,b)=>ko(f,a,o,b===l)).join("");return`<div class="cc-df" data-key="diff-${y(n.id)}">${p}${g}${c?`<p class="cc-muted">${zt(c,"more file")} not shown.</p>`:""}</div>`}).join("")}var nn=96,Ze=1200,yo={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},vo=["path","file_path","command","pattern","query","url","prompt","title"];function ve(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=nn)return e;return`${e.slice(0,nn-1)}…`}function $o(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function Mo(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function So(t){if(t.description?.trim())return ve(t.description);let e=$o(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return ve(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let c of vo){let m=e[c];if(typeof m==="string"&&m.trim()){n=m.trim();break}}let a=Mo(t.tool),o=yo[a],i=n?ve(n):"";if(o)return i?`${o[0]} ${i}`:o[1];let d=a?`${a[0].toUpperCase()}${a.slice(1)}`:t.tool;return i?`${d}: ${i}`:d}function Lo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return ve(s);return t.reason?ve(t.reason):""}function Eo(t){if(t.length<=Ze)return t;return`${t.slice(0,Ze)}
… (${t.length-Ze} more chars truncated)`}function Ro(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Ut(t)}function To(t){let e=t.at!=null?jt(t.at):"",s=t.duration_ms!=null?Ro(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Co(t,e){let s=t.run?e.find((a)=>a.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function cn(t,e,s,n,a){let o=Co(t,e);if(!o)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=ot(o.status),d=vt(o.started),c=vt(o.finished),m=i==="working",l=d!=null&&(c!=null||m)?Ut((c??s)-d):null,p=o.role.toLowerCase()==="job",g;if(o.result&&p){let x=Lo(o),k=o.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,v=x&&x.toLowerCase()!==o.status.toLowerCase()?`<span>${y(x)}</span>`:"";g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(o.status)}</strong>${v}</p><details class="cc-fold-inline cc-run-output" data-key="output-${y(o.id)}"><summary>Output <span class="cc-pill">${zt(k,"line")}</span></summary><pre class="cc-pre"><code>${y(o.result)}</code></pre></details></section>`}else if(o.result)g=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${y(o.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${gt(o.result)}</div></details></section>`;else g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(o.status)}</strong>${o.progress||o.reason?`<span>${y(o.progress??o.reason)}</span>`:""}</p></section>`;let f=o.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${o.produced.map((x,k)=>{let v=Et(x.href),R=Et(x.url),O=v??R,P=O?wt(O,x.title):`<strong>${y(x.title)}</strong>`,W=R?Be(R):"",D=R&&(v||W&&W!==x.title)?wt(R,W,"cc-subtle-link"):"",N=x.body?`<details class="cc-fold-inline" data-key="prod-${y(o.id)}-${k}"><summary>Read record</summary><div class="cc-prose">${gt(x.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${y(o.id)}-${k}"><div class="cc-produced-head">${x.kind?`<span class="cc-pill">${y(x.kind)}</span>`:""}${P}${D}${x.path?`<code class="cc-path-code">${y(x.path)}</code>`:""}</div>${N}</div>`}).join("")}</div></section>`:"",b=n.get(o.id),h=b&&(b.status==="loaded"||b.steps.length>0)?b.steps:o.steps,r=Boolean(h?.length||b||o.has_steps===!0||o.step_count!=null&&o.step_count>0||a&&o.has_steps!==!1),u="";if(r){let x=b?.status==="loaded"||Boolean(o.steps?.length)?"1":b?.status==="loading"?"loading":"0",k=h?.length??(o.step_count!=null?Number(o.step_count)||0:void 0),v;if(b?.status==="error"&&!b.steps.length)v=`<p class="cc-error">${y(b.error??"Failed to load tool calls.")}</p>`;else if(b?.status==="loading"&&!b.steps.length)v='<p class="cc-muted">Loading tool calls…</p>';else if(h!=null)if(!h.length)v=m?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let O=h.map((D,N)=>{let V=D.ok!==!1,j=So(D),tt=To(D),ut=V?"":'<span class="cc-step-status tone-bad">failed</span>',Rt=`<span class="cc-dot tone-${V?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${y(j)}</span>${ut}${tt?`<span class="cc-step-meta">${y(tt)}</span>`:""}`,$t=`rstep-${y(o.id)}-${y(D.id??String(N))}`;if(D.input||D.output){let ct=D.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${y(D.input)}</code></pre></div>`:"",at=D.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${y(Eo(D.output))}</code></pre></div>`:"";return`<li data-key="${$t}"><details><summary>${Rt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${y(D.tool)}</code></div>${ct}${at}</div></details></li>`}return`<li class="cc-step-plain" data-key="${$t}">${Rt}</li>`}).join(""),P=b?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':b?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${y(o.id)}" data-after="${y(b.next)}">Load more calls</button></div>`:"",W=b?.status==="error"?`<p class="cc-error">${y(b.error??"Failed to load more tool calls.")}</p>`:"";v=`<ol class="cc-run-steps">${O}</ol>${P}${W}`}else v='<p class="cc-muted">Open to load tool calls.</p>';let R=k!=null&&(h!=null||k>0)?` <span class="cc-pill">${b?.next!=null?`First ${zt(k,"call")}`:zt(k,"call")}</span>`:"";u=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${y(o.id)}" data-cc-steps-run="${y(o.id)}" data-cc-steps-loaded="${x}"${m?' data-cc-steps-live="1"':""}><summary>What it did${R}</summary>${v}</details></section>`}let w=[];if(o.dollars!=null)w.push(["Spend",we(o.dollars)]);if(o.model)w.push(["Model",o.model]);if(l)w.push(["Duration",l]);if(o.host)w.push(["Host",o.host]);if(o.about)w.push(["For",o.about]);let $=o.tokens?Object.entries(o.tokens):[],M=[];if(o.attach)M.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${y(o.attach)}</code></pre></div>`);if($.length)M.push(`<dl class="cc-facts-grid">${$.map(([x,k])=>`<div class="cc-fact-box"><dt>${y(`${x} tokens`)}</dt><dd>${y(Number(k).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let C=M.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${y(o.id)}"><summary>Details</summary><div class="cc-run-details-body">${M.join("")}</div></details>`:"",B=w.length||C?`<section class="cc-run-section" data-run-section="facts">${w.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${w.map(([x,k])=>`<div class="cc-fact-box"><dt>${y(x)}</dt><dd>${y(k)}</dd></div>`).join("")}</dl>`:""}${C}</section>`:"",z=o.title&&o.title!==t.title?o.title:"";return`<div class="cc-run" data-key="run-${y(o.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${y(o.status)}</span><strong>${y(o.role)}</strong>${z?`<span class="cc-muted">${y(z)}</span>`:""}</div>
    ${g}
    ${f}
    ${u}
    ${B}
  </div>`}function Oe(t,e){return t.id??`${t.kind}-${e}-${se(t.title??t.kind)}`}function ts(t,e,s){let n=s?t[s]:void 0,a=e?t[e]:void 0,o=t.all,i={};for(let d of[o,a,n]){if(!d)continue;for(let[c,m]of Object.entries(d))if(m!==void 0)i[c]=m}return i}function Bo(t){return`<section class="cc-glance tone-${y(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${y(t.tone)}" aria-hidden="true"></span><strong>${y(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${J(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${J(t.next)}</strong>${t.why?`<span class="cc-glance-why">${J(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function Ao(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${y(e)}" data-preserve data-cc-arch-key="${y(e)}"></div>`}function Oo(t,e,s){let n=(e.decisions??[]).find((a)=>a.card===s||a.id===s);if(n)return n;for(let a of Object.values(t)){let o=a.decisions?.find((i)=>i.card===s||i.id===s);if(o)return o}return}function zo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((a)=>a.id===e||a.key===e);if(n)return n}return}function jo(t,e,s,n){let a="scope"in t?t.scope:void 0,o=ts(n.rows,a,t.id);switch(t.kind){case"text":return Bs(t);case"story":return As(t,e,n.storySteps.get(e)??0);case"callout":return Os(t);case"risk":return zs(t);case"compare":return js(t);case"before_after":return Hs(t,e);case"table":return Ws(t);case"options":{if(n.hostedCards){let i=t.card?Oo(n.rows,o,t.card):void 0,d=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return ye(n.hostedCards,`${e}:options:${d.id}:${s}`,d)}return Ps(t)}case"status":return Fs(t);case"change":{let i=o.prs??[],d=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),c=n.hostedCards&&d&&!i.some((m)=>m.id===d||m.key===d)?zo(n.rows,d):void 0;return Js(t,`${e}:${s}`,c?[...i,c]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return Rs(t,`${e}:${s}`);case"image":return Ts(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${Ao(n,`${e}:${s}`,t.arch)}${i}</figure>`;let d=t.format??"mermaid";return n.visualMounts?.push({key:e,format:d,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${y(d)}" data-cc-visual-key="${y(e)}">${ne(t.source??"",d)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${y(e)}">${Es(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${ne(t.source,t.language??"")}${i}</figure>`}case"diff":return rn(t,o.diffs??[]);case"tasks":{let i=t.items?.length?(o.tasks??[]).filter((d)=>t.items.includes(d.id)):o.tasks??[];return qs(t,i,n.now)}case"cards":return Xs(t,`${e}:${s}`,o.decisions??[],o.prs??[],o.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return tn(t,o.items??[]);case"progress":return en(t,o.items??[]);case"path":return sn(t,o.items??[],`${e}:${s}`);case"timeline":return an(t,o.moments??[]);case"run":return cn(t,o.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${y(e)}" data-preserve data-cc-custom-key="${y(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${y(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${y(e)}"></iframe></div>`}default:return""}}function Je(t,e,s,n,a=!1){let o=jo(t,e,s,n),i=y(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${o}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(a)return`<div class="cc-tab-inner cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${o}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${o}</section>`}let d=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,c=t.kind==="change"&&Qe(t),m=!a&&!c&&t.title?`<h2 class="cc-block-title">${y(t.title)}</h2>`:"",l=!a&&d?`<p class="cc-block-intro">${J(t.text)}</p>`:"",p=`${m}${l}${o}`;if(a)return`<div class="cc-tab-inner" data-key="${y(e)}" data-cc-block="${i}">${p}</div>`;return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${p}</section>`}function Ho(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((a)=>a.b.kind==="change"?a.b.repo:void 0).filter((a)=>Boolean(a)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function ln(t,e){let s=[],n=new Set;for(let a=0;a<t.blocks.length;a++){let o=t.blocks[a],i=Oe(o,a);if(o.group){if(n.has(o.group))continue;n.add(o.group);let d=o.group,c=t.blocks.map((f,b)=>({b:f,idx:b,key:Oe(f,b)})).filter((f)=>f.b.group===d),m=`grp-${se(d)}`,l=Math.min(e.groupTabs.get(m)??0,c.length-1),p=c[l],g=c.map((f,b)=>{let h=Ho(f.b,c);return`<button type="button" role="tab" aria-selected="${b===l}" class="cc-tab${b===l?" on":""}" data-cc-tab="${y(m)}" data-index="${b}">${y(h)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${y(m)}" data-cc-group-key="${y(m)}" data-cc-group-len="${c.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${y(d)}</h2><div class="cc-tablist" role="tablist">${g}</div></div><div class="cc-tabpanel" role="tabpanel">${Je(p.b,p.key,p.idx,e,!0)}</div></section>`);continue}if(o.fold){let d=o.title||o.kind.replace(/_/g," "),c=o.text&&o.kind!=="text"&&o.kind!=="callout"&&o.kind!=="risk"&&o.kind!=="status"?`<span>${y(o.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${y(i)}"><summary><strong>${y(d)}</strong>${c}</summary><div class="cc-fold-body">${Je(o,i,a,e,!0)}</div></details>`);continue}s.push(Je(o,i,a,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${y(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${J(t.summary)}</p>`:""}
    </header>
    ${t.glance?Bo(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Wo(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let a=0;a<s.length;a++){let o=s[a].id;if(o)n.set(o,a)}for(let a of e){let o=a.id?n.get(a.id):void 0;if(o!=null)s[o]=a;else{if(a.id)n.set(a.id,s.length);s.push(a)}}return s}var dn="[data-cc-arch-key], [data-smap], .smap, dialog.smap-dialog";class es extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=Ms,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#K(e)),this.#t.addEventListener("input",(e)=>this.#V(e)),this.#t.addEventListener("submit",(e)=>this.#Y(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#_(e),!0),this.addEventListener("keydown",(e)=>this.#Z(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,a]of Object.entries(t))s[n]={...s[n]??{},...a};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},a=ln(this.#s,n);if(ys(this.#h,a),this.#q(),this.#j(),this.#O(),this.#W(t),this.#H(e),this.#D(),this.#b)this.#F(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#H(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let a=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!a)continue;let o=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===a){if(a.dataset.archState=i.ready?"ready":"loading",i.digest!==o)i.digest=o,i.handle.update(n);continue}if(i)i.handle.destroy();a.dataset.archState="loading";let d=bs(a,n,{compact:!1}),c={host:a,handle:d,digest:o,ready:!1};this.#i.set(s,c),d.ready.then(()=>{if(this.#i.get(s)?.handle===d)c.ready=!0,a.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#W(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,a]of this.#d)if(!s.has(n))a.el.remove(),this.#d.delete(n);for(let{slotName:n,card:a}of t){let o=JSON.stringify(a),i=this.#d.get(n);if(i&&i.digest===o&&i.renderer===e)continue;let d=i?.el??document.createElement("div");if(d.className="cc-card-host",d.slot=n,d.dataset.ccCardHost=a.card??a.id,!i)this.appendChild(d);d.replaceChildren(),this.#d.set(n,{el:d,digest:o,renderer:e}),e(a,d)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#O());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),a=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,o=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",a>0)if(a>o*1.45){let i=Math.round(Math.min(a,Math.max(o*1.15,a*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(a)}px`}#O(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#P(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let a=t.querySelector(":scope > figcaption"),o=Array.from(t.childNodes).filter((d)=>d!==a);if(!o.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let d of o)n.appendChild(d);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),a)t.insertBefore(s,a);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#F(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:a}of t){let o=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!o)continue;o.dataset.ccVisualState="loading",Promise.resolve(e(o,n,a)).then(()=>{if(o.isConnected)this.#P(o)}).catch(()=>{}).finally(()=>{if(o.isConnected)o.dataset.ccVisualState="ready"})}}#D(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Oe(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let a=se(`${s.html??""}
${s.css??""}
${s.code??""}`),o=this.#l.get(e);if(!o||o.iframe!==n||o.digest!==a){let i={iframe:n,block:s,key:e,digest:a,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=$s(e,s)}else if(o.block=s,o.ready)this.#z(o)}}#z(t){let e=t.block.scope??"all",s=ts(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#z(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let a=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(a,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let a=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(a,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let a=Array.isArray(e.picks)?e.picks.filter((o)=>typeof o?.card==="string"&&typeof o?.label==="string"):[];if(a.length)this.#n("cc-answers",{picks:a,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let a=Et(e.route);if(a)this.#n("cc-open",{route:a,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let a=e.closest("[data-cc-step]");if(a?.dataset.ccStep&&a.dataset.index!=null){this.#c.set(a.dataset.ccStep,Number(a.dataset.index)),this.#e();return}let o=e.closest("[data-cc-tab]");if(o?.dataset.ccTab&&o.dataset.index!=null){this.#x.set(o.dataset.ccTab,Number(o.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let d=e.closest("[data-cc-seek]");if(d?.dataset.ccSeek&&d.dataset.ccAt!=null){let m=d.dataset.ccSeek,l=Number(d.dataset.ccAt),p=this.#t.querySelector(`video[data-cc-video="${CSS.escape(m)}"]`);if(p&&Number.isFinite(l))p.currentTime=l,this.#L(m,l);return}let c=e.closest("[data-cc-zoom-src]");if(c?.dataset.ccZoomSrc){let m=de(c.dataset.ccZoomSrc);if(m){let l=c.dataset.ccZoomAlt??"",p=c.dataset.ccZoomCaption||l;this.#G(m,l,p)}return}}#G(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(d)=>{if(d.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let a=document.createElement("figure");a.className="cc-lightbox-figure";let o=document.createElement("img");if(o.className="cc-lightbox-img",o.src=t,o.alt=e,a.append(o),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,a.append(i)}this.#r.replaceChildren(n,a),this.#r.showModal()}#_(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#q(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),a=0;for(let o=0;o<n.length;o++)if(Number(n[o].dataset.ccAt??0)<=e+0.05)a=o;for(let o=0;o<n.length;o++){let i=o===a;n[o].classList.toggle("on",i),n[o].setAttribute("aria-pressed",String(i))}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let a=s.dataset.ccStepsLive==="1";if(a)t.add(n);let o=this.#k.has(n);if(!s.open||!a&&!o)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let a=this.#w;if(!a)return;let o=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:o}),this.#e();Promise.resolve().then(()=>a(t,e)).then((d)=>{if(this.#p.get(t)!==i)return;let c=Array.isArray(d)?{steps:d}:d;this.#a.set(t,{status:"loaded",steps:Wo(o,c.steps),next:c.next}),this.#e()}).catch((d)=>{if(this.#p.get(t)!==i)return;let c=d instanceof Error?d.message:String(d);this.#a.set(t,{status:"error",steps:o,error:c}),this.#e()})}#Y(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Q(t){if(this.#t.querySelector("dialog.smap-dialog[open]")||this.querySelector("dialog.smap-dialog[open]"))return!0;for(let s of t){if(s===this)break;if(s instanceof Element&&s.matches(dn))return!0}let e=this.#t.activeElement;if(!e&&document.activeElement&&document.activeElement!==this&&this.contains(document.activeElement))e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return Boolean(e?.closest(dn))}#Z(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;let e=t.composedPath();if(e.some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,a=Number(s.dataset.ccStoryLen??0),o=this.#c.get(n)??0;if(o<a-1)t.preventDefault(),this.#c.set(n,o+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,a=this.#c.get(n)??0;if(a>0)t.preventDefault(),this.#c.set(n,a-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,a=Number(s.dataset.ccGroupLen??0);if(a>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+a)%a;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){if(this.#Q(e))return;let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function hn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,es)}hn();export{hn as defineCcPage,es as CcPage};
