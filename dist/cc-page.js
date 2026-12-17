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
`,ls={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},fn={...ls,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ds={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:13,weight:650,lh:16,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:13,weight:700,lh:16,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},mn={...ds,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},os={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},gn={sketch:{ty:ls,glimpse:fn,ly:os,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ds,glimpse:mn,ly:{...os,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var bn={main:0,background:1,control:2},je=["Main path","Background","Control"],wn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},xn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},as={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},kn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},is=new Set(["service","worker","app"]),me=new Set(["store","log"]),yn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},Le={ok:"✓",fail:"✗",warn:"!",info:""},vn={ok:"ok",fail:"fail",pending:"wait"},wt=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Lt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},ge=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),gt=(t,e,s)=>Math.max(e,Math.min(s,t)),ct=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),Ee=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),le=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),$n=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),Re=null,Te=new Map,ht=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Te.has(s))Re=Re||document.createElement("canvas").getContext("2d"),Re.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Te.set(s,Re.measureText(t).width);return Te.get(s)},Mn=(t,e,s)=>{if(ht(t,s)<=e)return[t];let n=[],o="";for(let a of t.split(/(?<=[/_.:-])/))for(let i of ht(a,s)>e?[...a]:[a])if(o&&ht(o+i,s)>e)n.push(o),o=i;else o+=i;if(o)n.push(o);return n},pt=(t,e,s)=>{let n=[],o="";for(let a of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>Mn(i,e,s))){let i=o?`${o} ${a}`:a;if(!o||ht(i,s)<=e)o=i;else n.push(o),o=a}if(o)n.push(o);return n},Sn=(t,e,s,n=!1)=>{let o=pt(t,e,s),a=e;if(!n&&o.length>2){let c=pt(t,e*1.3,s);if(c.length<o.length)o=c,a=e*1.3}if(o.length<2)return o;let i=Math.min(a,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((c)=>ht(c,s)))),d=a;while(d-i>2){let c=(i+d)/2;if(pt(t,c,s).length<=o.length)d=c;else i=c}return pt(t,d,s)},hs=0,De=new Set,be=!1,He=()=>be||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,rs=!1,Ln=()=>{if(rs)return;rs=!0;let t=()=>{for(let e of De)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{be=!0,t()}),addEventListener("afterprint",()=>{be=!1,t()})},We=null,En=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},Rn=()=>{if(!We){let t=En().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));We=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Te.clear(),hs+=1})}return We},Tn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=un,(s?e:document.head).append(n)},Cn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Bn=()=>{let t=(n,o)=>{let a=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",o.fill||"none"),i.setAttribute("stroke",o.stroke||"#000"),i.setAttribute("stroke-width",o.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),o.strokeLineDash)i.setAttribute("stroke-dasharray",o.strokeLineDash.join(" "));return a.append(i),a},e=(n,o)=>`M ${n.map(([a,i])=>`${a} ${i}`).join(" L ")}${o?" Z":""}`,s=(n,o,a,i)=>`M ${n-a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n+a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n-a/2} ${o} Z`;return{line:(n,o,a,i,d)=>t(`M ${n} ${o} L ${a} ${i}`,d),linearPath:(n,o)=>t(e(n,!1),o),polygon:(n,o)=>t(e(n,!0),o),path:(n,o)=>t(n,o),circle:(n,o,a,i)=>t(s(n,o,a,a),i),ellipse:(n,o,a,i,d)=>t(s(n,o,a,i),d),rectangle:(n,o,a,i,d)=>{let c=Math.max(0,Math.min(8,a/4,i/4));return t(`M ${n+c} ${o} H ${n+a-c} Q ${n+a} ${o} ${n+a} ${o+c} V ${o+i-c} Q ${n+a} ${o+i} ${n+a-c} ${o+i} H ${n+c} Q ${n} ${o+i} ${n} ${o+i-c} V ${o+c} Q ${n} ${o} ${n+c} ${o} Z`,d)}}};function cs(t,e,s,n){let o=Object.entries(t),a=n||[],i=(f,g,b,r,h,w)=>{let v=Math.min(f,b),S=Math.max(f,b),T=Math.min(g,r),C=Math.max(g,r);return S>h.x-w&&v<h.x+h.w+w&&C>h.y-w&&T<h.y+h.h+w},d=(f,g,b)=>{for(let r=0;r<f.length-1;r++){let[h,w]=f[r],[v,S]=f[r+1];for(let[T,C]of o){if(T===g&&r===0||T===b&&r===f.length-2)continue;if(i(h,w,v,S,C,7))return!0}}return!1},c=(f)=>f.slice(1).reduce((g,b,r)=>g+Math.abs(b[0]-f[r][0])+Math.abs(b[1]-f[r][1]),0),u=(f,g)=>{let b=0;for(let r=0;r<f.length-1;r++){let[h,w]=f[r],[v,S]=f[r+1];for(let T of g)for(let C=0;C<T.length-1;C++){let[j,x]=T[C],[k,M]=T[C+1],R=w===S;if(R===(x===M)){if(R&&Math.abs(w-x)<6&&Math.min(h,v)<Math.max(j,k)&&Math.min(j,k)<Math.max(h,v))b+=2;if(!R&&Math.abs(h-j)<6&&Math.min(w,S)<Math.max(x,M)&&Math.min(x,M)<Math.max(w,S))b+=2;continue}let[P,H,N]=R?[h,v,w]:[j,k,x],[Y,D,z]=R?[j,x,M]:[h,w,S];if(Y>Math.min(P,H)&&Y<Math.max(P,H)&&N>Math.min(D,z)&&N<Math.max(D,z))b+=1}}return b},l=(f,g)=>{let b=t[f],r=t[g],h=[],w=b.x+b.w/2,v=b.y+b.h/2,S=r.x+r.w/2,T=r.y+r.h/2,C=Math.max(b.y,r.y),j=Math.min(b.y+b.h,r.y+r.h);if(j-C>=22){let z=(C+j)/2;if(b.x+b.w<=r.x)h.push({pts:[[b.x+b.w,z],[r.x,z]],straight:!0});else if(r.x+r.w<=b.x)h.push({pts:[[b.x,z],[r.x+r.w,z]],straight:!0})}let x=Math.max(b.x,r.x),k=Math.min(b.x+b.w,r.x+r.w);if(k-x>=22){let z=(x+k)/2;if(b.y+b.h<=r.y)h.push({pts:[[z,b.y+b.h],[z,r.y]],straight:!0});else if(r.y+r.h<=b.y)h.push({pts:[[z,b.y],[z,r.y+r.h]],straight:!0})}let M=gt(T,b.y+14,b.y+b.h-14),R=gt(v,r.y+14,r.y+r.h-14),O=gt(S,b.x+14,b.x+b.w-14),P=gt(w,r.x+14,r.x+r.w-14),H=(z,Q)=>Q>z.x+z.w?z.x+z.w:z.x,N=(z,Q)=>Q>z.y+z.h?z.y+z.h:z.y,Y=(z,Q)=>Q>=z.x+z.w||Q<=z.x,D=(z,Q)=>Q>=z.y+z.h||Q<=z.y;if(D(r,M)&&Y(b,P))h.push({pts:[[H(b,P),M],[P,M],[P,N(r,M)]]});if(Y(r,O)&&D(b,R))h.push({pts:[[O,N(b,R)],[O,R],[H(r,O),R]]});for(let z of e){if(!Y(b,z)||!Y(r,z))continue;if(Math.abs(M-R)<1)h.push({pts:[[H(b,z),M],[H(r,z),R]],straight:!0,via:!0});else h.push({pts:[[H(b,z),M],[z,M],[z,R],[H(r,z),R]],gut:["v",z]})}for(let z of s){if(!D(b,z)||!D(r,z))continue;if(Math.abs(O-P)<1)continue;h.push({pts:[[O,N(b,z)],[O,z],[P,z],[P,N(r,z)]],gut:["h",z]})}return h},p=(f,g,b)=>{let r=0;for(let h=0;h<f.length-1;h++){let[w,v]=f[h],[S,T]=f[h+1];for(let[C,j]of o){if(C===g&&h===0||C===b&&h===f.length-2)continue;if(i(w,v,S,T,j,7))r+=1}}return r},m=(f,g)=>{let b=t[f],r=t[g],h=b.y+b.h/2,w=r.y+r.h/2,v=b.x+b.w/2,S=r.x+r.w/2,T=(M,R)=>R>=M.x+M.w||R<=M.x,C=(M,R)=>R>=M.y+M.h||R<=M.y,j=(M,R)=>R>M.x+M.w?M.x+M.w:M.x,x=(M,R)=>R>M.y+M.h?M.y+M.h:M.y,k=[];for(let M of s){for(let R of e){if(!T(b,R))continue;for(let O of e){if(!T(r,O))continue;k.push({pts:[[j(b,R),h],[R,h],[R,M],[O,M],[O,w],[j(r,O),w]]})}if(C(r,M))k.push({pts:[[j(b,R),h],[R,h],[R,M],[S,M],[S,x(r,M)]]})}if(C(b,M)){for(let R of e)if(T(r,R))k.push({pts:[[v,x(b,M)],[v,M],[R,M],[R,w],[j(r,R),w]]})}}return k.map((M)=>({...M,pts:M.pts.filter((R,O,P)=>O===0||R[0]!==P[O-1][0]||R[1]!==P[O-1][1])}))};return(f,g,b,r=null,h=200)=>{let w=null,v=(S)=>c(S.pts)+(S.pts.length-2)*48+u(S.pts,b)*36+a.reduce((T,C)=>T+S.pts.slice(1).filter((j,x)=>i(S.pts[x][0],S.pts[x][1],j[0],j[1],C,2)).length,0)*400+(r!=null&&S.gut?.[0]==="v"&&Math.abs(S.gut[1]-r)>1?h:0);for(let S of[...l(f,g),...m(f,g)]){if(S.via)continue;if(d(S.pts,f,g))continue;let T=v(S);if(!w||T<w.score)w={...S,score:T}}if(w)return w;for(let S of[...l(f,g),...m(f,g)]){if(S.via)continue;let T=p(S.pts,f,g)*2000+v(S);if(!w||T<w.score)w={...S,score:T,loose:!0}}return w}}function Pe(t,e=null){let s=new Map;t.forEach((a)=>{if(!a||!a.gut)return;let i=1,[d,c]=a.gut,[u,l]=[a.pts[i],a.pts[i+1]],p=d==="v"?Math.min(u[1],l[1]):Math.min(u[0],l[0]),m=d==="v"?Math.max(u[1],l[1]):Math.max(u[0],l[0]),f=`${d}${Math.round(c)}`;if(!s.has(f))s.set(f,[]);s.get(f).push({r:a,kind:d,at:c,lo:p,hi:m})});let n=(a,i)=>{if(!e)return!0;let d=a.at+i;return!e.some((c)=>a.kind==="v"?a.lo<c.y+c.h+7&&a.hi>c.y-7&&d>c.x-8&&d<c.x+c.w+8:a.lo<c.x+c.w+7&&a.hi>c.x-7&&d>c.y-8&&d<c.y+c.h+8)},o=e?[0,10,-10,20,-20,30,-30,40,-40,50,-50,60,-60]:[0,10,-10,20,-20,30,-30,40,-40];for(let a of s.values()){let i=[];for(let d of a){let c=0;for(let l of o)if(n(d,l)&&!i.some((p)=>p.off===l&&p.lo<d.hi+14&&d.lo<p.hi+14)){c=l;break}i.push({off:c,lo:d.lo,hi:d.hi});let u=d.kind==="v"?0:1;d.r.pts[1][u]+=c,d.r.pts[2][u]+=c}}}function Fe(t,e=null,s=!1,n=!1){let o=t.map((r)=>({...r})),a=[],i=(r)=>e?Math.max(0,e.x0-r.x)+Math.max(0,r.x+r.w-e.x1):0,d=(r)=>s&&r>0?1e4+r*20:r*8,c=(r,[[h,w],[v,S]])=>{let T=Math.ceil(Math.hypot(v-h,S-w)/3);for(let C=0;C<=T;C++){let j=h+(v-h)*C/T,x=w+(S-w)*C/T;if(j>r.x&&j<r.x+r.w&&x>r.y&&x<r.y+r.h)return!0}return!1},u=(r)=>o.every((h)=>!(r.x<h.x+h.w&&h.x<r.x+r.w&&r.y<h.y+h.h&&h.y<r.y+r.h))&&!a.some((h)=>c(r,h)),l=(r,h)=>{for(let w=0;w<r.length-1;w++){let[v,S]=r[w],[T,C]=r[w+1];if(Math.max(v,T)>h.x&&Math.min(v,T)<h.x+h.w&&Math.max(S,C)>h.y&&Math.min(S,C)<h.y+h.h)return!0}return!1},p=(r,h,w)=>[[gt(h,r.x,r.x+r.w),gt(w,r.y,r.y+r.h)],[h,w]],m=(r,[h,w],[v,S])=>{let T=(v-h)**2+(S-w)**2,C=T?gt(((r.x+r.w/2-h)*(v-h)+(r.y+r.h/2-w)*(S-w))/T,0.15,0.85):0.5;return p(r,h+(v-h)*C,w+(S-w)*C)},f=([[r,h],[w,v]])=>{let S=Math.ceil(Math.hypot(w-r,v-h)/4);for(let T=1;T<S;T++){let C=r+(w-r)*T/S,j=h+(v-h)*T/S;if(o.some((x)=>C>x.x&&C<x.x+x.w&&j>x.y&&j<x.y+x.h))return!0}return!1},g=(r,h,w,v,S,T,C,j)=>{let x=(M,R)=>{if(!u(M))return null;let O=v.filter((Y)=>l(Y,M)).length,P=C?C(M):null;if(S&&(S==="clear"&&O||!P))return null;let H=P?v.filter((Y)=>Y!==j&&l(Y,{x:Math.min(P[0][0],P[1][0]),y:Math.min(P[0][1],P[1][1]),w:Math.max(1,Math.abs(P[1][0]-P[0][0])),h:Math.max(1,Math.abs(P[1][1]-P[0][1]))})).length:0,N=i(M);return{r:M,cost:O,ox:N,lc:H,score:O*4000+d(N)+H*14+R*0.4}},k=null;for(let M=30;M<=(T||520);M+=14){let R=null;for(let O=0;O<24;O++){let P=O/24*Math.PI*2,H=x({x:h+Math.cos(P)*M-r.w/2,y:w+Math.sin(P)*M-r.h/2,w:r.w,h:r.h},M);if(H&&(!R||H.score<R.score))R=H}if(R){if(!k||R.score<k.score)k=R;if(!R.cost&&!R.ox&&!R.lc)return R.r}}if(s&&e&&e.x1-r.w>=e.x0&&(!k||k.cost||k.ox)){let M=e.x0,R=e.x1-r.w,O=[],P=(D)=>{let z=gt(D,M,R);if(!O.some((Q)=>Math.abs(Q-z)<4))O.push(z)};for(let D of[h-r.w/2,h-r.w-5,h+5,M,R])P(D);for(let D=M+20;D<R;D+=24)P(D);let H=T||520,N=j?.length?Math.min(...j.map((D)=>D[1])):w,Y=j?.length?Math.max(...j.map((D)=>D[1])):w;for(let D of o)for(let z of[D.y+D.h+0.5,D.y-r.h-0.5]){let Q=z+r.h/2;if(Q<N-H||Q>Y+H)continue;for(let mt of O){let kt=x({x:mt,y:z,w:r.w,h:r.h},Math.hypot(mt+r.w/2-h,Q-w));if(kt&&(!k||kt.score<k.score))k=kt}}}return k?k.r:null},b=(r,h,w,v)=>{let S=[];for(let D=0;D<h.length-1;D++)S.push([h[D],h[D+1],Math.abs(h[D+1][0]-h[D][0])+Math.abs(h[D+1][1]-h[D][1])]);S.sort((D,z)=>z[2]-D[2]);let T=null;if(S.forEach(([D,z,Q],mt)=>{if(Q<10)return;let kt=Math.abs(D[1]-z[1])<Math.abs(D[0]-z[0]),Mt=Math.min(90,Math.ceil(Q/(s?8:12))),lt=e&&!kt&&Q>(s?40:120)?Array.from({length:Mt},(Dt,ut)=>(ut+0.5)/Mt):[0.5,0.38,0.62,0.26,0.74,0.14,0.86],it=e?s?[5,11,18,26,36,48,62]:[5,13,24,38,52,68]:[5,13,24,38];for(let Dt of lt){let ut=D[0]+(z[0]-D[0])*Dt,bt=D[1]+(z[1]-D[1])*Dt,ft=s&&e?gt(ut-r.w/2,e.x0,Math.max(e.x0,e.x1-r.w)):ut-r.w/2;for(let Rt of it){let oe=kt?[[ut-r.w/2,bt-r.h-Rt],[ut-r.w/2,bt+Rt],...ft!==ut-r.w/2?[[ft,bt-r.h-Rt],[ft,bt+Rt]]:[]]:[[ut+Rt,bt-r.h/2],[ut-r.w-Rt,bt-r.h/2]];for(let[Pt,Kt]of oe){let at={x:Pt,y:Kt,w:r.w,h:r.h};if(!u(at))continue;let Nt=w.filter((zt)=>l(zt,at)).length,Ft=!n?null:kt?{x:at.x,y:at.y>bt?bt+0.5:at.y+at.h,w:at.w,h:Math.max(0,(at.y>bt?at.y-bt:bt-at.y-at.h)-0.5)}:{x:at.x>ut?ut+0.5:at.x+at.w,y:at.y,w:Math.max(0,(at.x>ut?at.x-ut:ut-at.x-at.w)-0.5),h:at.h},It=Ft&&Ft.w>0&&Ft.h>0?w.filter((zt)=>zt!==h&&l(zt,Ft)).length:0,Tt=i(at),Ct=Math.abs(Dt-0.5)*30+Rt*1.1+mt*8+Nt*4000+It*400+d(Tt);if(!T||Ct<T.cost)T={r:at,cost:Ct,n:Nt,ox:Tt}}}}}),T&&!T.n&&!T.ox)return o.push(T.r),{r:T.r,leader:null};let[C,j]=S[0]||[h[0],h[h.length-1]],x=(C[0]+j[0])/2,k=(C[1]+j[1])/2,M=v?(D)=>m(D,C,j):(D)=>p(D,x,k),R=(D)=>S.flatMap(([z,Q])=>[0.5,0.3,0.7,0.15,0.85].map((mt)=>p(D,z[0]+(Q[0]-z[0])*mt,z[1]+(Q[1]-z[1])*mt))).find((z)=>!f(z))||null,O=(D)=>{let z=M(D);return f(z)?R(D):z},P=g(r,x,k,w,"clear",e?360:140,O,h);if(T&&!T.n&&!(s&&T.ox)&&(!P||i(P)>=T.ox))return o.push(T.r),{r:T.r,leader:null};let H=(s?P&&!i(P):P)?P:g(r,x,k,w,"clear",520,O,h);if(s&&T&&!T.ox&&(!H||i(H)>0))return o.push(T.r),{r:T.r,leader:null};if(T&&!H)return o.push(T.r),{r:T.r,leader:null};let N=(s&&H&&i(H)?null:H)||g(r,x,k,w,"tied",520,O,h)||(s?H:null)||g(r,x,k,w,null,520,null,h);if(!N)return null;let Y=O(N);if(o.push(N),Y)a.push(Y);return{r:N,leader:Y}};return b.around=(r,h,w,v)=>{let S=[],T=(R)=>s&&e?gt(R,e.x0,Math.max(e.x0,e.x1-r.w)):R;for(let R of[12,26,44])S.push([h.x+h.w+R,h.y+h.h-r.h+8],[h.x+h.w+R,h.y-4],[T(h.x+h.w-r.w+20),h.y+h.h+R],[T(h.x),h.y+h.h+R],[T(h.x+h.w-r.w),h.y-r.h-R],...s?[[T(h.x),h.y-r.h-R]]:[],[h.x-r.w-R,h.y+h.h-r.h],[h.x-r.w-R,h.y]);let C=(R)=>v?Math.max(0,v.x-R.x)+Math.max(0,R.x+R.w-v.x-v.w)+Math.max(0,v.y-R.y)+Math.max(0,R.y+R.h-v.y-v.h):0,j=(R)=>w.filter((O)=>l(O,R)).length,x=null,k=null;if(S.forEach(([R,O],P)=>{let H={x:R,y:O,w:r.w,h:r.h};if(!u(H))return;let N=j(H),Y=i(H),D=P+N*4000+C(H)*0.6+d(Y);if(!x||D<x.cost)x={r:H,cost:D,n:N,ox:Y};if(!N&&(!k||Y<k.ox))k={r:H,n:0,ox:Y}}),x&&(x.n||x.ox)){let R=h.x+h.w/2,O=h.y+h.h/2;for(let P of[!1,!0]){let H=P&&x.n?k:null;for(let N=30;N<=260&&(x.n||x.ox&&!P);N+=14)for(let Y=0;Y<24;Y++){let D=Y/24*Math.PI*2,z={x:R+Math.cos(D)*N-r.w/2,y:O+Math.sin(D)*N-r.h/2,w:r.w,h:r.h};if(!u(z)||j(z)||!P&&C(z))continue;let Q=i(z);if(!e||!Q){x={r:z,n:0,ox:0},H=null;break}if(P&&x.n&&(!H||Q<H.ox))H={r:z,n:0,ox:Q}}if(H)x=H}}let M=x?x.r:g(r,h.x+h.w/2,h.y+h.h/2,w);if(M)o.push(M);return M},b.add=(r)=>o.push(r),b.free=u,b}var ce=(t,e)=>{let s=t.slice(1).map((n,o)=>{let a=t[o],i=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]);return{h:i,off:e*(i?Math.sign(n[0]-a[0]):Math.sign(n[1]-a[1]))}});return t.map(([n,o],a)=>{let i=n,d=o;for(let c of a===0?[s[0]]:a===t.length-1?[s[s.length-1]]:[s[a-1],s[a]])if(c.h)d=o+c.off;else i=n-c.off;return[i,d]})};function Ie(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],o=t.links||[],a=t.stories||[],i=t.path&&t.path.steps||[],d={},c={},u=(r,h)=>{if(Object.hasOwn(d,r))s.push(`id "${r}" is used twice; ids are unique across groups, blocks, parts and stories`);else d[r]=h};for(let r of n)u(r.id,"group");for(let r of t.blocks){u(r.id,"block"),c[r.id]=r.id;for(let h of r.parts||[])u(h.id,"part"),c[h.id]=r.id}for(let r of a)u(r.id,"story");let l=ge(n);for(let r of n)if((r.kind||"zone")==="process"){if(!r.in)s.push(`group "${r.id}": a process group needs "in" naming the machine group it runs on`);else if(!l[r.in]||l[r.in].kind!=="machine")s.push(`group "${r.id}": "in" names "${r.in}", which is not a machine group`)}else if(r.in)s.push(`group "${r.id}": only a process group takes "in"`);let p=(r,h,w)=>{if(d[w]!=="block"&&d[w]!=="part")s.push(`${r}: "${h}" names "${w}", which is not a block or part`)};for(let r of t.blocks){if(r.group&&d[r.group]!=="group")s.push(`block "${r.id}": "group" names "${r.group}", which is not a group`);let h=me.has(r.kind);if(h&&!r.medium)s.push(`block "${r.id}": a ${r.kind} block needs a "medium"`);if(!h){for(let w of["medium","tag","contents"])if(r[w]!=null)s.push(`block "${r.id}": only store and log blocks take "${w}"`)}for(let w of r.parts||[]){if(w.shape==="store"&&!w.medium)s.push(`part "${w.id}": a store part needs a "medium"`);if(w.shape!=="store"){for(let v of["medium","tag"])if(w[v]!=null)s.push(`part "${w.id}": only a store part takes "${v}"`)}}}o.forEach((r,h)=>{if(p(`link ${h+1}`,"from",r.from),p(`link ${h+1}`,"to",r.to),r.from===r.to)s.push(`link ${h+1}: joins "${r.from}" to itself`);else if(c[r.from]&&c[r.from]===c[r.to]&&(r.from===c[r.from]||r.to===c[r.to]))s.push(`link ${h+1}: joins block "${c[r.from]}" to one of its own parts`)}),i.forEach((r,h)=>{if(p(`path step ${h+1}`,"from",r.from),p(`path step ${h+1}`,"to",r.to),r.waitsFor!=null&&!(Number.isInteger(r.waitsFor)&&r.waitsFor>=1&&r.waitsFor<=h))s.push(`path step ${h+1}: "waitsFor" is ${r.waitsFor}, which is not an earlier step`);else if(r.waitsFor!=null&&c[r.from]&&c[r.from]===c[r.to])s.push(`path step ${h+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${c[r.from]}"`);if(r.mark!=null)s.push(`path step ${h+1}: "mark" belongs only on story steps`)});let m=new Set;for(let r of a){if(m.has(r.label))s.push(`story label "${r.label}" is used twice`);m.add(r.label),(r.steps||[]).forEach((h,w)=>{if(p(`story "${r.id}" step ${w+1}`,"from",h.from),p(`story "${r.id}" step ${w+1}`,"to",h.to),h.waitsFor!=null)s.push(`story "${r.id}" step ${w+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((r,h)=>{if(r.link==null){p(`note ${h+1}`,"on",r.on);return}if(r.on!=null)s.push(`note ${h+1}: give "on" or "link", not both`);if(p(`note ${h+1}`,"link.from",r.link.from),p(`note ${h+1}`,"link.to",r.link.to),!o.some((w)=>w.from===r.link.from&&w.to===r.link.to||w.from===r.link.to&&w.to===r.link.from))s.push(`note ${h+1}: no link joins "${r.link.from}" and "${r.link.to}"`)});let f=t.start||{};if(f.story!=null&&d[f.story]!=="story")s.push(`start: "story" names "${f.story}", which is not a story`);if(f.block!=null){let r=t.blocks.find((h)=>h.id===f.block);if(!r)s.push(`start: "block" names "${f.block}", which is not a block`);else if(!(r.parts||[]).length&&!(r.contents||[]).length)s.push(`start: block "${r.id}" has no parts to open`)}if(e.derived)return s;let g=new Set([...o,...i,...a.flatMap((r)=>r.steps||[])].flatMap((r)=>[r.from,r.to]));for(let r of t.blocks)for(let h of r.parts||[])if(!g.has(h.id))s.push(`part "${h.id}" in block "${r.id}" is in no link or step`);let b=new Set(o.filter((r)=>c[r.from]&&c[r.to]&&c[r.from]!==c[r.to]).map((r)=>`${[c[r.from],c[r.to]].sort().join("|")}|${r.style||"sync"}`));if(b.size>12)s.push(`the links roll up to ${b.size} arrows between blocks; keep it to 12`);return s}function An(t){let e={};for(let h of t.blocks){e[h.id]=h.id;for(let w of h.parts||[])e[w.id]=h.id}let s={},n=[],o=t.blocks.map((h,w)=>{let v=me.has(h.kind),S=h.parts||[],T=[];if(v||!S.length)s[h.id]={id:h.id,label:h.name,type:v?"store":h.kind==="actor"?"actor":"component",status:h.status||"live",what:h.about||"",medium:h.medium,tag:h.tag,holds:h.contents||[],badges:[]},T.push(h.id);for(let C of S)s[C.id]={id:C.id,label:C.name,type:C.shape==="store"?"store":"component",status:C.status||"live",what:C.about||"",medium:C.medium,tag:C.tag,holds:[],badges:C.badges||[]},n.push({part:C.id,shape:C.shape,role:C.role}),T.push(C.id);return{id:h.id,kind:h.kind,name:h.name,role:h.role,what:h.about||"",frame:h.group||null,members:T,medium:h.medium,tag:h.tag,status:h.status||"live",critical:!!h.critical,badges:h.badges||[],lane:h.lane||null,open:S.length>0||(h.contents||[]).length>0,index:w}}),a=ge(t.blocks),i=(h)=>{if(s[h])return h;let w=a[h].parts;return(w.find((v)=>v.shape!=="store")||w[0]).id},d={},c=[];(t.links||[]).forEach((h,w)=>{let v=h.style||"sync",S={id:`l${w}`,src:h.from,dst:h.to,from:i(h.from),to:i(h.to),label:h.label||"",kind:v,mode:v==="sync"||v==="control"?"sync":"async",critical:!1,hidden:!!h.hidden};d[S.id]=S;let T=e[h.from],C=e[h.to];if(T===C)return;let j=`${[T,C].sort().join("|")}|${v}`,x=c.find((k)=>k.key===j);if(!x)x={key:j,from:T,to:C,kind:v,label:"",flows:[],hidden:!0},c.push(x);if(!x.label)x.label=S.label;x.flows.push(S.id),x.hidden=x.hidden&&S.hidden});let u=Object.values(d),l=(h)=>{let w=e[h.from],v=e[h.to],S=u.filter((T)=>T.src===h.from&&T.dst===h.to||T.src===h.to&&T.dst===h.from);if(!S.length&&w!==v){if(S=u.filter((T)=>e[T.src]===w&&e[T.dst]===v),!S.length)S=u.filter((T)=>e[T.src]===v&&e[T.dst]===w)}return{from:w,to:v,at:[h.from,h.to],say:h.say,flows:S.map((T)=>T.id)}},p=t.path||{title:"",steps:[]},m={title:p.title,steps:p.steps.map((h)=>({...l(h),waitsFor:h.waitsFor||null}))};for(let h of m.steps)for(let w of h.flows)d[w].critical=!0;let f=(t.stories||[]).map((h)=>({id:h.id,label:h.label,title:h.title||h.label,tone:h.tone||null,steps:h.steps.map((w)=>({...l(w),stop:w.mark==="stop",risk:w.mark==="risk"}))})),g=(h)=>{let w=new Map;return h.forEach((v,S)=>{for(let T of v.flows)if(!w.has(T))w.set(T,S+1)}),w},b={"":g(m.steps)};for(let h of f)b[h.id]=g(h.steps);let r=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((h)=>({id:h.id,scope:h.kind||"zone",label:h.label,parent:h.in||null})),blocks:o,parts:n,items:s,owner:e,flows:d,links:c.map(({key:h,...w})=>w),spine:m,paths:f,walks:b,callouts:(t.notes||[]).map((h)=>h.link?{block:null,link:[h.link.from,h.link.to],text:h.text,source:null}:{block:e[h.on],text:h.text,source:h.on}),lanes:[r.main||je[0],r.background||je[1],r.control||je[2]],start:t.start||null}}var On=0;class Ne{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=gn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++On,this.st={layout:null,stack:!1,cols:0,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Bn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((o)=>{this.markReady=o}),this.interactions(),De.add(this),Ln(),this.ro=new ResizeObserver(()=>{let o=this.canvas.getBoundingClientRect(),a=`${Math.round(o.width)}x${s.dialog?Math.round(o.height):0}`;if(a===this.sized)return;this.sized=a,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),Rn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.canvas.scrollTop=0,this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=ge(t.blocks),this.F=ge(t.frames),this.P=ge(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return vn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(me.has(t.kind))return as[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return me.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=kn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(ht(t.name,this.ty.name)+e.g,this.o.compact?0:ht(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>ht(s,this.ty.name)))+e.g+e.l+e.r+4}blockFooter(t,e){if(this.o.compact)return{pills:[],logOff:null,h:this.unbuilt(t)?26:0};let s=this.tagOf(t),n=[...s?[{text:s,cls:"",w:this.pillW(s)}]:[],...this.unbuilt(t)?[{text:t.status,cls:"warn",w:this.pillW(t.status)}]:[]],o=[];for(let u of n){let l=o[o.length-1];if(l&&l.w+6+u.w<=e)l.items.push({...u,dx:l.w+6}),l.w+=6+u.w;else o.push({w:u.w,items:[{...u,dx:0}]})}let a=t.kind==="log";if(!o.length)return{pills:[],logOff:a?15:null,h:a?26:0};let i=o.flatMap((u,l)=>u.items.map((p)=>({text:p.text,cls:p.cls,dx:p.dx,off:19+(o.length-1-l)*22}))),d=26+(o.length-1)*22;if(!a||o[o.length-1].w+8+68<=e)return{pills:i,logOff:a?15:null,h:d};let c=34+(o.length-1)*22;return{pills:i,logOff:c,h:c+8}}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,o=pt(t.name,n-s.g,this.ty.name),a=this.o.compact?[]:pt(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.blockFooter(t,n),d=this.o.compact?[]:this.stripOf(t),c=this.o.compact?[]:this.heapOf(t).map((l)=>{let p=this.shapeOf(l);return{m:l,lines:pt(p&&p.role?p.role:this.labelOf(l),e-76,this.T.heap)}}),u=c.reduce((l,p)=>l+Math.max(46,p.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:o,role:a,foot:i,strip:d,heaps:c,h:s.t+o.length*this.ty.name.lh+4+a.length*this.T.role.lh+(d.length?44:0)+(u?u+6:0)+i.h+s.b}}heapOf(t){return is.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!is.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,o)=>o===e.path.findIndex((a)=>e.depth[a]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((o,a)=>{if(o.from===o.to){s.push(a);return}let i=this.linkFor(o.from,o.to,!0);if(i>=0){(e[i]=e[i]||[]).push(a);return}let d=this.linkFor(o.to,o.from,!0);if(d>=0){n.push({i:a,link:d});return}s.push(a)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,o=(i,d)=>{let c=n.map((u,l)=>u.from===i&&u.to===d?l:-1).filter((u)=>u>=0);return c.find((u)=>n[u].kind==="sync")??c[0]??-1},a=o(t,e);return a>=0||s?a:o(e,t)}rowsOf(t,e,s,n=!1){let o=this.frameW(),a=n||!s&&this.st.stack&&o>0&&o<460,i=s||(a?Math.min(this.L.labelW,92):this.L.labelW),d=t.map((c)=>{let u=c.text?Sn(c.text,i,e,a):[],l=(u.length?Math.max(...u.map((p)=>ht(p,e))):0)+(c.n!=null?28:0);return{...c,lines:u,w:l,h:Math.max(c.n!=null?22:0,u.length*e.lh)}});return{rows:d,w:Math.max(...d.map((c)=>c.w))+8,h:d.reduce((c,u)=>c+u.h,0)+(d.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach(($,B)=>{for(let E of[$.from,$.to])if(!Object.hasOwn(n,E))n[E]=B});let o={};t.links.forEach(($,B)=>{for(let E of[$.from,$.to])if(!Object.hasOwn(o,E))o[E]=B});let a=new Set(Object.keys(n)),i=t.spine.steps.length>0,d=($)=>t.links.filter((B)=>B.from===$||B.to===$).map((B)=>B.from===$?B.to:B.from),c={};for(let $ of t.blocks){let B=t.links.filter((E)=>E.from===$.id||E.to===$.id);if($.lane)c[$.id]=bn[$.lane];else if(a.has($.id)||B.some((E)=>E.kind==="sync"&&a.has(E.from===$.id?E.to:E.from)))c[$.id]=0;else if(B.length&&B.every((E)=>E.kind==="control")||$.medium==="keys")c[$.id]=2;else c[$.id]=i?1:0}let u=($)=>{let B=$.frame&&this.F[$.frame];return!B?null:B.scope==="process"?B.parent:B.id},l=[],p=null;for(let $ of t.blocks){let B=u($);if(!B){if(!p)p={id:null,list:[]},l.push(p);p.list.push($);continue}p=null;let E=l.find((A)=>A.id===B);if(!E)E={id:B,list:[]},l.push(E);E.list.push($)}let m=($)=>Math.min(99,...$.map((B)=>n[B.id]??99)),f=!e&&this.st.cols>0?this.st.cols:0,g={},b={},r=0,h=0;for(let $ of l){let B=$.id&&this.F[$.id],E=B&&B.scope==="machine"?[...t.frames.filter((U)=>U.scope==="process"&&U.parent===B.id).map((U,J)=>({list:$.list.filter((q)=>q.frame===U.id),i:J})).filter((U)=>U.list.length).sort((U,J)=>m(U.list)-m(J.list)||U.i-J.i).map((U)=>U.list),$.list.filter((U)=>U.frame===B.id)].filter((U)=>U.length):[$.list],A=[],I=0;for(let U of E){let J={},q=new Set;for(let W of[0,1,2]){let V=0;for(let X of U.filter((nt)=>c[nt.id]===W)){let nt=d(X.id).filter((Ot)=>Object.hasOwn(J,Ot)).map((Ot)=>J[Ot]),$t=W===0||!nt.length?V:Math.min(...nt),Bt=$t;for(let Ot=0;Ot<99;Ot++){let ee=[$t+Ot,$t-Ot].find((ss)=>ss>=0&&!q.has(`${W},${ss}`));if(ee!=null){Bt=ee;break}}q.add(`${W},${Bt}`),J[X.id]=Bt,V=Bt+1}}let _=Math.max(...Object.values(J))+1;A.push({list:U,rel:J,off:I,width:_}),I+=_}if(f&&$.id&&r>0&&r+I>f)h+=1,r=0;for(let{list:U,rel:J,off:q}of A)for(let _ of U){let W=r+q+J[_.id];if(f&&!$.id)b[_.id]=h+Math.floor(W/f),g[_.id]=W%f;else b[_.id]=h,g[_.id]=W}if(f&&!$.id)h+=Math.floor((r+I)/f),r=(r+I)%f;else r+=I}let w={};for(let $ of t.blocks)w[$.id]=e?[c[$.id]&&!this.st.stack?1:0,g[$.id]]:[g[$.id],(b[$.id]||0)*3+c[$.id]];let v=($)=>{let B=[...new Set(t.blocks.map((E)=>w[E.id][$]))].sort((E,A)=>E-A);return Object.fromEntries(B.map((E,A)=>[E,A]))},S=v(0),T=v(1),C={},j={};for(let $ of t.blocks)C[$.id]=S[w[$.id][0]],j[$.id]=T[w[$.id][1]];let x=Object.keys(S).length,k=Object.keys(T).length,M=Object.fromEntries(Object.entries(T).map(([$,B])=>[B,Number($)])),R=Object.fromEntries(Object.entries(S).map(([$,B])=>[B,Number($)])),O=($)=>[c[$],n[$]??99,o[$]??99,this.K[$].index],P=($,B)=>{let E=O($),A=O(B);for(let I=0;I<E.length;I++)if(E[I]!==A[I])return E[I]-A[I];return 0},H={};for(let $ of t.blocks)(H[`${C[$.id]},${j[$.id]}`]=H[`${C[$.id]},${j[$.id]}`]||[]).push($.id);for(let $ of Object.keys(H))H[$].sort(P);let N=Array(x).fill(e?this.L.phone:this.L.minW);for(let $ of t.blocks)N[C[$.id]]=Math.max(N[C[$.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW($))),Math.ceil(this.wordW($)));let Y={},D={};for(let $ of t.blocks)Y[$.id]=this.blockText($,N[C[$.id]]),D[$.id]=Y[$.id].h;this.SM=this.spineMap();let z=($,B)=>{let E=null;return t.links.forEach((A,I)=>{if(A.from===$&&A.to===B||A.from===B&&A.to===$){let U=this.linkLabel(I);if(U)E=!E||U.w>E.w?U:E}}),E},Q=($,B)=>{let E=null;for(let A of this.SM.rails){let I=t.links[A.link];if(I.from===$&&I.to===B||I.from===B&&I.to===$){let U=this.rowsOf([{n:A.i,text:t.spine.steps[A.i].say,tone:"marker"}],this.T.step);E=!E||U.w>E.w?U:E}}return E},[mt,kt]=e?this.L.phoneGutter:this.L.gutter,Mt=Array(Math.max(0,x-1)).fill(mt),lt=Array(Math.max(0,k-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),it={},Dt=($)=>{let B=$.frame&&this.F[$.frame];return!B?[]:B.parent?[B.id,B.parent]:[B.id]},ut=($,B)=>{let E=Dt($),A=Dt(B);return(E.filter((I)=>!A.includes(I)).length+A.filter((I)=>!E.includes(I)).length)*this.L.frame},bt=($,B)=>t.links.some((E,A)=>(E.from===$&&E.to===B||E.from===B&&E.to===$)&&[...this.SM.on[A]||[],...this.SM.rails.filter((I)=>I.link===A).map((I)=>I.i)].some((I)=>t.spine.steps[I].waitsFor));if(!s)for(let $ of t.blocks)for(let B of t.blocks){if($.id>=B.id)continue;let E=z($.id,B.id),A=Q($.id,B.id);if(!E&&!A)continue;let I=Math.max(E?E.w:0,A?A.w:0),U=Math.max(E?E.h:0,A?A.h:0),J=ut($,B)+(bt($.id,B.id)?36:0);if(j[$.id]===j[B.id]&&Math.abs(C[$.id]-C[B.id])===1){let q=Math.min(C[$.id],C[B.id]);Mt[q]=gt(Math.max(Mt[q],I+18+J),mt,kt+J)}if(C[$.id]===C[B.id]&&Math.abs(j[$.id]-j[B.id])===1){let q=Math.min(j[$.id],j[B.id]);lt[q]=gt(Math.max(lt[q],U+20+J),lt[q],130+J)}if(C[$.id]===C[B.id]&&j[$.id]===j[B.id]){let q=H[`${C[$.id]},${j[$.id]}`],_=q.indexOf($.id),W=q.indexOf(B.id);if(Math.abs(_-W)===1)it[q[Math.max(_,W)]]=Math.max(it[q[Math.max(_,W)]]||0,U+16)}}if(!s)for(let $ of this.SM.free){let B=t.spine.steps[$];if(!B.waitsFor)continue;if(j[B.from]===j[B.to]&&Math.abs(C[B.from]-C[B.to])===1){let E=Math.min(C[B.from],C[B.to]);Mt[E]=Math.max(Mt[E],(this.waitSize(B.waitsFor,80).w+14)/0.7)}if(C[B.from]===C[B.to]&&Math.abs(j[B.from]-j[B.to])===1){let E=Math.min(j[B.from],j[B.to]);lt[E]=Math.max(lt[E],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let ft=this.frameW(),Rt=!s&&this.st.stack&&ft>0&&ft<460,oe=Rt||!s&&this.st.cols>0;if(Rt){if(x===1){let E=[];for(let W=0;W<k;W++)for(let V of H[`0,${W}`]||[])E.push({id:V,j:W});let A=Object.fromEntries(E.map((W,V)=>[W.id,V])),I=Array(Math.max(0,E.length-1)).fill(0),U=Array(Math.max(0,E.length-1)).fill(0),J=(W,V,X)=>{if(!X||A[W]==null||A[V]==null)return;for(let nt=Math.min(A[W],A[V]);nt<Math.max(A[W],A[V]);nt++)I[nt]=Math.max(I[nt],X)},q=(W)=>this.rowsOf(W,this.T.step).h,_=(W,V)=>{if(W.from!==W.to||A[W.from]==null||A[W.from]>=U.length)return;U[A[W.from]]=Math.max(U[A[W.from]],q([{n:V,text:W.say,tone:W.risk?"red":W.stop?"ink2":"marker"}]))};t.links.forEach((W,V)=>J(W.from,W.to,this.linkLabel(V)?.h||0));for(let W of this.SM.rails){let V=t.links[W.link];J(V.from,V.to,q([{n:W.i,text:t.spine.steps[W.i].say,tone:"marker"}]))}this.SM.free.forEach((W)=>_(t.spine.steps[W],W));for(let W of t.paths){let V={};W.steps.forEach((X,nt)=>{if(X.from===X.to){_(X,nt);return}let $t=this.linkFor(X.from,X.to),Bt=$t>=0?`${$t}:${t.links[$t].from===X.from?"f":"r"}`:`l:${nt}`;(V[Bt]=V[Bt]||{a:X.from,b:X.to,rows:[]}).rows.push({n:nt,text:X.say,tone:X.risk?"red":X.stop?"ink2":"marker"})});for(let X of Object.values(V))J(X.a,X.b,q(X.rows))}for(let W=0;W<E.length-1;W++){let V=E[W],X=E[W+1],nt=Math.max(I[W]?I[W]+(V.j===X.j?20:24):0,U[W]?U[W]+26:0);if(!nt)continue;if(V.j===X.j)it[X.id]=Math.max(it[X.id]||0,nt);else lt[V.j]=Math.max(lt[V.j],nt)}}else{let E=Math.max(0,...t.links.map((A,I)=>this.linkLabel(I)?.h||0));if(E)for(let A=0;A<lt.length;A++)lt[A]=Math.max(lt[A],E+24)}let $=Math.min(this.L.labelW,Math.max(68,ft-N[0]-88)),B=Math.max(68,Math.floor(Math.min(N[0],ft-8)-36));for(let E of t.paths){let A={},I={},U={},J={},q=(_,W,V,X)=>{_[W]=_[W]?{h:_[W].h+V+12,pad:Math.max(_[W].pad,X)}:{h:V,pad:X}};E.steps.forEach((_)=>{if(_.from===_.to)return;let W=this.linkFor(_.from,_.to);if(W>=0)(A[W]=A[W]||new Set).add(t.links[W].from===_.from?"f":"r")}),E.steps.forEach((_,W)=>{if(_.from===_.to){if(ft-N[0]>=150)return;let nt=j[_.from];if(nt==null)return;let $t=this.rowsOf([{n:W,text:_.say,tone:_.risk?"red":_.stop?"ink2":"marker"}],this.T.step,B,!0).h,Bt=H[`${C[_.from]},${nt}`],Ot=Bt.indexOf(_.from),ee=34+(this.K[_.from].badges.length?14:0);if(Ot>0)q(J,_.from,$t,ee);else if(nt>0)q(U,nt-1,$t,ee);else if(Bt.length>1)q(J,Bt[1],$t,ee);else if(lt.length)q(U,0,$t,ee);return}let V=this.linkFor(_.from,_.to),X=V>=0?A[V].size>1?`${V}:${t.links[V].from===_.from?"f":"r"}`:String(V):`loose:${W}`;(I[X]=I[X]||{from:_.from,to:_.to,rows:[]}).rows.push({n:W,text:_.say,tone:_.risk?"red":_.stop?"ink2":"marker"})});for(let _ of Object.values(I)){let W=this.rowsOf(_.rows,this.T.step,$,!0).h,V=j[_.from],X=j[_.to];if(V==null||X==null)continue;if(V===X){let nt=H[`${C[_.from]},${V}`],$t=nt.indexOf(_.from),Bt=nt.indexOf(_.to);if(Math.abs($t-Bt)===1){let Ot=nt[Math.max($t,Bt)];q(J,Ot,W,24+(this.K[Ot].badges.length?14:0))}}else if(Math.abs(V-X)===1){let nt=Math.min(V,X),$t=V<X?_.to:_.from;q(U,nt,W,28+(this.K[$t].badges.length?14:0))}else{let nt=Math.min(V,X);lt[nt]=Math.max(lt[nt],Math.min(W+24,120))}}for(let[_,{h:W,pad:V}]of Object.entries(J))it[_]=Math.max(it[_]||0,W+V);for(let[_,{h:W,pad:V}]of Object.entries(U))lt[_]=Math.max(lt[_],W+V)}}let Pt={};if(oe)(t.callouts||[]).forEach(($,B)=>{if($.link||!$.block||C[$.block]==null)return;let E=N[C[$.block]],A=Math.max(96,(ft?Math.min(E,ft-24):E)-24),I=pt($.text,A,this.T.note),U=Math.max(...I.map((q)=>ht(q,this.T.note)))+24,J=I.length*this.T.note.lh+18;(Pt[$.block]=Pt[$.block]||[]).push({ci:B,c:$,lines:I,w:U,h:J})});let Kt=($)=>Pt[$]?Pt[$].reduce((B,E)=>B+E.h+10,0):0;for(let $ of Object.values(H))for(let B=1;B<$.length;B++){let E=Kt($[B-1]);if(E)it[$[B]]=E+(it[$[B]]?Math.max(18,it[$[B]]+(this.K[$[B]].badges.length?14:0)):18)}let at=($,B)=>B===0?0:Math.max(this.L.stack,it[$]||0),Nt=($)=>$.reduce((B,E,A)=>B+D[E]+at(E,A),0),Ft={};for(let $ of Object.values(H)){let B=0;$.forEach((E,A)=>{B+=at(E,A),Ft[E]=B,B+=D[E]})}for(let $ of Object.values(H)){let B=$[0];if(this.K[B].kind!=="service")continue;let E=d(B).filter((A)=>j[A]===j[B]&&C[A]!==C[B]&&this.K[H[`${C[A]},${j[A]}`][0]].kind!=="service").map((A)=>Ft[A]+Math.min(D[A],80));D[B]=Math.max(D[B],...E)}let It=Array(k).fill(0),Tt=Array(k).fill(0);for(let[$,B]of Object.entries(H)){let E=Number($.split(",")[1]),A=Nt(B);It[E]=Math.max(It[E],A),Tt[E]=Math.max(Tt[E],A+Kt(B[B.length-1]))}let Ct=i&&!s&&new Set(Object.values(e?R:M).map(($)=>$%3)).size>1,zt=this.L.margin+(!e&&Ct?this.L.lane:0),qt=[],Zt=zt;for(let $=0;$<x;$++)qt[$]=Zt,Zt+=N[$]+($<x-1?Mt[$]:0);let Vt=Zt,fe=Vt-zt,ze=ft?Math.min(Math.max(fe,300),Math.max(60,ft-6)):Math.max(fe,300),Gt=s?[]:pt(t.thesis,ze,this.ty.thesis),_t=this.L.margin,Xt=_t+Gt.length*this.ty.thesis.lh,Jt=Xt+(s?14:e&&Ct?64:62),L=[],F=Jt;for(let $=0;$<k;$++)L[$]=F,F+=Tt[$]+($<k-1?lt[$]:0);let G=F,Z={};for(let[$,B]of Object.entries(H)){let[E,A]=$.split(",").map(Number),I=L[A];B.forEach((U,J)=>{I+=at(U,J),Z[U]={x:qt[E],y:I,w:N[E],h:D[U]},I+=D[U]})}let K=new Map,et={};for(let[$,B]of Object.entries(Pt)){let E=Z[$];if(!E)continue;let A=E.y+E.h+10;for(let I of B){let U={x:E.x+Math.max(0,(E.w-I.w)/2),y:A,w:I.w,h:I.h},J=ct(U,4);K.set(I.ci,{r:J,inner:U,lines:I.lines,text:I.c.text}),et[`__note_${I.ci}`]=J,A+=I.h+10}}let st=($,B)=>{let E=$.map((q)=>Z[q]),A=Math.min(...E.map((q)=>q.x)),I=Math.min(...E.map((q)=>q.y)),U=Math.max(...E.map((q)=>q.x+q.w)),J=Math.max(...$.map((q)=>Z[q].y+Z[q].h+Math.max(this.sil(this.K[q])==="chip"?8:0,Kt(q))));return{x:A-B,y:I-B,w:U-A+B*2,h:J-I+B*2}},rt=($)=>{let B=Math.min(...$.map((A)=>A.x)),E=Math.min(...$.map((A)=>A.y));return{x:B,y:E,w:Math.max(...$.map((A)=>A.x+A.w))-B,h:Math.max(...$.map((A)=>A.y+A.h))-E}},dt=[],yt={};for(let $ of t.frames){if($.scope==="machine")continue;let B=t.blocks.filter((A)=>A.frame===$.id).map((A)=>A.id);if(!B.length)continue;let E=st(B,this.L.frame);if($.scope==="process")yt[$.id]=E;dt.push({f:$,rect:E})}for(let $ of t.frames.filter((B)=>B.scope==="machine")){let B=t.blocks.filter((A)=>A.frame===$.id).map((A)=>A.id),E=[...B.length?[st(B,this.L.frame)]:[],...t.frames.filter((A)=>A.parent===$.id&&yt[A.id]).map((A)=>ct(yt[A.id],this.L.inset))];if(E.length)dt.push({f:$,rect:rt(E)})}dt.sort(($,B)=>($.f.scope==="machine"?0:1)-(B.f.scope==="machine"?0:1));let St=Gt.length?Math.max(...Gt.map(($)=>ht($,this.ty.thesis)))+6:0,jt=[...t.blocks.map(($)=>ct(Z[$.id],$.critical&&!s?14:2)),...Object.values(et),...t.blocks.map(($)=>this.marksZone($.id,Z[$.id])).filter(Boolean),...St?[{x:zt,y:_t,w:St,h:Xt-_t+8}]:[]],te=[...jt];for(let $ of dt){let B=ht($.f.label,this.ty.frame)+10,E=this.ty.frame.lh+2,A=$.rect,I={x:A.x+14,y:A.y-E/2,w:B,h:E},U={x:A.x+14,y:A.y+A.h-E/2,w:B,h:E},J=$.f.scope==="process"?[U,{...U,x:A.x+A.w-14-B},I]:[I,{...I,x:A.x+A.w-14-B}],q=(V)=>te.filter((X)=>Ee(ct(V,2),X)),_=(V)=>!q(V).length,W=J.find(_);if(!W&&$.f.scope!=="process"){let V={...I,y:Math.min(...q(I).map((nt)=>nt.y))-E-3},X=V.y+E/2;if(A.y-X<=40&&_(V))W=V,$.rect={...A,y:X,h:A.h+A.y-X}}if(!W&&s){$.label=null;continue}if(!W)W=[...J,U,{...U,x:A.x+A.w-14-B}].map((V)=>[V,te.reduce((X,nt)=>X+Ee(V,nt),0)]).sort((V,X)=>V[1]-X[1])[0][0];$.label=W,te.push(ct(W,3))}let $e=[];if(Ct&&e)for(let $=0;$<x;$++){let B=t.blocks.filter((A)=>C[A.id]===$).map((A)=>c[A.id]),E=R[$]===0?t.lanes[0]:B.every((A)=>A===2)?t.lanes[2]:t.lanes[1];$e.push({text:E,x:qt[$],y:Jt-40,w:N[$],vertical:!1})}else if(Ct)for(let $=0;$<k;$++)$e.push({text:t.lanes[M[$]%3],x:this.L.margin-6,y:L[$],h:It[$],vertical:!0});let Me=[...Object.values(Z),...Object.values(et),...dt.flatMap(($)=>$.label?[$.rect,$.label]:[$.rect]),...Gt.length?[{x:zt,y:_t,w:Math.max(fe,St),h:Xt-_t}]:[]],Se=rt(Me),ae=this.st.stack&&x===1?22:40,ie=[qt[0]-ae,...qt.slice(0,-1).map(($,B)=>$+N[B]+Mt[B]/2),Vt+ae],re=[Jt-26,...L.slice(0,-1).map(($,B)=>$+Tt[B]+lt[B]/2),G+40];return{box:Z,text:Y,frames:dt,lanes:$e,thesis:{x:zt,y:_t,lines:Gt,w:St},vg:ie,hg:re,ext:Se,colX:qt,colW:N,rowY:L,rowH:It,gx:C,gy:j,col:g,fixed:jt,noteSpots:K,noteObs:et}}route(){let t=this.G,e=this.B,s=cs({...t.box,...t.noteObs},t.vg,t.hg,t.frames.map((m)=>m.label).filter(Boolean)),n=this.st.stack&&t.colX.length===1?t.vg[t.vg.length-1]:null,o=n==null?null:new Set((e.callouts||[]).filter((m)=>m.link).map((m)=>{let[f,g]=m.link.map((b)=>e.owner[b]);return e.links.findIndex((b)=>b.from===f&&b.to===g||b.from===g&&b.to===f)}).filter((m)=>m>=0)),a=n==null?null:new Set(e.paths.flatMap((m)=>m.steps.filter((f)=>f.from!==f.to).map((f)=>this.linkFor(f.from,f.to))).filter((m)=>m>=0)),i=e.links.map((m,f)=>f).sort((m,f)=>(this.SM.on[f]?1:0)-(this.SM.on[m]?1:0)||(this.rec.has(m)?1:0)-(this.rec.has(f)?1:0)||(e.links[m].kind==="sync"?0:1)-(e.links[f].kind==="sync"?0:1)||m-f),d=[],c=[],u={};for(let m of i){let f=e.links[m],g=!this.SM.on[m]&&(o?.has(m)||a?.has(m))?n:null,b=s(f.from,f.to,d,g,o?.has(m)?200:40),r=[f.from,f.to].sort().join("|"),h=u[r]=(u[r]||0)+1;if(h>1&&b.straight){let w=(h%2===0?1:-1)*Math.ceil((h-1)/2)*10,v=b.pts[0][1]===b.pts[1][1]?1:0;for(let S of b.pts)S[v]+=w}c[m]=b,d.push(b.pts)}Pe(c),this.spread(c);let l=[...c.filter(Boolean).map((m)=>m.pts),...this.SM.rails.map((m)=>ce([...c[m.link].pts].reverse(),-13))],p=(m)=>l.some((f)=>this.crossesRect(f,ct(m,3)));for(let m of t.frames){let f=m.label;if(!f||!p(f))continue;let g=[...t.fixed,...t.frames.filter((w)=>w!==m&&w.label).map((w)=>ct(w.label,3))],b=(w)=>!p(w)&&g.every((v)=>!Ee(w,v)),h=[...new Set([f.y,m.rect.y-f.h/2,m.rect.y+m.rect.h-f.h/2])].flatMap((w)=>Array.from({length:Math.max(0,Math.floor((m.rect.w-f.w-28)/12)+1)},(v,S)=>({...f,x:m.rect.x+14+S*12,y:w}))).find(b);if(h)Object.assign(f,h)}this.go=s,this.taken=d,this.routes=c}spread(t){let e=new Map,s=this.B;t.forEach((o,a)=>{if(!o||o.loose)return;let i=s.links[a];[[0,i.from],[o.pts.length-1,i.to]].forEach(([d,c])=>{let u=o.pts[d],l=this.G.box[c],p=Math.abs(u[0]-l.x)<1?"l":Math.abs(u[0]-l.x-l.w)<1?"r":Math.abs(u[1]-l.y)<1?"t":"b",m=`${c}:${p}`;if(!e.has(m))e.set(m,[]);e.get(m).push({r:o,pi:d,ax:p==="l"||p==="r"?1:0,bx:l})})});let n=(o,a)=>{if(o.r.straight)for(let i of o.r.pts)i[o.ax]+=a;else{o.r.pts[o.pi][o.ax]+=a;let i=o.pi===0?1:o.pi-1;o.r.pts[i][o.ax]+=a}};for(let o of e.values()){if(o.length<2)continue;o.sort((a,i)=>a.r.pts[a.pi][a.ax]-i.r.pts[i.pi][i.ax]);for(let a=1;a<o.length;a++){let i=o[a-1].r.pts[o[a-1].pi][o[a-1].ax],d=o[a],c=d.r.pts[d.pi][d.ax];if(c-i>=16)continue;let u=d.ax===1?d.bx.y+d.bx.h-8:d.bx.x+d.bx.w-8;n(d,Math.min(i+16,u)-c)}}for(let[o,a]of e){if(!o.endsWith(":t"))continue;let i=a[0].bx,d=this.marksZone(o.slice(0,-2),i);if(!d)continue;let c=d.x-10;for(let u of[...a].sort((l,p)=>p.r.pts[p.pi][0]-l.r.pts[l.pi][0])){let l=u.r.pts[u.pi][0];if(l<=c){c=l-16;continue}if(c<i.x+8)break;n(u,c-l),c-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>ct(s,3));for(let s of Object.values(t.noteObs||{}))e.push(ct(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,o]=t[s],[a,i]=t[s+1];if(Math.max(n,a)>e.x&&Math.min(n,a)<e.x+e.w&&Math.max(o,i)>e.y&&Math.min(o,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[o,a]of Object.entries(e||{}))if(a!=null)n.setAttribute(o,a);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,o,a,i){let d=this.el("text",{x:e,y:s,"font-size":o.size,"font-weight":o.weight,class:`${o.sans?"t-sans ":""}${a||""}`,"text-anchor":i||"start"},t);return n.forEach((c,u)=>{let l=this.el("tspan",{x:e,dy:u===0?0:o.lh},d);l.textContent=c}),d}render(){this.G=this.arrange(),this.route();let t=this.G;if(this.band=this.frameBand(),this.band&&t.thesis.lines.length)t.thesis.x=gt(t.thesis.x,this.band.x0,Math.max(this.band.x0,this.band.x1-t.thesis.w)),t.ext=this.union([...Object.values(t.box),...Object.values(t.noteObs),...t.frames.flatMap((a)=>a.label?[a.rect,a.label]:[a.rect]),{x:t.thesis.x,y:t.thesis.y,w:t.thesis.w,h:t.thesis.lines.length*this.ty.thesis.lh}]);this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let o=this.el("g",{class:"overview"},this.svg);this.layers={ov:o,frames:this.el("g",{},o),lanes:this.el("g",{class:"lanes"},o),links:this.el("g",{},o),captions:this.el("g",{},o),spineRing:this.el("g",{class:"spine"},o),pathRing:this.el("g",{},o),blocks:this.el("g",{},o),spine:this.el("g",{class:"spine"},o),labels:this.el("g",{},o),notes:this.el("g",{},o),path:this.el("g",{class:"pathlayer"},o),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let a of this.B.blocks)this.drawBlock(a);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,o)=>{if(n&&!this.rec.has(o))for(let[a,i]of n.pts)t.push({x:a-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=Lt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((o)=>ht(o,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=xn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=Lt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let o=t.label;if(o)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),o.x+5,o.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),o=ht(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],a=this.text(this.layers.lanes,t.x,s,o,this.T.lane,"t-caps t-ink3","middle");a.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),a.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(p,m,f)=>this.R(p,m,f),s=(p)=>this.O(p);return{gear:(p,m,f,g)=>{e("k-ink2",t.circle(m,f,g*2,s({strokeWidth:1.6})),p),e("k-ink2",t.circle(m,f,g*0.8,s({strokeWidth:1.3})),p);for(let b=0;b<8;b++){let r=b*Math.PI/4;e("k-ink2",t.line(m+Math.cos(r)*g,f+Math.sin(r)*g,m+Math.cos(r)*(g+4),f+Math.sin(r)*(g+4),s({strokeWidth:2,roughness:0.6})),p)}},person:(p,m,f,g,b)=>{let r=b||"k-ink2";e(r,t.circle(m,f,16*g,s({strokeWidth:1.6})),p),e(r,t.line(m,f+8*g,m,f+30*g,s({strokeWidth:1.6})),p),e(r,t.line(m-11*g,f+16*g,m+11*g,f+16*g,s({strokeWidth:1.6})),p),e(r,t.line(m,f+30*g,m-9*g,f+44*g,s({strokeWidth:1.6})),p),e(r,t.line(m,f+30*g,m+9*g,f+44*g,s({strokeWidth:1.6})),p)},key:(p,m,f,g,b)=>{let r=b||"k-ink2";e(r,t.circle(m,f,34*g,s({strokeWidth:1.8})),p),e(r,t.circle(m,f,10*g,s({strokeWidth:1.4})),p),e(r,t.line(m+17*g,f,m+78*g,f,s({strokeWidth:2})),p),e(r,t.line(m+60*g,f,m+60*g,f+13*g,s({strokeWidth:2})),p),e(r,t.line(m+72*g,f,m+72*g,f+10*g,s({strokeWidth:2})),p)},cycle:(p,m,f,g,b,r)=>{let h=b||"k-ink2",w=r||1.8,v=-0.3,S=Math.PI*1.65,T=(R)=>[m+Math.cos(R)*g,f+Math.sin(R)*g],[C,j]=T(-0.3),[x,k]=T(S);e(h,t.path(`M ${C} ${j} A ${g} ${g} 0 1 1 ${x} ${k}`,s({strokeWidth:w})),p);let M=Math.atan2(Math.cos(S),-Math.sin(S));e(h,t.line(x,k,x-Math.cos(M-0.5)*7,k-Math.sin(M-0.5)*7,s({strokeWidth:w})),p),e(h,t.line(x,k,x-Math.cos(M+0.5)*7,k-Math.sin(M+0.5)*7,s({strokeWidth:w})),p)},plug:(p,m,f)=>{e("k-ink2",t.rectangle(m-8,f-4,16,12,s({strokeWidth:1.6})),p),e("k-ink2",t.line(m-4,f-4,m-4,f-11,s({strokeWidth:1.8})),p),e("k-ink2",t.line(m+4,f-4,m+4,f-11,s({strokeWidth:1.8})),p),e("k-ink2",t.line(m,f+8,m,f+14,s({strokeWidth:1.6})),p)},shield:(p,m,f)=>e("k-ink2",t.path(`M ${m} ${f-9} L ${m+8} ${f-6} L ${m+7} ${f+3} Q ${m+4} ${f+8} ${m} ${f+10} Q ${m-4} ${f+8} ${m-7} ${f+3} L ${m-8} ${f-6} Z`,s({strokeWidth:1.5})),p),prompt:(p,m,f)=>{e("k-ink2",t.linearPath([[m-7,f-5],[m-1,f],[m-7,f+5]],s({strokeWidth:1.6})),p),e("k-ink2",t.line(m+1,f+6,m+8,f+6,s({strokeWidth:1.6})),p)},sheet:(p,m,f)=>{e("k-ink2",t.polygon([[m-7,f-9],[m+3,f-9],[m+7,f-5],[m+7,f+9],[m-7,f+9]],s({strokeWidth:1.4})),p)}}}glyph(t,e,s,n,o,a){let i=this.rc,d=a||"k-ink2",c=o/44,u=Math.max(1.1,1.7*Math.min(1,c*1.15)),l=(x)=>this.O({strokeWidth:u,roughness:0.7,bowing:0.6,...x}),p=(x)=>s+x*c,m=(x)=>n+x*c,f=(x)=>this.R(d,x,e),g=(x,k,M,R,O)=>f(i.line(p(x),m(k),p(M),m(R),l(O))),b=(x,k)=>f(i.linearPath(x.map(([M,R])=>[p(M),m(R)]),l(k))),r=(x,k)=>f(i.polygon(x.map(([M,R])=>[p(M),m(R)]),l(k))),h=(x,k,M,R)=>f(i.circle(p(x),m(k),M*c,l(R))),w=(x,k,M,R,O)=>f(i.rectangle(p(x),m(k),M*c,R*c,l(O))),v=(x,k,M,R,O)=>f(i.ellipse(p(x),m(k),M*c,R*c,l(O))),S=(x,k)=>f(i.path(x.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,(M,R,O)=>`${p(+R)} ${m(+O)}`),l(k))),T=(x,k,M)=>{b([[x-Math.cos(M-0.55)*6,k-Math.sin(M-0.55)*6],[x,k],[x-Math.cos(M+0.55)*6,k-Math.sin(M+0.55)*6]])},C=(x,k,M,R)=>{g(x,k,M,R),T(M,R,Math.atan2(R-k,M-x))},j={relay:()=>{g(-20,-7,20,-7),g(-20,7,20,7),C(-14,-1,10,-1),C(14,13,-10,13),b([[-20,-15],[-20,15]]),b([[20,-15],[20,15]])},gate:()=>{g(-20,20,20,20),g(0,2,0,20,{strokeWidth:u*1.4}),h(0,-2,9),g(4,-2,22,-2),g(-2,2,-11,17),g(-2,-6,-11,-21),w(-6,16,12,4)},router:()=>{g(-21,0,-6,0),C(-6,0,18,-15),C(-6,0,20,0),C(-6,0,18,15),h(-6,0,5)},guard:()=>{r([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),b([[-7,0],[-2,6],[8,-7]],{strokeWidth:u*1.3})},queue:()=>{for(let x of[-13,0,13])g(-21,x+6,8,x+6,{strokeWidth:u*0.7}),w(-19,x-4,7,8),w(-9,x-4,7,8);g(12,-19,12,19,{strokeWidth:u*1.6}),C(13,0,22,0)},pool:()=>{w(-12,-19,30,22),w(-16,-12,30,22),w(-20,-5,30,22),h(-5,6,8),g(-5,1,-5,6),g(-5,6,-1,8)},log:()=>{for(let x=0;x<4;x++)w(-21+x*10,-3,9,12);g(19,-3,19,9,{strokeLineDash:[2,3]}),C(14,-20,14,-7)},recovery:()=>{v(0,-2,16,6),g(-8,-2,-8,8),g(8,-2,8,8),S("M -8,8 Q 0,12 8,8"),S("M 13,-14 A 18 18 0 1 1 -14,-13"),T(-14,-13,-2.3)},handoff:()=>{w(-22,-9,14,18,{strokeLineDash:[4,3]}),w(8,-9,14,18),C(-6,0,6,0),r([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{S("M -21,0 Q 0,-20 21,0"),S("M -21,0 Q 0,20 21,0"),h(0,0,13),h(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{h(-10,0,18),h(-10,0,6),g(-1,0,21,0),g(15,0,15,7),g(20,0,20,5)},budget:()=>{S("M -19,8 A 19 19 0 0 1 19,8");for(let x of[-160,-125,-90,-55,-20]){let k=x*Math.PI/180;g(Math.cos(k)*15,8+Math.sin(k)*15,Math.cos(k)*19,8+Math.sin(k)*19)}C(0,8,11,-5),g(-21,13,21,13)},timer:()=>{h(0,0,38),g(0,0,0,-12),g(0,0,9,5);for(let[x,k]of[[0,-16],[16,0],[0,16],[-16,0]])g(x*0.85,k*0.85,x,k)},uploader:()=>{S("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),C(0,20,0,-6),g(-12,20,12,20)},codec:()=>{S("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),S("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),g(-3,-3,3,-3),g(-3,4,3,4)},compactor:()=>{for(let x of[-9,0,9])g(-6,x,6,x,{strokeWidth:u*1.3});C(-21,0,-10,0),C(21,0,10,0),g(-21,-14,-21,14),g(21,-14,21,14)},sweeper:()=>{g(16,-20,-2,4,{strokeWidth:u*1.3}),r([[-2,2],[5,8],[-6,20],[-18,12]]);for(let x of[0.3,0.6])g(-2+7*x,2+6*x,-18+18*x,12+8*x);h(12,16,2.5),h(18,12,2)},cache:()=>{r([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{h(0,0,36),g(-6,-9,-6,4,{strokeWidth:u*1.5}),g(6,-9,6,4,{strokeWidth:u*1.5}),g(0,10,0,16)},ui:()=>{w(-21,-15,42,30),g(-21,-7,21,-7);for(let x=0;x<3;x++)h(-16+x*6,-11,3);w(-15,-2,14,11),g(4,0,15,0),g(4,6,12,6)},tool:()=>{w(-21,-15,42,30),b([[-13,-6],[-5,0],[-13,6]],{strokeWidth:u*1.3}),g(-1,7,11,7,{strokeWidth:u*1.3})},docs:()=>{r([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),b([[6,-20],[6,-11],[15,-11]]);for(let x of[-4,3,10])g(-8,x,9,x,{strokeWidth:u*0.8})},sdk:()=>{r([[-15,-6],[5,-6],[5,16],[-15,16]]),r([[-15,-6],[-6,-16],[14,-16],[5,-6]]),r([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{h(0,0,22),h(0,0,8);for(let x=0;x<8;x++){let k=x*Math.PI/4;g(Math.cos(k)*11,Math.sin(k)*11,Math.cos(k)*16,Math.sin(k)*16,{strokeWidth:u*1.4})}}};(j[t]||j.module)()}storeGlyph(t,e,s,n,o,a){let i=o/44,d={x:s-20*i,y:n-16*i,w:40*i,h:30*i},c=as[t]||"pages";if(c==="key"){this.glyph("keys",e,s,n,o,a);return}this.outline(c,e,d,{cls:a||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let o=this.rc,a=(r,h)=>this.R(r,h,e),{mini:i,cls:d,...c}=n,u=(r)=>this.O({...c,...r}),{x:l,y:p,w:m,h:f}=s,g=d||"k-ink",b=i||1;if(t==="cylinder"){let r=10*b;a(g,o.ellipse(l+m/2,p+r,m,r*2,u())),a(g,o.line(l,p+r,l,p+f-r,u())),a(g,o.line(l+m,p+r,l+m,p+f-r,u())),a(g,o.path(`M ${l} ${p+f-r} A ${m/2} ${r} 0 0 0 ${l+m} ${p+f-r}`,u()));return}if(t==="bucket"){let r=13*b,h=Math.min(16*b,m*0.08);a(g,o.ellipse(l+m/2,p+r,m,r*2,u())),a(g,o.line(l,p+r,l+h,p+f,u())),a(g,o.line(l+m,p+r,l+m-h,p+f,u())),a(g,o.path(`M ${l+h} ${p+f} Q ${l+m/2} ${p+f+9*b} ${l+m-h} ${p+f}`,u()));return}if(t==="key"||t==="external"){let r=12*b;a(g,o.path(`M ${l+r} ${p} L ${l+m-r} ${p} Q ${l+m} ${p} ${l+m} ${p+r} L ${l+m} ${p+f-r} Q ${l+m} ${p+f} ${l+m-r} ${p+f} L ${l+r} ${p+f} Q ${l} ${p+f} ${l} ${p+f-r} L ${l} ${p+r} Q ${l} ${p} ${l+r} ${p} Z`,u()));return}if(t==="page"){a(g,o.polygon([[l,p],[l+m-18,p],[l+m,p+18],[l+m,p+f],[l,p+f]],u())),a(g,o.polygon([[l+m-18,p],[l+m-18,p+18],[l+m,p+18]],u({strokeWidth:1.4})));return}if(a(g,o.rectangle(l,p,m,f,u())),t==="service")a(g,o.line(l+6,p+4,l+6,p+f-4,u({strokeWidth:1.4})));if(t==="app"){a(g,o.line(l,p+20,l+m,p+20,u({strokeWidth:1.6})));for(let r=0;r<3;r++)a("k-ink2",o.circle(l+13+r*12,p+10,6,u({strokeWidth:1.2})))}if(t==="package")a(g,o.line(l,p+14,l+m,p+14,u({strokeWidth:1.4}))),a("k-ink2",o.line(l+m/2,p,l+m/2,p+14,u({strokeWidth:1.4})));if(t==="pages")a("k-ink3",o.linearPath([[l+6,p],[l+6,p-6],[l+m+6,p-6],[l+m+6,p+f-6],[l+m,p+f-6]],u({strokeWidth:1.3})));if(t==="chip")for(let r=0;r<7;r++){let h=l+(r+0.5)*m/7;a(g,o.line(h,p+f,h,p+f+8*b,u({strokeWidth:1.8*Math.max(b,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],o=n.k,a=this.sil(t),{x:i,y:d,w:c,h:u}=s;this.seed=Lt(`block-${t.id}`);let l=!!this.o.compact,p=this.el("g",{class:"block","data-block":t.id,tabindex:l?null:0,role:l?null:"button","aria-label":l?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:d-8,width:c+16,height:u+16},p);let m=this.el("g",{class:"ring"},p);this.R("k-hl",this.rc.rectangle(i-7,d-7,c+14,u+14,this.O({strokeWidth:5,roughness:1.8})),m),this.el("rect",{class:"paper",x:i+2,y:d+2,width:c-4,height:u-4,rx:6},p);let f=this.doodle(),g=this.unbuilt(t),b={strokeWidth:2.3,...g?{strokeLineDash:[9,6],roughness:1.5}:{}};if(a==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,d+u-15,c-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),p);if(this.outline(a,p,s,b),p.addEventListener("click",(w)=>{if(this.dragMoved)return;w.stopPropagation(),this.pickShape(t.id)}),p.addEventListener("keydown",(w)=>{if(w.key==="Enter"||w.key===" ")w.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:p,box:s},l){if(this.text(p,i+o.l,d+o.t+this.ty.name.size-3,n.name,this.ty.name,""),g)this.pill(p,i+o.l,d+u-o.b-19,t.status,"warn");this.drawBadges(t,p);return}if(a==="actor")f.person(p,i+c-22,d+16,0.62),this.R("k-ink2",this.rc.rectangle(i+c-44,d+22,11,19,this.O({strokeWidth:1.3})),p);if(a==="service")f.gear(p,i+c-21,d+25,7);if(a==="worker")f.cycle(p,i+c-21,d+25,8);if(a==="external")f.plug(p,i+c-21,d+25);if(a==="key")f.key(p,i+c-42,d+28,0.38);if(n.foot.logOff!=null)for(let w=0;w<4;w++)this.R("k-ink2",this.rc.rectangle(i+c-o.r-68+w*17,d+u-o.b-n.foot.logOff,13,9,this.O({strokeWidth:1.1,roughness:0.7})),p);let r=d+o.t+this.ty.name.size-3;this.text(p,i+o.l,r,n.name,this.ty.name,""),r+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(p,i+o.l,r,n.role,this.T.role,"t-ink2");let h=d+o.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(p,i+o.l,h,n.strip),h+=44;for(let w of n.heaps){let v=Math.max(46,w.lines.length*this.T.heap.lh+18);this.drawHeapIn(p,w,{x:i+10,y:h,w:c-20,h:v}),h+=v+8}for(let w of n.foot.pills)this.pill(p,i+o.l+w.dx,d+u-o.b-w.off,w.text,w.cls);this.drawBadges(t,p)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let o=this.el("g",{class:"strip"},t);n.forEach((a,i)=>{let d=e+16+i*46;if(this.glyph((this.shapeOf(a)||{}).shape||"module",o,d,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(d+19,s+18,d+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),o)}),this.el("title",{},o).textContent=n.map((a)=>this.labelOf(a)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return ht(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,o){let a=this.pillW(n),i=this.el("g",{class:`pill ${o}`},t);return this.el("rect",{x:e,y:s,width:a,height:19,rx:9.5},i),this.text(i,e+7,s+14,[n.toUpperCase()],this.T.tag,`t-caps ${o==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+a}markList(t,e,s,n){let o=n.size+9;return t.map((a)=>{let i=a.tone==="ask",d=i?`? ${a.text}`:Le[a.tone]?`${Le[a.tone]} ${a.text}`:a.text,c=ht(d,n)+16,u=e-c;return e=u-6,i?{d:a,label:d,ask:i,x:u,y:s-3,w:c,h:27,ty:n}:{d:a,label:d,ask:i,x:u,y:s-o/2+7,w:c,h:o,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((a)=>a.x)),o=Math.min(...s.map((a)=>a.y));return{x:n-4,y:o-3,w:Math.max(...s.map((a)=>a.x+a.w))-n+8,h:Math.max(...s.map((a)=>a.y+a.h))-o+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=ct(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let d=this.el("g",{class:"bub"},t);this.el("title",{},d).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(d,e.x,e.y,e.w),this.text(d,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let o={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],a=this.el("g",{class:`bd ${yn[e.d.tone]}`},t);this.el("title",{},a).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},a),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},a);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},a);if(Le[e.d.tone]){let d=this.el("tspan",{class:o},i);d.textContent=Le[e.d.tone];let c=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":o},i);c.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${o}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let a=1;a<t.length-1;a++){let[i,d]=t[a-1],[c,u]=t[a],[l,p]=t[a+1],m=Math.hypot(c-i,u-d)||1,f=Math.hypot(l-c,p-u)||1,g=Math.min(s,m/2,f/2);n+=` L ${c-(c-i)/m*g} ${u-(u-d)/m*g} Q ${c} ${u} ${c+(l-c)/f*g} ${u+(p-u)/f*g}`}let o=t[t.length-1];return`${n} L ${o[0]} ${o[1]}`}drawArrow(t,e,s,n,o,a,i){this.R(a,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[d,c]=e[e.length-2],[u,l]=e[e.length-1],p=Math.atan2(l-c,u-d),m=9+s*1.6,f=(r)=>[u-Math.cos(p)*r,l-Math.sin(p)*r],g=(r,h)=>[u-Math.cos(p)*(r+m)+Math.cos(p+Math.PI/2)*h*m*0.5,l-Math.sin(p)*(r+m)+Math.sin(p+Math.PI/2)*h*m*0.5];if(o==="fill"){let[r,h,w]=[f(0),g(0,1),g(0,-1)];this.el("path",{d:`M ${r[0]} ${r[1]} L ${h[0]} ${h[1]} L ${w[0]} ${w[1]} Z`,class:i},t);return}let b=(r)=>{let h=f(r),w=g(r,1),v=g(r,-1);this.R(a,this.rc.linearPath([w,h,v],this.O({strokeWidth:s,roughness:0.6})),t)};if(b(0),o==="double")b(7)}drawAck(){if(this.o.compact)return;this.seed=Lt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((v)=>this.SM.on[v].includes(t)),n=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,[o,a]=n;if(this.band&&n.length>2){let v=-1;for(let S=0;S<n.length-1;S++){let T=Math.hypot(n[S+1][0]-n[S][0],n[S+1][1]-n[S][1]);if(T>v)v=T,o=n[S],a=n[S+1]}}let i=Math.abs(o[1]-a[1])<Math.abs(o[0]-a[0]),d=(v)=>{let S=o[0]+(a[0]-o[0])*v,T=o[1]+(a[1]-o[1])*v;return{cx:S,cy:T,bar:i?{x:S-4,y:T-19,w:8,h:38}:{x:S-19,y:T-4,w:38,h:8}}},c=this.obstacles(),u=(v)=>c.reduce((S,T)=>S+Ee(ct(v.bar,2),T),0),l=[0.3,0.2,0.42,0.12,0.55,0.65].map(d).filter((v)=>this.place.free(ct(v.bar,6))),p=[...this.routes.filter(Boolean).map((v)=>v.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],m=(v)=>!p.some((S)=>this.crossesRect(S,v)),f=[this.waitSize(e,140),this.waitSize(e,80)],g=({cx:v,cy:S,bar:T},C)=>(i?[[T.x+T.w+3,S-C.h-3],[T.x+T.w+3,S+3],[T.x-C.w-3,S-C.h-3],[T.x-C.w-3,S+3],[v-C.w/2,T.y-C.h-2],[v-C.w/2,T.y+T.h+2]]:[[T.x+T.w+4,S-C.h/2],[T.x-C.w-4,S-C.h/2],[v+3,T.y-C.h-2],[v+3,T.y+T.h+2]]).map(([j,x])=>({x:j,y:x,w:C.w,h:C.h})),b=(v)=>!this.band||v.x>=this.band.x0&&v.x+v.w<=this.band.x1,r=[!0,!1].flatMap((v)=>[!0,!1].flatMap((S)=>l.flatMap((T)=>f.flatMap((C)=>g(T,C).filter((j)=>this.place.free(j)&&(!v||b(j))&&(!S||m(j))).map((j)=>({x:T,r:j,z:C}))))))[0],h=r?r.x:l[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(d).reduce((v,S)=>u(S)<u(v)?S:v);this.place.add(ct(h.bar,3)),this.checks[`bar${t}`]=ct(h.bar,3);let w=r?{r:r.r,z:r.z}:{r:this.place.around(f[0],ct(h.bar,4),p),z:f[0]};if(r)this.place.add(w.r);if(w.r)this.checks[`lab${t}`]=w.r;return{...h,horiz:i,cap:w}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:o,horiz:a,cap:i}=this.bars[t],d=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},d).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:o.x,y:o.y,width:o.w,height:o.h},d),this.R("k-red",this.rc.rectangle(o.x,o.y,o.w,o.h,this.O({strokeWidth:1.8,roughness:0.6})),d);for(let u=1;u<4;u++){let l=u/4;if(a)this.R("k-red",this.rc.line(o.x,o.y+o.h*l-3,o.x+o.w,o.y+o.h*l+3,this.O({strokeWidth:2.2,roughness:0.4})),d);else this.R("k-red",this.rc.line(o.x+o.w*l-3,o.y,o.x+o.w*l+3,o.y+o.h,this.O({strokeWidth:2.2,roughness:0.4})),d)}if(this.el("circle",{cx:a?s:o.x,cy:a?o.y:n,r:4,class:"disc stop"},d),this.placed.push(ct(o,4)),!i.r)return;let c=this.el("g",{class:"ack-lab"},d);this.drawRows(c,i.r,i.z,"plain"),c.querySelectorAll("text").forEach((u)=>u.setAttribute("class","t-red halo")),this.placed.push(i.r)}fitInline(){return!!(this.o.noCompact&&!this.o.dialog&&!this.o.fill)}wideInline(){return this.fitInline()&&this.st.layout==="wide"}frameW(t=this.st.stack){if(!this.fitInline()&&!(this.o.dialog&&t))return 0;let e=this.canvas.getBoundingClientRect().width;return e?Math.max(0,Math.floor(e/0.84-this.margin(!1,t)*2)-2):0}stepLabelW(t,e=[],s=null){if(!this.st.stack||!this.band||!this.G?.colX?.length)return 0;let{x0:n,x1:o}=this.band,a=this.G.colX[0],i=a+this.G.colW[0],d=36;if(!t||t.length<2){let m=i;if(s){for(let b of e)for(let r=0;r<b.length-1;r++)if(Math.abs(b[r][0]-b[r+1][0])<1&&b[r][0]>m&&Math.min(b[r][1],b[r+1][1])<s.y+s.h+16&&Math.max(b[r][1],b[r+1][1])>s.y-12)m=b[r][0]}let f=[12,26,44].map((b)=>i+8+b).find((b)=>b>m)??m+4,g=o-f-d;return g>=68?Math.min(this.L.labelW,Math.floor(g)):Math.max(68,Math.floor(Math.min(this.G.colW[0],o-n-8)-d))}let c=[t[0],t[1],-1];for(let m=0;m<t.length-1;m++){let f=Math.abs(t[m+1][0]-t[m][0])+Math.abs(t[m+1][1]-t[m][1]);if(f>c[2])c=[t[m],t[m+1],f]}let[u,l]=c;if(Math.abs(u[0]-l[0])<1&&u[0]>=a){let m=Math.min(u[1],l[1]),f=Math.max(u[1],l[1]),g=Math.max(u[0],i);for(let b of e)for(let r=0;r<b.length-1;r++)if(Math.abs(b[r][0]-b[r+1][0])<1&&b[r][0]>g&&Math.min(b[r][1],b[r+1][1])<f&&Math.max(b[r][1],b[r+1][1])>m)g=b[r][0];if(u[0]>i||g>i){let b=o-(g+(u[0]>i?12:6))-d;if(b>=68)return Math.min(this.L.labelW,Math.floor(b));if(u[0]>i)return Math.min(this.L.labelW,Math.max(68,Math.floor(u[0]-6-n-d)))}}let p=Math.abs(u[0]-l[0])<1?u[0]<a?o-(u[0]+6):Math.max(o-(u[0]+6),u[0]-6-n):o-n-8;return Math.min(this.L.labelW,Math.max(68,Math.floor(p-d)))}frameBand(){let t=this.frameW();if(!t||!this.G?.colX?.length)return null;let e=[...Object.values(this.G.box),...Object.values(this.G.noteObs||{}),...this.G.frames.flatMap((i)=>i.label?[i.rect,i.label]:[i.rect])];this.routes.forEach((i,d)=>{if(i&&!this.rec.has(d))for(let[c,u]of i.pts)e.push({x:c-6,y:u-6,w:12,h:12})});for(let i of this.SM?.rails||[]){let d=this.routes[i.link];if(!d)continue;let c=this.B.spine.steps[i.i]?.waitsFor?24:6;for(let[u,l]of ce([...d.pts].reverse(),-13))e.push({x:u-c,y:l-c,w:c*2,h:c*2})}let s=Math.min(...e.map((i)=>i.x)),n=Math.max(...e.map((i)=>i.x+i.w)),o=Math.max(0,t-(n-s)),a=this.st.stack?Math.max(0,Math.min(o,26-(this.G.colX[0]-s))):o/2;return{x0:s-a,x1:n+(o-a)}}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}dialogBand(){if(!this.o.dialog||!this.G?.ext)return null;let t=this.canvas.getBoundingClientRect().width,e=t?Math.max(0,Math.floor(t/0.84-this.margin(!1,this.st.stack)*2)-2):0;if(!e)return null;let s=Math.max(0,e-this.G.ext.w);return{x0:this.G.ext.x-s/2,x1:this.G.ext.x+this.G.ext.w+s/2}}drawLinks(){let t=this.B,e=Fe(this.obstacles(),this.band||this.stackBand(),this.st.stack,this.st.stack&&this.G.colX.length===1);this.place=e,this.placed=[];let s=this.G.frames.map(({rect:l})=>[[l.x,l.y],[l.x+l.w,l.y],[l.x+l.w,l.y+l.h],[l.x,l.y+l.h],[l.x,l.y]]),n=[...this.routes.filter(Boolean).map((l)=>l.pts),...s];this.labEls=[],this.linkEls=[],this.storyLinks=new Set;let o=(l,p,m)=>{let f=e(l,p,m);if(f)this.placed.push(f.r);return f};this.leads=[];let a=(l,p,m)=>{if(!p||!p.leader)return;this.leads.push(p.leader),this.R(`${m||"k-ink3"} lead`,this.rc.line(p.leader[0][0],p.leader[0][1],p.leader[1][0],p.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),l)};this.leader=a,this.railPts={};for(let l of this.SM.rails)this.railPts[l.i]=ce([...this.routes[l.link].pts].reverse(),-13);this.loosePts={};for(let l of this.SM.free){let p=t.spine.steps[l];if(p.from!==p.to)this.loosePts[l]=this.loose(p.from,p.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((l,p)=>{if(l.waitsFor)this.bars[p]=this.waitBar(p,l.waitsFor)});let i=this.layers.spine,d=(l)=>{let p=t.spine.steps[l],m=this.el("g",{class:"step","data-step":l},i);this.seed=Lt(`spine-free-${l}`),this.drawLoose(m,p,t.spine.steps,"marker",!1,this.T.step,l,this.el("g",{class:"step","data-step":l},this.layers.spineRing),e,n),this.wireStep(m,l,null)},c=this.st.stack?this.SM.free.filter((l)=>t.spine.steps[l].from===t.spine.steps[l].to):[];for(let l of c)d(l);let u=t.links.map((l,p)=>p).sort((l,p)=>(this.SM.on[p]?1:0)-(this.SM.on[l]?1:0)||(this.rec.has(l)?1:0)-(this.rec.has(p)?1:0)||l-p);for(let l of u){let p=t.links[l],m=this.routes[l],f=!!this.SM.on[l],g=this.rec.has(l)&&!f?" rec":"",b=this.el("g",{class:`link${g}`,"data-link":l},this.layers.links);this.drawLink(b,l,m.pts),this.linkEls[l]=b;let r=this.linkLabel(l);if(!r)continue;let h=o(r,m.pts,n.filter((v)=>v!==m.pts));if(!h)continue;let w=this.el("g",{class:`lab${g}`,"data-link":l},this.layers.labels);if(a(w,h),this.drawRows(w,h.r,r,f?"spine":"plain",f?(v,S)=>this.wireStep(v,S.n,null):null),f&&p.label){let v=this.rowsOf([{text:p.label}],this.T.link),S=this.el("g",{class:"lab plain gone","data-link":l},this.layers.labels);this.drawRows(S,{x:h.r.x+(h.r.w-v.w)/2,y:h.r.y+(h.r.h-v.h)/2,w:v.w,h:v.h},v,"plain"),this.labEls.push({g:S,i:l,plain:!0})}this.labEls.push({g:w,i:l,spine:f})}for(let l of this.SM.rails){let p=this.railPts[l.i];this.seed=Lt(`rail-${l.i}`);let m=this.el("g",{class:"step","data-step":l.i},i);this.drawArrow(m,p,1.6,null,"open","k-marker","fh-marker");let f=this.rowsOf([{n:l.i,text:t.spine.steps[l.i].say,tone:"marker"}],this.T.step),g=o(f,p,n);if(g)a(m,g,"k-marker"),this.drawRows(m,g.r,f,"spine");this.wireStep(m,l.i,null)}for(let l of this.SM.free)if(!c.includes(l))d(l);this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,o]=[t,e].sort(),a=this.go(n,o,this.taken).pts;return{pts:ce(n===t?a:[...a].reverse(),9)}}drawLoose(t,e,s,n,o,a,i,d,c,u=[]){let l=e.from===e.to?null:this.loose(e.from,e.to,s),p=this.stepLabelW(l?l.pts:null,u,e.from===e.to?this.G.box[e.from]:null),m=this.rowsOf([{n:i,text:e.say,tone:n}],a,p||void 0,!!p),f=this.el("g",{class:"step","data-step":i}),g=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",b=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let w=this.G.box[e.from],v=this.heapBox(e),S=d||t;if(v){let j=this.el("g",{class:"hl"},S);this.R("k-hl",this.rc.rectangle(v.x-4,v.y-4,v.w+8,v.h+8,this.O({strokeWidth:8,roughness:1.2})),j),this.R(g,this.rc.rectangle(v.x-3,v.y-3,v.w+6,v.h+6,this.O({strokeWidth:2.4,roughness:1.1})),S);let x=c.around(m,{x:w.x,y:v.y,w:w.w,h:w.y+w.h-v.y},u);if(x){let k=(N,Y,D,z)=>Y<D?[Y,D-3]:N>z?[N,z+3]:Array(2).fill((Math.max(N,D)+Math.min(Y,z))/2),[M,R]=k(x.x,x.x+x.w,v.x,v.x+v.w),[O,P]=k(x.y,x.y+x.h,v.y,v.y+v.h),H=[[M,O],[R,P]];this.drawArrow(t,H,2,o?[8,6]:null,"fill",g,g.replace("k-","fh-")),this.drawRows(f,x,m,b),this.placed.push(x)}return t.append(f),f}let T=this.el("g",{class:"hl"},S);this.R("k-hl",this.rc.rectangle(w.x-9,w.y-9,w.w+18,w.h+18,this.O({strokeWidth:9,roughness:1.2})),T),this.R(g,this.rc.rectangle(w.x-6,w.y-6,w.w+12,w.h+12,this.O({strokeWidth:2.4,roughness:1.3,...o?{strokeLineDash:[10,7]}:{}})),S);let C=c.around(m,ct(w,8),u);if(C)this.drawRows(f,C,m,b),this.placed.push(C);return t.append(f),f}let r=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(l.pts),this.O({strokeWidth:12,roughness:0.5})),r),this.drawArrow(this.el("g",{class:"loose"},t),l.pts,2.6,o?[11,8]:null,"fill",g,g.replace("k-","fh-"));let h=c(m,l.pts,[...u,l.pts],u.length>0);if(h)this.leader(f,h,g),this.drawRows(f,h.r,m,b),this.placed.push(h.r);return t.append(f),f}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((o)=>t.at.includes(o)||t.flows.some((a)=>this.flows[a]&&(this.flows[a].from===o||this.flows[a].to===o)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,o){let a=e.y+3;for(let i of s.rows){let d=this.el("g",{},t);this.el("rect",{x:e.x,y:a-2,width:e.w,height:i.h+4,fill:"transparent"},d);let c=e.x+4;if(i.n!=null){let m=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:c+11,cy:a+11,r:11,class:`disc${m}`},d),this.text(d,c+11,a+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),c+=28}let u=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",l=s.ty.lh,p=i.n!=null&&i.lines.length===1?a+11-l/2:a;if(this.text(d,c,p+s.ty.size-2,i.lines,s.ty,`${u} halo`),o&&i.n!=null)o(d,i);a+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s,n)=>{let o=this.G.noteSpots&&this.G.noteSpots.get(n);if(o){this.placed.push(o.r),this.drawSticky(this.layers.notes,o.inner,o.lines,o.text);return}let a=this.st.stack&&this.band?Math.min(130,Math.max(84,this.band.x1-(this.G.colX[0]+this.G.colW[0])-52)):this.st.stack?130:176,i=pt(s.text,a,this.T.note),d=Math.max(...i.map((p)=>ht(p,this.T.note)))+24,c=i.length*this.T.note.lh+18;if(s.link){let[p,m]=s.link.map((r)=>this.B.owner[r]),f=this.B.links.findIndex((r)=>r.from===p&&r.to===m||r.from===m&&r.to===p),g=f>=0&&this.routes[f];if(!g)return;let b=this.place({w:d+8,h:c+8},g.pts,e);if(!b)return;if(this.placed.push(b.r),b.leader)this.R("k-ink3 lead",this.rc.line(b.leader[0][0],b.leader[0][1],b.leader[1][0],b.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,ct(b.r,-4),i,s.text);return}let u=this.G.box[s.block];if(!u)return;let l=this.place.around({w:d+8,h:c+8},ct(u,2),e,this.extent());if(!l)return;this.placed.push(l),this.drawSticky(this.layers.notes,ct(l,-4),i,s.text)})}drawLink(t,e,s){let n=this.B.links[e],o=!!this.SM.on[e],a=wn[n.kind];this.seed=Lt(`link-${e}-${n.from}-${n.to}`),t.replaceChildren(),this.drawArrow(t,s,o?2.8:a.sw,o?null:a.dash,o?"fill":a.head,o?"k-marker":a.cls,o?"fh-marker":a.fh)}storyRoutes(t,e){let s=this.G,n=this.st.stack&&s.colX.length===1,o=n?s.vg[0]:null,a=n?s.vg[s.vg.length-1]:null,i=n?this.band||this.stackBand()||this.dialogBand():null,d=i?t.steps.flatMap((p,m)=>{let f=p.from===p.to?null:this.routes[this.linkFor(p.from,p.to)];if(!f?.straight||Math.abs(f.pts[0][0]-f.pts[1][0])>=1)return[];let g=Math.min(f.pts[0][1],f.pts[1][1]),b=Math.max(f.pts[0][1],f.pts[1][1]),r=this.stepLabelW(f.pts,[[[a,g],[a,b]]]),h=this.rowsOf([{n:m,text:p.say}],this.T.step,r||void 0,!!r).w;if(f.pts[0][0]+5+h<=a||a+5+h<=i.x1)return[];return[[g,b]]}):[],c=[],u=[],l={};for(let p of t.steps){if(p.from===p.to)continue;let m=this.linkFor(p.from,p.to);if(m<0||u[m])continue;let f=this.B.links[m],g=!1;if(d.length&&!this.routes[m]?.straight){let w=s.box[f.from],v=s.box[f.to],S=gt(v.y+v.h/2,w.y+14,w.y+w.h-14),T=gt(w.y+w.h/2,v.y+14,v.y+v.h-14);g=d.some(([C,j])=>Math.min(S,T)<j&&Math.max(S,T)>C)}let b=this.go(f.from,f.to,g?[]:c,g?o:a,40),r=[f.from,f.to].sort().join("|"),h=l[r]=(l[r]||0)+1;if(h>1&&b.straight){let w=(h%2===0?1:-1)*Math.ceil((h-1)/2)*10,v=b.pts[0][1]===b.pts[1][1]?1:0;for(let S of b.pts)S[v]+=w}u[m]=b,c.push(b.pts)}return Pe(u,e),this.spread(u),u}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((h)=>h.flows)):null;this.litLinks=e?new Set(this.B.links.map((h,w)=>h.flows.some((v)=>s.has(v))?w:-1).filter((h)=>h>=0)):null;let n=e&&this.st.layout==="tall"?[...Object.values(this.G.box),...[...this.G.noteSpots?.values()||[]].map((h)=>h.inner)]:null,o=n?this.storyRoutes(e,n):null,a=new Set;for(let h of new Set([...this.storyLinks||[],...Object.keys(o||{}).map(Number)])){let w=this.linkEls?.[h];if(!w)continue;let v=o?.[h];if(v)a.add(h);this.drawLink(w,h,(v||this.routes[h]).pts)}this.storyLinks=a;for(let h of this.labEls||[]){let w=e&&e.steps.some((S)=>S.from!==S.to&&this.linkFor(S.from,S.to)===h.i),v=!!e&&!this.litLinks.has(h.i);h.g.classList.toggle("gone",h.plain?!e||w||v:h.spine&&!!e||!!w||v)}if(!e)return;let i=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((h)=>h instanceof Element?this.boxOf(h):h);for(let h of this.labEls||[])if(!h.g.classList.contains("gone"))i.push(this.boxOf(h.g));let d=!!(this.band&&(this.st.stack||this.wideInline())),c=Fe(i,this.band||this.stackBand()||this.dialogBand(),this.st.stack||d,this.st.stack&&this.G.colX.length===1),u={};e.steps.forEach((h)=>{if(h.from!==h.to){let w=this.linkFor(h.from,h.to);if(w>=0){let v=this.B.links[w].from===h.from?"f":"r";(u[w]=u[w]||new Set).add(v)}}});let l={};e.steps.forEach((h,w)=>{if(h.from!==h.to){let v=this.linkFor(h.from,h.to);if(v>=0){let S=u[v].size>1?`${v}:${this.B.links[v].from===h.from?"f":"r"}`:String(v);(l[S]=l[S]||[]).push(w)}}});let p=e.steps.map((h)=>{if(h.from===h.to)return null;let w=this.linkFor(h.from,h.to);if(w<0)return null;let v=(o?.[w]||this.routes[w]).pts;if(this.B.links[w].from===h.from)return v;if(u[w].size<=1)return[...v].reverse();let T=[...v].reverse(),C=ce(T,-11);return n&&C.length>2&&n.some((j)=>this.crossesRect(C.slice(1,-1),ct(j,4)))?ce(T,11):C}),m=e.steps.map((h)=>h.from!==h.to&&this.linkFor(h.from,h.to)<0?this.loose(h.from,h.to,e.steps).pts:null),f=d?[...this.routes.filter((h,w)=>h&&this.litLinks.has(w)&&!o?.[w]).map((h)=>h.pts),...p.filter(Boolean)]:this.routes.filter(Boolean).map((h)=>h.pts),g=[],b=new Set,r=this.st.stack&&this.band?e.steps.map((h,w)=>w).sort((h,w)=>(e.steps[w].from===e.steps[w].to?1:0)-(e.steps[h].from===e.steps[h].to?1:0)||h-w):e.steps.map((h,w)=>w);for(let h of r){let w=e.steps[h],v=w.risk?"red":w.stop?"ink2":"marker",S=w.from===w.to?-1:this.linkFor(w.from,w.to);this.seed=Lt(`path-${e.id}-${h}`);let T=this.el("g",{class:"step","data-step":h},t);if(S<0){let C=this.drawLoose(T,w,e.steps,v,!!w.risk,this.T.step,h,this.el("g",{class:"step","data-step":h},this.layers.pathRing),c,[...f,...m.filter((j,x)=>j&&x!==h)]);if(w.stop){let j=this.boxOf(T);this.octagon(T,j.x-12,j.y+11)}this.wireStep(C,h,e),g.push(C)}else{let C=this.B.links[S].from===w.from,j=u[S].size>1,x=p[h],k=j?`${S}:${C?"f":"r"}`:String(S),M=this.el("g",{class:"hl"},T);this.R("k-hl",this.rc.path(this.arrowPath(x),this.O({strokeWidth:12,roughness:0.5})),M);let R=v==="red"?"k-red":v==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(T,x,2.8,w.risk?[11,8]:null,"fill",R,R.replace("k-","fh-")),w.stop){let O=x.length>2?x[Math.floor(x.length/2)]:[(x[0][0]+x[1][0])/2,(x[0][1]+x[1][1])/2];this.octagon(T,O[0],O[1]),c.add({x:O[0]-12,y:O[1]-12,w:24,h:24})}if(!b.has(k)){b.add(k);let O=l[k].map((D)=>{let z=e.steps[D];return{n:D,text:z.say,tone:z.risk?"red":z.stop?"ink2":"marker"}}),P=[...f,...m.filter(Boolean)],H=this.stepLabelW(x,P),N=this.rowsOf(O,this.T.step,H||void 0,!!H),Y=c(N,x,P,!0);if(Y){let D=this.el("g",{class:"step","data-step":h},t);this.leader(D,Y,"k-marker"),this.drawRows(D,Y.r,N,"spine",(z,Q)=>this.wireStep(z,Q.n,e)),g.push(D)}}}this.wireStep(T,h,e)}t.append(...g)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(o,a)=>[e+Math.cos(Math.PI/8+a*Math.PI/4)*10,s+Math.sin(Math.PI/8+a*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((o)=>o.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((k)=>this.items[k]),n=new Set(s),o=(k)=>this.items[k]&&this.items[k].type==="component",a=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=a&&a.scope==="process"?this.B.blocks.filter((k)=>k.id!==t&&k.frame===a.id).map((k)=>k.id):[],d=(k)=>{if(n.has(k))return k;let M=this.blockOf[k];if(!M||M===t)return null;return i.includes(M)?`sib:${M}`:`ghost:${M}`},c=Object.values(this.flows).filter((k)=>n.has(k.from)||n.has(k.to)),u=this.walkFlows(),l=e.kind==="worker",p=(k)=>k.kind!=="control"&&(l||k.critical||k.mode==="sync"),m=c.filter((k)=>n.has(k.to)&&o(k.to)&&!n.has(k.from)&&d(k.from)&&k.kind!=="control"),f=m.filter((k)=>u.has(k.id)).sort((k,M)=>u.get(k.id)-u.get(M.id)),g=m.filter((k)=>k.kind==="sync"),b=[...new Set((f.length?f:g.length?g:m).map((k)=>k.to))],r={},h=(k)=>{r[k]=0;let M=[k];while(M.length){let R=M.shift();for(let O of c){if(O.from!==R||!n.has(O.to)||!o(O.to)||Object.hasOwn(r,O.to)||!p(O))continue;r[O.to]=r[R]+1,M.push(O.to)}}};for(let k of b)if(!Object.hasOwn(r,k))h(k);if(!Object.keys(r).length&&s.some(o))h(s.find(o));let w=(k)=>c.some((M)=>u.has(M.id)&&(M.from===k||M.to===k)),v=Object.keys(r).sort((k,M)=>r[k]-r[M]||(w(M)?1:0)-(w(k)?1:0)||s.indexOf(k)-s.indexOf(M)),S=new Set(v),T={};for(let k of s){if(!o(k)||S.has(k))continue;let M=c.filter((O)=>O.kind==="control"&&(O.from===k&&S.has(O.to)||O.to===k&&S.has(O.from)));if(!M.length)continue;let R=M.map((O)=>O.from===k?O.to:O.from).sort((O,P)=>r[O]-r[P])[0];T[k]=R}let C=s.filter((k)=>this.items[k].type==="store"&&this.items[k].medium==="memory"),j=s.filter((k)=>o(k)&&!S.has(k)&&!T[k]),x=s.filter((k)=>!o(k)&&!C.includes(k));return{b:e,ids:s,mine:n,node:d,touching:c,path:v,depth:r,guards:T,heap:C,rest:j,others:x,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,o=pt(s.label,n,this.T.member),a=this.shapeOf(t),i=a&&a.role?pt(a.role,n,this.T.mrole):[],d=s.status!=="live",c=a&&a.shape==="guard"?20:0;return{name:o,role:i,h:Math.max(78,14+o.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(d?20:0)+14+c)}}memberPath(t,e){let{x:s,y:n,w:o,h:a}=e;if(t==="gate")return`M ${s} ${n} L ${s+o} ${n+a*0.12} L ${s+o} ${n+a*0.88} L ${s} ${n+a} Z`;if(t==="relay")return`M ${s} ${n} H ${s+o-16} L ${s+o} ${n+a/2} L ${s+o-16} ${n+a} H ${s} L ${s+8} ${n+a/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+o} V ${n+a-24} Q ${s+o} ${n+a-8} ${s+o/2} ${n+a} Q ${s} ${n+a-8} ${s} ${n+a-24} Z`;let i=t==="watcher"?Math.min(a/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+o} V ${n+a} H ${s} Z`;return`M ${s+i} ${n} H ${s+o-i} Q ${s+o} ${n} ${s+o} ${n+i} V ${n+a-i} Q ${s+o} ${n+a} ${s+o-i} ${n+a} H ${s+i} Q ${s} ${n+a} ${s} ${n+a-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>ht(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[o,a]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,d=pt(e.name,n-i-12,this.T.link);return{w:n,h:o+d.length*this.T.link.lh+a,name:d,sil:s,top:o,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,o=this.G.box[e],a=me.has(n.kind),i=this.walkFlows(),d={},c={},u=60,l=30,p=pt(n.name,520,this.T.title),m=pt(n.role,560,this.T.role),f=p.length*this.T.title.lh+m.length*this.T.role.lh+50,g=new Map;for(let L of s.touching){let F=s.node(L.from),G=s.node(L.to);if(!F||!G||F===G)continue;let Z=[F,G].sort().join("|");if(!g.has(Z))g.set(Z,{a:F,z:G,flows:[],back:!1,nums:[]});let K=g.get(Z);if(K.flows.push(L),F!==K.a)K.back=!0}for(let[L,F]of i){let G=this.flows[L];if(!G)continue;let Z=s.node(G.from),K=s.node(G.to);if(Z&&K&&Z!==K){let et=g.get([Z,K].sort().join("|"));if(et)et.nums.push([F,G]);continue}if(Z&&Z===K&&Z.startsWith("ghost:")){let et=[...g.values()].filter((st)=>(st.a===Z||st.z===Z)&&st.nums.length).sort((st,rt)=>rt.flows.filter((dt)=>dt.critical).length-st.flows.filter((dt)=>dt.critical).length)[0];if(et)et.nums.push([F,G])}}let b=[...g.values()];for(let L of b){L.nums.sort((Z,K)=>Z[0]-K[0]),L.strength=Math.max(...L.flows.map((Z)=>Z.kind==="control"?0:Z.mode==="async"?1:2));let F=L.flows.find((Z)=>s.node(Z.from)===L.a&&i.has(Z.id))||L.flows.find((Z)=>s.node(Z.from)===L.a)||L.flows[0],G=L.flows.map((Z)=>Z.label).find(Boolean);if(L.size=L.nums.length?this.rowsOf(L.nums.map(([Z,K])=>({n:Z-1,text:K.label||this.walkSteps()[Z-1].say,tone:"marker"})),this.T.link,104):G?this.rowsOf([{text:F.label||G}],this.T.link,104):null,F&&s.node(F.from)!==L.a)[L.a,L.z]=[L.z,L.a]}let r=new Set(s.path),h=(L)=>L.nums.length>0||[L.a,L.z].some((F)=>s.heap.includes(F)||F.startsWith("sib:"))||r.has(L.a)&&r.has(L.z)||s.guards[L.a]===L.z||s.guards[L.z]===L.a||(r.has(L.a)||r.has(L.z))&&s.mine.has(L.a)&&s.mine.has(L.z);for(let L of b)L.tier=h(L)?0:2;let w=(L)=>L.strength*10+L.flows.filter((F)=>F.critical).length;for(let L of new Set(b.flatMap((F)=>[F.a,F.z]))){if(r.has(L)||b.some((G)=>G.tier<2&&(G.a===L||G.z===L)))continue;let F=b.filter((G)=>G.a===L||G.z===L).sort((G,Z)=>w(Z)-w(G))[0];if(F)F.tier=1}let v=(L,F)=>Math.max(0,...b.filter((G)=>G.size&&G.tier<2&&(G.a===L&&G.z===F||G.a===F&&G.z===L)).map((G)=>G.size.w));if(a){let L=s.ids.filter((st)=>this.items[st].type==="store"),F=s.ids.filter((st)=>this.items[st].type!=="store"),G=f;for(let st of L){let rt=this.contentsCard(this.items[st]);d[st]={x:0,y:G,w:rt.w,h:rt.h},c[st]={kind:"card",card:rt},G+=rt.h+u}let Z=Math.max(...L.map((st)=>d[st].w)),K=Math.max(90,...F.map((st)=>Math.max(...L.map((rt)=>v(st,rt)+30)))),et=f;for(let st of F){let rt=this.memberW(st,200),dt=this.memberSize(st,rt);d[st]={x:Z+K,y:et,w:rt,h:dt.h},c[st]={kind:"member",size:dt},et+=dt.h+u}}else{let L=[];for(let E of s.path)(L[s.depth[E]]=L[s.depth[E]]||[]).push(E);let F={},G={};L.forEach((E,A)=>E.forEach((I,U)=>{F[I]=A,G[I]=U}));let Z={};for(let[E,A]of Object.entries(s.guards))(Z[A]=Z[A]||[]).push(E);for(let[E,A]of Object.entries(Z)){let I=F[E],U=Math.min(...L[I].map((_)=>G[_])),J=Math.max(...L[I].map((_)=>G[_])),q=U;A.forEach((_,W)=>{if(F[_]=I,W%2===0)q-=1,G[_]=q;else J+=1,G[_]=J;L[I].push(_)})}let K=Object.keys(F),et=L.length,st=L.map((E)=>Math.max(...E.map((A)=>this.memberW(A,196)))),rt={};for(let E of K)rt[E]=this.memberSize(E,st[F[E]]);let dt=[...new Set(K.map((E)=>G[E]))].sort((E,A)=>E-A),yt=Object.fromEntries(dt.map((E)=>[E,Math.max(...K.filter((A)=>G[A]===E).map((A)=>rt[A].h))])),St=[];for(let E=0;E<et-1;E++){let A=64;for(let I of L[E])for(let U of L[E+1])if(G[I]===G[U])A=Math.max(A,v(I,U)+24);St[E]=Math.min(A,150)}let jt=[],te=0;for(let E=0;E<et;E++)jt[E]=te,te+=st[E]+(E<et-1?St[E]:0);let $e=te,Me={};dt.slice(0,-1).forEach((E,A)=>{let I=dt[A+1],U=52;for(let J of K)for(let q of K)if(G[J]===E&&G[q]===I&&F[J]===F[q])U=Math.max(U,v(J,q)?b.find((_)=>_.a===J&&_.z===q||_.a===q&&_.z===J).size.h+22:0);Me[E]=Math.min(U,110)});let Se={},ae=f;dt.forEach((E)=>{Se[E]=ae,ae+=yt[E]+(Me[E]||0)});for(let E of K){let A=st[F[E]];d[E]={x:jt[F[E]],y:Se[E in G?G[E]:0]+(yt[G[E]]-rt[E].h)/2,w:A,h:rt[E].h},c[E]={kind:"member",size:rt[E]}}let ie=ae,re=s.heap;if(re.length){let E=K.filter((V)=>b.some((X)=>X.a===V&&re.includes(X.z)||X.z===V&&re.includes(X.a))).map((V)=>F[V]),A=E.length?Math.min(...E):0,I=E.length?Math.max(...E):et-1;if(I===A&&et>1)if(I<et-1)I+=1;else A-=1;let U=et?jt[A]:0,J=Math.max(et?jt[I]+st[I]-U:0,420),q=J-120-this.pillW("in memory"),_=re.map((V)=>{let X=this.shapeOf(V);return{m:V,name:pt(this.labelOf(V),q,this.T.member),role:pt(X&&X.role?X.role:this.items[V].what||"",q,this.T.mrole)}}),W=ie+u-12;for(let V of _){let X=Math.max(70,16+V.name.length*this.T.member.lh+V.role.length*this.T.mrole.lh+16);d[V.m]={x:U,y:W,w:J,h:X},c[V.m]={kind:"heap",lines:V},W+=X+18}ie=W-18}let B=[...[...s.rest,...s.others].map((E)=>({id:E,w:this.memberW(E,196),h:this.memberSize(E,this.memberW(E,196)).h})),...s.sibs.map((E)=>({id:`sib:${E}`,w:226,h:this.sibSize(E).h}))];if(B.length){let E={...d},A=(q)=>{let _=b.filter((W)=>W.a===q||W.z===q).map((W)=>W.a===q?W.z:W.a).filter((W)=>E[W]).map((W)=>E[W].x+E[W].w/2);return _.length?_.reduce((W,V)=>W+V,0)/_.length:null};B.forEach((q,_)=>{let W=A(q.id);q.want=W==null?q.id.startsWith("sib:")?1/0:_*1000:W}),B.sort((q,_)=>(q.id.startsWith("sib:")?1:0)-(_.id.startsWith("sib:")?1:0)||q.want-_.want);let I=ie+u+10,U=Math.max(...B.map((q)=>q.h)),J=0;for(let q of B){let _=Number.isFinite(q.want)?q.want-q.w/2:J,W=Math.max(J,Math.min(_,J+40));d[q.id]={x:W,y:I+(U-q.h)/2,w:q.w,h:q.h},c[q.id]=q.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(q.id.slice(4))}:{kind:"member",size:this.memberSize(q.id,q.w)},J=W+q.w+52}ie=I+U}}let S=Object.values(d),T=Math.max(...S.map((L)=>L.x+L.w),ht(p[0],this.T.title)+40),C=Math.max(...S.map((L)=>L.y+L.h)),j={x:-l,y:0,w:T+l*2,h:C+l},x=[...new Set(b.flatMap((L)=>[L.a,L.z]).filter((L)=>L.startsWith("ghost:")))].map((L)=>L.slice(6)),k=(L)=>{if(this.K[L].kind==="actor")return!0;let G=s.touching.filter((K)=>(this.blockOf[K.from]===L||this.blockOf[K.to]===L)&&K.kind!=="control"),Z=G.filter((K)=>i.has(K.id)).sort((K,et)=>i.get(K.id)-i.get(et.id))[0]||G.find((K)=>K.kind==="sync");if(Z)return this.blockOf[Z.from]===L&&s.path.includes(Z.to);return this.G.col[L]<this.G.col[e]},M=(L)=>{let F=b.filter((K)=>K.a===`ghost:${L}`||K.z===`ghost:${L}`).map((K)=>K.a===`ghost:${L}`?K.z:K.a).filter((K)=>d[K]),G=F.filter((K)=>s.path.includes(K)).sort((K,et)=>s.depth[K]-s.depth[et]),Z=(k(L)&&G.length?G.slice(0,1):F).map((K)=>d[K].y+d[K].h/2);return Z.length?Z.reduce((K,et)=>K+et,0)/Z.length:C/2},R=(L)=>gt(Math.max(0,...b.filter((F)=>F.size&&F.tier<2&&L.some((G)=>F.a===`ghost:${G}`||F.z===`ghost:${G}`)).map((F)=>F.size.w))+24,64,160),O=x.filter(k),P=x.filter((L)=>!k(L)),H=(L,F)=>{let G=L.map((K)=>({o:K,s:this.ghostSize(K),c:M(K)})).sort((K,et)=>K.c-et.c),Z=-1/0;for(let K of G){let et=Math.max(Z+26,K.c-K.s.h/2);d[`ghost:${K.o}`]={x:F(K.s.w),y:et,w:K.s.w,h:K.s.h},c[`ghost:${K.o}`]={kind:"ghost",size:K.s,o:K.o},Z=et+K.s.h}},N=R(O),Y=R(P);H(O,(L)=>j.x-N-L),H(P,()=>j.x+j.w+Y);let D=Object.values(d),z=Math.min(j.x,...D.map((L)=>L.x))-30,Q=Math.min(0,...D.map((L)=>L.y))-26,mt=Math.max(j.x+j.w,...D.map((L)=>L.x+L.w))+30,kt=Math.max(j.y+j.h,...D.map((L)=>L.y+L.h))+30,Mt=mt-z,lt=kt-Q,it=Math.min(o.w/Mt,o.h/lt)*1.25,Dt=[o.x+o.w/2,o.y+o.h/2],ut=Dt[0]-Mt*it/2-z*it,bt=Dt[1]-lt*it/2-Q*it,ft=this.el("g",{class:"inside-art",transform:`translate(${ut} ${bt}) scale(${it})`},t);this.inK=it,this.inBox={x:ut+z*it,y:bt+Q*it,w:Mt*it,h:lt*it};let Rt=s.path[0]&&d[s.path[0]],oe=O.length?d[`ghost:${O[0]}`]:Rt;this.inAnchor={x:ut+(oe?Math.min(oe.x,j.x)-30:z)*it,y:bt+(Rt?Rt.y+Rt.h/2:lt/2)*it},this.seed=Lt(`inside-${e}`);let Pt=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(j.x,j.y,j.w,j.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),ft);let Kt=this.el("g",{class:"in-title"},ft);this.text(Kt,j.x+22,40,p,this.T.title,""),this.text(Kt,j.x+22,40+(p.length-1)*this.T.title.lh+28,m,this.T.role,"t-ink2");let at=[{x:j.x+14,y:8,w:Math.max(ht(p[0],this.T.title),...m.map((L)=>ht(L,this.T.role)))+20,h:f-30}];if(Pt){let L=Pt.toUpperCase(),F=ht(L,this.T.lane)+16,G=this.text(ft,j.x+j.w-F-8,24,[L],this.T.lane,"t-caps t-ink3");G.setAttribute("letter-spacing","1.2"),G.classList.add("in-tag"),at.push({x:j.x+j.w-F-14,y:8,w:F+12,h:24})}let Nt={};for(let[L,F]of Object.entries(d))if(at.push(ct(F,5)),c[L].kind==="member"||c[L].kind==="card"||c[L].kind==="heap")Nt[L]=this.marksOf(L,F),at.push(...Nt[L].map((G)=>ct(G,2)));let Ft=[],It=[],Tt=[...new Set(Object.values(d).flatMap((L)=>[L.x,L.x+L.w]))].sort((L,F)=>L-F);for(let L=0;L<Tt.length-1;L++)if(Tt[L+1]-Tt[L]>30&&!Object.values(d).some((F)=>F.x<Tt[L]+1&&F.x+F.w>Tt[L+1]-1))Ft.push((Tt[L]+Tt[L+1])/2);Ft.push(z+14,mt-14);let Ct=[...new Set(Object.values(d).flatMap((L)=>[L.y,L.y+L.h]))].sort((L,F)=>L-F);for(let L=0;L<Ct.length-1;L++)if(Ct[L+1]-Ct[L]>26&&!Object.values(d).some((F)=>F.y<Ct[L]+1&&F.y+F.h>Ct[L+1]-1))It.push((Ct[L]+Ct[L+1])/2);It.push(kt-14,f-11,Q+14);let zt=cs(d,Ft,It,at.slice(0,Pt?2:1)),qt=[],Zt=[...b].sort((L,F)=>L.tier-F.tier||F.nums.length-L.nums.length||F.strength-L.strength||(L.a.startsWith("ghost:")?1:0)-(F.a.startsWith("ghost:")?1:0)),Vt=new Map;for(let L of Zt){let F=zt(L.a,L.z,qt);Vt.set(L,F),qt.push(F.pts)}Pe([...Vt.values()]);let fe=this.el("g",{},ft),ze=this.el("g",{},ft),Gt=this.el("g",{},ft),_t=this.el("g",{},ft);for(let[L,F]of Object.entries(d)){let G=c[L];if(G.kind==="member")this.drawMember(Gt,L,F,G.size,Nt[L]);else if(G.kind==="card")this.drawCard(Gt,{id:L,...F,...G.card},Nt[L]);else if(G.kind==="heap")this.drawHeap(Gt,L,F,G.lines,Nt[L]);else if(G.kind==="sib")this.drawSib(Gt,L.slice(4),F,G.size);else if(G.kind==="ghost")this.drawGhost(fe,G.o,F,G.size)}let Xt=Fe(at),Jt=[...Vt.values()].map((L)=>L.pts);for(let L of Zt){let F=Vt.get(L),G=L.nums.length>0,Z=L.a.startsWith("ghost:")||L.z.startsWith("ghost:"),K=L.tier===2,et=this.el("g",{class:`edge${G?" lit":""}${K?" faint":""}`,"data-a":L.a,"data-b":L.z},ze);this.el("path",{d:this.arrowPath(F.pts),class:"hit"},et);let st=G?"k-marker":K||L.strength===0?"k-ink3":L.strength===1||Z?"k-ink2":"k-ink";if(this.seed=Lt(`edge-${L.a}-${L.z}`),this.drawArrow(et,F.pts,G?2.6:L.strength===0?1.5:1.9,G?null:L.strength===0?[2,6]:L.strength===1?[9,7]:null,L.strength===2||G?"fill":"open",st,st.replace("k-","fh-")),L.back)this.drawArrow(et,[...F.pts].reverse().slice(0,2),1.4,null,"open",st,st.replace("k-","fh-"));if(!L.size)continue;let rt=Xt(L.size,F.pts,Jt.filter((yt)=>yt!==F.pts));if(!rt)continue;let dt=this.el("g",{class:`elab${G?" lit":""}${K?" faint":""}`,"data-a":L.a,"data-b":L.z},_t);if(rt.leader)this.R("k-ink3",this.rc.line(rt.leader[0][0],rt.leader[0][1],rt.leader[1][0],rt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),dt);this.drawRows(dt,rt.r,L.size,G?"spine":"plain"),this.el("title",{},dt).textContent=L.flows.map((yt)=>yt.label).filter(Boolean).join("; ")}for(let L of this.B.callouts||[]){let F=pt(L.text,170,this.T.note),G=Math.max(...F.map((yt)=>ht(yt,this.T.note)))+24,Z=F.length*this.T.note.lh+18,K=null;if(L.link){let yt=Zt.find((jt)=>jt.a===L.link[0]&&jt.z===L.link[1]||jt.a===L.link[1]&&jt.z===L.link[0]),St=yt&&Xt({w:G,h:Z},Vt.get(yt).pts,Jt);if(St&&St.leader)this.R("k-ink3",this.rc.line(St.leader[0][0],St.leader[0][1],St.leader[1][0],St.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),_t);K=St&&St.r}else{let yt=d[L.source]||(L.block===e?d[s.path[0]]:null);if(!yt)continue;K=Xt.around({w:G,h:Z},yt,Jt,j)}if(!K)continue;this.drawSticky(_t,K,F,L.text);let et=ut+(K.x-30)*it,st=bt+(K.y-30)*it,rt=Math.max(this.inBox.x+this.inBox.w,ut+(K.x+K.w+30)*it),dt=Math.max(this.inBox.y+this.inBox.h,bt+(K.y+K.h+30)*it);this.inBox={x:Math.min(this.inBox.x,et),y:Math.min(this.inBox.y,st),w:0,h:0},this.inBox.w=rt-this.inBox.x,this.inBox.h=dt-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,et)}}sibSize(t){let e=this.K[t],s=pt(e.name,200,this.T.member),n=pt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=Lt(`note-${n}`);let o=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:Lt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),o),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),o),this.text(o,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),o}contentsCard(t){let e=t.holds.map((a)=>{let i=pt(a.text,340,this.T.hold),d=a.note?pt(a.note,340,this.T.small):[];return{h:a,what:i,sub:d,height:i.length*this.T.hold.lh+d.length*this.T.small.lh+14}}),s=pt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((a,i)=>a+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let o=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),o),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let a=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,a+9,i.h.sealed);this.text(n,e.x+40,a+13,i.what,this.T.hold,"");let d=a+13+(i.what.length-1)*this.T.hold.lh;for(let c of i.sub)d+=this.T.small.lh,this.text(n,e.x+40,d,[c],this.T.small,"t-ink3");a+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((o)=>{if(o.dataset.a===e||o.dataset.b===e)o.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let d=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),d);let c=a.status!=="live",u=a.type==="actor",l=a.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=Lt(`member-${e}`),l==="pool")for(let g of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+g,s.y-g,s.w,s.h,this.O({strokeWidth:1.2})),i);let p=this.memberPath(l,s),m=this.O({strokeWidth:2,...c||u?{strokeLineDash:[7,6]}:{}});if(l==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:p},i),this.R(u?"k-ink2":"k-ink",this.rc.path(p,m),i),l==="queue")for(let g of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*g,s.y,s.x+s.w*g,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(l==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(l==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(a.type==="store")this.storeGlyph(a.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(l,i,s.x+32,s.y+38,40,"k-ink2");let f=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,f,n.name,this.T.member,""),f+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,f,n.role,this.T.mrole,"t-ink2");if(c)this.pill(i,s.x+62,s.y+s.h-26,a.status,"warn");this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(g)=>{if(this.dragMoved)return;g.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(g)=>{if(g.key==="Enter")g.preventDefault(),g.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}, inside the process`},t);this.seed=Lt(`heap-${e}`);let d=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),d),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(c)=>{if(c.key==="Enter")c.preventDefault(),c.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${o.name}, in the same process`},t);this.seed=Lt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),a),this.text(a,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(a,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),o.members.filter((d)=>this.items[d]&&this.items[d].type==="component").slice(0,5).forEach((d,c)=>this.glyph((this.shapeOf(d)||{}).shape||"module",a,s.x+26+c*40,s.y+s.h-22,26,"k-ink3")),a.addEventListener("click",(d)=>{if(this.dragMoved)return;d.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(d)=>{if(d.key==="Enter"||d.key===" ")d.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${o.name}`},t);this.seed=Lt(`ghost-${e}`);let i=this.doodle(),d={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),a),i.person(a,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),a),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),a);else if(n.sil==="chip")this.outline("chip",a,{x:s.x,y:s.y,w:s.w,h:s.h-9},d);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,a,s,d);else if(this.outline("key",a,s,{...d,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(a,s.x+14,s.y+s.h/2,0.3);this.text(a,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),a.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(c)=>{if(c.key==="Enter"||c.key===" ")c.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,o=0,a=!this.o.dialog&&He();if(this.root.classList.toggle("printing",a),this.root.classList.toggle("inline-fit",this.fitInline()&&!a),!this.o.dialog&&!a&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),d=this.sizeOf(e,!1,!1,0);s=Math.min(t/d.w,i/d.h)<0.84;let c=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let u=this.sizeOf("wide",!0,!1,0);if(Math.min(t/u.w,i/u.h)<c)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1,0).w<c}if(!s&&!a&&this.fitInline()&&e==="wide"){let i=this.sizeOf("wide",!1,!1,0);if(t/i.w<0.84){for(let d=Math.max(1,i.cols)-1;d>=1;d--)if(o=d,t/this.sizeOf("wide",!1,!1,d).w>=0.84)break;if(t/this.sizeOf("wide",!1,!1,o).w<0.84)e="tall",o=0}}if(!s&&e==="tall")n=this.B.paths.length>0&&t<480||t/this.sizeOf("tall",!1,!1,0).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n,o)!==this.key)this.lay(e,s,n,o);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(a);if(cancelAnimationFrame(this.anim),this.setVB(a?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s,n=0){let o=this.frameW(s);return`${this.rev}|${t}|${hs}|${e}|${s}|${n}|${o}`}lay(t,e,s,n=0){this.key=this.layoutKey(t,e,s,n),this.st.layout=t,this.st.stack=s,this.st.cols=n,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s,n=0){let o=this.layoutKey(t,e,s,n);if(!this.full[o]){if(o!==this.key)this.lay(t,e,s,n);let a=this.margin(e,s);this.full[o]={w:this.G.ext.w+a*2,h:this.G.ext.h+a*2,cols:this.G.colX.length}}return this.full[o]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let c=this.st.shape&&this.inBox?null:this.extentBox(),u=c?c.w+e*2:this.inBox.w*1.06,l=c?c.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(u)} / ${Math.round(l)}`,this.canvas.style.height="auto";return}let s=this.fitInline()?this.extentBox():this.G.ext,n=s.w+e*2,o=s.h+e*2;this.canvas.style.aspectRatio="";let a=this.canvas.getBoundingClientRect().width,i=this.o.compact?a/n:Math.max(a/n,0.84),d=this.fitInline()&&(this.st.cols>0||this.st.layout==="tall")?1:1.25;this.canvas.style.height=`${Math.ceil(this.o.fill?this.maxH():this.fitInline()?Math.min(o*i,o*d):Math.min(this.maxH(),o*i,o*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,o=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-o/2,w:n,h:o}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,o=n?this.union([this.G.ext,n]):this.G.ext,a={x:o.x-s,y:o.y-s,w:o.w+s*2,h:o.h+s*2},i=Math.min(1.25,t.width/a.w,t.height/a.h);if(i>=0.84)return this.center(a,i);let d=this.st.layout==="tall",c=this.G.thesis,u=c.lines.length?{x:c.x,y:c.y,w:Math.max(...c.lines.map((v)=>ht(v,this.ty.thesis))),h:c.lines.length*this.ty.thesis.lh}:null,l=ct(this.union([...Object.values(this.G.box),...this.G.frames.map((v)=>v.rect),...u?[u]:[]]),s),p=t.width/a.w>=0.84?a:l,m=(v,S,T)=>T<S?(S+T)/2:gt(v,S,T),f=n&&this.wideInline()&&u?this.union([n,u]):n,g=(v)=>{if(!n)return a.w<=v?a.x+a.w/2-v/2:m(a.x+a.w/2-v/2,l.x+l.w-v,l.x);return f&&l.w<=v?m(f.x+f.w/2-v/2,Math.max(a.x,l.x+l.w-v),Math.min(a.x+a.w-v,l.x)):m(f?f.x+f.w/2-v/2:a.x,a.x,a.x+a.w-v)};if(this.o.dialog&&d){let v=Math.min(1,Math.max(0.84,t.width/a.w)),S=Math.ceil(a.h*v);if(S>t.height+1){let T=t.width/v;return{x:g(T),y:a.y,w:T,h:S/v,scrollH:S}}}let b=d?Math.max(0.84,Math.min(t.width/p.w,Math.max(0.84,t.height/a.h),1.25)):0.84;if(d&&n&&(n.w+s*2>t.width/b||n.h+s*2>t.height/b))b=Math.max(0.84,Math.min(b,t.width/(n.w+s*2),t.height/(n.h+s*2)));let r=t.width/b,h=t.height/b;if(!d&&f&&(f.w+s*2>r||f.h+s*2>h))return this.fitAspect(ct(f,s));let w=d&&n&&n.h+s*2>h?n.y-s:f?f.y+f.h/2-h/2:a.y;return{x:d?g(r):m(f?f.x+f.w/2-r/2:a.x,a.x,a.x+a.w-r),y:m(w,a.y,a.y+a.h-h),w:r,h}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let o=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(o,1.25));let a=18/this.ty.name.size;if(o>=a)return this.center(n,Math.min(o,1.25));let i=Math.min(1,Math.max(a,t.width/n.w,t.height/n.h)),d=t.width/i,c=t.height/i;return{x:n.w>d?n.x:n.x-(d-n.w)/2,y:n.h>c?n.y:n.y-(c-n.h)/2,w:d,h:c}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:o,w:a,h:i}=t;if(a/i>s){let d=a/s;o-=(d-i)/2,i=d}else{let d=i*s;n-=(d-a)/2,a=d}return{x:n,y:o,w:a,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,o=t.w*n,a=t.h*n,i=this.inBox,d=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-d<a*0.75?d:gt(this.inAnchor.y-a*0.42,d,i.y+i.h*1.03-a),w:o,h:a}}freezeScroll(){if(!this.scrollY||!this.st.vb)return;let t=this.canvas.getBoundingClientRect(),e=this.svg.getBoundingClientRect().height||t.height,s=this.st.vb,n=this.canvas.scrollTop;this.setVB({x:s.x,y:s.y+n/e*s.h,w:s.w,h:t.height/e*s.h})}setVB(t){let e=t.scrollH||0;if(e){if(!this.scrollY)this.scrollY=!0,this.root.classList.add("scroll-y"),this.canvas.scrollTop=0;this.svg.style.height=`${e}px`}else if(this.scrollY)this.scrollY=!1,this.root.classList.remove("scroll-y"),this.svg.style.height="",this.canvas.scrollTop=0;if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let s=this.canvas.getBoundingClientRect().width;if(s)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/s)})`);let n=this.st.shape&&this.inBox?this.inBox:this.G.ext,o={fl:n.x<t.x-4,ft:n.y<t.y-4,fr:n.x+n.w>t.x+t.w+4,fb:n.y+n.h>t.y+t.h+4};for(let[a,i]of Object.entries(o))this.svg.style.setProperty(`--${a}`,i?a==="fl"||a==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(o).some(Boolean))}storyScroll(t){let e=this.st.story&&this.path(this.st.story);if(!e||!this.G||!this.blockEls)return 0;let s=this.o.home||this.B.start&&this.B.start.story;if(s&&this.st.story===s)return 0;let n=[...new Set(e.steps.flatMap((b)=>[b.from,b.to]))].filter((b)=>this.G.box[b]&&this.blockEls[b]);if(!n.length)return 0;let o=this.canvas.getBoundingClientRect();if(!o.height)return 0;let a=16,i=Math.max(0,this.canvas.scrollHeight-this.canvas.clientHeight),d=(b)=>{let r=this.blockEls[b].g.getBoundingClientRect();return r.height?[this.canvas.scrollTop+r.top-o.top,this.canvas.scrollTop+r.bottom-o.top]:null},c=n.reduce((b,r)=>this.G.box[r].y<this.G.box[b].y?r:b),u=d(c);if(!u)return 0;let l=u[1]+a<=o.height?0:gt(u[0]-a,0,i),p=this.path(s||t),m=p?new Set(p.steps.flatMap((b)=>[b.from,b.to])):null,f=m?[...new Set(e.steps.map((b)=>b.to))].filter((b)=>!m.has(b)&&this.G.box[b]&&this.blockEls[b]).map(d).filter(Boolean):[],g=f.length?Math.max(...f.map((b)=>b[1])):0;return g&&g+a>l+o.height&&(m.has(c)||g-u[0]+a*2<=o.height)?gt(g+a-o.height,0,i):l}animateTo(t,e,s,n){if(cancelAnimationFrame(this.anim),t.scrollH){this.setVB(t),this.canvas.scrollTop=s?this.storyScroll(n):0;return}if(this.scrollY)this.freezeScroll();if(this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let o={...this.st.vb},a=performance.now(),i=e||520,d=(u)=>u<0.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,c=(u)=>{let l=Math.min(1,(u-a)/i),p=d(l);if(this.setVB({x:o.x+(t.x-o.x)*p,y:o.y+(t.y-o.y)*p,w:o.w+(t.w-o.w)*p,h:o.h+(t.h-o.h)*p}),l<1)this.anim=requestAnimationFrame(c)};this.anim=requestAnimationFrame(c)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,d)=>{let c=this.canvas.getBoundingClientRect(),u=this.st.vb;return[u.x+(i-c.left)/c.width*u.w,u.y+(d-c.top)/c.height*u.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e),scrollTop:this.canvas.scrollTop}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let d=this.canvas.getBoundingClientRect(),c=s.vb.w/d.width;if(e.size===1){if(this.scrollY&&i.pointerType==="touch")return;let[u,l]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],p=i.clientX-u,m=i.clientY-l;if(Math.hypot(p,m)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)if(cancelAnimationFrame(this.anim),this.scrollY)this.canvas.scrollTop=s.scrollTop-m;else this.setVB({...s.vb,x:s.vb.x-p*c,y:s.vb.y-m*c})}else if(e.size===2&&s.pts.size===2){if(this.scrollY){this.freezeScroll(),s={vb:{...this.st.vb},pts:new Map(e),scrollTop:0};return}let[u,l]=[...e.values()],[p,m]=[...s.pts.values()],f=Math.hypot(p[0]-m[0],p[1]-m[1])/Math.max(Math.hypot(u[0]-l[0],u[1]-l[1]),1),g=(p[0]+m[0])/2,b=(p[1]+m[1])/2,r=s.vb.x+(g-d.left)*c,h=s.vb.y+(b-d.top)*c;this.dragMoved=!0,this.setVB({x:r-(r-s.vb.x)*f,y:h-(h-s.vb.y)*f,w:s.vb.w*f,h:s.vb.h*f})}});let o=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e),scrollTop:this.canvas.scrollTop}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;if(this.scrollY&&!i.ctrlKey&&!i.metaKey)return;if(i.preventDefault(),this.scrollY)this.freezeScroll();cancelAnimationFrame(this.anim);let d=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[c,u]=n(i.clientX,i.clientY),l=this.st.vb;this.setVB({x:c-(c-l.x)*d,y:u-(u-l.y)*d,w:l.w*d,h:l.h*d}),this.zoomed(c,u)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let a=(i)=>{if(this.scrollY)this.freezeScroll();let d=this.st.vb,c=d.x+d.w/2,u=d.y+d.h/2;this.animateTo({x:c-d.w*i/2,y:u-d.h*i/2,w:d.w*i,h:d.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let d=i.target.closest("button")&&i.target.closest("button").dataset.z;if(d==="open"){this.o.onOpen(this.view());return}if(d==="close"){this.o.onClose();return}if(!d||!this.st.vb)return;if(d==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else a(d==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([o,a])=>this.openable(o)&&t>=a.x&&t<=a.x+a.w&&e>=a.y&&e<=a.y+a.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(t){let e=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G){if(this.fitInline())this.sizeCanvas(He());this.animateTo(this.home())}if(e&&!t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus(!0);let o=!n&&t.block&&this.K[t.block]?t.block:null;if(o!==this.st.sel)this.st.sel=o,this.applyFocus(),this.renderReadout()}setStory(t,e){let s=this.st.story;if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape){if(this.fitInline())this.sizeCanvas(He());this.animateTo(this.home(),0,!e,s)}if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((o)=>({id:o.id,label:o.label,tone:this.pathTone(o),title:o.title})),n=(o,a)=>`<button type="button" class="smap-chip${o.tone?` ${o.tone}`:""}" data-s="${wt(o.id||"")}"${a==null?"":` aria-pressed="${a}"`}${o.title?` title="${wt(o.title)}"`:""}>${wt(o.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((o)=>n(o,String((o.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((o)=>n(o)).join("")}`,t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(o.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((o)=>o.addEventListener("click",()=>this.o.onOpen({story:o.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=wt(e?e.here():"Whole system"),o=s.map((a,i)=>`<button type="button" data-up="${i}">${wt(a)}</button>`);if(!this.st.shape)o.push(`<b>${n}</b>`);else{let a=wt(this.K[this.st.shape].name);if(o.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${a}</button>`:`<b>${a}</b>`),this.st.part)o.push(`<b>${wt(this.labelOf(this.st.part))}</b>`)}t.innerHTML=o.join(" › "),t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(a.dataset.up)e.up(Number(a.dataset.up));else if(a.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(u)=>`<ol>${u.map((l,p)=>`<li class="${l.risk?"risk":l.stop?"stop":""}"><span class="n">${p+1}</span>${wt(l.say)}${l.waitsFor?` (waits for step ${l.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let u=this.st.part?this.shapeOf(s):null,l=this.st.part?this.labelOf(s):this.K[s].name,p=this.st.part?u?u.role:"":this.K[s].role,m=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${wt(l)}</b>${p?` · ${wt(p)}`:""}${m?`. ${wt(m)}`:""}`;let f=this.o.nav&&this.o.nav.deeper(s);if(f)n+=` <button type="button" class="smap-deeper" data-down="${wt(s)}">${wt(f)} ›</button>`}else if(t)n=`<b>${wt(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((l)=>l.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let o=this.B.spine.steps,a=!s&&t?t.id:null,i=(u)=>u.label&&u.title&&u.label!==u.title?`${u.label}: ${u.title}`:u.title||u.label,d=this.B.paths.filter((u)=>u.steps.length&&u.id!==a).map((u)=>`<div class="smap-storyline" data-story="${wt(u.id)}">${u.tone?`<span class="smap-story-dot ${wt(u.tone)}"></span>`:""}<b>${wt(i(u))}</b> ${e(u.steps)}</div>`).join("");this.readout.innerHTML=`${n}${o.length?`<div class="smap-pathline"><b>${wt(this.B.spine.title)}</b> ${e(o)}</div>`:""}${d}`;let c=this.readout.querySelector(".smap-deeper");if(c)c.addEventListener("click",()=>this.o.nav.down(c.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await le(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,o=t?".inside-art":".overview",a=(b)=>[...e.querySelectorAll(b.split(",").map((r)=>`${o} ${r.trim()}`).join(", "))],i=(b,r)=>{let h=b.getBoundingClientRect();return{x:h.x+r,y:h.y+r,w:h.width-2*r,h:h.height-2*r}},d=(b,r)=>b.w>0&&b.h>0&&r.w>0&&r.h>0&&b.x<r.x+r.w&&r.x<b.x+b.w&&b.y<r.y+r.h&&r.y<b.y+b.h,c=(b)=>Number(b.getAttribute("font-size"))*b.getScreenCTM().a,u=(b)=>Math.min(99,...a(b).filter((r)=>r.textContent.trim()).map(c)),l=t?[...a(".part > rect.paper, .part > rect.paper2").map((b)=>[`part "${this.labelOf(b.parentNode.dataset.part)}"`,i(b,1)]),...a(".ghostcard > rect.paper, .sibcard > rect.paper").map((b)=>[b.parentNode.getAttribute("aria-label"),i(b,1)]),...a(".in-title text, .in-tag").map((b)=>["the title",i(b,1)])]:[...a(".block").map((b)=>{let r=b.querySelector("rect.hit").getBoundingClientRect(),h=12*n;return[`block "${this.nameOf(b.dataset.block)}"`,{x:r.x+h,y:r.y+h,w:r.width-2*h,h:r.height-2*h}]}),...a(".thesis text, .lanes text").map((b)=>[`the title "${b.textContent.slice(0,24)}"`,i(b,1)])];for(let b of a(".bd, .bub"))l.push([b.classList.contains("bd")?"a badge":"a question badge",i(b,1)]);let p=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",m=[];for(let b of a(".note"))m.push({el:b,r:i(b,4),say:b.textContent.slice(0,32)});for(let b of a(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!b.textContent.trim())continue;m.push({el:b.closest(p.split(",").map((r)=>`${o} ${r.trim()}`).join(", ")),r:i(b,1),say:b.textContent.slice(0,32)})}let f=[];m.forEach((b,r)=>{for(let[h,w]of l)if(d(b.r,w))f.push(`label "${b.say}" overlaps ${h}`);for(let h=r+1;h<m.length;h++)if(m[h].el!==b.el&&d(b.r,m[h].r))f.push(`labels "${b.say}" and "${m[h].say}" overlap`)});let g=t?{note:u(".note text"),part:u(".part > text"),edge:u(".elab text:not(.t-paper)")}:{note:u(".note text"),step:u(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:u(".block > text")};return{clash:[...new Set(f)],font:g,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((f,g)=>[f,g])),n=(f)=>{for(let g=f;g&&g!==t;g=g.parentNode){let b=getComputedStyle(g);if(b.display==="none"||b.visibility==="hidden"||Number(b.opacity)<0.35)return!1}return!0},o=(f)=>{if(!f.startsWith("rgb"))return 0;let g=f.slice(f.indexOf("(")+1,f.indexOf(")")).split(",").map(Number);return g.length===4?g[3]:1},a=(f)=>{let g=f.getBoundingClientRect();return{x:g.x,y:g.y,w:g.width,h:g.height}},i=(f,g)=>Math.max(0,Math.min(f.x+f.w,g.x+g.w)-Math.max(f.x,g.x))*Math.max(0,Math.min(f.y+f.h,g.y+g.h)-Math.max(f.y,g.y)),d=a(t),c=(f)=>f.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||f.parentNode,u=e.filter((f)=>f.tagName==="text"&&f.textContent.trim()&&n(f)).map((f)=>({t:f,r:a(f),i:s.get(f),u:c(f)})).filter((f)=>f.r.w>1&&i(f.r,d)>0),l=e.filter((f)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(f.tagName)&&n(f)).map((f)=>{let g=getComputedStyle(f);return{e:f,r:a(f),i:s.get(f),fill:g.fill!=="none"&&!g.fill.startsWith("url(")&&o(g.fill)*Number(g.fillOpacity)>=0.6,stroke:g.stroke!=="none"&&o(g.stroke)*Number(g.strokeOpacity)>=0.3&&parseFloat(g.strokeWidth)>0.4}}).filter((f)=>f.fill||f.stroke),p=[];for(let f of u)for(let g of l){if(g.i<=f.i||f.u.contains(g.e))continue;let b=i(f.r,g.r);if(!b)continue;let r=f.t.textContent.slice(0,32);if(g.fill){if(b>6&&b/(f.r.w*f.r.h)>0.04)p.push(`a shape is drawn over "${r}"`);continue}let h=g.e.getScreenCTM().inverse(),w=0;for(let v=f.r.y+2;v<f.r.y+f.r.h-1;v+=2.5)for(let S=f.r.x+1;S<f.r.x+f.r.w-1;S+=2.5)if(g.e.isPointInStroke(new DOMPoint(S,v).matrixTransform(h)))w++;if(w>=3)p.push(`a line is drawn through "${r}"`)}let m=[...t.querySelectorAll(".note")].filter(n).map((f)=>[f.textContent.slice(0,32),a(f)]);for(let f of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(f)||getComputedStyle(f).fill!=="none")continue;let g=f.getTotalLength(),b=f.getScreenCTM();for(let[r,h]of m){let w=0;for(let v=0;v<=g;v+=4){let S=f.getPointAtLength(v).matrixTransform(b);if(S.x>h.x+2&&S.x<h.x+h.w-2&&S.y>h.y+2&&S.y<h.y+h.h-2)w++}if(w>=3)p.push(`an arrow runs under the sticky note "${r}"`)}}return[...new Set(p)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==$n(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),o=n.getTotalLength(),a=[];for(let i=0;i<=o;i+=3)a.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:a}}),e=[];return t.forEach((s,n)=>{for(let o of t.slice(n+1))if(s.pts.filter((i)=>o.pts.some((d)=>Math.hypot(i.x-d.x,i.y-d.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,o.n)} and ${Math.max(s.n,o.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(o)=>o.getClientRects().length&&!o.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((o)=>o.textContent.trim()&&t(o)).map((o)=>[o,ct(this.boxOf(o),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((o)=>[o,ct(this.boxOf(o.querySelector("rect.hit")),-10)]),n=[];for(let o of this.svg.querySelectorAll(".overview .lead")){if(!t(o))continue;let a=o.parentNode,i=o.querySelector("path"),d=i.getTotalLength(),c=[];for(let p=0;p<=d;p+=2)c.push(i.getPointAtLength(p));let u=a.textContent.trim().slice(0,32),l=(p)=>c.filter((m)=>m.x>p.x&&m.x<p.x+p.w&&m.y>p.y&&m.y<p.y+p.h).length>=2;for(let[p,m]of s)if(l(m))n.push(`the leader to "${u}" runs through block "${this.nameOf(p.dataset.block)}"`);for(let[p,m]of e)if(!a.contains(p)&&!p.closest(".block")&&l(m))n.push(`the leader to "${u}" runs through "${p.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(a)=>a.left<t.left-2||a.right>t.right+2||!e&&(a.top<t.top-2||a.bottom>t.bottom+2);for(let a of this.svg.querySelectorAll(".overview .block"))if(n(a.getBoundingClientRect()))s.push(`block "${this.nameOf(a.dataset.block)}" is off screen when the map opens`);for(let a of this.svg.querySelectorAll(".overview > g > .frame"))if(n(a.getBoundingClientRect()))s.push(`group "${this.F[a.dataset.frame].label}" is off screen when the map opens`);let o=this.svg.querySelector(".overview .thesis");if(o&&n(o.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,d)=>s.push({view:t,rule:i,text:d}),o=!!this.st.shape,a=this.clashes(o);for(let i of a.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,d=o?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[c,u]of Object.entries(d))if(a.font[c]<u)n("font",`${c} text renders at ${a.font[c].toFixed(1)} px, want at least ${u}`)}if(o)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!o)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,o,a)=>{o(),await le(2),e.push(...this.check(`${t}${n}`,a))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((o)=>o.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await le(2),e}destroy(){this.gone=!0,De.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function ps(t,e,s){if(Tn(t),s.font!==!1&&s.skin!=="clean")Cn();let n=null,o=null,a=null,i=null,d=null,c=[],u,l=new Promise((h)=>{u=h}),p=(h)=>{if(s.onState)s.onState(h)},m=()=>{if(a&&a.open)a.close()},f=async(h)=>{if(!a)a=document.createElement("dialog"),a.className="smap-dialog",a.addEventListener("cancel",(v)=>{if(v.preventDefault(),!o.escape())m()}),t.append(a);if(a.setAttribute("aria-label",i.thesis),!a.open)a.showModal();if(!o)o=new Ne(a,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:h,home:s.state&&s.state.story,onState:(v)=>{if(n)if(n.mode)n.want=v;else n.show(v);p(v)},onOpen:()=>{},onClose:m});else o.canvas.scrollTop=0,o.refresh(),o.show(h);let w=()=>{if(o.scrollY&&!o.st.shape)o.canvas.scrollTop=o.storyScroll()};return w(),await o.ready,w(),o},g=(h,w)=>{let v=JSON.stringify(h);if(v===d){if(w)r.show(w);return}if(d=v,c=Ie(h,{derived:s.derived}),c.length){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();n=null,o=null,a=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${c.length===1?"a problem":`${c.length} problems`} to fix</b><ul>${c.map((S)=>`<li>${wt(S)}</li>`).join("")}</ul></div></div>`,u();return}if(i=An(h),!n)t.replaceChildren(),n=new Ne(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:p,onOpen:(S)=>{f(S)},onClose:m}),n.ready.then(u);else n.setModel(i,w);if(o)o.setModel(i,w)},r={get problems(){return c},ready:l,update:g,show(h){if(a&&a.open)o.show(h);if(n)n.show(h)},async reset(){if(m(),n)await n.reset()},audit:async(h={})=>{if(await l,c.length)return c.map((S)=>({view:"home",rule:"valid",text:S}));let w=n;w.root.classList.add("still"),await le(2);let v=w.check("home",{home:!0,fit:!0});if(h.all){if(!w.o.compact)v.push(...await w.walk(""));else{let S=await f({});S.root.classList.add("still"),await S.reset(),v.push(...S.check("dialog home",{home:!0,fit:S.st.layout==="tall"}),...await S.walk("dialog ")),S.root.classList.remove("still"),m()}if(await w.reset(),be=!0,w.refresh(),await le(2),w.o.compact)v.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else v.push(...w.check("print",{}));be=!1,w.refresh(),await le(2)}return w.root.classList.remove("still"),v},destroy(){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=r,g(e),r}var us=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),fs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),ms=new Set(["memory","disk","bucket","keys","pages"]),gs=new Set(["sync","async","copy","control"]),zn=new Set(["live","planned","retired"]),jn=new Set(["zone","machine","process"]),Ce=new Set(["store","log"]),Hn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var Ut=(t)=>t.nodes||[];function _e(t){let e={},s={},n={},o=(i,d,c)=>{for(let u of i)e[u.id]=u,s[u.id]=d,n[u.id]=c,o(Ut(u),u.id,c+1)};return o(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let d=[];for(let c=i;c!=null;c=s[c])d.unshift(c);return d}}}function Wn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let l of["name","title"])if(typeof t[l]!=="string"||!t[l].trim())e.push(`"${l}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(l,p)=>{if(typeof l!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(l))e.push(`${p}: id "${l}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[l])e.push(`id "${l}" is used by a ${s[l]} and a ${p}; ids are unique across the doc`);else s[l]=p};for(let l of t.groups||[])n(l.id,"group");let o=(l)=>{for(let p of l){n(p.id,"node");let m=`node "${p.id}"`;if(!p.name)e.push(`${m}: "name" is required`);if(!p.role)e.push(`${m}: "role" is required`);if(!us.has(p.kind))e.push(`${m}: "kind" is "${p.kind}", not one of ${[...us].join(", ")}`);if(p.shape!=null&&!fs.has(p.shape))e.push(`${m}: "shape" is "${p.shape}", not one of ${[...fs].join(", ")}`);if(p.status!=null&&!zn.has(p.status))e.push(`${m}: "status" is "${p.status}", not live, planned or retired`);if(Ce.has(p.kind)&&!ms.has(p.medium))e.push(`${m}: a ${p.kind} node needs "medium", one of ${[...ms].join(", ")}`);if(!Ce.has(p.kind)){for(let f of["medium","tag","holds"])if(p[f]!=null)e.push(`${m}: only store and log nodes take "${f}"`)}if(p.shape==="store"&&!Ce.has(p.kind))e.push(`${m}: the store shape belongs to store and log nodes`);o(Ut(p))}};o(t.nodes);for(let l of t.stories||[])n(l.id,"story");let{node:a}=_e(t),i=Object.fromEntries((t.groups||[]).map((l)=>[l.id,l]));for(let l of t.groups||[]){if(!jn.has(l.kind||"zone"))e.push(`group "${l.id}": "kind" is "${l.kind}", not zone, machine or process`);if((l.kind||"zone")==="process"&&(!i[l.in]||i[l.in].kind!=="machine"))e.push(`group "${l.id}": a process group needs "in" naming a machine group`);if((l.kind||"zone")!=="process"&&l.in!=null)e.push(`group "${l.id}": only a process group takes "in"`)}for(let l of Object.values(a))if(l.group!=null&&!i[l.group])e.push(`node "${l.id}": "group" names "${l.group}", which is not a group`);let d=(l,p)=>{if(!a[p])e.push(`${l} names "${p}", which is not a node`)};(t.edges||[]).forEach((l,p)=>{if(d(`edge ${p+1} "from"`,l.from),d(`edge ${p+1} "to"`,l.to),l.from===l.to)e.push(`edge ${p+1} joins "${l.from}" to itself`);if(l.kind!=null&&!gs.has(l.kind))e.push(`edge ${p+1}: "kind" is "${l.kind}", not one of ${[...gs].join(", ")}`)});let c=(l,p)=>p.forEach((m,f)=>{if(d(`${l} step ${f+1} "from"`,m.from),d(`${l} step ${f+1} "to"`,m.to),!m.say)e.push(`${l} step ${f+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');c("path",t.path.steps||[]),(t.path.steps||[]).forEach((l,p)=>{if(l.waitsFor!=null&&!(Number.isInteger(l.waitsFor)&&l.waitsFor>=1&&l.waitsFor<=p))e.push(`path step ${p+1}: "waitsFor" is ${l.waitsFor}, which is not an earlier step`)})}let u=new Set;for(let l of t.stories||[]){if(!l.label)e.push(`story "${l.id}": "label" is required`);else if(u.has(l.label))e.push(`story label "${l.label}" is used twice`);if(u.add(l.label),l.tone!=null&&!["ok","fail","pending"].includes(l.tone))e.push(`story "${l.id}": "tone" is "${l.tone}", not ok, fail or pending`);c(`story "${l.id}"`,l.steps||[]),(l.steps||[]).forEach((p,m)=>{if(p.mark!=null&&!["risk","stop"].includes(p.mark))e.push(`story "${l.id}" step ${m+1}: "mark" is "${p.mark}", not risk or stop`);if(p.waitsFor!=null)e.push(`story "${l.id}" step ${m+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((l,p)=>{if(l.on==null===(l.edge==null))e.push(`note ${p+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(l.on!=null)d(`note ${p+1} "on"`,l.on);if(l.edge!=null&&!(t.edges||[]).some((m)=>m.from===l.edge.from&&m.to===l.edge.to||m.from===l.edge.to&&m.to===l.edge.from))e.push(`note ${p+1}: no edge joins "${l.edge.from}" and "${l.edge.to}"`)}),t.start&&t.start.node!=null)d('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((l)=>l.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Ge(t,e){let s=_e(t),n=e==null?t.nodes:Ut(s.node[e]),o=e==null?[]:s.chain(e),a={},i={};for(let x of n){a[x.id]=x.id,i[x.id]=x.id;for(let k of Ut(x))a[k.id]=k.id,i[k.id]=x.id}let d={},c=(x)=>{if(Object.hasOwn(a,x))return[a[x],!1];let k=s.chain(x);if(o.every((R,O)=>k[O]===R))return[k.length>o.length+1?a[k[o.length+1]]:null,!1];let M=0;while(M<k.length&&k[M]===o[M])M+=1;return[M===k.length?null:k[M],!0]},u=(x,k)=>{let[M,R]=c(x),[O,P]=c(k);if(M==null||O==null||R&&P)return null;for(let[H,N]of[[M,R],[O,P]])if(N)d[H]=!0,i[H]=H;if(i[M]===i[O]&&M===i[M]!==(O===i[O]))M=M===i[M]?O:M,O=M;return[M,O]},l=[],p=new Set;for(let x of t.edges||[]){let k=u(x.from,x.to);if(!k||k[0]===k[1])continue;let M=x.kind||"sync",R=`${k[0]}|${k[1]}|${M}`;if(p.has(R))continue;p.add(R),l.push({from:k[0],to:k[1],...x.label?{label:x.label}:{},style:M})}let m=(x,k)=>{let M=[],R=[],O=null;return x.forEach((P)=>{let H=u(P.from,P.to);if(!H){O=null,R.push(null);return}let N=i[H[0]]===i[H[1]]?i[H[0]]:null;if(N&&O&&O.box===N){O.n+=1,Object.assign(O.step,{from:N,to:N,say:`${O.say} (and ${O.n-1} more)`}),R.push(M.length);return}let Y={from:H[0],to:H[1],say:P.say,...k(P)};M.push(Y),R.push(M.length),O=N?{box:N,step:Y,say:P.say,n:1}:null}),{out:M,at:R}},f=t.path&&m(t.path.steps||[],()=>({}));if(f)f.out.forEach((x,k)=>{let M=t.path.steps.find((O,P)=>f.at[P]===k+1&&O.waitsFor!=null),R=M&&f.at[M.waitsFor-1];if(R&&R<=k&&i[x.from]!==i[x.to])x.waitsFor=R});let g=(t.stories||[]).map((x)=>({st:x,w:m(x.steps||[],(k)=>k.mark?{mark:k.mark}:{})})).filter((x)=>x.w.out.length),b=(x)=>{let k=Ut(x),M={id:x.id,kind:x.kind,name:x.name,role:x.role};if(x.group&&!d[x.id])M.group=x.group;if(Ce.has(x.kind)){if(M.medium=x.medium,x.tag)M.tag=x.tag;if(x.holds)M.contents=x.holds}for(let R of["about","critical","status","badges","lane"])if(x[R]!=null)M[R]=x[R];if(k.length)M.parts=k.map(r);return M},r=(x)=>{let k=x.shape||Hn[x.kind],M={id:x.id,shape:k,name:x.name,role:x.role};if(k==="store"){if(M.medium=x.medium,x.tag)M.tag=x.tag}for(let R of["about","status","badges"])if(x[R]!=null)M[R]=x[R];return M},h=(x)=>{let k=s.node[x];return{id:x,kind:"external",name:k.name,role:k.role,...k.about?{about:k.about}:{},...k.status?{status:k.status}:{}}},w=[...n.map(b),...Object.keys(d).map(h)],v=new Set(w.map((x)=>x.group).filter(Boolean));for(let x of t.groups||[])if(v.has(x.id)&&x.kind==="process")v.add(x.in);let S=(t.groups||[]).filter((x)=>v.has(x.id)).map((x)=>({id:x.id,label:x.label,kind:x.kind||"zone",...x.in?{in:x.in}:{}})),T=[];for(let x of t.notes||[]){if(x.on!=null){if(a[x.on]===x.on)T.push({on:x.on,text:x.text});continue}let k=u(x.edge.from,x.edge.to);if(k&&k[0]!==k[1]&&l.some((M)=>M.from===k[0]&&M.to===k[1]||M.from===k[1]&&M.to===k[0]))T.push({link:{from:k[0],to:k[1]},text:x.text})}let C=e==null?null:s.node[e],j={title:C?C.claim||`${C.name}: ${C.role}`:t.title,blocks:w};if(S.length)j.groups=S;if(l.length)j.links=l;if(f&&f.out.length)j.path={title:t.path.title,steps:f.out};if(g.length)j.stories=g.map(({st:x,w:k})=>({id:x.id,label:x.label,...x.title?{title:x.title}:{},...x.tone?{tone:x.tone}:{},steps:k.out}));if(T.length)j.notes=T;if(t.lanes)j.lanes=t.lanes;return j}var Pn=String.raw`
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
`,Fn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Dn=()=>`<div class="arch-key" aria-label="Key">${Fn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Nn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),In=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Pn,(s?e:document.head).append(n)};function bs(t,e,s={}){In(t);let n=e,o=null,a=[],i=null,d=s.state||{},c=d.focus??null,u=document.createElement("div");u.className="arch",t.replaceChildren(u);let l=(g)=>{if(s.onState)s.onState({...c!=null?{focus:c}:{},...g})},p=(g,b)=>{c=g,i.update(Ge(n,c),b||{}),l(b||{})},m={trail:()=>c==null?[]:[n.name,...o.chain(c).slice(0,-1).map((g)=>o.node[g].name)],here:()=>c==null?n.name:o.node[c].name,up:(g)=>{let b=o.chain(c),r=g===0?null:b[g-1];p(r,{block:b[g]})},deeper:(g)=>{let b=o.node[g];if(!b)return null;let r=c==null?o.depth[g]===1:o.parent[g]===c,h=c==null?o.depth[g]===2:o.parent[o.parent[g]]===c;if(r&&Ut(b).some((w)=>Ut(w).length))return`Zoom into ${b.name}`;if(h&&Ut(b).length)return`Zoom into ${b.name}`;if(!r&&!h)return`Go to ${b.name}`;return null},down:(g)=>{let b=c==null?o.depth[g]===1:o.parent[g]===c,r=c==null?o.depth[g]===2:o.parent[o.parent[g]]===c;if(b)p(g,{});else if(r)p(o.parent[g],{block:g});else p(o.parent[g],{block:g})}},f=()=>{if(a=Wn(n),a.length){if(i)i.destroy(),i=null;u.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${a.length===1?"a problem":`${a.length} problems`} to fix</b><ul>${a.map((h)=>`<li>${Nn(h)}</li>`).join("")}</ul></div>`;return}if(o=_e(n),c!=null&&!o.node[c])c=null;let g=Ge(n,c),b=Ie(g,{derived:!0});if(b.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${b.join("; ")}`);if(i){i.update(g);return}u.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Dn()}`;let r={story:d.story,block:d.block,part:d.part};if(!s.state&&n.start){if(n.start.story)r.story=n.start.story;if(n.start.node){let h=o.parent[n.start.node];if(c=h==null?null:o.parent[h],r.block=h==null?n.start.node:h,h!=null)r.part=n.start.node}}i=ps(u.querySelector(".arch-map"),Ge(n,c),{skin:"clean",nav:m,derived:!0,fill:s.fill,compact:s.compact,state:r,onState:l})};return f(),{get problems(){return a},get ready(){return i?i.ready:Promise.resolve()},update(g){n=g,f()},show(g){if(!i)return;let b=g.focus??null;if(b!==c)p(b,g);else i.show(g)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var Gn={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},_n=/(^|\.)slack\.com$/i,qn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,ws=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function y(t){return String(t??"").replace(/[&<>"']/g,(e)=>Gn[e])}function Ht(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function we(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function Et(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function Wt(t){let e=Et(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Yt(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let o=Math.floor(s/60),a=s%60;return a?`${o}h ${a}m`:`${o}h`}function At(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!_n.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function de(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(qn.test(e))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function xs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60,a=String(o).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${a}`;return`${n}:${a}`}function se(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function ot(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function qe(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ks(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let d=qe(i);if(d)n.set(d,i)}let o=new Set,a=t.firstChild;for(let i of Array.from(e.childNodes)){let d=qe(i),c=d?n.get(d)??null:a,l=c!==null&&!o.has(c)&&c.nodeType===i.nodeType&&c.nodeName===i.nodeName&&(Boolean(d)||!qe(c))?c:i.cloneNode(!0);if(l!==a)t.insertBefore(l,a);if(o.add(l),l.nodeType===3){if(l.textContent!==i.textContent)l.textContent=i.textContent}else if(l.nodeType===1){let p=l,m=i,f=p.tagName==="DETAILS",g=p.tagName==="INPUT"||p.tagName==="TEXTAREA";for(let b of Array.from(p.attributes)){if(f&&b.name==="open")continue;if(g&&(b.name==="value"||b.name==="checked"))continue;if(!m.hasAttribute(b.name))p.removeAttribute(b.name)}for(let b of Array.from(m.attributes)){if(f&&b.name==="open")continue;if(g&&(b.name==="value"||b.name==="checked"))continue;if(p.getAttribute(b.name)!==b.value)p.setAttribute(b.name,b.value)}if(!p.hasAttribute("data-preserve")&&!g)ks(p,m)}a=l.nextSibling}for(let i of s)if(!o.has(i))i.remove()}function ys(t,e){let s=document.createElement("template");s.innerHTML=e,ks(t,s.content)}var Kn=`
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
${e.css??""}`,n=e.html??'<div id="app" data-kit-component="custom"></div>',o=e.code?`<script>${vs(e.code)}</script>`:"";return`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${Un}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${s}</style></head><body>${n}<script>${vs(Vn(t))}</script>${o}</body></html>`}var Ms=`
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
`.trim();var Yn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Be(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function vt(t,e,s=""){let n=At(t);if(!n)return`<span${s?` class="${y(s)}"`:""}>${y(e)}</span>`;return`<button type="button" class="cc-link${s?` ${y(s)}`:""}" data-cc-open="${y(n)}">${y(e)}</button>`}function tt(t){let e=[],s=(o)=>{return e.push(o),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(o,a)=>s(`<code>${y(a)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(o,a,i)=>{let d=a.startsWith("https://")||a.startsWith("#/")?a:`#/item/${encodeURIComponent(a)}`;return s(vt(d,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(o,a,i)=>s(vt(a,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(o,a)=>s(vt(a,Be(a)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(o,a,i)=>s(vt(i,a))).replace(Yn,(o)=>s(vt(o,Be(o))));return n=y(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(o,a)=>e[Number(a)]??"")}function Ss(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function Ke(t,e){let s=t.map((o)=>`<th scope="col">${tt(o)}</th>`).join(""),n=e.map((o)=>{let a=Array.isArray(o)?o:o.cells,i=!Array.isArray(o)&&o.tone?` class="cc-row-tone tone-${y(o.tone)}"`:"",d=a.map((c)=>{if(typeof c==="string")return`<td>${tt(c)}</td>`;return`<td${c.tone?` class="cc-cell-tone tone-${y(c.tone)}"`:""}>${tt(c.text)}</td>`}).join("");return`<tr${i}>${d}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function xt(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let o=e[n];if(!o.trim()){n++;continue}if(o.match(/^\s*```([^\s]*)/)){let c=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))c.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${y(c.join(`
`))}</code></pre>`);continue}let i=o.match(/^(#{1,4})\s+(.+)/);if(i){let c=Math.min(6,i[1].length+2);s.push(`<h${c} class="cc-md-h">${tt(i[2])}</h${c}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(o)){s.push("<hr>"),n++;continue}if(o.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let c=Ss(o),u=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())u.push(Ss(e[n])),n++;s.push(Ke(c,u));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(o)){let c=/^\s*\d+\./.test(o),u=[];while(n<e.length&&(c?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let l=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(p,m)=>m.toLowerCase()==="x"?"✓ ":"○ ");u.push(`<li>${tt(l)}</li>`),n++}s.push(`<${c?"ol":"ul"} class="cc-list">${u.join("")}</${c?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(o)){let c=[];while(n<e.length&&/^\s*>/.test(e[n]))c.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${tt(c.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let d=[o];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))d.push(e[n]),n++;s.push(`<p>${tt(d.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var he=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Ls=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Qn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function ne(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),o=n==="json"||n==="jsonc",a="",i=0;for(let c of s.matchAll(Qn)){let u=c.index??0;if(u>i)a+=y(s.slice(i,u));let l=c[0];if(l.startsWith("//")||l.startsWith("#")||l.startsWith("--"))a+=`<span class="tok-com">${y(l)}</span>`;else if(l[0]==='"'||l[0]==="'"||l[0]==="`")a+=`<span class="tok-str">${y(l)}</span>`;else if(/^\d/.test(l))a+=`<span class="tok-num">${y(l)}</span>`;else if(!o&&(Ls.has(l)||Ls.has(l.toUpperCase())&&n==="sql"))a+=`<span class="tok-kw">${y(l)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(l)&&!o)a+=`<span class="tok-type">${y(l)}</span>`;else a+=y(l);i=u+l.length}if(i<s.length)a+=y(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${y(e)}</span></div>`:""}<pre class="cc-code"><code>${a}</code></pre></div>`}function Zn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((p)=>({x:p.x,y:Number(p.y)||0,series:p.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",o=n==="area"?"area":n==="line"?"line":"bar",a=e.encoding??{},i=String(a.x?.field??"x"),d=String(a.y?.field??"y"),c=a.color?.field?String(a.color.field):void 0,l=(e.data?.values??[]).map((p)=>({x:typeof p[i]==="number"?p[i]:String(p[i]??""),y:Number(p[d])||0,series:c?String(p[c]??""):void 0}));return{chartType:o,data:l,xLabel:typeof a.x?.title==="string"?a.x.title:void 0,yLabel:typeof a.y?.title==="string"?a.y.title:void 0}}function Es(t){let{chartType:e,data:s,xLabel:n,yLabel:o}=Zn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let a=Array.from(new Set(s.map((x)=>x.series??"value"))),i=Array.from(new Set(s.map((x)=>String(x.x)))),d=Math.max(1,...s.map((x)=>x.y)),c=Math.pow(10,Math.floor(Math.log10(d)))/2,u=Math.ceil(d/c)*c,l=560,p=240,m=48,f=18,g=a.length>1?30:16,b=n?44:30,r=l-m-f,h=p-g-b,w=[];for(let x=0;x<=4;x++){let k=u*x/4,M=g+h-k/u*h;w.push(`<line x1="${m}" y1="${M}" x2="${l-f}" y2="${M}" stroke="#ecefe9"/><text x="${m-8}" y="${M+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(k)?k:k.toFixed(1)}</text>`)}let v=[],S=[],T=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let x=r/i.length,k=Math.min(x*0.72,64*a.length),M=Math.max(6,k/a.length-2);i.forEach((R,O)=>{let P=m+O*x+x/2;if(O%T===0){let H=R.length>12?`${R.slice(0,11)}…`:R;S.push(`<text x="${P}" y="${p-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(H)}</text>`)}a.forEach((H,N)=>{let Y=s.find((kt)=>String(kt.x)===R&&(kt.series??"value")===H);if(!Y)return;let D=Math.max(0,Y.y)/u*h,z=P-k/2+N*(M+2),Q=g+h-D,mt=he[N%he.length];v.push(`<rect x="${z}" y="${Q}" width="${M}" height="${D}" rx="3" fill="${mt}"><title>${y(`${R}: ${Y.y}`)}</title></rect>`)})})}else{let x=(k)=>i.length===1?m+r/2:m+k/(i.length-1)*r;i.forEach((k,M)=>{if(M%T===0||M===i.length-1){let R=k.length>12?`${k.slice(0,11)}…`:k;S.push(`<text x="${x(M)}" y="${p-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(R)}</text>`)}}),a.forEach((k,M)=>{let R=he[M%he.length],O=i.map((H,N)=>{let Y=s.find((D)=>String(D.x)===H&&(D.series??"value")===k);return Y?{x:x(N),y:g+h-Math.max(0,Y.y)/u*h,cat:H,val:Y.y}:null}).filter((H)=>H!==null);if(!O.length)return;let P=O.map((H,N)=>`${N===0?"M":"L"}${H.x},${H.y}`).join(" ");if(e==="area"){let H=g+h,N=`${P} L${O[O.length-1].x},${H} L${O[0].x},${H} Z`;v.push(`<path d="${N}" fill="${R}" fill-opacity="0.14"/>`)}v.push(`<path d="${P}" fill="none" stroke="${R}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let H of O)v.push(`<circle cx="${H.x}" cy="${H.y}" r="3.2" fill="${R}"><title>${y(`${H.cat}: ${H.val}`)}</title></circle>`)})}let C=a.length>1?a.map((x,k)=>`<rect x="${m+k*110}" y="8" width="10" height="10" rx="2" fill="${he[k%he.length]}"/><text x="${m+k*110+14}" y="17" font-size="10.5" fill="#424e46">${y(x)}</text>`).join(""):"",j=(n?`<text x="${m+r/2}" y="${p-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${y(n)}</text>`:"")+(o?`<text x="12" y="${g+h/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${g+h/2})">${y(o)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${l} ${p}" role="img" aria-label="Chart">${C}${w.join("")}<line x1="${m}" y1="${g+h}" x2="${l-f}" y2="${g+h}" stroke="#cfd8d1"/>${v.join("")}${S.join("")}${j}</svg>`}function Ve(t,e){let s=de(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?de(t.poster):null,o=n?"metadata":"auto",a=t.chapters?.length?[...t.chapters].sort((c,u)=>c.at-u.at):[],i=a.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${y(e)}">${a.map((c,u)=>`<button type="button" class="cc-chapter${u===0?" on":""}" data-cc-seek="${y(e)}" data-cc-at="${y(c.at)}" aria-pressed="${u===0?"true":"false"}"><time>${y(xs(c.at))}</time><span>${y(c.label)}</span></button>`).join("")}</nav>`:"",d=t.caption?`<figcaption>${tt(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${y(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${o}" src="${y(s)}"${n?` poster="${y(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${y(t.alt)}"`:""} data-key="vid-${y(e)}" data-cc-video="${y(e)}" data-preserve></video></div>${i}${d}</figure>`}function pe(t,e){let s=de(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${tt(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${y(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${y(s)}" data-cc-zoom-alt="${y(t.alt)}"${t.caption?` data-cc-zoom-caption="${y(t.caption)}"`:""} aria-label="Inspect image: ${y(t.alt)}"><img class="cc-image" src="${y(s)}" alt="${y(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function Rs(t,e){return Ve(t,e)}function Ts(t,e){return pe(t,e)}function Bs(t){return`<div class="cc-prose">${xt(t.text)}</div>`}function As(t,e,s){if("beats"in t){if(!t.beats.length)return"";let o=Math.min(Math.max(0,s),t.beats.length-1),a=t.beats[o],i=t.beats.map((u,l)=>`<button type="button" class="cc-step-btn${l===o?" on":l<o?" seen":""}" data-cc-step="${y(e)}" data-index="${l}" aria-current="${l===o?"step":"false"}"><span class="cc-step-n">${l+1}</span><span>${y(u.label)}</span></button>`).join(""),d=o>0?`<button type="button" class="cc-btn ghost" data-cc-step="${y(e)}" data-index="${o-1}">‹ Back</button>`:"<span></span>",c=o<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${y(e)}" data-index="${o+1}">Next: ${y(t.beats[o+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${y(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${xt(a.text)}</div></div><div class="cc-step-foot">${d}${c}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${y(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((o)=>`<blockquote class="cc-quote">${tt(o)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${tt(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${tt(t.matters)}</p></div>${n}</div>`}function Os(t){let e=y(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${y(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${xt(t.text)}</div></div>`}function zs(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${y(t.title||"Risk to weigh")}</strong><div class="cc-prose">${xt(t.text)}</div></div></div>`}function js(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?ne(s.code,s.language??""):"",o=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let d=i.match(/^([+-])\s+/);return`<li class="${d?d[1]==="+"?"plus":"minus":""}">${tt(d?i.slice(d[0].length):i)}</li>`}).join("")}</ul>`:"",a=s.consequence?`<p class="cc-compare-text">${tt(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${y(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${a}${n}${o}</article>`}).join("")}</div>`}function Cs(t,e,s,n){let o=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${o}"><span class="cc-eyebrow">${y(e)}</span><div class="cc-prose">${xt(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${o}"><span class="cc-eyebrow">${y(t.label??e)}</span>${pe(t,s)}</div>`}function Hs(t,e="ba"){let s=`<div class="cc-ba">${Cs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${Cs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${tt(t.caption)}</figcaption></figure>`}function Ws(t){return Ke(t.columns,t.rows)}function Ps(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,o)=>{let a=n.label===t.recommended,i=a?'<span class="cc-rec">Recommended</span>':"",d=n.detail?`<span class="cc-opt-detail">${tt(n.detail)}</span>`:"",c=n.cost?`<span class="cc-opt-cost">${tt(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${a?" recommended":""}" data-cc-answer="${y(t.card)}" data-cc-label="${y(n.label)}" data-key-idx="${o+1}"><span class="cc-choice-top"><strong>${y(n.label)}</strong><kbd>${o+1}</kbd></span>${i}${d}${c}</button>`;return`<div class="cc-choice static${a?" recommended":""}"><span class="cc-choice-top"><strong>${y(n.label)}</strong></span>${i}${d}${c}</div>`}).join("")}</div>`}function Fs(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((a)=>{let i=ot(a.state),d=a.state==="skipped"||a.state==="stopped"?" inactive":"",c=a.label?`<strong class="cc-status-item-label">${tt(a.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${d}" data-state="${y(a.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${y(a.state)}</span><div class="cc-status-item-body">${c}<span>${tt(a.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=ot(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${y(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${y(e)}</strong><span>${tt(t.text??"")}</span></p>`}var Xn=8,Ds=3;function xe(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Ns(t){return t.toLowerCase()==="skipped"}function Is(t){return xe(t)||Ns(t)}function Gs(t){return ot(t)==="good"||Is(t)}function Jn(t){return Et(t.finished)??Et(t.started)??Et(t.queued)}function ke(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ue(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${Wt(t)}`}function _s(t,e){let n=2*Math.PI*20,o=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${y(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${o.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function ue(t,e,s,n,o,a){let i=ot(t.state),d=Et(t.queued),c=Et(t.started),u=Et(t.finished),l=i==="working",p=Gs(t.state),m=c??(p?u??d??e:d??e),f=u??(l?n:c??m),g=Math.max(e,Math.min(e+s,m)),b=Math.max(g,Math.min(e+s,f)),r=(g-e)/s*100,h=Math.max(2,(b-g)/s*100),w=Math.max(0,f-m),v=p?c!=null&&u!=null?Yt(Math.max(0,u-c)):"":c!=null?Yt(w):"queued",S="";if(d!=null&&c!=null&&c>d){let z=Math.max(e,d),Q=(z-e)/s*100,mt=Math.max(1,(g-z)/s*100);S=`<span class="cc-task-qbar" style="left:${Q.toFixed(2)}%;width:${mt.toFixed(2)}%" title="Queued ${y(Yt(c-d))}"></span>`}let T=At(t.href),C=T?`<button type="button" class="cc-link cc-task-title" data-cc-open="${y(T)}">${y(t.title)}</button>`:`<span class="cc-task-title">${y(t.title)}</span>`,j=o?`<span class="cc-task-role">${y(t.role)}</span>`:"",x=t.dollars!=null&&t.dollars>0?we(t.dollars):"",k=[v,x].filter(Boolean).join(" · "),M=k?`<span class="cc-task-mobile-meta">${y(k)}</span>`:"",R='<span class="cc-muted">—</span>';if(t.record){let z=At(t.record.url??t.record.href),Q=t.record.kind?`<em class="cc-rec-kind">${y(t.record.kind)}</em>`:"";R=z?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${y(z)}">${Q}<span>${y(t.record.title)}</span></button>`:`<span class="cc-task-rec">${Q}<span>${y(t.record.title)}</span></span>`}let O=t.reason||t.progress,P=O?`<div class="cc-task-note tone-${i}">${y(O)}</div>`:"",H=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${y(t.id)}"><summary>${Ht(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((z)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${y(z.role)}</strong><span>${y(z.reason??z.status)}</span></li>`).join("")}</ul></details>`:"",N=(z)=>a?Ue(z):Wt(z),Y=c!=null?u!=null?a&&ke(c)===ke(u)?`${Ue(c)}–${Wt(u)}`:`${N(c)}–${N(u)}`:p?N(c):`${N(c)}–now`:!p&&d!=null?`queued ${N(d)}`:"",D=Y&&v?`${Y} (${v})`:Y||v;return`<div class="cc-task-row" data-key="task-${y(t.id)}" data-state="${y(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${C}
      </div>
      <div class="cc-task-sub">
        ${j}
        <span class="cc-state-pill tone-${i}">${y(t.state)}</span>
        ${M}
      </div>
      ${P}
      ${H}
    </div>
    <div class="cc-task-bar-col"${D?` title="${y(D)}"`:""}>
      <div class="cc-task-track">
        ${S}
        <span class="cc-task-bar tone-${i}${l?" live":""}" style="left:${r.toFixed(2)}%;width:${h.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${y(v)}</span>
    </div>
    <div class="cc-task-cost">${y(x)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${R}</div>
  </div>`}function to(t){let e=t.filter((m)=>ot(m.state)==="good").length,s=t.filter((m)=>ot(m.state)==="working").length,n=t.filter((m)=>ot(m.state)==="todo").length,o=t.filter((m)=>ot(m.state)==="warn").length,a=t.filter((m)=>m.state==="blocked").length,i=t.filter((m)=>m.state==="failed").length,d=t.filter((m)=>Ns(m.state)).length,c=t.filter((m)=>xe(m.state)).length,u=t.length-c-d,l=[];if(s)l.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)l.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(o)l.push(`<span class="cc-stat tone-warn"><strong>${o}</strong><small>waiting</small></span>`);if(a)l.push(`<span class="cc-stat tone-bad"><strong>${a}</strong><small>blocked</small></span>`);if(i)l.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(d)l.push(`<span class="cc-stat tone-plain"><strong>${d}</strong><small>skipped</small></span>`);if(c)l.push(`<span class="cc-stat tone-plain"><strong>${c}</strong><small>stopped</small></span>`);let p=t.map((m)=>{let f=ot(m.state),g=Is(m.state)?" inactive":"",b=At(m.href),r=b?vt(b,m.title,"cc-link"):`<span class="cc-checklist-title">${tt(m.title)}</span>`,h=m.role?`<span class="cc-role">${y(m.role)}</span>`:"",w=m.detail?`<p class="cc-checklist-detail">${tt(m.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${f}${g}" data-state="${y(m.state)}"><span class="cc-dot tone-${f}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${r}${h}</div>${w}</div><span class="cc-state-pill tone-${f}">${y(m.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${_s(e,u)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${u}</strong><small>tasks done</small></span>
        ${l.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${p}</ul>
  </div>`}function qs(t,e,s){if(!e.length&&t.tasks?.length)return to(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((k)=>ot(k.state)==="good").length,o=e.filter((k)=>ot(k.state)==="working").length,a=e.filter((k)=>ot(k.state)==="warn").length,i=e.filter((k)=>ot(k.state)==="bad").length,d=e.filter((k)=>xe(k.state)).length,c=e.length-d,u=e.reduce((k,M)=>k+(M.dollars??0),0),l=[],p=[];for(let k of e){let M=Et(k.queued),R=Et(k.started),O=Et(k.finished);if(M!=null)l.push(M);if(R!=null)l.push(R);if(O!=null)p.push(O);else if(ot(k.state)==="working")p.push(s);else if(R!=null)p.push(R)}let m=l.length?Math.min(...l):s-60000,f=p.length?Math.max(...p):s,g=Math.max(60000,f-m),b=m+g,r=ke(m)!==ke(b),h=null,w=null,v=[0,0.333,0.666,1].map((k,M)=>{let R=m+g*k,O;if(M===3&&o>0&&Math.abs(b-s)<5000)O="now";else if(r){let H=ke(R);if(H!==h)h=H,O=Ue(R);else O=Wt(R)}else O=Wt(R);let P=O===w?"":O;return w=O,`<span>${y(P)}</span>`}),S=[`<span class="cc-stat"><strong>${y(we(u))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${y(Yt(b-m))}</strong><small>elapsed</small></span>`,o?`<span class="cc-stat tone-working"><strong>${o}</strong><small>working</small></span>`:"",a?`<span class="cc-stat tone-warn"><strong>${a}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",d?`<span class="cc-stat tone-plain"><strong>${d}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),T=Array.from(new Set(e.map((k)=>k.role))),C=(t.groupByRole??!0)&&T.length>1,j=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${v.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,x;if(e.length<=Xn)if(C)x=T.map((k)=>{let M=e.filter((H)=>H.role===k),R=M.filter((H)=>ot(H.state)==="good").length,O=M.filter((H)=>!xe(H.state)).length,P=M.map((H)=>ue(H,m,g,s,!1,r)).join("");return`<div class="cc-swimlane" data-key="lane-${y(k)}"><div class="cc-swimlane-head"><strong>${y(k)}</strong><span>${R}/${O} done</span></div>${P}</div>`}).join("");else x=e.map((k)=>ue(k,m,g,s,!0,r)).join("");else{let k=[],M=[];for(let P of e)if(Gs(P.state))M.push(P);else k.push(P);let R="";if(k.length)if(C)R=T.filter((P)=>k.some((H)=>H.role===P)).map((P)=>{let H=e.filter((z)=>z.role===P),N=H.filter((z)=>ot(z.state)==="good").length,Y=H.filter((z)=>!xe(z.state)).length,D=k.filter((z)=>z.role===P).map((z)=>ue(z,m,g,s,!1,r)).join("");return`<div class="cc-swimlane" data-key="lane-${y(P)}"><div class="cc-swimlane-head"><strong>${y(P)}</strong><span>${N}/${Y} done</span></div>${D}</div>`}).join("");else R=k.map((P)=>ue(P,m,g,s,!0,r)).join("");let O="";if(M.length){let P=M.map((z,Q)=>({task:z,idx:Q,at:Jn(z)})).sort((z,Q)=>{if(z.at!=null&&Q.at!=null){if(z.at!==Q.at)return Q.at-z.at}else if(z.at!=null)return-1;else if(Q.at!=null)return 1;return z.idx-Q.idx}).map((z)=>z.task),H=P.slice(0,Ds).map((z)=>ue(z,m,g,s,!0,r)).join(""),N=P.slice(Ds),Y=N.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${N.length} more finished</summary><div class="cc-tasks-more-rows">${N.map((z)=>ue(z,m,g,s,!0,r)).join("")}</div></details>`:"";O=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${k.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",d?`${d} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${H}${Y}</div>`}x=`${R}${O}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${_s(n,c)}<div class="cc-tasks-stats">${S}</div></div>
    ${j}
    <div class="cc-tasks-body">${x}</div>
  </div>`}function ye(t,e,s){let n=`cc-card-${se(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function eo(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function so(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function Qt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Ks(t){let e=Qt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function no(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function oo(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Vs(t,e){if(!e.length)return"";let s=[...e].sort((a,i)=>Ks(a.state)-Ks(i.state)),n=s.map((a)=>{let i=Qt(a.state),d=a.url?vt(a.url,a.name):`<span>${y(a.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${d}</span><span class="cc-state-pill tone-${i}">${y(a.state)}</span></li>`}).join(""),o=s.some((a)=>Qt(a.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${y(t)}"${o?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function ao(t,e,s){if(!e)return"";if(typeof e==="string"){let c={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[u,l]=c[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${l}">${y(u)}</span>`),""}if(oo(e)){let c=e.items??[],u=e.total??c.length,l=e.passed??c.filter((b)=>Qt(b.state)==="good"||["skipped","neutral"].includes(b.state.toLowerCase())).length,p=e.failed??c.filter((b)=>Qt(b.state)==="bad").length,m=e.pending??c.filter((b)=>Qt(b.state)==="warn").length,f=p>0||e.state==="fail"?"bad":m>0||e.state==="pending"?"warn":u>0||e.state==="pass"?"good":"plain",g;if(u>0){let b=p>0?` · ${p} failed`:m>0?` · ${m} running`:"";g=`${l}/${u} checks${b}`}else{let b={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};g=e.state&&b[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${f}">${y(g)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${y(e.failing.join(", "))}</span>`);return Vs(t,c)}let n=Object.entries(e);if(!n.length)return"";let o=n.map(([c,u])=>({name:c,state:String(u)})),a=o.filter((c)=>Qt(c.state)==="good"||["skipped","neutral"].includes(c.state.toLowerCase())).length,d=o.some((c)=>Qt(c.state)==="bad")?"bad":a===o.length?"good":"warn";return s.push(`<span class="cc-fact tone-${d}">${a}/${o.length} checks</span>`),Vs(t,o)}function io(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,o]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${y(n)}</span>`);return}if(t.decision){let[n,o]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${y(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${tt(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let o=no(n.state),a=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${o}">${y(n.author)} · ${y(a)}</span>`)}}function Ae(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Us(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Ys(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function ro(t,e){if(!t.media?.length)return"";let s=t.media.filter((a)=>a.kind==="video"),n=t.media.filter((a)=>a.kind==="image"),o=[];if(s.length){let a=s.map((i,d)=>Ve(i,`${e}-vid-${d}`)).join("");o.push(`<div class="cc-pr-videos">${a}</div>`)}if(n.length){let a=n.map((i,d)=>pe(i,`${e}-img-${d}`)).join("");o.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${a}</div>`)}if(!o.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${o.join("")}</section>`}function co(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((o,a)=>{let i=`${s}-diag-${a}`,d=o.title?`<span class="cc-eyebrow">${y(o.title)}</span>`:"",c=o.caption?`<figcaption>${tt(o.caption)}</figcaption>`:"";if(o.arch)return e?.archMounts.push({key:i,doc:o.arch}),`<div class="cc-pr-diagram">${d}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${y(i)}" data-preserve data-cc-arch-key="${y(i)}"></div>${c}</figure></div>`;let u=o.format??"mermaid";return e?.visualMounts?.push({key:i,format:u,source:o.source??""}),`<div class="cc-pr-diagram">${d}<figure class="cc-visual" data-cc-visual="${y(u)}" data-cc-visual-key="${y(i)}">${ne(o.source??"",u)}${c}</figure></div>`}).join("")}</section>`}var lo=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function ho(t){let e=t.sections;if(!e)return"";let s=[];for(let[o,a]of lo){let i=e[o];if(!i||!i.trim())continue;let d=o==="stored_data"?" highlight-warn":o==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${d}" data-pr-body="${y(o)}"><span class="cc-eyebrow">${y(a)}</span><div class="cc-prose">${xt(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${y(t.id)}"><summary>Full description</summary><div class="cc-prose">${xt(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${xt(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function po(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Ys(e),n=e.items??[],o=n.length?`<ol class="cc-stack-list">${n.map((d,c)=>{let u=d.key??(d.number!=null?`#${d.number}`:""),l=d.url??d.href,p=u?l?vt(l,u):`<strong>${y(u)}</strong>`:"",m=d.title?`<span class="cc-stack-title">${y(d.title)}</span>`:"",f=d.head?`<code class="cc-head">${y(d.head.slice(0,7))}</code>`:"",g=d.status?`<span class="cc-state-pill tone-${ot(d.status)}">${y(d.status)}</span>`:"";return`<li class="cc-stack-item${d.current?" current":""}"${d.current?' aria-current="step"':""}><span class="cc-stack-idx">${c+1}</span><span class="cc-stack-main">${p}${m}</span><span class="cc-stack-meta">${f}${g}</span></li>`}).join("")}</ol>`:"",a="";if(e.decides&&n.length){let d=n.filter((c)=>!c.current);if(d.length){let c=d.map((u)=>{let l=u.key??(u.number!=null?`#${u.number}`:u.title??"");return u.head?`${l} at ${u.head.slice(0,7)}`:l}).join(", ");a=`<p class="cc-stack-decides">One tap also decides ${y(c)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${y(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${y(s||"Stack")}</span></div>${i}${o}${a}</section>`}function Qs(t){return`<details class="cc-fold-inline" data-key="ask-${y(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${y(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function uo(t){let e=t.card??t.id,s=t.options.map(eo),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${tt(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${tt(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${xt(t.body)}</div>`:"",o=t.facts?.length?`<div class="cc-facts">${t.facts.map((u)=>`<span class="cc-fact">${y(u.label)}: ${tt(u.value)}</span>`).join("")}</div>`:"",a=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${y(t.answered.label)}</strong>${t.answered.at?` · ${y(Wt(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),d=`<div class="cc-choices">${s.map((u,l)=>{let p=u.label===t.recommended;return`<button type="button" class="cc-choice${p?" recommended":""}" data-cc-answer="${y(e)}" data-cc-label="${y(u.label)}" data-key-idx="${l+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${y(u.label)}</strong><kbd>${l+1}</kbd></span>${p?'<span class="cc-rec">Recommended</span>':""}${u.detail?`<span class="cc-opt-detail">${tt(u.detail)}</span>`:""}${u.cost?`<span class="cc-opt-cost">${tt(u.cost)}</span>`:""}</button>`}).join("")}</div>`,c=t.href?vt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${y(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${c}</div>
    <h3 class="cc-card-title">${y(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${tt(t.why)}</p>`:""}
    ${n}
    ${o}
    ${d}
    ${a}
    ${Qs(e)}
  </article>`}function fo(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((o)=>Boolean(o&&o.trim().toLowerCase()===s))}function Zs(t,e,s="pr"){let n=t.card??t.id,o=t.options??[],a=t.key??Ae(t.repo,t.number)??t.id,i=t.url??Us(t.repo,t.number)??t.href,d=t.status?`<span class="cc-state-pill tone-${so(t.tone,ot(t.status))}">${y(t.status)}</span>`:"",c=Ys(t.stack),u=c?`<span class="cc-pill">${y(c)}</span>`:"",l=[];if(t.branch&&t.base)l.push(`<code class="cc-pr-ref">${y(t.branch)} → ${y(t.base)}</code>`);else if(t.base)l.push(`<code class="cc-pr-ref">→ ${y(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)l.push(`<span class="cc-df-count"><b class="add">+${y(t.additions??0)}</b> <b class="del">−${y(t.deletions??0)}</b></span>`);if(t.head)l.push(`<code class="cc-head">${y(t.head.slice(0,7))}</code>`);let p=[];if(t.author)p.push(`<span class="cc-muted">by ${y(t.author)}</span>`);if(t.labels?.length)for(let Q of t.labels)p.push(`<span class="cc-pill">${y(Q)}</span>`);let m=p.length?`<div class="cc-pr-meta">${p.join("")}</div>`:"",f=t.headline??t.title,g=t.headline&&t.title&&t.headline!==t.title&&!fo(t,a)?`<p class="cc-card-why">${y(t.title)}</p>`:"",b=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${tt(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${tt(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${tt(t.lead.downstream)}</p></div>`:""}</div>`:"",r=[];if(t.risk)r.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${xt(t.risk)}</div></div>`);if(t.blocker)r.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${xt(t.blocker)}</div></div>`);let h=r.length?`<div class="cc-pr-alerts">${r.join("")}</div>`:"",w=[],v=ao(t.id,t.checks,w);io(t.review,w);let S=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(S!=null)w.push(`<span class="cc-fact">${y(Ht(S,"file"))}</span>`);let T=w.length?`<div class="cc-facts">${w.join("")}</div>`:"",C=ro(t,`${s}-${t.id}`),j=co(t,e,`${s}-${t.id}`),x=ho(t),k=po(t),M=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${y(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((Q)=>`<li><code>${y(Q)}</code></li>`).join("")}</ul></details>`:"",R=new Set(t.carried??[]),O=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!R.has(t.askedHead)),P=t.answered?.head,H=Boolean(t.answered&&!t.answered.error&&P&&t.head&&P!==t.head&&!R.has(P)),N=O?`<p class="cc-pr-stale">Asked at <code>${y(t.askedHead.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:H?`<p class="cc-pr-stale">Decided at <code>${y(P.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:"",Y=Boolean(t.answered&&!t.answered.error&&!H),D=o.length?`<div class="cc-pr-picks">${o.map((Q)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(Q)?" primary":""}" data-cc-answer="${y(n)}" data-cc-label="${y(Q)}"${t.head?` data-cc-head="${y(t.head)}"`:""}${Y?" disabled":""}><span>${y(Q)}</span></button>`}).join("")}</div>`:"",z=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${y(t.answered.label)}</strong>${P?` · <code>${y(P.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${y(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?vt(i,a):y(a)}</span>${d}${u}</div>
      ${l.length?`<div class="cc-pr-top-right">${l.join("")}</div>`:""}
    </div>
    ${m}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${y(f)}</h3>${g}</div>
    ${b}
    ${h}
    ${T}
    ${v}
    ${C}
    ${j}
    ${x}
    ${k}
    ${M}
    ${N}
    ${t.refused?`<p class="cc-error">${y(t.refused)}</p>`:""}
    ${D}
    ${z}
    ${t.card||o.length?Qs(n):""}
  </article>`}function Ye(t){let e=ot(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=At(t.href??`#/item/${encodeURIComponent(t.id)}`),o=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${y(n)}"><span class="cc-dot tone-${e}"></span><span>${tt(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${tt(t.title)}</span></span>`,a=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${y(t.id)}"><summary>${Ht(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((d)=>`<li><span class="cc-dot tone-bad"></span><strong>${y(d.role)}</strong><span>${y(d.reason??d.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${y(t.id)}"><summary>Full brief</summary><div class="cc-prose">${xt(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${y(t.id)}">
    <div class="cc-work-row-head">${o}<span class="cc-state-pill tone-${e}">${y(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${y(s)}</p>`:""}
    ${a}
    ${i}
  </div>`}function Xs(t,e,s,n,o,a=null,i){let d=t.items?.length?new Set(t.items):null,c=s.filter((b)=>!d||d.has(b.id)||Boolean(a&&b.card&&d.has(b.card))),u=n.filter((b)=>!d||d.has(b.id)||d.has(b.key??"")||Boolean(a&&b.card&&d.has(b.card))),l=a?c.map((b,r)=>ye(a,`${e}:cards:decision:${b.id}:${r}`,{...b,kind:"decision",card:b.card??b.id,blockKind:"cards"})):c.map(uo),p=a?u.map((b,r)=>ye(a,`${e}:cards:pr:${b.id}:${r}`,{...b,kind:"pr",card:b.card??b.id,blockKind:"cards"})):u.map((b,r)=>Zs(b,i,`${e}:pr:${r}`)),m=new Set([...s.map((b)=>b.id),...n.map((b)=>b.id)]),f=o.filter((b)=>!m.has(b.id)&&(!d||d.has(b.id))).map(Ye),g=[...l,...p,...f];if(!g.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${g.join("")}</div>`}function Qe(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function mo(t,e){let s=t.change??t.key??Ae(t.repo,t.number),n=e.find((l)=>s!=null&&(l.id===s||l.key===s)||t.repo!=null&&t.number!=null&&l.repo===t.repo&&l.number===t.number);if(!n&&!Qe(t))return null;let o=n?.repo??t.repo,a=n?.number??t.number,i=n?.key??t.key??Ae(o,a)??t.change,d=n?.id??t.id??i??"pr",c=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,u=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:d,key:i,repo:o,number:a,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??d,headline:n?.headline??t.headline,url:n?.url??t.url??Us(o,a),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:c,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:u,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Js(t,e,s,n=null,o){let a=mo(t,s),i=t.change??t.key??Ae(t.repo,t.number)??"change";if(n){let d=a?{...a,kind:"pr",card:a.card??a.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return ye(n,`${e}:change:${d.id}`,d)}if(!a)return`<p class="cc-empty">Change ${y(i)} is not in the live rows.</p>`;return Zs(a,o,e)}function tn(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ye).join("")}</div>`}function en(t,e){if(t.steps?.length){let a=new Map(e.map((c)=>[c.id,c])),i=t.steps.map((c)=>{let u=c.items??c.orders??[];if(u.length){let g=u.map((w)=>a.get(w)).filter((w)=>Boolean(w)),b=g.filter((w)=>ot(w.status)==="good").length,r=g.length||u.length,h=g.some((w)=>ot(w.status)==="bad");return{label:c.label,total:r,done:b,bad:h,pct:r?Math.round(b/r*100):0,sub:`${b} of ${r}`,state:void 0}}if(c.total!=null&&c.total>0){let g=c.done!=null?Math.min(c.done,c.total):c.state&&ot(c.state)==="good"?c.total:0,b=c.state?ot(c.state)==="bad":!1;return{label:c.label,total:c.total,done:g,bad:b,pct:Math.round(g/c.total*100),sub:c.text??`${g} of ${c.total}`,state:c.state}}let l=c.state??"todo",p=ot(l),m=p==="good"?1:0,f=p==="good"||p==="bad"?100:p==="working"?50:0;return{label:c.label,total:1,done:m,bad:p==="bad",pct:f,sub:c.text??l,state:l}}),d=i.findIndex((c)=>c.done<c.total);return`<ol class="cc-progress-steps">${i.map((c,u)=>{let l=c.state?ot(c.state):null,p=l==="good"||c.done===c.total&&c.total>0&&!c.bad?"done":c.bad?"bad":l==="working"?"now":l==="warn"?"warn":l==="todo"?"todo":l==="plain"?"muted":!c.state&&u===d?"now":"",m=c.state?` data-state="${y(c.state)}"`:"";return`<li class="${p}"${m}><i style="--done:${c.pct}%"></i><strong>${tt(c.label)}</strong><small>${tt(c.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((a)=>t.items.includes(a.id)):e,n=s.filter((a)=>ot(a.status)==="good").length,o=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${o.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ye).join("")}</div>
  </div>`}function sn(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((d,c)=>{let u=d.state?ot(d.state):"plain",l=d.state==="skipped"||d.state==="stopped"?" inactive":"",p=d.state?` data-state="${y(d.state)}"`:"",m=d.state?`<span class="cc-state-pill tone-${u}">${y(d.state)}</span>`:"",f=d.text?`<div class="cc-prose">${xt(d.text)}</div>`:"",g=d.image?`<div class="cc-howto-media">${pe(d.image,`${s}-step-${c}`)}</div>`:"";return`<li class="cc-howto-step tone-${u}${l}"${p}><span class="cc-howto-num tone-${u}" aria-hidden="true">${c+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${tt(d.label)}</strong>${m}</div>${f}${g}</div></li>`}).join("")}</ol>`;let o=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let c=(i.items??i.orders??[]).map((f)=>o.get(f)??{id:f,title:f,status:"working"}),u=c.filter((f)=>ot(f.status)==="good").length,l=c.length?Math.round(u/c.length*100):0,p=u===c.length&&c.length>0?"good":c.some((f)=>ot(f.status)==="bad")?"bad":u>0?"warn":"plain",m=c.map((f)=>{let g=ot(f.status),b=f.href??`#/item/${encodeURIComponent(f.id)}`;return`<li>${vt(b,f.title)}<span class="cc-state-pill tone-${g}">${y(f.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${p}"><div class="cc-path-head"><strong>${y(i.label)}</strong><span>${u} of ${c.length} done</span><i style="--done:${l}%"></i></div><ul>${m}</ul></li>`}).join("")}</ol>`}var go={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},bo={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},wo=/^(\d{4})-(\d{2})-(\d{2})$/;function on(t){if(typeof t!=="string")return null;let e=t.trim().match(wo);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function xo(t,e,s){let n=on(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let o=Et(t);if(o==null)return String(t);if(e)return`${new Date(o).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${Wt(o)}`;return Wt(o)}function an(t,e){let n=(!e.length&&t.events?.length?t.events.map((u,l)=>({id:`ev-${l}`,at:u.at,kind:u.kind??"",text:u.text,detail:u.detail,tone:u.tone,url:u.url,href:u.href})):e.map((u)=>({id:u.id,at:u.at,kind:u.kind,text:u.text,detail:u.detail,tone:void 0,url:u.url,href:u.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let o=new Set,a=new Set;for(let u of n){let l=on(u.at);if(l!=null){let m=new Date(l);o.add(`${m.getUTCFullYear()}-${m.getUTCMonth()}-${m.getUTCDate()}`),a.add(m.getUTCFullYear());continue}let p=Et(u.at);if(p!=null){let m=new Date(p);o.add(`${m.getFullYear()}-${m.getMonth()}-${m.getDate()}`),a.add(m.getFullYear())}}let i=o.size>1,d=a.size>1;return`<ol class="cc-timeline">${n.map((u,l)=>{let p=u.id??`${u.at}:${u.kind}:${l}`,m=u.kind?go[u.kind]??u.kind:"",f=At(u.href??u.url),g=f?vt(f,u.text):tt(u.text),b=u.tone?` class="tone-${y(u.tone)}"`:"",r=m?`<strong>${y(m)}</strong> `:"",h=u.detail?`<span class="cc-muted">${tt(u.detail)}</span> `:"";return`<li data-key="mom-${y(p)}"${b}><time>${y(xo(u.at,i,d))}</time><p>${r}${h}${g}</p></li>`}).join("")}</ol>`}function Xe(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,o=s.mine?" mine":s.bot?" bot":"",a=s.url?` ${vt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Xe(e.get(s.id)??[],e);return`<div class="cc-df-note${o}"><strong>${y(n)}</strong>${a}<div class="cc-prose">${xt(s.body)}</div>${i}</div>`}).join("")}function ko(t,e,s,n){let o=e.filter((l)=>l.path===t.path&&!l.reply_to),a=new Map;for(let l of o)if(l.line!=null){let p=`${l.side??"RIGHT"}:${l.line}`,m=a.get(p)??[];m.push(l),a.set(p,m)}let i=o.filter((l)=>l.line==null),d=o.some((l)=>l.bot||l.mine),c=bo[t.status??"modified"]??t.status??"",u=(t.hunks??[]).map((l)=>{let p=l.lines.map((m)=>{let f=[...m.new!=null?a.get(`RIGHT:${m.new}`)??[]:[],...m.old!=null?a.get(`LEFT:${m.old}`)??[]:[]],g=m.kind==="add"?"+":m.kind==="del"?"−":" ",b=f.length?`<tr class="cc-df-notes"><td colspan="3">${Xe(f,s)}</td></tr>`:"";return`<tr class="cc-df-${y(m.kind)}"><td class="cc-df-n">${y(m.old??"")}</td><td class="cc-df-n">${y(m.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${g}</span>${y(m.text)}</td></tr>${b}`}).join("");return`<div class="cc-df-hunk">${l.why?`<p class="cc-df-why"><strong>Why:</strong> ${tt(l.why)}</p>`:""}<div class="cc-df-sec">Line ${y(l.new)}${l.section?` · ${y(l.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${p}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${y(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${c?`<em>${y(c)}</em> `:""}${y(t.path)}${t.was?` <small>from ${y(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${y(t.added)}</b> <b class="del">−${y(t.removed)}</b>${o.length?` <span class="cc-pill${d?" warn":""}">${Ht(o.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Xe(i,s)}</div>`:""}
    ${u||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function rn(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let o=n.comments??[],a=new Map;for(let f of o){if(!f.reply_to)continue;let g=a.get(f.reply_to)??[];g.push(f),a.set(f.reply_to,g)}let i=n.files.reduce((f,g)=>f+(Number(g.added)||0),0),d=n.files.reduce((f,g)=>f+(Number(g.removed)||0),0),c=Number(n.more)||0,u=n.files.findIndex((f)=>o.some((g)=>g.path===f.path)),l=u>=0?u:0,p=`<div class="cc-df-head">${n.title?`<strong>${y(n.title)}</strong>`:""}<span>${Ht(n.files.length+c,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${d}</b></span></div>`,m=n.files.map((f,g)=>ko(f,o,a,g===l)).join("");return`<div class="cc-df" data-key="diff-${y(n.id)}">${p}${m}${c?`<p class="cc-muted">${Ht(c,"more file")} not shown.</p>`:""}</div>`}).join("")}var nn=96,Ze=1200,yo={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},vo=["path","file_path","command","pattern","query","url","prompt","title"];function ve(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=nn)return e;return`${e.slice(0,nn-1)}…`}function $o(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function Mo(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function So(t){if(t.description?.trim())return ve(t.description);let e=$o(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return ve(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let c of vo){let u=e[c];if(typeof u==="string"&&u.trim()){n=u.trim();break}}let o=Mo(t.tool),a=yo[o],i=n?ve(n):"";if(a)return i?`${a[0]} ${i}`:a[1];let d=o?`${o[0].toUpperCase()}${o.slice(1)}`:t.tool;return i?`${d}: ${i}`:d}function Lo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return ve(s);return t.reason?ve(t.reason):""}function Eo(t){if(t.length<=Ze)return t;return`${t.slice(0,Ze)}
… (${t.length-Ze} more chars truncated)`}function Ro(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Yt(t)}function To(t){let e=t.at!=null?Wt(t.at):"",s=t.duration_ms!=null?Ro(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Co(t,e){let s=t.run?e.find((o)=>o.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function cn(t,e,s,n,o){let a=Co(t,e);if(!a)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=ot(a.status),d=Et(a.started),c=Et(a.finished),u=i==="working",l=d!=null&&(c!=null||u)?Yt((c??s)-d):null,p=a.role.toLowerCase()==="job",m;if(a.result&&p){let x=Lo(a),k=a.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,M=x&&x.toLowerCase()!==a.status.toLowerCase()?`<span>${y(x)}</span>`:"";m=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(a.status)}</strong>${M}</p><details class="cc-fold-inline cc-run-output" data-key="output-${y(a.id)}"><summary>Output <span class="cc-pill">${Ht(k,"line")}</span></summary><pre class="cc-pre"><code>${y(a.result)}</code></pre></details></section>`}else if(a.result)m=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${y(a.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${xt(a.result)}</div></details></section>`;else m=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(a.status)}</strong>${a.progress||a.reason?`<span>${y(a.progress??a.reason)}</span>`:""}</p></section>`;let f=a.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${a.produced.map((x,k)=>{let M=At(x.href),R=At(x.url),O=M??R,P=O?vt(O,x.title):`<strong>${y(x.title)}</strong>`,H=R?Be(R):"",N=R&&(M||H&&H!==x.title)?vt(R,H,"cc-subtle-link"):"",Y=x.body?`<details class="cc-fold-inline" data-key="prod-${y(a.id)}-${k}"><summary>Read record</summary><div class="cc-prose">${xt(x.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${y(a.id)}-${k}"><div class="cc-produced-head">${x.kind?`<span class="cc-pill">${y(x.kind)}</span>`:""}${P}${N}${x.path?`<code class="cc-path-code">${y(x.path)}</code>`:""}</div>${Y}</div>`}).join("")}</div></section>`:"",g=n.get(a.id),b=g&&(g.status==="loaded"||g.steps.length>0)?g.steps:a.steps,r=Boolean(b?.length||g||a.has_steps===!0||a.step_count!=null&&a.step_count>0||o&&a.has_steps!==!1),h="";if(r){let x=g?.status==="loaded"||Boolean(a.steps?.length)?"1":g?.status==="loading"?"loading":"0",k=b?.length??(a.step_count!=null?Number(a.step_count)||0:void 0),M;if(g?.status==="error"&&!g.steps.length)M=`<p class="cc-error">${y(g.error??"Failed to load tool calls.")}</p>`;else if(g?.status==="loading"&&!g.steps.length)M='<p class="cc-muted">Loading tool calls…</p>';else if(b!=null)if(!b.length)M=u?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let O=b.map((N,Y)=>{let D=N.ok!==!1,z=So(N),Q=To(N),mt=D?"":'<span class="cc-step-status tone-bad">failed</span>',kt=`<span class="cc-dot tone-${D?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${y(z)}</span>${mt}${Q?`<span class="cc-step-meta">${y(Q)}</span>`:""}`,Mt=`rstep-${y(a.id)}-${y(N.id??String(Y))}`;if(N.input||N.output){let lt=N.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${y(N.input)}</code></pre></div>`:"",it=N.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${y(Eo(N.output))}</code></pre></div>`:"";return`<li data-key="${Mt}"><details><summary>${kt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${y(N.tool)}</code></div>${lt}${it}</div></details></li>`}return`<li class="cc-step-plain" data-key="${Mt}">${kt}</li>`}).join(""),P=g?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':g?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${y(a.id)}" data-after="${y(g.next)}">Load more calls</button></div>`:"",H=g?.status==="error"?`<p class="cc-error">${y(g.error??"Failed to load more tool calls.")}</p>`:"";M=`<ol class="cc-run-steps">${O}</ol>${P}${H}`}else M='<p class="cc-muted">Open to load tool calls.</p>';let R=k!=null&&(b!=null||k>0)?` <span class="cc-pill">${g?.next!=null?`First ${Ht(k,"call")}`:Ht(k,"call")}</span>`:"";h=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${y(a.id)}" data-cc-steps-run="${y(a.id)}" data-cc-steps-loaded="${x}"${u?' data-cc-steps-live="1"':""}><summary>What it did${R}</summary>${M}</details></section>`}let w=[];if(a.dollars!=null)w.push(["Spend",we(a.dollars)]);if(a.model)w.push(["Model",a.model]);if(l)w.push(["Duration",l]);if(a.host)w.push(["Host",a.host]);if(a.about)w.push(["For",a.about]);let v=a.tokens?Object.entries(a.tokens):[],S=[];if(a.attach)S.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${y(a.attach)}</code></pre></div>`);if(v.length)S.push(`<dl class="cc-facts-grid">${v.map(([x,k])=>`<div class="cc-fact-box"><dt>${y(`${x} tokens`)}</dt><dd>${y(Number(k).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let T=S.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${y(a.id)}"><summary>Details</summary><div class="cc-run-details-body">${S.join("")}</div></details>`:"",C=w.length||T?`<section class="cc-run-section" data-run-section="facts">${w.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${w.map(([x,k])=>`<div class="cc-fact-box"><dt>${y(x)}</dt><dd>${y(k)}</dd></div>`).join("")}</dl>`:""}${T}</section>`:"",j=a.title&&a.title!==t.title?a.title:"";return`<div class="cc-run" data-key="run-${y(a.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${y(a.status)}</span><strong>${y(a.role)}</strong>${j?`<span class="cc-muted">${y(j)}</span>`:""}</div>
    ${m}
    ${f}
    ${h}
    ${C}
  </div>`}function Oe(t,e){return t.id??`${t.kind}-${e}-${se(t.title??t.kind)}`}function ts(t,e,s){let n=s?t[s]:void 0,o=e?t[e]:void 0,a=t.all,i={};for(let d of[a,o,n]){if(!d)continue;for(let[c,u]of Object.entries(d))if(u!==void 0)i[c]=u}return i}function Bo(t){return`<section class="cc-glance tone-${y(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${y(t.tone)}" aria-hidden="true"></span><strong>${y(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${tt(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${tt(t.next)}</strong>${t.why?`<span class="cc-glance-why">${tt(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function Ao(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${y(e)}" data-preserve data-cc-arch-key="${y(e)}"></div>`}function Oo(t,e,s){let n=(e.decisions??[]).find((o)=>o.card===s||o.id===s);if(n)return n;for(let o of Object.values(t)){let a=o.decisions?.find((i)=>i.card===s||i.id===s);if(a)return a}return}function zo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((o)=>o.id===e||o.key===e);if(n)return n}return}function jo(t,e,s,n){let o="scope"in t?t.scope:void 0,a=ts(n.rows,o,t.id);switch(t.kind){case"text":return Bs(t);case"story":return As(t,e,n.storySteps.get(e)??0);case"callout":return Os(t);case"risk":return zs(t);case"compare":return js(t);case"before_after":return Hs(t,e);case"table":return Ws(t);case"options":{if(n.hostedCards){let i=t.card?Oo(n.rows,a,t.card):void 0,d=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return ye(n.hostedCards,`${e}:options:${d.id}:${s}`,d)}return Ps(t)}case"status":return Fs(t);case"change":{let i=a.prs??[],d=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),c=n.hostedCards&&d&&!i.some((u)=>u.id===d||u.key===d)?zo(n.rows,d):void 0;return Js(t,`${e}:${s}`,c?[...i,c]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return Rs(t,`${e}:${s}`);case"image":return Ts(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${tt(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${Ao(n,`${e}:${s}`,t.arch)}${i}</figure>`;let d=t.format??"mermaid";return n.visualMounts?.push({key:e,format:d,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${y(d)}" data-cc-visual-key="${y(e)}">${ne(t.source??"",d)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${tt(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${y(e)}">${Es(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${tt(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${ne(t.source,t.language??"")}${i}</figure>`}case"diff":return rn(t,a.diffs??[]);case"tasks":{let i=t.items?.length?(a.tasks??[]).filter((d)=>t.items.includes(d.id)):a.tasks??[];return qs(t,i,n.now)}case"cards":return Xs(t,`${e}:${s}`,a.decisions??[],a.prs??[],a.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return tn(t,a.items??[]);case"progress":return en(t,a.items??[]);case"path":return sn(t,a.items??[],`${e}:${s}`);case"timeline":return an(t,a.moments??[]);case"run":return cn(t,a.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${y(e)}" data-preserve data-cc-custom-key="${y(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${y(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${y(e)}"></iframe></div>`}default:return""}}function Je(t,e,s,n,o=!1){let a=jo(t,e,s,n),i=y(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${a}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(o)return`<div class="cc-tab-inner cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${a}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${a}</section>`}let d=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,c=t.kind==="change"&&Qe(t),u=!o&&!c&&t.title?`<h2 class="cc-block-title">${y(t.title)}</h2>`:"",l=!o&&d?`<p class="cc-block-intro">${tt(t.text)}</p>`:"",p=`${u}${l}${a}`;if(o)return`<div class="cc-tab-inner" data-key="${y(e)}" data-cc-block="${i}">${p}</div>`;return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${p}</section>`}function Ho(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((o)=>o.b.kind==="change"?o.b.repo:void 0).filter((o)=>Boolean(o)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function ln(t,e){let s=[],n=new Set;for(let o=0;o<t.blocks.length;o++){let a=t.blocks[o],i=Oe(a,o);if(a.group){if(n.has(a.group))continue;n.add(a.group);let d=a.group,c=t.blocks.map((f,g)=>({b:f,idx:g,key:Oe(f,g)})).filter((f)=>f.b.group===d),u=`grp-${se(d)}`,l=Math.min(e.groupTabs.get(u)??0,c.length-1),p=c[l],m=c.map((f,g)=>{let b=Ho(f.b,c);return`<button type="button" role="tab" aria-selected="${g===l}" class="cc-tab${g===l?" on":""}" data-cc-tab="${y(u)}" data-index="${g}">${y(b)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${y(u)}" data-cc-group-key="${y(u)}" data-cc-group-len="${c.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${y(d)}</h2><div class="cc-tablist" role="tablist">${m}</div></div><div class="cc-tabpanel" role="tabpanel">${Je(p.b,p.key,p.idx,e,!0)}</div></section>`);continue}if(a.fold){let d=a.title||a.kind.replace(/_/g," "),c=a.text&&a.kind!=="text"&&a.kind!=="callout"&&a.kind!=="risk"&&a.kind!=="status"?`<span>${y(a.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${y(i)}"><summary><strong>${y(d)}</strong>${c}</summary><div class="cc-fold-body">${Je(a,i,o,e,!0)}</div></details>`);continue}s.push(Je(a,i,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${y(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${tt(t.summary)}</p>`:""}
    </header>
    ${t.glance?Bo(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Wo(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let o=0;o<s.length;o++){let a=s[o].id;if(a)n.set(a,o)}for(let o of e){let a=o.id?n.get(o.id):void 0;if(a!=null)s[a]=o;else{if(o.id)n.set(o.id,s.length);s.push(o)}}return s}var dn="[data-cc-arch-key], [data-smap], .smap, dialog.smap-dialog";class es extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=Ms,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#K(e)),this.#t.addEventListener("input",(e)=>this.#V(e)),this.#t.addEventListener("submit",(e)=>this.#Y(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#_(e),!0),this.addEventListener("keydown",(e)=>this.#Z(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,o]of Object.entries(t))s[n]={...s[n]??{},...o};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},o=ln(this.#s,n);if(ys(this.#h,o),this.#q(),this.#j(),this.#O(),this.#W(t),this.#H(e),this.#D(),this.#b)this.#F(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#H(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let o=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!o)continue;let a=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===o){if(o.dataset.archState=i.ready?"ready":"loading",i.digest!==a)i.digest=a,i.handle.update(n);continue}if(i)i.handle.destroy();o.dataset.archState="loading";let d=bs(o,n,{compact:!1}),c={host:o,handle:d,digest:a,ready:!1};this.#i.set(s,c),d.ready.then(()=>{if(this.#i.get(s)?.handle===d)c.ready=!0,o.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#W(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,o]of this.#d)if(!s.has(n))o.el.remove(),this.#d.delete(n);for(let{slotName:n,card:o}of t){let a=JSON.stringify(o),i=this.#d.get(n);if(i&&i.digest===a&&i.renderer===e)continue;let d=i?.el??document.createElement("div");if(d.className="cc-card-host",d.slot=n,d.dataset.ccCardHost=o.card??o.id,!i)this.appendChild(d);d.replaceChildren(),this.#d.set(n,{el:d,digest:a,renderer:e}),e(o,d)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#O());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),o=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,a=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",o>0)if(o>a*1.45){let i=Math.round(Math.min(o,Math.max(a*1.15,o*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(o)}px`}#O(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#P(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let o=t.querySelector(":scope > figcaption"),a=Array.from(t.childNodes).filter((d)=>d!==o);if(!a.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let d of a)n.appendChild(d);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),o)t.insertBefore(s,o);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#F(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:o}of t){let a=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!a)continue;a.dataset.ccVisualState="loading",Promise.resolve(e(a,n,o)).then(()=>{if(a.isConnected)this.#P(a)}).catch(()=>{}).finally(()=>{if(a.isConnected)a.dataset.ccVisualState="ready"})}}#D(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Oe(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let o=se(`${s.html??""}
${s.css??""}
${s.code??""}`),a=this.#l.get(e);if(!a||a.iframe!==n||a.digest!==o){let i={iframe:n,block:s,key:e,digest:o,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=$s(e,s)}else if(a.block=s,a.ready)this.#z(a)}}#z(t){let e=t.block.scope??"all",s=ts(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#z(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let o=Array.isArray(e.picks)?e.picks.filter((a)=>typeof a?.card==="string"&&typeof a?.label==="string"):[];if(o.length)this.#n("cc-answers",{picks:o,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let o=At(e.route);if(o)this.#n("cc-open",{route:o,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let o=e.closest("[data-cc-step]");if(o?.dataset.ccStep&&o.dataset.index!=null){this.#c.set(o.dataset.ccStep,Number(o.dataset.index)),this.#e();return}let a=e.closest("[data-cc-tab]");if(a?.dataset.ccTab&&a.dataset.index!=null){this.#x.set(a.dataset.ccTab,Number(a.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let d=e.closest("[data-cc-seek]");if(d?.dataset.ccSeek&&d.dataset.ccAt!=null){let u=d.dataset.ccSeek,l=Number(d.dataset.ccAt),p=this.#t.querySelector(`video[data-cc-video="${CSS.escape(u)}"]`);if(p&&Number.isFinite(l))p.currentTime=l,this.#L(u,l);return}let c=e.closest("[data-cc-zoom-src]");if(c?.dataset.ccZoomSrc){let u=de(c.dataset.ccZoomSrc);if(u){let l=c.dataset.ccZoomAlt??"",p=c.dataset.ccZoomCaption||l;this.#G(u,l,p)}return}}#G(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(d)=>{if(d.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let o=document.createElement("figure");o.className="cc-lightbox-figure";let a=document.createElement("img");if(a.className="cc-lightbox-img",a.src=t,a.alt=e,o.append(a),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,o.append(i)}this.#r.replaceChildren(n,o),this.#r.showModal()}#_(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#q(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),o=0;for(let a=0;a<n.length;a++)if(Number(n[a].dataset.ccAt??0)<=e+0.05)o=a;for(let a=0;a<n.length;a++){let i=a===o;n[a].classList.toggle("on",i),n[a].setAttribute("aria-pressed",String(i))}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let o=s.dataset.ccStepsLive==="1";if(o)t.add(n);let a=this.#k.has(n);if(!s.open||!o&&!a)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let o=this.#w;if(!o)return;let a=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:a}),this.#e();Promise.resolve().then(()=>o(t,e)).then((d)=>{if(this.#p.get(t)!==i)return;let c=Array.isArray(d)?{steps:d}:d;this.#a.set(t,{status:"loaded",steps:Wo(a,c.steps),next:c.next}),this.#e()}).catch((d)=>{if(this.#p.get(t)!==i)return;let c=d instanceof Error?d.message:String(d);this.#a.set(t,{status:"error",steps:a,error:c}),this.#e()})}#Y(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Q(t){if(this.#t.querySelector("dialog.smap-dialog[open]")||this.querySelector("dialog.smap-dialog[open]"))return!0;for(let s of t){if(s===this)break;if(s instanceof Element&&s.matches(dn))return!0}let e=this.#t.activeElement;if(!e&&document.activeElement&&document.activeElement!==this&&this.contains(document.activeElement))e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return Boolean(e?.closest(dn))}#Z(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;let e=t.composedPath();if(e.some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=Number(s.dataset.ccStoryLen??0),a=this.#c.get(n)??0;if(a<o-1)t.preventDefault(),this.#c.set(n,a+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=this.#c.get(n)??0;if(o>0)t.preventDefault(),this.#c.set(n,o-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,o=Number(s.dataset.ccGroupLen??0);if(o>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+o)%o;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){if(this.#Q(e))return;let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function hn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,es)}hn();export{hn as defineCcPage,es as CcPage};
