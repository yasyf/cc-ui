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
`,ls={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},fn={...ls,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ds={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:13,weight:650,lh:16,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:13,weight:700,lh:16,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},mn={...ds,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},ns={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},gn={sketch:{ty:ls,glimpse:fn,ly:ns,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ds,glimpse:mn,ly:{...ns,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var bn={main:0,background:1,control:2},ze=["Main path","Background","Control"],wn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},xn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},os={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},kn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},as=new Set(["service","worker","app"]),pe=new Set(["store","log"]),yn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},Me={ok:"✓",fail:"✗",warn:"!",info:""},vn={ok:"ok",fail:"fail",pending:"wait"},pt=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),bt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},ue=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),yt=(t,e,s)=>Math.max(e,Math.min(s,t)),it=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),Se=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),ae=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),$n=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),Le=null,Ee=new Map,ct=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Ee.has(s))Le=Le||document.createElement("canvas").getContext("2d"),Le.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Ee.set(s,Le.measureText(t).width);return Ee.get(s)},Mn=(t,e,s)=>{if(ct(t,s)<=e)return[t];let n=[],o="";for(let a of t.split(/(?<=[/_.:-])/))for(let i of ct(a,s)>e?[...a]:[a])if(o&&ct(o+i,s)>e)n.push(o),o=i;else o+=i;if(o)n.push(o);return n},dt=(t,e,s)=>{let n=[],o="";for(let a of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>Mn(i,e,s))){let i=o?`${o} ${a}`:a;if(!o||ct(i,s)<=e)o=i;else n.push(o),o=a}if(o)n.push(o);return n},Sn=(t,e,s,n=!1)=>{let o=dt(t,e,s),a=e;if(!n&&o.length>2){let r=dt(t,e*1.3,s);if(r.length<o.length)o=r,a=e*1.3}if(o.length<2)return o;let i=Math.min(a,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((r)=>ct(r,s)))),l=a;while(l-i>2){let r=(i+l)/2;if(dt(t,r,s).length<=o.length)l=r;else i=r}return dt(t,l,s)},hs=0,Pe=new Set,fe=!1,je=()=>fe||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,is=!1,Ln=()=>{if(is)return;is=!0;let t=()=>{for(let e of Pe)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{fe=!0,t()}),addEventListener("afterprint",()=>{fe=!1,t()})},We=null,En=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},Rn=()=>{if(!We){let t=En().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));We=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Ee.clear(),hs+=1})}return We},Tn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=un,(s?e:document.head).append(n)},Cn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Bn=()=>{let t=(n,o)=>{let a=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",o.fill||"none"),i.setAttribute("stroke",o.stroke||"#000"),i.setAttribute("stroke-width",o.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),o.strokeLineDash)i.setAttribute("stroke-dasharray",o.strokeLineDash.join(" "));return a.append(i),a},e=(n,o)=>`M ${n.map(([a,i])=>`${a} ${i}`).join(" L ")}${o?" Z":""}`,s=(n,o,a,i)=>`M ${n-a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n+a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n-a/2} ${o} Z`;return{line:(n,o,a,i,l)=>t(`M ${n} ${o} L ${a} ${i}`,l),linearPath:(n,o)=>t(e(n,!1),o),polygon:(n,o)=>t(e(n,!0),o),path:(n,o)=>t(n,o),circle:(n,o,a,i)=>t(s(n,o,a,a),i),ellipse:(n,o,a,i,l)=>t(s(n,o,a,i),l),rectangle:(n,o,a,i,l)=>{let r=Math.max(0,Math.min(8,a/4,i/4));return t(`M ${n+r} ${o} H ${n+a-r} Q ${n+a} ${o} ${n+a} ${o+r} V ${o+i-r} Q ${n+a} ${o+i} ${n+a-r} ${o+i} H ${n+r} Q ${n} ${o+i} ${n} ${o+i-r} V ${o+r} Q ${n} ${o} ${n+r} ${o} Z`,l)}}};function rs(t,e,s,n){let o=Object.entries(t),a=n||[],i=(f,g,u,c,b,y)=>{let L=Math.min(f,u),M=Math.max(f,u),C=Math.min(g,c),B=Math.max(g,c);return M>b.x-y&&L<b.x+b.w+y&&B>b.y-y&&C<b.y+b.h+y},l=(f,g,u)=>{for(let c=0;c<f.length-1;c++){let[b,y]=f[c],[L,M]=f[c+1];for(let[C,B]of o){if(C===g&&c===0||C===u&&c===f.length-2)continue;if(i(b,y,L,M,B,7))return!0}}return!1},r=(f)=>f.slice(1).reduce((g,u,c)=>g+Math.abs(u[0]-f[c][0])+Math.abs(u[1]-f[c][1]),0),p=(f,g)=>{let u=0;for(let c=0;c<f.length-1;c++){let[b,y]=f[c],[L,M]=f[c+1];for(let C of g)for(let B=0;B<C.length-1;B++){let[z,w]=C[B],[x,$]=C[B+1],R=y===M;if(R===(w===$)){if(R&&Math.abs(y-w)<6&&Math.min(b,L)<Math.max(z,x)&&Math.min(z,x)<Math.max(b,L))u+=2;if(!R&&Math.abs(b-z)<6&&Math.min(y,M)<Math.max(w,$)&&Math.min(w,$)<Math.max(y,M))u+=2;continue}let[P,W,G]=R?[b,L,y]:[z,x,w],[q,K,j]=R?[z,w,$]:[b,y,M];if(q>Math.min(P,W)&&q<Math.max(P,W)&&G>Math.min(K,j)&&G<Math.max(K,j))u+=1}}return u},d=(f,g)=>{let u=t[f],c=t[g],b=[],y=u.x+u.w/2,L=u.y+u.h/2,M=c.x+c.w/2,C=c.y+c.h/2,B=Math.max(u.y,c.y),z=Math.min(u.y+u.h,c.y+c.h);if(z-B>=22){let j=(B+z)/2;if(u.x+u.w<=c.x)b.push({pts:[[u.x+u.w,j],[c.x,j]],straight:!0});else if(c.x+c.w<=u.x)b.push({pts:[[u.x,j],[c.x+c.w,j]],straight:!0})}let w=Math.max(u.x,c.x),x=Math.min(u.x+u.w,c.x+c.w);if(x-w>=22){let j=(w+x)/2;if(u.y+u.h<=c.y)b.push({pts:[[j,u.y+u.h],[j,c.y]],straight:!0});else if(c.y+c.h<=u.y)b.push({pts:[[j,u.y],[j,c.y+c.h]],straight:!0})}let $=yt(C,u.y+14,u.y+u.h-14),R=yt(L,c.y+14,c.y+c.h-14),A=yt(M,u.x+14,u.x+u.w-14),P=yt(y,c.x+14,c.x+c.w-14),W=(j,X)=>X>j.x+j.w?j.x+j.w:j.x,G=(j,X)=>X>j.y+j.h?j.y+j.h:j.y,q=(j,X)=>X>=j.x+j.w||X<=j.x,K=(j,X)=>X>=j.y+j.h||X<=j.y;if(K(c,$)&&q(u,P))b.push({pts:[[W(u,P),$],[P,$],[P,G(c,$)]]});if(q(c,A)&&K(u,R))b.push({pts:[[A,G(u,R)],[A,R],[W(c,A),R]]});for(let j of e){if(!q(u,j)||!q(c,j))continue;if(Math.abs($-R)<1)b.push({pts:[[W(u,j),$],[W(c,j),R]],straight:!0,via:!0});else b.push({pts:[[W(u,j),$],[j,$],[j,R],[W(c,j),R]],gut:["v",j]})}for(let j of s){if(!K(u,j)||!K(c,j))continue;if(Math.abs(A-P)<1)continue;b.push({pts:[[A,G(u,j)],[A,j],[P,j],[P,G(c,j)]],gut:["h",j]})}return b},m=(f,g,u)=>{let c=0;for(let b=0;b<f.length-1;b++){let[y,L]=f[b],[M,C]=f[b+1];for(let[B,z]of o){if(B===g&&b===0||B===u&&b===f.length-2)continue;if(i(y,L,M,C,z,7))c+=1}}return c},h=(f,g)=>{let u=t[f],c=t[g],b=u.y+u.h/2,y=c.y+c.h/2,L=u.x+u.w/2,M=c.x+c.w/2,C=($,R)=>R>=$.x+$.w||R<=$.x,B=($,R)=>R>=$.y+$.h||R<=$.y,z=($,R)=>R>$.x+$.w?$.x+$.w:$.x,w=($,R)=>R>$.y+$.h?$.y+$.h:$.y,x=[];for(let $ of s){for(let R of e){if(!C(u,R))continue;for(let A of e){if(!C(c,A))continue;x.push({pts:[[z(u,R),b],[R,b],[R,$],[A,$],[A,y],[z(c,A),y]]})}if(B(c,$))x.push({pts:[[z(u,R),b],[R,b],[R,$],[M,$],[M,w(c,$)]]})}if(B(u,$)){for(let R of e)if(C(c,R))x.push({pts:[[L,w(u,$)],[L,$],[R,$],[R,y],[z(c,R),y]]})}}return x.map(($)=>({...$,pts:$.pts.filter((R,A,P)=>A===0||R[0]!==P[A-1][0]||R[1]!==P[A-1][1])}))};return(f,g,u,c=null,b=200)=>{let y=null,L=(M)=>r(M.pts)+(M.pts.length-2)*48+p(M.pts,u)*36+a.reduce((C,B)=>C+M.pts.slice(1).filter((z,w)=>i(M.pts[w][0],M.pts[w][1],z[0],z[1],B,2)).length,0)*400+(c!=null&&M.gut?.[0]==="v"&&Math.abs(M.gut[1]-c)>1?b:0);for(let M of[...d(f,g),...h(f,g)]){if(M.via)continue;if(l(M.pts,f,g))continue;let C=L(M);if(!y||C<y.score)y={...M,score:C}}if(y)return y;for(let M of[...d(f,g),...h(f,g)]){if(M.via)continue;let C=m(M.pts,f,g)*2000+L(M);if(!y||C<y.score)y={...M,score:C,loose:!0}}return y}}function cs(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[o,a]=s.gut,[i,l]=[s.pts[n],s.pts[n+1]],r=o==="v"?Math.min(i[1],l[1]):Math.min(i[0],l[0]),p=o==="v"?Math.max(i[1],l[1]):Math.max(i[0],l[0]),d=`${o}${Math.round(a)}`;if(!e.has(d))e.set(d,[]);e.get(d).push({r:s,kind:o,lo:r,hi:p})});for(let s of e.values()){let n=[];for(let o of s){let a=0;for(let l of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((r)=>r.off===l&&r.lo<o.hi+14&&o.lo<r.hi+14)){a=l;break}n.push({off:a,lo:o.lo,hi:o.hi});let i=o.kind==="v"?0:1;o.r.pts[1][i]+=a,o.r.pts[2][i]+=a}}}function He(t,e=null,s=!1){let n=t.map((u)=>({...u})),o=[],a=(u)=>e?Math.max(0,e.x0-u.x)+Math.max(0,u.x+u.w-e.x1):0,i=(u)=>s&&u>0?1e4+u*20:u*8,l=(u,[[c,b],[y,L]])=>{let M=Math.ceil(Math.hypot(y-c,L-b)/3);for(let C=0;C<=M;C++){let B=c+(y-c)*C/M,z=b+(L-b)*C/M;if(B>u.x&&B<u.x+u.w&&z>u.y&&z<u.y+u.h)return!0}return!1},r=(u)=>n.every((c)=>!(u.x<c.x+c.w&&c.x<u.x+u.w&&u.y<c.y+c.h&&c.y<u.y+u.h))&&!o.some((c)=>l(u,c)),p=(u,c)=>{for(let b=0;b<u.length-1;b++){let[y,L]=u[b],[M,C]=u[b+1];if(Math.max(y,M)>c.x&&Math.min(y,M)<c.x+c.w&&Math.max(L,C)>c.y&&Math.min(L,C)<c.y+c.h)return!0}return!1},d=(u,c,b)=>[[yt(c,u.x,u.x+u.w),yt(b,u.y,u.y+u.h)],[c,b]],m=(u,[c,b],[y,L])=>{let M=(y-c)**2+(L-b)**2,C=M?yt(((u.x+u.w/2-c)*(y-c)+(u.y+u.h/2-b)*(L-b))/M,0.15,0.85):0.5;return d(u,c+(y-c)*C,b+(L-b)*C)},h=([[u,c],[b,y]])=>{let L=Math.ceil(Math.hypot(b-u,y-c)/4);for(let M=1;M<L;M++){let C=u+(b-u)*M/L,B=c+(y-c)*M/L;if(n.some((z)=>C>z.x&&C<z.x+z.w&&B>z.y&&B<z.y+z.h))return!0}return!1},f=(u,c,b,y,L,M,C,B)=>{let z=null;for(let w=30;w<=(M||520);w+=14){let x=null;for(let $=0;$<24;$++){let R=$/24*Math.PI*2,A={x:c+Math.cos(R)*w-u.w/2,y:b+Math.sin(R)*w-u.h/2,w:u.w,h:u.h};if(!r(A))continue;let P=y.filter((j)=>p(j,A)).length,W=C?C(A):null;if(L&&(L==="clear"&&P||!W))continue;let G=W?y.filter((j)=>j!==B&&p(j,{x:Math.min(W[0][0],W[1][0]),y:Math.min(W[0][1],W[1][1]),w:Math.max(1,Math.abs(W[1][0]-W[0][0])),h:Math.max(1,Math.abs(W[1][1]-W[0][1]))})).length:0,q=a(A),K=P*4000+i(q)+G*14+w*0.4;if(!x||K<x.score)x={r:A,cost:P,ox:q,lc:G,score:K}}if(x){if(!z||x.score<z.score)z=x;if(!x.cost&&!x.ox&&!x.lc)return x.r}}return z?z.r:null},g=(u,c,b,y)=>{let L=[];for(let q=0;q<c.length-1;q++)L.push([c[q],c[q+1],Math.abs(c[q+1][0]-c[q][0])+Math.abs(c[q+1][1]-c[q][1])]);L.sort((q,K)=>K[2]-q[2]);let M=null;if(L.forEach(([q,K,j],X)=>{if(j<10)return;let xt=Math.abs(q[1]-K[1])<Math.abs(q[0]-K[0]),$t=Math.min(90,Math.ceil(j/12)),kt=e&&!xt&&j>(s?60:120)?Array.from({length:$t},(nt,Mt)=>(Mt+0.5)/$t):[0.5,0.38,0.62,0.26,0.74,0.14,0.86],lt=e?s?[5,11,18,26,36,48,62]:[5,13,24,38,52,68]:[5,13,24,38];for(let nt of kt){let Mt=q[0]+(K[0]-q[0])*nt,St=q[1]+(K[1]-q[1])*nt,jt=s&&e?yt(Mt-u.w/2,e.x0,Math.max(e.x0,e.x1-u.w)):Mt-u.w/2;for(let ht of lt){let Ft=xt?[[jt,St-u.h-ht],[jt,St+ht]]:[[Mt+ht,St-u.h/2],[Mt-u.w-ht,St-u.h/2]];for(let[ee,Ot]of Ft){let zt={x:ee,y:Ot,w:u.w,h:u.h};if(!r(zt))continue;let Lt=b.filter((Ht)=>p(Ht,zt)).length,Wt=a(zt),Nt=Math.abs(nt-0.5)*30+ht*1.1+X*8+Lt*4000+i(Wt);if(!M||Nt<M.cost)M={r:zt,cost:Nt,n:Lt,ox:Wt}}}}}),M&&!M.n&&!M.ox)return n.push(M.r),{r:M.r,leader:null};let[C,B]=L[0]||[c[0],c[c.length-1]],z=(C[0]+B[0])/2,w=(C[1]+B[1])/2,x=y?(q)=>m(q,C,B):(q)=>d(q,z,w),$=(q)=>L.flatMap(([K,j])=>[0.5,0.3,0.7,0.15,0.85].map((X)=>d(q,K[0]+(j[0]-K[0])*X,K[1]+(j[1]-K[1])*X))).find((K)=>!h(K))||null,R=(q)=>{let K=x(q);return h(K)?$(q):K},A=f(u,z,w,b,"clear",e?360:140,R,c);if(M&&!M.n&&(!A||a(A)>=M.ox))return n.push(M.r),{r:M.r,leader:null};let P=(s?A&&!a(A):A)?A:f(u,z,w,b,"clear",520,R,c);if(s&&M&&!M.ox&&(!P||a(P)>0))return n.push(M.r),{r:M.r,leader:null};if(M&&!P)return n.push(M.r),{r:M.r,leader:null};let W=(s&&P&&a(P)?null:P)||f(u,z,w,b,"tied",520,R,c)||(s?P:null)||f(u,z,w,b,null,520,null,c);if(!W)return null;let G=R(W);if(n.push(W),G)o.push(G);return{r:W,leader:G}};return g.around=(u,c,b,y)=>{let L=[];for(let w of[12,26,44])L.push([c.x+c.w+w,c.y+c.h-u.h+8],[c.x+c.w+w,c.y-4],[c.x+c.w-u.w+20,c.y+c.h+w],[c.x,c.y+c.h+w],[c.x+c.w-u.w,c.y-u.h-w],[c.x-u.w-w,c.y+c.h-u.h],[c.x-u.w-w,c.y]);let M=(w)=>y?Math.max(0,y.x-w.x)+Math.max(0,w.x+w.w-y.x-y.w)+Math.max(0,y.y-w.y)+Math.max(0,w.y+w.h-y.y-y.h):0,C=(w)=>b.filter((x)=>p(x,w)).length,B=null;if(L.forEach(([w,x],$)=>{let R={x:w,y:x,w:u.w,h:u.h};if(!r(R))return;let A=C(R),P=a(R),W=$+A*4000+M(R)*0.6+i(P);if(!B||W<B.cost)B={r:R,cost:W,n:A,ox:P}}),B&&(B.n||B.ox)){let w=c.x+c.w/2,x=c.y+c.h/2;for(let $ of[!1,!0])for(let R=30;R<=260&&(B.n||B.ox&&!$);R+=14)for(let A=0;A<24;A++){let P=A/24*Math.PI*2,W={x:w+Math.cos(P)*R-u.w/2,y:x+Math.sin(P)*R-u.h/2,w:u.w,h:u.h};if(r(W)&&!C(W)&&(!e||!a(W)||$&&B.n)&&($||!M(W))){B={r:W,n:0,ox:a(W)};break}}}let z=B?B.r:f(u,c.x+c.w/2,c.y+c.h/2,b);if(z)n.push(z);return z},g.add=(u)=>n.push(u),g.free=r,g}var he=(t,e)=>{let s=t.slice(1).map((n,o)=>{let a=t[o],i=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]);return{h:i,off:e*(i?Math.sign(n[0]-a[0]):Math.sign(n[1]-a[1]))}});return t.map(([n,o],a)=>{let i=n,l=o;for(let r of a===0?[s[0]]:a===t.length-1?[s[s.length-1]]:[s[a-1],s[a]])if(r.h)l=o+r.off;else i=n-r.off;return[i,l]})};function Fe(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],o=t.links||[],a=t.stories||[],i=t.path&&t.path.steps||[],l={},r={},p=(c,b)=>{if(Object.hasOwn(l,c))s.push(`id "${c}" is used twice; ids are unique across groups, blocks, parts and stories`);else l[c]=b};for(let c of n)p(c.id,"group");for(let c of t.blocks){p(c.id,"block"),r[c.id]=c.id;for(let b of c.parts||[])p(b.id,"part"),r[b.id]=c.id}for(let c of a)p(c.id,"story");let d=ue(n);for(let c of n)if((c.kind||"zone")==="process"){if(!c.in)s.push(`group "${c.id}": a process group needs "in" naming the machine group it runs on`);else if(!d[c.in]||d[c.in].kind!=="machine")s.push(`group "${c.id}": "in" names "${c.in}", which is not a machine group`)}else if(c.in)s.push(`group "${c.id}": only a process group takes "in"`);let m=(c,b,y)=>{if(l[y]!=="block"&&l[y]!=="part")s.push(`${c}: "${b}" names "${y}", which is not a block or part`)};for(let c of t.blocks){if(c.group&&l[c.group]!=="group")s.push(`block "${c.id}": "group" names "${c.group}", which is not a group`);let b=pe.has(c.kind);if(b&&!c.medium)s.push(`block "${c.id}": a ${c.kind} block needs a "medium"`);if(!b){for(let y of["medium","tag","contents"])if(c[y]!=null)s.push(`block "${c.id}": only store and log blocks take "${y}"`)}for(let y of c.parts||[]){if(y.shape==="store"&&!y.medium)s.push(`part "${y.id}": a store part needs a "medium"`);if(y.shape!=="store"){for(let L of["medium","tag"])if(y[L]!=null)s.push(`part "${y.id}": only a store part takes "${L}"`)}}}o.forEach((c,b)=>{if(m(`link ${b+1}`,"from",c.from),m(`link ${b+1}`,"to",c.to),c.from===c.to)s.push(`link ${b+1}: joins "${c.from}" to itself`);else if(r[c.from]&&r[c.from]===r[c.to]&&(c.from===r[c.from]||c.to===r[c.to]))s.push(`link ${b+1}: joins block "${r[c.from]}" to one of its own parts`)}),i.forEach((c,b)=>{if(m(`path step ${b+1}`,"from",c.from),m(`path step ${b+1}`,"to",c.to),c.waitsFor!=null&&!(Number.isInteger(c.waitsFor)&&c.waitsFor>=1&&c.waitsFor<=b))s.push(`path step ${b+1}: "waitsFor" is ${c.waitsFor}, which is not an earlier step`);else if(c.waitsFor!=null&&r[c.from]&&r[c.from]===r[c.to])s.push(`path step ${b+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${r[c.from]}"`);if(c.mark!=null)s.push(`path step ${b+1}: "mark" belongs only on story steps`)});let h=new Set;for(let c of a){if(h.has(c.label))s.push(`story label "${c.label}" is used twice`);h.add(c.label),(c.steps||[]).forEach((b,y)=>{if(m(`story "${c.id}" step ${y+1}`,"from",b.from),m(`story "${c.id}" step ${y+1}`,"to",b.to),b.waitsFor!=null)s.push(`story "${c.id}" step ${y+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((c,b)=>{if(c.link==null){m(`note ${b+1}`,"on",c.on);return}if(c.on!=null)s.push(`note ${b+1}: give "on" or "link", not both`);if(m(`note ${b+1}`,"link.from",c.link.from),m(`note ${b+1}`,"link.to",c.link.to),!o.some((y)=>y.from===c.link.from&&y.to===c.link.to||y.from===c.link.to&&y.to===c.link.from))s.push(`note ${b+1}: no link joins "${c.link.from}" and "${c.link.to}"`)});let f=t.start||{};if(f.story!=null&&l[f.story]!=="story")s.push(`start: "story" names "${f.story}", which is not a story`);if(f.block!=null){let c=t.blocks.find((b)=>b.id===f.block);if(!c)s.push(`start: "block" names "${f.block}", which is not a block`);else if(!(c.parts||[]).length&&!(c.contents||[]).length)s.push(`start: block "${c.id}" has no parts to open`)}if(e.derived)return s;let g=new Set([...o,...i,...a.flatMap((c)=>c.steps||[])].flatMap((c)=>[c.from,c.to]));for(let c of t.blocks)for(let b of c.parts||[])if(!g.has(b.id))s.push(`part "${b.id}" in block "${c.id}" is in no link or step`);let u=new Set(o.filter((c)=>r[c.from]&&r[c.to]&&r[c.from]!==r[c.to]).map((c)=>`${[r[c.from],r[c.to]].sort().join("|")}|${c.style||"sync"}`));if(u.size>12)s.push(`the links roll up to ${u.size} arrows between blocks; keep it to 12`);return s}function An(t){let e={};for(let b of t.blocks){e[b.id]=b.id;for(let y of b.parts||[])e[y.id]=b.id}let s={},n=[],o=t.blocks.map((b,y)=>{let L=pe.has(b.kind),M=b.parts||[],C=[];if(L||!M.length)s[b.id]={id:b.id,label:b.name,type:L?"store":b.kind==="actor"?"actor":"component",status:b.status||"live",what:b.about||"",medium:b.medium,tag:b.tag,holds:b.contents||[],badges:[]},C.push(b.id);for(let B of M)s[B.id]={id:B.id,label:B.name,type:B.shape==="store"?"store":"component",status:B.status||"live",what:B.about||"",medium:B.medium,tag:B.tag,holds:[],badges:B.badges||[]},n.push({part:B.id,shape:B.shape,role:B.role}),C.push(B.id);return{id:b.id,kind:b.kind,name:b.name,role:b.role,what:b.about||"",frame:b.group||null,members:C,medium:b.medium,tag:b.tag,status:b.status||"live",critical:!!b.critical,badges:b.badges||[],lane:b.lane||null,open:M.length>0||(b.contents||[]).length>0,index:y}}),a=ue(t.blocks),i=(b)=>{if(s[b])return b;let y=a[b].parts;return(y.find((L)=>L.shape!=="store")||y[0]).id},l={},r=[];(t.links||[]).forEach((b,y)=>{let L=b.style||"sync",M={id:`l${y}`,src:b.from,dst:b.to,from:i(b.from),to:i(b.to),label:b.label||"",kind:L,mode:L==="sync"||L==="control"?"sync":"async",critical:!1,hidden:!!b.hidden};l[M.id]=M;let C=e[b.from],B=e[b.to];if(C===B)return;let z=`${[C,B].sort().join("|")}|${L}`,w=r.find((x)=>x.key===z);if(!w)w={key:z,from:C,to:B,kind:L,label:"",flows:[],hidden:!0},r.push(w);if(!w.label)w.label=M.label;w.flows.push(M.id),w.hidden=w.hidden&&M.hidden});let p=Object.values(l),d=(b)=>{let y=e[b.from],L=e[b.to],M=p.filter((C)=>C.src===b.from&&C.dst===b.to||C.src===b.to&&C.dst===b.from);if(!M.length&&y!==L){if(M=p.filter((C)=>e[C.src]===y&&e[C.dst]===L),!M.length)M=p.filter((C)=>e[C.src]===L&&e[C.dst]===y)}return{from:y,to:L,at:[b.from,b.to],say:b.say,flows:M.map((C)=>C.id)}},m=t.path||{title:"",steps:[]},h={title:m.title,steps:m.steps.map((b)=>({...d(b),waitsFor:b.waitsFor||null}))};for(let b of h.steps)for(let y of b.flows)l[y].critical=!0;let f=(t.stories||[]).map((b)=>({id:b.id,label:b.label,title:b.title||b.label,tone:b.tone||null,steps:b.steps.map((y)=>({...d(y),stop:y.mark==="stop",risk:y.mark==="risk"}))})),g=(b)=>{let y=new Map;return b.forEach((L,M)=>{for(let C of L.flows)if(!y.has(C))y.set(C,M+1)}),y},u={"":g(h.steps)};for(let b of f)u[b.id]=g(b.steps);let c=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((b)=>({id:b.id,scope:b.kind||"zone",label:b.label,parent:b.in||null})),blocks:o,parts:n,items:s,owner:e,flows:l,links:r.map(({key:b,...y})=>y),spine:h,paths:f,walks:u,callouts:(t.notes||[]).map((b)=>b.link?{block:null,link:[b.link.from,b.link.to],text:b.text,source:null}:{block:e[b.on],text:b.text,source:b.on}),lanes:[c.main||ze[0],c.background||ze[1],c.control||ze[2]],start:t.start||null}}var On=0;class De{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=gn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++On,this.st={layout:null,stack:!1,cols:0,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Bn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((o)=>{this.markReady=o}),this.interactions(),Pe.add(this),Ln(),this.ro=new ResizeObserver(()=>{let o=this.canvas.getBoundingClientRect(),a=`${Math.round(o.width)}x${s.dialog?Math.round(o.height):0}`;if(a===this.sized)return;this.sized=a,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),Rn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=ue(t.blocks),this.F=ue(t.frames),this.P=ue(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return vn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(pe.has(t.kind))return os[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return pe.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=kn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(ct(t.name,this.ty.name)+e.g,this.o.compact?0:ct(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>ct(s,this.ty.name)))+e.g+e.l+e.r+4}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,o=dt(t.name,n-s.g,this.ty.name),a=this.o.compact?[]:dt(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.unbuilt(t)||!this.o.compact&&(this.tagOf(t)||t.kind==="log")?26:0,l=this.o.compact?[]:this.stripOf(t),r=this.o.compact?[]:this.heapOf(t).map((d)=>{let m=this.shapeOf(d);return{m:d,lines:dt(m&&m.role?m.role:this.labelOf(d),e-76,this.T.heap)}}),p=r.reduce((d,m)=>d+Math.max(46,m.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:o,role:a,foot:i,strip:l,heaps:r,h:s.t+o.length*this.ty.name.lh+4+a.length*this.T.role.lh+(l.length?44:0)+(p?p+6:0)+i+s.b}}heapOf(t){return as.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!as.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,o)=>o===e.path.findIndex((a)=>e.depth[a]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((o,a)=>{if(o.from===o.to){s.push(a);return}let i=this.linkFor(o.from,o.to,!0);if(i>=0){(e[i]=e[i]||[]).push(a);return}let l=this.linkFor(o.to,o.from,!0);if(l>=0){n.push({i:a,link:l});return}s.push(a)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,o=(i,l)=>{let r=n.map((p,d)=>p.from===i&&p.to===l?d:-1).filter((p)=>p>=0);return r.find((p)=>n[p].kind==="sync")??r[0]??-1},a=o(t,e);return a>=0||s?a:o(e,t)}rowsOf(t,e,s,n=!1){let o=this.frameW(),a=n||!s&&this.st.stack&&o>0&&o<460,i=s||(a?Math.min(this.L.labelW,92):this.L.labelW),l=t.map((r)=>{let p=r.text?Sn(r.text,i,e,a):[],d=(p.length?Math.max(...p.map((m)=>ct(m,e))):0)+(r.n!=null?28:0);return{...r,lines:p,w:d,h:Math.max(r.n!=null?22:0,p.length*e.lh)}});return{rows:l,w:Math.max(...l.map((r)=>r.w))+8,h:l.reduce((r,p)=>r+p.h,0)+(l.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((v,T)=>{for(let E of[v.from,v.to])if(!Object.hasOwn(n,E))n[E]=T});let o={};t.links.forEach((v,T)=>{for(let E of[v.from,v.to])if(!Object.hasOwn(o,E))o[E]=T});let a=new Set(Object.keys(n)),i=t.spine.steps.length>0,l=(v)=>t.links.filter((T)=>T.from===v||T.to===v).map((T)=>T.from===v?T.to:T.from),r={};for(let v of t.blocks){let T=t.links.filter((E)=>E.from===v.id||E.to===v.id);if(v.lane)r[v.id]=bn[v.lane];else if(a.has(v.id)||T.some((E)=>E.kind==="sync"&&a.has(E.from===v.id?E.to:E.from)))r[v.id]=0;else if(T.length&&T.every((E)=>E.kind==="control")||v.medium==="keys")r[v.id]=2;else r[v.id]=i?1:0}let p=(v)=>{let T=v.frame&&this.F[v.frame];return!T?null:T.scope==="process"?T.parent:T.id},d=[],m=null;for(let v of t.blocks){let T=p(v);if(!T){if(!m)m={id:null,list:[]},d.push(m);m.list.push(v);continue}m=null;let E=d.find((O)=>O.id===T);if(!E)E={id:T,list:[]},d.push(E);E.list.push(v)}let h=(v)=>Math.min(99,...v.map((T)=>n[T.id]??99)),f=!e&&this.st.cols>0?this.st.cols:0,g={},u={},c=0,b=0;for(let v of d){let T=v.id&&this.F[v.id],E=T&&T.scope==="machine"?[...t.frames.filter((F)=>F.scope==="process"&&F.parent===T.id).map((F,U)=>({list:v.list.filter((N)=>N.frame===F.id),i:U})).filter((F)=>F.list.length).sort((F,U)=>h(F.list)-h(U.list)||F.i-U.i).map((F)=>F.list),v.list.filter((F)=>F.frame===T.id)].filter((F)=>F.length):[v.list],O=[],_=0;for(let F of E){let U={},N=new Set;for(let Q of[0,1,2]){let tt=0;for(let at of F.filter((Ct)=>r[Ct.id]===Q)){let Ct=l(at.id).filter((Gt)=>Object.hasOwn(U,Gt)).map((Gt)=>U[Gt]),Oe=Q===0||!Ct.length?tt:Math.min(...Ct),$e=Oe;for(let Gt=0;Gt<99;Gt++){let ts=[Oe+Gt,Oe-Gt].find((es)=>es>=0&&!N.has(`${Q},${es}`));if(ts!=null){$e=ts;break}}N.add(`${Q},${$e}`),U[at.id]=$e,tt=$e+1}}let Y=Math.max(...Object.values(U))+1;O.push({list:F,rel:U,off:_,width:Y}),_+=Y}if(f&&v.id&&c>0&&c+_>f)b+=1,c=0;for(let{list:F,rel:U,off:N}of O)for(let Y of F){let Q=c+N+U[Y.id];if(f&&!v.id)u[Y.id]=b+Math.floor(Q/f),g[Y.id]=Q%f;else u[Y.id]=b,g[Y.id]=Q}if(f&&!v.id)b+=Math.floor((c+_)/f),c=(c+_)%f;else c+=_}let y={};for(let v of t.blocks)y[v.id]=e?[r[v.id]&&!this.st.stack?1:0,g[v.id]]:[g[v.id],(u[v.id]||0)*3+r[v.id]];let L=(v)=>{let T=[...new Set(t.blocks.map((E)=>y[E.id][v]))].sort((E,O)=>E-O);return Object.fromEntries(T.map((E,O)=>[E,O]))},M=L(0),C=L(1),B={},z={};for(let v of t.blocks)B[v.id]=M[y[v.id][0]],z[v.id]=C[y[v.id][1]];let w=Object.keys(M).length,x=Object.keys(C).length,$=Object.fromEntries(Object.entries(C).map(([v,T])=>[T,Number(v)])),R=Object.fromEntries(Object.entries(M).map(([v,T])=>[T,Number(v)])),A=(v)=>[r[v],n[v]??99,o[v]??99,this.K[v].index],P=(v,T)=>{let E=A(v),O=A(T);for(let _=0;_<E.length;_++)if(E[_]!==O[_])return E[_]-O[_];return 0},W={};for(let v of t.blocks)(W[`${B[v.id]},${z[v.id]}`]=W[`${B[v.id]},${z[v.id]}`]||[]).push(v.id);for(let v of Object.keys(W))W[v].sort(P);let G=Array(w).fill(e?this.L.phone:this.L.minW);for(let v of t.blocks)G[B[v.id]]=Math.max(G[B[v.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(v))),Math.ceil(this.wordW(v)));let q={},K={};for(let v of t.blocks)q[v.id]=this.blockText(v,G[B[v.id]]),K[v.id]=q[v.id].h;this.SM=this.spineMap();let j=(v,T)=>{let E=null;return t.links.forEach((O,_)=>{if(O.from===v&&O.to===T||O.from===T&&O.to===v){let F=this.linkLabel(_);if(F)E=!E||F.w>E.w?F:E}}),E},X=(v,T)=>{let E=null;for(let O of this.SM.rails){let _=t.links[O.link];if(_.from===v&&_.to===T||_.from===T&&_.to===v){let F=this.rowsOf([{n:O.i,text:t.spine.steps[O.i].say,tone:"marker"}],this.T.step);E=!E||F.w>E.w?F:E}}return E},[xt,$t]=e?this.L.phoneGutter:this.L.gutter,kt=Array(Math.max(0,w-1)).fill(xt),lt=Array(Math.max(0,x-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),nt={},Mt=(v)=>{let T=v.frame&&this.F[v.frame];return!T?[]:T.parent?[T.id,T.parent]:[T.id]},St=(v,T)=>{let E=Mt(v),O=Mt(T);return(E.filter((_)=>!O.includes(_)).length+O.filter((_)=>!E.includes(_)).length)*this.L.frame},jt=(v,T)=>t.links.some((E,O)=>(E.from===v&&E.to===T||E.from===T&&E.to===v)&&[...this.SM.on[O]||[],...this.SM.rails.filter((_)=>_.link===O).map((_)=>_.i)].some((_)=>t.spine.steps[_].waitsFor));if(!s)for(let v of t.blocks)for(let T of t.blocks){if(v.id>=T.id)continue;let E=j(v.id,T.id),O=X(v.id,T.id);if(!E&&!O)continue;let _=Math.max(E?E.w:0,O?O.w:0),F=Math.max(E?E.h:0,O?O.h:0),U=St(v,T)+(jt(v.id,T.id)?36:0);if(z[v.id]===z[T.id]&&Math.abs(B[v.id]-B[T.id])===1){let N=Math.min(B[v.id],B[T.id]);kt[N]=yt(Math.max(kt[N],_+18+U),xt,$t+U)}if(B[v.id]===B[T.id]&&Math.abs(z[v.id]-z[T.id])===1){let N=Math.min(z[v.id],z[T.id]);lt[N]=yt(Math.max(lt[N],F+20+U),lt[N],130+U)}if(B[v.id]===B[T.id]&&z[v.id]===z[T.id]){let N=W[`${B[v.id]},${z[v.id]}`],Y=N.indexOf(v.id),Q=N.indexOf(T.id);if(Math.abs(Y-Q)===1)nt[N[Math.max(Y,Q)]]=Math.max(nt[N[Math.max(Y,Q)]]||0,F+16)}}if(!s)for(let v of this.SM.free){let T=t.spine.steps[v];if(!T.waitsFor)continue;if(z[T.from]===z[T.to]&&Math.abs(B[T.from]-B[T.to])===1){let E=Math.min(B[T.from],B[T.to]);kt[E]=Math.max(kt[E],(this.waitSize(T.waitsFor,80).w+14)/0.7)}if(B[T.from]===B[T.to]&&Math.abs(z[T.from]-z[T.to])===1){let E=Math.min(z[T.from],z[T.to]);lt[E]=Math.max(lt[E],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let ht=this.frameW(),Ft=!s&&this.st.stack&&ht>0&&ht<460,ee=Ft||!s&&this.st.cols>0;if(Ft){let v=Math.max(0,...t.links.map((E,O)=>this.linkLabel(O)?.h||0));if(v)for(let E=0;E<lt.length;E++)lt[E]=Math.max(lt[E],v+24);let T=Math.min(this.L.labelW,Math.max(68,ht-G[0]-88));for(let E of t.paths){let O={},_={};E.steps.forEach((F)=>{if(F.from===F.to)return;let U=this.linkFor(F.from,F.to);if(U>=0)(O[U]=O[U]||new Set).add(t.links[U].from===F.from?"f":"r")}),E.steps.forEach((F,U)=>{if(F.from===F.to)return;let N=this.linkFor(F.from,F.to),Y=N>=0?O[N].size>1?`${N}:${t.links[N].from===F.from?"f":"r"}`:String(N):`loose:${U}`;(_[Y]=_[Y]||{from:F.from,to:F.to,rows:[]}).rows.push({n:U,text:F.say,tone:F.risk?"red":F.stop?"ink2":"marker"})});for(let F of Object.values(_)){let U=this.rowsOf(F.rows,this.T.step,T,!0).h,N=z[F.from],Y=z[F.to];if(N==null||Y==null)continue;if(N===Y){let Q=W[`${B[F.from]},${N}`],tt=Q.indexOf(F.from),at=Q.indexOf(F.to);if(Math.abs(tt-at)===1){let Ct=Q[Math.max(tt,at)];nt[Ct]=Math.max(nt[Ct]||0,U+24+(this.K[Ct].badges.length?14:0))}}else if(Math.abs(N-Y)===1){let Q=Math.min(N,Y),tt=N<Y?F.to:F.from;lt[Q]=Math.max(lt[Q],U+28+(this.K[tt].badges.length?14:0))}else{let Q=Math.min(N,Y);lt[Q]=Math.max(lt[Q],Math.min(U+24,120))}}}}let Ot={};if(ee)(t.callouts||[]).forEach((v,T)=>{if(v.link||!v.block||B[v.block]==null)return;let E=G[B[v.block]],O=Math.max(96,(ht?Math.min(E,ht-24):E)-24),_=dt(v.text,O,this.T.note),F=Math.max(..._.map((N)=>ct(N,this.T.note)))+24,U=_.length*this.T.note.lh+18;(Ot[v.block]=Ot[v.block]||[]).push({ci:T,c:v,lines:_,w:F,h:U})});let zt=(v)=>Ot[v]?Ot[v].reduce((T,E)=>T+E.h+10,0):0;for(let v of Object.values(W))for(let T=1;T<v.length;T++){let E=zt(v[T-1]);if(E)nt[v[T]]=E+(nt[v[T]]?Math.max(18,nt[v[T]]+(this.K[v[T]].badges.length?14:0)):18)}let Lt=(v,T)=>T===0?0:Math.max(this.L.stack,nt[v]||0),Wt=(v)=>v.reduce((T,E,O)=>T+K[E]+Lt(E,O),0),Nt={};for(let v of Object.values(W)){let T=0;v.forEach((E,O)=>{T+=Lt(E,O),Nt[E]=T,T+=K[E]})}for(let v of Object.values(W)){let T=v[0];if(this.K[T].kind!=="service")continue;let E=l(T).filter((O)=>z[O]===z[T]&&B[O]!==B[T]&&this.K[W[`${B[O]},${z[O]}`][0]].kind!=="service").map((O)=>Nt[O]+Math.min(K[O],80));K[T]=Math.max(K[T],...E)}let Ht=Array(x).fill(0),Et=Array(x).fill(0);for(let[v,T]of Object.entries(W)){let E=Number(v.split(",")[1]),O=Wt(T);Ht[E]=Math.max(Ht[E],O),Et[E]=Math.max(Et[E],O+zt(T[T.length-1]))}let Rt=i&&!s&&new Set(Object.values(e?R:$).map((v)=>v%3)).size>1,Ut=this.L.margin+(!e&&Rt?this.L.lane:0),It=[],Qt=Ut;for(let v=0;v<w;v++)It[v]=Qt,Qt+=G[v]+(v<w-1?kt[v]:0);let _t=Qt,de=_t-Ut,Ae=ht?Math.min(Math.max(de,300),ht):Math.max(de,300),Pt=s?[]:dt(t.thesis,Ae,this.ty.thesis),Dt=this.L.margin,Zt=Dt+Pt.length*this.ty.thesis.lh,Yt=Zt+(s?14:e&&Rt?64:62),S=[],H=Yt;for(let v=0;v<x;v++)S[v]=H,H+=Et[v]+(v<x-1?lt[v]:0);let D=H,V={};for(let[v,T]of Object.entries(W)){let[E,O]=v.split(",").map(Number),_=S[O];T.forEach((F,U)=>{_+=Lt(F,U),V[F]={x:It[E],y:_,w:G[E],h:K[F]},_+=K[F]})}let I=new Map,J={};for(let[v,T]of Object.entries(Ot)){let E=V[v];if(!E)continue;let O=E.y+E.h+10;for(let _ of T){let F={x:E.x+Math.max(0,(E.w-_.w)/2),y:O,w:_.w,h:_.h},U=it(F,4);I.set(_.ci,{r:U,inner:F,lines:_.lines,text:_.c.text}),J[`__note_${_.ci}`]=U,O+=_.h+10}}let et=(v,T)=>{let E=v.map((N)=>V[N]),O=Math.min(...E.map((N)=>N.x)),_=Math.min(...E.map((N)=>N.y)),F=Math.max(...E.map((N)=>N.x+N.w)),U=Math.max(...v.map((N)=>V[N].y+V[N].h+Math.max(this.sil(this.K[N])==="chip"?8:0,zt(N))));return{x:O-T,y:_-T,w:F-O+T*2,h:U-_+T*2}},ot=(v)=>{let T=Math.min(...v.map((O)=>O.x)),E=Math.min(...v.map((O)=>O.y));return{x:T,y:E,w:Math.max(...v.map((O)=>O.x+O.w))-T,h:Math.max(...v.map((O)=>O.y+O.h))-E}},rt=[],ft={};for(let v of t.frames){if(v.scope==="machine")continue;let T=t.blocks.filter((O)=>O.frame===v.id).map((O)=>O.id);if(!T.length)continue;let E=et(T,this.L.frame);if(v.scope==="process")ft[v.id]=E;rt.push({f:v,rect:E})}for(let v of t.frames.filter((T)=>T.scope==="machine")){let T=t.blocks.filter((O)=>O.frame===v.id).map((O)=>O.id),E=[...T.length?[et(T,this.L.frame)]:[],...t.frames.filter((O)=>O.parent===v.id&&ft[O.id]).map((O)=>it(ft[O.id],this.L.inset))];if(E.length)rt.push({f:v,rect:ot(E)})}rt.sort((v,T)=>(v.f.scope==="machine"?0:1)-(T.f.scope==="machine"?0:1));let gt=Pt.length?Math.max(...Pt.map((v)=>ct(v,this.ty.thesis)))+6:0,Tt=[...t.blocks.map((v)=>it(V[v.id],v.critical&&!s?14:2)),...Object.values(J),...t.blocks.map((v)=>this.marksZone(v.id,V[v.id])).filter(Boolean),...gt?[{x:Ut,y:Dt,w:gt,h:Zt-Dt+8}]:[]],Xt=[...Tt];for(let v of rt){let T=ct(v.f.label,this.ty.frame)+10,E=this.ty.frame.lh+2,O=v.rect,_={x:O.x+14,y:O.y-E/2,w:T,h:E},F={x:O.x+14,y:O.y+O.h-E/2,w:T,h:E},U=v.f.scope==="process"?[F,{...F,x:O.x+O.w-14-T},_]:[_,{..._,x:O.x+O.w-14-T}],N=(tt)=>Xt.filter((at)=>Se(it(tt,2),at)),Y=(tt)=>!N(tt).length,Q=U.find(Y);if(!Q&&v.f.scope!=="process"){let tt={..._,y:Math.min(...N(_).map((Ct)=>Ct.y))-E-3},at=tt.y+E/2;if(O.y-at<=40&&Y(tt))Q=tt,v.rect={...O,y:at,h:O.h+O.y-at}}if(!Q&&s){v.label=null;continue}if(!Q)Q=[...U,F,{...F,x:O.x+O.w-14-T}].map((tt)=>[tt,Xt.reduce((at,Ct)=>at+Se(tt,Ct),0)]).sort((tt,at)=>tt[1]-at[1])[0][0];v.label=Q,Xt.push(it(Q,3))}let ke=[];if(Rt&&e)for(let v=0;v<w;v++){let T=t.blocks.filter((O)=>B[O.id]===v).map((O)=>r[O.id]),E=R[v]===0?t.lanes[0]:T.every((O)=>O===2)?t.lanes[2]:t.lanes[1];ke.push({text:E,x:It[v],y:Yt-40,w:G[v],vertical:!1})}else if(Rt)for(let v=0;v<x;v++)ke.push({text:t.lanes[$[v]%3],x:this.L.margin-6,y:S[v],h:Ht[v],vertical:!0});let ye=[...Object.values(V),...Object.values(J),...rt.flatMap((v)=>v.label?[v.rect,v.label]:[v.rect]),...Pt.length?[{x:Ut,y:Dt,w:Math.max(de,gt),h:Zt-Dt}]:[]],ve=ot(ye),se=this.st.stack&&w===1?22:40,ne=[It[0]-se,...It.slice(0,-1).map((v,T)=>v+G[T]+kt[T]/2),_t+se],oe=[Yt-26,...S.slice(0,-1).map((v,T)=>v+Et[T]+lt[T]/2),D+40];return{box:V,text:q,frames:rt,lanes:ke,thesis:{x:Ut,y:Dt,lines:Pt,w:gt},vg:ne,hg:oe,ext:ve,colX:It,colW:G,rowY:S,rowH:Ht,gx:B,gy:z,col:g,fixed:Tt,noteSpots:I,noteObs:J}}route(){let t=this.G,e=this.B,s=rs({...t.box,...t.noteObs},t.vg,t.hg,t.frames.map((h)=>h.label).filter(Boolean)),n=this.st.stack&&t.colX.length===1?t.vg[t.vg.length-1]:null,o=n==null?null:new Set((e.callouts||[]).filter((h)=>h.link).map((h)=>{let[f,g]=h.link.map((u)=>e.owner[u]);return e.links.findIndex((u)=>u.from===f&&u.to===g||u.from===g&&u.to===f)}).filter((h)=>h>=0)),a=n==null?null:new Set(e.paths.flatMap((h)=>h.steps.filter((f)=>f.from!==f.to).map((f)=>this.linkFor(f.from,f.to))).filter((h)=>h>=0)),i=e.links.map((h,f)=>f).sort((h,f)=>(this.SM.on[f]?1:0)-(this.SM.on[h]?1:0)||(this.rec.has(h)?1:0)-(this.rec.has(f)?1:0)||(e.links[h].kind==="sync"?0:1)-(e.links[f].kind==="sync"?0:1)||h-f),l=[],r=[],p={};for(let h of i){let f=e.links[h],g=!this.SM.on[h]&&(o?.has(h)||a?.has(h))?n:null,u=s(f.from,f.to,l,g,o?.has(h)?200:40),c=[f.from,f.to].sort().join("|"),b=p[c]=(p[c]||0)+1;if(b>1&&u.straight){let y=(b%2===0?1:-1)*Math.ceil((b-1)/2)*10,L=u.pts[0][1]===u.pts[1][1]?1:0;for(let M of u.pts)M[L]+=y}r[h]=u,l.push(u.pts)}cs(r),this.spread(r);let d=[...r.filter(Boolean).map((h)=>h.pts),...this.SM.rails.map((h)=>he([...r[h.link].pts].reverse(),-13))],m=(h)=>d.some((f)=>this.crossesRect(f,it(h,3)));for(let h of t.frames){let f=h.label;if(!f||!m(f))continue;let g=[...t.fixed,...t.frames.filter((y)=>y!==h&&y.label).map((y)=>it(y.label,3))],u=(y)=>!m(y)&&g.every((L)=>!Se(y,L)),b=[...new Set([f.y,h.rect.y-f.h/2,h.rect.y+h.rect.h-f.h/2])].flatMap((y)=>Array.from({length:Math.max(0,Math.floor((h.rect.w-f.w-28)/12)+1)},(L,M)=>({...f,x:h.rect.x+14+M*12,y}))).find(u);if(b)Object.assign(f,b)}this.go=s,this.taken=l,this.routes=r}spread(t){let e=new Map,s=this.B;t.forEach((o,a)=>{if(!o||o.loose)return;let i=s.links[a];[[0,i.from],[o.pts.length-1,i.to]].forEach(([l,r])=>{let p=o.pts[l],d=this.G.box[r],m=Math.abs(p[0]-d.x)<1?"l":Math.abs(p[0]-d.x-d.w)<1?"r":Math.abs(p[1]-d.y)<1?"t":"b",h=`${r}:${m}`;if(!e.has(h))e.set(h,[]);e.get(h).push({r:o,pi:l,ax:m==="l"||m==="r"?1:0,bx:d})})});let n=(o,a)=>{if(o.r.straight)for(let i of o.r.pts)i[o.ax]+=a;else{o.r.pts[o.pi][o.ax]+=a;let i=o.pi===0?1:o.pi-1;o.r.pts[i][o.ax]+=a}};for(let o of e.values()){if(o.length<2)continue;o.sort((a,i)=>a.r.pts[a.pi][a.ax]-i.r.pts[i.pi][i.ax]);for(let a=1;a<o.length;a++){let i=o[a-1].r.pts[o[a-1].pi][o[a-1].ax],l=o[a],r=l.r.pts[l.pi][l.ax];if(r-i>=16)continue;let p=l.ax===1?l.bx.y+l.bx.h-8:l.bx.x+l.bx.w-8;n(l,Math.min(i+16,p)-r)}}for(let[o,a]of e){if(!o.endsWith(":t"))continue;let i=a[0].bx,l=this.marksZone(o.slice(0,-2),i);if(!l)continue;let r=l.x-10;for(let p of[...a].sort((d,m)=>m.r.pts[m.pi][0]-d.r.pts[d.pi][0])){let d=p.r.pts[p.pi][0];if(d<=r){r=d-16;continue}if(r<i.x+8)break;n(p,r-d),r-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>it(s,3));for(let s of Object.values(t.noteObs||{}))e.push(it(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,o]=t[s],[a,i]=t[s+1];if(Math.max(n,a)>e.x&&Math.min(n,a)<e.x+e.w&&Math.max(o,i)>e.y&&Math.min(o,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[o,a]of Object.entries(e||{}))if(a!=null)n.setAttribute(o,a);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,o,a,i){let l=this.el("text",{x:e,y:s,"font-size":o.size,"font-weight":o.weight,class:`${o.sans?"t-sans ":""}${a||""}`,"text-anchor":i||"start"},t);return n.forEach((r,p)=>{let d=this.el("tspan",{x:e,dy:p===0?0:o.lh},l);d.textContent=r}),l}render(){this.G=this.arrange(),this.route();let t=this.G;if(this.band=this.frameBand(),this.band&&t.thesis.lines.length)t.thesis.x=yt(t.thesis.x,this.band.x0,Math.max(this.band.x0,this.band.x1-t.thesis.w)),t.ext=this.union([...Object.values(t.box),...Object.values(t.noteObs),...t.frames.flatMap((a)=>a.label?[a.rect,a.label]:[a.rect]),{x:t.thesis.x,y:t.thesis.y,w:t.thesis.w,h:t.thesis.lines.length*this.ty.thesis.lh}]);this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let o=this.el("g",{class:"overview"},this.svg);this.layers={ov:o,frames:this.el("g",{},o),lanes:this.el("g",{class:"lanes"},o),links:this.el("g",{},o),captions:this.el("g",{},o),spineRing:this.el("g",{class:"spine"},o),pathRing:this.el("g",{},o),blocks:this.el("g",{},o),spine:this.el("g",{class:"spine"},o),labels:this.el("g",{},o),notes:this.el("g",{},o),path:this.el("g",{class:"pathlayer"},o),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let a of this.B.blocks)this.drawBlock(a);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,o)=>{if(n&&!this.rec.has(o))for(let[a,i]of n.pts)t.push({x:a-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=bt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((o)=>ct(o,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=xn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=bt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let o=t.label;if(o)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),o.x+5,o.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),o=ct(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],a=this.text(this.layers.lanes,t.x,s,o,this.T.lane,"t-caps t-ink3","middle");a.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),a.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(m,h,f)=>this.R(m,h,f),s=(m)=>this.O(m);return{gear:(m,h,f,g)=>{e("k-ink2",t.circle(h,f,g*2,s({strokeWidth:1.6})),m),e("k-ink2",t.circle(h,f,g*0.8,s({strokeWidth:1.3})),m);for(let u=0;u<8;u++){let c=u*Math.PI/4;e("k-ink2",t.line(h+Math.cos(c)*g,f+Math.sin(c)*g,h+Math.cos(c)*(g+4),f+Math.sin(c)*(g+4),s({strokeWidth:2,roughness:0.6})),m)}},person:(m,h,f,g,u)=>{let c=u||"k-ink2";e(c,t.circle(h,f,16*g,s({strokeWidth:1.6})),m),e(c,t.line(h,f+8*g,h,f+30*g,s({strokeWidth:1.6})),m),e(c,t.line(h-11*g,f+16*g,h+11*g,f+16*g,s({strokeWidth:1.6})),m),e(c,t.line(h,f+30*g,h-9*g,f+44*g,s({strokeWidth:1.6})),m),e(c,t.line(h,f+30*g,h+9*g,f+44*g,s({strokeWidth:1.6})),m)},key:(m,h,f,g,u)=>{let c=u||"k-ink2";e(c,t.circle(h,f,34*g,s({strokeWidth:1.8})),m),e(c,t.circle(h,f,10*g,s({strokeWidth:1.4})),m),e(c,t.line(h+17*g,f,h+78*g,f,s({strokeWidth:2})),m),e(c,t.line(h+60*g,f,h+60*g,f+13*g,s({strokeWidth:2})),m),e(c,t.line(h+72*g,f,h+72*g,f+10*g,s({strokeWidth:2})),m)},cycle:(m,h,f,g,u,c)=>{let b=u||"k-ink2",y=c||1.8,L=-0.3,M=Math.PI*1.65,C=(R)=>[h+Math.cos(R)*g,f+Math.sin(R)*g],[B,z]=C(-0.3),[w,x]=C(M);e(b,t.path(`M ${B} ${z} A ${g} ${g} 0 1 1 ${w} ${x}`,s({strokeWidth:y})),m);let $=Math.atan2(Math.cos(M),-Math.sin(M));e(b,t.line(w,x,w-Math.cos($-0.5)*7,x-Math.sin($-0.5)*7,s({strokeWidth:y})),m),e(b,t.line(w,x,w-Math.cos($+0.5)*7,x-Math.sin($+0.5)*7,s({strokeWidth:y})),m)},plug:(m,h,f)=>{e("k-ink2",t.rectangle(h-8,f-4,16,12,s({strokeWidth:1.6})),m),e("k-ink2",t.line(h-4,f-4,h-4,f-11,s({strokeWidth:1.8})),m),e("k-ink2",t.line(h+4,f-4,h+4,f-11,s({strokeWidth:1.8})),m),e("k-ink2",t.line(h,f+8,h,f+14,s({strokeWidth:1.6})),m)},shield:(m,h,f)=>e("k-ink2",t.path(`M ${h} ${f-9} L ${h+8} ${f-6} L ${h+7} ${f+3} Q ${h+4} ${f+8} ${h} ${f+10} Q ${h-4} ${f+8} ${h-7} ${f+3} L ${h-8} ${f-6} Z`,s({strokeWidth:1.5})),m),prompt:(m,h,f)=>{e("k-ink2",t.linearPath([[h-7,f-5],[h-1,f],[h-7,f+5]],s({strokeWidth:1.6})),m),e("k-ink2",t.line(h+1,f+6,h+8,f+6,s({strokeWidth:1.6})),m)},sheet:(m,h,f)=>{e("k-ink2",t.polygon([[h-7,f-9],[h+3,f-9],[h+7,f-5],[h+7,f+9],[h-7,f+9]],s({strokeWidth:1.4})),m)}}}glyph(t,e,s,n,o,a){let i=this.rc,l=a||"k-ink2",r=o/44,p=Math.max(1.1,1.7*Math.min(1,r*1.15)),d=(w)=>this.O({strokeWidth:p,roughness:0.7,bowing:0.6,...w}),m=(w)=>s+w*r,h=(w)=>n+w*r,f=(w)=>this.R(l,w,e),g=(w,x,$,R,A)=>f(i.line(m(w),h(x),m($),h(R),d(A))),u=(w,x)=>f(i.linearPath(w.map(([$,R])=>[m($),h(R)]),d(x))),c=(w,x)=>f(i.polygon(w.map(([$,R])=>[m($),h(R)]),d(x))),b=(w,x,$,R)=>f(i.circle(m(w),h(x),$*r,d(R))),y=(w,x,$,R,A)=>f(i.rectangle(m(w),h(x),$*r,R*r,d(A))),L=(w,x,$,R,A)=>f(i.ellipse(m(w),h(x),$*r,R*r,d(A))),M=(w,x)=>f(i.path(w.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,($,R,A)=>`${m(+R)} ${h(+A)}`),d(x))),C=(w,x,$)=>{u([[w-Math.cos($-0.55)*6,x-Math.sin($-0.55)*6],[w,x],[w-Math.cos($+0.55)*6,x-Math.sin($+0.55)*6]])},B=(w,x,$,R)=>{g(w,x,$,R),C($,R,Math.atan2(R-x,$-w))},z={relay:()=>{g(-20,-7,20,-7),g(-20,7,20,7),B(-14,-1,10,-1),B(14,13,-10,13),u([[-20,-15],[-20,15]]),u([[20,-15],[20,15]])},gate:()=>{g(-20,20,20,20),g(0,2,0,20,{strokeWidth:p*1.4}),b(0,-2,9),g(4,-2,22,-2),g(-2,2,-11,17),g(-2,-6,-11,-21),y(-6,16,12,4)},router:()=>{g(-21,0,-6,0),B(-6,0,18,-15),B(-6,0,20,0),B(-6,0,18,15),b(-6,0,5)},guard:()=>{c([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),u([[-7,0],[-2,6],[8,-7]],{strokeWidth:p*1.3})},queue:()=>{for(let w of[-13,0,13])g(-21,w+6,8,w+6,{strokeWidth:p*0.7}),y(-19,w-4,7,8),y(-9,w-4,7,8);g(12,-19,12,19,{strokeWidth:p*1.6}),B(13,0,22,0)},pool:()=>{y(-12,-19,30,22),y(-16,-12,30,22),y(-20,-5,30,22),b(-5,6,8),g(-5,1,-5,6),g(-5,6,-1,8)},log:()=>{for(let w=0;w<4;w++)y(-21+w*10,-3,9,12);g(19,-3,19,9,{strokeLineDash:[2,3]}),B(14,-20,14,-7)},recovery:()=>{L(0,-2,16,6),g(-8,-2,-8,8),g(8,-2,8,8),M("M -8,8 Q 0,12 8,8"),M("M 13,-14 A 18 18 0 1 1 -14,-13"),C(-14,-13,-2.3)},handoff:()=>{y(-22,-9,14,18,{strokeLineDash:[4,3]}),y(8,-9,14,18),B(-6,0,6,0),c([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{M("M -21,0 Q 0,-20 21,0"),M("M -21,0 Q 0,20 21,0"),b(0,0,13),b(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{b(-10,0,18),b(-10,0,6),g(-1,0,21,0),g(15,0,15,7),g(20,0,20,5)},budget:()=>{M("M -19,8 A 19 19 0 0 1 19,8");for(let w of[-160,-125,-90,-55,-20]){let x=w*Math.PI/180;g(Math.cos(x)*15,8+Math.sin(x)*15,Math.cos(x)*19,8+Math.sin(x)*19)}B(0,8,11,-5),g(-21,13,21,13)},timer:()=>{b(0,0,38),g(0,0,0,-12),g(0,0,9,5);for(let[w,x]of[[0,-16],[16,0],[0,16],[-16,0]])g(w*0.85,x*0.85,w,x)},uploader:()=>{M("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),B(0,20,0,-6),g(-12,20,12,20)},codec:()=>{M("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),M("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),g(-3,-3,3,-3),g(-3,4,3,4)},compactor:()=>{for(let w of[-9,0,9])g(-6,w,6,w,{strokeWidth:p*1.3});B(-21,0,-10,0),B(21,0,10,0),g(-21,-14,-21,14),g(21,-14,21,14)},sweeper:()=>{g(16,-20,-2,4,{strokeWidth:p*1.3}),c([[-2,2],[5,8],[-6,20],[-18,12]]);for(let w of[0.3,0.6])g(-2+7*w,2+6*w,-18+18*w,12+8*w);b(12,16,2.5),b(18,12,2)},cache:()=>{c([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{b(0,0,36),g(-6,-9,-6,4,{strokeWidth:p*1.5}),g(6,-9,6,4,{strokeWidth:p*1.5}),g(0,10,0,16)},ui:()=>{y(-21,-15,42,30),g(-21,-7,21,-7);for(let w=0;w<3;w++)b(-16+w*6,-11,3);y(-15,-2,14,11),g(4,0,15,0),g(4,6,12,6)},tool:()=>{y(-21,-15,42,30),u([[-13,-6],[-5,0],[-13,6]],{strokeWidth:p*1.3}),g(-1,7,11,7,{strokeWidth:p*1.3})},docs:()=>{c([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),u([[6,-20],[6,-11],[15,-11]]);for(let w of[-4,3,10])g(-8,w,9,w,{strokeWidth:p*0.8})},sdk:()=>{c([[-15,-6],[5,-6],[5,16],[-15,16]]),c([[-15,-6],[-6,-16],[14,-16],[5,-6]]),c([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{b(0,0,22),b(0,0,8);for(let w=0;w<8;w++){let x=w*Math.PI/4;g(Math.cos(x)*11,Math.sin(x)*11,Math.cos(x)*16,Math.sin(x)*16,{strokeWidth:p*1.4})}}};(z[t]||z.module)()}storeGlyph(t,e,s,n,o,a){let i=o/44,l={x:s-20*i,y:n-16*i,w:40*i,h:30*i},r=os[t]||"pages";if(r==="key"){this.glyph("keys",e,s,n,o,a);return}this.outline(r,e,l,{cls:a||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let o=this.rc,a=(c,b)=>this.R(c,b,e),{mini:i,cls:l,...r}=n,p=(c)=>this.O({...r,...c}),{x:d,y:m,w:h,h:f}=s,g=l||"k-ink",u=i||1;if(t==="cylinder"){let c=10*u;a(g,o.ellipse(d+h/2,m+c,h,c*2,p())),a(g,o.line(d,m+c,d,m+f-c,p())),a(g,o.line(d+h,m+c,d+h,m+f-c,p())),a(g,o.path(`M ${d} ${m+f-c} A ${h/2} ${c} 0 0 0 ${d+h} ${m+f-c}`,p()));return}if(t==="bucket"){let c=13*u,b=Math.min(16*u,h*0.08);a(g,o.ellipse(d+h/2,m+c,h,c*2,p())),a(g,o.line(d,m+c,d+b,m+f,p())),a(g,o.line(d+h,m+c,d+h-b,m+f,p())),a(g,o.path(`M ${d+b} ${m+f} Q ${d+h/2} ${m+f+9*u} ${d+h-b} ${m+f}`,p()));return}if(t==="key"||t==="external"){let c=12*u;a(g,o.path(`M ${d+c} ${m} L ${d+h-c} ${m} Q ${d+h} ${m} ${d+h} ${m+c} L ${d+h} ${m+f-c} Q ${d+h} ${m+f} ${d+h-c} ${m+f} L ${d+c} ${m+f} Q ${d} ${m+f} ${d} ${m+f-c} L ${d} ${m+c} Q ${d} ${m} ${d+c} ${m} Z`,p()));return}if(t==="page"){a(g,o.polygon([[d,m],[d+h-18,m],[d+h,m+18],[d+h,m+f],[d,m+f]],p())),a(g,o.polygon([[d+h-18,m],[d+h-18,m+18],[d+h,m+18]],p({strokeWidth:1.4})));return}if(a(g,o.rectangle(d,m,h,f,p())),t==="service")a(g,o.line(d+6,m+4,d+6,m+f-4,p({strokeWidth:1.4})));if(t==="app"){a(g,o.line(d,m+20,d+h,m+20,p({strokeWidth:1.6})));for(let c=0;c<3;c++)a("k-ink2",o.circle(d+13+c*12,m+10,6,p({strokeWidth:1.2})))}if(t==="package")a(g,o.line(d,m+14,d+h,m+14,p({strokeWidth:1.4}))),a("k-ink2",o.line(d+h/2,m,d+h/2,m+14,p({strokeWidth:1.4})));if(t==="pages")a("k-ink3",o.linearPath([[d+6,m],[d+6,m-6],[d+h+6,m-6],[d+h+6,m+f-6],[d+h,m+f-6]],p({strokeWidth:1.3})));if(t==="chip")for(let c=0;c<7;c++){let b=d+(c+0.5)*h/7;a(g,o.line(b,m+f,b,m+f+8*u,p({strokeWidth:1.8*Math.max(u,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],o=n.k,a=this.sil(t),{x:i,y:l,w:r,h:p}=s;this.seed=bt(`block-${t.id}`);let d=!!this.o.compact,m=this.el("g",{class:"block","data-block":t.id,tabindex:d?null:0,role:d?null:"button","aria-label":d?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:l-8,width:r+16,height:p+16},m);let h=this.el("g",{class:"ring"},m);this.R("k-hl",this.rc.rectangle(i-7,l-7,r+14,p+14,this.O({strokeWidth:5,roughness:1.8})),h),this.el("rect",{class:"paper",x:i+2,y:l+2,width:r-4,height:p-4,rx:6},m);let f=this.doodle(),g=this.unbuilt(t),u={strokeWidth:2.3,...g?{strokeLineDash:[9,6],roughness:1.5}:{}};if(a==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,l+p-15,r-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),m);if(this.outline(a,m,s,u),m.addEventListener("click",(C)=>{if(this.dragMoved)return;C.stopPropagation(),this.pickShape(t.id)}),m.addEventListener("keydown",(C)=>{if(C.key==="Enter"||C.key===" ")C.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:m,box:s},d){if(this.text(m,i+o.l,l+o.t+this.ty.name.size-3,n.name,this.ty.name,""),g)this.pill(m,i+o.l,l+p-o.b-19,t.status,"warn");this.drawBadges(t,m);return}if(a==="actor")f.person(m,i+r-22,l+16,0.62),this.R("k-ink2",this.rc.rectangle(i+r-44,l+22,11,19,this.O({strokeWidth:1.3})),m);if(a==="service")f.gear(m,i+r-21,l+25,7);if(a==="worker")f.cycle(m,i+r-21,l+25,8);if(a==="external")f.plug(m,i+r-21,l+25);if(a==="key")f.key(m,i+r-42,l+28,0.38);if(t.kind==="log")for(let C=0;C<4;C++)this.R("k-ink2",this.rc.rectangle(i+r-o.r-68+C*17,l+p-o.b-15,13,9,this.O({strokeWidth:1.1,roughness:0.7})),m);let c=l+o.t+this.ty.name.size-3;this.text(m,i+o.l,c,n.name,this.ty.name,""),c+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(m,i+o.l,c,n.role,this.T.role,"t-ink2");let b=l+o.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(m,i+o.l,b,n.strip),b+=44;for(let C of n.heaps){let B=Math.max(46,C.lines.length*this.T.heap.lh+18);this.drawHeapIn(m,C,{x:i+10,y:b,w:r-20,h:B}),b+=B+8}let y=this.tagOf(t),L=l+p-o.b-19,M=i+o.l;if(y)M=this.pill(m,M,L,y,"")+6;if(g)this.pill(m,M,L,t.status,"warn");this.drawBadges(t,m)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let o=this.el("g",{class:"strip"},t);n.forEach((a,i)=>{let l=e+16+i*46;if(this.glyph((this.shapeOf(a)||{}).shape||"module",o,l,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(l+19,s+18,l+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),o)}),this.el("title",{},o).textContent=n.map((a)=>this.labelOf(a)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return ct(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,o){let a=this.pillW(n),i=this.el("g",{class:`pill ${o}`},t);return this.el("rect",{x:e,y:s,width:a,height:19,rx:9.5},i),this.text(i,e+7,s+14,[n.toUpperCase()],this.T.tag,`t-caps ${o==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+a}markList(t,e,s,n){let o=n.size+9;return t.map((a)=>{let i=a.tone==="ask",l=i?`? ${a.text}`:Me[a.tone]?`${Me[a.tone]} ${a.text}`:a.text,r=ct(l,n)+16,p=e-r;return e=p-6,i?{d:a,label:l,ask:i,x:p,y:s-3,w:r,h:27,ty:n}:{d:a,label:l,ask:i,x:p,y:s-o/2+7,w:r,h:o,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((a)=>a.x)),o=Math.min(...s.map((a)=>a.y));return{x:n-4,y:o-3,w:Math.max(...s.map((a)=>a.x+a.w))-n+8,h:Math.max(...s.map((a)=>a.y+a.h))-o+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=it(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let l=this.el("g",{class:"bub"},t);this.el("title",{},l).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(l,e.x,e.y,e.w),this.text(l,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let o={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],a=this.el("g",{class:`bd ${yn[e.d.tone]}`},t);this.el("title",{},a).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},a),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},a);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},a);if(Me[e.d.tone]){let l=this.el("tspan",{class:o},i);l.textContent=Me[e.d.tone];let r=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":o},i);r.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${o}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let a=1;a<t.length-1;a++){let[i,l]=t[a-1],[r,p]=t[a],[d,m]=t[a+1],h=Math.hypot(r-i,p-l)||1,f=Math.hypot(d-r,m-p)||1,g=Math.min(s,h/2,f/2);n+=` L ${r-(r-i)/h*g} ${p-(p-l)/h*g} Q ${r} ${p} ${r+(d-r)/f*g} ${p+(m-p)/f*g}`}let o=t[t.length-1];return`${n} L ${o[0]} ${o[1]}`}drawArrow(t,e,s,n,o,a,i){this.R(a,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[l,r]=e[e.length-2],[p,d]=e[e.length-1],m=Math.atan2(d-r,p-l),h=9+s*1.6,f=(c)=>[p-Math.cos(m)*c,d-Math.sin(m)*c],g=(c,b)=>[p-Math.cos(m)*(c+h)+Math.cos(m+Math.PI/2)*b*h*0.5,d-Math.sin(m)*(c+h)+Math.sin(m+Math.PI/2)*b*h*0.5];if(o==="fill"){let[c,b,y]=[f(0),g(0,1),g(0,-1)];this.el("path",{d:`M ${c[0]} ${c[1]} L ${b[0]} ${b[1]} L ${y[0]} ${y[1]} Z`,class:i},t);return}let u=(c)=>{let b=f(c),y=g(c,1),L=g(c,-1);this.R(a,this.rc.linearPath([y,b,L],this.O({strokeWidth:s,roughness:0.6})),t)};if(u(0),o==="double")u(7)}drawAck(){if(this.o.compact)return;this.seed=bt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((L)=>this.SM.on[L].includes(t)),n=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,[o,a]=n;if(this.band&&n.length>2){let L=-1;for(let M=0;M<n.length-1;M++){let C=Math.hypot(n[M+1][0]-n[M][0],n[M+1][1]-n[M][1]);if(C>L)L=C,o=n[M],a=n[M+1]}}let i=Math.abs(o[1]-a[1])<Math.abs(o[0]-a[0]),l=(L)=>{let M=o[0]+(a[0]-o[0])*L,C=o[1]+(a[1]-o[1])*L;return{cx:M,cy:C,bar:i?{x:M-4,y:C-19,w:8,h:38}:{x:M-19,y:C-4,w:38,h:8}}},r=this.obstacles(),p=(L)=>r.reduce((M,C)=>M+Se(it(L.bar,2),C),0),d=[0.3,0.2,0.42,0.12,0.55,0.65].map(l).filter((L)=>this.place.free(it(L.bar,6))),m=[...this.routes.filter(Boolean).map((L)=>L.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],h=(L)=>!m.some((M)=>this.crossesRect(M,L)),f=[this.waitSize(e,140),this.waitSize(e,80)],g=({cx:L,cy:M,bar:C},B)=>(i?[[C.x+C.w+3,M-B.h-3],[C.x+C.w+3,M+3],[C.x-B.w-3,M-B.h-3],[C.x-B.w-3,M+3],[L-B.w/2,C.y-B.h-2],[L-B.w/2,C.y+C.h+2]]:[[C.x+C.w+4,M-B.h/2],[C.x-B.w-4,M-B.h/2],[L+3,C.y-B.h-2],[L+3,C.y+C.h+2]]).map(([z,w])=>({x:z,y:w,w:B.w,h:B.h})),u=(L)=>!this.band||L.x>=this.band.x0&&L.x+L.w<=this.band.x1,c=[!0,!1].flatMap((L)=>[!0,!1].flatMap((M)=>d.flatMap((C)=>f.flatMap((B)=>g(C,B).filter((z)=>this.place.free(z)&&(!L||u(z))&&(!M||h(z))).map((z)=>({x:C,r:z,z:B}))))))[0],b=c?c.x:d[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(l).reduce((L,M)=>p(M)<p(L)?M:L);this.place.add(it(b.bar,3)),this.checks[`bar${t}`]=it(b.bar,3);let y=c?{r:c.r,z:c.z}:{r:this.place.around(f[0],it(b.bar,4),m),z:f[0]};if(c)this.place.add(y.r);if(y.r)this.checks[`lab${t}`]=y.r;return{...b,horiz:i,cap:y}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:o,horiz:a,cap:i}=this.bars[t],l=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},l).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:o.x,y:o.y,width:o.w,height:o.h},l),this.R("k-red",this.rc.rectangle(o.x,o.y,o.w,o.h,this.O({strokeWidth:1.8,roughness:0.6})),l);for(let p=1;p<4;p++){let d=p/4;if(a)this.R("k-red",this.rc.line(o.x,o.y+o.h*d-3,o.x+o.w,o.y+o.h*d+3,this.O({strokeWidth:2.2,roughness:0.4})),l);else this.R("k-red",this.rc.line(o.x+o.w*d-3,o.y,o.x+o.w*d+3,o.y+o.h,this.O({strokeWidth:2.2,roughness:0.4})),l)}if(this.el("circle",{cx:a?s:o.x,cy:a?o.y:n,r:4,class:"disc stop"},l),this.placed.push(it(o,4)),!i.r)return;let r=this.el("g",{class:"ack-lab"},l);this.drawRows(r,i.r,i.z,"plain"),r.querySelectorAll("text").forEach((p)=>p.setAttribute("class","t-red halo")),this.placed.push(i.r)}fitInline(){return!!(this.o.noCompact&&!this.o.dialog&&!this.o.fill)}wideInline(){return this.fitInline()&&this.st.layout==="wide"}frameW(t=this.st.stack){if(!this.fitInline()&&!(this.o.dialog&&t))return 0;let e=this.canvas.getBoundingClientRect().width;return e?Math.max(0,Math.floor(e/0.84-this.margin(!1,t)*2)-2):0}stepLabelW(t,e=[]){if(!this.st.stack||!this.band||!this.G?.colX?.length)return 0;let{x0:s,x1:n}=this.band,o=this.G.colX[0],a=o+this.G.colW[0],i=36;if(!t||t.length<2){let m=n-(a+12)-i;return Math.min(this.L.labelW,m>=68?Math.floor(m):Math.max(68,Math.floor(n-s-i-8)))}let l=[t[0],t[1],-1];for(let m=0;m<t.length-1;m++){let h=Math.abs(t[m+1][0]-t[m][0])+Math.abs(t[m+1][1]-t[m][1]);if(h>l[2])l=[t[m],t[m+1],h]}let[r,p]=l;if(Math.abs(r[0]-p[0])<1&&r[0]>a){let m=Math.min(r[1],p[1]),h=Math.max(r[1],p[1]),f=r[0];for(let u of e)for(let c=0;c<u.length-1;c++)if(Math.abs(u[c][0]-u[c+1][0])<1&&u[c][0]>f&&Math.min(u[c][1],u[c+1][1])<h&&Math.max(u[c][1],u[c+1][1])>m)f=u[c][0];let g=n-(f+12)-i;if(g>=68)return Math.min(this.L.labelW,Math.floor(g));return Math.min(this.L.labelW,Math.max(68,Math.floor(r[0]-6-s-i)))}let d=Math.abs(r[0]-p[0])<1?r[0]<o?n-(r[0]+6):Math.max(n-(r[0]+6),r[0]-6-s):n-s-8;return Math.min(this.L.labelW,Math.max(68,Math.floor(d-i)))}frameBand(){let t=this.frameW();if(!t||!this.G?.colX?.length)return null;let e=[...Object.values(this.G.box),...Object.values(this.G.noteObs||{}),...this.G.frames.flatMap((i)=>i.label?[i.rect,i.label]:[i.rect])];this.routes.forEach((i,l)=>{if(i&&!this.rec.has(l))for(let[r,p]of i.pts)e.push({x:r-6,y:p-6,w:12,h:12})});for(let i of this.SM?.rails||[]){let l=this.routes[i.link];if(!l)continue;let r=this.B.spine.steps[i.i]?.waitsFor?24:6;for(let[p,d]of he([...l.pts].reverse(),-13))e.push({x:p-r,y:d-r,w:r*2,h:r*2})}let s=Math.min(...e.map((i)=>i.x)),n=Math.max(...e.map((i)=>i.x+i.w)),o=Math.max(0,t-(n-s)),a=this.st.stack?Math.max(0,Math.min(o,26-(this.G.colX[0]-s))):o/2;return{x0:s-a,x1:n+(o-a)}}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}drawLinks(){let t=this.B,e=He(this.obstacles(),this.band||this.stackBand(),this.st.stack);this.place=e,this.placed=[];let s=this.G.frames.map(({rect:r})=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h],[r.x,r.y]]),n=[...this.routes.filter(Boolean).map((r)=>r.pts),...s];this.labEls=[],this.linkEls=[];let o=(r,p,d)=>{let m=e(r,p,d);if(m)this.placed.push(m.r);return m};this.leads=[];let a=(r,p,d)=>{if(!p||!p.leader)return;this.leads.push(p.leader),this.R(`${d||"k-ink3"} lead`,this.rc.line(p.leader[0][0],p.leader[0][1],p.leader[1][0],p.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),r)};this.leader=a,this.railPts={};for(let r of this.SM.rails)this.railPts[r.i]=he([...this.routes[r.link].pts].reverse(),-13);this.loosePts={};for(let r of this.SM.free){let p=t.spine.steps[r];if(p.from!==p.to)this.loosePts[r]=this.loose(p.from,p.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((r,p)=>{if(r.waitsFor)this.bars[p]=this.waitBar(p,r.waitsFor)});let i=t.links.map((r,p)=>p).sort((r,p)=>(this.SM.on[p]?1:0)-(this.SM.on[r]?1:0)||(this.rec.has(r)?1:0)-(this.rec.has(p)?1:0)||r-p);for(let r of i){let p=t.links[r],d=this.routes[r],m=!!this.SM.on[r],h=wn[p.kind];this.seed=bt(`link-${r}-${p.from}-${p.to}`);let f=this.rec.has(r)&&!m?" rec":"",g=this.el("g",{class:`link${f}`,"data-link":r},this.layers.links);this.drawArrow(g,d.pts,m?2.8:h.sw,m?null:h.dash,m?"fill":h.head,m?"k-marker":h.cls,m?"fh-marker":h.fh),this.linkEls[r]=g;let u=this.linkLabel(r);if(!u)continue;let c=o(u,d.pts,n.filter((y)=>y!==d.pts));if(!c)continue;let b=this.el("g",{class:`lab${f}`,"data-link":r},this.layers.labels);if(a(b,c),this.drawRows(b,c.r,u,m?"spine":"plain",m?(y,L)=>this.wireStep(y,L.n,null):null),m&&p.label){let y=this.rowsOf([{text:p.label}],this.T.link),L=this.el("g",{class:"lab plain gone","data-link":r},this.layers.labels);this.drawRows(L,{x:c.r.x+(c.r.w-y.w)/2,y:c.r.y+(c.r.h-y.h)/2,w:y.w,h:y.h},y,"plain"),this.labEls.push({g:L,i:r,plain:!0})}this.labEls.push({g:b,i:r,spine:m})}let l=this.layers.spine;for(let r of this.SM.rails){let p=this.railPts[r.i];this.seed=bt(`rail-${r.i}`);let d=this.el("g",{class:"step","data-step":r.i},l);this.drawArrow(d,p,1.6,null,"open","k-marker","fh-marker");let m=this.rowsOf([{n:r.i,text:t.spine.steps[r.i].say,tone:"marker"}],this.T.step),h=o(m,p,n);if(h)a(d,h,"k-marker"),this.drawRows(d,h.r,m,"spine");this.wireStep(d,r.i,null)}for(let r of this.SM.free){let p=t.spine.steps[r],d=this.el("g",{class:"step","data-step":r},l);this.seed=bt(`spine-free-${r}`),this.drawLoose(d,p,t.spine.steps,"marker",!1,this.T.step,r,this.el("g",{class:"step","data-step":r},this.layers.spineRing),e,n),this.wireStep(d,r,null)}this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,o]=[t,e].sort(),a=this.go(n,o,this.taken).pts;return{pts:he(n===t?a:[...a].reverse(),9)}}drawLoose(t,e,s,n,o,a,i,l,r,p=[]){let d=e.from===e.to?null:this.loose(e.from,e.to,s),m=this.stepLabelW(d?d.pts:null,p),h=this.rowsOf([{n:i,text:e.say,tone:n}],a,m||void 0,!!m),f=this.el("g",{class:"step","data-step":i}),g=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",u=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let y=this.G.box[e.from],L=this.heapBox(e),M=l||t;if(L){let z=this.el("g",{class:"hl"},M);this.R("k-hl",this.rc.rectangle(L.x-4,L.y-4,L.w+8,L.h+8,this.O({strokeWidth:8,roughness:1.2})),z),this.R(g,this.rc.rectangle(L.x-3,L.y-3,L.w+6,L.h+6,this.O({strokeWidth:2.4,roughness:1.1})),M);let w=r.around(h,{x:y.x,y:L.y,w:y.w,h:y.y+y.h-L.y},p);if(w){let x=(G,q,K,j)=>q<K?[q,K-3]:G>j?[G,j+3]:Array(2).fill((Math.max(G,K)+Math.min(q,j))/2),[$,R]=x(w.x,w.x+w.w,L.x,L.x+L.w),[A,P]=x(w.y,w.y+w.h,L.y,L.y+L.h),W=[[$,A],[R,P]];this.drawArrow(t,W,2,o?[8,6]:null,"fill",g,g.replace("k-","fh-")),this.drawRows(f,w,h,u),this.placed.push(w)}return t.append(f),f}let C=this.el("g",{class:"hl"},M);this.R("k-hl",this.rc.rectangle(y.x-9,y.y-9,y.w+18,y.h+18,this.O({strokeWidth:9,roughness:1.2})),C),this.R(g,this.rc.rectangle(y.x-6,y.y-6,y.w+12,y.h+12,this.O({strokeWidth:2.4,roughness:1.3,...o?{strokeLineDash:[10,7]}:{}})),M);let B=r.around(h,it(y,8),p);if(B)this.drawRows(f,B,h,u),this.placed.push(B);return t.append(f),f}let c=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(d.pts),this.O({strokeWidth:12,roughness:0.5})),c),this.drawArrow(this.el("g",{class:"loose"},t),d.pts,2.6,o?[11,8]:null,"fill",g,g.replace("k-","fh-"));let b=r(h,d.pts,[...p,d.pts],p.length>0);if(b)this.leader(f,b,g),this.drawRows(f,b.r,h,u),this.placed.push(b.r);return t.append(f),f}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((o)=>t.at.includes(o)||t.flows.some((a)=>this.flows[a]&&(this.flows[a].from===o||this.flows[a].to===o)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,o){let a=e.y+3;for(let i of s.rows){let l=this.el("g",{},t);this.el("rect",{x:e.x,y:a-2,width:e.w,height:i.h+4,fill:"transparent"},l);let r=e.x+4;if(i.n!=null){let h=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:r+11,cy:a+11,r:11,class:`disc${h}`},l),this.text(l,r+11,a+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),r+=28}let p=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",d=s.ty.lh,m=i.n!=null&&i.lines.length===1?a+11-d/2:a;if(this.text(l,r,m+s.ty.size-2,i.lines,s.ty,`${p} halo`),o&&i.n!=null)o(l,i);a+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s,n)=>{let o=this.G.noteSpots&&this.G.noteSpots.get(n);if(o){this.placed.push(o.r),this.drawSticky(this.layers.notes,o.inner,o.lines,o.text);return}let a=this.st.stack&&this.band?Math.min(130,Math.max(84,this.band.x1-(this.G.colX[0]+this.G.colW[0])-52)):this.st.stack?130:176,i=dt(s.text,a,this.T.note),l=Math.max(...i.map((m)=>ct(m,this.T.note)))+24,r=i.length*this.T.note.lh+18;if(s.link){let[m,h]=s.link.map((c)=>this.B.owner[c]),f=this.B.links.findIndex((c)=>c.from===m&&c.to===h||c.from===h&&c.to===m),g=f>=0&&this.routes[f];if(!g)return;let u=this.place({w:l+8,h:r+8},g.pts,e);if(!u)return;if(this.placed.push(u.r),u.leader)this.R("k-ink3 lead",this.rc.line(u.leader[0][0],u.leader[0][1],u.leader[1][0],u.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,it(u.r,-4),i,s.text);return}let p=this.G.box[s.block];if(!p)return;let d=this.place.around({w:l+8,h:r+8},it(p,2),e,this.extent());if(!d)return;this.placed.push(d),this.drawSticky(this.layers.notes,it(d,-4),i,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((h)=>h.flows)):null;this.litLinks=e?new Set(this.B.links.map((h,f)=>h.flows.some((g)=>s.has(g))?f:-1).filter((h)=>h>=0)):null;for(let h of this.labEls||[]){let f=e&&e.steps.some((u)=>u.from!==u.to&&this.linkFor(u.from,u.to)===h.i),g=!!e&&!this.litLinks.has(h.i);h.g.classList.toggle("gone",h.plain?!e||f||g:h.spine&&!!e||!!f||g)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((h)=>h instanceof Element?this.boxOf(h):h);for(let h of this.labEls||[])if(!h.g.classList.contains("gone"))n.push(this.boxOf(h.g));let o=He(n,this.band||this.stackBand(),this.st.stack),a={};e.steps.forEach((h)=>{if(h.from!==h.to){let f=this.linkFor(h.from,h.to);if(f>=0){let g=this.B.links[f].from===h.from?"f":"r";(a[f]=a[f]||new Set).add(g)}}});let i={};e.steps.forEach((h,f)=>{if(h.from!==h.to){let g=this.linkFor(h.from,h.to);if(g>=0){let u=a[g].size>1?`${g}:${this.B.links[g].from===h.from?"f":"r"}`:String(g);(i[u]=i[u]||[]).push(f)}}});let l=e.steps.map((h)=>{if(h.from===h.to)return null;let f=this.linkFor(h.from,h.to);if(f<0)return null;let g=this.routes[f].pts;return this.B.links[f].from===h.from?g:a[f].size>1?he([...g].reverse(),-11):[...g].reverse()}),r=e.steps.map((h)=>h.from!==h.to&&this.linkFor(h.from,h.to)<0?this.loose(h.from,h.to,e.steps).pts:null),p=this.st.stack&&this.band?[...this.routes.filter((h,f)=>h&&this.litLinks.has(f)).map((h)=>h.pts),...l.filter(Boolean)]:this.routes.filter(Boolean).map((h)=>h.pts),d=[],m=new Set;e.steps.forEach((h,f)=>{let g=h.risk?"red":h.stop?"ink2":"marker",u=h.from===h.to?-1:this.linkFor(h.from,h.to);this.seed=bt(`path-${e.id}-${f}`);let c=this.el("g",{class:"step","data-step":f},t);if(u<0){let b=this.drawLoose(c,h,e.steps,g,!!h.risk,this.T.step,f,this.el("g",{class:"step","data-step":f},this.layers.pathRing),o,[...p,...r.filter((y,L)=>y&&L!==f)]);if(h.stop){let y=this.boxOf(c);this.octagon(c,y.x-12,y.y+11)}this.wireStep(b,f,e),d.push(b)}else{let b=this.B.links[u].from===h.from,y=a[u].size>1,L=l[f],M=y?`${u}:${b?"f":"r"}`:String(u),C=this.el("g",{class:"hl"},c);this.R("k-hl",this.rc.path(this.arrowPath(L),this.O({strokeWidth:12,roughness:0.5})),C);let B=g==="red"?"k-red":g==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(c,L,2.8,h.risk?[11,8]:null,"fill",B,B.replace("k-","fh-")),h.stop){let z=L.length>2?L[Math.floor(L.length/2)]:[(L[0][0]+L[1][0])/2,(L[0][1]+L[1][1])/2];this.octagon(c,z[0],z[1])}if(!m.has(M)){m.add(M);let z=i[M].map((A)=>{let P=e.steps[A];return{n:A,text:P.say,tone:P.risk?"red":P.stop?"ink2":"marker"}}),w=[...p,...r.filter(Boolean)],x=this.stepLabelW(L,w),$=this.rowsOf(z,this.T.step,x||void 0,!!x),R=o($,L,w,!0);if(R){let A=this.el("g",{class:"step","data-step":f},t);this.leader(A,R,"k-marker"),this.drawRows(A,R.r,$,"spine",(P,W)=>this.wireStep(P,W.n,e)),d.push(A)}}}this.wireStep(c,f,e)}),t.append(...d)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(o,a)=>[e+Math.cos(Math.PI/8+a*Math.PI/4)*10,s+Math.sin(Math.PI/8+a*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((o)=>o.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((x)=>this.items[x]),n=new Set(s),o=(x)=>this.items[x]&&this.items[x].type==="component",a=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=a&&a.scope==="process"?this.B.blocks.filter((x)=>x.id!==t&&x.frame===a.id).map((x)=>x.id):[],l=(x)=>{if(n.has(x))return x;let $=this.blockOf[x];if(!$||$===t)return null;return i.includes($)?`sib:${$}`:`ghost:${$}`},r=Object.values(this.flows).filter((x)=>n.has(x.from)||n.has(x.to)),p=this.walkFlows(),d=e.kind==="worker",m=(x)=>x.kind!=="control"&&(d||x.critical||x.mode==="sync"),h=r.filter((x)=>n.has(x.to)&&o(x.to)&&!n.has(x.from)&&l(x.from)&&x.kind!=="control"),f=h.filter((x)=>p.has(x.id)).sort((x,$)=>p.get(x.id)-p.get($.id)),g=h.filter((x)=>x.kind==="sync"),u=[...new Set((f.length?f:g.length?g:h).map((x)=>x.to))],c={},b=(x)=>{c[x]=0;let $=[x];while($.length){let R=$.shift();for(let A of r){if(A.from!==R||!n.has(A.to)||!o(A.to)||Object.hasOwn(c,A.to)||!m(A))continue;c[A.to]=c[R]+1,$.push(A.to)}}};for(let x of u)if(!Object.hasOwn(c,x))b(x);if(!Object.keys(c).length&&s.some(o))b(s.find(o));let y=(x)=>r.some(($)=>p.has($.id)&&($.from===x||$.to===x)),L=Object.keys(c).sort((x,$)=>c[x]-c[$]||(y($)?1:0)-(y(x)?1:0)||s.indexOf(x)-s.indexOf($)),M=new Set(L),C={};for(let x of s){if(!o(x)||M.has(x))continue;let $=r.filter((A)=>A.kind==="control"&&(A.from===x&&M.has(A.to)||A.to===x&&M.has(A.from)));if(!$.length)continue;let R=$.map((A)=>A.from===x?A.to:A.from).sort((A,P)=>c[A]-c[P])[0];C[x]=R}let B=s.filter((x)=>this.items[x].type==="store"&&this.items[x].medium==="memory"),z=s.filter((x)=>o(x)&&!M.has(x)&&!C[x]),w=s.filter((x)=>!o(x)&&!B.includes(x));return{b:e,ids:s,mine:n,node:l,touching:r,path:L,depth:c,guards:C,heap:B,rest:z,others:w,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,o=dt(s.label,n,this.T.member),a=this.shapeOf(t),i=a&&a.role?dt(a.role,n,this.T.mrole):[],l=s.status!=="live",r=a&&a.shape==="guard"?20:0;return{name:o,role:i,h:Math.max(78,14+o.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(l?20:0)+14+r)}}memberPath(t,e){let{x:s,y:n,w:o,h:a}=e;if(t==="gate")return`M ${s} ${n} L ${s+o} ${n+a*0.12} L ${s+o} ${n+a*0.88} L ${s} ${n+a} Z`;if(t==="relay")return`M ${s} ${n} H ${s+o-16} L ${s+o} ${n+a/2} L ${s+o-16} ${n+a} H ${s} L ${s+8} ${n+a/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+o} V ${n+a-24} Q ${s+o} ${n+a-8} ${s+o/2} ${n+a} Q ${s} ${n+a-8} ${s} ${n+a-24} Z`;let i=t==="watcher"?Math.min(a/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+o} V ${n+a} H ${s} Z`;return`M ${s+i} ${n} H ${s+o-i} Q ${s+o} ${n} ${s+o} ${n+i} V ${n+a-i} Q ${s+o} ${n+a} ${s+o-i} ${n+a} H ${s+i} Q ${s} ${n+a} ${s} ${n+a-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>ct(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[o,a]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,l=dt(e.name,n-i-12,this.T.link);return{w:n,h:o+l.length*this.T.link.lh+a,name:l,sil:s,top:o,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,o=this.G.box[e],a=pe.has(n.kind),i=this.walkFlows(),l={},r={},p=60,d=30,m=dt(n.name,520,this.T.title),h=dt(n.role,560,this.T.role),f=m.length*this.T.title.lh+h.length*this.T.role.lh+50,g=new Map;for(let S of s.touching){let H=s.node(S.from),D=s.node(S.to);if(!H||!D||H===D)continue;let V=[H,D].sort().join("|");if(!g.has(V))g.set(V,{a:H,z:D,flows:[],back:!1,nums:[]});let I=g.get(V);if(I.flows.push(S),H!==I.a)I.back=!0}for(let[S,H]of i){let D=this.flows[S];if(!D)continue;let V=s.node(D.from),I=s.node(D.to);if(V&&I&&V!==I){let J=g.get([V,I].sort().join("|"));if(J)J.nums.push([H,D]);continue}if(V&&V===I&&V.startsWith("ghost:")){let J=[...g.values()].filter((et)=>(et.a===V||et.z===V)&&et.nums.length).sort((et,ot)=>ot.flows.filter((rt)=>rt.critical).length-et.flows.filter((rt)=>rt.critical).length)[0];if(J)J.nums.push([H,D])}}let u=[...g.values()];for(let S of u){S.nums.sort((V,I)=>V[0]-I[0]),S.strength=Math.max(...S.flows.map((V)=>V.kind==="control"?0:V.mode==="async"?1:2));let H=S.flows.find((V)=>s.node(V.from)===S.a&&i.has(V.id))||S.flows.find((V)=>s.node(V.from)===S.a)||S.flows[0],D=S.flows.map((V)=>V.label).find(Boolean);if(S.size=S.nums.length?this.rowsOf(S.nums.map(([V,I])=>({n:V-1,text:I.label||this.walkSteps()[V-1].say,tone:"marker"})),this.T.link,104):D?this.rowsOf([{text:H.label||D}],this.T.link,104):null,H&&s.node(H.from)!==S.a)[S.a,S.z]=[S.z,S.a]}let c=new Set(s.path),b=(S)=>S.nums.length>0||[S.a,S.z].some((H)=>s.heap.includes(H)||H.startsWith("sib:"))||c.has(S.a)&&c.has(S.z)||s.guards[S.a]===S.z||s.guards[S.z]===S.a||(c.has(S.a)||c.has(S.z))&&s.mine.has(S.a)&&s.mine.has(S.z);for(let S of u)S.tier=b(S)?0:2;let y=(S)=>S.strength*10+S.flows.filter((H)=>H.critical).length;for(let S of new Set(u.flatMap((H)=>[H.a,H.z]))){if(c.has(S)||u.some((D)=>D.tier<2&&(D.a===S||D.z===S)))continue;let H=u.filter((D)=>D.a===S||D.z===S).sort((D,V)=>y(V)-y(D))[0];if(H)H.tier=1}let L=(S,H)=>Math.max(0,...u.filter((D)=>D.size&&D.tier<2&&(D.a===S&&D.z===H||D.a===H&&D.z===S)).map((D)=>D.size.w));if(a){let S=s.ids.filter((et)=>this.items[et].type==="store"),H=s.ids.filter((et)=>this.items[et].type!=="store"),D=f;for(let et of S){let ot=this.contentsCard(this.items[et]);l[et]={x:0,y:D,w:ot.w,h:ot.h},r[et]={kind:"card",card:ot},D+=ot.h+p}let V=Math.max(...S.map((et)=>l[et].w)),I=Math.max(90,...H.map((et)=>Math.max(...S.map((ot)=>L(et,ot)+30)))),J=f;for(let et of H){let ot=this.memberW(et,200),rt=this.memberSize(et,ot);l[et]={x:V+I,y:J,w:ot,h:rt.h},r[et]={kind:"member",size:rt},J+=rt.h+p}}else{let S=[];for(let E of s.path)(S[s.depth[E]]=S[s.depth[E]]||[]).push(E);let H={},D={};S.forEach((E,O)=>E.forEach((_,F)=>{H[_]=O,D[_]=F}));let V={};for(let[E,O]of Object.entries(s.guards))(V[O]=V[O]||[]).push(E);for(let[E,O]of Object.entries(V)){let _=H[E],F=Math.min(...S[_].map((Y)=>D[Y])),U=Math.max(...S[_].map((Y)=>D[Y])),N=F;O.forEach((Y,Q)=>{if(H[Y]=_,Q%2===0)N-=1,D[Y]=N;else U+=1,D[Y]=U;S[_].push(Y)})}let I=Object.keys(H),J=S.length,et=S.map((E)=>Math.max(...E.map((O)=>this.memberW(O,196)))),ot={};for(let E of I)ot[E]=this.memberSize(E,et[H[E]]);let rt=[...new Set(I.map((E)=>D[E]))].sort((E,O)=>E-O),ft=Object.fromEntries(rt.map((E)=>[E,Math.max(...I.filter((O)=>D[O]===E).map((O)=>ot[O].h))])),gt=[];for(let E=0;E<J-1;E++){let O=64;for(let _ of S[E])for(let F of S[E+1])if(D[_]===D[F])O=Math.max(O,L(_,F)+24);gt[E]=Math.min(O,150)}let Tt=[],Xt=0;for(let E=0;E<J;E++)Tt[E]=Xt,Xt+=et[E]+(E<J-1?gt[E]:0);let ke=Xt,ye={};rt.slice(0,-1).forEach((E,O)=>{let _=rt[O+1],F=52;for(let U of I)for(let N of I)if(D[U]===E&&D[N]===_&&H[U]===H[N])F=Math.max(F,L(U,N)?u.find((Y)=>Y.a===U&&Y.z===N||Y.a===N&&Y.z===U).size.h+22:0);ye[E]=Math.min(F,110)});let ve={},se=f;rt.forEach((E)=>{ve[E]=se,se+=ft[E]+(ye[E]||0)});for(let E of I){let O=et[H[E]];l[E]={x:Tt[H[E]],y:ve[E in D?D[E]:0]+(ft[D[E]]-ot[E].h)/2,w:O,h:ot[E].h},r[E]={kind:"member",size:ot[E]}}let ne=se,oe=s.heap;if(oe.length){let E=I.filter((tt)=>u.some((at)=>at.a===tt&&oe.includes(at.z)||at.z===tt&&oe.includes(at.a))).map((tt)=>H[tt]),O=E.length?Math.min(...E):0,_=E.length?Math.max(...E):J-1;if(_===O&&J>1)if(_<J-1)_+=1;else O-=1;let F=J?Tt[O]:0,U=Math.max(J?Tt[_]+et[_]-F:0,420),N=U-120-this.pillW("in memory"),Y=oe.map((tt)=>{let at=this.shapeOf(tt);return{m:tt,name:dt(this.labelOf(tt),N,this.T.member),role:dt(at&&at.role?at.role:this.items[tt].what||"",N,this.T.mrole)}}),Q=ne+p-12;for(let tt of Y){let at=Math.max(70,16+tt.name.length*this.T.member.lh+tt.role.length*this.T.mrole.lh+16);l[tt.m]={x:F,y:Q,w:U,h:at},r[tt.m]={kind:"heap",lines:tt},Q+=at+18}ne=Q-18}let T=[...[...s.rest,...s.others].map((E)=>({id:E,w:this.memberW(E,196),h:this.memberSize(E,this.memberW(E,196)).h})),...s.sibs.map((E)=>({id:`sib:${E}`,w:226,h:this.sibSize(E).h}))];if(T.length){let E={...l},O=(N)=>{let Y=u.filter((Q)=>Q.a===N||Q.z===N).map((Q)=>Q.a===N?Q.z:Q.a).filter((Q)=>E[Q]).map((Q)=>E[Q].x+E[Q].w/2);return Y.length?Y.reduce((Q,tt)=>Q+tt,0)/Y.length:null};T.forEach((N,Y)=>{let Q=O(N.id);N.want=Q==null?N.id.startsWith("sib:")?1/0:Y*1000:Q}),T.sort((N,Y)=>(N.id.startsWith("sib:")?1:0)-(Y.id.startsWith("sib:")?1:0)||N.want-Y.want);let _=ne+p+10,F=Math.max(...T.map((N)=>N.h)),U=0;for(let N of T){let Y=Number.isFinite(N.want)?N.want-N.w/2:U,Q=Math.max(U,Math.min(Y,U+40));l[N.id]={x:Q,y:_+(F-N.h)/2,w:N.w,h:N.h},r[N.id]=N.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(N.id.slice(4))}:{kind:"member",size:this.memberSize(N.id,N.w)},U=Q+N.w+52}ne=_+F}}let M=Object.values(l),C=Math.max(...M.map((S)=>S.x+S.w),ct(m[0],this.T.title)+40),B=Math.max(...M.map((S)=>S.y+S.h)),z={x:-d,y:0,w:C+d*2,h:B+d},w=[...new Set(u.flatMap((S)=>[S.a,S.z]).filter((S)=>S.startsWith("ghost:")))].map((S)=>S.slice(6)),x=(S)=>{if(this.K[S].kind==="actor")return!0;let D=s.touching.filter((I)=>(this.blockOf[I.from]===S||this.blockOf[I.to]===S)&&I.kind!=="control"),V=D.filter((I)=>i.has(I.id)).sort((I,J)=>i.get(I.id)-i.get(J.id))[0]||D.find((I)=>I.kind==="sync");if(V)return this.blockOf[V.from]===S&&s.path.includes(V.to);return this.G.col[S]<this.G.col[e]},$=(S)=>{let H=u.filter((I)=>I.a===`ghost:${S}`||I.z===`ghost:${S}`).map((I)=>I.a===`ghost:${S}`?I.z:I.a).filter((I)=>l[I]),D=H.filter((I)=>s.path.includes(I)).sort((I,J)=>s.depth[I]-s.depth[J]),V=(x(S)&&D.length?D.slice(0,1):H).map((I)=>l[I].y+l[I].h/2);return V.length?V.reduce((I,J)=>I+J,0)/V.length:B/2},R=(S)=>yt(Math.max(0,...u.filter((H)=>H.size&&H.tier<2&&S.some((D)=>H.a===`ghost:${D}`||H.z===`ghost:${D}`)).map((H)=>H.size.w))+24,64,160),A=w.filter(x),P=w.filter((S)=>!x(S)),W=(S,H)=>{let D=S.map((I)=>({o:I,s:this.ghostSize(I),c:$(I)})).sort((I,J)=>I.c-J.c),V=-1/0;for(let I of D){let J=Math.max(V+26,I.c-I.s.h/2);l[`ghost:${I.o}`]={x:H(I.s.w),y:J,w:I.s.w,h:I.s.h},r[`ghost:${I.o}`]={kind:"ghost",size:I.s,o:I.o},V=J+I.s.h}},G=R(A),q=R(P);W(A,(S)=>z.x-G-S),W(P,()=>z.x+z.w+q);let K=Object.values(l),j=Math.min(z.x,...K.map((S)=>S.x))-30,X=Math.min(0,...K.map((S)=>S.y))-26,xt=Math.max(z.x+z.w,...K.map((S)=>S.x+S.w))+30,$t=Math.max(z.y+z.h,...K.map((S)=>S.y+S.h))+30,kt=xt-j,lt=$t-X,nt=Math.min(o.w/kt,o.h/lt)*1.25,Mt=[o.x+o.w/2,o.y+o.h/2],St=Mt[0]-kt*nt/2-j*nt,jt=Mt[1]-lt*nt/2-X*nt,ht=this.el("g",{class:"inside-art",transform:`translate(${St} ${jt}) scale(${nt})`},t);this.inK=nt,this.inBox={x:St+j*nt,y:jt+X*nt,w:kt*nt,h:lt*nt};let Ft=s.path[0]&&l[s.path[0]],ee=A.length?l[`ghost:${A[0]}`]:Ft;this.inAnchor={x:St+(ee?Math.min(ee.x,z.x)-30:j)*nt,y:jt+(Ft?Ft.y+Ft.h/2:lt/2)*nt},this.seed=bt(`inside-${e}`);let Ot=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(z.x,z.y,z.w,z.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),ht);let zt=this.el("g",{class:"in-title"},ht);this.text(zt,z.x+22,40,m,this.T.title,""),this.text(zt,z.x+22,40+(m.length-1)*this.T.title.lh+28,h,this.T.role,"t-ink2");let Lt=[{x:z.x+14,y:8,w:Math.max(ct(m[0],this.T.title),...h.map((S)=>ct(S,this.T.role)))+20,h:f-30}];if(Ot){let S=Ot.toUpperCase(),H=ct(S,this.T.lane)+16,D=this.text(ht,z.x+z.w-H-8,24,[S],this.T.lane,"t-caps t-ink3");D.setAttribute("letter-spacing","1.2"),D.classList.add("in-tag"),Lt.push({x:z.x+z.w-H-14,y:8,w:H+12,h:24})}let Wt={};for(let[S,H]of Object.entries(l))if(Lt.push(it(H,5)),r[S].kind==="member"||r[S].kind==="card"||r[S].kind==="heap")Wt[S]=this.marksOf(S,H),Lt.push(...Wt[S].map((D)=>it(D,2)));let Nt=[],Ht=[],Et=[...new Set(Object.values(l).flatMap((S)=>[S.x,S.x+S.w]))].sort((S,H)=>S-H);for(let S=0;S<Et.length-1;S++)if(Et[S+1]-Et[S]>30&&!Object.values(l).some((H)=>H.x<Et[S]+1&&H.x+H.w>Et[S+1]-1))Nt.push((Et[S]+Et[S+1])/2);Nt.push(j+14,xt-14);let Rt=[...new Set(Object.values(l).flatMap((S)=>[S.y,S.y+S.h]))].sort((S,H)=>S-H);for(let S=0;S<Rt.length-1;S++)if(Rt[S+1]-Rt[S]>26&&!Object.values(l).some((H)=>H.y<Rt[S]+1&&H.y+H.h>Rt[S+1]-1))Ht.push((Rt[S]+Rt[S+1])/2);Ht.push($t-14,f-11,X+14);let Ut=rs(l,Nt,Ht,Lt.slice(0,Ot?2:1)),It=[],Qt=[...u].sort((S,H)=>S.tier-H.tier||H.nums.length-S.nums.length||H.strength-S.strength||(S.a.startsWith("ghost:")?1:0)-(H.a.startsWith("ghost:")?1:0)),_t=new Map;for(let S of Qt){let H=Ut(S.a,S.z,It);_t.set(S,H),It.push(H.pts)}cs([..._t.values()]);let de=this.el("g",{},ht),Ae=this.el("g",{},ht),Pt=this.el("g",{},ht),Dt=this.el("g",{},ht);for(let[S,H]of Object.entries(l)){let D=r[S];if(D.kind==="member")this.drawMember(Pt,S,H,D.size,Wt[S]);else if(D.kind==="card")this.drawCard(Pt,{id:S,...H,...D.card},Wt[S]);else if(D.kind==="heap")this.drawHeap(Pt,S,H,D.lines,Wt[S]);else if(D.kind==="sib")this.drawSib(Pt,S.slice(4),H,D.size);else if(D.kind==="ghost")this.drawGhost(de,D.o,H,D.size)}let Zt=He(Lt),Yt=[..._t.values()].map((S)=>S.pts);for(let S of Qt){let H=_t.get(S),D=S.nums.length>0,V=S.a.startsWith("ghost:")||S.z.startsWith("ghost:"),I=S.tier===2,J=this.el("g",{class:`edge${D?" lit":""}${I?" faint":""}`,"data-a":S.a,"data-b":S.z},Ae);this.el("path",{d:this.arrowPath(H.pts),class:"hit"},J);let et=D?"k-marker":I||S.strength===0?"k-ink3":S.strength===1||V?"k-ink2":"k-ink";if(this.seed=bt(`edge-${S.a}-${S.z}`),this.drawArrow(J,H.pts,D?2.6:S.strength===0?1.5:1.9,D?null:S.strength===0?[2,6]:S.strength===1?[9,7]:null,S.strength===2||D?"fill":"open",et,et.replace("k-","fh-")),S.back)this.drawArrow(J,[...H.pts].reverse().slice(0,2),1.4,null,"open",et,et.replace("k-","fh-"));if(!S.size)continue;let ot=Zt(S.size,H.pts,Yt.filter((ft)=>ft!==H.pts));if(!ot)continue;let rt=this.el("g",{class:`elab${D?" lit":""}${I?" faint":""}`,"data-a":S.a,"data-b":S.z},Dt);if(ot.leader)this.R("k-ink3",this.rc.line(ot.leader[0][0],ot.leader[0][1],ot.leader[1][0],ot.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),rt);this.drawRows(rt,ot.r,S.size,D?"spine":"plain"),this.el("title",{},rt).textContent=S.flows.map((ft)=>ft.label).filter(Boolean).join("; ")}for(let S of this.B.callouts||[]){let H=dt(S.text,170,this.T.note),D=Math.max(...H.map((ft)=>ct(ft,this.T.note)))+24,V=H.length*this.T.note.lh+18,I=null;if(S.link){let ft=Qt.find((Tt)=>Tt.a===S.link[0]&&Tt.z===S.link[1]||Tt.a===S.link[1]&&Tt.z===S.link[0]),gt=ft&&Zt({w:D,h:V},_t.get(ft).pts,Yt);if(gt&&gt.leader)this.R("k-ink3",this.rc.line(gt.leader[0][0],gt.leader[0][1],gt.leader[1][0],gt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),Dt);I=gt&&gt.r}else{let ft=l[S.source]||(S.block===e?l[s.path[0]]:null);if(!ft)continue;I=Zt.around({w:D,h:V},ft,Yt,z)}if(!I)continue;this.drawSticky(Dt,I,H,S.text);let J=St+(I.x-30)*nt,et=jt+(I.y-30)*nt,ot=Math.max(this.inBox.x+this.inBox.w,St+(I.x+I.w+30)*nt),rt=Math.max(this.inBox.y+this.inBox.h,jt+(I.y+I.h+30)*nt);this.inBox={x:Math.min(this.inBox.x,J),y:Math.min(this.inBox.y,et),w:0,h:0},this.inBox.w=ot-this.inBox.x,this.inBox.h=rt-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,J)}}sibSize(t){let e=this.K[t],s=dt(e.name,200,this.T.member),n=dt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=bt(`note-${n}`);let o=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:bt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),o),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),o),this.text(o,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),o}contentsCard(t){let e=t.holds.map((a)=>{let i=dt(a.text,340,this.T.hold),l=a.note?dt(a.note,340,this.T.small):[];return{h:a,what:i,sub:l,height:i.length*this.T.hold.lh+l.length*this.T.small.lh+14}}),s=dt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((a,i)=>a+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let o=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),o),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let a=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,a+9,i.h.sealed);this.text(n,e.x+40,a+13,i.what,this.T.hold,"");let l=a+13+(i.what.length-1)*this.T.hold.lh;for(let r of i.sub)l+=this.T.small.lh,this.text(n,e.x+40,l,[r],this.T.small,"t-ink3");a+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((o)=>{if(o.dataset.a===e||o.dataset.b===e)o.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let l=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),l);let r=a.status!=="live",p=a.type==="actor",d=a.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=bt(`member-${e}`),d==="pool")for(let g of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+g,s.y-g,s.w,s.h,this.O({strokeWidth:1.2})),i);let m=this.memberPath(d,s),h=this.O({strokeWidth:2,...r||p?{strokeLineDash:[7,6]}:{}});if(d==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:m},i),this.R(p?"k-ink2":"k-ink",this.rc.path(m,h),i),d==="queue")for(let g of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*g,s.y,s.x+s.w*g,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(d==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(d==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(a.type==="store")this.storeGlyph(a.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(d,i,s.x+32,s.y+38,40,"k-ink2");let f=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,f,n.name,this.T.member,""),f+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,f,n.role,this.T.mrole,"t-ink2");if(r)this.pill(i,s.x+62,s.y+s.h-26,a.status,"warn");this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(g)=>{if(this.dragMoved)return;g.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(g)=>{if(g.key==="Enter")g.preventDefault(),g.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}, inside the process`},t);this.seed=bt(`heap-${e}`);let l=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),l),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(r)=>{if(r.key==="Enter")r.preventDefault(),r.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${o.name}, in the same process`},t);this.seed=bt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),a),this.text(a,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(a,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),o.members.filter((l)=>this.items[l]&&this.items[l].type==="component").slice(0,5).forEach((l,r)=>this.glyph((this.shapeOf(l)||{}).shape||"module",a,s.x+26+r*40,s.y+s.h-22,26,"k-ink3")),a.addEventListener("click",(l)=>{if(this.dragMoved)return;l.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(l)=>{if(l.key==="Enter"||l.key===" ")l.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${o.name}`},t);this.seed=bt(`ghost-${e}`);let i=this.doodle(),l={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),a),i.person(a,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),a),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),a);else if(n.sil==="chip")this.outline("chip",a,{x:s.x,y:s.y,w:s.w,h:s.h-9},l);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,a,s,l);else if(this.outline("key",a,s,{...l,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(a,s.x+14,s.y+s.h/2,0.3);this.text(a,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),a.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(r)=>{if(r.key==="Enter"||r.key===" ")r.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,o=0,a=!this.o.dialog&&je();if(this.root.classList.toggle("printing",a),this.root.classList.toggle("inline-fit",this.fitInline()&&!a),!this.o.dialog&&!a&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),l=this.sizeOf(e,!1,!1,0);s=Math.min(t/l.w,i/l.h)<0.84;let r=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let p=this.sizeOf("wide",!0,!1,0);if(Math.min(t/p.w,i/p.h)<r)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1,0).w<r}if(!s&&!a&&this.fitInline()&&e==="wide"){let i=this.sizeOf("wide",!1,!1,0);if(t/i.w<0.84){for(let l=Math.max(1,i.cols)-1;l>=1;l--)if(o=l,t/this.sizeOf("wide",!1,!1,l).w>=0.84)break;if(t/this.sizeOf("wide",!1,!1,o).w<0.84)e="tall",o=0}}if(!s&&e==="tall")n=this.B.paths.length>0&&t<480||t/this.sizeOf("tall",!1,!1,0).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n,o)!==this.key)this.lay(e,s,n,o);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(a);if(cancelAnimationFrame(this.anim),this.setVB(a?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s,n=0){let o=this.frameW(s);return`${this.rev}|${t}|${hs}|${e}|${s}|${n}|${o}`}lay(t,e,s,n=0){this.key=this.layoutKey(t,e,s,n),this.st.layout=t,this.st.stack=s,this.st.cols=n,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s,n=0){let o=this.layoutKey(t,e,s,n);if(!this.full[o]){if(o!==this.key)this.lay(t,e,s,n);let a=this.margin(e,s);this.full[o]={w:this.G.ext.w+a*2,h:this.G.ext.h+a*2,cols:this.G.colX.length}}return this.full[o]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let r=this.st.shape&&this.inBox?null:this.extentBox(),p=r?r.w+e*2:this.inBox.w*1.06,d=r?r.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(p)} / ${Math.round(d)}`,this.canvas.style.height="auto";return}let s=this.fitInline()?this.extentBox():this.G.ext,n=s.w+e*2,o=s.h+e*2;this.canvas.style.aspectRatio="";let a=this.canvas.getBoundingClientRect().width,i=this.o.compact?a/n:Math.max(a/n,0.84),l=this.fitInline()&&(this.st.cols>0||this.st.layout==="tall")?1:1.25;this.canvas.style.height=`${Math.ceil(this.o.fill?this.maxH():this.fitInline()?Math.min(o*i,o*l):Math.min(this.maxH(),o*i,o*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,o=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-o/2,w:n,h:o}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,o=n?this.union([this.G.ext,n]):this.G.ext,a={x:o.x-s,y:o.y-s,w:o.w+s*2,h:o.h+s*2},i=Math.min(1.25,t.width/a.w,t.height/a.h);if(i>=0.84)return this.center(a,i);let l=this.st.layout==="tall",r=this.G.thesis,p=r.lines.length?{x:r.x,y:r.y,w:Math.max(...r.lines.map((L)=>ct(L,this.ty.thesis))),h:r.lines.length*this.ty.thesis.lh}:null,d=it(this.union([...Object.values(this.G.box),...this.G.frames.map((L)=>L.rect),...p?[p]:[]]),s),m=t.width/a.w>=0.84?a:d,h=l?Math.max(0.84,Math.min(t.width/m.w,Math.max(0.84,t.height/a.h),1.25)):0.84;if(l&&n&&(n.w+s*2>t.width/h||n.h+s*2>t.height/h))h=Math.max(0.84,Math.min(h,t.width/(n.w+s*2),t.height/(n.h+s*2)));let f=t.width/h,g=t.height/h,u=n&&this.wideInline()&&p?this.union([n,p]):n;if(!l&&u&&(u.w+s*2>f||u.h+s*2>g))return this.fitAspect(it(u,s));let c=(L,M,C)=>C<M?(M+C)/2:yt(L,M,C),b=a.w<=f?a.x+a.w/2-f/2:c(a.x+a.w/2-f/2,d.x+d.w-f,d.x),y=l&&n&&n.h+s*2>g?n.y-s:u?u.y+u.h/2-g/2:a.y;return{x:l&&!n?b:c(u?u.x+u.w/2-f/2:a.x,a.x,a.x+a.w-f),y:c(y,a.y,a.y+a.h-g),w:f,h:g}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let o=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(o,1.25));let a=18/this.ty.name.size;if(o>=a)return this.center(n,Math.min(o,1.25));let i=Math.min(1,Math.max(a,t.width/n.w,t.height/n.h)),l=t.width/i,r=t.height/i;return{x:n.w>l?n.x:n.x-(l-n.w)/2,y:n.h>r?n.y:n.y-(r-n.h)/2,w:l,h:r}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:o,w:a,h:i}=t;if(a/i>s){let l=a/s;o-=(l-i)/2,i=l}else{let l=i*s;n-=(l-a)/2,a=l}return{x:n,y:o,w:a,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,o=t.w*n,a=t.h*n,i=this.inBox,l=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-l<a*0.75?l:yt(this.inAnchor.y-a*0.42,l,i.y+i.h*1.03-a),w:o,h:a}}setVB(t){if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let e=this.canvas.getBoundingClientRect().width;if(e)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/e)})`);let s=this.st.shape&&this.inBox?this.inBox:this.G.ext,n={fl:s.x<t.x-4,ft:s.y<t.y-4,fr:s.x+s.w>t.x+t.w+4,fb:s.y+s.h>t.y+t.h+4};for(let[o,a]of Object.entries(n))this.svg.style.setProperty(`--${o}`,a?o==="fl"||o==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(n).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),o=e||520,a=(l)=>l<0.5?4*l*l*l:1-Math.pow(-2*l+2,3)/2,i=(l)=>{let r=Math.min(1,(l-n)/o),p=a(r);if(this.setVB({x:s.x+(t.x-s.x)*p,y:s.y+(t.y-s.y)*p,w:s.w+(t.w-s.w)*p,h:s.h+(t.h-s.h)*p}),r<1)this.anim=requestAnimationFrame(i)};this.anim=requestAnimationFrame(i)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,l)=>{let r=this.canvas.getBoundingClientRect(),p=this.st.vb;return[p.x+(i-r.left)/r.width*p.w,p.y+(l-r.top)/r.height*p.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e)}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let l=this.canvas.getBoundingClientRect(),r=s.vb.w/l.width;if(e.size===1){let[p,d]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],m=i.clientX-p,h=i.clientY-d;if(Math.hypot(m,h)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)cancelAnimationFrame(this.anim),this.setVB({...s.vb,x:s.vb.x-m*r,y:s.vb.y-h*r})}else if(e.size===2&&s.pts.size===2){let[p,d]=[...e.values()],[m,h]=[...s.pts.values()],f=Math.hypot(m[0]-h[0],m[1]-h[1])/Math.max(Math.hypot(p[0]-d[0],p[1]-d[1]),1),g=(m[0]+h[0])/2,u=(m[1]+h[1])/2,c=s.vb.x+(g-l.left)*r,b=s.vb.y+(u-l.top)*r;this.dragMoved=!0,this.setVB({x:c-(c-s.vb.x)*f,y:b-(b-s.vb.y)*f,w:s.vb.w*f,h:s.vb.h*f})}});let o=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e)}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;i.preventDefault(),cancelAnimationFrame(this.anim);let l=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[r,p]=n(i.clientX,i.clientY),d=this.st.vb;this.setVB({x:r-(r-d.x)*l,y:p-(p-d.y)*l,w:d.w*l,h:d.h*l}),this.zoomed(r,p)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let a=(i)=>{let l=this.st.vb,r=l.x+l.w/2,p=l.y+l.h/2;this.animateTo({x:r-l.w*i/2,y:p-l.h*i/2,w:l.w*i,h:l.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let l=i.target.closest("button")&&i.target.closest("button").dataset.z;if(l==="open"){this.o.onOpen(this.view());return}if(l==="close"){this.o.onClose();return}if(!l||!this.st.vb)return;if(l==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else a(l==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([o,a])=>this.openable(o)&&t>=a.x&&t<=a.x+a.w&&e>=a.y&&e<=a.y+a.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G){if(this.fitInline())this.sizeCanvas(je());this.animateTo(this.home())}if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let o=!n&&t.block&&this.K[t.block]?t.block:null;if(o!==this.st.sel)this.st.sel=o,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape){if(this.fitInline())this.sizeCanvas(je());this.animateTo(this.home())}if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((o)=>({id:o.id,label:o.label,tone:this.pathTone(o),title:o.title})),n=(o,a)=>`<button type="button" class="smap-chip${o.tone?` ${o.tone}`:""}" data-s="${pt(o.id||"")}"${a==null?"":` aria-pressed="${a}"`}${o.title?` title="${pt(o.title)}"`:""}>${pt(o.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((o)=>n(o,String((o.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((o)=>n(o)).join("")}`,t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(o.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((o)=>o.addEventListener("click",()=>this.o.onOpen({story:o.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=pt(e?e.here():"Whole system"),o=s.map((a,i)=>`<button type="button" data-up="${i}">${pt(a)}</button>`);if(!this.st.shape)o.push(`<b>${n}</b>`);else{let a=pt(this.K[this.st.shape].name);if(o.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${a}</button>`:`<b>${a}</b>`),this.st.part)o.push(`<b>${pt(this.labelOf(this.st.part))}</b>`)}t.innerHTML=o.join(" › "),t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(a.dataset.up)e.up(Number(a.dataset.up));else if(a.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(p)=>`<ol>${p.map((d,m)=>`<li class="${d.risk?"risk":d.stop?"stop":""}"><span class="n">${m+1}</span>${pt(d.say)}${d.waitsFor?` (waits for step ${d.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let p=this.st.part?this.shapeOf(s):null,d=this.st.part?this.labelOf(s):this.K[s].name,m=this.st.part?p?p.role:"":this.K[s].role,h=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${pt(d)}</b>${m?` · ${pt(m)}`:""}${h?`. ${pt(h)}`:""}`;let f=this.o.nav&&this.o.nav.deeper(s);if(f)n+=` <button type="button" class="smap-deeper" data-down="${pt(s)}">${pt(f)} ›</button>`}else if(t)n=`<b>${pt(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((d)=>d.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let o=this.B.spine.steps,a=!s&&t?t.id:null,i=(p)=>p.label&&p.title&&p.label!==p.title?`${p.label}: ${p.title}`:p.title||p.label,l=this.B.paths.filter((p)=>p.steps.length&&p.id!==a).map((p)=>`<div class="smap-storyline" data-story="${pt(p.id)}">${p.tone?`<span class="smap-story-dot ${pt(p.tone)}"></span>`:""}<b>${pt(i(p))}</b> ${e(p.steps)}</div>`).join("");this.readout.innerHTML=`${n}${o.length?`<div class="smap-pathline"><b>${pt(this.B.spine.title)}</b> ${e(o)}</div>`:""}${l}`;let r=this.readout.querySelector(".smap-deeper");if(r)r.addEventListener("click",()=>this.o.nav.down(r.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await ae(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,o=t?".inside-art":".overview",a=(u)=>[...e.querySelectorAll(u.split(",").map((c)=>`${o} ${c.trim()}`).join(", "))],i=(u,c)=>{let b=u.getBoundingClientRect();return{x:b.x+c,y:b.y+c,w:b.width-2*c,h:b.height-2*c}},l=(u,c)=>u.w>0&&u.h>0&&c.w>0&&c.h>0&&u.x<c.x+c.w&&c.x<u.x+u.w&&u.y<c.y+c.h&&c.y<u.y+u.h,r=(u)=>Number(u.getAttribute("font-size"))*u.getScreenCTM().a,p=(u)=>Math.min(99,...a(u).filter((c)=>c.textContent.trim()).map(r)),d=t?[...a(".part > rect.paper, .part > rect.paper2").map((u)=>[`part "${this.labelOf(u.parentNode.dataset.part)}"`,i(u,1)]),...a(".ghostcard > rect.paper, .sibcard > rect.paper").map((u)=>[u.parentNode.getAttribute("aria-label"),i(u,1)]),...a(".in-title text, .in-tag").map((u)=>["the title",i(u,1)])]:[...a(".block").map((u)=>{let c=u.querySelector("rect.hit").getBoundingClientRect(),b=12*n;return[`block "${this.nameOf(u.dataset.block)}"`,{x:c.x+b,y:c.y+b,w:c.width-2*b,h:c.height-2*b}]}),...a(".thesis text, .lanes text").map((u)=>[`the title "${u.textContent.slice(0,24)}"`,i(u,1)])];for(let u of a(".bd, .bub"))d.push([u.classList.contains("bd")?"a badge":"a question badge",i(u,1)]);let m=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",h=[];for(let u of a(".note"))h.push({el:u,r:i(u,4),say:u.textContent.slice(0,32)});for(let u of a(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!u.textContent.trim())continue;h.push({el:u.closest(m.split(",").map((c)=>`${o} ${c.trim()}`).join(", ")),r:i(u,1),say:u.textContent.slice(0,32)})}let f=[];h.forEach((u,c)=>{for(let[b,y]of d)if(l(u.r,y))f.push(`label "${u.say}" overlaps ${b}`);for(let b=c+1;b<h.length;b++)if(h[b].el!==u.el&&l(u.r,h[b].r))f.push(`labels "${u.say}" and "${h[b].say}" overlap`)});let g=t?{note:p(".note text"),part:p(".part > text"),edge:p(".elab text:not(.t-paper)")}:{note:p(".note text"),step:p(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:p(".block > text")};return{clash:[...new Set(f)],font:g,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((f,g)=>[f,g])),n=(f)=>{for(let g=f;g&&g!==t;g=g.parentNode){let u=getComputedStyle(g);if(u.display==="none"||u.visibility==="hidden"||Number(u.opacity)<0.35)return!1}return!0},o=(f)=>{if(!f.startsWith("rgb"))return 0;let g=f.slice(f.indexOf("(")+1,f.indexOf(")")).split(",").map(Number);return g.length===4?g[3]:1},a=(f)=>{let g=f.getBoundingClientRect();return{x:g.x,y:g.y,w:g.width,h:g.height}},i=(f,g)=>Math.max(0,Math.min(f.x+f.w,g.x+g.w)-Math.max(f.x,g.x))*Math.max(0,Math.min(f.y+f.h,g.y+g.h)-Math.max(f.y,g.y)),l=a(t),r=(f)=>f.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||f.parentNode,p=e.filter((f)=>f.tagName==="text"&&f.textContent.trim()&&n(f)).map((f)=>({t:f,r:a(f),i:s.get(f),u:r(f)})).filter((f)=>f.r.w>1&&i(f.r,l)>0),d=e.filter((f)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(f.tagName)&&n(f)).map((f)=>{let g=getComputedStyle(f);return{e:f,r:a(f),i:s.get(f),fill:g.fill!=="none"&&!g.fill.startsWith("url(")&&o(g.fill)*Number(g.fillOpacity)>=0.6,stroke:g.stroke!=="none"&&o(g.stroke)*Number(g.strokeOpacity)>=0.3&&parseFloat(g.strokeWidth)>0.4}}).filter((f)=>f.fill||f.stroke),m=[];for(let f of p)for(let g of d){if(g.i<=f.i||f.u.contains(g.e))continue;let u=i(f.r,g.r);if(!u)continue;let c=f.t.textContent.slice(0,32);if(g.fill){if(u>6&&u/(f.r.w*f.r.h)>0.04)m.push(`a shape is drawn over "${c}"`);continue}let b=g.e.getScreenCTM().inverse(),y=0;for(let L=f.r.y+2;L<f.r.y+f.r.h-1;L+=2.5)for(let M=f.r.x+1;M<f.r.x+f.r.w-1;M+=2.5)if(g.e.isPointInStroke(new DOMPoint(M,L).matrixTransform(b)))y++;if(y>=3)m.push(`a line is drawn through "${c}"`)}let h=[...t.querySelectorAll(".note")].filter(n).map((f)=>[f.textContent.slice(0,32),a(f)]);for(let f of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(f)||getComputedStyle(f).fill!=="none")continue;let g=f.getTotalLength(),u=f.getScreenCTM();for(let[c,b]of h){let y=0;for(let L=0;L<=g;L+=4){let M=f.getPointAtLength(L).matrixTransform(u);if(M.x>b.x+2&&M.x<b.x+b.w-2&&M.y>b.y+2&&M.y<b.y+b.h-2)y++}if(y>=3)m.push(`an arrow runs under the sticky note "${c}"`)}}return[...new Set(m)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==$n(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),o=n.getTotalLength(),a=[];for(let i=0;i<=o;i+=3)a.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:a}}),e=[];return t.forEach((s,n)=>{for(let o of t.slice(n+1))if(s.pts.filter((i)=>o.pts.some((l)=>Math.hypot(i.x-l.x,i.y-l.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,o.n)} and ${Math.max(s.n,o.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(o)=>o.getClientRects().length&&!o.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((o)=>o.textContent.trim()&&t(o)).map((o)=>[o,it(this.boxOf(o),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((o)=>[o,it(this.boxOf(o.querySelector("rect.hit")),-10)]),n=[];for(let o of this.svg.querySelectorAll(".overview .lead")){if(!t(o))continue;let a=o.parentNode,i=o.querySelector("path"),l=i.getTotalLength(),r=[];for(let m=0;m<=l;m+=2)r.push(i.getPointAtLength(m));let p=a.textContent.trim().slice(0,32),d=(m)=>r.filter((h)=>h.x>m.x&&h.x<m.x+m.w&&h.y>m.y&&h.y<m.y+m.h).length>=2;for(let[m,h]of s)if(d(h))n.push(`the leader to "${p}" runs through block "${this.nameOf(m.dataset.block)}"`);for(let[m,h]of e)if(!a.contains(m)&&!m.closest(".block")&&d(h))n.push(`the leader to "${p}" runs through "${m.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(a)=>a.left<t.left-2||a.right>t.right+2||!e&&(a.top<t.top-2||a.bottom>t.bottom+2);for(let a of this.svg.querySelectorAll(".overview .block"))if(n(a.getBoundingClientRect()))s.push(`block "${this.nameOf(a.dataset.block)}" is off screen when the map opens`);for(let a of this.svg.querySelectorAll(".overview > g > .frame"))if(n(a.getBoundingClientRect()))s.push(`group "${this.F[a.dataset.frame].label}" is off screen when the map opens`);let o=this.svg.querySelector(".overview .thesis");if(o&&n(o.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,l)=>s.push({view:t,rule:i,text:l}),o=!!this.st.shape,a=this.clashes(o);for(let i of a.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,l=o?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[r,p]of Object.entries(l))if(a.font[r]<p)n("font",`${r} text renders at ${a.font[r].toFixed(1)} px, want at least ${p}`)}if(o)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!o)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,o,a)=>{o(),await ae(2),e.push(...this.check(`${t}${n}`,a))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((o)=>o.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await ae(2),e}destroy(){this.gone=!0,Pe.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function ps(t,e,s){if(Tn(t),s.font!==!1&&s.skin!=="clean")Cn();let n=null,o=null,a=null,i=null,l=null,r=[],p,d=new Promise((b)=>{p=b}),m=(b)=>{if(s.onState)s.onState(b)},h=()=>{if(a&&a.open)a.close()},f=async(b)=>{if(!a)a=document.createElement("dialog"),a.className="smap-dialog",a.addEventListener("cancel",(y)=>{if(y.preventDefault(),!o.escape())h()}),t.append(a);if(a.setAttribute("aria-label",i.thesis),!a.open)a.showModal();if(!o)o=new De(a,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:b,onState:(y)=>{if(n.mode)n.want=y;m(y)},onOpen:()=>{},onClose:h});else o.refresh(),o.show(b);return await o.ready,o},g=(b,y)=>{let L=JSON.stringify(b);if(L===l){if(y)c.show(y);return}if(l=L,r=Fe(b,{derived:s.derived}),r.length){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();n=null,o=null,a=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${r.length===1?"a problem":`${r.length} problems`} to fix</b><ul>${r.map((M)=>`<li>${pt(M)}</li>`).join("")}</ul></div></div>`,p();return}if(i=An(b),!n)t.replaceChildren(),n=new De(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:m,onOpen:(M)=>{f(M)},onClose:h}),n.ready.then(p);else n.setModel(i,y);if(o)o.setModel(i,y)},c={get problems(){return r},ready:d,update:g,show(b){if(a&&a.open)o.show(b);else if(n)n.show(b)},async reset(){if(h(),n)await n.reset()},audit:async(b={})=>{if(await d,r.length)return r.map((M)=>({view:"home",rule:"valid",text:M}));let y=n;y.root.classList.add("still"),await ae(2);let L=y.check("home",{home:!0,fit:!0});if(b.all){if(!y.o.compact)L.push(...await y.walk(""));else{let M=await f({});M.root.classList.add("still"),await M.reset(),L.push(...M.check("dialog home",{home:!0,fit:M.st.layout==="tall"}),...await M.walk("dialog ")),M.root.classList.remove("still"),h()}if(await y.reset(),fe=!0,y.refresh(),await ae(2),y.o.compact)L.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else L.push(...y.check("print",{}));fe=!1,y.refresh(),await ae(2)}return y.root.classList.remove("still"),L},destroy(){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=c,g(e),c}var us=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),fs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),ms=new Set(["memory","disk","bucket","keys","pages"]),gs=new Set(["sync","async","copy","control"]),zn=new Set(["live","planned","retired"]),jn=new Set(["zone","machine","process"]),Re=new Set(["store","log"]),Wn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var qt=(t)=>t.nodes||[];function Ie(t){let e={},s={},n={},o=(i,l,r)=>{for(let p of i)e[p.id]=p,s[p.id]=l,n[p.id]=r,o(qt(p),p.id,r+1)};return o(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let l=[];for(let r=i;r!=null;r=s[r])l.unshift(r);return l}}}function Hn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let d of["name","title"])if(typeof t[d]!=="string"||!t[d].trim())e.push(`"${d}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(d,m)=>{if(typeof d!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(d))e.push(`${m}: id "${d}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[d])e.push(`id "${d}" is used by a ${s[d]} and a ${m}; ids are unique across the doc`);else s[d]=m};for(let d of t.groups||[])n(d.id,"group");let o=(d)=>{for(let m of d){n(m.id,"node");let h=`node "${m.id}"`;if(!m.name)e.push(`${h}: "name" is required`);if(!m.role)e.push(`${h}: "role" is required`);if(!us.has(m.kind))e.push(`${h}: "kind" is "${m.kind}", not one of ${[...us].join(", ")}`);if(m.shape!=null&&!fs.has(m.shape))e.push(`${h}: "shape" is "${m.shape}", not one of ${[...fs].join(", ")}`);if(m.status!=null&&!zn.has(m.status))e.push(`${h}: "status" is "${m.status}", not live, planned or retired`);if(Re.has(m.kind)&&!ms.has(m.medium))e.push(`${h}: a ${m.kind} node needs "medium", one of ${[...ms].join(", ")}`);if(!Re.has(m.kind)){for(let f of["medium","tag","holds"])if(m[f]!=null)e.push(`${h}: only store and log nodes take "${f}"`)}if(m.shape==="store"&&!Re.has(m.kind))e.push(`${h}: the store shape belongs to store and log nodes`);o(qt(m))}};o(t.nodes);for(let d of t.stories||[])n(d.id,"story");let{node:a}=Ie(t),i=Object.fromEntries((t.groups||[]).map((d)=>[d.id,d]));for(let d of t.groups||[]){if(!jn.has(d.kind||"zone"))e.push(`group "${d.id}": "kind" is "${d.kind}", not zone, machine or process`);if((d.kind||"zone")==="process"&&(!i[d.in]||i[d.in].kind!=="machine"))e.push(`group "${d.id}": a process group needs "in" naming a machine group`);if((d.kind||"zone")!=="process"&&d.in!=null)e.push(`group "${d.id}": only a process group takes "in"`)}for(let d of Object.values(a))if(d.group!=null&&!i[d.group])e.push(`node "${d.id}": "group" names "${d.group}", which is not a group`);let l=(d,m)=>{if(!a[m])e.push(`${d} names "${m}", which is not a node`)};(t.edges||[]).forEach((d,m)=>{if(l(`edge ${m+1} "from"`,d.from),l(`edge ${m+1} "to"`,d.to),d.from===d.to)e.push(`edge ${m+1} joins "${d.from}" to itself`);if(d.kind!=null&&!gs.has(d.kind))e.push(`edge ${m+1}: "kind" is "${d.kind}", not one of ${[...gs].join(", ")}`)});let r=(d,m)=>m.forEach((h,f)=>{if(l(`${d} step ${f+1} "from"`,h.from),l(`${d} step ${f+1} "to"`,h.to),!h.say)e.push(`${d} step ${f+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');r("path",t.path.steps||[]),(t.path.steps||[]).forEach((d,m)=>{if(d.waitsFor!=null&&!(Number.isInteger(d.waitsFor)&&d.waitsFor>=1&&d.waitsFor<=m))e.push(`path step ${m+1}: "waitsFor" is ${d.waitsFor}, which is not an earlier step`)})}let p=new Set;for(let d of t.stories||[]){if(!d.label)e.push(`story "${d.id}": "label" is required`);else if(p.has(d.label))e.push(`story label "${d.label}" is used twice`);if(p.add(d.label),d.tone!=null&&!["ok","fail","pending"].includes(d.tone))e.push(`story "${d.id}": "tone" is "${d.tone}", not ok, fail or pending`);r(`story "${d.id}"`,d.steps||[]),(d.steps||[]).forEach((m,h)=>{if(m.mark!=null&&!["risk","stop"].includes(m.mark))e.push(`story "${d.id}" step ${h+1}: "mark" is "${m.mark}", not risk or stop`);if(m.waitsFor!=null)e.push(`story "${d.id}" step ${h+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((d,m)=>{if(d.on==null===(d.edge==null))e.push(`note ${m+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(d.on!=null)l(`note ${m+1} "on"`,d.on);if(d.edge!=null&&!(t.edges||[]).some((h)=>h.from===d.edge.from&&h.to===d.edge.to||h.from===d.edge.to&&h.to===d.edge.from))e.push(`note ${m+1}: no edge joins "${d.edge.from}" and "${d.edge.to}"`)}),t.start&&t.start.node!=null)l('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((d)=>d.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Ne(t,e){let s=Ie(t),n=e==null?t.nodes:qt(s.node[e]),o=e==null?[]:s.chain(e),a={},i={};for(let w of n){a[w.id]=w.id,i[w.id]=w.id;for(let x of qt(w))a[x.id]=x.id,i[x.id]=w.id}let l={},r=(w)=>{if(Object.hasOwn(a,w))return[a[w],!1];let x=s.chain(w);if(o.every((R,A)=>x[A]===R))return[x.length>o.length+1?a[x[o.length+1]]:null,!1];let $=0;while($<x.length&&x[$]===o[$])$+=1;return[$===x.length?null:x[$],!0]},p=(w,x)=>{let[$,R]=r(w),[A,P]=r(x);if($==null||A==null||R&&P)return null;for(let[W,G]of[[$,R],[A,P]])if(G)l[W]=!0,i[W]=W;if(i[$]===i[A]&&$===i[$]!==(A===i[A]))$=$===i[$]?A:$,A=$;return[$,A]},d=[],m=new Set;for(let w of t.edges||[]){let x=p(w.from,w.to);if(!x||x[0]===x[1])continue;let $=w.kind||"sync",R=`${x[0]}|${x[1]}|${$}`;if(m.has(R))continue;m.add(R),d.push({from:x[0],to:x[1],...w.label?{label:w.label}:{},style:$})}let h=(w,x)=>{let $=[],R=[],A=null;return w.forEach((P)=>{let W=p(P.from,P.to);if(!W){A=null,R.push(null);return}let G=i[W[0]]===i[W[1]]?i[W[0]]:null;if(G&&A&&A.box===G){A.n+=1,Object.assign(A.step,{from:G,to:G,say:`${A.say} (and ${A.n-1} more)`}),R.push($.length);return}let q={from:W[0],to:W[1],say:P.say,...x(P)};$.push(q),R.push($.length),A=G?{box:G,step:q,say:P.say,n:1}:null}),{out:$,at:R}},f=t.path&&h(t.path.steps||[],()=>({}));if(f)f.out.forEach((w,x)=>{let $=t.path.steps.find((A,P)=>f.at[P]===x+1&&A.waitsFor!=null),R=$&&f.at[$.waitsFor-1];if(R&&R<=x&&i[w.from]!==i[w.to])w.waitsFor=R});let g=(t.stories||[]).map((w)=>({st:w,w:h(w.steps||[],(x)=>x.mark?{mark:x.mark}:{})})).filter((w)=>w.w.out.length),u=(w)=>{let x=qt(w),$={id:w.id,kind:w.kind,name:w.name,role:w.role};if(w.group&&!l[w.id])$.group=w.group;if(Re.has(w.kind)){if($.medium=w.medium,w.tag)$.tag=w.tag;if(w.holds)$.contents=w.holds}for(let R of["about","critical","status","badges","lane"])if(w[R]!=null)$[R]=w[R];if(x.length)$.parts=x.map(c);return $},c=(w)=>{let x=w.shape||Wn[w.kind],$={id:w.id,shape:x,name:w.name,role:w.role};if(x==="store"){if($.medium=w.medium,w.tag)$.tag=w.tag}for(let R of["about","status","badges"])if(w[R]!=null)$[R]=w[R];return $},b=(w)=>{let x=s.node[w];return{id:w,kind:"external",name:x.name,role:x.role,...x.about?{about:x.about}:{},...x.status?{status:x.status}:{}}},y=[...n.map(u),...Object.keys(l).map(b)],L=new Set(y.map((w)=>w.group).filter(Boolean));for(let w of t.groups||[])if(L.has(w.id)&&w.kind==="process")L.add(w.in);let M=(t.groups||[]).filter((w)=>L.has(w.id)).map((w)=>({id:w.id,label:w.label,kind:w.kind||"zone",...w.in?{in:w.in}:{}})),C=[];for(let w of t.notes||[]){if(w.on!=null){if(a[w.on]===w.on)C.push({on:w.on,text:w.text});continue}let x=p(w.edge.from,w.edge.to);if(x&&x[0]!==x[1]&&d.some(($)=>$.from===x[0]&&$.to===x[1]||$.from===x[1]&&$.to===x[0]))C.push({link:{from:x[0],to:x[1]},text:w.text})}let B=e==null?null:s.node[e],z={title:B?B.claim||`${B.name}: ${B.role}`:t.title,blocks:y};if(M.length)z.groups=M;if(d.length)z.links=d;if(f&&f.out.length)z.path={title:t.path.title,steps:f.out};if(g.length)z.stories=g.map(({st:w,w:x})=>({id:w.id,label:w.label,...w.title?{title:w.title}:{},...w.tone?{tone:w.tone}:{},steps:x.out}));if(C.length)z.notes=C;if(t.lanes)z.lanes=t.lanes;return z}var Pn=String.raw`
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
`,Dn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Fn=()=>`<div class="arch-key" aria-label="Key">${Dn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Nn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),In=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Pn,(s?e:document.head).append(n)};function bs(t,e,s={}){In(t);let n=e,o=null,a=[],i=null,l=s.state||{},r=l.focus??null,p=document.createElement("div");p.className="arch",t.replaceChildren(p);let d=(g)=>{if(s.onState)s.onState({...r!=null?{focus:r}:{},...g})},m=(g,u)=>{r=g,i.update(Ne(n,r),u||{}),d(u||{})},h={trail:()=>r==null?[]:[n.name,...o.chain(r).slice(0,-1).map((g)=>o.node[g].name)],here:()=>r==null?n.name:o.node[r].name,up:(g)=>{let u=o.chain(r),c=g===0?null:u[g-1];m(c,{block:u[g]})},deeper:(g)=>{let u=o.node[g];if(!u)return null;let c=r==null?o.depth[g]===1:o.parent[g]===r,b=r==null?o.depth[g]===2:o.parent[o.parent[g]]===r;if(c&&qt(u).some((y)=>qt(y).length))return`Zoom into ${u.name}`;if(b&&qt(u).length)return`Zoom into ${u.name}`;if(!c&&!b)return`Go to ${u.name}`;return null},down:(g)=>{let u=r==null?o.depth[g]===1:o.parent[g]===r,c=r==null?o.depth[g]===2:o.parent[o.parent[g]]===r;if(u)m(g,{});else if(c)m(o.parent[g],{block:g});else m(o.parent[g],{block:g})}},f=()=>{if(a=Hn(n),a.length){if(i)i.destroy(),i=null;p.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${a.length===1?"a problem":`${a.length} problems`} to fix</b><ul>${a.map((b)=>`<li>${Nn(b)}</li>`).join("")}</ul></div>`;return}if(o=Ie(n),r!=null&&!o.node[r])r=null;let g=Ne(n,r),u=Fe(g,{derived:!0});if(u.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${u.join("; ")}`);if(i){i.update(g);return}p.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Fn()}`;let c={story:l.story,block:l.block,part:l.part};if(!s.state&&n.start){if(n.start.story)c.story=n.start.story;if(n.start.node){let b=o.parent[n.start.node];if(r=b==null?null:o.parent[b],c.block=b==null?n.start.node:b,b!=null)c.part=n.start.node}}i=ps(p.querySelector(".arch-map"),Ne(n,r),{skin:"clean",nav:h,derived:!0,fill:s.fill,compact:s.compact,state:c,onState:d})};return f(),{get problems(){return a},get ready(){return i?i.ready:Promise.resolve()},update(g){n=g,f()},show(g){if(!i)return;let u=g.focus??null;if(u!==r)m(u,g);else i.show(g)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var _n={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Gn=/(^|\.)slack\.com$/i,qn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,ws=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function k(t){return String(t??"").replace(/[&<>"']/g,(e)=>_n[e])}function Bt(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function me(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function wt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function At(t){let e=wt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Kt(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let o=Math.floor(s/60),a=s%60;return a?`${o}h ${a}m`:`${o}h`}function vt(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!Gn.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function ie(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(qn.test(e))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function xs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60,a=String(o).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${a}`;return`${n}:${a}`}function Jt(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function st(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function _e(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ks(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let l=_e(i);if(l)n.set(l,i)}let o=new Set,a=t.firstChild;for(let i of Array.from(e.childNodes)){let l=_e(i),r=l?n.get(l)??null:a,d=r!==null&&!o.has(r)&&r.nodeType===i.nodeType&&r.nodeName===i.nodeName&&(Boolean(l)||!_e(r))?r:i.cloneNode(!0);if(d!==a)t.insertBefore(d,a);if(o.add(d),d.nodeType===3){if(d.textContent!==i.textContent)d.textContent=i.textContent}else if(d.nodeType===1){let m=d,h=i,f=m.tagName==="DETAILS",g=m.tagName==="INPUT"||m.tagName==="TEXTAREA";for(let u of Array.from(m.attributes)){if(f&&u.name==="open")continue;if(g&&(u.name==="value"||u.name==="checked"))continue;if(!h.hasAttribute(u.name))m.removeAttribute(u.name)}for(let u of Array.from(h.attributes)){if(f&&u.name==="open")continue;if(g&&(u.name==="value"||u.name==="checked"))continue;if(m.getAttribute(u.name)!==u.value)m.setAttribute(u.name,u.value)}if(!m.hasAttribute("data-preserve")&&!g)ks(m,h)}a=d.nextSibling}for(let i of s)if(!o.has(i))i.remove()}function ys(t,e){let s=document.createElement("template");s.innerHTML=e,ks(t,s.content)}var Kn=`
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
`.trim();var Qn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Te(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function mt(t,e,s=""){let n=vt(t);if(!n)return`<span${s?` class="${k(s)}"`:""}>${k(e)}</span>`;return`<button type="button" class="cc-link${s?` ${k(s)}`:""}" data-cc-open="${k(n)}">${k(e)}</button>`}function Z(t){let e=[],s=(o)=>{return e.push(o),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(o,a)=>s(`<code>${k(a)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(o,a,i)=>{let l=a.startsWith("https://")||a.startsWith("#/")?a:`#/item/${encodeURIComponent(a)}`;return s(mt(l,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(o,a,i)=>s(mt(a,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(o,a)=>s(mt(a,Te(a)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(o,a,i)=>s(mt(i,a))).replace(Qn,(o)=>s(mt(o,Te(o))));return n=k(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(o,a)=>e[Number(a)]??"")}function Ss(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function Ge(t,e){let s=t.map((o)=>`<th scope="col">${Z(o)}</th>`).join(""),n=e.map((o)=>{let a=Array.isArray(o)?o:o.cells,i=!Array.isArray(o)&&o.tone?` class="cc-row-tone tone-${k(o.tone)}"`:"",l=a.map((r)=>{if(typeof r==="string")return`<td>${Z(r)}</td>`;return`<td${r.tone?` class="cc-cell-tone tone-${k(r.tone)}"`:""}>${Z(r.text)}</td>`}).join("");return`<tr${i}>${l}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function ut(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let o=e[n];if(!o.trim()){n++;continue}if(o.match(/^\s*```([^\s]*)/)){let r=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))r.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${k(r.join(`
`))}</code></pre>`);continue}let i=o.match(/^(#{1,4})\s+(.+)/);if(i){let r=Math.min(6,i[1].length+2);s.push(`<h${r} class="cc-md-h">${Z(i[2])}</h${r}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(o)){s.push("<hr>"),n++;continue}if(o.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let r=Ss(o),p=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())p.push(Ss(e[n])),n++;s.push(Ge(r,p));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(o)){let r=/^\s*\d+\./.test(o),p=[];while(n<e.length&&(r?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let d=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(m,h)=>h.toLowerCase()==="x"?"✓ ":"○ ");p.push(`<li>${Z(d)}</li>`),n++}s.push(`<${r?"ol":"ul"} class="cc-list">${p.join("")}</${r?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(o)){let r=[];while(n<e.length&&/^\s*>/.test(e[n]))r.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${Z(r.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let l=[o];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))l.push(e[n]),n++;s.push(`<p>${Z(l.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var re=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Ls=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Zn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function te(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),o=n==="json"||n==="jsonc",a="",i=0;for(let r of s.matchAll(Zn)){let p=r.index??0;if(p>i)a+=k(s.slice(i,p));let d=r[0];if(d.startsWith("//")||d.startsWith("#")||d.startsWith("--"))a+=`<span class="tok-com">${k(d)}</span>`;else if(d[0]==='"'||d[0]==="'"||d[0]==="`")a+=`<span class="tok-str">${k(d)}</span>`;else if(/^\d/.test(d))a+=`<span class="tok-num">${k(d)}</span>`;else if(!o&&(Ls.has(d)||Ls.has(d.toUpperCase())&&n==="sql"))a+=`<span class="tok-kw">${k(d)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(d)&&!o)a+=`<span class="tok-type">${k(d)}</span>`;else a+=k(d);i=p+d.length}if(i<s.length)a+=k(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${k(e)}</span></div>`:""}<pre class="cc-code"><code>${a}</code></pre></div>`}function Yn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((m)=>({x:m.x,y:Number(m.y)||0,series:m.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",o=n==="area"?"area":n==="line"?"line":"bar",a=e.encoding??{},i=String(a.x?.field??"x"),l=String(a.y?.field??"y"),r=a.color?.field?String(a.color.field):void 0,d=(e.data?.values??[]).map((m)=>({x:typeof m[i]==="number"?m[i]:String(m[i]??""),y:Number(m[l])||0,series:r?String(m[r]??""):void 0}));return{chartType:o,data:d,xLabel:typeof a.x?.title==="string"?a.x.title:void 0,yLabel:typeof a.y?.title==="string"?a.y.title:void 0}}function Es(t){let{chartType:e,data:s,xLabel:n,yLabel:o}=Yn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let a=Array.from(new Set(s.map((w)=>w.series??"value"))),i=Array.from(new Set(s.map((w)=>String(w.x)))),l=Math.max(1,...s.map((w)=>w.y)),r=Math.pow(10,Math.floor(Math.log10(l)))/2,p=Math.ceil(l/r)*r,d=560,m=240,h=48,f=18,g=a.length>1?30:16,u=n?44:30,c=d-h-f,b=m-g-u,y=[];for(let w=0;w<=4;w++){let x=p*w/4,$=g+b-x/p*b;y.push(`<line x1="${h}" y1="${$}" x2="${d-f}" y2="${$}" stroke="#ecefe9"/><text x="${h-8}" y="${$+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(x)?x:x.toFixed(1)}</text>`)}let L=[],M=[],C=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let w=c/i.length,x=Math.min(w*0.72,64*a.length),$=Math.max(6,x/a.length-2);i.forEach((R,A)=>{let P=h+A*w+w/2;if(A%C===0){let W=R.length>12?`${R.slice(0,11)}…`:R;M.push(`<text x="${P}" y="${m-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(W)}</text>`)}a.forEach((W,G)=>{let q=s.find(($t)=>String($t.x)===R&&($t.series??"value")===W);if(!q)return;let K=Math.max(0,q.y)/p*b,j=P-x/2+G*($+2),X=g+b-K,xt=re[G%re.length];L.push(`<rect x="${j}" y="${X}" width="${$}" height="${K}" rx="3" fill="${xt}"><title>${k(`${R}: ${q.y}`)}</title></rect>`)})})}else{let w=(x)=>i.length===1?h+c/2:h+x/(i.length-1)*c;i.forEach((x,$)=>{if($%C===0||$===i.length-1){let R=x.length>12?`${x.slice(0,11)}…`:x;M.push(`<text x="${w($)}" y="${m-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(R)}</text>`)}}),a.forEach((x,$)=>{let R=re[$%re.length],A=i.map((W,G)=>{let q=s.find((K)=>String(K.x)===W&&(K.series??"value")===x);return q?{x:w(G),y:g+b-Math.max(0,q.y)/p*b,cat:W,val:q.y}:null}).filter((W)=>W!==null);if(!A.length)return;let P=A.map((W,G)=>`${G===0?"M":"L"}${W.x},${W.y}`).join(" ");if(e==="area"){let W=g+b,G=`${P} L${A[A.length-1].x},${W} L${A[0].x},${W} Z`;L.push(`<path d="${G}" fill="${R}" fill-opacity="0.14"/>`)}L.push(`<path d="${P}" fill="none" stroke="${R}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let W of A)L.push(`<circle cx="${W.x}" cy="${W.y}" r="3.2" fill="${R}"><title>${k(`${W.cat}: ${W.val}`)}</title></circle>`)})}let B=a.length>1?a.map((w,x)=>`<rect x="${h+x*110}" y="8" width="10" height="10" rx="2" fill="${re[x%re.length]}"/><text x="${h+x*110+14}" y="17" font-size="10.5" fill="#424e46">${k(w)}</text>`).join(""):"",z=(n?`<text x="${h+c/2}" y="${m-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${k(n)}</text>`:"")+(o?`<text x="12" y="${g+b/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${g+b/2})">${k(o)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${d} ${m}" role="img" aria-label="Chart">${B}${y.join("")}<line x1="${h}" y1="${g+b}" x2="${d-f}" y2="${g+b}" stroke="#cfd8d1"/>${L.join("")}${M.join("")}${z}</svg>`}function qe(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?ie(t.poster):null,o=n?"metadata":"auto",a=t.chapters?.length?[...t.chapters].sort((r,p)=>r.at-p.at):[],i=a.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${k(e)}">${a.map((r,p)=>`<button type="button" class="cc-chapter${p===0?" on":""}" data-cc-seek="${k(e)}" data-cc-at="${k(r.at)}" aria-pressed="${p===0?"true":"false"}"><time>${k(xs(r.at))}</time><span>${k(r.label)}</span></button>`).join("")}</nav>`:"",l=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${k(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${o}" src="${k(s)}"${n?` poster="${k(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${k(t.alt)}"`:""} data-key="vid-${k(e)}" data-cc-video="${k(e)}" data-preserve></video></div>${i}${l}</figure>`}function ce(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${k(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${k(s)}" data-cc-zoom-alt="${k(t.alt)}"${t.caption?` data-cc-zoom-caption="${k(t.caption)}"`:""} aria-label="Inspect image: ${k(t.alt)}"><img class="cc-image" src="${k(s)}" alt="${k(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function Rs(t,e){return qe(t,e)}function Ts(t,e){return ce(t,e)}function Bs(t){return`<div class="cc-prose">${ut(t.text)}</div>`}function As(t,e,s){if("beats"in t){if(!t.beats.length)return"";let o=Math.min(Math.max(0,s),t.beats.length-1),a=t.beats[o],i=t.beats.map((p,d)=>`<button type="button" class="cc-step-btn${d===o?" on":d<o?" seen":""}" data-cc-step="${k(e)}" data-index="${d}" aria-current="${d===o?"step":"false"}"><span class="cc-step-n">${d+1}</span><span>${k(p.label)}</span></button>`).join(""),l=o>0?`<button type="button" class="cc-btn ghost" data-cc-step="${k(e)}" data-index="${o-1}">‹ Back</button>`:"<span></span>",r=o<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${k(e)}" data-index="${o+1}">Next: ${k(t.beats[o+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${k(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${ut(a.text)}</div></div><div class="cc-step-foot">${l}${r}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${k(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((o)=>`<blockquote class="cc-quote">${Z(o)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${Z(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${Z(t.matters)}</p></div>${n}</div>`}function Os(t){let e=k(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${k(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${ut(t.text)}</div></div>`}function zs(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${k(t.title||"Risk to weigh")}</strong><div class="cc-prose">${ut(t.text)}</div></div></div>`}function js(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?te(s.code,s.language??""):"",o=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let l=i.match(/^([+-])\s+/);return`<li class="${l?l[1]==="+"?"plus":"minus":""}">${Z(l?i.slice(l[0].length):i)}</li>`}).join("")}</ul>`:"",a=s.consequence?`<p class="cc-compare-text">${Z(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${k(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${a}${n}${o}</article>`}).join("")}</div>`}function Cs(t,e,s,n){let o=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${o}"><span class="cc-eyebrow">${k(e)}</span><div class="cc-prose">${ut(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${o}"><span class="cc-eyebrow">${k(t.label??e)}</span>${ce(t,s)}</div>`}function Ws(t,e="ba"){let s=`<div class="cc-ba">${Cs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${Cs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${Z(t.caption)}</figcaption></figure>`}function Hs(t){return Ge(t.columns,t.rows)}function Ps(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,o)=>{let a=n.label===t.recommended,i=a?'<span class="cc-rec">Recommended</span>':"",l=n.detail?`<span class="cc-opt-detail">${Z(n.detail)}</span>`:"",r=n.cost?`<span class="cc-opt-cost">${Z(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${a?" recommended":""}" data-cc-answer="${k(t.card)}" data-cc-label="${k(n.label)}" data-key-idx="${o+1}"><span class="cc-choice-top"><strong>${k(n.label)}</strong><kbd>${o+1}</kbd></span>${i}${l}${r}</button>`;return`<div class="cc-choice static${a?" recommended":""}"><span class="cc-choice-top"><strong>${k(n.label)}</strong></span>${i}${l}${r}</div>`}).join("")}</div>`}function Ds(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((a)=>{let i=st(a.state),l=a.state==="skipped"||a.state==="stopped"?" inactive":"",r=a.label?`<strong class="cc-status-item-label">${Z(a.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${l}" data-state="${k(a.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${k(a.state)}</span><div class="cc-status-item-body">${r}<span>${Z(a.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=st(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${k(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${k(e)}</strong><span>${Z(t.text??"")}</span></p>`}var Xn=8,Fs=3;function ge(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Ns(t){return t.toLowerCase()==="skipped"}function Is(t){return ge(t)||Ns(t)}function _s(t){return st(t)==="good"||Is(t)}function Jn(t){return wt(t.finished)??wt(t.started)??wt(t.queued)}function be(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ke(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${At(t)}`}function Gs(t,e){let n=2*Math.PI*20,o=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${k(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${o.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function le(t,e,s,n,o,a){let i=st(t.state),l=wt(t.queued),r=wt(t.started),p=wt(t.finished),d=i==="working",m=_s(t.state),h=r??(m?p??l??e:l??e),f=p??(d?n:r??h),g=Math.max(e,Math.min(e+s,h)),u=Math.max(g,Math.min(e+s,f)),c=(g-e)/s*100,b=Math.max(2,(u-g)/s*100),y=Math.max(0,f-h),L=m?r!=null&&p!=null?Kt(Math.max(0,p-r)):"":r!=null?Kt(y):"queued",M="";if(l!=null&&r!=null&&r>l){let j=Math.max(e,l),X=(j-e)/s*100,xt=Math.max(1,(g-j)/s*100);M=`<span class="cc-task-qbar" style="left:${X.toFixed(2)}%;width:${xt.toFixed(2)}%" title="Queued ${k(Kt(r-l))}"></span>`}let C=vt(t.href),B=C?`<button type="button" class="cc-link cc-task-title" data-cc-open="${k(C)}">${k(t.title)}</button>`:`<span class="cc-task-title">${k(t.title)}</span>`,z=o?`<span class="cc-task-role">${k(t.role)}</span>`:"",w=t.dollars!=null&&t.dollars>0?me(t.dollars):"",x=[L,w].filter(Boolean).join(" · "),$=x?`<span class="cc-task-mobile-meta">${k(x)}</span>`:"",R='<span class="cc-muted">—</span>';if(t.record){let j=vt(t.record.url??t.record.href),X=t.record.kind?`<em class="cc-rec-kind">${k(t.record.kind)}</em>`:"";R=j?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${k(j)}">${X}<span>${k(t.record.title)}</span></button>`:`<span class="cc-task-rec">${X}<span>${k(t.record.title)}</span></span>`}let A=t.reason||t.progress,P=A?`<div class="cc-task-note tone-${i}">${k(A)}</div>`:"",W=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${k(t.id)}"><summary>${Bt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((j)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${k(j.role)}</strong><span>${k(j.reason??j.status)}</span></li>`).join("")}</ul></details>`:"",G=(j)=>a?Ke(j):At(j),q=r!=null?p!=null?a&&be(r)===be(p)?`${Ke(r)}–${At(p)}`:`${G(r)}–${G(p)}`:m?G(r):`${G(r)}–now`:!m&&l!=null?`queued ${G(l)}`:"",K=q&&L?`${q} (${L})`:q||L;return`<div class="cc-task-row" data-key="task-${k(t.id)}" data-state="${k(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${B}
      </div>
      <div class="cc-task-sub">
        ${z}
        <span class="cc-state-pill tone-${i}">${k(t.state)}</span>
        ${$}
      </div>
      ${P}
      ${W}
    </div>
    <div class="cc-task-bar-col"${K?` title="${k(K)}"`:""}>
      <div class="cc-task-track">
        ${M}
        <span class="cc-task-bar tone-${i}${d?" live":""}" style="left:${c.toFixed(2)}%;width:${b.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${k(L)}</span>
    </div>
    <div class="cc-task-cost">${k(w)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${R}</div>
  </div>`}function to(t){let e=t.filter((h)=>st(h.state)==="good").length,s=t.filter((h)=>st(h.state)==="working").length,n=t.filter((h)=>st(h.state)==="todo").length,o=t.filter((h)=>st(h.state)==="warn").length,a=t.filter((h)=>h.state==="blocked").length,i=t.filter((h)=>h.state==="failed").length,l=t.filter((h)=>Ns(h.state)).length,r=t.filter((h)=>ge(h.state)).length,p=t.length-r-l,d=[];if(s)d.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)d.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(o)d.push(`<span class="cc-stat tone-warn"><strong>${o}</strong><small>waiting</small></span>`);if(a)d.push(`<span class="cc-stat tone-bad"><strong>${a}</strong><small>blocked</small></span>`);if(i)d.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(l)d.push(`<span class="cc-stat tone-plain"><strong>${l}</strong><small>skipped</small></span>`);if(r)d.push(`<span class="cc-stat tone-plain"><strong>${r}</strong><small>stopped</small></span>`);let m=t.map((h)=>{let f=st(h.state),g=Is(h.state)?" inactive":"",u=vt(h.href),c=u?mt(u,h.title,"cc-link"):`<span class="cc-checklist-title">${Z(h.title)}</span>`,b=h.role?`<span class="cc-role">${k(h.role)}</span>`:"",y=h.detail?`<p class="cc-checklist-detail">${Z(h.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${f}${g}" data-state="${k(h.state)}"><span class="cc-dot tone-${f}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${c}${b}</div>${y}</div><span class="cc-state-pill tone-${f}">${k(h.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${Gs(e,p)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${p}</strong><small>tasks done</small></span>
        ${d.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${m}</ul>
  </div>`}function qs(t,e,s){if(!e.length&&t.tasks?.length)return to(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((x)=>st(x.state)==="good").length,o=e.filter((x)=>st(x.state)==="working").length,a=e.filter((x)=>st(x.state)==="warn").length,i=e.filter((x)=>st(x.state)==="bad").length,l=e.filter((x)=>ge(x.state)).length,r=e.length-l,p=e.reduce((x,$)=>x+($.dollars??0),0),d=[],m=[];for(let x of e){let $=wt(x.queued),R=wt(x.started),A=wt(x.finished);if($!=null)d.push($);if(R!=null)d.push(R);if(A!=null)m.push(A);else if(st(x.state)==="working")m.push(s);else if(R!=null)m.push(R)}let h=d.length?Math.min(...d):s-60000,f=m.length?Math.max(...m):s,g=Math.max(60000,f-h),u=h+g,c=be(h)!==be(u),b=null,y=null,L=[0,0.333,0.666,1].map((x,$)=>{let R=h+g*x,A;if($===3&&o>0&&Math.abs(u-s)<5000)A="now";else if(c){let W=be(R);if(W!==b)b=W,A=Ke(R);else A=At(R)}else A=At(R);let P=A===y?"":A;return y=A,`<span>${k(P)}</span>`}),M=[`<span class="cc-stat"><strong>${k(me(p))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${k(Kt(u-h))}</strong><small>elapsed</small></span>`,o?`<span class="cc-stat tone-working"><strong>${o}</strong><small>working</small></span>`:"",a?`<span class="cc-stat tone-warn"><strong>${a}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",l?`<span class="cc-stat tone-plain"><strong>${l}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),C=Array.from(new Set(e.map((x)=>x.role))),B=(t.groupByRole??!0)&&C.length>1,z=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${L.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,w;if(e.length<=Xn)if(B)w=C.map((x)=>{let $=e.filter((W)=>W.role===x),R=$.filter((W)=>st(W.state)==="good").length,A=$.filter((W)=>!ge(W.state)).length,P=$.map((W)=>le(W,h,g,s,!1,c)).join("");return`<div class="cc-swimlane" data-key="lane-${k(x)}"><div class="cc-swimlane-head"><strong>${k(x)}</strong><span>${R}/${A} done</span></div>${P}</div>`}).join("");else w=e.map((x)=>le(x,h,g,s,!0,c)).join("");else{let x=[],$=[];for(let P of e)if(_s(P.state))$.push(P);else x.push(P);let R="";if(x.length)if(B)R=C.filter((P)=>x.some((W)=>W.role===P)).map((P)=>{let W=e.filter((j)=>j.role===P),G=W.filter((j)=>st(j.state)==="good").length,q=W.filter((j)=>!ge(j.state)).length,K=x.filter((j)=>j.role===P).map((j)=>le(j,h,g,s,!1,c)).join("");return`<div class="cc-swimlane" data-key="lane-${k(P)}"><div class="cc-swimlane-head"><strong>${k(P)}</strong><span>${G}/${q} done</span></div>${K}</div>`}).join("");else R=x.map((P)=>le(P,h,g,s,!0,c)).join("");let A="";if($.length){let P=$.map((j,X)=>({task:j,idx:X,at:Jn(j)})).sort((j,X)=>{if(j.at!=null&&X.at!=null){if(j.at!==X.at)return X.at-j.at}else if(j.at!=null)return-1;else if(X.at!=null)return 1;return j.idx-X.idx}).map((j)=>j.task),W=P.slice(0,Fs).map((j)=>le(j,h,g,s,!0,c)).join(""),G=P.slice(Fs),q=G.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${G.length} more finished</summary><div class="cc-tasks-more-rows">${G.map((j)=>le(j,h,g,s,!0,c)).join("")}</div></details>`:"";A=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${x.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",l?`${l} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${W}${q}</div>`}w=`${R}${A}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${Gs(n,r)}<div class="cc-tasks-stats">${M}</div></div>
    ${z}
    <div class="cc-tasks-body">${w}</div>
  </div>`}function we(t,e,s){let n=`cc-card-${Jt(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function eo(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function so(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function Vt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Ks(t){let e=Vt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function no(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function oo(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Vs(t,e){if(!e.length)return"";let s=[...e].sort((a,i)=>Ks(a.state)-Ks(i.state)),n=s.map((a)=>{let i=Vt(a.state),l=a.url?mt(a.url,a.name):`<span>${k(a.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${l}</span><span class="cc-state-pill tone-${i}">${k(a.state)}</span></li>`}).join(""),o=s.some((a)=>Vt(a.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${k(t)}"${o?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function ao(t,e,s){if(!e)return"";if(typeof e==="string"){let r={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[p,d]=r[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${d}">${k(p)}</span>`),""}if(oo(e)){let r=e.items??[],p=e.total??r.length,d=e.passed??r.filter((u)=>Vt(u.state)==="good"||["skipped","neutral"].includes(u.state.toLowerCase())).length,m=e.failed??r.filter((u)=>Vt(u.state)==="bad").length,h=e.pending??r.filter((u)=>Vt(u.state)==="warn").length,f=m>0||e.state==="fail"?"bad":h>0||e.state==="pending"?"warn":p>0||e.state==="pass"?"good":"plain",g;if(p>0){let u=m>0?` · ${m} failed`:h>0?` · ${h} running`:"";g=`${d}/${p} checks${u}`}else{let u={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};g=e.state&&u[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${f}">${k(g)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${k(e.failing.join(", "))}</span>`);return Vs(t,r)}let n=Object.entries(e);if(!n.length)return"";let o=n.map(([r,p])=>({name:r,state:String(p)})),a=o.filter((r)=>Vt(r.state)==="good"||["skipped","neutral"].includes(r.state.toLowerCase())).length,l=o.some((r)=>Vt(r.state)==="bad")?"bad":a===o.length?"good":"warn";return s.push(`<span class="cc-fact tone-${l}">${a}/${o.length} checks</span>`),Vs(t,o)}function io(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,o]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${k(n)}</span>`);return}if(t.decision){let[n,o]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${k(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${Z(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let o=no(n.state),a=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${o}">${k(n.author)} · ${k(a)}</span>`)}}function Ce(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Us(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Qs(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function ro(t,e){if(!t.media?.length)return"";let s=t.media.filter((a)=>a.kind==="video"),n=t.media.filter((a)=>a.kind==="image"),o=[];if(s.length){let a=s.map((i,l)=>qe(i,`${e}-vid-${l}`)).join("");o.push(`<div class="cc-pr-videos">${a}</div>`)}if(n.length){let a=n.map((i,l)=>ce(i,`${e}-img-${l}`)).join("");o.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${a}</div>`)}if(!o.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${o.join("")}</section>`}function co(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((o,a)=>{let i=`${s}-diag-${a}`,l=o.title?`<span class="cc-eyebrow">${k(o.title)}</span>`:"",r=o.caption?`<figcaption>${Z(o.caption)}</figcaption>`:"";if(o.arch)return e?.archMounts.push({key:i,doc:o.arch}),`<div class="cc-pr-diagram">${l}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${k(i)}" data-preserve data-cc-arch-key="${k(i)}"></div>${r}</figure></div>`;let p=o.format??"mermaid";return e?.visualMounts?.push({key:i,format:p,source:o.source??""}),`<div class="cc-pr-diagram">${l}<figure class="cc-visual" data-cc-visual="${k(p)}" data-cc-visual-key="${k(i)}">${te(o.source??"",p)}${r}</figure></div>`}).join("")}</section>`}var lo=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function ho(t){let e=t.sections;if(!e)return"";let s=[];for(let[o,a]of lo){let i=e[o];if(!i||!i.trim())continue;let l=o==="stored_data"?" highlight-warn":o==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${l}" data-pr-body="${k(o)}"><span class="cc-eyebrow">${k(a)}</span><div class="cc-prose">${ut(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${k(t.id)}"><summary>Full description</summary><div class="cc-prose">${ut(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${ut(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function po(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Qs(e),n=e.items??[],o=n.length?`<ol class="cc-stack-list">${n.map((l,r)=>{let p=l.key??(l.number!=null?`#${l.number}`:""),d=l.url??l.href,m=p?d?mt(d,p):`<strong>${k(p)}</strong>`:"",h=l.title?`<span class="cc-stack-title">${k(l.title)}</span>`:"",f=l.head?`<code class="cc-head">${k(l.head.slice(0,7))}</code>`:"",g=l.status?`<span class="cc-state-pill tone-${st(l.status)}">${k(l.status)}</span>`:"";return`<li class="cc-stack-item${l.current?" current":""}"${l.current?' aria-current="step"':""}><span class="cc-stack-idx">${r+1}</span><span class="cc-stack-main">${m}${h}</span><span class="cc-stack-meta">${f}${g}</span></li>`}).join("")}</ol>`:"",a="";if(e.decides&&n.length){let l=n.filter((r)=>!r.current);if(l.length){let r=l.map((p)=>{let d=p.key??(p.number!=null?`#${p.number}`:p.title??"");return p.head?`${d} at ${p.head.slice(0,7)}`:d}).join(", ");a=`<p class="cc-stack-decides">One tap also decides ${k(r)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${k(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${k(s||"Stack")}</span></div>${i}${o}${a}</section>`}function Zs(t){return`<details class="cc-fold-inline" data-key="ask-${k(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${k(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function uo(t){let e=t.card??t.id,s=t.options.map(eo),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${Z(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${Z(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${ut(t.body)}</div>`:"",o=t.facts?.length?`<div class="cc-facts">${t.facts.map((p)=>`<span class="cc-fact">${k(p.label)}: ${Z(p.value)}</span>`).join("")}</div>`:"",a=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${k(t.answered.label)}</strong>${t.answered.at?` · ${k(At(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),l=`<div class="cc-choices">${s.map((p,d)=>{let m=p.label===t.recommended;return`<button type="button" class="cc-choice${m?" recommended":""}" data-cc-answer="${k(e)}" data-cc-label="${k(p.label)}" data-key-idx="${d+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${k(p.label)}</strong><kbd>${d+1}</kbd></span>${m?'<span class="cc-rec">Recommended</span>':""}${p.detail?`<span class="cc-opt-detail">${Z(p.detail)}</span>`:""}${p.cost?`<span class="cc-opt-cost">${Z(p.cost)}</span>`:""}</button>`}).join("")}</div>`,r=t.href?mt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${k(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${r}</div>
    <h3 class="cc-card-title">${k(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${Z(t.why)}</p>`:""}
    ${n}
    ${o}
    ${l}
    ${a}
    ${Zs(e)}
  </article>`}function fo(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((o)=>Boolean(o&&o.trim().toLowerCase()===s))}function Ys(t,e,s="pr"){let n=t.card??t.id,o=t.options??[],a=t.key??Ce(t.repo,t.number)??t.id,i=t.url??Us(t.repo,t.number)??t.href,l=t.status?`<span class="cc-state-pill tone-${so(t.tone,st(t.status))}">${k(t.status)}</span>`:"",r=Qs(t.stack),p=r?`<span class="cc-pill">${k(r)}</span>`:"",d=[];if(t.branch&&t.base)d.push(`<code class="cc-pr-ref">${k(t.branch)} → ${k(t.base)}</code>`);else if(t.base)d.push(`<code class="cc-pr-ref">→ ${k(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)d.push(`<span class="cc-df-count"><b class="add">+${k(t.additions??0)}</b> <b class="del">−${k(t.deletions??0)}</b></span>`);if(t.head)d.push(`<code class="cc-head">${k(t.head.slice(0,7))}</code>`);let m=[];if(t.author)m.push(`<span class="cc-muted">by ${k(t.author)}</span>`);if(t.labels?.length)for(let X of t.labels)m.push(`<span class="cc-pill">${k(X)}</span>`);let h=m.length?`<div class="cc-pr-meta">${m.join("")}</div>`:"",f=t.headline??t.title,g=t.headline&&t.title&&t.headline!==t.title&&!fo(t,a)?`<p class="cc-card-why">${k(t.title)}</p>`:"",u=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${Z(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${Z(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${Z(t.lead.downstream)}</p></div>`:""}</div>`:"",c=[];if(t.risk)c.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${ut(t.risk)}</div></div>`);if(t.blocker)c.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${ut(t.blocker)}</div></div>`);let b=c.length?`<div class="cc-pr-alerts">${c.join("")}</div>`:"",y=[],L=ao(t.id,t.checks,y);io(t.review,y);let M=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(M!=null)y.push(`<span class="cc-fact">${k(Bt(M,"file"))}</span>`);let C=y.length?`<div class="cc-facts">${y.join("")}</div>`:"",B=ro(t,`${s}-${t.id}`),z=co(t,e,`${s}-${t.id}`),w=ho(t),x=po(t),$=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${k(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((X)=>`<li><code>${k(X)}</code></li>`).join("")}</ul></details>`:"",R=new Set(t.carried??[]),A=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!R.has(t.askedHead)),P=t.answered?.head,W=Boolean(t.answered&&!t.answered.error&&P&&t.head&&P!==t.head&&!R.has(P)),G=A?`<p class="cc-pr-stale">Asked at <code>${k(t.askedHead.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:W?`<p class="cc-pr-stale">Decided at <code>${k(P.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:"",q=Boolean(t.answered&&!t.answered.error&&!W),K=o.length?`<div class="cc-pr-picks">${o.map((X)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(X)?" primary":""}" data-cc-answer="${k(n)}" data-cc-label="${k(X)}"${t.head?` data-cc-head="${k(t.head)}"`:""}${q?" disabled":""}><span>${k(X)}</span></button>`}).join("")}</div>`:"",j=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${k(t.answered.label)}</strong>${P?` · <code>${k(P.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${k(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?mt(i,a):k(a)}</span>${l}${p}</div>
      ${d.length?`<div class="cc-pr-top-right">${d.join("")}</div>`:""}
    </div>
    ${h}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${k(f)}</h3>${g}</div>
    ${u}
    ${b}
    ${C}
    ${L}
    ${B}
    ${z}
    ${w}
    ${x}
    ${$}
    ${G}
    ${t.refused?`<p class="cc-error">${k(t.refused)}</p>`:""}
    ${K}
    ${j}
    ${t.card||o.length?Zs(n):""}
  </article>`}function Ve(t){let e=st(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=vt(t.href??`#/item/${encodeURIComponent(t.id)}`),o=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${k(n)}"><span class="cc-dot tone-${e}"></span><span>${Z(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${Z(t.title)}</span></span>`,a=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${k(t.id)}"><summary>${Bt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((l)=>`<li><span class="cc-dot tone-bad"></span><strong>${k(l.role)}</strong><span>${k(l.reason??l.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${k(t.id)}"><summary>Full brief</summary><div class="cc-prose">${ut(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${k(t.id)}">
    <div class="cc-work-row-head">${o}<span class="cc-state-pill tone-${e}">${k(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${k(s)}</p>`:""}
    ${a}
    ${i}
  </div>`}function Xs(t,e,s,n,o,a=null,i){let l=t.items?.length?new Set(t.items):null,r=s.filter((u)=>!l||l.has(u.id)||Boolean(a&&u.card&&l.has(u.card))),p=n.filter((u)=>!l||l.has(u.id)||l.has(u.key??"")||Boolean(a&&u.card&&l.has(u.card))),d=a?r.map((u,c)=>we(a,`${e}:cards:decision:${u.id}:${c}`,{...u,kind:"decision",card:u.card??u.id,blockKind:"cards"})):r.map(uo),m=a?p.map((u,c)=>we(a,`${e}:cards:pr:${u.id}:${c}`,{...u,kind:"pr",card:u.card??u.id,blockKind:"cards"})):p.map((u,c)=>Ys(u,i,`${e}:pr:${c}`)),h=new Set([...s.map((u)=>u.id),...n.map((u)=>u.id)]),f=o.filter((u)=>!h.has(u.id)&&(!l||l.has(u.id))).map(Ve),g=[...d,...m,...f];if(!g.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${g.join("")}</div>`}function Ue(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function mo(t,e){let s=t.change??t.key??Ce(t.repo,t.number),n=e.find((d)=>s!=null&&(d.id===s||d.key===s)||t.repo!=null&&t.number!=null&&d.repo===t.repo&&d.number===t.number);if(!n&&!Ue(t))return null;let o=n?.repo??t.repo,a=n?.number??t.number,i=n?.key??t.key??Ce(o,a)??t.change,l=n?.id??t.id??i??"pr",r=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,p=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:l,key:i,repo:o,number:a,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??l,headline:n?.headline??t.headline,url:n?.url??t.url??Us(o,a),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:r,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:p,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Js(t,e,s,n=null,o){let a=mo(t,s),i=t.change??t.key??Ce(t.repo,t.number)??"change";if(n){let l=a?{...a,kind:"pr",card:a.card??a.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return we(n,`${e}:change:${l.id}`,l)}if(!a)return`<p class="cc-empty">Change ${k(i)} is not in the live rows.</p>`;return Ys(a,o,e)}function tn(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ve).join("")}</div>`}function en(t,e){if(t.steps?.length){let a=new Map(e.map((r)=>[r.id,r])),i=t.steps.map((r)=>{let p=r.items??r.orders??[];if(p.length){let g=p.map((y)=>a.get(y)).filter((y)=>Boolean(y)),u=g.filter((y)=>st(y.status)==="good").length,c=g.length||p.length,b=g.some((y)=>st(y.status)==="bad");return{label:r.label,total:c,done:u,bad:b,pct:c?Math.round(u/c*100):0,sub:`${u} of ${c}`,state:void 0}}if(r.total!=null&&r.total>0){let g=r.done!=null?Math.min(r.done,r.total):r.state&&st(r.state)==="good"?r.total:0,u=r.state?st(r.state)==="bad":!1;return{label:r.label,total:r.total,done:g,bad:u,pct:Math.round(g/r.total*100),sub:r.text??`${g} of ${r.total}`,state:r.state}}let d=r.state??"todo",m=st(d),h=m==="good"?1:0,f=m==="good"||m==="bad"?100:m==="working"?50:0;return{label:r.label,total:1,done:h,bad:m==="bad",pct:f,sub:r.text??d,state:d}}),l=i.findIndex((r)=>r.done<r.total);return`<ol class="cc-progress-steps">${i.map((r,p)=>{let d=r.state?st(r.state):null,m=d==="good"||r.done===r.total&&r.total>0&&!r.bad?"done":r.bad?"bad":d==="working"?"now":d==="warn"?"warn":d==="todo"?"todo":d==="plain"?"muted":!r.state&&p===l?"now":"",h=r.state?` data-state="${k(r.state)}"`:"";return`<li class="${m}"${h}><i style="--done:${r.pct}%"></i><strong>${Z(r.label)}</strong><small>${Z(r.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((a)=>t.items.includes(a.id)):e,n=s.filter((a)=>st(a.status)==="good").length,o=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${o.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ve).join("")}</div>
  </div>`}function sn(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((l,r)=>{let p=l.state?st(l.state):"plain",d=l.state==="skipped"||l.state==="stopped"?" inactive":"",m=l.state?` data-state="${k(l.state)}"`:"",h=l.state?`<span class="cc-state-pill tone-${p}">${k(l.state)}</span>`:"",f=l.text?`<div class="cc-prose">${ut(l.text)}</div>`:"",g=l.image?`<div class="cc-howto-media">${ce(l.image,`${s}-step-${r}`)}</div>`:"";return`<li class="cc-howto-step tone-${p}${d}"${m}><span class="cc-howto-num tone-${p}" aria-hidden="true">${r+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${Z(l.label)}</strong>${h}</div>${f}${g}</div></li>`}).join("")}</ol>`;let o=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let r=(i.items??i.orders??[]).map((f)=>o.get(f)??{id:f,title:f,status:"working"}),p=r.filter((f)=>st(f.status)==="good").length,d=r.length?Math.round(p/r.length*100):0,m=p===r.length&&r.length>0?"good":r.some((f)=>st(f.status)==="bad")?"bad":p>0?"warn":"plain",h=r.map((f)=>{let g=st(f.status),u=f.href??`#/item/${encodeURIComponent(f.id)}`;return`<li>${mt(u,f.title)}<span class="cc-state-pill tone-${g}">${k(f.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${m}"><div class="cc-path-head"><strong>${k(i.label)}</strong><span>${p} of ${r.length} done</span><i style="--done:${d}%"></i></div><ul>${h}</ul></li>`}).join("")}</ol>`}var go={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},bo={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},wo=/^(\d{4})-(\d{2})-(\d{2})$/;function on(t){if(typeof t!=="string")return null;let e=t.trim().match(wo);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function xo(t,e,s){let n=on(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let o=wt(t);if(o==null)return String(t);if(e)return`${new Date(o).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${At(o)}`;return At(o)}function an(t,e){let n=(!e.length&&t.events?.length?t.events.map((p,d)=>({id:`ev-${d}`,at:p.at,kind:p.kind??"",text:p.text,detail:p.detail,tone:p.tone,url:p.url,href:p.href})):e.map((p)=>({id:p.id,at:p.at,kind:p.kind,text:p.text,detail:p.detail,tone:void 0,url:p.url,href:p.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let o=new Set,a=new Set;for(let p of n){let d=on(p.at);if(d!=null){let h=new Date(d);o.add(`${h.getUTCFullYear()}-${h.getUTCMonth()}-${h.getUTCDate()}`),a.add(h.getUTCFullYear());continue}let m=wt(p.at);if(m!=null){let h=new Date(m);o.add(`${h.getFullYear()}-${h.getMonth()}-${h.getDate()}`),a.add(h.getFullYear())}}let i=o.size>1,l=a.size>1;return`<ol class="cc-timeline">${n.map((p,d)=>{let m=p.id??`${p.at}:${p.kind}:${d}`,h=p.kind?go[p.kind]??p.kind:"",f=vt(p.href??p.url),g=f?mt(f,p.text):Z(p.text),u=p.tone?` class="tone-${k(p.tone)}"`:"",c=h?`<strong>${k(h)}</strong> `:"",b=p.detail?`<span class="cc-muted">${Z(p.detail)}</span> `:"";return`<li data-key="mom-${k(m)}"${u}><time>${k(xo(p.at,i,l))}</time><p>${c}${b}${g}</p></li>`}).join("")}</ol>`}function Ze(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,o=s.mine?" mine":s.bot?" bot":"",a=s.url?` ${mt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Ze(e.get(s.id)??[],e);return`<div class="cc-df-note${o}"><strong>${k(n)}</strong>${a}<div class="cc-prose">${ut(s.body)}</div>${i}</div>`}).join("")}function ko(t,e,s,n){let o=e.filter((d)=>d.path===t.path&&!d.reply_to),a=new Map;for(let d of o)if(d.line!=null){let m=`${d.side??"RIGHT"}:${d.line}`,h=a.get(m)??[];h.push(d),a.set(m,h)}let i=o.filter((d)=>d.line==null),l=o.some((d)=>d.bot||d.mine),r=bo[t.status??"modified"]??t.status??"",p=(t.hunks??[]).map((d)=>{let m=d.lines.map((h)=>{let f=[...h.new!=null?a.get(`RIGHT:${h.new}`)??[]:[],...h.old!=null?a.get(`LEFT:${h.old}`)??[]:[]],g=h.kind==="add"?"+":h.kind==="del"?"−":" ",u=f.length?`<tr class="cc-df-notes"><td colspan="3">${Ze(f,s)}</td></tr>`:"";return`<tr class="cc-df-${k(h.kind)}"><td class="cc-df-n">${k(h.old??"")}</td><td class="cc-df-n">${k(h.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${g}</span>${k(h.text)}</td></tr>${u}`}).join("");return`<div class="cc-df-hunk">${d.why?`<p class="cc-df-why"><strong>Why:</strong> ${Z(d.why)}</p>`:""}<div class="cc-df-sec">Line ${k(d.new)}${d.section?` · ${k(d.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${m}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${k(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${r?`<em>${k(r)}</em> `:""}${k(t.path)}${t.was?` <small>from ${k(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${k(t.added)}</b> <b class="del">−${k(t.removed)}</b>${o.length?` <span class="cc-pill${l?" warn":""}">${Bt(o.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Ze(i,s)}</div>`:""}
    ${p||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function rn(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let o=n.comments??[],a=new Map;for(let f of o){if(!f.reply_to)continue;let g=a.get(f.reply_to)??[];g.push(f),a.set(f.reply_to,g)}let i=n.files.reduce((f,g)=>f+(Number(g.added)||0),0),l=n.files.reduce((f,g)=>f+(Number(g.removed)||0),0),r=Number(n.more)||0,p=n.files.findIndex((f)=>o.some((g)=>g.path===f.path)),d=p>=0?p:0,m=`<div class="cc-df-head">${n.title?`<strong>${k(n.title)}</strong>`:""}<span>${Bt(n.files.length+r,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${l}</b></span></div>`,h=n.files.map((f,g)=>ko(f,o,a,g===d)).join("");return`<div class="cc-df" data-key="diff-${k(n.id)}">${m}${h}${r?`<p class="cc-muted">${Bt(r,"more file")} not shown.</p>`:""}</div>`}).join("")}var nn=96,Qe=1200,yo={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},vo=["path","file_path","command","pattern","query","url","prompt","title"];function xe(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=nn)return e;return`${e.slice(0,nn-1)}…`}function $o(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function Mo(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function So(t){if(t.description?.trim())return xe(t.description);let e=$o(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return xe(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let r of vo){let p=e[r];if(typeof p==="string"&&p.trim()){n=p.trim();break}}let o=Mo(t.tool),a=yo[o],i=n?xe(n):"";if(a)return i?`${a[0]} ${i}`:a[1];let l=o?`${o[0].toUpperCase()}${o.slice(1)}`:t.tool;return i?`${l}: ${i}`:l}function Lo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return xe(s);return t.reason?xe(t.reason):""}function Eo(t){if(t.length<=Qe)return t;return`${t.slice(0,Qe)}
… (${t.length-Qe} more chars truncated)`}function Ro(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Kt(t)}function To(t){let e=t.at!=null?At(t.at):"",s=t.duration_ms!=null?Ro(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Co(t,e){let s=t.run?e.find((o)=>o.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function cn(t,e,s,n,o){let a=Co(t,e);if(!a)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=st(a.status),l=wt(a.started),r=wt(a.finished),p=i==="working",d=l!=null&&(r!=null||p)?Kt((r??s)-l):null,m=a.role.toLowerCase()==="job",h;if(a.result&&m){let w=Lo(a),x=a.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,$=w&&w.toLowerCase()!==a.status.toLowerCase()?`<span>${k(w)}</span>`:"";h=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(a.status)}</strong>${$}</p><details class="cc-fold-inline cc-run-output" data-key="output-${k(a.id)}"><summary>Output <span class="cc-pill">${Bt(x,"line")}</span></summary><pre class="cc-pre"><code>${k(a.result)}</code></pre></details></section>`}else if(a.result)h=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${k(a.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${ut(a.result)}</div></details></section>`;else h=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(a.status)}</strong>${a.progress||a.reason?`<span>${k(a.progress??a.reason)}</span>`:""}</p></section>`;let f=a.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${a.produced.map((w,x)=>{let $=vt(w.href),R=vt(w.url),A=$??R,P=A?mt(A,w.title):`<strong>${k(w.title)}</strong>`,W=R?Te(R):"",G=R&&($||W&&W!==w.title)?mt(R,W,"cc-subtle-link"):"",q=w.body?`<details class="cc-fold-inline" data-key="prod-${k(a.id)}-${x}"><summary>Read record</summary><div class="cc-prose">${ut(w.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${k(a.id)}-${x}"><div class="cc-produced-head">${w.kind?`<span class="cc-pill">${k(w.kind)}</span>`:""}${P}${G}${w.path?`<code class="cc-path-code">${k(w.path)}</code>`:""}</div>${q}</div>`}).join("")}</div></section>`:"",g=n.get(a.id),u=g&&(g.status==="loaded"||g.steps.length>0)?g.steps:a.steps,c=Boolean(u?.length||g||a.has_steps===!0||a.step_count!=null&&a.step_count>0||o&&a.has_steps!==!1),b="";if(c){let w=g?.status==="loaded"||Boolean(a.steps?.length)?"1":g?.status==="loading"?"loading":"0",x=u?.length??(a.step_count!=null?Number(a.step_count)||0:void 0),$;if(g?.status==="error"&&!g.steps.length)$=`<p class="cc-error">${k(g.error??"Failed to load tool calls.")}</p>`;else if(g?.status==="loading"&&!g.steps.length)$='<p class="cc-muted">Loading tool calls…</p>';else if(u!=null)if(!u.length)$=p?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let A=u.map((G,q)=>{let K=G.ok!==!1,j=So(G),X=To(G),xt=K?"":'<span class="cc-step-status tone-bad">failed</span>',$t=`<span class="cc-dot tone-${K?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${k(j)}</span>${xt}${X?`<span class="cc-step-meta">${k(X)}</span>`:""}`,kt=`rstep-${k(a.id)}-${k(G.id??String(q))}`;if(G.input||G.output){let lt=G.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${k(G.input)}</code></pre></div>`:"",nt=G.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${k(Eo(G.output))}</code></pre></div>`:"";return`<li data-key="${kt}"><details><summary>${$t}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${k(G.tool)}</code></div>${lt}${nt}</div></details></li>`}return`<li class="cc-step-plain" data-key="${kt}">${$t}</li>`}).join(""),P=g?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':g?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${k(a.id)}" data-after="${k(g.next)}">Load more calls</button></div>`:"",W=g?.status==="error"?`<p class="cc-error">${k(g.error??"Failed to load more tool calls.")}</p>`:"";$=`<ol class="cc-run-steps">${A}</ol>${P}${W}`}else $='<p class="cc-muted">Open to load tool calls.</p>';let R=x!=null&&(u!=null||x>0)?` <span class="cc-pill">${g?.next!=null?`First ${Bt(x,"call")}`:Bt(x,"call")}</span>`:"";b=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${k(a.id)}" data-cc-steps-run="${k(a.id)}" data-cc-steps-loaded="${w}"${p?' data-cc-steps-live="1"':""}><summary>What it did${R}</summary>${$}</details></section>`}let y=[];if(a.dollars!=null)y.push(["Spend",me(a.dollars)]);if(a.model)y.push(["Model",a.model]);if(d)y.push(["Duration",d]);if(a.host)y.push(["Host",a.host]);if(a.about)y.push(["For",a.about]);let L=a.tokens?Object.entries(a.tokens):[],M=[];if(a.attach)M.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${k(a.attach)}</code></pre></div>`);if(L.length)M.push(`<dl class="cc-facts-grid">${L.map(([w,x])=>`<div class="cc-fact-box"><dt>${k(`${w} tokens`)}</dt><dd>${k(Number(x).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let C=M.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${k(a.id)}"><summary>Details</summary><div class="cc-run-details-body">${M.join("")}</div></details>`:"",B=y.length||C?`<section class="cc-run-section" data-run-section="facts">${y.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${y.map(([w,x])=>`<div class="cc-fact-box"><dt>${k(w)}</dt><dd>${k(x)}</dd></div>`).join("")}</dl>`:""}${C}</section>`:"",z=a.title&&a.title!==t.title?a.title:"";return`<div class="cc-run" data-key="run-${k(a.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${k(a.status)}</span><strong>${k(a.role)}</strong>${z?`<span class="cc-muted">${k(z)}</span>`:""}</div>
    ${h}
    ${f}
    ${b}
    ${B}
  </div>`}function Be(t,e){return t.id??`${t.kind}-${e}-${Jt(t.title??t.kind)}`}function Xe(t,e,s){let n=s?t[s]:void 0,o=e?t[e]:void 0,a=t.all,i={};for(let l of[a,o,n]){if(!l)continue;for(let[r,p]of Object.entries(l))if(p!==void 0)i[r]=p}return i}function Bo(t){return`<section class="cc-glance tone-${k(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${k(t.tone)}" aria-hidden="true"></span><strong>${k(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${Z(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${Z(t.next)}</strong>${t.why?`<span class="cc-glance-why">${Z(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function Ao(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${k(e)}" data-preserve data-cc-arch-key="${k(e)}"></div>`}function Oo(t,e,s){let n=(e.decisions??[]).find((o)=>o.card===s||o.id===s);if(n)return n;for(let o of Object.values(t)){let a=o.decisions?.find((i)=>i.card===s||i.id===s);if(a)return a}return}function zo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((o)=>o.id===e||o.key===e);if(n)return n}return}function jo(t,e,s,n){let o="scope"in t?t.scope:void 0,a=Xe(n.rows,o,t.id);switch(t.kind){case"text":return Bs(t);case"story":return As(t,e,n.storySteps.get(e)??0);case"callout":return Os(t);case"risk":return zs(t);case"compare":return js(t);case"before_after":return Ws(t,e);case"table":return Hs(t);case"options":{if(n.hostedCards){let i=t.card?Oo(n.rows,a,t.card):void 0,l=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return we(n.hostedCards,`${e}:options:${l.id}:${s}`,l)}return Ps(t)}case"status":return Ds(t);case"change":{let i=a.prs??[],l=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),r=n.hostedCards&&l&&!i.some((p)=>p.id===l||p.key===l)?zo(n.rows,l):void 0;return Js(t,`${e}:${s}`,r?[...i,r]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return Rs(t,`${e}:${s}`);case"image":return Ts(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${Ao(n,`${e}:${s}`,t.arch)}${i}</figure>`;let l=t.format??"mermaid";return n.visualMounts?.push({key:e,format:l,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${k(l)}" data-cc-visual-key="${k(e)}">${te(t.source??"",l)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${k(e)}">${Es(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${te(t.source,t.language??"")}${i}</figure>`}case"diff":return rn(t,a.diffs??[]);case"tasks":{let i=t.items?.length?(a.tasks??[]).filter((l)=>t.items.includes(l.id)):a.tasks??[];return qs(t,i,n.now)}case"cards":return Xs(t,`${e}:${s}`,a.decisions??[],a.prs??[],a.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return tn(t,a.items??[]);case"progress":return en(t,a.items??[]);case"path":return sn(t,a.items??[],`${e}:${s}`);case"timeline":return an(t,a.moments??[]);case"run":return cn(t,a.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${k(e)}" data-preserve data-cc-custom-key="${k(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${k(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${k(e)}"></iframe></div>`}default:return""}}function Ye(t,e,s,n,o=!1){let a=jo(t,e,s,n),i=k(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${a}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(o)return`<div class="cc-tab-inner cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${a}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${a}</section>`}let l=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,r=t.kind==="change"&&Ue(t),p=!o&&!r&&t.title?`<h2 class="cc-block-title">${k(t.title)}</h2>`:"",d=!o&&l?`<p class="cc-block-intro">${Z(t.text)}</p>`:"",m=`${p}${d}${a}`;if(o)return`<div class="cc-tab-inner" data-key="${k(e)}" data-cc-block="${i}">${m}</div>`;return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${m}</section>`}function Wo(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((o)=>o.b.kind==="change"?o.b.repo:void 0).filter((o)=>Boolean(o)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function ln(t,e){let s=[],n=new Set;for(let o=0;o<t.blocks.length;o++){let a=t.blocks[o],i=Be(a,o);if(a.group){if(n.has(a.group))continue;n.add(a.group);let l=a.group,r=t.blocks.map((f,g)=>({b:f,idx:g,key:Be(f,g)})).filter((f)=>f.b.group===l),p=`grp-${Jt(l)}`,d=Math.min(e.groupTabs.get(p)??0,r.length-1),m=r[d],h=r.map((f,g)=>{let u=Wo(f.b,r);return`<button type="button" role="tab" aria-selected="${g===d}" class="cc-tab${g===d?" on":""}" data-cc-tab="${k(p)}" data-index="${g}">${k(u)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${k(p)}" data-cc-group-key="${k(p)}" data-cc-group-len="${r.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${k(l)}</h2><div class="cc-tablist" role="tablist">${h}</div></div><div class="cc-tabpanel" role="tabpanel">${Ye(m.b,m.key,m.idx,e,!0)}</div></section>`);continue}if(a.fold){let l=a.title||a.kind.replace(/_/g," "),r=a.text&&a.kind!=="text"&&a.kind!=="callout"&&a.kind!=="risk"&&a.kind!=="status"?`<span>${k(a.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${k(i)}"><summary><strong>${k(l)}</strong>${r}</summary><div class="cc-fold-body">${Ye(a,i,o,e,!0)}</div></details>`);continue}s.push(Ye(a,i,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${k(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${Z(t.summary)}</p>`:""}
    </header>
    ${t.glance?Bo(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Ho(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let o=0;o<s.length;o++){let a=s[o].id;if(a)n.set(a,o)}for(let o of e){let a=o.id?n.get(o.id):void 0;if(a!=null)s[a]=o;else{if(o.id)n.set(o.id,s.length);s.push(o)}}return s}var dn="[data-cc-arch-key], [data-smap], .smap, dialog.smap-dialog";class Je extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=Ms,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#K(e)),this.#t.addEventListener("input",(e)=>this.#V(e)),this.#t.addEventListener("submit",(e)=>this.#Q(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#G(e),!0),this.addEventListener("keydown",(e)=>this.#Y(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,o]of Object.entries(t))s[n]={...s[n]??{},...o};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},o=ln(this.#s,n);if(ys(this.#h,o),this.#q(),this.#j(),this.#O(),this.#H(t),this.#W(e),this.#F(),this.#b)this.#D(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#W(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let o=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!o)continue;let a=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===o){if(o.dataset.archState=i.ready?"ready":"loading",i.digest!==a)i.digest=a,i.handle.update(n);continue}if(i)i.handle.destroy();o.dataset.archState="loading";let l=bs(o,n,{compact:!1}),r={host:o,handle:l,digest:a,ready:!1};this.#i.set(s,r),l.ready.then(()=>{if(this.#i.get(s)?.handle===l)r.ready=!0,o.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#H(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,o]of this.#d)if(!s.has(n))o.el.remove(),this.#d.delete(n);for(let{slotName:n,card:o}of t){let a=JSON.stringify(o),i=this.#d.get(n);if(i&&i.digest===a&&i.renderer===e)continue;let l=i?.el??document.createElement("div");if(l.className="cc-card-host",l.slot=n,l.dataset.ccCardHost=o.card??o.id,!i)this.appendChild(l);l.replaceChildren(),this.#d.set(n,{el:l,digest:a,renderer:e}),e(o,l)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#O());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),o=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,a=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",o>0)if(o>a*1.45){let i=Math.round(Math.min(o,Math.max(a*1.15,o*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(o)}px`}#O(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#P(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let o=t.querySelector(":scope > figcaption"),a=Array.from(t.childNodes).filter((l)=>l!==o);if(!a.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let l of a)n.appendChild(l);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),o)t.insertBefore(s,o);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#D(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:o}of t){let a=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!a)continue;a.dataset.ccVisualState="loading",Promise.resolve(e(a,n,o)).then(()=>{if(a.isConnected)this.#P(a)}).catch(()=>{}).finally(()=>{if(a.isConnected)a.dataset.ccVisualState="ready"})}}#F(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Be(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let o=Jt(`${s.html??""}
${s.css??""}
${s.code??""}`),a=this.#l.get(e);if(!a||a.iframe!==n||a.digest!==o){let i={iframe:n,block:s,key:e,digest:o,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=$s(e,s)}else if(a.block=s,a.ready)this.#z(a)}}#z(t){let e=t.block.scope??"all",s=Xe(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#z(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let o=Array.isArray(e.picks)?e.picks.filter((a)=>typeof a?.card==="string"&&typeof a?.label==="string"):[];if(o.length)this.#n("cc-answers",{picks:o,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let o=vt(e.route);if(o)this.#n("cc-open",{route:o,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let o=e.closest("[data-cc-step]");if(o?.dataset.ccStep&&o.dataset.index!=null){this.#c.set(o.dataset.ccStep,Number(o.dataset.index)),this.#e();return}let a=e.closest("[data-cc-tab]");if(a?.dataset.ccTab&&a.dataset.index!=null){this.#x.set(a.dataset.ccTab,Number(a.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let l=e.closest("[data-cc-seek]");if(l?.dataset.ccSeek&&l.dataset.ccAt!=null){let p=l.dataset.ccSeek,d=Number(l.dataset.ccAt),m=this.#t.querySelector(`video[data-cc-video="${CSS.escape(p)}"]`);if(m&&Number.isFinite(d))m.currentTime=d,this.#L(p,d);return}let r=e.closest("[data-cc-zoom-src]");if(r?.dataset.ccZoomSrc){let p=ie(r.dataset.ccZoomSrc);if(p){let d=r.dataset.ccZoomAlt??"",m=r.dataset.ccZoomCaption||d;this.#_(p,d,m)}return}}#_(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(l)=>{if(l.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let o=document.createElement("figure");o.className="cc-lightbox-figure";let a=document.createElement("img");if(a.className="cc-lightbox-img",a.src=t,a.alt=e,o.append(a),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,o.append(i)}this.#r.replaceChildren(n,o),this.#r.showModal()}#G(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#q(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),o=0;for(let a=0;a<n.length;a++)if(Number(n[a].dataset.ccAt??0)<=e+0.05)o=a;for(let a=0;a<n.length;a++){let i=a===o;n[a].classList.toggle("on",i),n[a].setAttribute("aria-pressed",String(i))}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let o=s.dataset.ccStepsLive==="1";if(o)t.add(n);let a=this.#k.has(n);if(!s.open||!o&&!a)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let o=this.#w;if(!o)return;let a=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:a}),this.#e();Promise.resolve().then(()=>o(t,e)).then((l)=>{if(this.#p.get(t)!==i)return;let r=Array.isArray(l)?{steps:l}:l;this.#a.set(t,{status:"loaded",steps:Ho(a,r.steps),next:r.next}),this.#e()}).catch((l)=>{if(this.#p.get(t)!==i)return;let r=l instanceof Error?l.message:String(l);this.#a.set(t,{status:"error",steps:a,error:r}),this.#e()})}#Q(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Z(t){if(this.#t.querySelector("dialog.smap-dialog[open]")||this.querySelector("dialog.smap-dialog[open]"))return!0;for(let s of t){if(s===this)break;if(s instanceof Element&&s.matches(dn))return!0}let e=this.#t.activeElement;if(!e&&document.activeElement&&document.activeElement!==this&&this.contains(document.activeElement))e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return Boolean(e?.closest(dn))}#Y(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;let e=t.composedPath();if(e.some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=Number(s.dataset.ccStoryLen??0),a=this.#c.get(n)??0;if(a<o-1)t.preventDefault(),this.#c.set(n,a+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=this.#c.get(n)??0;if(o>0)t.preventDefault(),this.#c.set(n,o-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,o=Number(s.dataset.ccGroupLen??0);if(o>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+o)%o;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){if(this.#Z(e))return;let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function hn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,Je)}hn();export{hn as defineCcPage,Je as CcPage};
