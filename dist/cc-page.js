var pn=String.raw`
  --smap-d-paper: #fbfaf5; --smap-d-ink: #1f2633; --smap-d-line: #e3e0d4;
  --wb-marker: #2453d4; --wb-marker-soft: rgba(36, 83, 212, .12);
  --wb-red: #c9302a; --wb-red-soft: rgba(201, 48, 42, .1);
  --wb-green: #1d8a4b; --wb-green-soft: rgba(29, 138, 75, .12);
  --wb-amber: #a86f12; --wb-amber-soft: rgba(214, 150, 20, .14); --wb-hl: #ffd84d;
  --wb-tint-blue: rgba(36, 83, 212, .18); --wb-tint-green: rgba(29, 138, 75, .2); --wb-tint-amber: rgba(214, 150, 20, .24);
  --wb-tint-red: rgba(201, 48, 42, .16); --wb-tint-grey: rgba(31, 38, 51, .14);
  --wb-sticky: #fff3a8; --wb-sticky-ink: #3b3417;
  --wb-shadow: 0 10px 30px rgba(31, 38, 51, .12), 0 2px 6px rgba(31, 38, 51, .08);`,ss=String.raw`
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
@media screen and (prefers-color-scheme: dark) { :root:not([data-theme="light"]):not([data-print]) .smap {${ss} } }
@media screen { :root[data-theme="dark"]:not([data-print]) .smap {${ss} } }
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
.smap.dialog.scroll-y > .smap-canvas { overflow-y: auto; touch-action: pan-y; scrollbar-width: none; }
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
`,ls={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},fn={...ls,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ds={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:13,weight:650,lh:16,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:13,weight:700,lh:16,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},mn={...ds,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},ns={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},gn={sketch:{ty:ls,glimpse:fn,ly:ns,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ds,glimpse:mn,ly:{...ns,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var bn={main:0,background:1,control:2},je=["Main path","Background","Control"],wn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},xn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},os={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},kn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},as=new Set(["service","worker","app"]),me=new Set(["store","log"]),yn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},Le={ok:"✓",fail:"✗",warn:"!",info:""},vn={ok:"ok",fail:"fail",pending:"wait"},ft=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),kt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},ge=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),yt=(t,e,s)=>Math.max(e,Math.min(s,t)),ct=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),Ee=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),ce=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),$n=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),Re=null,Te=new Map,ht=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Te.has(s))Re=Re||document.createElement("canvas").getContext("2d"),Re.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Te.set(s,Re.measureText(t).width);return Te.get(s)},Mn=(t,e,s)=>{if(ht(t,s)<=e)return[t];let n=[],o="";for(let a of t.split(/(?<=[/_.:-])/))for(let i of ht(a,s)>e?[...a]:[a])if(o&&ht(o+i,s)>e)n.push(o),o=i;else o+=i;if(o)n.push(o);return n},pt=(t,e,s)=>{let n=[],o="";for(let a of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>Mn(i,e,s))){let i=o?`${o} ${a}`:a;if(!o||ht(i,s)<=e)o=i;else n.push(o),o=a}if(o)n.push(o);return n},Sn=(t,e,s,n=!1)=>{let o=pt(t,e,s),a=e;if(!n&&o.length>2){let l=pt(t,e*1.3,s);if(l.length<o.length)o=l,a=e*1.3}if(o.length<2)return o;let i=Math.min(a,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((l)=>ht(l,s)))),d=a;while(d-i>2){let l=(i+d)/2;if(pt(t,l,s).length<=o.length)d=l;else i=l}return pt(t,d,s)},hs=0,Fe=new Set,be=!1,He=()=>be||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,is=!1,Ln=()=>{if(is)return;is=!0;let t=()=>{for(let e of Fe)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{be=!0,t()}),addEventListener("afterprint",()=>{be=!1,t()})},We=null,En=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},Rn=()=>{if(!We){let t=En().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));We=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Te.clear(),hs+=1})}return We},Tn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=un,(s?e:document.head).append(n)},Cn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Bn=()=>{let t=(n,o)=>{let a=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",o.fill||"none"),i.setAttribute("stroke",o.stroke||"#000"),i.setAttribute("stroke-width",o.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),o.strokeLineDash)i.setAttribute("stroke-dasharray",o.strokeLineDash.join(" "));return a.append(i),a},e=(n,o)=>`M ${n.map(([a,i])=>`${a} ${i}`).join(" L ")}${o?" Z":""}`,s=(n,o,a,i)=>`M ${n-a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n+a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n-a/2} ${o} Z`;return{line:(n,o,a,i,d)=>t(`M ${n} ${o} L ${a} ${i}`,d),linearPath:(n,o)=>t(e(n,!1),o),polygon:(n,o)=>t(e(n,!0),o),path:(n,o)=>t(n,o),circle:(n,o,a,i)=>t(s(n,o,a,a),i),ellipse:(n,o,a,i,d)=>t(s(n,o,a,i),d),rectangle:(n,o,a,i,d)=>{let l=Math.max(0,Math.min(8,a/4,i/4));return t(`M ${n+l} ${o} H ${n+a-l} Q ${n+a} ${o} ${n+a} ${o+l} V ${o+i-l} Q ${n+a} ${o+i} ${n+a-l} ${o+i} H ${n+l} Q ${n} ${o+i} ${n} ${o+i-l} V ${o+l} Q ${n} ${o} ${n+l} ${o} Z`,d)}}};function rs(t,e,s,n){let o=Object.entries(t),a=n||[],i=(f,p,h,r,b,k)=>{let L=Math.min(f,h),$=Math.max(f,h),T=Math.min(p,r),A=Math.max(p,r);return $>b.x-k&&L<b.x+b.w+k&&A>b.y-k&&T<b.y+b.h+k},d=(f,p,h)=>{for(let r=0;r<f.length-1;r++){let[b,k]=f[r],[L,$]=f[r+1];for(let[T,A]of o){if(T===p&&r===0||T===h&&r===f.length-2)continue;if(i(b,k,L,$,A,7))return!0}}return!1},l=(f)=>f.slice(1).reduce((p,h,r)=>p+Math.abs(h[0]-f[r][0])+Math.abs(h[1]-f[r][1]),0),m=(f,p)=>{let h=0;for(let r=0;r<f.length-1;r++){let[b,k]=f[r],[L,$]=f[r+1];for(let T of p)for(let A=0;A<T.length-1;A++){let[z,x]=T[A],[w,v]=T[A+1],R=k===$;if(R===(x===v)){if(R&&Math.abs(k-x)<6&&Math.min(b,L)<Math.max(z,w)&&Math.min(z,w)<Math.max(b,L))h+=2;if(!R&&Math.abs(b-z)<6&&Math.min(k,$)<Math.max(x,v)&&Math.min(x,v)<Math.max(k,$))h+=2;continue}let[P,H,D]=R?[b,L,k]:[z,w,x],[N,Y,j]=R?[z,x,v]:[b,k,$];if(N>Math.min(P,H)&&N<Math.max(P,H)&&D>Math.min(Y,j)&&D<Math.max(Y,j))h+=1}}return h},c=(f,p)=>{let h=t[f],r=t[p],b=[],k=h.x+h.w/2,L=h.y+h.h/2,$=r.x+r.w/2,T=r.y+r.h/2,A=Math.max(h.y,r.y),z=Math.min(h.y+h.h,r.y+r.h);if(z-A>=22){let j=(A+z)/2;if(h.x+h.w<=r.x)b.push({pts:[[h.x+h.w,j],[r.x,j]],straight:!0});else if(r.x+r.w<=h.x)b.push({pts:[[h.x,j],[r.x+r.w,j]],straight:!0})}let x=Math.max(h.x,r.x),w=Math.min(h.x+h.w,r.x+r.w);if(w-x>=22){let j=(x+w)/2;if(h.y+h.h<=r.y)b.push({pts:[[j,h.y+h.h],[j,r.y]],straight:!0});else if(r.y+r.h<=h.y)b.push({pts:[[j,h.y],[j,r.y+r.h]],straight:!0})}let v=yt(T,h.y+14,h.y+h.h-14),R=yt(L,r.y+14,r.y+r.h-14),O=yt($,h.x+14,h.x+h.w-14),P=yt(k,r.x+14,r.x+r.w-14),H=(j,tt)=>tt>j.x+j.w?j.x+j.w:j.x,D=(j,tt)=>tt>j.y+j.h?j.y+j.h:j.y,N=(j,tt)=>tt>=j.x+j.w||tt<=j.x,Y=(j,tt)=>tt>=j.y+j.h||tt<=j.y;if(Y(r,v)&&N(h,P))b.push({pts:[[H(h,P),v],[P,v],[P,D(r,v)]]});if(N(r,O)&&Y(h,R))b.push({pts:[[O,D(h,R)],[O,R],[H(r,O),R]]});for(let j of e){if(!N(h,j)||!N(r,j))continue;if(Math.abs(v-R)<1)b.push({pts:[[H(h,j),v],[H(r,j),R]],straight:!0,via:!0});else b.push({pts:[[H(h,j),v],[j,v],[j,R],[H(r,j),R]],gut:["v",j]})}for(let j of s){if(!Y(h,j)||!Y(r,j))continue;if(Math.abs(O-P)<1)continue;b.push({pts:[[O,D(h,j)],[O,j],[P,j],[P,D(r,j)]],gut:["h",j]})}return b},u=(f,p,h)=>{let r=0;for(let b=0;b<f.length-1;b++){let[k,L]=f[b],[$,T]=f[b+1];for(let[A,z]of o){if(A===p&&b===0||A===h&&b===f.length-2)continue;if(i(k,L,$,T,z,7))r+=1}}return r},g=(f,p)=>{let h=t[f],r=t[p],b=h.y+h.h/2,k=r.y+r.h/2,L=h.x+h.w/2,$=r.x+r.w/2,T=(v,R)=>R>=v.x+v.w||R<=v.x,A=(v,R)=>R>=v.y+v.h||R<=v.y,z=(v,R)=>R>v.x+v.w?v.x+v.w:v.x,x=(v,R)=>R>v.y+v.h?v.y+v.h:v.y,w=[];for(let v of s){for(let R of e){if(!T(h,R))continue;for(let O of e){if(!T(r,O))continue;w.push({pts:[[z(h,R),b],[R,b],[R,v],[O,v],[O,k],[z(r,O),k]]})}if(A(r,v))w.push({pts:[[z(h,R),b],[R,b],[R,v],[$,v],[$,x(r,v)]]})}if(A(h,v)){for(let R of e)if(T(r,R))w.push({pts:[[L,x(h,v)],[L,v],[R,v],[R,k],[z(r,R),k]]})}}return w.map((v)=>({...v,pts:v.pts.filter((R,O,P)=>O===0||R[0]!==P[O-1][0]||R[1]!==P[O-1][1])}))};return(f,p,h,r=null,b=200)=>{let k=null,L=($)=>l($.pts)+($.pts.length-2)*48+m($.pts,h)*36+a.reduce((T,A)=>T+$.pts.slice(1).filter((z,x)=>i($.pts[x][0],$.pts[x][1],z[0],z[1],A,2)).length,0)*400+(r!=null&&$.gut?.[0]==="v"&&Math.abs($.gut[1]-r)>1?b:0);for(let $ of[...c(f,p),...g(f,p)]){if($.via)continue;if(d($.pts,f,p))continue;let T=L($);if(!k||T<k.score)k={...$,score:T}}if(k)return k;for(let $ of[...c(f,p),...g(f,p)]){if($.via)continue;let T=u($.pts,f,p)*2000+L($);if(!k||T<k.score)k={...$,score:T,loose:!0}}return k}}function cs(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[o,a]=s.gut,[i,d]=[s.pts[n],s.pts[n+1]],l=o==="v"?Math.min(i[1],d[1]):Math.min(i[0],d[0]),m=o==="v"?Math.max(i[1],d[1]):Math.max(i[0],d[0]),c=`${o}${Math.round(a)}`;if(!e.has(c))e.set(c,[]);e.get(c).push({r:s,kind:o,lo:l,hi:m})});for(let s of e.values()){let n=[];for(let o of s){let a=0;for(let d of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((l)=>l.off===d&&l.lo<o.hi+14&&o.lo<l.hi+14)){a=d;break}n.push({off:a,lo:o.lo,hi:o.hi});let i=o.kind==="v"?0:1;o.r.pts[1][i]+=a,o.r.pts[2][i]+=a}}}function Pe(t,e=null,s=!1){let n=t.map((h)=>({...h})),o=[],a=(h)=>e?Math.max(0,e.x0-h.x)+Math.max(0,h.x+h.w-e.x1):0,i=(h)=>s&&h>0?1e4+h*20:h*8,d=(h,[[r,b],[k,L]])=>{let $=Math.ceil(Math.hypot(k-r,L-b)/3);for(let T=0;T<=$;T++){let A=r+(k-r)*T/$,z=b+(L-b)*T/$;if(A>h.x&&A<h.x+h.w&&z>h.y&&z<h.y+h.h)return!0}return!1},l=(h)=>n.every((r)=>!(h.x<r.x+r.w&&r.x<h.x+h.w&&h.y<r.y+r.h&&r.y<h.y+h.h))&&!o.some((r)=>d(h,r)),m=(h,r)=>{for(let b=0;b<h.length-1;b++){let[k,L]=h[b],[$,T]=h[b+1];if(Math.max(k,$)>r.x&&Math.min(k,$)<r.x+r.w&&Math.max(L,T)>r.y&&Math.min(L,T)<r.y+r.h)return!0}return!1},c=(h,r,b)=>[[yt(r,h.x,h.x+h.w),yt(b,h.y,h.y+h.h)],[r,b]],u=(h,[r,b],[k,L])=>{let $=(k-r)**2+(L-b)**2,T=$?yt(((h.x+h.w/2-r)*(k-r)+(h.y+h.h/2-b)*(L-b))/$,0.15,0.85):0.5;return c(h,r+(k-r)*T,b+(L-b)*T)},g=([[h,r],[b,k]])=>{let L=Math.ceil(Math.hypot(b-h,k-r)/4);for(let $=1;$<L;$++){let T=h+(b-h)*$/L,A=r+(k-r)*$/L;if(n.some((z)=>T>z.x&&T<z.x+z.w&&A>z.y&&A<z.y+z.h))return!0}return!1},f=(h,r,b,k,L,$,T,A)=>{let z=(w,v)=>{if(!l(w))return null;let R=k.filter((D)=>m(D,w)).length,O=T?T(w):null;if(L&&(L==="clear"&&R||!O))return null;let P=O?k.filter((D)=>D!==A&&m(D,{x:Math.min(O[0][0],O[1][0]),y:Math.min(O[0][1],O[1][1]),w:Math.max(1,Math.abs(O[1][0]-O[0][0])),h:Math.max(1,Math.abs(O[1][1]-O[0][1]))})).length:0,H=a(w);return{r:w,cost:R,ox:H,lc:P,score:R*4000+i(H)+P*14+v*0.4}},x=null;for(let w=30;w<=($||520);w+=14){let v=null;for(let R=0;R<24;R++){let O=R/24*Math.PI*2,P=z({x:r+Math.cos(O)*w-h.w/2,y:b+Math.sin(O)*w-h.h/2,w:h.w,h:h.h},w);if(P&&(!v||P.score<v.score))v=P}if(v){if(!x||v.score<x.score)x=v;if(!v.cost&&!v.ox&&!v.lc)return v.r}}if(s&&e&&e.x1-h.w>=e.x0&&(!x||x.cost||x.ox)){let w=e.x0,v=e.x1-h.w,R=[],O=(N)=>{let Y=yt(N,w,v);if(!R.some((j)=>Math.abs(j-Y)<4))R.push(Y)};for(let N of[r-h.w/2,r-h.w-5,r+5,w,v])O(N);for(let N=w+20;N<v;N+=24)O(N);let P=$||520,H=A?.length?Math.min(...A.map((N)=>N[1])):b,D=A?.length?Math.max(...A.map((N)=>N[1])):b;for(let N of n)for(let Y of[N.y+N.h+0.5,N.y-h.h-0.5]){let j=Y+h.h/2;if(j<H-P||j>D+P)continue;for(let tt of R){let ut=z({x:tt,y:Y,w:h.w,h:h.h},Math.hypot(tt+h.w/2-r,j-b));if(ut&&(!x||ut.score<x.score))x=ut}}}return x?x.r:null},p=(h,r,b,k)=>{let L=[];for(let N=0;N<r.length-1;N++)L.push([r[N],r[N+1],Math.abs(r[N+1][0]-r[N][0])+Math.abs(r[N+1][1]-r[N][1])]);L.sort((N,Y)=>Y[2]-N[2]);let $=null;if(L.forEach(([N,Y,j],tt)=>{if(j<10)return;let ut=Math.abs(N[1]-Y[1])<Math.abs(N[0]-Y[0]),Rt=Math.min(90,Math.ceil(j/(s?8:12))),$t=e&&!ut&&j>(s?40:120)?Array.from({length:Rt},(at,Mt)=>(Mt+0.5)/Rt):[0.5,0.38,0.62,0.26,0.74,0.14,0.86],rt=e?s?[5,11,18,26,36,48,62]:[5,13,24,38,52,68]:[5,13,24,38];for(let at of $t){let Mt=N[0]+(Y[0]-N[0])*at,St=N[1]+(Y[1]-N[1])*at,Ht=s&&e?yt(Mt-h.w/2,e.x0,Math.max(e.x0,e.x1-h.w)):Mt-h.w/2;for(let lt of rt){let _t=ut?[[Mt-h.w/2,St-h.h-lt],[Mt-h.w/2,St+lt],...Ht!==Mt-h.w/2?[[Ht,St-h.h-lt],[Ht,St+lt]]:[]]:[[Mt+lt,St-h.h/2],[Mt-h.w-lt,St-h.h/2]];for(let[oe,Wt]of _t){let Pt={x:oe,y:Wt,w:h.w,h:h.h};if(!l(Pt))continue;let Ct=b.filter((Dt)=>m(Dt,Pt)).length,Ft=a(Pt),Gt=Math.abs(at-0.5)*30+lt*1.1+tt*8+Ct*4000+i(Ft);if(!$||Gt<$.cost)$={r:Pt,cost:Gt,n:Ct,ox:Ft}}}}}),$&&!$.n&&!$.ox)return n.push($.r),{r:$.r,leader:null};let[T,A]=L[0]||[r[0],r[r.length-1]],z=(T[0]+A[0])/2,x=(T[1]+A[1])/2,w=k?(N)=>u(N,T,A):(N)=>c(N,z,x),v=(N)=>L.flatMap(([Y,j])=>[0.5,0.3,0.7,0.15,0.85].map((tt)=>c(N,Y[0]+(j[0]-Y[0])*tt,Y[1]+(j[1]-Y[1])*tt))).find((Y)=>!g(Y))||null,R=(N)=>{let Y=w(N);return g(Y)?v(N):Y},O=f(h,z,x,b,"clear",e?360:140,R,r);if($&&!$.n&&!(s&&$.ox)&&(!O||a(O)>=$.ox))return n.push($.r),{r:$.r,leader:null};let P=(s?O&&!a(O):O)?O:f(h,z,x,b,"clear",520,R,r);if(s&&$&&!$.ox&&(!P||a(P)>0))return n.push($.r),{r:$.r,leader:null};if($&&!P)return n.push($.r),{r:$.r,leader:null};let H=(s&&P&&a(P)?null:P)||f(h,z,x,b,"tied",520,R,r)||(s?P:null)||f(h,z,x,b,null,520,null,r);if(!H)return null;let D=R(H);if(n.push(H),D)o.push(D);return{r:H,leader:D}};return p.around=(h,r,b,k)=>{let L=[],$=(v)=>s&&e?yt(v,e.x0,Math.max(e.x0,e.x1-h.w)):v;for(let v of[12,26,44])L.push([r.x+r.w+v,r.y+r.h-h.h+8],[r.x+r.w+v,r.y-4],[$(r.x+r.w-h.w+20),r.y+r.h+v],[$(r.x),r.y+r.h+v],[$(r.x+r.w-h.w),r.y-h.h-v],...s?[[$(r.x),r.y-h.h-v]]:[],[r.x-h.w-v,r.y+r.h-h.h],[r.x-h.w-v,r.y]);let T=(v)=>k?Math.max(0,k.x-v.x)+Math.max(0,v.x+v.w-k.x-k.w)+Math.max(0,k.y-v.y)+Math.max(0,v.y+v.h-k.y-k.h):0,A=(v)=>b.filter((R)=>m(R,v)).length,z=null,x=null;if(L.forEach(([v,R],O)=>{let P={x:v,y:R,w:h.w,h:h.h};if(!l(P))return;let H=A(P),D=a(P),N=O+H*4000+T(P)*0.6+i(D);if(!z||N<z.cost)z={r:P,cost:N,n:H,ox:D};if(!H&&(!x||D<x.ox))x={r:P,n:0,ox:D}}),z&&(z.n||z.ox)){let v=r.x+r.w/2,R=r.y+r.h/2;for(let O of[!1,!0]){let P=O&&z.n?x:null;for(let H=30;H<=260&&(z.n||z.ox&&!O);H+=14)for(let D=0;D<24;D++){let N=D/24*Math.PI*2,Y={x:v+Math.cos(N)*H-h.w/2,y:R+Math.sin(N)*H-h.h/2,w:h.w,h:h.h};if(!l(Y)||A(Y)||!O&&T(Y))continue;let j=a(Y);if(!e||!j){z={r:Y,n:0,ox:0},P=null;break}if(O&&z.n&&(!P||j<P.ox))P={r:Y,n:0,ox:j}}if(P)z=P}}let w=z?z.r:f(h,r.x+r.w/2,r.y+r.h/2,b);if(w)n.push(w);return w},p.add=(h)=>n.push(h),p.free=l,p}var fe=(t,e)=>{let s=t.slice(1).map((n,o)=>{let a=t[o],i=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]);return{h:i,off:e*(i?Math.sign(n[0]-a[0]):Math.sign(n[1]-a[1]))}});return t.map(([n,o],a)=>{let i=n,d=o;for(let l of a===0?[s[0]]:a===t.length-1?[s[s.length-1]]:[s[a-1],s[a]])if(l.h)d=o+l.off;else i=n-l.off;return[i,d]})};function Ne(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],o=t.links||[],a=t.stories||[],i=t.path&&t.path.steps||[],d={},l={},m=(r,b)=>{if(Object.hasOwn(d,r))s.push(`id "${r}" is used twice; ids are unique across groups, blocks, parts and stories`);else d[r]=b};for(let r of n)m(r.id,"group");for(let r of t.blocks){m(r.id,"block"),l[r.id]=r.id;for(let b of r.parts||[])m(b.id,"part"),l[b.id]=r.id}for(let r of a)m(r.id,"story");let c=ge(n);for(let r of n)if((r.kind||"zone")==="process"){if(!r.in)s.push(`group "${r.id}": a process group needs "in" naming the machine group it runs on`);else if(!c[r.in]||c[r.in].kind!=="machine")s.push(`group "${r.id}": "in" names "${r.in}", which is not a machine group`)}else if(r.in)s.push(`group "${r.id}": only a process group takes "in"`);let u=(r,b,k)=>{if(d[k]!=="block"&&d[k]!=="part")s.push(`${r}: "${b}" names "${k}", which is not a block or part`)};for(let r of t.blocks){if(r.group&&d[r.group]!=="group")s.push(`block "${r.id}": "group" names "${r.group}", which is not a group`);let b=me.has(r.kind);if(b&&!r.medium)s.push(`block "${r.id}": a ${r.kind} block needs a "medium"`);if(!b){for(let k of["medium","tag","contents"])if(r[k]!=null)s.push(`block "${r.id}": only store and log blocks take "${k}"`)}for(let k of r.parts||[]){if(k.shape==="store"&&!k.medium)s.push(`part "${k.id}": a store part needs a "medium"`);if(k.shape!=="store"){for(let L of["medium","tag"])if(k[L]!=null)s.push(`part "${k.id}": only a store part takes "${L}"`)}}}o.forEach((r,b)=>{if(u(`link ${b+1}`,"from",r.from),u(`link ${b+1}`,"to",r.to),r.from===r.to)s.push(`link ${b+1}: joins "${r.from}" to itself`);else if(l[r.from]&&l[r.from]===l[r.to]&&(r.from===l[r.from]||r.to===l[r.to]))s.push(`link ${b+1}: joins block "${l[r.from]}" to one of its own parts`)}),i.forEach((r,b)=>{if(u(`path step ${b+1}`,"from",r.from),u(`path step ${b+1}`,"to",r.to),r.waitsFor!=null&&!(Number.isInteger(r.waitsFor)&&r.waitsFor>=1&&r.waitsFor<=b))s.push(`path step ${b+1}: "waitsFor" is ${r.waitsFor}, which is not an earlier step`);else if(r.waitsFor!=null&&l[r.from]&&l[r.from]===l[r.to])s.push(`path step ${b+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${l[r.from]}"`);if(r.mark!=null)s.push(`path step ${b+1}: "mark" belongs only on story steps`)});let g=new Set;for(let r of a){if(g.has(r.label))s.push(`story label "${r.label}" is used twice`);g.add(r.label),(r.steps||[]).forEach((b,k)=>{if(u(`story "${r.id}" step ${k+1}`,"from",b.from),u(`story "${r.id}" step ${k+1}`,"to",b.to),b.waitsFor!=null)s.push(`story "${r.id}" step ${k+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((r,b)=>{if(r.link==null){u(`note ${b+1}`,"on",r.on);return}if(r.on!=null)s.push(`note ${b+1}: give "on" or "link", not both`);if(u(`note ${b+1}`,"link.from",r.link.from),u(`note ${b+1}`,"link.to",r.link.to),!o.some((k)=>k.from===r.link.from&&k.to===r.link.to||k.from===r.link.to&&k.to===r.link.from))s.push(`note ${b+1}: no link joins "${r.link.from}" and "${r.link.to}"`)});let f=t.start||{};if(f.story!=null&&d[f.story]!=="story")s.push(`start: "story" names "${f.story}", which is not a story`);if(f.block!=null){let r=t.blocks.find((b)=>b.id===f.block);if(!r)s.push(`start: "block" names "${f.block}", which is not a block`);else if(!(r.parts||[]).length&&!(r.contents||[]).length)s.push(`start: block "${r.id}" has no parts to open`)}if(e.derived)return s;let p=new Set([...o,...i,...a.flatMap((r)=>r.steps||[])].flatMap((r)=>[r.from,r.to]));for(let r of t.blocks)for(let b of r.parts||[])if(!p.has(b.id))s.push(`part "${b.id}" in block "${r.id}" is in no link or step`);let h=new Set(o.filter((r)=>l[r.from]&&l[r.to]&&l[r.from]!==l[r.to]).map((r)=>`${[l[r.from],l[r.to]].sort().join("|")}|${r.style||"sync"}`));if(h.size>12)s.push(`the links roll up to ${h.size} arrows between blocks; keep it to 12`);return s}function An(t){let e={};for(let b of t.blocks){e[b.id]=b.id;for(let k of b.parts||[])e[k.id]=b.id}let s={},n=[],o=t.blocks.map((b,k)=>{let L=me.has(b.kind),$=b.parts||[],T=[];if(L||!$.length)s[b.id]={id:b.id,label:b.name,type:L?"store":b.kind==="actor"?"actor":"component",status:b.status||"live",what:b.about||"",medium:b.medium,tag:b.tag,holds:b.contents||[],badges:[]},T.push(b.id);for(let A of $)s[A.id]={id:A.id,label:A.name,type:A.shape==="store"?"store":"component",status:A.status||"live",what:A.about||"",medium:A.medium,tag:A.tag,holds:[],badges:A.badges||[]},n.push({part:A.id,shape:A.shape,role:A.role}),T.push(A.id);return{id:b.id,kind:b.kind,name:b.name,role:b.role,what:b.about||"",frame:b.group||null,members:T,medium:b.medium,tag:b.tag,status:b.status||"live",critical:!!b.critical,badges:b.badges||[],lane:b.lane||null,open:$.length>0||(b.contents||[]).length>0,index:k}}),a=ge(t.blocks),i=(b)=>{if(s[b])return b;let k=a[b].parts;return(k.find((L)=>L.shape!=="store")||k[0]).id},d={},l=[];(t.links||[]).forEach((b,k)=>{let L=b.style||"sync",$={id:`l${k}`,src:b.from,dst:b.to,from:i(b.from),to:i(b.to),label:b.label||"",kind:L,mode:L==="sync"||L==="control"?"sync":"async",critical:!1,hidden:!!b.hidden};d[$.id]=$;let T=e[b.from],A=e[b.to];if(T===A)return;let z=`${[T,A].sort().join("|")}|${L}`,x=l.find((w)=>w.key===z);if(!x)x={key:z,from:T,to:A,kind:L,label:"",flows:[],hidden:!0},l.push(x);if(!x.label)x.label=$.label;x.flows.push($.id),x.hidden=x.hidden&&$.hidden});let m=Object.values(d),c=(b)=>{let k=e[b.from],L=e[b.to],$=m.filter((T)=>T.src===b.from&&T.dst===b.to||T.src===b.to&&T.dst===b.from);if(!$.length&&k!==L){if($=m.filter((T)=>e[T.src]===k&&e[T.dst]===L),!$.length)$=m.filter((T)=>e[T.src]===L&&e[T.dst]===k)}return{from:k,to:L,at:[b.from,b.to],say:b.say,flows:$.map((T)=>T.id)}},u=t.path||{title:"",steps:[]},g={title:u.title,steps:u.steps.map((b)=>({...c(b),waitsFor:b.waitsFor||null}))};for(let b of g.steps)for(let k of b.flows)d[k].critical=!0;let f=(t.stories||[]).map((b)=>({id:b.id,label:b.label,title:b.title||b.label,tone:b.tone||null,steps:b.steps.map((k)=>({...c(k),stop:k.mark==="stop",risk:k.mark==="risk"}))})),p=(b)=>{let k=new Map;return b.forEach((L,$)=>{for(let T of L.flows)if(!k.has(T))k.set(T,$+1)}),k},h={"":p(g.steps)};for(let b of f)h[b.id]=p(b.steps);let r=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((b)=>({id:b.id,scope:b.kind||"zone",label:b.label,parent:b.in||null})),blocks:o,parts:n,items:s,owner:e,flows:d,links:l.map(({key:b,...k})=>k),spine:g,paths:f,walks:h,callouts:(t.notes||[]).map((b)=>b.link?{block:null,link:[b.link.from,b.link.to],text:b.text,source:null}:{block:e[b.on],text:b.text,source:b.on}),lanes:[r.main||je[0],r.background||je[1],r.control||je[2]],start:t.start||null}}var On=0;class De{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=gn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++On,this.st={layout:null,stack:!1,cols:0,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Bn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((o)=>{this.markReady=o}),this.interactions(),Fe.add(this),Ln(),this.ro=new ResizeObserver(()=>{let o=this.canvas.getBoundingClientRect(),a=`${Math.round(o.width)}x${s.dialog?Math.round(o.height):0}`;if(a===this.sized)return;this.sized=a,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),Rn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.canvas.scrollTop=0,this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=ge(t.blocks),this.F=ge(t.frames),this.P=ge(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return vn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(me.has(t.kind))return os[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return me.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=kn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(ht(t.name,this.ty.name)+e.g,this.o.compact?0:ht(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>ht(s,this.ty.name)))+e.g+e.l+e.r+4}blockFooter(t,e){if(this.o.compact)return{pills:[],logOff:null,h:this.unbuilt(t)?26:0};let s=this.tagOf(t),n=[...s?[{text:s,cls:"",w:this.pillW(s)}]:[],...this.unbuilt(t)?[{text:t.status,cls:"warn",w:this.pillW(t.status)}]:[]],o=[];for(let m of n){let c=o[o.length-1];if(c&&c.w+6+m.w<=e)c.items.push({...m,dx:c.w+6}),c.w+=6+m.w;else o.push({w:m.w,items:[{...m,dx:0}]})}let a=t.kind==="log";if(!o.length)return{pills:[],logOff:a?15:null,h:a?26:0};let i=o.flatMap((m,c)=>m.items.map((u)=>({text:u.text,cls:u.cls,dx:u.dx,off:19+(o.length-1-c)*22}))),d=26+(o.length-1)*22;if(!a||o[o.length-1].w+8+68<=e)return{pills:i,logOff:a?15:null,h:d};let l=34+(o.length-1)*22;return{pills:i,logOff:l,h:l+8}}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,o=pt(t.name,n-s.g,this.ty.name),a=this.o.compact?[]:pt(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.blockFooter(t,n),d=this.o.compact?[]:this.stripOf(t),l=this.o.compact?[]:this.heapOf(t).map((c)=>{let u=this.shapeOf(c);return{m:c,lines:pt(u&&u.role?u.role:this.labelOf(c),e-76,this.T.heap)}}),m=l.reduce((c,u)=>c+Math.max(46,u.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:o,role:a,foot:i,strip:d,heaps:l,h:s.t+o.length*this.ty.name.lh+4+a.length*this.T.role.lh+(d.length?44:0)+(m?m+6:0)+i.h+s.b}}heapOf(t){return as.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!as.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,o)=>o===e.path.findIndex((a)=>e.depth[a]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((o,a)=>{if(o.from===o.to){s.push(a);return}let i=this.linkFor(o.from,o.to,!0);if(i>=0){(e[i]=e[i]||[]).push(a);return}let d=this.linkFor(o.to,o.from,!0);if(d>=0){n.push({i:a,link:d});return}s.push(a)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,o=(i,d)=>{let l=n.map((m,c)=>m.from===i&&m.to===d?c:-1).filter((m)=>m>=0);return l.find((m)=>n[m].kind==="sync")??l[0]??-1},a=o(t,e);return a>=0||s?a:o(e,t)}rowsOf(t,e,s,n=!1){let o=this.frameW(),a=n||!s&&this.st.stack&&o>0&&o<460,i=s||(a?Math.min(this.L.labelW,92):this.L.labelW),d=t.map((l)=>{let m=l.text?Sn(l.text,i,e,a):[],c=(m.length?Math.max(...m.map((u)=>ht(u,e))):0)+(l.n!=null?28:0);return{...l,lines:m,w:c,h:Math.max(l.n!=null?22:0,m.length*e.lh)}});return{rows:d,w:Math.max(...d.map((l)=>l.w))+8,h:d.reduce((l,m)=>l+m.h,0)+(d.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((M,C)=>{for(let E of[M.from,M.to])if(!Object.hasOwn(n,E))n[E]=C});let o={};t.links.forEach((M,C)=>{for(let E of[M.from,M.to])if(!Object.hasOwn(o,E))o[E]=C});let a=new Set(Object.keys(n)),i=t.spine.steps.length>0,d=(M)=>t.links.filter((C)=>C.from===M||C.to===M).map((C)=>C.from===M?C.to:C.from),l={};for(let M of t.blocks){let C=t.links.filter((E)=>E.from===M.id||E.to===M.id);if(M.lane)l[M.id]=bn[M.lane];else if(a.has(M.id)||C.some((E)=>E.kind==="sync"&&a.has(E.from===M.id?E.to:E.from)))l[M.id]=0;else if(C.length&&C.every((E)=>E.kind==="control")||M.medium==="keys")l[M.id]=2;else l[M.id]=i?1:0}let m=(M)=>{let C=M.frame&&this.F[M.frame];return!C?null:C.scope==="process"?C.parent:C.id},c=[],u=null;for(let M of t.blocks){let C=m(M);if(!C){if(!u)u={id:null,list:[]},c.push(u);u.list.push(M);continue}u=null;let E=c.find((B)=>B.id===C);if(!E)E={id:C,list:[]},c.push(E);E.list.push(M)}let g=(M)=>Math.min(99,...M.map((C)=>n[C.id]??99)),f=!e&&this.st.cols>0?this.st.cols:0,p={},h={},r=0,b=0;for(let M of c){let C=M.id&&this.F[M.id],E=C&&C.scope==="machine"?[...t.frames.filter((U)=>U.scope==="process"&&U.parent===C.id).map((U,X)=>({list:M.list.filter((q)=>q.frame===U.id),i:X})).filter((U)=>U.list.length).sort((U,X)=>g(U.list)-g(X.list)||U.i-X.i).map((U)=>U.list),M.list.filter((U)=>U.frame===C.id)].filter((U)=>U.length):[M.list],B=[],I=0;for(let U of E){let X={},q=new Set;for(let W of[0,1,2]){let V=0;for(let Z of U.filter((nt)=>l[nt.id]===W)){let nt=d(Z.id).filter((Tt)=>Object.hasOwn(X,Tt)).map((Tt)=>X[Tt]),wt=W===0||!nt.length?V:Math.min(...nt),Lt=wt;for(let Tt=0;Tt<99;Tt++){let ee=[wt+Tt,wt-Tt].find((es)=>es>=0&&!q.has(`${W},${es}`));if(ee!=null){Lt=ee;break}}q.add(`${W},${Lt}`),X[Z.id]=Lt,V=Lt+1}}let G=Math.max(...Object.values(X))+1;B.push({list:U,rel:X,off:I,width:G}),I+=G}if(f&&M.id&&r>0&&r+I>f)b+=1,r=0;for(let{list:U,rel:X,off:q}of B)for(let G of U){let W=r+q+X[G.id];if(f&&!M.id)h[G.id]=b+Math.floor(W/f),p[G.id]=W%f;else h[G.id]=b,p[G.id]=W}if(f&&!M.id)b+=Math.floor((r+I)/f),r=(r+I)%f;else r+=I}let k={};for(let M of t.blocks)k[M.id]=e?[l[M.id]&&!this.st.stack?1:0,p[M.id]]:[p[M.id],(h[M.id]||0)*3+l[M.id]];let L=(M)=>{let C=[...new Set(t.blocks.map((E)=>k[E.id][M]))].sort((E,B)=>E-B);return Object.fromEntries(C.map((E,B)=>[E,B]))},$=L(0),T=L(1),A={},z={};for(let M of t.blocks)A[M.id]=$[k[M.id][0]],z[M.id]=T[k[M.id][1]];let x=Object.keys($).length,w=Object.keys(T).length,v=Object.fromEntries(Object.entries(T).map(([M,C])=>[C,Number(M)])),R=Object.fromEntries(Object.entries($).map(([M,C])=>[C,Number(M)])),O=(M)=>[l[M],n[M]??99,o[M]??99,this.K[M].index],P=(M,C)=>{let E=O(M),B=O(C);for(let I=0;I<E.length;I++)if(E[I]!==B[I])return E[I]-B[I];return 0},H={};for(let M of t.blocks)(H[`${A[M.id]},${z[M.id]}`]=H[`${A[M.id]},${z[M.id]}`]||[]).push(M.id);for(let M of Object.keys(H))H[M].sort(P);let D=Array(x).fill(e?this.L.phone:this.L.minW);for(let M of t.blocks)D[A[M.id]]=Math.max(D[A[M.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(M))),Math.ceil(this.wordW(M)));let N={},Y={};for(let M of t.blocks)N[M.id]=this.blockText(M,D[A[M.id]]),Y[M.id]=N[M.id].h;this.SM=this.spineMap();let j=(M,C)=>{let E=null;return t.links.forEach((B,I)=>{if(B.from===M&&B.to===C||B.from===C&&B.to===M){let U=this.linkLabel(I);if(U)E=!E||U.w>E.w?U:E}}),E},tt=(M,C)=>{let E=null;for(let B of this.SM.rails){let I=t.links[B.link];if(I.from===M&&I.to===C||I.from===C&&I.to===M){let U=this.rowsOf([{n:B.i,text:t.spine.steps[B.i].say,tone:"marker"}],this.T.step);E=!E||U.w>E.w?U:E}}return E},[ut,Rt]=e?this.L.phoneGutter:this.L.gutter,$t=Array(Math.max(0,x-1)).fill(ut),rt=Array(Math.max(0,w-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),at={},Mt=(M)=>{let C=M.frame&&this.F[M.frame];return!C?[]:C.parent?[C.id,C.parent]:[C.id]},St=(M,C)=>{let E=Mt(M),B=Mt(C);return(E.filter((I)=>!B.includes(I)).length+B.filter((I)=>!E.includes(I)).length)*this.L.frame},Ht=(M,C)=>t.links.some((E,B)=>(E.from===M&&E.to===C||E.from===C&&E.to===M)&&[...this.SM.on[B]||[],...this.SM.rails.filter((I)=>I.link===B).map((I)=>I.i)].some((I)=>t.spine.steps[I].waitsFor));if(!s)for(let M of t.blocks)for(let C of t.blocks){if(M.id>=C.id)continue;let E=j(M.id,C.id),B=tt(M.id,C.id);if(!E&&!B)continue;let I=Math.max(E?E.w:0,B?B.w:0),U=Math.max(E?E.h:0,B?B.h:0),X=St(M,C)+(Ht(M.id,C.id)?36:0);if(z[M.id]===z[C.id]&&Math.abs(A[M.id]-A[C.id])===1){let q=Math.min(A[M.id],A[C.id]);$t[q]=yt(Math.max($t[q],I+18+X),ut,Rt+X)}if(A[M.id]===A[C.id]&&Math.abs(z[M.id]-z[C.id])===1){let q=Math.min(z[M.id],z[C.id]);rt[q]=yt(Math.max(rt[q],U+20+X),rt[q],130+X)}if(A[M.id]===A[C.id]&&z[M.id]===z[C.id]){let q=H[`${A[M.id]},${z[M.id]}`],G=q.indexOf(M.id),W=q.indexOf(C.id);if(Math.abs(G-W)===1)at[q[Math.max(G,W)]]=Math.max(at[q[Math.max(G,W)]]||0,U+16)}}if(!s)for(let M of this.SM.free){let C=t.spine.steps[M];if(!C.waitsFor)continue;if(z[C.from]===z[C.to]&&Math.abs(A[C.from]-A[C.to])===1){let E=Math.min(A[C.from],A[C.to]);$t[E]=Math.max($t[E],(this.waitSize(C.waitsFor,80).w+14)/0.7)}if(A[C.from]===A[C.to]&&Math.abs(z[C.from]-z[C.to])===1){let E=Math.min(z[C.from],z[C.to]);rt[E]=Math.max(rt[E],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let lt=this.frameW(),_t=!s&&this.st.stack&&lt>0&&lt<460,oe=_t||!s&&this.st.cols>0;if(_t){if(x===1){let E=[];for(let W=0;W<w;W++)for(let V of H[`0,${W}`]||[])E.push({id:V,j:W});let B=Object.fromEntries(E.map((W,V)=>[W.id,V])),I=Array(Math.max(0,E.length-1)).fill(0),U=Array(Math.max(0,E.length-1)).fill(0),X=(W,V,Z)=>{if(!Z||B[W]==null||B[V]==null)return;for(let nt=Math.min(B[W],B[V]);nt<Math.max(B[W],B[V]);nt++)I[nt]=Math.max(I[nt],Z)},q=(W)=>this.rowsOf(W,this.T.step).h,G=(W,V)=>{if(W.from!==W.to||B[W.from]==null||B[W.from]>=U.length)return;U[B[W.from]]=Math.max(U[B[W.from]],q([{n:V,text:W.say,tone:W.risk?"red":W.stop?"ink2":"marker"}]))};t.links.forEach((W,V)=>X(W.from,W.to,this.linkLabel(V)?.h||0));for(let W of this.SM.rails){let V=t.links[W.link];X(V.from,V.to,q([{n:W.i,text:t.spine.steps[W.i].say,tone:"marker"}]))}this.SM.free.forEach((W)=>G(t.spine.steps[W],W));for(let W of t.paths){let V={};W.steps.forEach((Z,nt)=>{if(Z.from===Z.to){G(Z,nt);return}let wt=this.linkFor(Z.from,Z.to),Lt=wt>=0?`${wt}:${t.links[wt].from===Z.from?"f":"r"}`:`l:${nt}`;(V[Lt]=V[Lt]||{a:Z.from,b:Z.to,rows:[]}).rows.push({n:nt,text:Z.say,tone:Z.risk?"red":Z.stop?"ink2":"marker"})});for(let Z of Object.values(V))X(Z.a,Z.b,q(Z.rows))}for(let W=0;W<E.length-1;W++){let V=E[W],Z=E[W+1],nt=Math.max(I[W]?I[W]+(V.j===Z.j?20:24):0,U[W]?U[W]+26:0);if(!nt)continue;if(V.j===Z.j)at[Z.id]=Math.max(at[Z.id]||0,nt);else rt[V.j]=Math.max(rt[V.j],nt)}}else{let E=Math.max(0,...t.links.map((B,I)=>this.linkLabel(I)?.h||0));if(E)for(let B=0;B<rt.length;B++)rt[B]=Math.max(rt[B],E+24)}let M=Math.min(this.L.labelW,Math.max(68,lt-D[0]-88)),C=Math.max(68,Math.floor(Math.min(D[0],lt-8)-36));for(let E of t.paths){let B={},I={},U={},X={},q=(G,W,V,Z)=>{G[W]=G[W]?{h:G[W].h+V+12,pad:Math.max(G[W].pad,Z)}:{h:V,pad:Z}};E.steps.forEach((G)=>{if(G.from===G.to)return;let W=this.linkFor(G.from,G.to);if(W>=0)(B[W]=B[W]||new Set).add(t.links[W].from===G.from?"f":"r")}),E.steps.forEach((G,W)=>{if(G.from===G.to){if(lt-D[0]>=150)return;let nt=z[G.from];if(nt==null)return;let wt=this.rowsOf([{n:W,text:G.say,tone:G.risk?"red":G.stop?"ink2":"marker"}],this.T.step,C,!0).h,Lt=H[`${A[G.from]},${nt}`],Tt=Lt.indexOf(G.from),ee=34+(this.K[G.from].badges.length?14:0);if(Tt>0)q(X,G.from,wt,ee);else if(nt>0)q(U,nt-1,wt,ee);else if(Lt.length>1)q(X,Lt[1],wt,ee);else if(rt.length)q(U,0,wt,ee);return}let V=this.linkFor(G.from,G.to),Z=V>=0?B[V].size>1?`${V}:${t.links[V].from===G.from?"f":"r"}`:String(V):`loose:${W}`;(I[Z]=I[Z]||{from:G.from,to:G.to,rows:[]}).rows.push({n:W,text:G.say,tone:G.risk?"red":G.stop?"ink2":"marker"})});for(let G of Object.values(I)){let W=this.rowsOf(G.rows,this.T.step,M,!0).h,V=z[G.from],Z=z[G.to];if(V==null||Z==null)continue;if(V===Z){let nt=H[`${A[G.from]},${V}`],wt=nt.indexOf(G.from),Lt=nt.indexOf(G.to);if(Math.abs(wt-Lt)===1){let Tt=nt[Math.max(wt,Lt)];q(X,Tt,W,24+(this.K[Tt].badges.length?14:0))}}else if(Math.abs(V-Z)===1){let nt=Math.min(V,Z),wt=V<Z?G.to:G.from;q(U,nt,W,28+(this.K[wt].badges.length?14:0))}else{let nt=Math.min(V,Z);rt[nt]=Math.max(rt[nt],Math.min(W+24,120))}}for(let[G,{h:W,pad:V}]of Object.entries(X))at[G]=Math.max(at[G]||0,W+V);for(let[G,{h:W,pad:V}]of Object.entries(U))rt[G]=Math.max(rt[G],W+V)}}let Wt={};if(oe)(t.callouts||[]).forEach((M,C)=>{if(M.link||!M.block||A[M.block]==null)return;let E=D[A[M.block]],B=Math.max(96,(lt?Math.min(E,lt-24):E)-24),I=pt(M.text,B,this.T.note),U=Math.max(...I.map((q)=>ht(q,this.T.note)))+24,X=I.length*this.T.note.lh+18;(Wt[M.block]=Wt[M.block]||[]).push({ci:C,c:M,lines:I,w:U,h:X})});let Pt=(M)=>Wt[M]?Wt[M].reduce((C,E)=>C+E.h+10,0):0;for(let M of Object.values(H))for(let C=1;C<M.length;C++){let E=Pt(M[C-1]);if(E)at[M[C]]=E+(at[M[C]]?Math.max(18,at[M[C]]+(this.K[M[C]].badges.length?14:0)):18)}let Ct=(M,C)=>C===0?0:Math.max(this.L.stack,at[M]||0),Ft=(M)=>M.reduce((C,E,B)=>C+Y[E]+Ct(E,B),0),Gt={};for(let M of Object.values(H)){let C=0;M.forEach((E,B)=>{C+=Ct(E,B),Gt[E]=C,C+=Y[E]})}for(let M of Object.values(H)){let C=M[0];if(this.K[C].kind!=="service")continue;let E=d(C).filter((B)=>z[B]===z[C]&&A[B]!==A[C]&&this.K[H[`${A[B]},${z[B]}`][0]].kind!=="service").map((B)=>Gt[B]+Math.min(Y[B],80));Y[C]=Math.max(Y[C],...E)}let Dt=Array(w).fill(0),Bt=Array(w).fill(0);for(let[M,C]of Object.entries(H)){let E=Number(M.split(",")[1]),B=Ft(C);Dt[E]=Math.max(Dt[E],B),Bt[E]=Math.max(Bt[E],B+Pt(C[C.length-1]))}let At=i&&!s&&new Set(Object.values(e?R:v).map((M)=>M%3)).size>1,Qt=this.L.margin+(!e&&At?this.L.lane:0),qt=[],Zt=Qt;for(let M=0;M<x;M++)qt[M]=Zt,Zt+=D[M]+(M<x-1?$t[M]:0);let Kt=Zt,ue=Kt-Qt,ze=lt?Math.min(Math.max(ue,300),Math.max(60,lt-6)):Math.max(ue,300),Nt=s?[]:pt(t.thesis,ze,this.ty.thesis),It=this.L.margin,Xt=It+Nt.length*this.ty.thesis.lh,Jt=Xt+(s?14:e&&At?64:62),S=[],F=Jt;for(let M=0;M<w;M++)S[M]=F,F+=Bt[M]+(M<w-1?rt[M]:0);let _=F,Q={};for(let[M,C]of Object.entries(H)){let[E,B]=M.split(",").map(Number),I=S[B];C.forEach((U,X)=>{I+=Ct(U,X),Q[U]={x:qt[E],y:I,w:D[E],h:Y[U]},I+=Y[U]})}let K=new Map,et={};for(let[M,C]of Object.entries(Wt)){let E=Q[M];if(!E)continue;let B=E.y+E.h+10;for(let I of C){let U={x:E.x+Math.max(0,(E.w-I.w)/2),y:B,w:I.w,h:I.h},X=ct(U,4);K.set(I.ci,{r:X,inner:U,lines:I.lines,text:I.c.text}),et[`__note_${I.ci}`]=X,B+=I.h+10}}let st=(M,C)=>{let E=M.map((q)=>Q[q]),B=Math.min(...E.map((q)=>q.x)),I=Math.min(...E.map((q)=>q.y)),U=Math.max(...E.map((q)=>q.x+q.w)),X=Math.max(...M.map((q)=>Q[q].y+Q[q].h+Math.max(this.sil(this.K[q])==="chip"?8:0,Pt(q))));return{x:B-C,y:I-C,w:U-B+C*2,h:X-I+C*2}},it=(M)=>{let C=Math.min(...M.map((B)=>B.x)),E=Math.min(...M.map((B)=>B.y));return{x:C,y:E,w:Math.max(...M.map((B)=>B.x+B.w))-C,h:Math.max(...M.map((B)=>B.y+B.h))-E}},dt=[],gt={};for(let M of t.frames){if(M.scope==="machine")continue;let C=t.blocks.filter((B)=>B.frame===M.id).map((B)=>B.id);if(!C.length)continue;let E=st(C,this.L.frame);if(M.scope==="process")gt[M.id]=E;dt.push({f:M,rect:E})}for(let M of t.frames.filter((C)=>C.scope==="machine")){let C=t.blocks.filter((B)=>B.frame===M.id).map((B)=>B.id),E=[...C.length?[st(C,this.L.frame)]:[],...t.frames.filter((B)=>B.parent===M.id&&gt[B.id]).map((B)=>ct(gt[B.id],this.L.inset))];if(E.length)dt.push({f:M,rect:it(E)})}dt.sort((M,C)=>(M.f.scope==="machine"?0:1)-(C.f.scope==="machine"?0:1));let xt=Nt.length?Math.max(...Nt.map((M)=>ht(M,this.ty.thesis)))+6:0,Ot=[...t.blocks.map((M)=>ct(Q[M.id],M.critical&&!s?14:2)),...Object.values(et),...t.blocks.map((M)=>this.marksZone(M.id,Q[M.id])).filter(Boolean),...xt?[{x:Qt,y:It,w:xt,h:Xt-It+8}]:[]],te=[...Ot];for(let M of dt){let C=ht(M.f.label,this.ty.frame)+10,E=this.ty.frame.lh+2,B=M.rect,I={x:B.x+14,y:B.y-E/2,w:C,h:E},U={x:B.x+14,y:B.y+B.h-E/2,w:C,h:E},X=M.f.scope==="process"?[U,{...U,x:B.x+B.w-14-C},I]:[I,{...I,x:B.x+B.w-14-C}],q=(V)=>te.filter((Z)=>Ee(ct(V,2),Z)),G=(V)=>!q(V).length,W=X.find(G);if(!W&&M.f.scope!=="process"){let V={...I,y:Math.min(...q(I).map((nt)=>nt.y))-E-3},Z=V.y+E/2;if(B.y-Z<=40&&G(V))W=V,M.rect={...B,y:Z,h:B.h+B.y-Z}}if(!W&&s){M.label=null;continue}if(!W)W=[...X,U,{...U,x:B.x+B.w-14-C}].map((V)=>[V,te.reduce((Z,nt)=>Z+Ee(V,nt),0)]).sort((V,Z)=>V[1]-Z[1])[0][0];M.label=W,te.push(ct(W,3))}let $e=[];if(At&&e)for(let M=0;M<x;M++){let C=t.blocks.filter((B)=>A[B.id]===M).map((B)=>l[B.id]),E=R[M]===0?t.lanes[0]:C.every((B)=>B===2)?t.lanes[2]:t.lanes[1];$e.push({text:E,x:qt[M],y:Jt-40,w:D[M],vertical:!1})}else if(At)for(let M=0;M<w;M++)$e.push({text:t.lanes[v[M]%3],x:this.L.margin-6,y:S[M],h:Dt[M],vertical:!0});let Me=[...Object.values(Q),...Object.values(et),...dt.flatMap((M)=>M.label?[M.rect,M.label]:[M.rect]),...Nt.length?[{x:Qt,y:It,w:Math.max(ue,xt),h:Xt-It}]:[]],Se=it(Me),ae=this.st.stack&&x===1?22:40,ie=[qt[0]-ae,...qt.slice(0,-1).map((M,C)=>M+D[C]+$t[C]/2),Kt+ae],re=[Jt-26,...S.slice(0,-1).map((M,C)=>M+Bt[C]+rt[C]/2),_+40];return{box:Q,text:N,frames:dt,lanes:$e,thesis:{x:Qt,y:It,lines:Nt,w:xt},vg:ie,hg:re,ext:Se,colX:qt,colW:D,rowY:S,rowH:Dt,gx:A,gy:z,col:p,fixed:Ot,noteSpots:K,noteObs:et}}route(){let t=this.G,e=this.B,s=rs({...t.box,...t.noteObs},t.vg,t.hg,t.frames.map((g)=>g.label).filter(Boolean)),n=this.st.stack&&t.colX.length===1?t.vg[t.vg.length-1]:null,o=n==null?null:new Set((e.callouts||[]).filter((g)=>g.link).map((g)=>{let[f,p]=g.link.map((h)=>e.owner[h]);return e.links.findIndex((h)=>h.from===f&&h.to===p||h.from===p&&h.to===f)}).filter((g)=>g>=0)),a=n==null?null:new Set(e.paths.flatMap((g)=>g.steps.filter((f)=>f.from!==f.to).map((f)=>this.linkFor(f.from,f.to))).filter((g)=>g>=0)),i=e.links.map((g,f)=>f).sort((g,f)=>(this.SM.on[f]?1:0)-(this.SM.on[g]?1:0)||(this.rec.has(g)?1:0)-(this.rec.has(f)?1:0)||(e.links[g].kind==="sync"?0:1)-(e.links[f].kind==="sync"?0:1)||g-f),d=[],l=[],m={};for(let g of i){let f=e.links[g],p=!this.SM.on[g]&&(o?.has(g)||a?.has(g))?n:null,h=s(f.from,f.to,d,p,o?.has(g)?200:40),r=[f.from,f.to].sort().join("|"),b=m[r]=(m[r]||0)+1;if(b>1&&h.straight){let k=(b%2===0?1:-1)*Math.ceil((b-1)/2)*10,L=h.pts[0][1]===h.pts[1][1]?1:0;for(let $ of h.pts)$[L]+=k}l[g]=h,d.push(h.pts)}cs(l),this.spread(l);let c=[...l.filter(Boolean).map((g)=>g.pts),...this.SM.rails.map((g)=>fe([...l[g.link].pts].reverse(),-13))],u=(g)=>c.some((f)=>this.crossesRect(f,ct(g,3)));for(let g of t.frames){let f=g.label;if(!f||!u(f))continue;let p=[...t.fixed,...t.frames.filter((k)=>k!==g&&k.label).map((k)=>ct(k.label,3))],h=(k)=>!u(k)&&p.every((L)=>!Ee(k,L)),b=[...new Set([f.y,g.rect.y-f.h/2,g.rect.y+g.rect.h-f.h/2])].flatMap((k)=>Array.from({length:Math.max(0,Math.floor((g.rect.w-f.w-28)/12)+1)},(L,$)=>({...f,x:g.rect.x+14+$*12,y:k}))).find(h);if(b)Object.assign(f,b)}this.go=s,this.taken=d,this.routes=l}spread(t){let e=new Map,s=this.B;t.forEach((o,a)=>{if(!o||o.loose)return;let i=s.links[a];[[0,i.from],[o.pts.length-1,i.to]].forEach(([d,l])=>{let m=o.pts[d],c=this.G.box[l],u=Math.abs(m[0]-c.x)<1?"l":Math.abs(m[0]-c.x-c.w)<1?"r":Math.abs(m[1]-c.y)<1?"t":"b",g=`${l}:${u}`;if(!e.has(g))e.set(g,[]);e.get(g).push({r:o,pi:d,ax:u==="l"||u==="r"?1:0,bx:c})})});let n=(o,a)=>{if(o.r.straight)for(let i of o.r.pts)i[o.ax]+=a;else{o.r.pts[o.pi][o.ax]+=a;let i=o.pi===0?1:o.pi-1;o.r.pts[i][o.ax]+=a}};for(let o of e.values()){if(o.length<2)continue;o.sort((a,i)=>a.r.pts[a.pi][a.ax]-i.r.pts[i.pi][i.ax]);for(let a=1;a<o.length;a++){let i=o[a-1].r.pts[o[a-1].pi][o[a-1].ax],d=o[a],l=d.r.pts[d.pi][d.ax];if(l-i>=16)continue;let m=d.ax===1?d.bx.y+d.bx.h-8:d.bx.x+d.bx.w-8;n(d,Math.min(i+16,m)-l)}}for(let[o,a]of e){if(!o.endsWith(":t"))continue;let i=a[0].bx,d=this.marksZone(o.slice(0,-2),i);if(!d)continue;let l=d.x-10;for(let m of[...a].sort((c,u)=>u.r.pts[u.pi][0]-c.r.pts[c.pi][0])){let c=m.r.pts[m.pi][0];if(c<=l){l=c-16;continue}if(l<i.x+8)break;n(m,l-c),l-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>ct(s,3));for(let s of Object.values(t.noteObs||{}))e.push(ct(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,o]=t[s],[a,i]=t[s+1];if(Math.max(n,a)>e.x&&Math.min(n,a)<e.x+e.w&&Math.max(o,i)>e.y&&Math.min(o,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[o,a]of Object.entries(e||{}))if(a!=null)n.setAttribute(o,a);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,o,a,i){let d=this.el("text",{x:e,y:s,"font-size":o.size,"font-weight":o.weight,class:`${o.sans?"t-sans ":""}${a||""}`,"text-anchor":i||"start"},t);return n.forEach((l,m)=>{let c=this.el("tspan",{x:e,dy:m===0?0:o.lh},d);c.textContent=l}),d}render(){this.G=this.arrange(),this.route();let t=this.G;if(this.band=this.frameBand(),this.band&&t.thesis.lines.length)t.thesis.x=yt(t.thesis.x,this.band.x0,Math.max(this.band.x0,this.band.x1-t.thesis.w)),t.ext=this.union([...Object.values(t.box),...Object.values(t.noteObs),...t.frames.flatMap((a)=>a.label?[a.rect,a.label]:[a.rect]),{x:t.thesis.x,y:t.thesis.y,w:t.thesis.w,h:t.thesis.lines.length*this.ty.thesis.lh}]);this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let o=this.el("g",{class:"overview"},this.svg);this.layers={ov:o,frames:this.el("g",{},o),lanes:this.el("g",{class:"lanes"},o),links:this.el("g",{},o),captions:this.el("g",{},o),spineRing:this.el("g",{class:"spine"},o),pathRing:this.el("g",{},o),blocks:this.el("g",{},o),spine:this.el("g",{class:"spine"},o),labels:this.el("g",{},o),notes:this.el("g",{},o),path:this.el("g",{class:"pathlayer"},o),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let a of this.B.blocks)this.drawBlock(a);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,o)=>{if(n&&!this.rec.has(o))for(let[a,i]of n.pts)t.push({x:a-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=kt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((o)=>ht(o,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=xn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=kt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let o=t.label;if(o)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),o.x+5,o.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),o=ht(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],a=this.text(this.layers.lanes,t.x,s,o,this.T.lane,"t-caps t-ink3","middle");a.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),a.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(u,g,f)=>this.R(u,g,f),s=(u)=>this.O(u);return{gear:(u,g,f,p)=>{e("k-ink2",t.circle(g,f,p*2,s({strokeWidth:1.6})),u),e("k-ink2",t.circle(g,f,p*0.8,s({strokeWidth:1.3})),u);for(let h=0;h<8;h++){let r=h*Math.PI/4;e("k-ink2",t.line(g+Math.cos(r)*p,f+Math.sin(r)*p,g+Math.cos(r)*(p+4),f+Math.sin(r)*(p+4),s({strokeWidth:2,roughness:0.6})),u)}},person:(u,g,f,p,h)=>{let r=h||"k-ink2";e(r,t.circle(g,f,16*p,s({strokeWidth:1.6})),u),e(r,t.line(g,f+8*p,g,f+30*p,s({strokeWidth:1.6})),u),e(r,t.line(g-11*p,f+16*p,g+11*p,f+16*p,s({strokeWidth:1.6})),u),e(r,t.line(g,f+30*p,g-9*p,f+44*p,s({strokeWidth:1.6})),u),e(r,t.line(g,f+30*p,g+9*p,f+44*p,s({strokeWidth:1.6})),u)},key:(u,g,f,p,h)=>{let r=h||"k-ink2";e(r,t.circle(g,f,34*p,s({strokeWidth:1.8})),u),e(r,t.circle(g,f,10*p,s({strokeWidth:1.4})),u),e(r,t.line(g+17*p,f,g+78*p,f,s({strokeWidth:2})),u),e(r,t.line(g+60*p,f,g+60*p,f+13*p,s({strokeWidth:2})),u),e(r,t.line(g+72*p,f,g+72*p,f+10*p,s({strokeWidth:2})),u)},cycle:(u,g,f,p,h,r)=>{let b=h||"k-ink2",k=r||1.8,L=-0.3,$=Math.PI*1.65,T=(R)=>[g+Math.cos(R)*p,f+Math.sin(R)*p],[A,z]=T(-0.3),[x,w]=T($);e(b,t.path(`M ${A} ${z} A ${p} ${p} 0 1 1 ${x} ${w}`,s({strokeWidth:k})),u);let v=Math.atan2(Math.cos($),-Math.sin($));e(b,t.line(x,w,x-Math.cos(v-0.5)*7,w-Math.sin(v-0.5)*7,s({strokeWidth:k})),u),e(b,t.line(x,w,x-Math.cos(v+0.5)*7,w-Math.sin(v+0.5)*7,s({strokeWidth:k})),u)},plug:(u,g,f)=>{e("k-ink2",t.rectangle(g-8,f-4,16,12,s({strokeWidth:1.6})),u),e("k-ink2",t.line(g-4,f-4,g-4,f-11,s({strokeWidth:1.8})),u),e("k-ink2",t.line(g+4,f-4,g+4,f-11,s({strokeWidth:1.8})),u),e("k-ink2",t.line(g,f+8,g,f+14,s({strokeWidth:1.6})),u)},shield:(u,g,f)=>e("k-ink2",t.path(`M ${g} ${f-9} L ${g+8} ${f-6} L ${g+7} ${f+3} Q ${g+4} ${f+8} ${g} ${f+10} Q ${g-4} ${f+8} ${g-7} ${f+3} L ${g-8} ${f-6} Z`,s({strokeWidth:1.5})),u),prompt:(u,g,f)=>{e("k-ink2",t.linearPath([[g-7,f-5],[g-1,f],[g-7,f+5]],s({strokeWidth:1.6})),u),e("k-ink2",t.line(g+1,f+6,g+8,f+6,s({strokeWidth:1.6})),u)},sheet:(u,g,f)=>{e("k-ink2",t.polygon([[g-7,f-9],[g+3,f-9],[g+7,f-5],[g+7,f+9],[g-7,f+9]],s({strokeWidth:1.4})),u)}}}glyph(t,e,s,n,o,a){let i=this.rc,d=a||"k-ink2",l=o/44,m=Math.max(1.1,1.7*Math.min(1,l*1.15)),c=(x)=>this.O({strokeWidth:m,roughness:0.7,bowing:0.6,...x}),u=(x)=>s+x*l,g=(x)=>n+x*l,f=(x)=>this.R(d,x,e),p=(x,w,v,R,O)=>f(i.line(u(x),g(w),u(v),g(R),c(O))),h=(x,w)=>f(i.linearPath(x.map(([v,R])=>[u(v),g(R)]),c(w))),r=(x,w)=>f(i.polygon(x.map(([v,R])=>[u(v),g(R)]),c(w))),b=(x,w,v,R)=>f(i.circle(u(x),g(w),v*l,c(R))),k=(x,w,v,R,O)=>f(i.rectangle(u(x),g(w),v*l,R*l,c(O))),L=(x,w,v,R,O)=>f(i.ellipse(u(x),g(w),v*l,R*l,c(O))),$=(x,w)=>f(i.path(x.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,(v,R,O)=>`${u(+R)} ${g(+O)}`),c(w))),T=(x,w,v)=>{h([[x-Math.cos(v-0.55)*6,w-Math.sin(v-0.55)*6],[x,w],[x-Math.cos(v+0.55)*6,w-Math.sin(v+0.55)*6]])},A=(x,w,v,R)=>{p(x,w,v,R),T(v,R,Math.atan2(R-w,v-x))},z={relay:()=>{p(-20,-7,20,-7),p(-20,7,20,7),A(-14,-1,10,-1),A(14,13,-10,13),h([[-20,-15],[-20,15]]),h([[20,-15],[20,15]])},gate:()=>{p(-20,20,20,20),p(0,2,0,20,{strokeWidth:m*1.4}),b(0,-2,9),p(4,-2,22,-2),p(-2,2,-11,17),p(-2,-6,-11,-21),k(-6,16,12,4)},router:()=>{p(-21,0,-6,0),A(-6,0,18,-15),A(-6,0,20,0),A(-6,0,18,15),b(-6,0,5)},guard:()=>{r([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),h([[-7,0],[-2,6],[8,-7]],{strokeWidth:m*1.3})},queue:()=>{for(let x of[-13,0,13])p(-21,x+6,8,x+6,{strokeWidth:m*0.7}),k(-19,x-4,7,8),k(-9,x-4,7,8);p(12,-19,12,19,{strokeWidth:m*1.6}),A(13,0,22,0)},pool:()=>{k(-12,-19,30,22),k(-16,-12,30,22),k(-20,-5,30,22),b(-5,6,8),p(-5,1,-5,6),p(-5,6,-1,8)},log:()=>{for(let x=0;x<4;x++)k(-21+x*10,-3,9,12);p(19,-3,19,9,{strokeLineDash:[2,3]}),A(14,-20,14,-7)},recovery:()=>{L(0,-2,16,6),p(-8,-2,-8,8),p(8,-2,8,8),$("M -8,8 Q 0,12 8,8"),$("M 13,-14 A 18 18 0 1 1 -14,-13"),T(-14,-13,-2.3)},handoff:()=>{k(-22,-9,14,18,{strokeLineDash:[4,3]}),k(8,-9,14,18),A(-6,0,6,0),r([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{$("M -21,0 Q 0,-20 21,0"),$("M -21,0 Q 0,20 21,0"),b(0,0,13),b(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{b(-10,0,18),b(-10,0,6),p(-1,0,21,0),p(15,0,15,7),p(20,0,20,5)},budget:()=>{$("M -19,8 A 19 19 0 0 1 19,8");for(let x of[-160,-125,-90,-55,-20]){let w=x*Math.PI/180;p(Math.cos(w)*15,8+Math.sin(w)*15,Math.cos(w)*19,8+Math.sin(w)*19)}A(0,8,11,-5),p(-21,13,21,13)},timer:()=>{b(0,0,38),p(0,0,0,-12),p(0,0,9,5);for(let[x,w]of[[0,-16],[16,0],[0,16],[-16,0]])p(x*0.85,w*0.85,x,w)},uploader:()=>{$("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),A(0,20,0,-6),p(-12,20,12,20)},codec:()=>{$("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),$("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),p(-3,-3,3,-3),p(-3,4,3,4)},compactor:()=>{for(let x of[-9,0,9])p(-6,x,6,x,{strokeWidth:m*1.3});A(-21,0,-10,0),A(21,0,10,0),p(-21,-14,-21,14),p(21,-14,21,14)},sweeper:()=>{p(16,-20,-2,4,{strokeWidth:m*1.3}),r([[-2,2],[5,8],[-6,20],[-18,12]]);for(let x of[0.3,0.6])p(-2+7*x,2+6*x,-18+18*x,12+8*x);b(12,16,2.5),b(18,12,2)},cache:()=>{r([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{b(0,0,36),p(-6,-9,-6,4,{strokeWidth:m*1.5}),p(6,-9,6,4,{strokeWidth:m*1.5}),p(0,10,0,16)},ui:()=>{k(-21,-15,42,30),p(-21,-7,21,-7);for(let x=0;x<3;x++)b(-16+x*6,-11,3);k(-15,-2,14,11),p(4,0,15,0),p(4,6,12,6)},tool:()=>{k(-21,-15,42,30),h([[-13,-6],[-5,0],[-13,6]],{strokeWidth:m*1.3}),p(-1,7,11,7,{strokeWidth:m*1.3})},docs:()=>{r([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),h([[6,-20],[6,-11],[15,-11]]);for(let x of[-4,3,10])p(-8,x,9,x,{strokeWidth:m*0.8})},sdk:()=>{r([[-15,-6],[5,-6],[5,16],[-15,16]]),r([[-15,-6],[-6,-16],[14,-16],[5,-6]]),r([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{b(0,0,22),b(0,0,8);for(let x=0;x<8;x++){let w=x*Math.PI/4;p(Math.cos(w)*11,Math.sin(w)*11,Math.cos(w)*16,Math.sin(w)*16,{strokeWidth:m*1.4})}}};(z[t]||z.module)()}storeGlyph(t,e,s,n,o,a){let i=o/44,d={x:s-20*i,y:n-16*i,w:40*i,h:30*i},l=os[t]||"pages";if(l==="key"){this.glyph("keys",e,s,n,o,a);return}this.outline(l,e,d,{cls:a||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let o=this.rc,a=(r,b)=>this.R(r,b,e),{mini:i,cls:d,...l}=n,m=(r)=>this.O({...l,...r}),{x:c,y:u,w:g,h:f}=s,p=d||"k-ink",h=i||1;if(t==="cylinder"){let r=10*h;a(p,o.ellipse(c+g/2,u+r,g,r*2,m())),a(p,o.line(c,u+r,c,u+f-r,m())),a(p,o.line(c+g,u+r,c+g,u+f-r,m())),a(p,o.path(`M ${c} ${u+f-r} A ${g/2} ${r} 0 0 0 ${c+g} ${u+f-r}`,m()));return}if(t==="bucket"){let r=13*h,b=Math.min(16*h,g*0.08);a(p,o.ellipse(c+g/2,u+r,g,r*2,m())),a(p,o.line(c,u+r,c+b,u+f,m())),a(p,o.line(c+g,u+r,c+g-b,u+f,m())),a(p,o.path(`M ${c+b} ${u+f} Q ${c+g/2} ${u+f+9*h} ${c+g-b} ${u+f}`,m()));return}if(t==="key"||t==="external"){let r=12*h;a(p,o.path(`M ${c+r} ${u} L ${c+g-r} ${u} Q ${c+g} ${u} ${c+g} ${u+r} L ${c+g} ${u+f-r} Q ${c+g} ${u+f} ${c+g-r} ${u+f} L ${c+r} ${u+f} Q ${c} ${u+f} ${c} ${u+f-r} L ${c} ${u+r} Q ${c} ${u} ${c+r} ${u} Z`,m()));return}if(t==="page"){a(p,o.polygon([[c,u],[c+g-18,u],[c+g,u+18],[c+g,u+f],[c,u+f]],m())),a(p,o.polygon([[c+g-18,u],[c+g-18,u+18],[c+g,u+18]],m({strokeWidth:1.4})));return}if(a(p,o.rectangle(c,u,g,f,m())),t==="service")a(p,o.line(c+6,u+4,c+6,u+f-4,m({strokeWidth:1.4})));if(t==="app"){a(p,o.line(c,u+20,c+g,u+20,m({strokeWidth:1.6})));for(let r=0;r<3;r++)a("k-ink2",o.circle(c+13+r*12,u+10,6,m({strokeWidth:1.2})))}if(t==="package")a(p,o.line(c,u+14,c+g,u+14,m({strokeWidth:1.4}))),a("k-ink2",o.line(c+g/2,u,c+g/2,u+14,m({strokeWidth:1.4})));if(t==="pages")a("k-ink3",o.linearPath([[c+6,u],[c+6,u-6],[c+g+6,u-6],[c+g+6,u+f-6],[c+g,u+f-6]],m({strokeWidth:1.3})));if(t==="chip")for(let r=0;r<7;r++){let b=c+(r+0.5)*g/7;a(p,o.line(b,u+f,b,u+f+8*h,m({strokeWidth:1.8*Math.max(h,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],o=n.k,a=this.sil(t),{x:i,y:d,w:l,h:m}=s;this.seed=kt(`block-${t.id}`);let c=!!this.o.compact,u=this.el("g",{class:"block","data-block":t.id,tabindex:c?null:0,role:c?null:"button","aria-label":c?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:d-8,width:l+16,height:m+16},u);let g=this.el("g",{class:"ring"},u);this.R("k-hl",this.rc.rectangle(i-7,d-7,l+14,m+14,this.O({strokeWidth:5,roughness:1.8})),g),this.el("rect",{class:"paper",x:i+2,y:d+2,width:l-4,height:m-4,rx:6},u);let f=this.doodle(),p=this.unbuilt(t),h={strokeWidth:2.3,...p?{strokeLineDash:[9,6],roughness:1.5}:{}};if(a==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,d+m-15,l-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),u);if(this.outline(a,u,s,h),u.addEventListener("click",(k)=>{if(this.dragMoved)return;k.stopPropagation(),this.pickShape(t.id)}),u.addEventListener("keydown",(k)=>{if(k.key==="Enter"||k.key===" ")k.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:u,box:s},c){if(this.text(u,i+o.l,d+o.t+this.ty.name.size-3,n.name,this.ty.name,""),p)this.pill(u,i+o.l,d+m-o.b-19,t.status,"warn");this.drawBadges(t,u);return}if(a==="actor")f.person(u,i+l-22,d+16,0.62),this.R("k-ink2",this.rc.rectangle(i+l-44,d+22,11,19,this.O({strokeWidth:1.3})),u);if(a==="service")f.gear(u,i+l-21,d+25,7);if(a==="worker")f.cycle(u,i+l-21,d+25,8);if(a==="external")f.plug(u,i+l-21,d+25);if(a==="key")f.key(u,i+l-42,d+28,0.38);if(n.foot.logOff!=null)for(let k=0;k<4;k++)this.R("k-ink2",this.rc.rectangle(i+l-o.r-68+k*17,d+m-o.b-n.foot.logOff,13,9,this.O({strokeWidth:1.1,roughness:0.7})),u);let r=d+o.t+this.ty.name.size-3;this.text(u,i+o.l,r,n.name,this.ty.name,""),r+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(u,i+o.l,r,n.role,this.T.role,"t-ink2");let b=d+o.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(u,i+o.l,b,n.strip),b+=44;for(let k of n.heaps){let L=Math.max(46,k.lines.length*this.T.heap.lh+18);this.drawHeapIn(u,k,{x:i+10,y:b,w:l-20,h:L}),b+=L+8}for(let k of n.foot.pills)this.pill(u,i+o.l+k.dx,d+m-o.b-k.off,k.text,k.cls);this.drawBadges(t,u)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let o=this.el("g",{class:"strip"},t);n.forEach((a,i)=>{let d=e+16+i*46;if(this.glyph((this.shapeOf(a)||{}).shape||"module",o,d,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(d+19,s+18,d+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),o)}),this.el("title",{},o).textContent=n.map((a)=>this.labelOf(a)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return ht(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,o){let a=this.pillW(n),i=this.el("g",{class:`pill ${o}`},t);return this.el("rect",{x:e,y:s,width:a,height:19,rx:9.5},i),this.text(i,e+7,s+14,[n.toUpperCase()],this.T.tag,`t-caps ${o==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+a}markList(t,e,s,n){let o=n.size+9;return t.map((a)=>{let i=a.tone==="ask",d=i?`? ${a.text}`:Le[a.tone]?`${Le[a.tone]} ${a.text}`:a.text,l=ht(d,n)+16,m=e-l;return e=m-6,i?{d:a,label:d,ask:i,x:m,y:s-3,w:l,h:27,ty:n}:{d:a,label:d,ask:i,x:m,y:s-o/2+7,w:l,h:o,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((a)=>a.x)),o=Math.min(...s.map((a)=>a.y));return{x:n-4,y:o-3,w:Math.max(...s.map((a)=>a.x+a.w))-n+8,h:Math.max(...s.map((a)=>a.y+a.h))-o+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=ct(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let d=this.el("g",{class:"bub"},t);this.el("title",{},d).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(d,e.x,e.y,e.w),this.text(d,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let o={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],a=this.el("g",{class:`bd ${yn[e.d.tone]}`},t);this.el("title",{},a).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},a),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},a);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},a);if(Le[e.d.tone]){let d=this.el("tspan",{class:o},i);d.textContent=Le[e.d.tone];let l=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":o},i);l.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${o}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let a=1;a<t.length-1;a++){let[i,d]=t[a-1],[l,m]=t[a],[c,u]=t[a+1],g=Math.hypot(l-i,m-d)||1,f=Math.hypot(c-l,u-m)||1,p=Math.min(s,g/2,f/2);n+=` L ${l-(l-i)/g*p} ${m-(m-d)/g*p} Q ${l} ${m} ${l+(c-l)/f*p} ${m+(u-m)/f*p}`}let o=t[t.length-1];return`${n} L ${o[0]} ${o[1]}`}drawArrow(t,e,s,n,o,a,i){this.R(a,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[d,l]=e[e.length-2],[m,c]=e[e.length-1],u=Math.atan2(c-l,m-d),g=9+s*1.6,f=(r)=>[m-Math.cos(u)*r,c-Math.sin(u)*r],p=(r,b)=>[m-Math.cos(u)*(r+g)+Math.cos(u+Math.PI/2)*b*g*0.5,c-Math.sin(u)*(r+g)+Math.sin(u+Math.PI/2)*b*g*0.5];if(o==="fill"){let[r,b,k]=[f(0),p(0,1),p(0,-1)];this.el("path",{d:`M ${r[0]} ${r[1]} L ${b[0]} ${b[1]} L ${k[0]} ${k[1]} Z`,class:i},t);return}let h=(r)=>{let b=f(r),k=p(r,1),L=p(r,-1);this.R(a,this.rc.linearPath([k,b,L],this.O({strokeWidth:s,roughness:0.6})),t)};if(h(0),o==="double")h(7)}drawAck(){if(this.o.compact)return;this.seed=kt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((L)=>this.SM.on[L].includes(t)),n=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,[o,a]=n;if(this.band&&n.length>2){let L=-1;for(let $=0;$<n.length-1;$++){let T=Math.hypot(n[$+1][0]-n[$][0],n[$+1][1]-n[$][1]);if(T>L)L=T,o=n[$],a=n[$+1]}}let i=Math.abs(o[1]-a[1])<Math.abs(o[0]-a[0]),d=(L)=>{let $=o[0]+(a[0]-o[0])*L,T=o[1]+(a[1]-o[1])*L;return{cx:$,cy:T,bar:i?{x:$-4,y:T-19,w:8,h:38}:{x:$-19,y:T-4,w:38,h:8}}},l=this.obstacles(),m=(L)=>l.reduce(($,T)=>$+Ee(ct(L.bar,2),T),0),c=[0.3,0.2,0.42,0.12,0.55,0.65].map(d).filter((L)=>this.place.free(ct(L.bar,6))),u=[...this.routes.filter(Boolean).map((L)=>L.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],g=(L)=>!u.some(($)=>this.crossesRect($,L)),f=[this.waitSize(e,140),this.waitSize(e,80)],p=({cx:L,cy:$,bar:T},A)=>(i?[[T.x+T.w+3,$-A.h-3],[T.x+T.w+3,$+3],[T.x-A.w-3,$-A.h-3],[T.x-A.w-3,$+3],[L-A.w/2,T.y-A.h-2],[L-A.w/2,T.y+T.h+2]]:[[T.x+T.w+4,$-A.h/2],[T.x-A.w-4,$-A.h/2],[L+3,T.y-A.h-2],[L+3,T.y+T.h+2]]).map(([z,x])=>({x:z,y:x,w:A.w,h:A.h})),h=(L)=>!this.band||L.x>=this.band.x0&&L.x+L.w<=this.band.x1,r=[!0,!1].flatMap((L)=>[!0,!1].flatMap(($)=>c.flatMap((T)=>f.flatMap((A)=>p(T,A).filter((z)=>this.place.free(z)&&(!L||h(z))&&(!$||g(z))).map((z)=>({x:T,r:z,z:A}))))))[0],b=r?r.x:c[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(d).reduce((L,$)=>m($)<m(L)?$:L);this.place.add(ct(b.bar,3)),this.checks[`bar${t}`]=ct(b.bar,3);let k=r?{r:r.r,z:r.z}:{r:this.place.around(f[0],ct(b.bar,4),u),z:f[0]};if(r)this.place.add(k.r);if(k.r)this.checks[`lab${t}`]=k.r;return{...b,horiz:i,cap:k}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:o,horiz:a,cap:i}=this.bars[t],d=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},d).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:o.x,y:o.y,width:o.w,height:o.h},d),this.R("k-red",this.rc.rectangle(o.x,o.y,o.w,o.h,this.O({strokeWidth:1.8,roughness:0.6})),d);for(let m=1;m<4;m++){let c=m/4;if(a)this.R("k-red",this.rc.line(o.x,o.y+o.h*c-3,o.x+o.w,o.y+o.h*c+3,this.O({strokeWidth:2.2,roughness:0.4})),d);else this.R("k-red",this.rc.line(o.x+o.w*c-3,o.y,o.x+o.w*c+3,o.y+o.h,this.O({strokeWidth:2.2,roughness:0.4})),d)}if(this.el("circle",{cx:a?s:o.x,cy:a?o.y:n,r:4,class:"disc stop"},d),this.placed.push(ct(o,4)),!i.r)return;let l=this.el("g",{class:"ack-lab"},d);this.drawRows(l,i.r,i.z,"plain"),l.querySelectorAll("text").forEach((m)=>m.setAttribute("class","t-red halo")),this.placed.push(i.r)}fitInline(){return!!(this.o.noCompact&&!this.o.dialog&&!this.o.fill)}wideInline(){return this.fitInline()&&this.st.layout==="wide"}frameW(t=this.st.stack){if(!this.fitInline()&&!(this.o.dialog&&t))return 0;let e=this.canvas.getBoundingClientRect().width;return e?Math.max(0,Math.floor(e/0.84-this.margin(!1,t)*2)-2):0}stepLabelW(t,e=[],s=null){if(!this.st.stack||!this.band||!this.G?.colX?.length)return 0;let{x0:n,x1:o}=this.band,a=this.G.colX[0],i=a+this.G.colW[0],d=36;if(!t||t.length<2){let g=i;if(s){for(let h of e)for(let r=0;r<h.length-1;r++)if(Math.abs(h[r][0]-h[r+1][0])<1&&h[r][0]>g&&Math.min(h[r][1],h[r+1][1])<s.y+s.h+16&&Math.max(h[r][1],h[r+1][1])>s.y-12)g=h[r][0]}let f=[12,26,44].map((h)=>i+8+h).find((h)=>h>g)??g+4,p=o-f-d;return p>=68?Math.min(this.L.labelW,Math.floor(p)):Math.max(68,Math.floor(Math.min(this.G.colW[0],o-n-8)-d))}let l=[t[0],t[1],-1];for(let g=0;g<t.length-1;g++){let f=Math.abs(t[g+1][0]-t[g][0])+Math.abs(t[g+1][1]-t[g][1]);if(f>l[2])l=[t[g],t[g+1],f]}let[m,c]=l;if(Math.abs(m[0]-c[0])<1&&m[0]>i){let g=Math.min(m[1],c[1]),f=Math.max(m[1],c[1]),p=m[0];for(let r of e)for(let b=0;b<r.length-1;b++)if(Math.abs(r[b][0]-r[b+1][0])<1&&r[b][0]>p&&Math.min(r[b][1],r[b+1][1])<f&&Math.max(r[b][1],r[b+1][1])>g)p=r[b][0];let h=o-(p+12)-d;if(h>=68)return Math.min(this.L.labelW,Math.floor(h));return Math.min(this.L.labelW,Math.max(68,Math.floor(m[0]-6-n-d)))}let u=Math.abs(m[0]-c[0])<1?m[0]<a?o-(m[0]+6):Math.max(o-(m[0]+6),m[0]-6-n):o-n-8;return Math.min(this.L.labelW,Math.max(68,Math.floor(u-d)))}frameBand(){let t=this.frameW();if(!t||!this.G?.colX?.length)return null;let e=[...Object.values(this.G.box),...Object.values(this.G.noteObs||{}),...this.G.frames.flatMap((i)=>i.label?[i.rect,i.label]:[i.rect])];this.routes.forEach((i,d)=>{if(i&&!this.rec.has(d))for(let[l,m]of i.pts)e.push({x:l-6,y:m-6,w:12,h:12})});for(let i of this.SM?.rails||[]){let d=this.routes[i.link];if(!d)continue;let l=this.B.spine.steps[i.i]?.waitsFor?24:6;for(let[m,c]of fe([...d.pts].reverse(),-13))e.push({x:m-l,y:c-l,w:l*2,h:l*2})}let s=Math.min(...e.map((i)=>i.x)),n=Math.max(...e.map((i)=>i.x+i.w)),o=Math.max(0,t-(n-s)),a=this.st.stack?Math.max(0,Math.min(o,26-(this.G.colX[0]-s))):o/2;return{x0:s-a,x1:n+(o-a)}}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}dialogBand(){if(!this.o.dialog||!this.G?.ext)return null;let t=this.canvas.getBoundingClientRect().width,e=t?Math.max(0,Math.floor(t/0.84-this.margin(!1,this.st.stack)*2)-2):0;if(!e)return null;let s=Math.max(0,e-this.G.ext.w);return{x0:this.G.ext.x-s/2,x1:this.G.ext.x+this.G.ext.w+s/2}}drawLinks(){let t=this.B,e=Pe(this.obstacles(),this.band||this.stackBand(),this.st.stack);this.place=e,this.placed=[];let s=this.G.frames.map(({rect:c})=>[[c.x,c.y],[c.x+c.w,c.y],[c.x+c.w,c.y+c.h],[c.x,c.y+c.h],[c.x,c.y]]),n=[...this.routes.filter(Boolean).map((c)=>c.pts),...s];this.labEls=[],this.linkEls=[];let o=(c,u,g)=>{let f=e(c,u,g);if(f)this.placed.push(f.r);return f};this.leads=[];let a=(c,u,g)=>{if(!u||!u.leader)return;this.leads.push(u.leader),this.R(`${g||"k-ink3"} lead`,this.rc.line(u.leader[0][0],u.leader[0][1],u.leader[1][0],u.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),c)};this.leader=a,this.railPts={};for(let c of this.SM.rails)this.railPts[c.i]=fe([...this.routes[c.link].pts].reverse(),-13);this.loosePts={};for(let c of this.SM.free){let u=t.spine.steps[c];if(u.from!==u.to)this.loosePts[c]=this.loose(u.from,u.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((c,u)=>{if(c.waitsFor)this.bars[u]=this.waitBar(u,c.waitsFor)});let i=this.layers.spine,d=(c)=>{let u=t.spine.steps[c],g=this.el("g",{class:"step","data-step":c},i);this.seed=kt(`spine-free-${c}`),this.drawLoose(g,u,t.spine.steps,"marker",!1,this.T.step,c,this.el("g",{class:"step","data-step":c},this.layers.spineRing),e,n),this.wireStep(g,c,null)},l=this.st.stack?this.SM.free.filter((c)=>t.spine.steps[c].from===t.spine.steps[c].to):[];for(let c of l)d(c);let m=t.links.map((c,u)=>u).sort((c,u)=>(this.SM.on[u]?1:0)-(this.SM.on[c]?1:0)||(this.rec.has(c)?1:0)-(this.rec.has(u)?1:0)||c-u);for(let c of m){let u=t.links[c],g=this.routes[c],f=!!this.SM.on[c],p=wn[u.kind];this.seed=kt(`link-${c}-${u.from}-${u.to}`);let h=this.rec.has(c)&&!f?" rec":"",r=this.el("g",{class:`link${h}`,"data-link":c},this.layers.links);this.drawArrow(r,g.pts,f?2.8:p.sw,f?null:p.dash,f?"fill":p.head,f?"k-marker":p.cls,f?"fh-marker":p.fh),this.linkEls[c]=r;let b=this.linkLabel(c);if(!b)continue;let k=o(b,g.pts,n.filter(($)=>$!==g.pts));if(!k)continue;let L=this.el("g",{class:`lab${h}`,"data-link":c},this.layers.labels);if(a(L,k),this.drawRows(L,k.r,b,f?"spine":"plain",f?($,T)=>this.wireStep($,T.n,null):null),f&&u.label){let $=this.rowsOf([{text:u.label}],this.T.link),T=this.el("g",{class:"lab plain gone","data-link":c},this.layers.labels);this.drawRows(T,{x:k.r.x+(k.r.w-$.w)/2,y:k.r.y+(k.r.h-$.h)/2,w:$.w,h:$.h},$,"plain"),this.labEls.push({g:T,i:c,plain:!0})}this.labEls.push({g:L,i:c,spine:f})}for(let c of this.SM.rails){let u=this.railPts[c.i];this.seed=kt(`rail-${c.i}`);let g=this.el("g",{class:"step","data-step":c.i},i);this.drawArrow(g,u,1.6,null,"open","k-marker","fh-marker");let f=this.rowsOf([{n:c.i,text:t.spine.steps[c.i].say,tone:"marker"}],this.T.step),p=o(f,u,n);if(p)a(g,p,"k-marker"),this.drawRows(g,p.r,f,"spine");this.wireStep(g,c.i,null)}for(let c of this.SM.free)if(!l.includes(c))d(c);this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,o]=[t,e].sort(),a=this.go(n,o,this.taken).pts;return{pts:fe(n===t?a:[...a].reverse(),9)}}drawLoose(t,e,s,n,o,a,i,d,l,m=[]){let c=e.from===e.to?null:this.loose(e.from,e.to,s),u=this.stepLabelW(c?c.pts:null,m,e.from===e.to?this.G.box[e.from]:null),g=this.rowsOf([{n:i,text:e.say,tone:n}],a,u||void 0,!!u),f=this.el("g",{class:"step","data-step":i}),p=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",h=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let k=this.G.box[e.from],L=this.heapBox(e),$=d||t;if(L){let z=this.el("g",{class:"hl"},$);this.R("k-hl",this.rc.rectangle(L.x-4,L.y-4,L.w+8,L.h+8,this.O({strokeWidth:8,roughness:1.2})),z),this.R(p,this.rc.rectangle(L.x-3,L.y-3,L.w+6,L.h+6,this.O({strokeWidth:2.4,roughness:1.1})),$);let x=l.around(g,{x:k.x,y:L.y,w:k.w,h:k.y+k.h-L.y},m);if(x){let w=(D,N,Y,j)=>N<Y?[N,Y-3]:D>j?[D,j+3]:Array(2).fill((Math.max(D,Y)+Math.min(N,j))/2),[v,R]=w(x.x,x.x+x.w,L.x,L.x+L.w),[O,P]=w(x.y,x.y+x.h,L.y,L.y+L.h),H=[[v,O],[R,P]];this.drawArrow(t,H,2,o?[8,6]:null,"fill",p,p.replace("k-","fh-")),this.drawRows(f,x,g,h),this.placed.push(x)}return t.append(f),f}let T=this.el("g",{class:"hl"},$);this.R("k-hl",this.rc.rectangle(k.x-9,k.y-9,k.w+18,k.h+18,this.O({strokeWidth:9,roughness:1.2})),T),this.R(p,this.rc.rectangle(k.x-6,k.y-6,k.w+12,k.h+12,this.O({strokeWidth:2.4,roughness:1.3,...o?{strokeLineDash:[10,7]}:{}})),$);let A=l.around(g,ct(k,8),m);if(A)this.drawRows(f,A,g,h),this.placed.push(A);return t.append(f),f}let r=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(c.pts),this.O({strokeWidth:12,roughness:0.5})),r),this.drawArrow(this.el("g",{class:"loose"},t),c.pts,2.6,o?[11,8]:null,"fill",p,p.replace("k-","fh-"));let b=l(g,c.pts,[...m,c.pts],m.length>0);if(b)this.leader(f,b,p),this.drawRows(f,b.r,g,h),this.placed.push(b.r);return t.append(f),f}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((o)=>t.at.includes(o)||t.flows.some((a)=>this.flows[a]&&(this.flows[a].from===o||this.flows[a].to===o)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,o){let a=e.y+3;for(let i of s.rows){let d=this.el("g",{},t);this.el("rect",{x:e.x,y:a-2,width:e.w,height:i.h+4,fill:"transparent"},d);let l=e.x+4;if(i.n!=null){let g=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:l+11,cy:a+11,r:11,class:`disc${g}`},d),this.text(d,l+11,a+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),l+=28}let m=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",c=s.ty.lh,u=i.n!=null&&i.lines.length===1?a+11-c/2:a;if(this.text(d,l,u+s.ty.size-2,i.lines,s.ty,`${m} halo`),o&&i.n!=null)o(d,i);a+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s,n)=>{let o=this.G.noteSpots&&this.G.noteSpots.get(n);if(o){this.placed.push(o.r),this.drawSticky(this.layers.notes,o.inner,o.lines,o.text);return}let a=this.st.stack&&this.band?Math.min(130,Math.max(84,this.band.x1-(this.G.colX[0]+this.G.colW[0])-52)):this.st.stack?130:176,i=pt(s.text,a,this.T.note),d=Math.max(...i.map((u)=>ht(u,this.T.note)))+24,l=i.length*this.T.note.lh+18;if(s.link){let[u,g]=s.link.map((r)=>this.B.owner[r]),f=this.B.links.findIndex((r)=>r.from===u&&r.to===g||r.from===g&&r.to===u),p=f>=0&&this.routes[f];if(!p)return;let h=this.place({w:d+8,h:l+8},p.pts,e);if(!h)return;if(this.placed.push(h.r),h.leader)this.R("k-ink3 lead",this.rc.line(h.leader[0][0],h.leader[0][1],h.leader[1][0],h.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,ct(h.r,-4),i,s.text);return}let m=this.G.box[s.block];if(!m)return;let c=this.place.around({w:d+8,h:l+8},ct(m,2),e,this.extent());if(!c)return;this.placed.push(c),this.drawSticky(this.layers.notes,ct(c,-4),i,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((p)=>p.flows)):null;this.litLinks=e?new Set(this.B.links.map((p,h)=>p.flows.some((r)=>s.has(r))?h:-1).filter((p)=>p>=0)):null;for(let p of this.labEls||[]){let h=e&&e.steps.some((b)=>b.from!==b.to&&this.linkFor(b.from,b.to)===p.i),r=!!e&&!this.litLinks.has(p.i);p.g.classList.toggle("gone",p.plain?!e||h||r:p.spine&&!!e||!!h||r)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((p)=>p instanceof Element?this.boxOf(p):p);for(let p of this.labEls||[])if(!p.g.classList.contains("gone"))n.push(this.boxOf(p.g));let o=!!(this.band&&(this.st.stack||this.wideInline())),a=Pe(n,this.band||this.stackBand()||this.dialogBand(),this.st.stack||o),i={};e.steps.forEach((p)=>{if(p.from!==p.to){let h=this.linkFor(p.from,p.to);if(h>=0){let r=this.B.links[h].from===p.from?"f":"r";(i[h]=i[h]||new Set).add(r)}}});let d={};e.steps.forEach((p,h)=>{if(p.from!==p.to){let r=this.linkFor(p.from,p.to);if(r>=0){let b=i[r].size>1?`${r}:${this.B.links[r].from===p.from?"f":"r"}`:String(r);(d[b]=d[b]||[]).push(h)}}});let l=e.steps.map((p)=>{if(p.from===p.to)return null;let h=this.linkFor(p.from,p.to);if(h<0)return null;let r=this.routes[h].pts;return this.B.links[h].from===p.from?r:i[h].size>1?fe([...r].reverse(),-11):[...r].reverse()}),m=e.steps.map((p)=>p.from!==p.to&&this.linkFor(p.from,p.to)<0?this.loose(p.from,p.to,e.steps).pts:null),c=o?[...this.routes.filter((p,h)=>p&&this.litLinks.has(h)).map((p)=>p.pts),...l.filter(Boolean)]:this.routes.filter(Boolean).map((p)=>p.pts),u=[],g=new Set,f=this.st.stack&&this.band?e.steps.map((p,h)=>h).sort((p,h)=>(e.steps[h].from===e.steps[h].to?1:0)-(e.steps[p].from===e.steps[p].to?1:0)||p-h):e.steps.map((p,h)=>h);for(let p of f){let h=e.steps[p],r=h.risk?"red":h.stop?"ink2":"marker",b=h.from===h.to?-1:this.linkFor(h.from,h.to);this.seed=kt(`path-${e.id}-${p}`);let k=this.el("g",{class:"step","data-step":p},t);if(b<0){let L=this.drawLoose(k,h,e.steps,r,!!h.risk,this.T.step,p,this.el("g",{class:"step","data-step":p},this.layers.pathRing),a,[...c,...m.filter(($,T)=>$&&T!==p)]);if(h.stop){let $=this.boxOf(k);this.octagon(k,$.x-12,$.y+11)}this.wireStep(L,p,e),u.push(L)}else{let L=this.B.links[b].from===h.from,$=i[b].size>1,T=l[p],A=$?`${b}:${L?"f":"r"}`:String(b),z=this.el("g",{class:"hl"},k);this.R("k-hl",this.rc.path(this.arrowPath(T),this.O({strokeWidth:12,roughness:0.5})),z);let x=r==="red"?"k-red":r==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(k,T,2.8,h.risk?[11,8]:null,"fill",x,x.replace("k-","fh-")),h.stop){let w=T.length>2?T[Math.floor(T.length/2)]:[(T[0][0]+T[1][0])/2,(T[0][1]+T[1][1])/2];this.octagon(k,w[0],w[1]),a.add({x:w[0]-12,y:w[1]-12,w:24,h:24})}if(!g.has(A)){g.add(A);let w=d[A].map((H)=>{let D=e.steps[H];return{n:H,text:D.say,tone:D.risk?"red":D.stop?"ink2":"marker"}}),v=[...c,...m.filter(Boolean)],R=this.stepLabelW(T,v),O=this.rowsOf(w,this.T.step,R||void 0,!!R),P=a(O,T,v,!0);if(P){let H=this.el("g",{class:"step","data-step":p},t);this.leader(H,P,"k-marker"),this.drawRows(H,P.r,O,"spine",(D,N)=>this.wireStep(D,N.n,e)),u.push(H)}}}this.wireStep(k,p,e)}t.append(...u)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(o,a)=>[e+Math.cos(Math.PI/8+a*Math.PI/4)*10,s+Math.sin(Math.PI/8+a*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((o)=>o.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((w)=>this.items[w]),n=new Set(s),o=(w)=>this.items[w]&&this.items[w].type==="component",a=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=a&&a.scope==="process"?this.B.blocks.filter((w)=>w.id!==t&&w.frame===a.id).map((w)=>w.id):[],d=(w)=>{if(n.has(w))return w;let v=this.blockOf[w];if(!v||v===t)return null;return i.includes(v)?`sib:${v}`:`ghost:${v}`},l=Object.values(this.flows).filter((w)=>n.has(w.from)||n.has(w.to)),m=this.walkFlows(),c=e.kind==="worker",u=(w)=>w.kind!=="control"&&(c||w.critical||w.mode==="sync"),g=l.filter((w)=>n.has(w.to)&&o(w.to)&&!n.has(w.from)&&d(w.from)&&w.kind!=="control"),f=g.filter((w)=>m.has(w.id)).sort((w,v)=>m.get(w.id)-m.get(v.id)),p=g.filter((w)=>w.kind==="sync"),h=[...new Set((f.length?f:p.length?p:g).map((w)=>w.to))],r={},b=(w)=>{r[w]=0;let v=[w];while(v.length){let R=v.shift();for(let O of l){if(O.from!==R||!n.has(O.to)||!o(O.to)||Object.hasOwn(r,O.to)||!u(O))continue;r[O.to]=r[R]+1,v.push(O.to)}}};for(let w of h)if(!Object.hasOwn(r,w))b(w);if(!Object.keys(r).length&&s.some(o))b(s.find(o));let k=(w)=>l.some((v)=>m.has(v.id)&&(v.from===w||v.to===w)),L=Object.keys(r).sort((w,v)=>r[w]-r[v]||(k(v)?1:0)-(k(w)?1:0)||s.indexOf(w)-s.indexOf(v)),$=new Set(L),T={};for(let w of s){if(!o(w)||$.has(w))continue;let v=l.filter((O)=>O.kind==="control"&&(O.from===w&&$.has(O.to)||O.to===w&&$.has(O.from)));if(!v.length)continue;let R=v.map((O)=>O.from===w?O.to:O.from).sort((O,P)=>r[O]-r[P])[0];T[w]=R}let A=s.filter((w)=>this.items[w].type==="store"&&this.items[w].medium==="memory"),z=s.filter((w)=>o(w)&&!$.has(w)&&!T[w]),x=s.filter((w)=>!o(w)&&!A.includes(w));return{b:e,ids:s,mine:n,node:d,touching:l,path:L,depth:r,guards:T,heap:A,rest:z,others:x,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,o=pt(s.label,n,this.T.member),a=this.shapeOf(t),i=a&&a.role?pt(a.role,n,this.T.mrole):[],d=s.status!=="live",l=a&&a.shape==="guard"?20:0;return{name:o,role:i,h:Math.max(78,14+o.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(d?20:0)+14+l)}}memberPath(t,e){let{x:s,y:n,w:o,h:a}=e;if(t==="gate")return`M ${s} ${n} L ${s+o} ${n+a*0.12} L ${s+o} ${n+a*0.88} L ${s} ${n+a} Z`;if(t==="relay")return`M ${s} ${n} H ${s+o-16} L ${s+o} ${n+a/2} L ${s+o-16} ${n+a} H ${s} L ${s+8} ${n+a/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+o} V ${n+a-24} Q ${s+o} ${n+a-8} ${s+o/2} ${n+a} Q ${s} ${n+a-8} ${s} ${n+a-24} Z`;let i=t==="watcher"?Math.min(a/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+o} V ${n+a} H ${s} Z`;return`M ${s+i} ${n} H ${s+o-i} Q ${s+o} ${n} ${s+o} ${n+i} V ${n+a-i} Q ${s+o} ${n+a} ${s+o-i} ${n+a} H ${s+i} Q ${s} ${n+a} ${s} ${n+a-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>ht(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[o,a]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,d=pt(e.name,n-i-12,this.T.link);return{w:n,h:o+d.length*this.T.link.lh+a,name:d,sil:s,top:o,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,o=this.G.box[e],a=me.has(n.kind),i=this.walkFlows(),d={},l={},m=60,c=30,u=pt(n.name,520,this.T.title),g=pt(n.role,560,this.T.role),f=u.length*this.T.title.lh+g.length*this.T.role.lh+50,p=new Map;for(let S of s.touching){let F=s.node(S.from),_=s.node(S.to);if(!F||!_||F===_)continue;let Q=[F,_].sort().join("|");if(!p.has(Q))p.set(Q,{a:F,z:_,flows:[],back:!1,nums:[]});let K=p.get(Q);if(K.flows.push(S),F!==K.a)K.back=!0}for(let[S,F]of i){let _=this.flows[S];if(!_)continue;let Q=s.node(_.from),K=s.node(_.to);if(Q&&K&&Q!==K){let et=p.get([Q,K].sort().join("|"));if(et)et.nums.push([F,_]);continue}if(Q&&Q===K&&Q.startsWith("ghost:")){let et=[...p.values()].filter((st)=>(st.a===Q||st.z===Q)&&st.nums.length).sort((st,it)=>it.flows.filter((dt)=>dt.critical).length-st.flows.filter((dt)=>dt.critical).length)[0];if(et)et.nums.push([F,_])}}let h=[...p.values()];for(let S of h){S.nums.sort((Q,K)=>Q[0]-K[0]),S.strength=Math.max(...S.flows.map((Q)=>Q.kind==="control"?0:Q.mode==="async"?1:2));let F=S.flows.find((Q)=>s.node(Q.from)===S.a&&i.has(Q.id))||S.flows.find((Q)=>s.node(Q.from)===S.a)||S.flows[0],_=S.flows.map((Q)=>Q.label).find(Boolean);if(S.size=S.nums.length?this.rowsOf(S.nums.map(([Q,K])=>({n:Q-1,text:K.label||this.walkSteps()[Q-1].say,tone:"marker"})),this.T.link,104):_?this.rowsOf([{text:F.label||_}],this.T.link,104):null,F&&s.node(F.from)!==S.a)[S.a,S.z]=[S.z,S.a]}let r=new Set(s.path),b=(S)=>S.nums.length>0||[S.a,S.z].some((F)=>s.heap.includes(F)||F.startsWith("sib:"))||r.has(S.a)&&r.has(S.z)||s.guards[S.a]===S.z||s.guards[S.z]===S.a||(r.has(S.a)||r.has(S.z))&&s.mine.has(S.a)&&s.mine.has(S.z);for(let S of h)S.tier=b(S)?0:2;let k=(S)=>S.strength*10+S.flows.filter((F)=>F.critical).length;for(let S of new Set(h.flatMap((F)=>[F.a,F.z]))){if(r.has(S)||h.some((_)=>_.tier<2&&(_.a===S||_.z===S)))continue;let F=h.filter((_)=>_.a===S||_.z===S).sort((_,Q)=>k(Q)-k(_))[0];if(F)F.tier=1}let L=(S,F)=>Math.max(0,...h.filter((_)=>_.size&&_.tier<2&&(_.a===S&&_.z===F||_.a===F&&_.z===S)).map((_)=>_.size.w));if(a){let S=s.ids.filter((st)=>this.items[st].type==="store"),F=s.ids.filter((st)=>this.items[st].type!=="store"),_=f;for(let st of S){let it=this.contentsCard(this.items[st]);d[st]={x:0,y:_,w:it.w,h:it.h},l[st]={kind:"card",card:it},_+=it.h+m}let Q=Math.max(...S.map((st)=>d[st].w)),K=Math.max(90,...F.map((st)=>Math.max(...S.map((it)=>L(st,it)+30)))),et=f;for(let st of F){let it=this.memberW(st,200),dt=this.memberSize(st,it);d[st]={x:Q+K,y:et,w:it,h:dt.h},l[st]={kind:"member",size:dt},et+=dt.h+m}}else{let S=[];for(let E of s.path)(S[s.depth[E]]=S[s.depth[E]]||[]).push(E);let F={},_={};S.forEach((E,B)=>E.forEach((I,U)=>{F[I]=B,_[I]=U}));let Q={};for(let[E,B]of Object.entries(s.guards))(Q[B]=Q[B]||[]).push(E);for(let[E,B]of Object.entries(Q)){let I=F[E],U=Math.min(...S[I].map((G)=>_[G])),X=Math.max(...S[I].map((G)=>_[G])),q=U;B.forEach((G,W)=>{if(F[G]=I,W%2===0)q-=1,_[G]=q;else X+=1,_[G]=X;S[I].push(G)})}let K=Object.keys(F),et=S.length,st=S.map((E)=>Math.max(...E.map((B)=>this.memberW(B,196)))),it={};for(let E of K)it[E]=this.memberSize(E,st[F[E]]);let dt=[...new Set(K.map((E)=>_[E]))].sort((E,B)=>E-B),gt=Object.fromEntries(dt.map((E)=>[E,Math.max(...K.filter((B)=>_[B]===E).map((B)=>it[B].h))])),xt=[];for(let E=0;E<et-1;E++){let B=64;for(let I of S[E])for(let U of S[E+1])if(_[I]===_[U])B=Math.max(B,L(I,U)+24);xt[E]=Math.min(B,150)}let Ot=[],te=0;for(let E=0;E<et;E++)Ot[E]=te,te+=st[E]+(E<et-1?xt[E]:0);let $e=te,Me={};dt.slice(0,-1).forEach((E,B)=>{let I=dt[B+1],U=52;for(let X of K)for(let q of K)if(_[X]===E&&_[q]===I&&F[X]===F[q])U=Math.max(U,L(X,q)?h.find((G)=>G.a===X&&G.z===q||G.a===q&&G.z===X).size.h+22:0);Me[E]=Math.min(U,110)});let Se={},ae=f;dt.forEach((E)=>{Se[E]=ae,ae+=gt[E]+(Me[E]||0)});for(let E of K){let B=st[F[E]];d[E]={x:Ot[F[E]],y:Se[E in _?_[E]:0]+(gt[_[E]]-it[E].h)/2,w:B,h:it[E].h},l[E]={kind:"member",size:it[E]}}let ie=ae,re=s.heap;if(re.length){let E=K.filter((V)=>h.some((Z)=>Z.a===V&&re.includes(Z.z)||Z.z===V&&re.includes(Z.a))).map((V)=>F[V]),B=E.length?Math.min(...E):0,I=E.length?Math.max(...E):et-1;if(I===B&&et>1)if(I<et-1)I+=1;else B-=1;let U=et?Ot[B]:0,X=Math.max(et?Ot[I]+st[I]-U:0,420),q=X-120-this.pillW("in memory"),G=re.map((V)=>{let Z=this.shapeOf(V);return{m:V,name:pt(this.labelOf(V),q,this.T.member),role:pt(Z&&Z.role?Z.role:this.items[V].what||"",q,this.T.mrole)}}),W=ie+m-12;for(let V of G){let Z=Math.max(70,16+V.name.length*this.T.member.lh+V.role.length*this.T.mrole.lh+16);d[V.m]={x:U,y:W,w:X,h:Z},l[V.m]={kind:"heap",lines:V},W+=Z+18}ie=W-18}let C=[...[...s.rest,...s.others].map((E)=>({id:E,w:this.memberW(E,196),h:this.memberSize(E,this.memberW(E,196)).h})),...s.sibs.map((E)=>({id:`sib:${E}`,w:226,h:this.sibSize(E).h}))];if(C.length){let E={...d},B=(q)=>{let G=h.filter((W)=>W.a===q||W.z===q).map((W)=>W.a===q?W.z:W.a).filter((W)=>E[W]).map((W)=>E[W].x+E[W].w/2);return G.length?G.reduce((W,V)=>W+V,0)/G.length:null};C.forEach((q,G)=>{let W=B(q.id);q.want=W==null?q.id.startsWith("sib:")?1/0:G*1000:W}),C.sort((q,G)=>(q.id.startsWith("sib:")?1:0)-(G.id.startsWith("sib:")?1:0)||q.want-G.want);let I=ie+m+10,U=Math.max(...C.map((q)=>q.h)),X=0;for(let q of C){let G=Number.isFinite(q.want)?q.want-q.w/2:X,W=Math.max(X,Math.min(G,X+40));d[q.id]={x:W,y:I+(U-q.h)/2,w:q.w,h:q.h},l[q.id]=q.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(q.id.slice(4))}:{kind:"member",size:this.memberSize(q.id,q.w)},X=W+q.w+52}ie=I+U}}let $=Object.values(d),T=Math.max(...$.map((S)=>S.x+S.w),ht(u[0],this.T.title)+40),A=Math.max(...$.map((S)=>S.y+S.h)),z={x:-c,y:0,w:T+c*2,h:A+c},x=[...new Set(h.flatMap((S)=>[S.a,S.z]).filter((S)=>S.startsWith("ghost:")))].map((S)=>S.slice(6)),w=(S)=>{if(this.K[S].kind==="actor")return!0;let _=s.touching.filter((K)=>(this.blockOf[K.from]===S||this.blockOf[K.to]===S)&&K.kind!=="control"),Q=_.filter((K)=>i.has(K.id)).sort((K,et)=>i.get(K.id)-i.get(et.id))[0]||_.find((K)=>K.kind==="sync");if(Q)return this.blockOf[Q.from]===S&&s.path.includes(Q.to);return this.G.col[S]<this.G.col[e]},v=(S)=>{let F=h.filter((K)=>K.a===`ghost:${S}`||K.z===`ghost:${S}`).map((K)=>K.a===`ghost:${S}`?K.z:K.a).filter((K)=>d[K]),_=F.filter((K)=>s.path.includes(K)).sort((K,et)=>s.depth[K]-s.depth[et]),Q=(w(S)&&_.length?_.slice(0,1):F).map((K)=>d[K].y+d[K].h/2);return Q.length?Q.reduce((K,et)=>K+et,0)/Q.length:A/2},R=(S)=>yt(Math.max(0,...h.filter((F)=>F.size&&F.tier<2&&S.some((_)=>F.a===`ghost:${_}`||F.z===`ghost:${_}`)).map((F)=>F.size.w))+24,64,160),O=x.filter(w),P=x.filter((S)=>!w(S)),H=(S,F)=>{let _=S.map((K)=>({o:K,s:this.ghostSize(K),c:v(K)})).sort((K,et)=>K.c-et.c),Q=-1/0;for(let K of _){let et=Math.max(Q+26,K.c-K.s.h/2);d[`ghost:${K.o}`]={x:F(K.s.w),y:et,w:K.s.w,h:K.s.h},l[`ghost:${K.o}`]={kind:"ghost",size:K.s,o:K.o},Q=et+K.s.h}},D=R(O),N=R(P);H(O,(S)=>z.x-D-S),H(P,()=>z.x+z.w+N);let Y=Object.values(d),j=Math.min(z.x,...Y.map((S)=>S.x))-30,tt=Math.min(0,...Y.map((S)=>S.y))-26,ut=Math.max(z.x+z.w,...Y.map((S)=>S.x+S.w))+30,Rt=Math.max(z.y+z.h,...Y.map((S)=>S.y+S.h))+30,$t=ut-j,rt=Rt-tt,at=Math.min(o.w/$t,o.h/rt)*1.25,Mt=[o.x+o.w/2,o.y+o.h/2],St=Mt[0]-$t*at/2-j*at,Ht=Mt[1]-rt*at/2-tt*at,lt=this.el("g",{class:"inside-art",transform:`translate(${St} ${Ht}) scale(${at})`},t);this.inK=at,this.inBox={x:St+j*at,y:Ht+tt*at,w:$t*at,h:rt*at};let _t=s.path[0]&&d[s.path[0]],oe=O.length?d[`ghost:${O[0]}`]:_t;this.inAnchor={x:St+(oe?Math.min(oe.x,z.x)-30:j)*at,y:Ht+(_t?_t.y+_t.h/2:rt/2)*at},this.seed=kt(`inside-${e}`);let Wt=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(z.x,z.y,z.w,z.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),lt);let Pt=this.el("g",{class:"in-title"},lt);this.text(Pt,z.x+22,40,u,this.T.title,""),this.text(Pt,z.x+22,40+(u.length-1)*this.T.title.lh+28,g,this.T.role,"t-ink2");let Ct=[{x:z.x+14,y:8,w:Math.max(ht(u[0],this.T.title),...g.map((S)=>ht(S,this.T.role)))+20,h:f-30}];if(Wt){let S=Wt.toUpperCase(),F=ht(S,this.T.lane)+16,_=this.text(lt,z.x+z.w-F-8,24,[S],this.T.lane,"t-caps t-ink3");_.setAttribute("letter-spacing","1.2"),_.classList.add("in-tag"),Ct.push({x:z.x+z.w-F-14,y:8,w:F+12,h:24})}let Ft={};for(let[S,F]of Object.entries(d))if(Ct.push(ct(F,5)),l[S].kind==="member"||l[S].kind==="card"||l[S].kind==="heap")Ft[S]=this.marksOf(S,F),Ct.push(...Ft[S].map((_)=>ct(_,2)));let Gt=[],Dt=[],Bt=[...new Set(Object.values(d).flatMap((S)=>[S.x,S.x+S.w]))].sort((S,F)=>S-F);for(let S=0;S<Bt.length-1;S++)if(Bt[S+1]-Bt[S]>30&&!Object.values(d).some((F)=>F.x<Bt[S]+1&&F.x+F.w>Bt[S+1]-1))Gt.push((Bt[S]+Bt[S+1])/2);Gt.push(j+14,ut-14);let At=[...new Set(Object.values(d).flatMap((S)=>[S.y,S.y+S.h]))].sort((S,F)=>S-F);for(let S=0;S<At.length-1;S++)if(At[S+1]-At[S]>26&&!Object.values(d).some((F)=>F.y<At[S]+1&&F.y+F.h>At[S+1]-1))Dt.push((At[S]+At[S+1])/2);Dt.push(Rt-14,f-11,tt+14);let Qt=rs(d,Gt,Dt,Ct.slice(0,Wt?2:1)),qt=[],Zt=[...h].sort((S,F)=>S.tier-F.tier||F.nums.length-S.nums.length||F.strength-S.strength||(S.a.startsWith("ghost:")?1:0)-(F.a.startsWith("ghost:")?1:0)),Kt=new Map;for(let S of Zt){let F=Qt(S.a,S.z,qt);Kt.set(S,F),qt.push(F.pts)}cs([...Kt.values()]);let ue=this.el("g",{},lt),ze=this.el("g",{},lt),Nt=this.el("g",{},lt),It=this.el("g",{},lt);for(let[S,F]of Object.entries(d)){let _=l[S];if(_.kind==="member")this.drawMember(Nt,S,F,_.size,Ft[S]);else if(_.kind==="card")this.drawCard(Nt,{id:S,...F,..._.card},Ft[S]);else if(_.kind==="heap")this.drawHeap(Nt,S,F,_.lines,Ft[S]);else if(_.kind==="sib")this.drawSib(Nt,S.slice(4),F,_.size);else if(_.kind==="ghost")this.drawGhost(ue,_.o,F,_.size)}let Xt=Pe(Ct),Jt=[...Kt.values()].map((S)=>S.pts);for(let S of Zt){let F=Kt.get(S),_=S.nums.length>0,Q=S.a.startsWith("ghost:")||S.z.startsWith("ghost:"),K=S.tier===2,et=this.el("g",{class:`edge${_?" lit":""}${K?" faint":""}`,"data-a":S.a,"data-b":S.z},ze);this.el("path",{d:this.arrowPath(F.pts),class:"hit"},et);let st=_?"k-marker":K||S.strength===0?"k-ink3":S.strength===1||Q?"k-ink2":"k-ink";if(this.seed=kt(`edge-${S.a}-${S.z}`),this.drawArrow(et,F.pts,_?2.6:S.strength===0?1.5:1.9,_?null:S.strength===0?[2,6]:S.strength===1?[9,7]:null,S.strength===2||_?"fill":"open",st,st.replace("k-","fh-")),S.back)this.drawArrow(et,[...F.pts].reverse().slice(0,2),1.4,null,"open",st,st.replace("k-","fh-"));if(!S.size)continue;let it=Xt(S.size,F.pts,Jt.filter((gt)=>gt!==F.pts));if(!it)continue;let dt=this.el("g",{class:`elab${_?" lit":""}${K?" faint":""}`,"data-a":S.a,"data-b":S.z},It);if(it.leader)this.R("k-ink3",this.rc.line(it.leader[0][0],it.leader[0][1],it.leader[1][0],it.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),dt);this.drawRows(dt,it.r,S.size,_?"spine":"plain"),this.el("title",{},dt).textContent=S.flows.map((gt)=>gt.label).filter(Boolean).join("; ")}for(let S of this.B.callouts||[]){let F=pt(S.text,170,this.T.note),_=Math.max(...F.map((gt)=>ht(gt,this.T.note)))+24,Q=F.length*this.T.note.lh+18,K=null;if(S.link){let gt=Zt.find((Ot)=>Ot.a===S.link[0]&&Ot.z===S.link[1]||Ot.a===S.link[1]&&Ot.z===S.link[0]),xt=gt&&Xt({w:_,h:Q},Kt.get(gt).pts,Jt);if(xt&&xt.leader)this.R("k-ink3",this.rc.line(xt.leader[0][0],xt.leader[0][1],xt.leader[1][0],xt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),It);K=xt&&xt.r}else{let gt=d[S.source]||(S.block===e?d[s.path[0]]:null);if(!gt)continue;K=Xt.around({w:_,h:Q},gt,Jt,z)}if(!K)continue;this.drawSticky(It,K,F,S.text);let et=St+(K.x-30)*at,st=Ht+(K.y-30)*at,it=Math.max(this.inBox.x+this.inBox.w,St+(K.x+K.w+30)*at),dt=Math.max(this.inBox.y+this.inBox.h,Ht+(K.y+K.h+30)*at);this.inBox={x:Math.min(this.inBox.x,et),y:Math.min(this.inBox.y,st),w:0,h:0},this.inBox.w=it-this.inBox.x,this.inBox.h=dt-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,et)}}sibSize(t){let e=this.K[t],s=pt(e.name,200,this.T.member),n=pt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=kt(`note-${n}`);let o=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:kt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),o),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),o),this.text(o,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),o}contentsCard(t){let e=t.holds.map((a)=>{let i=pt(a.text,340,this.T.hold),d=a.note?pt(a.note,340,this.T.small):[];return{h:a,what:i,sub:d,height:i.length*this.T.hold.lh+d.length*this.T.small.lh+14}}),s=pt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((a,i)=>a+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let o=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),o),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let a=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,a+9,i.h.sealed);this.text(n,e.x+40,a+13,i.what,this.T.hold,"");let d=a+13+(i.what.length-1)*this.T.hold.lh;for(let l of i.sub)d+=this.T.small.lh,this.text(n,e.x+40,d,[l],this.T.small,"t-ink3");a+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((o)=>{if(o.dataset.a===e||o.dataset.b===e)o.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let d=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),d);let l=a.status!=="live",m=a.type==="actor",c=a.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=kt(`member-${e}`),c==="pool")for(let p of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+p,s.y-p,s.w,s.h,this.O({strokeWidth:1.2})),i);let u=this.memberPath(c,s),g=this.O({strokeWidth:2,...l||m?{strokeLineDash:[7,6]}:{}});if(c==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:u},i),this.R(m?"k-ink2":"k-ink",this.rc.path(u,g),i),c==="queue")for(let p of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*p,s.y,s.x+s.w*p,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(c==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(c==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(a.type==="store")this.storeGlyph(a.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(c,i,s.x+32,s.y+38,40,"k-ink2");let f=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,f,n.name,this.T.member,""),f+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,f,n.role,this.T.mrole,"t-ink2");if(l)this.pill(i,s.x+62,s.y+s.h-26,a.status,"warn");this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(p)=>{if(this.dragMoved)return;p.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(p)=>{if(p.key==="Enter")p.preventDefault(),p.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}, inside the process`},t);this.seed=kt(`heap-${e}`);let d=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),d),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(l)=>{if(this.dragMoved)return;l.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(l)=>{if(l.key==="Enter")l.preventDefault(),l.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${o.name}, in the same process`},t);this.seed=kt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),a),this.text(a,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(a,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),o.members.filter((d)=>this.items[d]&&this.items[d].type==="component").slice(0,5).forEach((d,l)=>this.glyph((this.shapeOf(d)||{}).shape||"module",a,s.x+26+l*40,s.y+s.h-22,26,"k-ink3")),a.addEventListener("click",(d)=>{if(this.dragMoved)return;d.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(d)=>{if(d.key==="Enter"||d.key===" ")d.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${o.name}`},t);this.seed=kt(`ghost-${e}`);let i=this.doodle(),d={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),a),i.person(a,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),a),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),a);else if(n.sil==="chip")this.outline("chip",a,{x:s.x,y:s.y,w:s.w,h:s.h-9},d);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,a,s,d);else if(this.outline("key",a,s,{...d,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(a,s.x+14,s.y+s.h/2,0.3);this.text(a,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),a.addEventListener("click",(l)=>{if(this.dragMoved)return;l.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(l)=>{if(l.key==="Enter"||l.key===" ")l.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,o=0,a=!this.o.dialog&&He();if(this.root.classList.toggle("printing",a),this.root.classList.toggle("inline-fit",this.fitInline()&&!a),!this.o.dialog&&!a&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),d=this.sizeOf(e,!1,!1,0);s=Math.min(t/d.w,i/d.h)<0.84;let l=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let m=this.sizeOf("wide",!0,!1,0);if(Math.min(t/m.w,i/m.h)<l)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1,0).w<l}if(!s&&!a&&this.fitInline()&&e==="wide"){let i=this.sizeOf("wide",!1,!1,0);if(t/i.w<0.84){for(let d=Math.max(1,i.cols)-1;d>=1;d--)if(o=d,t/this.sizeOf("wide",!1,!1,d).w>=0.84)break;if(t/this.sizeOf("wide",!1,!1,o).w<0.84)e="tall",o=0}}if(!s&&e==="tall")n=this.B.paths.length>0&&t<480||t/this.sizeOf("tall",!1,!1,0).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n,o)!==this.key)this.lay(e,s,n,o);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(a);if(cancelAnimationFrame(this.anim),this.setVB(a?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s,n=0){let o=this.frameW(s);return`${this.rev}|${t}|${hs}|${e}|${s}|${n}|${o}`}lay(t,e,s,n=0){this.key=this.layoutKey(t,e,s,n),this.st.layout=t,this.st.stack=s,this.st.cols=n,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s,n=0){let o=this.layoutKey(t,e,s,n);if(!this.full[o]){if(o!==this.key)this.lay(t,e,s,n);let a=this.margin(e,s);this.full[o]={w:this.G.ext.w+a*2,h:this.G.ext.h+a*2,cols:this.G.colX.length}}return this.full[o]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let l=this.st.shape&&this.inBox?null:this.extentBox(),m=l?l.w+e*2:this.inBox.w*1.06,c=l?l.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(m)} / ${Math.round(c)}`,this.canvas.style.height="auto";return}let s=this.fitInline()?this.extentBox():this.G.ext,n=s.w+e*2,o=s.h+e*2;this.canvas.style.aspectRatio="";let a=this.canvas.getBoundingClientRect().width,i=this.o.compact?a/n:Math.max(a/n,0.84),d=this.fitInline()&&(this.st.cols>0||this.st.layout==="tall")?1:1.25;this.canvas.style.height=`${Math.ceil(this.o.fill?this.maxH():this.fitInline()?Math.min(o*i,o*d):Math.min(this.maxH(),o*i,o*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,o=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-o/2,w:n,h:o}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,o=n?this.union([this.G.ext,n]):this.G.ext,a={x:o.x-s,y:o.y-s,w:o.w+s*2,h:o.h+s*2},i=Math.min(1.25,t.width/a.w,t.height/a.h);if(i>=0.84)return this.center(a,i);let d=this.st.layout==="tall",l=this.G.thesis,m=l.lines.length?{x:l.x,y:l.y,w:Math.max(...l.lines.map((L)=>ht(L,this.ty.thesis))),h:l.lines.length*this.ty.thesis.lh}:null,c=ct(this.union([...Object.values(this.G.box),...this.G.frames.map((L)=>L.rect),...m?[m]:[]]),s),u=t.width/a.w>=0.84?a:c,g=(L,$,T)=>T<$?($+T)/2:yt(L,$,T),f=n&&this.wideInline()&&m?this.union([n,m]):n,p=(L)=>{if(!n)return a.w<=L?a.x+a.w/2-L/2:g(a.x+a.w/2-L/2,c.x+c.w-L,c.x);return f&&c.w<=L?g(f.x+f.w/2-L/2,Math.max(a.x,c.x+c.w-L),Math.min(a.x+a.w-L,c.x)):g(f?f.x+f.w/2-L/2:a.x,a.x,a.x+a.w-L)};if(this.o.dialog&&d){let L=Math.min(1,Math.max(0.84,t.width/a.w)),$=Math.ceil(a.h*L);if($>t.height+1){let T=t.width/L;return{x:p(T),y:a.y,w:T,h:$/L,scrollH:$}}}let h=d?Math.max(0.84,Math.min(t.width/u.w,Math.max(0.84,t.height/a.h),1.25)):0.84;if(d&&n&&(n.w+s*2>t.width/h||n.h+s*2>t.height/h))h=Math.max(0.84,Math.min(h,t.width/(n.w+s*2),t.height/(n.h+s*2)));let r=t.width/h,b=t.height/h;if(!d&&f&&(f.w+s*2>r||f.h+s*2>b))return this.fitAspect(ct(f,s));let k=d&&n&&n.h+s*2>b?n.y-s:f?f.y+f.h/2-b/2:a.y;return{x:d?p(r):g(f?f.x+f.w/2-r/2:a.x,a.x,a.x+a.w-r),y:g(k,a.y,a.y+a.h-b),w:r,h:b}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let o=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(o,1.25));let a=18/this.ty.name.size;if(o>=a)return this.center(n,Math.min(o,1.25));let i=Math.min(1,Math.max(a,t.width/n.w,t.height/n.h)),d=t.width/i,l=t.height/i;return{x:n.w>d?n.x:n.x-(d-n.w)/2,y:n.h>l?n.y:n.y-(l-n.h)/2,w:d,h:l}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:o,w:a,h:i}=t;if(a/i>s){let d=a/s;o-=(d-i)/2,i=d}else{let d=i*s;n-=(d-a)/2,a=d}return{x:n,y:o,w:a,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,o=t.w*n,a=t.h*n,i=this.inBox,d=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-d<a*0.75?d:yt(this.inAnchor.y-a*0.42,d,i.y+i.h*1.03-a),w:o,h:a}}freezeScroll(){if(!this.scrollY||!this.st.vb)return;let t=this.canvas.getBoundingClientRect(),e=this.svg.getBoundingClientRect().height||t.height,s=this.st.vb,n=this.canvas.scrollTop;this.setVB({x:s.x,y:s.y+n/e*s.h,w:s.w,h:t.height/e*s.h})}setVB(t){let e=t.scrollH||0;if(e){if(!this.scrollY)this.scrollY=!0,this.root.classList.add("scroll-y"),this.canvas.scrollTop=0;this.svg.style.height=`${e}px`}else if(this.scrollY)this.scrollY=!1,this.root.classList.remove("scroll-y"),this.svg.style.height="",this.canvas.scrollTop=0;if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let s=this.canvas.getBoundingClientRect().width;if(s)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/s)})`);let n=this.st.shape&&this.inBox?this.inBox:this.G.ext,o={fl:n.x<t.x-4,ft:n.y<t.y-4,fr:n.x+n.w>t.x+t.w+4,fb:n.y+n.h>t.y+t.h+4};for(let[a,i]of Object.entries(o))this.svg.style.setProperty(`--${a}`,i?a==="fl"||a==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(o).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),t.scrollH){this.setVB(t),this.canvas.scrollTop=0;return}if(this.scrollY)this.freezeScroll();if(this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),o=e||520,a=(d)=>d<0.5?4*d*d*d:1-Math.pow(-2*d+2,3)/2,i=(d)=>{let l=Math.min(1,(d-n)/o),m=a(l);if(this.setVB({x:s.x+(t.x-s.x)*m,y:s.y+(t.y-s.y)*m,w:s.w+(t.w-s.w)*m,h:s.h+(t.h-s.h)*m}),l<1)this.anim=requestAnimationFrame(i)};this.anim=requestAnimationFrame(i)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,d)=>{let l=this.canvas.getBoundingClientRect(),m=this.st.vb;return[m.x+(i-l.left)/l.width*m.w,m.y+(d-l.top)/l.height*m.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e),scrollTop:this.canvas.scrollTop}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let d=this.canvas.getBoundingClientRect(),l=s.vb.w/d.width;if(e.size===1){if(this.scrollY&&i.pointerType==="touch")return;let[m,c]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],u=i.clientX-m,g=i.clientY-c;if(Math.hypot(u,g)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)if(cancelAnimationFrame(this.anim),this.scrollY)this.canvas.scrollTop=s.scrollTop-g;else this.setVB({...s.vb,x:s.vb.x-u*l,y:s.vb.y-g*l})}else if(e.size===2&&s.pts.size===2){if(this.scrollY){this.freezeScroll(),s={vb:{...this.st.vb},pts:new Map(e),scrollTop:0};return}let[m,c]=[...e.values()],[u,g]=[...s.pts.values()],f=Math.hypot(u[0]-g[0],u[1]-g[1])/Math.max(Math.hypot(m[0]-c[0],m[1]-c[1]),1),p=(u[0]+g[0])/2,h=(u[1]+g[1])/2,r=s.vb.x+(p-d.left)*l,b=s.vb.y+(h-d.top)*l;this.dragMoved=!0,this.setVB({x:r-(r-s.vb.x)*f,y:b-(b-s.vb.y)*f,w:s.vb.w*f,h:s.vb.h*f})}});let o=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e),scrollTop:this.canvas.scrollTop}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;if(this.scrollY&&!i.ctrlKey&&!i.metaKey)return;if(i.preventDefault(),this.scrollY)this.freezeScroll();cancelAnimationFrame(this.anim);let d=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[l,m]=n(i.clientX,i.clientY),c=this.st.vb;this.setVB({x:l-(l-c.x)*d,y:m-(m-c.y)*d,w:c.w*d,h:c.h*d}),this.zoomed(l,m)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let a=(i)=>{if(this.scrollY)this.freezeScroll();let d=this.st.vb,l=d.x+d.w/2,m=d.y+d.h/2;this.animateTo({x:l-d.w*i/2,y:m-d.h*i/2,w:d.w*i,h:d.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let d=i.target.closest("button")&&i.target.closest("button").dataset.z;if(d==="open"){this.o.onOpen(this.view());return}if(d==="close"){this.o.onClose();return}if(!d||!this.st.vb)return;if(d==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else a(d==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([o,a])=>this.openable(o)&&t>=a.x&&t<=a.x+a.w&&e>=a.y&&e<=a.y+a.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G){if(this.fitInline())this.sizeCanvas(He());this.animateTo(this.home())}if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let o=!n&&t.block&&this.K[t.block]?t.block:null;if(o!==this.st.sel)this.st.sel=o,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape){if(this.fitInline())this.sizeCanvas(He());this.animateTo(this.home())}if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((o)=>({id:o.id,label:o.label,tone:this.pathTone(o),title:o.title})),n=(o,a)=>`<button type="button" class="smap-chip${o.tone?` ${o.tone}`:""}" data-s="${ft(o.id||"")}"${a==null?"":` aria-pressed="${a}"`}${o.title?` title="${ft(o.title)}"`:""}>${ft(o.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((o)=>n(o,String((o.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((o)=>n(o)).join("")}`,t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(o.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((o)=>o.addEventListener("click",()=>this.o.onOpen({story:o.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=ft(e?e.here():"Whole system"),o=s.map((a,i)=>`<button type="button" data-up="${i}">${ft(a)}</button>`);if(!this.st.shape)o.push(`<b>${n}</b>`);else{let a=ft(this.K[this.st.shape].name);if(o.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${a}</button>`:`<b>${a}</b>`),this.st.part)o.push(`<b>${ft(this.labelOf(this.st.part))}</b>`)}t.innerHTML=o.join(" › "),t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(a.dataset.up)e.up(Number(a.dataset.up));else if(a.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(m)=>`<ol>${m.map((c,u)=>`<li class="${c.risk?"risk":c.stop?"stop":""}"><span class="n">${u+1}</span>${ft(c.say)}${c.waitsFor?` (waits for step ${c.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let m=this.st.part?this.shapeOf(s):null,c=this.st.part?this.labelOf(s):this.K[s].name,u=this.st.part?m?m.role:"":this.K[s].role,g=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${ft(c)}</b>${u?` · ${ft(u)}`:""}${g?`. ${ft(g)}`:""}`;let f=this.o.nav&&this.o.nav.deeper(s);if(f)n+=` <button type="button" class="smap-deeper" data-down="${ft(s)}">${ft(f)} ›</button>`}else if(t)n=`<b>${ft(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((c)=>c.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let o=this.B.spine.steps,a=!s&&t?t.id:null,i=(m)=>m.label&&m.title&&m.label!==m.title?`${m.label}: ${m.title}`:m.title||m.label,d=this.B.paths.filter((m)=>m.steps.length&&m.id!==a).map((m)=>`<div class="smap-storyline" data-story="${ft(m.id)}">${m.tone?`<span class="smap-story-dot ${ft(m.tone)}"></span>`:""}<b>${ft(i(m))}</b> ${e(m.steps)}</div>`).join("");this.readout.innerHTML=`${n}${o.length?`<div class="smap-pathline"><b>${ft(this.B.spine.title)}</b> ${e(o)}</div>`:""}${d}`;let l=this.readout.querySelector(".smap-deeper");if(l)l.addEventListener("click",()=>this.o.nav.down(l.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await ce(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,o=t?".inside-art":".overview",a=(h)=>[...e.querySelectorAll(h.split(",").map((r)=>`${o} ${r.trim()}`).join(", "))],i=(h,r)=>{let b=h.getBoundingClientRect();return{x:b.x+r,y:b.y+r,w:b.width-2*r,h:b.height-2*r}},d=(h,r)=>h.w>0&&h.h>0&&r.w>0&&r.h>0&&h.x<r.x+r.w&&r.x<h.x+h.w&&h.y<r.y+r.h&&r.y<h.y+h.h,l=(h)=>Number(h.getAttribute("font-size"))*h.getScreenCTM().a,m=(h)=>Math.min(99,...a(h).filter((r)=>r.textContent.trim()).map(l)),c=t?[...a(".part > rect.paper, .part > rect.paper2").map((h)=>[`part "${this.labelOf(h.parentNode.dataset.part)}"`,i(h,1)]),...a(".ghostcard > rect.paper, .sibcard > rect.paper").map((h)=>[h.parentNode.getAttribute("aria-label"),i(h,1)]),...a(".in-title text, .in-tag").map((h)=>["the title",i(h,1)])]:[...a(".block").map((h)=>{let r=h.querySelector("rect.hit").getBoundingClientRect(),b=12*n;return[`block "${this.nameOf(h.dataset.block)}"`,{x:r.x+b,y:r.y+b,w:r.width-2*b,h:r.height-2*b}]}),...a(".thesis text, .lanes text").map((h)=>[`the title "${h.textContent.slice(0,24)}"`,i(h,1)])];for(let h of a(".bd, .bub"))c.push([h.classList.contains("bd")?"a badge":"a question badge",i(h,1)]);let u=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",g=[];for(let h of a(".note"))g.push({el:h,r:i(h,4),say:h.textContent.slice(0,32)});for(let h of a(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!h.textContent.trim())continue;g.push({el:h.closest(u.split(",").map((r)=>`${o} ${r.trim()}`).join(", ")),r:i(h,1),say:h.textContent.slice(0,32)})}let f=[];g.forEach((h,r)=>{for(let[b,k]of c)if(d(h.r,k))f.push(`label "${h.say}" overlaps ${b}`);for(let b=r+1;b<g.length;b++)if(g[b].el!==h.el&&d(h.r,g[b].r))f.push(`labels "${h.say}" and "${g[b].say}" overlap`)});let p=t?{note:m(".note text"),part:m(".part > text"),edge:m(".elab text:not(.t-paper)")}:{note:m(".note text"),step:m(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:m(".block > text")};return{clash:[...new Set(f)],font:p,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((f,p)=>[f,p])),n=(f)=>{for(let p=f;p&&p!==t;p=p.parentNode){let h=getComputedStyle(p);if(h.display==="none"||h.visibility==="hidden"||Number(h.opacity)<0.35)return!1}return!0},o=(f)=>{if(!f.startsWith("rgb"))return 0;let p=f.slice(f.indexOf("(")+1,f.indexOf(")")).split(",").map(Number);return p.length===4?p[3]:1},a=(f)=>{let p=f.getBoundingClientRect();return{x:p.x,y:p.y,w:p.width,h:p.height}},i=(f,p)=>Math.max(0,Math.min(f.x+f.w,p.x+p.w)-Math.max(f.x,p.x))*Math.max(0,Math.min(f.y+f.h,p.y+p.h)-Math.max(f.y,p.y)),d=a(t),l=(f)=>f.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||f.parentNode,m=e.filter((f)=>f.tagName==="text"&&f.textContent.trim()&&n(f)).map((f)=>({t:f,r:a(f),i:s.get(f),u:l(f)})).filter((f)=>f.r.w>1&&i(f.r,d)>0),c=e.filter((f)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(f.tagName)&&n(f)).map((f)=>{let p=getComputedStyle(f);return{e:f,r:a(f),i:s.get(f),fill:p.fill!=="none"&&!p.fill.startsWith("url(")&&o(p.fill)*Number(p.fillOpacity)>=0.6,stroke:p.stroke!=="none"&&o(p.stroke)*Number(p.strokeOpacity)>=0.3&&parseFloat(p.strokeWidth)>0.4}}).filter((f)=>f.fill||f.stroke),u=[];for(let f of m)for(let p of c){if(p.i<=f.i||f.u.contains(p.e))continue;let h=i(f.r,p.r);if(!h)continue;let r=f.t.textContent.slice(0,32);if(p.fill){if(h>6&&h/(f.r.w*f.r.h)>0.04)u.push(`a shape is drawn over "${r}"`);continue}let b=p.e.getScreenCTM().inverse(),k=0;for(let L=f.r.y+2;L<f.r.y+f.r.h-1;L+=2.5)for(let $=f.r.x+1;$<f.r.x+f.r.w-1;$+=2.5)if(p.e.isPointInStroke(new DOMPoint($,L).matrixTransform(b)))k++;if(k>=3)u.push(`a line is drawn through "${r}"`)}let g=[...t.querySelectorAll(".note")].filter(n).map((f)=>[f.textContent.slice(0,32),a(f)]);for(let f of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(f)||getComputedStyle(f).fill!=="none")continue;let p=f.getTotalLength(),h=f.getScreenCTM();for(let[r,b]of g){let k=0;for(let L=0;L<=p;L+=4){let $=f.getPointAtLength(L).matrixTransform(h);if($.x>b.x+2&&$.x<b.x+b.w-2&&$.y>b.y+2&&$.y<b.y+b.h-2)k++}if(k>=3)u.push(`an arrow runs under the sticky note "${r}"`)}}return[...new Set(u)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==$n(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),o=n.getTotalLength(),a=[];for(let i=0;i<=o;i+=3)a.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:a}}),e=[];return t.forEach((s,n)=>{for(let o of t.slice(n+1))if(s.pts.filter((i)=>o.pts.some((d)=>Math.hypot(i.x-d.x,i.y-d.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,o.n)} and ${Math.max(s.n,o.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(o)=>o.getClientRects().length&&!o.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((o)=>o.textContent.trim()&&t(o)).map((o)=>[o,ct(this.boxOf(o),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((o)=>[o,ct(this.boxOf(o.querySelector("rect.hit")),-10)]),n=[];for(let o of this.svg.querySelectorAll(".overview .lead")){if(!t(o))continue;let a=o.parentNode,i=o.querySelector("path"),d=i.getTotalLength(),l=[];for(let u=0;u<=d;u+=2)l.push(i.getPointAtLength(u));let m=a.textContent.trim().slice(0,32),c=(u)=>l.filter((g)=>g.x>u.x&&g.x<u.x+u.w&&g.y>u.y&&g.y<u.y+u.h).length>=2;for(let[u,g]of s)if(c(g))n.push(`the leader to "${m}" runs through block "${this.nameOf(u.dataset.block)}"`);for(let[u,g]of e)if(!a.contains(u)&&!u.closest(".block")&&c(g))n.push(`the leader to "${m}" runs through "${u.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(a)=>a.left<t.left-2||a.right>t.right+2||!e&&(a.top<t.top-2||a.bottom>t.bottom+2);for(let a of this.svg.querySelectorAll(".overview .block"))if(n(a.getBoundingClientRect()))s.push(`block "${this.nameOf(a.dataset.block)}" is off screen when the map opens`);for(let a of this.svg.querySelectorAll(".overview > g > .frame"))if(n(a.getBoundingClientRect()))s.push(`group "${this.F[a.dataset.frame].label}" is off screen when the map opens`);let o=this.svg.querySelector(".overview .thesis");if(o&&n(o.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,d)=>s.push({view:t,rule:i,text:d}),o=!!this.st.shape,a=this.clashes(o);for(let i of a.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,d=o?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[l,m]of Object.entries(d))if(a.font[l]<m)n("font",`${l} text renders at ${a.font[l].toFixed(1)} px, want at least ${m}`)}if(o)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!o)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,o,a)=>{o(),await ce(2),e.push(...this.check(`${t}${n}`,a))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((o)=>o.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await ce(2),e}destroy(){this.gone=!0,Fe.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function ps(t,e,s){if(Tn(t),s.font!==!1&&s.skin!=="clean")Cn();let n=null,o=null,a=null,i=null,d=null,l=[],m,c=new Promise((b)=>{m=b}),u=(b)=>{if(s.onState)s.onState(b)},g=()=>{if(a&&a.open)a.close()},f=async(b)=>{if(!a)a=document.createElement("dialog"),a.className="smap-dialog",a.addEventListener("cancel",(k)=>{if(k.preventDefault(),!o.escape())g()}),t.append(a);if(a.setAttribute("aria-label",i.thesis),!a.open)a.showModal();if(!o)o=new De(a,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:b,onState:(k)=>{if(n.mode)n.want=k;u(k)},onOpen:()=>{},onClose:g});else o.canvas.scrollTop=0,o.refresh(),o.show(b);return await o.ready,o},p=(b,k)=>{let L=JSON.stringify(b);if(L===d){if(k)r.show(k);return}if(d=L,l=Ne(b,{derived:s.derived}),l.length){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();n=null,o=null,a=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${l.length===1?"a problem":`${l.length} problems`} to fix</b><ul>${l.map(($)=>`<li>${ft($)}</li>`).join("")}</ul></div></div>`,m();return}if(i=An(b),!n)t.replaceChildren(),n=new De(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:u,onOpen:($)=>{f($)},onClose:g}),n.ready.then(m);else n.setModel(i,k);if(o)o.setModel(i,k)},r={get problems(){return l},ready:c,update:p,show(b){if(a&&a.open)o.show(b);else if(n)n.show(b)},async reset(){if(g(),n)await n.reset()},audit:async(b={})=>{if(await c,l.length)return l.map(($)=>({view:"home",rule:"valid",text:$}));let k=n;k.root.classList.add("still"),await ce(2);let L=k.check("home",{home:!0,fit:!0});if(b.all){if(!k.o.compact)L.push(...await k.walk(""));else{let $=await f({});$.root.classList.add("still"),await $.reset(),L.push(...$.check("dialog home",{home:!0,fit:$.st.layout==="tall"}),...await $.walk("dialog ")),$.root.classList.remove("still"),g()}if(await k.reset(),be=!0,k.refresh(),await ce(2),k.o.compact)L.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else L.push(...k.check("print",{}));be=!1,k.refresh(),await ce(2)}return k.root.classList.remove("still"),L},destroy(){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=r,p(e),r}var us=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),fs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),ms=new Set(["memory","disk","bucket","keys","pages"]),gs=new Set(["sync","async","copy","control"]),zn=new Set(["live","planned","retired"]),jn=new Set(["zone","machine","process"]),Ce=new Set(["store","log"]),Hn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var Vt=(t)=>t.nodes||[];function _e(t){let e={},s={},n={},o=(i,d,l)=>{for(let m of i)e[m.id]=m,s[m.id]=d,n[m.id]=l,o(Vt(m),m.id,l+1)};return o(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let d=[];for(let l=i;l!=null;l=s[l])d.unshift(l);return d}}}function Wn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let c of["name","title"])if(typeof t[c]!=="string"||!t[c].trim())e.push(`"${c}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(c,u)=>{if(typeof c!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(c))e.push(`${u}: id "${c}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[c])e.push(`id "${c}" is used by a ${s[c]} and a ${u}; ids are unique across the doc`);else s[c]=u};for(let c of t.groups||[])n(c.id,"group");let o=(c)=>{for(let u of c){n(u.id,"node");let g=`node "${u.id}"`;if(!u.name)e.push(`${g}: "name" is required`);if(!u.role)e.push(`${g}: "role" is required`);if(!us.has(u.kind))e.push(`${g}: "kind" is "${u.kind}", not one of ${[...us].join(", ")}`);if(u.shape!=null&&!fs.has(u.shape))e.push(`${g}: "shape" is "${u.shape}", not one of ${[...fs].join(", ")}`);if(u.status!=null&&!zn.has(u.status))e.push(`${g}: "status" is "${u.status}", not live, planned or retired`);if(Ce.has(u.kind)&&!ms.has(u.medium))e.push(`${g}: a ${u.kind} node needs "medium", one of ${[...ms].join(", ")}`);if(!Ce.has(u.kind)){for(let f of["medium","tag","holds"])if(u[f]!=null)e.push(`${g}: only store and log nodes take "${f}"`)}if(u.shape==="store"&&!Ce.has(u.kind))e.push(`${g}: the store shape belongs to store and log nodes`);o(Vt(u))}};o(t.nodes);for(let c of t.stories||[])n(c.id,"story");let{node:a}=_e(t),i=Object.fromEntries((t.groups||[]).map((c)=>[c.id,c]));for(let c of t.groups||[]){if(!jn.has(c.kind||"zone"))e.push(`group "${c.id}": "kind" is "${c.kind}", not zone, machine or process`);if((c.kind||"zone")==="process"&&(!i[c.in]||i[c.in].kind!=="machine"))e.push(`group "${c.id}": a process group needs "in" naming a machine group`);if((c.kind||"zone")!=="process"&&c.in!=null)e.push(`group "${c.id}": only a process group takes "in"`)}for(let c of Object.values(a))if(c.group!=null&&!i[c.group])e.push(`node "${c.id}": "group" names "${c.group}", which is not a group`);let d=(c,u)=>{if(!a[u])e.push(`${c} names "${u}", which is not a node`)};(t.edges||[]).forEach((c,u)=>{if(d(`edge ${u+1} "from"`,c.from),d(`edge ${u+1} "to"`,c.to),c.from===c.to)e.push(`edge ${u+1} joins "${c.from}" to itself`);if(c.kind!=null&&!gs.has(c.kind))e.push(`edge ${u+1}: "kind" is "${c.kind}", not one of ${[...gs].join(", ")}`)});let l=(c,u)=>u.forEach((g,f)=>{if(d(`${c} step ${f+1} "from"`,g.from),d(`${c} step ${f+1} "to"`,g.to),!g.say)e.push(`${c} step ${f+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');l("path",t.path.steps||[]),(t.path.steps||[]).forEach((c,u)=>{if(c.waitsFor!=null&&!(Number.isInteger(c.waitsFor)&&c.waitsFor>=1&&c.waitsFor<=u))e.push(`path step ${u+1}: "waitsFor" is ${c.waitsFor}, which is not an earlier step`)})}let m=new Set;for(let c of t.stories||[]){if(!c.label)e.push(`story "${c.id}": "label" is required`);else if(m.has(c.label))e.push(`story label "${c.label}" is used twice`);if(m.add(c.label),c.tone!=null&&!["ok","fail","pending"].includes(c.tone))e.push(`story "${c.id}": "tone" is "${c.tone}", not ok, fail or pending`);l(`story "${c.id}"`,c.steps||[]),(c.steps||[]).forEach((u,g)=>{if(u.mark!=null&&!["risk","stop"].includes(u.mark))e.push(`story "${c.id}" step ${g+1}: "mark" is "${u.mark}", not risk or stop`);if(u.waitsFor!=null)e.push(`story "${c.id}" step ${g+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((c,u)=>{if(c.on==null===(c.edge==null))e.push(`note ${u+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(c.on!=null)d(`note ${u+1} "on"`,c.on);if(c.edge!=null&&!(t.edges||[]).some((g)=>g.from===c.edge.from&&g.to===c.edge.to||g.from===c.edge.to&&g.to===c.edge.from))e.push(`note ${u+1}: no edge joins "${c.edge.from}" and "${c.edge.to}"`)}),t.start&&t.start.node!=null)d('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((c)=>c.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Ie(t,e){let s=_e(t),n=e==null?t.nodes:Vt(s.node[e]),o=e==null?[]:s.chain(e),a={},i={};for(let x of n){a[x.id]=x.id,i[x.id]=x.id;for(let w of Vt(x))a[w.id]=w.id,i[w.id]=x.id}let d={},l=(x)=>{if(Object.hasOwn(a,x))return[a[x],!1];let w=s.chain(x);if(o.every((R,O)=>w[O]===R))return[w.length>o.length+1?a[w[o.length+1]]:null,!1];let v=0;while(v<w.length&&w[v]===o[v])v+=1;return[v===w.length?null:w[v],!0]},m=(x,w)=>{let[v,R]=l(x),[O,P]=l(w);if(v==null||O==null||R&&P)return null;for(let[H,D]of[[v,R],[O,P]])if(D)d[H]=!0,i[H]=H;if(i[v]===i[O]&&v===i[v]!==(O===i[O]))v=v===i[v]?O:v,O=v;return[v,O]},c=[],u=new Set;for(let x of t.edges||[]){let w=m(x.from,x.to);if(!w||w[0]===w[1])continue;let v=x.kind||"sync",R=`${w[0]}|${w[1]}|${v}`;if(u.has(R))continue;u.add(R),c.push({from:w[0],to:w[1],...x.label?{label:x.label}:{},style:v})}let g=(x,w)=>{let v=[],R=[],O=null;return x.forEach((P)=>{let H=m(P.from,P.to);if(!H){O=null,R.push(null);return}let D=i[H[0]]===i[H[1]]?i[H[0]]:null;if(D&&O&&O.box===D){O.n+=1,Object.assign(O.step,{from:D,to:D,say:`${O.say} (and ${O.n-1} more)`}),R.push(v.length);return}let N={from:H[0],to:H[1],say:P.say,...w(P)};v.push(N),R.push(v.length),O=D?{box:D,step:N,say:P.say,n:1}:null}),{out:v,at:R}},f=t.path&&g(t.path.steps||[],()=>({}));if(f)f.out.forEach((x,w)=>{let v=t.path.steps.find((O,P)=>f.at[P]===w+1&&O.waitsFor!=null),R=v&&f.at[v.waitsFor-1];if(R&&R<=w&&i[x.from]!==i[x.to])x.waitsFor=R});let p=(t.stories||[]).map((x)=>({st:x,w:g(x.steps||[],(w)=>w.mark?{mark:w.mark}:{})})).filter((x)=>x.w.out.length),h=(x)=>{let w=Vt(x),v={id:x.id,kind:x.kind,name:x.name,role:x.role};if(x.group&&!d[x.id])v.group=x.group;if(Ce.has(x.kind)){if(v.medium=x.medium,x.tag)v.tag=x.tag;if(x.holds)v.contents=x.holds}for(let R of["about","critical","status","badges","lane"])if(x[R]!=null)v[R]=x[R];if(w.length)v.parts=w.map(r);return v},r=(x)=>{let w=x.shape||Hn[x.kind],v={id:x.id,shape:w,name:x.name,role:x.role};if(w==="store"){if(v.medium=x.medium,x.tag)v.tag=x.tag}for(let R of["about","status","badges"])if(x[R]!=null)v[R]=x[R];return v},b=(x)=>{let w=s.node[x];return{id:x,kind:"external",name:w.name,role:w.role,...w.about?{about:w.about}:{},...w.status?{status:w.status}:{}}},k=[...n.map(h),...Object.keys(d).map(b)],L=new Set(k.map((x)=>x.group).filter(Boolean));for(let x of t.groups||[])if(L.has(x.id)&&x.kind==="process")L.add(x.in);let $=(t.groups||[]).filter((x)=>L.has(x.id)).map((x)=>({id:x.id,label:x.label,kind:x.kind||"zone",...x.in?{in:x.in}:{}})),T=[];for(let x of t.notes||[]){if(x.on!=null){if(a[x.on]===x.on)T.push({on:x.on,text:x.text});continue}let w=m(x.edge.from,x.edge.to);if(w&&w[0]!==w[1]&&c.some((v)=>v.from===w[0]&&v.to===w[1]||v.from===w[1]&&v.to===w[0]))T.push({link:{from:w[0],to:w[1]},text:x.text})}let A=e==null?null:s.node[e],z={title:A?A.claim||`${A.name}: ${A.role}`:t.title,blocks:k};if($.length)z.groups=$;if(c.length)z.links=c;if(f&&f.out.length)z.path={title:t.path.title,steps:f.out};if(p.length)z.stories=p.map(({st:x,w})=>({id:x.id,label:x.label,...x.title?{title:x.title}:{},...x.tone?{tone:x.tone}:{},steps:w.out}));if(T.length)z.notes=T;if(t.lanes)z.lanes=t.lanes;return z}var Pn=String.raw`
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
`,Fn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Dn=()=>`<div class="arch-key" aria-label="Key">${Fn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Nn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),In=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Pn,(s?e:document.head).append(n)};function bs(t,e,s={}){In(t);let n=e,o=null,a=[],i=null,d=s.state||{},l=d.focus??null,m=document.createElement("div");m.className="arch",t.replaceChildren(m);let c=(p)=>{if(s.onState)s.onState({...l!=null?{focus:l}:{},...p})},u=(p,h)=>{l=p,i.update(Ie(n,l),h||{}),c(h||{})},g={trail:()=>l==null?[]:[n.name,...o.chain(l).slice(0,-1).map((p)=>o.node[p].name)],here:()=>l==null?n.name:o.node[l].name,up:(p)=>{let h=o.chain(l),r=p===0?null:h[p-1];u(r,{block:h[p]})},deeper:(p)=>{let h=o.node[p];if(!h)return null;let r=l==null?o.depth[p]===1:o.parent[p]===l,b=l==null?o.depth[p]===2:o.parent[o.parent[p]]===l;if(r&&Vt(h).some((k)=>Vt(k).length))return`Zoom into ${h.name}`;if(b&&Vt(h).length)return`Zoom into ${h.name}`;if(!r&&!b)return`Go to ${h.name}`;return null},down:(p)=>{let h=l==null?o.depth[p]===1:o.parent[p]===l,r=l==null?o.depth[p]===2:o.parent[o.parent[p]]===l;if(h)u(p,{});else if(r)u(o.parent[p],{block:p});else u(o.parent[p],{block:p})}},f=()=>{if(a=Wn(n),a.length){if(i)i.destroy(),i=null;m.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${a.length===1?"a problem":`${a.length} problems`} to fix</b><ul>${a.map((b)=>`<li>${Nn(b)}</li>`).join("")}</ul></div>`;return}if(o=_e(n),l!=null&&!o.node[l])l=null;let p=Ie(n,l),h=Ne(p,{derived:!0});if(h.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${h.join("; ")}`);if(i){i.update(p);return}m.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Dn()}`;let r={story:d.story,block:d.block,part:d.part};if(!s.state&&n.start){if(n.start.story)r.story=n.start.story;if(n.start.node){let b=o.parent[n.start.node];if(l=b==null?null:o.parent[b],r.block=b==null?n.start.node:b,b!=null)r.part=n.start.node}}i=ps(m.querySelector(".arch-map"),Ie(n,l),{skin:"clean",nav:g,derived:!0,fill:s.fill,compact:s.compact,state:r,onState:c})};return f(),{get problems(){return a},get ready(){return i?i.ready:Promise.resolve()},update(p){n=p,f()},show(p){if(!i)return;let h=p.focus??null;if(h!==l)u(h,p);else i.show(p)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var _n={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Gn=/(^|\.)slack\.com$/i,qn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,ws=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function y(t){return String(t??"").replace(/[&<>"']/g,(e)=>_n[e])}function zt(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function we(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function vt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function jt(t){let e=vt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Ut(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let o=Math.floor(s/60),a=s%60;return a?`${o}h ${a}m`:`${o}h`}function Et(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!Gn.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function le(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(qn.test(e))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function xs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60,a=String(o).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${a}`;return`${n}:${a}`}function se(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function ot(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function Ge(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ks(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let d=Ge(i);if(d)n.set(d,i)}let o=new Set,a=t.firstChild;for(let i of Array.from(e.childNodes)){let d=Ge(i),l=d?n.get(d)??null:a,c=l!==null&&!o.has(l)&&l.nodeType===i.nodeType&&l.nodeName===i.nodeName&&(Boolean(d)||!Ge(l))?l:i.cloneNode(!0);if(c!==a)t.insertBefore(c,a);if(o.add(c),c.nodeType===3){if(c.textContent!==i.textContent)c.textContent=i.textContent}else if(c.nodeType===1){let u=c,g=i,f=u.tagName==="DETAILS",p=u.tagName==="INPUT"||u.tagName==="TEXTAREA";for(let h of Array.from(u.attributes)){if(f&&h.name==="open")continue;if(p&&(h.name==="value"||h.name==="checked"))continue;if(!g.hasAttribute(h.name))u.removeAttribute(h.name)}for(let h of Array.from(g.attributes)){if(f&&h.name==="open")continue;if(p&&(h.name==="value"||h.name==="checked"))continue;if(u.getAttribute(h.name)!==h.value)u.setAttribute(h.name,h.value)}if(!u.hasAttribute("data-preserve")&&!p)ks(u,g)}a=c.nextSibling}for(let i of s)if(!o.has(i))i.remove()}function ys(t,e){let s=document.createElement("template");s.innerHTML=e,ks(t,s.content)}var Kn=`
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
`.trim();var Yn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Be(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function bt(t,e,s=""){let n=Et(t);if(!n)return`<span${s?` class="${y(s)}"`:""}>${y(e)}</span>`;return`<button type="button" class="cc-link${s?` ${y(s)}`:""}" data-cc-open="${y(n)}">${y(e)}</button>`}function J(t){let e=[],s=(o)=>{return e.push(o),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(o,a)=>s(`<code>${y(a)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(o,a,i)=>{let d=a.startsWith("https://")||a.startsWith("#/")?a:`#/item/${encodeURIComponent(a)}`;return s(bt(d,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(o,a,i)=>s(bt(a,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(o,a)=>s(bt(a,Be(a)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(o,a,i)=>s(bt(i,a))).replace(Yn,(o)=>s(bt(o,Be(o))));return n=y(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(o,a)=>e[Number(a)]??"")}function Ss(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function qe(t,e){let s=t.map((o)=>`<th scope="col">${J(o)}</th>`).join(""),n=e.map((o)=>{let a=Array.isArray(o)?o:o.cells,i=!Array.isArray(o)&&o.tone?` class="cc-row-tone tone-${y(o.tone)}"`:"",d=a.map((l)=>{if(typeof l==="string")return`<td>${J(l)}</td>`;return`<td${l.tone?` class="cc-cell-tone tone-${y(l.tone)}"`:""}>${J(l.text)}</td>`}).join("");return`<tr${i}>${d}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function mt(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let o=e[n];if(!o.trim()){n++;continue}if(o.match(/^\s*```([^\s]*)/)){let l=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))l.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${y(l.join(`
`))}</code></pre>`);continue}let i=o.match(/^(#{1,4})\s+(.+)/);if(i){let l=Math.min(6,i[1].length+2);s.push(`<h${l} class="cc-md-h">${J(i[2])}</h${l}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(o)){s.push("<hr>"),n++;continue}if(o.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let l=Ss(o),m=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())m.push(Ss(e[n])),n++;s.push(qe(l,m));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(o)){let l=/^\s*\d+\./.test(o),m=[];while(n<e.length&&(l?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let c=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(u,g)=>g.toLowerCase()==="x"?"✓ ":"○ ");m.push(`<li>${J(c)}</li>`),n++}s.push(`<${l?"ol":"ul"} class="cc-list">${m.join("")}</${l?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(o)){let l=[];while(n<e.length&&/^\s*>/.test(e[n]))l.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${J(l.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let d=[o];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))d.push(e[n]),n++;s.push(`<p>${J(d.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var de=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Ls=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Qn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function ne(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),o=n==="json"||n==="jsonc",a="",i=0;for(let l of s.matchAll(Qn)){let m=l.index??0;if(m>i)a+=y(s.slice(i,m));let c=l[0];if(c.startsWith("//")||c.startsWith("#")||c.startsWith("--"))a+=`<span class="tok-com">${y(c)}</span>`;else if(c[0]==='"'||c[0]==="'"||c[0]==="`")a+=`<span class="tok-str">${y(c)}</span>`;else if(/^\d/.test(c))a+=`<span class="tok-num">${y(c)}</span>`;else if(!o&&(Ls.has(c)||Ls.has(c.toUpperCase())&&n==="sql"))a+=`<span class="tok-kw">${y(c)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(c)&&!o)a+=`<span class="tok-type">${y(c)}</span>`;else a+=y(c);i=m+c.length}if(i<s.length)a+=y(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${y(e)}</span></div>`:""}<pre class="cc-code"><code>${a}</code></pre></div>`}function Zn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((u)=>({x:u.x,y:Number(u.y)||0,series:u.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",o=n==="area"?"area":n==="line"?"line":"bar",a=e.encoding??{},i=String(a.x?.field??"x"),d=String(a.y?.field??"y"),l=a.color?.field?String(a.color.field):void 0,c=(e.data?.values??[]).map((u)=>({x:typeof u[i]==="number"?u[i]:String(u[i]??""),y:Number(u[d])||0,series:l?String(u[l]??""):void 0}));return{chartType:o,data:c,xLabel:typeof a.x?.title==="string"?a.x.title:void 0,yLabel:typeof a.y?.title==="string"?a.y.title:void 0}}function Es(t){let{chartType:e,data:s,xLabel:n,yLabel:o}=Zn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let a=Array.from(new Set(s.map((x)=>x.series??"value"))),i=Array.from(new Set(s.map((x)=>String(x.x)))),d=Math.max(1,...s.map((x)=>x.y)),l=Math.pow(10,Math.floor(Math.log10(d)))/2,m=Math.ceil(d/l)*l,c=560,u=240,g=48,f=18,p=a.length>1?30:16,h=n?44:30,r=c-g-f,b=u-p-h,k=[];for(let x=0;x<=4;x++){let w=m*x/4,v=p+b-w/m*b;k.push(`<line x1="${g}" y1="${v}" x2="${c-f}" y2="${v}" stroke="#ecefe9"/><text x="${g-8}" y="${v+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(w)?w:w.toFixed(1)}</text>`)}let L=[],$=[],T=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let x=r/i.length,w=Math.min(x*0.72,64*a.length),v=Math.max(6,w/a.length-2);i.forEach((R,O)=>{let P=g+O*x+x/2;if(O%T===0){let H=R.length>12?`${R.slice(0,11)}…`:R;$.push(`<text x="${P}" y="${u-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(H)}</text>`)}a.forEach((H,D)=>{let N=s.find((Rt)=>String(Rt.x)===R&&(Rt.series??"value")===H);if(!N)return;let Y=Math.max(0,N.y)/m*b,j=P-w/2+D*(v+2),tt=p+b-Y,ut=de[D%de.length];L.push(`<rect x="${j}" y="${tt}" width="${v}" height="${Y}" rx="3" fill="${ut}"><title>${y(`${R}: ${N.y}`)}</title></rect>`)})})}else{let x=(w)=>i.length===1?g+r/2:g+w/(i.length-1)*r;i.forEach((w,v)=>{if(v%T===0||v===i.length-1){let R=w.length>12?`${w.slice(0,11)}…`:w;$.push(`<text x="${x(v)}" y="${u-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(R)}</text>`)}}),a.forEach((w,v)=>{let R=de[v%de.length],O=i.map((H,D)=>{let N=s.find((Y)=>String(Y.x)===H&&(Y.series??"value")===w);return N?{x:x(D),y:p+b-Math.max(0,N.y)/m*b,cat:H,val:N.y}:null}).filter((H)=>H!==null);if(!O.length)return;let P=O.map((H,D)=>`${D===0?"M":"L"}${H.x},${H.y}`).join(" ");if(e==="area"){let H=p+b,D=`${P} L${O[O.length-1].x},${H} L${O[0].x},${H} Z`;L.push(`<path d="${D}" fill="${R}" fill-opacity="0.14"/>`)}L.push(`<path d="${P}" fill="none" stroke="${R}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let H of O)L.push(`<circle cx="${H.x}" cy="${H.y}" r="3.2" fill="${R}"><title>${y(`${H.cat}: ${H.val}`)}</title></circle>`)})}let A=a.length>1?a.map((x,w)=>`<rect x="${g+w*110}" y="8" width="10" height="10" rx="2" fill="${de[w%de.length]}"/><text x="${g+w*110+14}" y="17" font-size="10.5" fill="#424e46">${y(x)}</text>`).join(""):"",z=(n?`<text x="${g+r/2}" y="${u-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${y(n)}</text>`:"")+(o?`<text x="12" y="${p+b/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${p+b/2})">${y(o)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${c} ${u}" role="img" aria-label="Chart">${A}${k.join("")}<line x1="${g}" y1="${p+b}" x2="${c-f}" y2="${p+b}" stroke="#cfd8d1"/>${L.join("")}${$.join("")}${z}</svg>`}function Ke(t,e){let s=le(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?le(t.poster):null,o=n?"metadata":"auto",a=t.chapters?.length?[...t.chapters].sort((l,m)=>l.at-m.at):[],i=a.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${y(e)}">${a.map((l,m)=>`<button type="button" class="cc-chapter${m===0?" on":""}" data-cc-seek="${y(e)}" data-cc-at="${y(l.at)}" aria-pressed="${m===0?"true":"false"}"><time>${y(xs(l.at))}</time><span>${y(l.label)}</span></button>`).join("")}</nav>`:"",d=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${y(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${o}" src="${y(s)}"${n?` poster="${y(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${y(t.alt)}"`:""} data-key="vid-${y(e)}" data-cc-video="${y(e)}" data-preserve></video></div>${i}${d}</figure>`}function he(t,e){let s=le(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${y(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${y(s)}" data-cc-zoom-alt="${y(t.alt)}"${t.caption?` data-cc-zoom-caption="${y(t.caption)}"`:""} aria-label="Inspect image: ${y(t.alt)}"><img class="cc-image" src="${y(s)}" alt="${y(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function Rs(t,e){return Ke(t,e)}function Ts(t,e){return he(t,e)}function Bs(t){return`<div class="cc-prose">${mt(t.text)}</div>`}function As(t,e,s){if("beats"in t){if(!t.beats.length)return"";let o=Math.min(Math.max(0,s),t.beats.length-1),a=t.beats[o],i=t.beats.map((m,c)=>`<button type="button" class="cc-step-btn${c===o?" on":c<o?" seen":""}" data-cc-step="${y(e)}" data-index="${c}" aria-current="${c===o?"step":"false"}"><span class="cc-step-n">${c+1}</span><span>${y(m.label)}</span></button>`).join(""),d=o>0?`<button type="button" class="cc-btn ghost" data-cc-step="${y(e)}" data-index="${o-1}">‹ Back</button>`:"<span></span>",l=o<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${y(e)}" data-index="${o+1}">Next: ${y(t.beats[o+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${y(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${mt(a.text)}</div></div><div class="cc-step-foot">${d}${l}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${y(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((o)=>`<blockquote class="cc-quote">${J(o)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${J(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${J(t.matters)}</p></div>${n}</div>`}function Os(t){let e=y(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${y(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${mt(t.text)}</div></div>`}function zs(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${y(t.title||"Risk to weigh")}</strong><div class="cc-prose">${mt(t.text)}</div></div></div>`}function js(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?ne(s.code,s.language??""):"",o=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let d=i.match(/^([+-])\s+/);return`<li class="${d?d[1]==="+"?"plus":"minus":""}">${J(d?i.slice(d[0].length):i)}</li>`}).join("")}</ul>`:"",a=s.consequence?`<p class="cc-compare-text">${J(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${y(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${a}${n}${o}</article>`}).join("")}</div>`}function Cs(t,e,s,n){let o=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${o}"><span class="cc-eyebrow">${y(e)}</span><div class="cc-prose">${mt(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${o}"><span class="cc-eyebrow">${y(t.label??e)}</span>${he(t,s)}</div>`}function Hs(t,e="ba"){let s=`<div class="cc-ba">${Cs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${Cs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${J(t.caption)}</figcaption></figure>`}function Ws(t){return qe(t.columns,t.rows)}function Ps(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,o)=>{let a=n.label===t.recommended,i=a?'<span class="cc-rec">Recommended</span>':"",d=n.detail?`<span class="cc-opt-detail">${J(n.detail)}</span>`:"",l=n.cost?`<span class="cc-opt-cost">${J(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${a?" recommended":""}" data-cc-answer="${y(t.card)}" data-cc-label="${y(n.label)}" data-key-idx="${o+1}"><span class="cc-choice-top"><strong>${y(n.label)}</strong><kbd>${o+1}</kbd></span>${i}${d}${l}</button>`;return`<div class="cc-choice static${a?" recommended":""}"><span class="cc-choice-top"><strong>${y(n.label)}</strong></span>${i}${d}${l}</div>`}).join("")}</div>`}function Fs(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((a)=>{let i=ot(a.state),d=a.state==="skipped"||a.state==="stopped"?" inactive":"",l=a.label?`<strong class="cc-status-item-label">${J(a.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${d}" data-state="${y(a.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${y(a.state)}</span><div class="cc-status-item-body">${l}<span>${J(a.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=ot(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${y(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${y(e)}</strong><span>${J(t.text??"")}</span></p>`}var Xn=8,Ds=3;function xe(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Ns(t){return t.toLowerCase()==="skipped"}function Is(t){return xe(t)||Ns(t)}function _s(t){return ot(t)==="good"||Is(t)}function Jn(t){return vt(t.finished)??vt(t.started)??vt(t.queued)}function ke(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ve(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${jt(t)}`}function Gs(t,e){let n=2*Math.PI*20,o=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${y(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${o.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function pe(t,e,s,n,o,a){let i=ot(t.state),d=vt(t.queued),l=vt(t.started),m=vt(t.finished),c=i==="working",u=_s(t.state),g=l??(u?m??d??e:d??e),f=m??(c?n:l??g),p=Math.max(e,Math.min(e+s,g)),h=Math.max(p,Math.min(e+s,f)),r=(p-e)/s*100,b=Math.max(2,(h-p)/s*100),k=Math.max(0,f-g),L=u?l!=null&&m!=null?Ut(Math.max(0,m-l)):"":l!=null?Ut(k):"queued",$="";if(d!=null&&l!=null&&l>d){let j=Math.max(e,d),tt=(j-e)/s*100,ut=Math.max(1,(p-j)/s*100);$=`<span class="cc-task-qbar" style="left:${tt.toFixed(2)}%;width:${ut.toFixed(2)}%" title="Queued ${y(Ut(l-d))}"></span>`}let T=Et(t.href),A=T?`<button type="button" class="cc-link cc-task-title" data-cc-open="${y(T)}">${y(t.title)}</button>`:`<span class="cc-task-title">${y(t.title)}</span>`,z=o?`<span class="cc-task-role">${y(t.role)}</span>`:"",x=t.dollars!=null&&t.dollars>0?we(t.dollars):"",w=[L,x].filter(Boolean).join(" · "),v=w?`<span class="cc-task-mobile-meta">${y(w)}</span>`:"",R='<span class="cc-muted">—</span>';if(t.record){let j=Et(t.record.url??t.record.href),tt=t.record.kind?`<em class="cc-rec-kind">${y(t.record.kind)}</em>`:"";R=j?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${y(j)}">${tt}<span>${y(t.record.title)}</span></button>`:`<span class="cc-task-rec">${tt}<span>${y(t.record.title)}</span></span>`}let O=t.reason||t.progress,P=O?`<div class="cc-task-note tone-${i}">${y(O)}</div>`:"",H=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${y(t.id)}"><summary>${zt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((j)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${y(j.role)}</strong><span>${y(j.reason??j.status)}</span></li>`).join("")}</ul></details>`:"",D=(j)=>a?Ve(j):jt(j),N=l!=null?m!=null?a&&ke(l)===ke(m)?`${Ve(l)}–${jt(m)}`:`${D(l)}–${D(m)}`:u?D(l):`${D(l)}–now`:!u&&d!=null?`queued ${D(d)}`:"",Y=N&&L?`${N} (${L})`:N||L;return`<div class="cc-task-row" data-key="task-${y(t.id)}" data-state="${y(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${A}
      </div>
      <div class="cc-task-sub">
        ${z}
        <span class="cc-state-pill tone-${i}">${y(t.state)}</span>
        ${v}
      </div>
      ${P}
      ${H}
    </div>
    <div class="cc-task-bar-col"${Y?` title="${y(Y)}"`:""}>
      <div class="cc-task-track">
        ${$}
        <span class="cc-task-bar tone-${i}${c?" live":""}" style="left:${r.toFixed(2)}%;width:${b.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${y(L)}</span>
    </div>
    <div class="cc-task-cost">${y(x)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${R}</div>
  </div>`}function to(t){let e=t.filter((g)=>ot(g.state)==="good").length,s=t.filter((g)=>ot(g.state)==="working").length,n=t.filter((g)=>ot(g.state)==="todo").length,o=t.filter((g)=>ot(g.state)==="warn").length,a=t.filter((g)=>g.state==="blocked").length,i=t.filter((g)=>g.state==="failed").length,d=t.filter((g)=>Ns(g.state)).length,l=t.filter((g)=>xe(g.state)).length,m=t.length-l-d,c=[];if(s)c.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)c.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(o)c.push(`<span class="cc-stat tone-warn"><strong>${o}</strong><small>waiting</small></span>`);if(a)c.push(`<span class="cc-stat tone-bad"><strong>${a}</strong><small>blocked</small></span>`);if(i)c.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(d)c.push(`<span class="cc-stat tone-plain"><strong>${d}</strong><small>skipped</small></span>`);if(l)c.push(`<span class="cc-stat tone-plain"><strong>${l}</strong><small>stopped</small></span>`);let u=t.map((g)=>{let f=ot(g.state),p=Is(g.state)?" inactive":"",h=Et(g.href),r=h?bt(h,g.title,"cc-link"):`<span class="cc-checklist-title">${J(g.title)}</span>`,b=g.role?`<span class="cc-role">${y(g.role)}</span>`:"",k=g.detail?`<p class="cc-checklist-detail">${J(g.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${f}${p}" data-state="${y(g.state)}"><span class="cc-dot tone-${f}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${r}${b}</div>${k}</div><span class="cc-state-pill tone-${f}">${y(g.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${Gs(e,m)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${m}</strong><small>tasks done</small></span>
        ${c.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${u}</ul>
  </div>`}function qs(t,e,s){if(!e.length&&t.tasks?.length)return to(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((w)=>ot(w.state)==="good").length,o=e.filter((w)=>ot(w.state)==="working").length,a=e.filter((w)=>ot(w.state)==="warn").length,i=e.filter((w)=>ot(w.state)==="bad").length,d=e.filter((w)=>xe(w.state)).length,l=e.length-d,m=e.reduce((w,v)=>w+(v.dollars??0),0),c=[],u=[];for(let w of e){let v=vt(w.queued),R=vt(w.started),O=vt(w.finished);if(v!=null)c.push(v);if(R!=null)c.push(R);if(O!=null)u.push(O);else if(ot(w.state)==="working")u.push(s);else if(R!=null)u.push(R)}let g=c.length?Math.min(...c):s-60000,f=u.length?Math.max(...u):s,p=Math.max(60000,f-g),h=g+p,r=ke(g)!==ke(h),b=null,k=null,L=[0,0.333,0.666,1].map((w,v)=>{let R=g+p*w,O;if(v===3&&o>0&&Math.abs(h-s)<5000)O="now";else if(r){let H=ke(R);if(H!==b)b=H,O=Ve(R);else O=jt(R)}else O=jt(R);let P=O===k?"":O;return k=O,`<span>${y(P)}</span>`}),$=[`<span class="cc-stat"><strong>${y(we(m))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${y(Ut(h-g))}</strong><small>elapsed</small></span>`,o?`<span class="cc-stat tone-working"><strong>${o}</strong><small>working</small></span>`:"",a?`<span class="cc-stat tone-warn"><strong>${a}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",d?`<span class="cc-stat tone-plain"><strong>${d}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),T=Array.from(new Set(e.map((w)=>w.role))),A=(t.groupByRole??!0)&&T.length>1,z=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${L.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,x;if(e.length<=Xn)if(A)x=T.map((w)=>{let v=e.filter((H)=>H.role===w),R=v.filter((H)=>ot(H.state)==="good").length,O=v.filter((H)=>!xe(H.state)).length,P=v.map((H)=>pe(H,g,p,s,!1,r)).join("");return`<div class="cc-swimlane" data-key="lane-${y(w)}"><div class="cc-swimlane-head"><strong>${y(w)}</strong><span>${R}/${O} done</span></div>${P}</div>`}).join("");else x=e.map((w)=>pe(w,g,p,s,!0,r)).join("");else{let w=[],v=[];for(let P of e)if(_s(P.state))v.push(P);else w.push(P);let R="";if(w.length)if(A)R=T.filter((P)=>w.some((H)=>H.role===P)).map((P)=>{let H=e.filter((j)=>j.role===P),D=H.filter((j)=>ot(j.state)==="good").length,N=H.filter((j)=>!xe(j.state)).length,Y=w.filter((j)=>j.role===P).map((j)=>pe(j,g,p,s,!1,r)).join("");return`<div class="cc-swimlane" data-key="lane-${y(P)}"><div class="cc-swimlane-head"><strong>${y(P)}</strong><span>${D}/${N} done</span></div>${Y}</div>`}).join("");else R=w.map((P)=>pe(P,g,p,s,!0,r)).join("");let O="";if(v.length){let P=v.map((j,tt)=>({task:j,idx:tt,at:Jn(j)})).sort((j,tt)=>{if(j.at!=null&&tt.at!=null){if(j.at!==tt.at)return tt.at-j.at}else if(j.at!=null)return-1;else if(tt.at!=null)return 1;return j.idx-tt.idx}).map((j)=>j.task),H=P.slice(0,Ds).map((j)=>pe(j,g,p,s,!0,r)).join(""),D=P.slice(Ds),N=D.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${D.length} more finished</summary><div class="cc-tasks-more-rows">${D.map((j)=>pe(j,g,p,s,!0,r)).join("")}</div></details>`:"";O=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${w.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",d?`${d} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${H}${N}</div>`}x=`${R}${O}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${Gs(n,l)}<div class="cc-tasks-stats">${$}</div></div>
    ${z}
    <div class="cc-tasks-body">${x}</div>
  </div>`}function ye(t,e,s){let n=`cc-card-${se(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function eo(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function so(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function Yt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Ks(t){let e=Yt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function no(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function oo(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Vs(t,e){if(!e.length)return"";let s=[...e].sort((a,i)=>Ks(a.state)-Ks(i.state)),n=s.map((a)=>{let i=Yt(a.state),d=a.url?bt(a.url,a.name):`<span>${y(a.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${d}</span><span class="cc-state-pill tone-${i}">${y(a.state)}</span></li>`}).join(""),o=s.some((a)=>Yt(a.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${y(t)}"${o?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function ao(t,e,s){if(!e)return"";if(typeof e==="string"){let l={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[m,c]=l[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${c}">${y(m)}</span>`),""}if(oo(e)){let l=e.items??[],m=e.total??l.length,c=e.passed??l.filter((h)=>Yt(h.state)==="good"||["skipped","neutral"].includes(h.state.toLowerCase())).length,u=e.failed??l.filter((h)=>Yt(h.state)==="bad").length,g=e.pending??l.filter((h)=>Yt(h.state)==="warn").length,f=u>0||e.state==="fail"?"bad":g>0||e.state==="pending"?"warn":m>0||e.state==="pass"?"good":"plain",p;if(m>0){let h=u>0?` · ${u} failed`:g>0?` · ${g} running`:"";p=`${c}/${m} checks${h}`}else{let h={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};p=e.state&&h[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${f}">${y(p)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${y(e.failing.join(", "))}</span>`);return Vs(t,l)}let n=Object.entries(e);if(!n.length)return"";let o=n.map(([l,m])=>({name:l,state:String(m)})),a=o.filter((l)=>Yt(l.state)==="good"||["skipped","neutral"].includes(l.state.toLowerCase())).length,d=o.some((l)=>Yt(l.state)==="bad")?"bad":a===o.length?"good":"warn";return s.push(`<span class="cc-fact tone-${d}">${a}/${o.length} checks</span>`),Vs(t,o)}function io(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,o]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${y(n)}</span>`);return}if(t.decision){let[n,o]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${y(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${J(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let o=no(n.state),a=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${o}">${y(n.author)} · ${y(a)}</span>`)}}function Ae(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Us(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Ys(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function ro(t,e){if(!t.media?.length)return"";let s=t.media.filter((a)=>a.kind==="video"),n=t.media.filter((a)=>a.kind==="image"),o=[];if(s.length){let a=s.map((i,d)=>Ke(i,`${e}-vid-${d}`)).join("");o.push(`<div class="cc-pr-videos">${a}</div>`)}if(n.length){let a=n.map((i,d)=>he(i,`${e}-img-${d}`)).join("");o.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${a}</div>`)}if(!o.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${o.join("")}</section>`}function co(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((o,a)=>{let i=`${s}-diag-${a}`,d=o.title?`<span class="cc-eyebrow">${y(o.title)}</span>`:"",l=o.caption?`<figcaption>${J(o.caption)}</figcaption>`:"";if(o.arch)return e?.archMounts.push({key:i,doc:o.arch}),`<div class="cc-pr-diagram">${d}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${y(i)}" data-preserve data-cc-arch-key="${y(i)}"></div>${l}</figure></div>`;let m=o.format??"mermaid";return e?.visualMounts?.push({key:i,format:m,source:o.source??""}),`<div class="cc-pr-diagram">${d}<figure class="cc-visual" data-cc-visual="${y(m)}" data-cc-visual-key="${y(i)}">${ne(o.source??"",m)}${l}</figure></div>`}).join("")}</section>`}var lo=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function ho(t){let e=t.sections;if(!e)return"";let s=[];for(let[o,a]of lo){let i=e[o];if(!i||!i.trim())continue;let d=o==="stored_data"?" highlight-warn":o==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${d}" data-pr-body="${y(o)}"><span class="cc-eyebrow">${y(a)}</span><div class="cc-prose">${mt(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${y(t.id)}"><summary>Full description</summary><div class="cc-prose">${mt(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${mt(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function po(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Ys(e),n=e.items??[],o=n.length?`<ol class="cc-stack-list">${n.map((d,l)=>{let m=d.key??(d.number!=null?`#${d.number}`:""),c=d.url??d.href,u=m?c?bt(c,m):`<strong>${y(m)}</strong>`:"",g=d.title?`<span class="cc-stack-title">${y(d.title)}</span>`:"",f=d.head?`<code class="cc-head">${y(d.head.slice(0,7))}</code>`:"",p=d.status?`<span class="cc-state-pill tone-${ot(d.status)}">${y(d.status)}</span>`:"";return`<li class="cc-stack-item${d.current?" current":""}"${d.current?' aria-current="step"':""}><span class="cc-stack-idx">${l+1}</span><span class="cc-stack-main">${u}${g}</span><span class="cc-stack-meta">${f}${p}</span></li>`}).join("")}</ol>`:"",a="";if(e.decides&&n.length){let d=n.filter((l)=>!l.current);if(d.length){let l=d.map((m)=>{let c=m.key??(m.number!=null?`#${m.number}`:m.title??"");return m.head?`${c} at ${m.head.slice(0,7)}`:c}).join(", ");a=`<p class="cc-stack-decides">One tap also decides ${y(l)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${y(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${y(s||"Stack")}</span></div>${i}${o}${a}</section>`}function Qs(t){return`<details class="cc-fold-inline" data-key="ask-${y(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${y(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function uo(t){let e=t.card??t.id,s=t.options.map(eo),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${J(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${J(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${mt(t.body)}</div>`:"",o=t.facts?.length?`<div class="cc-facts">${t.facts.map((m)=>`<span class="cc-fact">${y(m.label)}: ${J(m.value)}</span>`).join("")}</div>`:"",a=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${y(t.answered.label)}</strong>${t.answered.at?` · ${y(jt(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),d=`<div class="cc-choices">${s.map((m,c)=>{let u=m.label===t.recommended;return`<button type="button" class="cc-choice${u?" recommended":""}" data-cc-answer="${y(e)}" data-cc-label="${y(m.label)}" data-key-idx="${c+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${y(m.label)}</strong><kbd>${c+1}</kbd></span>${u?'<span class="cc-rec">Recommended</span>':""}${m.detail?`<span class="cc-opt-detail">${J(m.detail)}</span>`:""}${m.cost?`<span class="cc-opt-cost">${J(m.cost)}</span>`:""}</button>`}).join("")}</div>`,l=t.href?bt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${y(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${l}</div>
    <h3 class="cc-card-title">${y(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${J(t.why)}</p>`:""}
    ${n}
    ${o}
    ${d}
    ${a}
    ${Qs(e)}
  </article>`}function fo(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((o)=>Boolean(o&&o.trim().toLowerCase()===s))}function Zs(t,e,s="pr"){let n=t.card??t.id,o=t.options??[],a=t.key??Ae(t.repo,t.number)??t.id,i=t.url??Us(t.repo,t.number)??t.href,d=t.status?`<span class="cc-state-pill tone-${so(t.tone,ot(t.status))}">${y(t.status)}</span>`:"",l=Ys(t.stack),m=l?`<span class="cc-pill">${y(l)}</span>`:"",c=[];if(t.branch&&t.base)c.push(`<code class="cc-pr-ref">${y(t.branch)} → ${y(t.base)}</code>`);else if(t.base)c.push(`<code class="cc-pr-ref">→ ${y(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)c.push(`<span class="cc-df-count"><b class="add">+${y(t.additions??0)}</b> <b class="del">−${y(t.deletions??0)}</b></span>`);if(t.head)c.push(`<code class="cc-head">${y(t.head.slice(0,7))}</code>`);let u=[];if(t.author)u.push(`<span class="cc-muted">by ${y(t.author)}</span>`);if(t.labels?.length)for(let tt of t.labels)u.push(`<span class="cc-pill">${y(tt)}</span>`);let g=u.length?`<div class="cc-pr-meta">${u.join("")}</div>`:"",f=t.headline??t.title,p=t.headline&&t.title&&t.headline!==t.title&&!fo(t,a)?`<p class="cc-card-why">${y(t.title)}</p>`:"",h=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${J(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${J(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${J(t.lead.downstream)}</p></div>`:""}</div>`:"",r=[];if(t.risk)r.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${mt(t.risk)}</div></div>`);if(t.blocker)r.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${mt(t.blocker)}</div></div>`);let b=r.length?`<div class="cc-pr-alerts">${r.join("")}</div>`:"",k=[],L=ao(t.id,t.checks,k);io(t.review,k);let $=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if($!=null)k.push(`<span class="cc-fact">${y(zt($,"file"))}</span>`);let T=k.length?`<div class="cc-facts">${k.join("")}</div>`:"",A=ro(t,`${s}-${t.id}`),z=co(t,e,`${s}-${t.id}`),x=ho(t),w=po(t),v=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${y(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((tt)=>`<li><code>${y(tt)}</code></li>`).join("")}</ul></details>`:"",R=new Set(t.carried??[]),O=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!R.has(t.askedHead)),P=t.answered?.head,H=Boolean(t.answered&&!t.answered.error&&P&&t.head&&P!==t.head&&!R.has(P)),D=O?`<p class="cc-pr-stale">Asked at <code>${y(t.askedHead.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:H?`<p class="cc-pr-stale">Decided at <code>${y(P.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:"",N=Boolean(t.answered&&!t.answered.error&&!H),Y=o.length?`<div class="cc-pr-picks">${o.map((tt)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(tt)?" primary":""}" data-cc-answer="${y(n)}" data-cc-label="${y(tt)}"${t.head?` data-cc-head="${y(t.head)}"`:""}${N?" disabled":""}><span>${y(tt)}</span></button>`}).join("")}</div>`:"",j=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${y(t.answered.label)}</strong>${P?` · <code>${y(P.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${y(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?bt(i,a):y(a)}</span>${d}${m}</div>
      ${c.length?`<div class="cc-pr-top-right">${c.join("")}</div>`:""}
    </div>
    ${g}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${y(f)}</h3>${p}</div>
    ${h}
    ${b}
    ${T}
    ${L}
    ${A}
    ${z}
    ${x}
    ${w}
    ${v}
    ${D}
    ${t.refused?`<p class="cc-error">${y(t.refused)}</p>`:""}
    ${Y}
    ${j}
    ${t.card||o.length?Qs(n):""}
  </article>`}function Ue(t){let e=ot(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=Et(t.href??`#/item/${encodeURIComponent(t.id)}`),o=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${y(n)}"><span class="cc-dot tone-${e}"></span><span>${J(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${J(t.title)}</span></span>`,a=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${y(t.id)}"><summary>${zt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((d)=>`<li><span class="cc-dot tone-bad"></span><strong>${y(d.role)}</strong><span>${y(d.reason??d.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${y(t.id)}"><summary>Full brief</summary><div class="cc-prose">${mt(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${y(t.id)}">
    <div class="cc-work-row-head">${o}<span class="cc-state-pill tone-${e}">${y(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${y(s)}</p>`:""}
    ${a}
    ${i}
  </div>`}function Xs(t,e,s,n,o,a=null,i){let d=t.items?.length?new Set(t.items):null,l=s.filter((h)=>!d||d.has(h.id)||Boolean(a&&h.card&&d.has(h.card))),m=n.filter((h)=>!d||d.has(h.id)||d.has(h.key??"")||Boolean(a&&h.card&&d.has(h.card))),c=a?l.map((h,r)=>ye(a,`${e}:cards:decision:${h.id}:${r}`,{...h,kind:"decision",card:h.card??h.id,blockKind:"cards"})):l.map(uo),u=a?m.map((h,r)=>ye(a,`${e}:cards:pr:${h.id}:${r}`,{...h,kind:"pr",card:h.card??h.id,blockKind:"cards"})):m.map((h,r)=>Zs(h,i,`${e}:pr:${r}`)),g=new Set([...s.map((h)=>h.id),...n.map((h)=>h.id)]),f=o.filter((h)=>!g.has(h.id)&&(!d||d.has(h.id))).map(Ue),p=[...c,...u,...f];if(!p.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${p.join("")}</div>`}function Ye(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function mo(t,e){let s=t.change??t.key??Ae(t.repo,t.number),n=e.find((c)=>s!=null&&(c.id===s||c.key===s)||t.repo!=null&&t.number!=null&&c.repo===t.repo&&c.number===t.number);if(!n&&!Ye(t))return null;let o=n?.repo??t.repo,a=n?.number??t.number,i=n?.key??t.key??Ae(o,a)??t.change,d=n?.id??t.id??i??"pr",l=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,m=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:d,key:i,repo:o,number:a,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??d,headline:n?.headline??t.headline,url:n?.url??t.url??Us(o,a),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:l,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:m,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Js(t,e,s,n=null,o){let a=mo(t,s),i=t.change??t.key??Ae(t.repo,t.number)??"change";if(n){let d=a?{...a,kind:"pr",card:a.card??a.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return ye(n,`${e}:change:${d.id}`,d)}if(!a)return`<p class="cc-empty">Change ${y(i)} is not in the live rows.</p>`;return Zs(a,o,e)}function tn(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ue).join("")}</div>`}function en(t,e){if(t.steps?.length){let a=new Map(e.map((l)=>[l.id,l])),i=t.steps.map((l)=>{let m=l.items??l.orders??[];if(m.length){let p=m.map((k)=>a.get(k)).filter((k)=>Boolean(k)),h=p.filter((k)=>ot(k.status)==="good").length,r=p.length||m.length,b=p.some((k)=>ot(k.status)==="bad");return{label:l.label,total:r,done:h,bad:b,pct:r?Math.round(h/r*100):0,sub:`${h} of ${r}`,state:void 0}}if(l.total!=null&&l.total>0){let p=l.done!=null?Math.min(l.done,l.total):l.state&&ot(l.state)==="good"?l.total:0,h=l.state?ot(l.state)==="bad":!1;return{label:l.label,total:l.total,done:p,bad:h,pct:Math.round(p/l.total*100),sub:l.text??`${p} of ${l.total}`,state:l.state}}let c=l.state??"todo",u=ot(c),g=u==="good"?1:0,f=u==="good"||u==="bad"?100:u==="working"?50:0;return{label:l.label,total:1,done:g,bad:u==="bad",pct:f,sub:l.text??c,state:c}}),d=i.findIndex((l)=>l.done<l.total);return`<ol class="cc-progress-steps">${i.map((l,m)=>{let c=l.state?ot(l.state):null,u=c==="good"||l.done===l.total&&l.total>0&&!l.bad?"done":l.bad?"bad":c==="working"?"now":c==="warn"?"warn":c==="todo"?"todo":c==="plain"?"muted":!l.state&&m===d?"now":"",g=l.state?` data-state="${y(l.state)}"`:"";return`<li class="${u}"${g}><i style="--done:${l.pct}%"></i><strong>${J(l.label)}</strong><small>${J(l.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((a)=>t.items.includes(a.id)):e,n=s.filter((a)=>ot(a.status)==="good").length,o=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${o.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ue).join("")}</div>
  </div>`}function sn(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((d,l)=>{let m=d.state?ot(d.state):"plain",c=d.state==="skipped"||d.state==="stopped"?" inactive":"",u=d.state?` data-state="${y(d.state)}"`:"",g=d.state?`<span class="cc-state-pill tone-${m}">${y(d.state)}</span>`:"",f=d.text?`<div class="cc-prose">${mt(d.text)}</div>`:"",p=d.image?`<div class="cc-howto-media">${he(d.image,`${s}-step-${l}`)}</div>`:"";return`<li class="cc-howto-step tone-${m}${c}"${u}><span class="cc-howto-num tone-${m}" aria-hidden="true">${l+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${J(d.label)}</strong>${g}</div>${f}${p}</div></li>`}).join("")}</ol>`;let o=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let l=(i.items??i.orders??[]).map((f)=>o.get(f)??{id:f,title:f,status:"working"}),m=l.filter((f)=>ot(f.status)==="good").length,c=l.length?Math.round(m/l.length*100):0,u=m===l.length&&l.length>0?"good":l.some((f)=>ot(f.status)==="bad")?"bad":m>0?"warn":"plain",g=l.map((f)=>{let p=ot(f.status),h=f.href??`#/item/${encodeURIComponent(f.id)}`;return`<li>${bt(h,f.title)}<span class="cc-state-pill tone-${p}">${y(f.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${u}"><div class="cc-path-head"><strong>${y(i.label)}</strong><span>${m} of ${l.length} done</span><i style="--done:${c}%"></i></div><ul>${g}</ul></li>`}).join("")}</ol>`}var go={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},bo={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},wo=/^(\d{4})-(\d{2})-(\d{2})$/;function on(t){if(typeof t!=="string")return null;let e=t.trim().match(wo);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function xo(t,e,s){let n=on(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let o=vt(t);if(o==null)return String(t);if(e)return`${new Date(o).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${jt(o)}`;return jt(o)}function an(t,e){let n=(!e.length&&t.events?.length?t.events.map((m,c)=>({id:`ev-${c}`,at:m.at,kind:m.kind??"",text:m.text,detail:m.detail,tone:m.tone,url:m.url,href:m.href})):e.map((m)=>({id:m.id,at:m.at,kind:m.kind,text:m.text,detail:m.detail,tone:void 0,url:m.url,href:m.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let o=new Set,a=new Set;for(let m of n){let c=on(m.at);if(c!=null){let g=new Date(c);o.add(`${g.getUTCFullYear()}-${g.getUTCMonth()}-${g.getUTCDate()}`),a.add(g.getUTCFullYear());continue}let u=vt(m.at);if(u!=null){let g=new Date(u);o.add(`${g.getFullYear()}-${g.getMonth()}-${g.getDate()}`),a.add(g.getFullYear())}}let i=o.size>1,d=a.size>1;return`<ol class="cc-timeline">${n.map((m,c)=>{let u=m.id??`${m.at}:${m.kind}:${c}`,g=m.kind?go[m.kind]??m.kind:"",f=Et(m.href??m.url),p=f?bt(f,m.text):J(m.text),h=m.tone?` class="tone-${y(m.tone)}"`:"",r=g?`<strong>${y(g)}</strong> `:"",b=m.detail?`<span class="cc-muted">${J(m.detail)}</span> `:"";return`<li data-key="mom-${y(u)}"${h}><time>${y(xo(m.at,i,d))}</time><p>${r}${b}${p}</p></li>`}).join("")}</ol>`}function Ze(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,o=s.mine?" mine":s.bot?" bot":"",a=s.url?` ${bt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Ze(e.get(s.id)??[],e);return`<div class="cc-df-note${o}"><strong>${y(n)}</strong>${a}<div class="cc-prose">${mt(s.body)}</div>${i}</div>`}).join("")}function ko(t,e,s,n){let o=e.filter((c)=>c.path===t.path&&!c.reply_to),a=new Map;for(let c of o)if(c.line!=null){let u=`${c.side??"RIGHT"}:${c.line}`,g=a.get(u)??[];g.push(c),a.set(u,g)}let i=o.filter((c)=>c.line==null),d=o.some((c)=>c.bot||c.mine),l=bo[t.status??"modified"]??t.status??"",m=(t.hunks??[]).map((c)=>{let u=c.lines.map((g)=>{let f=[...g.new!=null?a.get(`RIGHT:${g.new}`)??[]:[],...g.old!=null?a.get(`LEFT:${g.old}`)??[]:[]],p=g.kind==="add"?"+":g.kind==="del"?"−":" ",h=f.length?`<tr class="cc-df-notes"><td colspan="3">${Ze(f,s)}</td></tr>`:"";return`<tr class="cc-df-${y(g.kind)}"><td class="cc-df-n">${y(g.old??"")}</td><td class="cc-df-n">${y(g.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${p}</span>${y(g.text)}</td></tr>${h}`}).join("");return`<div class="cc-df-hunk">${c.why?`<p class="cc-df-why"><strong>Why:</strong> ${J(c.why)}</p>`:""}<div class="cc-df-sec">Line ${y(c.new)}${c.section?` · ${y(c.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${u}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${y(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${l?`<em>${y(l)}</em> `:""}${y(t.path)}${t.was?` <small>from ${y(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${y(t.added)}</b> <b class="del">−${y(t.removed)}</b>${o.length?` <span class="cc-pill${d?" warn":""}">${zt(o.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Ze(i,s)}</div>`:""}
    ${m||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function rn(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let o=n.comments??[],a=new Map;for(let f of o){if(!f.reply_to)continue;let p=a.get(f.reply_to)??[];p.push(f),a.set(f.reply_to,p)}let i=n.files.reduce((f,p)=>f+(Number(p.added)||0),0),d=n.files.reduce((f,p)=>f+(Number(p.removed)||0),0),l=Number(n.more)||0,m=n.files.findIndex((f)=>o.some((p)=>p.path===f.path)),c=m>=0?m:0,u=`<div class="cc-df-head">${n.title?`<strong>${y(n.title)}</strong>`:""}<span>${zt(n.files.length+l,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${d}</b></span></div>`,g=n.files.map((f,p)=>ko(f,o,a,p===c)).join("");return`<div class="cc-df" data-key="diff-${y(n.id)}">${u}${g}${l?`<p class="cc-muted">${zt(l,"more file")} not shown.</p>`:""}</div>`}).join("")}var nn=96,Qe=1200,yo={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},vo=["path","file_path","command","pattern","query","url","prompt","title"];function ve(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=nn)return e;return`${e.slice(0,nn-1)}…`}function $o(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function Mo(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function So(t){if(t.description?.trim())return ve(t.description);let e=$o(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return ve(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let l of vo){let m=e[l];if(typeof m==="string"&&m.trim()){n=m.trim();break}}let o=Mo(t.tool),a=yo[o],i=n?ve(n):"";if(a)return i?`${a[0]} ${i}`:a[1];let d=o?`${o[0].toUpperCase()}${o.slice(1)}`:t.tool;return i?`${d}: ${i}`:d}function Lo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return ve(s);return t.reason?ve(t.reason):""}function Eo(t){if(t.length<=Qe)return t;return`${t.slice(0,Qe)}
… (${t.length-Qe} more chars truncated)`}function Ro(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Ut(t)}function To(t){let e=t.at!=null?jt(t.at):"",s=t.duration_ms!=null?Ro(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Co(t,e){let s=t.run?e.find((o)=>o.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function cn(t,e,s,n,o){let a=Co(t,e);if(!a)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=ot(a.status),d=vt(a.started),l=vt(a.finished),m=i==="working",c=d!=null&&(l!=null||m)?Ut((l??s)-d):null,u=a.role.toLowerCase()==="job",g;if(a.result&&u){let x=Lo(a),w=a.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,v=x&&x.toLowerCase()!==a.status.toLowerCase()?`<span>${y(x)}</span>`:"";g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(a.status)}</strong>${v}</p><details class="cc-fold-inline cc-run-output" data-key="output-${y(a.id)}"><summary>Output <span class="cc-pill">${zt(w,"line")}</span></summary><pre class="cc-pre"><code>${y(a.result)}</code></pre></details></section>`}else if(a.result)g=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${y(a.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${mt(a.result)}</div></details></section>`;else g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(a.status)}</strong>${a.progress||a.reason?`<span>${y(a.progress??a.reason)}</span>`:""}</p></section>`;let f=a.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${a.produced.map((x,w)=>{let v=Et(x.href),R=Et(x.url),O=v??R,P=O?bt(O,x.title):`<strong>${y(x.title)}</strong>`,H=R?Be(R):"",D=R&&(v||H&&H!==x.title)?bt(R,H,"cc-subtle-link"):"",N=x.body?`<details class="cc-fold-inline" data-key="prod-${y(a.id)}-${w}"><summary>Read record</summary><div class="cc-prose">${mt(x.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${y(a.id)}-${w}"><div class="cc-produced-head">${x.kind?`<span class="cc-pill">${y(x.kind)}</span>`:""}${P}${D}${x.path?`<code class="cc-path-code">${y(x.path)}</code>`:""}</div>${N}</div>`}).join("")}</div></section>`:"",p=n.get(a.id),h=p&&(p.status==="loaded"||p.steps.length>0)?p.steps:a.steps,r=Boolean(h?.length||p||a.has_steps===!0||a.step_count!=null&&a.step_count>0||o&&a.has_steps!==!1),b="";if(r){let x=p?.status==="loaded"||Boolean(a.steps?.length)?"1":p?.status==="loading"?"loading":"0",w=h?.length??(a.step_count!=null?Number(a.step_count)||0:void 0),v;if(p?.status==="error"&&!p.steps.length)v=`<p class="cc-error">${y(p.error??"Failed to load tool calls.")}</p>`;else if(p?.status==="loading"&&!p.steps.length)v='<p class="cc-muted">Loading tool calls…</p>';else if(h!=null)if(!h.length)v=m?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let O=h.map((D,N)=>{let Y=D.ok!==!1,j=So(D),tt=To(D),ut=Y?"":'<span class="cc-step-status tone-bad">failed</span>',Rt=`<span class="cc-dot tone-${Y?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${y(j)}</span>${ut}${tt?`<span class="cc-step-meta">${y(tt)}</span>`:""}`,$t=`rstep-${y(a.id)}-${y(D.id??String(N))}`;if(D.input||D.output){let rt=D.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${y(D.input)}</code></pre></div>`:"",at=D.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${y(Eo(D.output))}</code></pre></div>`:"";return`<li data-key="${$t}"><details><summary>${Rt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${y(D.tool)}</code></div>${rt}${at}</div></details></li>`}return`<li class="cc-step-plain" data-key="${$t}">${Rt}</li>`}).join(""),P=p?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':p?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${y(a.id)}" data-after="${y(p.next)}">Load more calls</button></div>`:"",H=p?.status==="error"?`<p class="cc-error">${y(p.error??"Failed to load more tool calls.")}</p>`:"";v=`<ol class="cc-run-steps">${O}</ol>${P}${H}`}else v='<p class="cc-muted">Open to load tool calls.</p>';let R=w!=null&&(h!=null||w>0)?` <span class="cc-pill">${p?.next!=null?`First ${zt(w,"call")}`:zt(w,"call")}</span>`:"";b=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${y(a.id)}" data-cc-steps-run="${y(a.id)}" data-cc-steps-loaded="${x}"${m?' data-cc-steps-live="1"':""}><summary>What it did${R}</summary>${v}</details></section>`}let k=[];if(a.dollars!=null)k.push(["Spend",we(a.dollars)]);if(a.model)k.push(["Model",a.model]);if(c)k.push(["Duration",c]);if(a.host)k.push(["Host",a.host]);if(a.about)k.push(["For",a.about]);let L=a.tokens?Object.entries(a.tokens):[],$=[];if(a.attach)$.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${y(a.attach)}</code></pre></div>`);if(L.length)$.push(`<dl class="cc-facts-grid">${L.map(([x,w])=>`<div class="cc-fact-box"><dt>${y(`${x} tokens`)}</dt><dd>${y(Number(w).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let T=$.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${y(a.id)}"><summary>Details</summary><div class="cc-run-details-body">${$.join("")}</div></details>`:"",A=k.length||T?`<section class="cc-run-section" data-run-section="facts">${k.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${k.map(([x,w])=>`<div class="cc-fact-box"><dt>${y(x)}</dt><dd>${y(w)}</dd></div>`).join("")}</dl>`:""}${T}</section>`:"",z=a.title&&a.title!==t.title?a.title:"";return`<div class="cc-run" data-key="run-${y(a.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${y(a.status)}</span><strong>${y(a.role)}</strong>${z?`<span class="cc-muted">${y(z)}</span>`:""}</div>
    ${g}
    ${f}
    ${b}
    ${A}
  </div>`}function Oe(t,e){return t.id??`${t.kind}-${e}-${se(t.title??t.kind)}`}function Je(t,e,s){let n=s?t[s]:void 0,o=e?t[e]:void 0,a=t.all,i={};for(let d of[a,o,n]){if(!d)continue;for(let[l,m]of Object.entries(d))if(m!==void 0)i[l]=m}return i}function Bo(t){return`<section class="cc-glance tone-${y(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${y(t.tone)}" aria-hidden="true"></span><strong>${y(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${J(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${J(t.next)}</strong>${t.why?`<span class="cc-glance-why">${J(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function Ao(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${y(e)}" data-preserve data-cc-arch-key="${y(e)}"></div>`}function Oo(t,e,s){let n=(e.decisions??[]).find((o)=>o.card===s||o.id===s);if(n)return n;for(let o of Object.values(t)){let a=o.decisions?.find((i)=>i.card===s||i.id===s);if(a)return a}return}function zo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((o)=>o.id===e||o.key===e);if(n)return n}return}function jo(t,e,s,n){let o="scope"in t?t.scope:void 0,a=Je(n.rows,o,t.id);switch(t.kind){case"text":return Bs(t);case"story":return As(t,e,n.storySteps.get(e)??0);case"callout":return Os(t);case"risk":return zs(t);case"compare":return js(t);case"before_after":return Hs(t,e);case"table":return Ws(t);case"options":{if(n.hostedCards){let i=t.card?Oo(n.rows,a,t.card):void 0,d=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return ye(n.hostedCards,`${e}:options:${d.id}:${s}`,d)}return Ps(t)}case"status":return Fs(t);case"change":{let i=a.prs??[],d=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),l=n.hostedCards&&d&&!i.some((m)=>m.id===d||m.key===d)?zo(n.rows,d):void 0;return Js(t,`${e}:${s}`,l?[...i,l]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return Rs(t,`${e}:${s}`);case"image":return Ts(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${Ao(n,`${e}:${s}`,t.arch)}${i}</figure>`;let d=t.format??"mermaid";return n.visualMounts?.push({key:e,format:d,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${y(d)}" data-cc-visual-key="${y(e)}">${ne(t.source??"",d)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${y(e)}">${Es(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${ne(t.source,t.language??"")}${i}</figure>`}case"diff":return rn(t,a.diffs??[]);case"tasks":{let i=t.items?.length?(a.tasks??[]).filter((d)=>t.items.includes(d.id)):a.tasks??[];return qs(t,i,n.now)}case"cards":return Xs(t,`${e}:${s}`,a.decisions??[],a.prs??[],a.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return tn(t,a.items??[]);case"progress":return en(t,a.items??[]);case"path":return sn(t,a.items??[],`${e}:${s}`);case"timeline":return an(t,a.moments??[]);case"run":return cn(t,a.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${y(e)}" data-preserve data-cc-custom-key="${y(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${y(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${y(e)}"></iframe></div>`}default:return""}}function Xe(t,e,s,n,o=!1){let a=jo(t,e,s,n),i=y(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${a}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(o)return`<div class="cc-tab-inner cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${a}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${a}</section>`}let d=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,l=t.kind==="change"&&Ye(t),m=!o&&!l&&t.title?`<h2 class="cc-block-title">${y(t.title)}</h2>`:"",c=!o&&d?`<p class="cc-block-intro">${J(t.text)}</p>`:"",u=`${m}${c}${a}`;if(o)return`<div class="cc-tab-inner" data-key="${y(e)}" data-cc-block="${i}">${u}</div>`;return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${u}</section>`}function Ho(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((o)=>o.b.kind==="change"?o.b.repo:void 0).filter((o)=>Boolean(o)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function ln(t,e){let s=[],n=new Set;for(let o=0;o<t.blocks.length;o++){let a=t.blocks[o],i=Oe(a,o);if(a.group){if(n.has(a.group))continue;n.add(a.group);let d=a.group,l=t.blocks.map((f,p)=>({b:f,idx:p,key:Oe(f,p)})).filter((f)=>f.b.group===d),m=`grp-${se(d)}`,c=Math.min(e.groupTabs.get(m)??0,l.length-1),u=l[c],g=l.map((f,p)=>{let h=Ho(f.b,l);return`<button type="button" role="tab" aria-selected="${p===c}" class="cc-tab${p===c?" on":""}" data-cc-tab="${y(m)}" data-index="${p}">${y(h)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${y(m)}" data-cc-group-key="${y(m)}" data-cc-group-len="${l.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${y(d)}</h2><div class="cc-tablist" role="tablist">${g}</div></div><div class="cc-tabpanel" role="tabpanel">${Xe(u.b,u.key,u.idx,e,!0)}</div></section>`);continue}if(a.fold){let d=a.title||a.kind.replace(/_/g," "),l=a.text&&a.kind!=="text"&&a.kind!=="callout"&&a.kind!=="risk"&&a.kind!=="status"?`<span>${y(a.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${y(i)}"><summary><strong>${y(d)}</strong>${l}</summary><div class="cc-fold-body">${Xe(a,i,o,e,!0)}</div></details>`);continue}s.push(Xe(a,i,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${y(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${J(t.summary)}</p>`:""}
    </header>
    ${t.glance?Bo(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Wo(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let o=0;o<s.length;o++){let a=s[o].id;if(a)n.set(a,o)}for(let o of e){let a=o.id?n.get(o.id):void 0;if(a!=null)s[a]=o;else{if(o.id)n.set(o.id,s.length);s.push(o)}}return s}var dn="[data-cc-arch-key], [data-smap], .smap, dialog.smap-dialog";class ts extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=Ms,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#K(e)),this.#t.addEventListener("input",(e)=>this.#V(e)),this.#t.addEventListener("submit",(e)=>this.#Y(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#G(e),!0),this.addEventListener("keydown",(e)=>this.#Z(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,o]of Object.entries(t))s[n]={...s[n]??{},...o};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},o=ln(this.#s,n);if(ys(this.#h,o),this.#q(),this.#j(),this.#O(),this.#W(t),this.#H(e),this.#D(),this.#b)this.#F(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#H(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let o=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!o)continue;let a=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===o){if(o.dataset.archState=i.ready?"ready":"loading",i.digest!==a)i.digest=a,i.handle.update(n);continue}if(i)i.handle.destroy();o.dataset.archState="loading";let d=bs(o,n,{compact:!1}),l={host:o,handle:d,digest:a,ready:!1};this.#i.set(s,l),d.ready.then(()=>{if(this.#i.get(s)?.handle===d)l.ready=!0,o.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#W(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,o]of this.#d)if(!s.has(n))o.el.remove(),this.#d.delete(n);for(let{slotName:n,card:o}of t){let a=JSON.stringify(o),i=this.#d.get(n);if(i&&i.digest===a&&i.renderer===e)continue;let d=i?.el??document.createElement("div");if(d.className="cc-card-host",d.slot=n,d.dataset.ccCardHost=o.card??o.id,!i)this.appendChild(d);d.replaceChildren(),this.#d.set(n,{el:d,digest:a,renderer:e}),e(o,d)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#O());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),o=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,a=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",o>0)if(o>a*1.45){let i=Math.round(Math.min(o,Math.max(a*1.15,o*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(o)}px`}#O(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#P(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let o=t.querySelector(":scope > figcaption"),a=Array.from(t.childNodes).filter((d)=>d!==o);if(!a.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let d of a)n.appendChild(d);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),o)t.insertBefore(s,o);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#F(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:o}of t){let a=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!a)continue;a.dataset.ccVisualState="loading",Promise.resolve(e(a,n,o)).then(()=>{if(a.isConnected)this.#P(a)}).catch(()=>{}).finally(()=>{if(a.isConnected)a.dataset.ccVisualState="ready"})}}#D(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Oe(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let o=se(`${s.html??""}
${s.css??""}
${s.code??""}`),a=this.#l.get(e);if(!a||a.iframe!==n||a.digest!==o){let i={iframe:n,block:s,key:e,digest:o,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=$s(e,s)}else if(a.block=s,a.ready)this.#z(a)}}#z(t){let e=t.block.scope??"all",s=Je(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#z(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let o=Array.isArray(e.picks)?e.picks.filter((a)=>typeof a?.card==="string"&&typeof a?.label==="string"):[];if(o.length)this.#n("cc-answers",{picks:o,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let o=Et(e.route);if(o)this.#n("cc-open",{route:o,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let o=e.closest("[data-cc-step]");if(o?.dataset.ccStep&&o.dataset.index!=null){this.#c.set(o.dataset.ccStep,Number(o.dataset.index)),this.#e();return}let a=e.closest("[data-cc-tab]");if(a?.dataset.ccTab&&a.dataset.index!=null){this.#x.set(a.dataset.ccTab,Number(a.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let d=e.closest("[data-cc-seek]");if(d?.dataset.ccSeek&&d.dataset.ccAt!=null){let m=d.dataset.ccSeek,c=Number(d.dataset.ccAt),u=this.#t.querySelector(`video[data-cc-video="${CSS.escape(m)}"]`);if(u&&Number.isFinite(c))u.currentTime=c,this.#L(m,c);return}let l=e.closest("[data-cc-zoom-src]");if(l?.dataset.ccZoomSrc){let m=le(l.dataset.ccZoomSrc);if(m){let c=l.dataset.ccZoomAlt??"",u=l.dataset.ccZoomCaption||c;this.#_(m,c,u)}return}}#_(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(d)=>{if(d.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let o=document.createElement("figure");o.className="cc-lightbox-figure";let a=document.createElement("img");if(a.className="cc-lightbox-img",a.src=t,a.alt=e,o.append(a),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,o.append(i)}this.#r.replaceChildren(n,o),this.#r.showModal()}#G(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#q(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),o=0;for(let a=0;a<n.length;a++)if(Number(n[a].dataset.ccAt??0)<=e+0.05)o=a;for(let a=0;a<n.length;a++){let i=a===o;n[a].classList.toggle("on",i),n[a].setAttribute("aria-pressed",String(i))}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let o=s.dataset.ccStepsLive==="1";if(o)t.add(n);let a=this.#k.has(n);if(!s.open||!o&&!a)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let o=this.#w;if(!o)return;let a=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:a}),this.#e();Promise.resolve().then(()=>o(t,e)).then((d)=>{if(this.#p.get(t)!==i)return;let l=Array.isArray(d)?{steps:d}:d;this.#a.set(t,{status:"loaded",steps:Wo(a,l.steps),next:l.next}),this.#e()}).catch((d)=>{if(this.#p.get(t)!==i)return;let l=d instanceof Error?d.message:String(d);this.#a.set(t,{status:"error",steps:a,error:l}),this.#e()})}#Y(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Q(t){if(this.#t.querySelector("dialog.smap-dialog[open]")||this.querySelector("dialog.smap-dialog[open]"))return!0;for(let s of t){if(s===this)break;if(s instanceof Element&&s.matches(dn))return!0}let e=this.#t.activeElement;if(!e&&document.activeElement&&document.activeElement!==this&&this.contains(document.activeElement))e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return Boolean(e?.closest(dn))}#Z(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;let e=t.composedPath();if(e.some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=Number(s.dataset.ccStoryLen??0),a=this.#c.get(n)??0;if(a<o-1)t.preventDefault(),this.#c.set(n,a+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=this.#c.get(n)??0;if(o>0)t.preventDefault(),this.#c.set(n,o-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,o=Number(s.dataset.ccGroupLen??0);if(o>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+o)%o;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){if(this.#Q(e))return;let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function hn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,ts)}hn();export{hn as defineCcPage,ts as CcPage};
