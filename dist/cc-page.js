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
`,ls={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},fn={...ls,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ds={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:13,weight:650,lh:16,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:13,weight:700,lh:16,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},mn={...ds,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},ns={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},gn={sketch:{ty:ls,glimpse:fn,ly:ns,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ds,glimpse:mn,ly:{...ns,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var bn={main:0,background:1,control:2},ze=["Main path","Background","Control"],wn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},xn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},os={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},kn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},as=new Set(["service","worker","app"]),fe=new Set(["store","log"]),yn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},Se={ok:"✓",fail:"✗",warn:"!",info:""},vn={ok:"ok",fail:"fail",pending:"wait"},pt=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),wt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},me=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),vt=(t,e,s)=>Math.max(e,Math.min(s,t)),rt=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),Le=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),re=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),$n=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),Ee=null,Re=new Map,lt=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Re.has(s))Ee=Ee||document.createElement("canvas").getContext("2d"),Ee.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Re.set(s,Ee.measureText(t).width);return Re.get(s)},Mn=(t,e,s)=>{if(lt(t,s)<=e)return[t];let n=[],o="";for(let a of t.split(/(?<=[/_.:-])/))for(let i of lt(a,s)>e?[...a]:[a])if(o&&lt(o+i,s)>e)n.push(o),o=i;else o+=i;if(o)n.push(o);return n},ht=(t,e,s)=>{let n=[],o="";for(let a of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>Mn(i,e,s))){let i=o?`${o} ${a}`:a;if(!o||lt(i,s)<=e)o=i;else n.push(o),o=a}if(o)n.push(o);return n},Sn=(t,e,s,n=!1)=>{let o=ht(t,e,s),a=e;if(!n&&o.length>2){let r=ht(t,e*1.3,s);if(r.length<o.length)o=r,a=e*1.3}if(o.length<2)return o;let i=Math.min(a,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((r)=>lt(r,s)))),l=a;while(l-i>2){let r=(i+l)/2;if(ht(t,r,s).length<=o.length)l=r;else i=r}return ht(t,l,s)},hs=0,Pe=new Set,ge=!1,je=()=>ge||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,is=!1,Ln=()=>{if(is)return;is=!0;let t=()=>{for(let e of Pe)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{ge=!0,t()}),addEventListener("afterprint",()=>{ge=!1,t()})},We=null,En=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},Rn=()=>{if(!We){let t=En().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));We=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Re.clear(),hs+=1})}return We},Tn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=un,(s?e:document.head).append(n)},Cn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Bn=()=>{let t=(n,o)=>{let a=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",o.fill||"none"),i.setAttribute("stroke",o.stroke||"#000"),i.setAttribute("stroke-width",o.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),o.strokeLineDash)i.setAttribute("stroke-dasharray",o.strokeLineDash.join(" "));return a.append(i),a},e=(n,o)=>`M ${n.map(([a,i])=>`${a} ${i}`).join(" L ")}${o?" Z":""}`,s=(n,o,a,i)=>`M ${n-a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n+a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n-a/2} ${o} Z`;return{line:(n,o,a,i,l)=>t(`M ${n} ${o} L ${a} ${i}`,l),linearPath:(n,o)=>t(e(n,!1),o),polygon:(n,o)=>t(e(n,!0),o),path:(n,o)=>t(n,o),circle:(n,o,a,i)=>t(s(n,o,a,a),i),ellipse:(n,o,a,i,l)=>t(s(n,o,a,i),l),rectangle:(n,o,a,i,l)=>{let r=Math.max(0,Math.min(8,a/4,i/4));return t(`M ${n+r} ${o} H ${n+a-r} Q ${n+a} ${o} ${n+a} ${o+r} V ${o+i-r} Q ${n+a} ${o+i} ${n+a-r} ${o+i} H ${n+r} Q ${n} ${o+i} ${n} ${o+i-r} V ${o+r} Q ${n} ${o} ${n+r} ${o} Z`,l)}}};function rs(t,e,s,n){let o=Object.entries(t),a=n||[],i=(d,f,p,c,b,y)=>{let L=Math.min(d,p),M=Math.max(d,p),T=Math.min(f,c),B=Math.max(f,c);return M>b.x-y&&L<b.x+b.w+y&&B>b.y-y&&T<b.y+b.h+y},l=(d,f,p)=>{for(let c=0;c<d.length-1;c++){let[b,y]=d[c],[L,M]=d[c+1];for(let[T,B]of o){if(T===f&&c===0||T===p&&c===d.length-2)continue;if(i(b,y,L,M,B,7))return!0}}return!1},r=(d)=>d.slice(1).reduce((f,p,c)=>f+Math.abs(p[0]-d[c][0])+Math.abs(p[1]-d[c][1]),0),u=(d,f)=>{let p=0;for(let c=0;c<d.length-1;c++){let[b,y]=d[c],[L,M]=d[c+1];for(let T of f)for(let B=0;B<T.length-1;B++){let[A,w]=T[B],[x,v]=T[B+1],C=y===M;if(C===(w===v)){if(C&&Math.abs(y-w)<6&&Math.min(b,L)<Math.max(A,x)&&Math.min(A,x)<Math.max(b,L))p+=2;if(!C&&Math.abs(b-A)<6&&Math.min(y,M)<Math.max(w,v)&&Math.min(w,v)<Math.max(y,M))p+=2;continue}let[H,W,D]=C?[b,L,y]:[A,x,w],[q,K,j]=C?[A,w,v]:[b,y,M];if(q>Math.min(H,W)&&q<Math.max(H,W)&&D>Math.min(K,j)&&D<Math.max(K,j))p+=1}}return p},h=(d,f)=>{let p=t[d],c=t[f],b=[],y=p.x+p.w/2,L=p.y+p.h/2,M=c.x+c.w/2,T=c.y+c.h/2,B=Math.max(p.y,c.y),A=Math.min(p.y+p.h,c.y+c.h);if(A-B>=22){let j=(B+A)/2;if(p.x+p.w<=c.x)b.push({pts:[[p.x+p.w,j],[c.x,j]],straight:!0});else if(c.x+c.w<=p.x)b.push({pts:[[p.x,j],[c.x+c.w,j]],straight:!0})}let w=Math.max(p.x,c.x),x=Math.min(p.x+p.w,c.x+c.w);if(x-w>=22){let j=(w+x)/2;if(p.y+p.h<=c.y)b.push({pts:[[j,p.y+p.h],[j,c.y]],straight:!0});else if(c.y+c.h<=p.y)b.push({pts:[[j,p.y],[j,c.y+c.h]],straight:!0})}let v=vt(T,p.y+14,p.y+p.h-14),C=vt(L,c.y+14,c.y+c.h-14),z=vt(M,p.x+14,p.x+p.w-14),H=vt(y,c.x+14,c.x+c.w-14),W=(j,J)=>J>j.x+j.w?j.x+j.w:j.x,D=(j,J)=>J>j.y+j.h?j.y+j.h:j.y,q=(j,J)=>J>=j.x+j.w||J<=j.x,K=(j,J)=>J>=j.y+j.h||J<=j.y;if(K(c,v)&&q(p,H))b.push({pts:[[W(p,H),v],[H,v],[H,D(c,v)]]});if(q(c,z)&&K(p,C))b.push({pts:[[z,D(p,C)],[z,C],[W(c,z),C]]});for(let j of e){if(!q(p,j)||!q(c,j))continue;if(Math.abs(v-C)<1)b.push({pts:[[W(p,j),v],[W(c,j),C]],straight:!0,via:!0});else b.push({pts:[[W(p,j),v],[j,v],[j,C],[W(c,j),C]],gut:["v",j]})}for(let j of s){if(!K(p,j)||!K(c,j))continue;if(Math.abs(z-H)<1)continue;b.push({pts:[[z,D(p,j)],[z,j],[H,j],[H,D(c,j)]],gut:["h",j]})}return b},m=(d,f,p)=>{let c=0;for(let b=0;b<d.length-1;b++){let[y,L]=d[b],[M,T]=d[b+1];for(let[B,A]of o){if(B===f&&b===0||B===p&&b===d.length-2)continue;if(i(y,L,M,T,A,7))c+=1}}return c},g=(d,f)=>{let p=t[d],c=t[f],b=p.y+p.h/2,y=c.y+c.h/2,L=p.x+p.w/2,M=c.x+c.w/2,T=(v,C)=>C>=v.x+v.w||C<=v.x,B=(v,C)=>C>=v.y+v.h||C<=v.y,A=(v,C)=>C>v.x+v.w?v.x+v.w:v.x,w=(v,C)=>C>v.y+v.h?v.y+v.h:v.y,x=[];for(let v of s){for(let C of e){if(!T(p,C))continue;for(let z of e){if(!T(c,z))continue;x.push({pts:[[A(p,C),b],[C,b],[C,v],[z,v],[z,y],[A(c,z),y]]})}if(B(c,v))x.push({pts:[[A(p,C),b],[C,b],[C,v],[M,v],[M,w(c,v)]]})}if(B(p,v)){for(let C of e)if(T(c,C))x.push({pts:[[L,w(p,v)],[L,v],[C,v],[C,y],[A(c,C),y]]})}}return x.map((v)=>({...v,pts:v.pts.filter((C,z,H)=>z===0||C[0]!==H[z-1][0]||C[1]!==H[z-1][1])}))};return(d,f,p,c=null,b=200)=>{let y=null,L=(M)=>r(M.pts)+(M.pts.length-2)*48+u(M.pts,p)*36+a.reduce((T,B)=>T+M.pts.slice(1).filter((A,w)=>i(M.pts[w][0],M.pts[w][1],A[0],A[1],B,2)).length,0)*400+(c!=null&&M.gut?.[0]==="v"&&Math.abs(M.gut[1]-c)>1?b:0);for(let M of[...h(d,f),...g(d,f)]){if(M.via)continue;if(l(M.pts,d,f))continue;let T=L(M);if(!y||T<y.score)y={...M,score:T}}if(y)return y;for(let M of[...h(d,f),...g(d,f)]){if(M.via)continue;let T=m(M.pts,d,f)*2000+L(M);if(!y||T<y.score)y={...M,score:T,loose:!0}}return y}}function cs(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[o,a]=s.gut,[i,l]=[s.pts[n],s.pts[n+1]],r=o==="v"?Math.min(i[1],l[1]):Math.min(i[0],l[0]),u=o==="v"?Math.max(i[1],l[1]):Math.max(i[0],l[0]),h=`${o}${Math.round(a)}`;if(!e.has(h))e.set(h,[]);e.get(h).push({r:s,kind:o,lo:r,hi:u})});for(let s of e.values()){let n=[];for(let o of s){let a=0;for(let l of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((r)=>r.off===l&&r.lo<o.hi+14&&o.lo<r.hi+14)){a=l;break}n.push({off:a,lo:o.lo,hi:o.hi});let i=o.kind==="v"?0:1;o.r.pts[1][i]+=a,o.r.pts[2][i]+=a}}}function He(t,e=null,s=!1){let n=t.map((p)=>({...p})),o=[],a=(p)=>e?Math.max(0,e.x0-p.x)+Math.max(0,p.x+p.w-e.x1):0,i=(p)=>s&&p>0?1e4+p*20:p*8,l=(p,[[c,b],[y,L]])=>{let M=Math.ceil(Math.hypot(y-c,L-b)/3);for(let T=0;T<=M;T++){let B=c+(y-c)*T/M,A=b+(L-b)*T/M;if(B>p.x&&B<p.x+p.w&&A>p.y&&A<p.y+p.h)return!0}return!1},r=(p)=>n.every((c)=>!(p.x<c.x+c.w&&c.x<p.x+p.w&&p.y<c.y+c.h&&c.y<p.y+p.h))&&!o.some((c)=>l(p,c)),u=(p,c)=>{for(let b=0;b<p.length-1;b++){let[y,L]=p[b],[M,T]=p[b+1];if(Math.max(y,M)>c.x&&Math.min(y,M)<c.x+c.w&&Math.max(L,T)>c.y&&Math.min(L,T)<c.y+c.h)return!0}return!1},h=(p,c,b)=>[[vt(c,p.x,p.x+p.w),vt(b,p.y,p.y+p.h)],[c,b]],m=(p,[c,b],[y,L])=>{let M=(y-c)**2+(L-b)**2,T=M?vt(((p.x+p.w/2-c)*(y-c)+(p.y+p.h/2-b)*(L-b))/M,0.15,0.85):0.5;return h(p,c+(y-c)*T,b+(L-b)*T)},g=([[p,c],[b,y]])=>{let L=Math.ceil(Math.hypot(b-p,y-c)/4);for(let M=1;M<L;M++){let T=p+(b-p)*M/L,B=c+(y-c)*M/L;if(n.some((A)=>T>A.x&&T<A.x+A.w&&B>A.y&&B<A.y+A.h))return!0}return!1},d=(p,c,b,y,L,M,T,B)=>{let A=null;for(let w=30;w<=(M||520);w+=14){let x=null;for(let v=0;v<24;v++){let C=v/24*Math.PI*2,z={x:c+Math.cos(C)*w-p.w/2,y:b+Math.sin(C)*w-p.h/2,w:p.w,h:p.h};if(!r(z))continue;let H=y.filter((j)=>u(j,z)).length,W=T?T(z):null;if(L&&(L==="clear"&&H||!W))continue;let D=W?y.filter((j)=>j!==B&&u(j,{x:Math.min(W[0][0],W[1][0]),y:Math.min(W[0][1],W[1][1]),w:Math.max(1,Math.abs(W[1][0]-W[0][0])),h:Math.max(1,Math.abs(W[1][1]-W[0][1]))})).length:0,q=a(z),K=H*4000+i(q)+D*14+w*0.4;if(!x||K<x.score)x={r:z,cost:H,ox:q,lc:D,score:K}}if(x){if(!A||x.score<A.score)A=x;if(!x.cost&&!x.ox&&!x.lc)return x.r}}return A?A.r:null},f=(p,c,b,y)=>{let L=[];for(let q=0;q<c.length-1;q++)L.push([c[q],c[q+1],Math.abs(c[q+1][0]-c[q][0])+Math.abs(c[q+1][1]-c[q][1])]);L.sort((q,K)=>K[2]-q[2]);let M=null;if(L.forEach(([q,K,j],J)=>{if(j<10)return;let kt=Math.abs(q[1]-K[1])<Math.abs(q[0]-K[0]),Mt=Math.min(90,Math.ceil(j/12)),yt=e&&!kt&&j>(s?60:120)?Array.from({length:Mt},(st,St)=>(St+0.5)/Mt):[0.5,0.38,0.62,0.26,0.74,0.14,0.86],it=e?s?[5,11,18,26,36,48,62]:[5,13,24,38,52,68]:[5,13,24,38];for(let st of yt){let St=q[0]+(K[0]-q[0])*st,Lt=q[1]+(K[1]-q[1])*st,jt=s&&e?vt(St-p.w/2,e.x0,Math.max(e.x0,e.x1-p.w)):St-p.w/2;for(let dt of it){let Ft=kt?[[jt,Lt-p.h-dt],[jt,Lt+dt]]:[[St+dt,Lt-p.h/2],[St-p.w-dt,Lt-p.h/2]];for(let[ne,Ot]of Ft){let zt={x:ne,y:Ot,w:p.w,h:p.h};if(!r(zt))continue;let Et=b.filter((Ht)=>u(Ht,zt)).length,Wt=a(zt),Nt=Math.abs(st-0.5)*30+dt*1.1+J*8+Et*4000+i(Wt);if(!M||Nt<M.cost)M={r:zt,cost:Nt,n:Et,ox:Wt}}}}}),M&&!M.n&&!M.ox)return n.push(M.r),{r:M.r,leader:null};let[T,B]=L[0]||[c[0],c[c.length-1]],A=(T[0]+B[0])/2,w=(T[1]+B[1])/2,x=y?(q)=>m(q,T,B):(q)=>h(q,A,w),v=(q)=>L.flatMap(([K,j])=>[0.5,0.3,0.7,0.15,0.85].map((J)=>h(q,K[0]+(j[0]-K[0])*J,K[1]+(j[1]-K[1])*J))).find((K)=>!g(K))||null,C=(q)=>{let K=x(q);return g(K)?v(q):K},z=d(p,A,w,b,"clear",e?360:140,C,c);if(M&&!M.n&&(!z||a(z)>=M.ox))return n.push(M.r),{r:M.r,leader:null};let H=(s?z&&!a(z):z)?z:d(p,A,w,b,"clear",520,C,c);if(s&&M&&!M.ox&&(!H||a(H)>0))return n.push(M.r),{r:M.r,leader:null};if(M&&!H)return n.push(M.r),{r:M.r,leader:null};let W=(s&&H&&a(H)?null:H)||d(p,A,w,b,"tied",520,C,c)||(s?H:null)||d(p,A,w,b,null,520,null,c);if(!W)return null;let D=C(W);if(n.push(W),D)o.push(D);return{r:W,leader:D}};return f.around=(p,c,b,y)=>{let L=[],M=(v)=>s&&e?vt(v,e.x0,Math.max(e.x0,e.x1-p.w)):v;for(let v of[12,26,44])L.push([c.x+c.w+v,c.y+c.h-p.h+8],[c.x+c.w+v,c.y-4],[M(c.x+c.w-p.w+20),c.y+c.h+v],[M(c.x),c.y+c.h+v],[M(c.x+c.w-p.w),c.y-p.h-v],...s?[[M(c.x),c.y-p.h-v]]:[],[c.x-p.w-v,c.y+c.h-p.h],[c.x-p.w-v,c.y]);let T=(v)=>y?Math.max(0,y.x-v.x)+Math.max(0,v.x+v.w-y.x-y.w)+Math.max(0,y.y-v.y)+Math.max(0,v.y+v.h-y.y-y.h):0,B=(v)=>b.filter((C)=>u(C,v)).length,A=null,w=null;if(L.forEach(([v,C],z)=>{let H={x:v,y:C,w:p.w,h:p.h};if(!r(H))return;let W=B(H),D=a(H),q=z+W*4000+T(H)*0.6+i(D);if(!A||q<A.cost)A={r:H,cost:q,n:W,ox:D};if(!W&&(!w||D<w.ox))w={r:H,n:0,ox:D}}),A&&(A.n||A.ox)){let v=c.x+c.w/2,C=c.y+c.h/2;for(let z of[!1,!0]){let H=z&&A.n?w:null;for(let W=30;W<=260&&(A.n||A.ox&&!z);W+=14)for(let D=0;D<24;D++){let q=D/24*Math.PI*2,K={x:v+Math.cos(q)*W-p.w/2,y:C+Math.sin(q)*W-p.h/2,w:p.w,h:p.h};if(!r(K)||B(K)||!z&&T(K))continue;let j=a(K);if(!e||!j){A={r:K,n:0,ox:0},H=null;break}if(z&&A.n&&(!H||j<H.ox))H={r:K,n:0,ox:j}}if(H)A=H}}let x=A?A.r:d(p,c.x+c.w/2,c.y+c.h/2,b);if(x)n.push(x);return x},f.add=(p)=>n.push(p),f.free=r,f}var ue=(t,e)=>{let s=t.slice(1).map((n,o)=>{let a=t[o],i=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]);return{h:i,off:e*(i?Math.sign(n[0]-a[0]):Math.sign(n[1]-a[1]))}});return t.map(([n,o],a)=>{let i=n,l=o;for(let r of a===0?[s[0]]:a===t.length-1?[s[s.length-1]]:[s[a-1],s[a]])if(r.h)l=o+r.off;else i=n-r.off;return[i,l]})};function Fe(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],o=t.links||[],a=t.stories||[],i=t.path&&t.path.steps||[],l={},r={},u=(c,b)=>{if(Object.hasOwn(l,c))s.push(`id "${c}" is used twice; ids are unique across groups, blocks, parts and stories`);else l[c]=b};for(let c of n)u(c.id,"group");for(let c of t.blocks){u(c.id,"block"),r[c.id]=c.id;for(let b of c.parts||[])u(b.id,"part"),r[b.id]=c.id}for(let c of a)u(c.id,"story");let h=me(n);for(let c of n)if((c.kind||"zone")==="process"){if(!c.in)s.push(`group "${c.id}": a process group needs "in" naming the machine group it runs on`);else if(!h[c.in]||h[c.in].kind!=="machine")s.push(`group "${c.id}": "in" names "${c.in}", which is not a machine group`)}else if(c.in)s.push(`group "${c.id}": only a process group takes "in"`);let m=(c,b,y)=>{if(l[y]!=="block"&&l[y]!=="part")s.push(`${c}: "${b}" names "${y}", which is not a block or part`)};for(let c of t.blocks){if(c.group&&l[c.group]!=="group")s.push(`block "${c.id}": "group" names "${c.group}", which is not a group`);let b=fe.has(c.kind);if(b&&!c.medium)s.push(`block "${c.id}": a ${c.kind} block needs a "medium"`);if(!b){for(let y of["medium","tag","contents"])if(c[y]!=null)s.push(`block "${c.id}": only store and log blocks take "${y}"`)}for(let y of c.parts||[]){if(y.shape==="store"&&!y.medium)s.push(`part "${y.id}": a store part needs a "medium"`);if(y.shape!=="store"){for(let L of["medium","tag"])if(y[L]!=null)s.push(`part "${y.id}": only a store part takes "${L}"`)}}}o.forEach((c,b)=>{if(m(`link ${b+1}`,"from",c.from),m(`link ${b+1}`,"to",c.to),c.from===c.to)s.push(`link ${b+1}: joins "${c.from}" to itself`);else if(r[c.from]&&r[c.from]===r[c.to]&&(c.from===r[c.from]||c.to===r[c.to]))s.push(`link ${b+1}: joins block "${r[c.from]}" to one of its own parts`)}),i.forEach((c,b)=>{if(m(`path step ${b+1}`,"from",c.from),m(`path step ${b+1}`,"to",c.to),c.waitsFor!=null&&!(Number.isInteger(c.waitsFor)&&c.waitsFor>=1&&c.waitsFor<=b))s.push(`path step ${b+1}: "waitsFor" is ${c.waitsFor}, which is not an earlier step`);else if(c.waitsFor!=null&&r[c.from]&&r[c.from]===r[c.to])s.push(`path step ${b+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${r[c.from]}"`);if(c.mark!=null)s.push(`path step ${b+1}: "mark" belongs only on story steps`)});let g=new Set;for(let c of a){if(g.has(c.label))s.push(`story label "${c.label}" is used twice`);g.add(c.label),(c.steps||[]).forEach((b,y)=>{if(m(`story "${c.id}" step ${y+1}`,"from",b.from),m(`story "${c.id}" step ${y+1}`,"to",b.to),b.waitsFor!=null)s.push(`story "${c.id}" step ${y+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((c,b)=>{if(c.link==null){m(`note ${b+1}`,"on",c.on);return}if(c.on!=null)s.push(`note ${b+1}: give "on" or "link", not both`);if(m(`note ${b+1}`,"link.from",c.link.from),m(`note ${b+1}`,"link.to",c.link.to),!o.some((y)=>y.from===c.link.from&&y.to===c.link.to||y.from===c.link.to&&y.to===c.link.from))s.push(`note ${b+1}: no link joins "${c.link.from}" and "${c.link.to}"`)});let d=t.start||{};if(d.story!=null&&l[d.story]!=="story")s.push(`start: "story" names "${d.story}", which is not a story`);if(d.block!=null){let c=t.blocks.find((b)=>b.id===d.block);if(!c)s.push(`start: "block" names "${d.block}", which is not a block`);else if(!(c.parts||[]).length&&!(c.contents||[]).length)s.push(`start: block "${c.id}" has no parts to open`)}if(e.derived)return s;let f=new Set([...o,...i,...a.flatMap((c)=>c.steps||[])].flatMap((c)=>[c.from,c.to]));for(let c of t.blocks)for(let b of c.parts||[])if(!f.has(b.id))s.push(`part "${b.id}" in block "${c.id}" is in no link or step`);let p=new Set(o.filter((c)=>r[c.from]&&r[c.to]&&r[c.from]!==r[c.to]).map((c)=>`${[r[c.from],r[c.to]].sort().join("|")}|${c.style||"sync"}`));if(p.size>12)s.push(`the links roll up to ${p.size} arrows between blocks; keep it to 12`);return s}function An(t){let e={};for(let b of t.blocks){e[b.id]=b.id;for(let y of b.parts||[])e[y.id]=b.id}let s={},n=[],o=t.blocks.map((b,y)=>{let L=fe.has(b.kind),M=b.parts||[],T=[];if(L||!M.length)s[b.id]={id:b.id,label:b.name,type:L?"store":b.kind==="actor"?"actor":"component",status:b.status||"live",what:b.about||"",medium:b.medium,tag:b.tag,holds:b.contents||[],badges:[]},T.push(b.id);for(let B of M)s[B.id]={id:B.id,label:B.name,type:B.shape==="store"?"store":"component",status:B.status||"live",what:B.about||"",medium:B.medium,tag:B.tag,holds:[],badges:B.badges||[]},n.push({part:B.id,shape:B.shape,role:B.role}),T.push(B.id);return{id:b.id,kind:b.kind,name:b.name,role:b.role,what:b.about||"",frame:b.group||null,members:T,medium:b.medium,tag:b.tag,status:b.status||"live",critical:!!b.critical,badges:b.badges||[],lane:b.lane||null,open:M.length>0||(b.contents||[]).length>0,index:y}}),a=me(t.blocks),i=(b)=>{if(s[b])return b;let y=a[b].parts;return(y.find((L)=>L.shape!=="store")||y[0]).id},l={},r=[];(t.links||[]).forEach((b,y)=>{let L=b.style||"sync",M={id:`l${y}`,src:b.from,dst:b.to,from:i(b.from),to:i(b.to),label:b.label||"",kind:L,mode:L==="sync"||L==="control"?"sync":"async",critical:!1,hidden:!!b.hidden};l[M.id]=M;let T=e[b.from],B=e[b.to];if(T===B)return;let A=`${[T,B].sort().join("|")}|${L}`,w=r.find((x)=>x.key===A);if(!w)w={key:A,from:T,to:B,kind:L,label:"",flows:[],hidden:!0},r.push(w);if(!w.label)w.label=M.label;w.flows.push(M.id),w.hidden=w.hidden&&M.hidden});let u=Object.values(l),h=(b)=>{let y=e[b.from],L=e[b.to],M=u.filter((T)=>T.src===b.from&&T.dst===b.to||T.src===b.to&&T.dst===b.from);if(!M.length&&y!==L){if(M=u.filter((T)=>e[T.src]===y&&e[T.dst]===L),!M.length)M=u.filter((T)=>e[T.src]===L&&e[T.dst]===y)}return{from:y,to:L,at:[b.from,b.to],say:b.say,flows:M.map((T)=>T.id)}},m=t.path||{title:"",steps:[]},g={title:m.title,steps:m.steps.map((b)=>({...h(b),waitsFor:b.waitsFor||null}))};for(let b of g.steps)for(let y of b.flows)l[y].critical=!0;let d=(t.stories||[]).map((b)=>({id:b.id,label:b.label,title:b.title||b.label,tone:b.tone||null,steps:b.steps.map((y)=>({...h(y),stop:y.mark==="stop",risk:y.mark==="risk"}))})),f=(b)=>{let y=new Map;return b.forEach((L,M)=>{for(let T of L.flows)if(!y.has(T))y.set(T,M+1)}),y},p={"":f(g.steps)};for(let b of d)p[b.id]=f(b.steps);let c=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((b)=>({id:b.id,scope:b.kind||"zone",label:b.label,parent:b.in||null})),blocks:o,parts:n,items:s,owner:e,flows:l,links:r.map(({key:b,...y})=>y),spine:g,paths:d,walks:p,callouts:(t.notes||[]).map((b)=>b.link?{block:null,link:[b.link.from,b.link.to],text:b.text,source:null}:{block:e[b.on],text:b.text,source:b.on}),lanes:[c.main||ze[0],c.background||ze[1],c.control||ze[2]],start:t.start||null}}var On=0;class De{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=gn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++On,this.st={layout:null,stack:!1,cols:0,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Bn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((o)=>{this.markReady=o}),this.interactions(),Pe.add(this),Ln(),this.ro=new ResizeObserver(()=>{let o=this.canvas.getBoundingClientRect(),a=`${Math.round(o.width)}x${s.dialog?Math.round(o.height):0}`;if(a===this.sized)return;this.sized=a,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),Rn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=me(t.blocks),this.F=me(t.frames),this.P=me(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return vn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(fe.has(t.kind))return os[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return fe.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=kn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(lt(t.name,this.ty.name)+e.g,this.o.compact?0:lt(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>lt(s,this.ty.name)))+e.g+e.l+e.r+4}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,o=ht(t.name,n-s.g,this.ty.name),a=this.o.compact?[]:ht(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.unbuilt(t)||!this.o.compact&&(this.tagOf(t)||t.kind==="log")?26:0,l=this.o.compact?[]:this.stripOf(t),r=this.o.compact?[]:this.heapOf(t).map((h)=>{let m=this.shapeOf(h);return{m:h,lines:ht(m&&m.role?m.role:this.labelOf(h),e-76,this.T.heap)}}),u=r.reduce((h,m)=>h+Math.max(46,m.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:o,role:a,foot:i,strip:l,heaps:r,h:s.t+o.length*this.ty.name.lh+4+a.length*this.T.role.lh+(l.length?44:0)+(u?u+6:0)+i+s.b}}heapOf(t){return as.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!as.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,o)=>o===e.path.findIndex((a)=>e.depth[a]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((o,a)=>{if(o.from===o.to){s.push(a);return}let i=this.linkFor(o.from,o.to,!0);if(i>=0){(e[i]=e[i]||[]).push(a);return}let l=this.linkFor(o.to,o.from,!0);if(l>=0){n.push({i:a,link:l});return}s.push(a)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,o=(i,l)=>{let r=n.map((u,h)=>u.from===i&&u.to===l?h:-1).filter((u)=>u>=0);return r.find((u)=>n[u].kind==="sync")??r[0]??-1},a=o(t,e);return a>=0||s?a:o(e,t)}rowsOf(t,e,s,n=!1){let o=this.frameW(),a=n||!s&&this.st.stack&&o>0&&o<460,i=s||(a?Math.min(this.L.labelW,92):this.L.labelW),l=t.map((r)=>{let u=r.text?Sn(r.text,i,e,a):[],h=(u.length?Math.max(...u.map((m)=>lt(m,e))):0)+(r.n!=null?28:0);return{...r,lines:u,w:h,h:Math.max(r.n!=null?22:0,u.length*e.lh)}});return{rows:l,w:Math.max(...l.map((r)=>r.w))+8,h:l.reduce((r,u)=>r+u.h,0)+(l.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach(($,R)=>{for(let E of[$.from,$.to])if(!Object.hasOwn(n,E))n[E]=R});let o={};t.links.forEach(($,R)=>{for(let E of[$.from,$.to])if(!Object.hasOwn(o,E))o[E]=R});let a=new Set(Object.keys(n)),i=t.spine.steps.length>0,l=($)=>t.links.filter((R)=>R.from===$||R.to===$).map((R)=>R.from===$?R.to:R.from),r={};for(let $ of t.blocks){let R=t.links.filter((E)=>E.from===$.id||E.to===$.id);if($.lane)r[$.id]=bn[$.lane];else if(a.has($.id)||R.some((E)=>E.kind==="sync"&&a.has(E.from===$.id?E.to:E.from)))r[$.id]=0;else if(R.length&&R.every((E)=>E.kind==="control")||$.medium==="keys")r[$.id]=2;else r[$.id]=i?1:0}let u=($)=>{let R=$.frame&&this.F[$.frame];return!R?null:R.scope==="process"?R.parent:R.id},h=[],m=null;for(let $ of t.blocks){let R=u($);if(!R){if(!m)m={id:null,list:[]},h.push(m);m.list.push($);continue}m=null;let E=h.find((O)=>O.id===R);if(!E)E={id:R,list:[]},h.push(E);E.list.push($)}let g=($)=>Math.min(99,...$.map((R)=>n[R.id]??99)),d=!e&&this.st.cols>0?this.st.cols:0,f={},p={},c=0,b=0;for(let $ of h){let R=$.id&&this.F[$.id],E=R&&R.scope==="machine"?[...t.frames.filter((V)=>V.scope==="process"&&V.parent===R.id).map((V,G)=>({list:$.list.filter((N)=>N.frame===V.id),i:G})).filter((V)=>V.list.length).sort((V,G)=>g(V.list)-g(G.list)||V.i-G.i).map((V)=>V.list),$.list.filter((V)=>V.frame===R.id)].filter((V)=>V.length):[$.list],O=[],I=0;for(let V of E){let G={},N=new Set;for(let Z of[0,1,2]){let X=0;for(let ot of V.filter((bt)=>r[bt.id]===Z)){let bt=l(ot.id).filter((Kt)=>Object.hasOwn(G,Kt)).map((Kt)=>G[Kt]),_t=Z===0||!bt.length?X:Math.min(...bt),Gt=_t;for(let Kt=0;Kt<99;Kt++){let ts=[_t+Kt,_t-Kt].find((es)=>es>=0&&!N.has(`${Z},${es}`));if(ts!=null){Gt=ts;break}}N.add(`${Z},${Gt}`),G[ot.id]=Gt,X=Gt+1}}let Q=Math.max(...Object.values(G))+1;O.push({list:V,rel:G,off:I,width:Q}),I+=Q}if(d&&$.id&&c>0&&c+I>d)b+=1,c=0;for(let{list:V,rel:G,off:N}of O)for(let Q of V){let Z=c+N+G[Q.id];if(d&&!$.id)p[Q.id]=b+Math.floor(Z/d),f[Q.id]=Z%d;else p[Q.id]=b,f[Q.id]=Z}if(d&&!$.id)b+=Math.floor((c+I)/d),c=(c+I)%d;else c+=I}let y={};for(let $ of t.blocks)y[$.id]=e?[r[$.id]&&!this.st.stack?1:0,f[$.id]]:[f[$.id],(p[$.id]||0)*3+r[$.id]];let L=($)=>{let R=[...new Set(t.blocks.map((E)=>y[E.id][$]))].sort((E,O)=>E-O);return Object.fromEntries(R.map((E,O)=>[E,O]))},M=L(0),T=L(1),B={},A={};for(let $ of t.blocks)B[$.id]=M[y[$.id][0]],A[$.id]=T[y[$.id][1]];let w=Object.keys(M).length,x=Object.keys(T).length,v=Object.fromEntries(Object.entries(T).map(([$,R])=>[R,Number($)])),C=Object.fromEntries(Object.entries(M).map(([$,R])=>[R,Number($)])),z=($)=>[r[$],n[$]??99,o[$]??99,this.K[$].index],H=($,R)=>{let E=z($),O=z(R);for(let I=0;I<E.length;I++)if(E[I]!==O[I])return E[I]-O[I];return 0},W={};for(let $ of t.blocks)(W[`${B[$.id]},${A[$.id]}`]=W[`${B[$.id]},${A[$.id]}`]||[]).push($.id);for(let $ of Object.keys(W))W[$].sort(H);let D=Array(w).fill(e?this.L.phone:this.L.minW);for(let $ of t.blocks)D[B[$.id]]=Math.max(D[B[$.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW($))),Math.ceil(this.wordW($)));let q={},K={};for(let $ of t.blocks)q[$.id]=this.blockText($,D[B[$.id]]),K[$.id]=q[$.id].h;this.SM=this.spineMap();let j=($,R)=>{let E=null;return t.links.forEach((O,I)=>{if(O.from===$&&O.to===R||O.from===R&&O.to===$){let V=this.linkLabel(I);if(V)E=!E||V.w>E.w?V:E}}),E},J=($,R)=>{let E=null;for(let O of this.SM.rails){let I=t.links[O.link];if(I.from===$&&I.to===R||I.from===R&&I.to===$){let V=this.rowsOf([{n:O.i,text:t.spine.steps[O.i].say,tone:"marker"}],this.T.step);E=!E||V.w>E.w?V:E}}return E},[kt,Mt]=e?this.L.phoneGutter:this.L.gutter,yt=Array(Math.max(0,w-1)).fill(kt),it=Array(Math.max(0,x-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),st={},St=($)=>{let R=$.frame&&this.F[$.frame];return!R?[]:R.parent?[R.id,R.parent]:[R.id]},Lt=($,R)=>{let E=St($),O=St(R);return(E.filter((I)=>!O.includes(I)).length+O.filter((I)=>!E.includes(I)).length)*this.L.frame},jt=($,R)=>t.links.some((E,O)=>(E.from===$&&E.to===R||E.from===R&&E.to===$)&&[...this.SM.on[O]||[],...this.SM.rails.filter((I)=>I.link===O).map((I)=>I.i)].some((I)=>t.spine.steps[I].waitsFor));if(!s)for(let $ of t.blocks)for(let R of t.blocks){if($.id>=R.id)continue;let E=j($.id,R.id),O=J($.id,R.id);if(!E&&!O)continue;let I=Math.max(E?E.w:0,O?O.w:0),V=Math.max(E?E.h:0,O?O.h:0),G=Lt($,R)+(jt($.id,R.id)?36:0);if(A[$.id]===A[R.id]&&Math.abs(B[$.id]-B[R.id])===1){let N=Math.min(B[$.id],B[R.id]);yt[N]=vt(Math.max(yt[N],I+18+G),kt,Mt+G)}if(B[$.id]===B[R.id]&&Math.abs(A[$.id]-A[R.id])===1){let N=Math.min(A[$.id],A[R.id]);it[N]=vt(Math.max(it[N],V+20+G),it[N],130+G)}if(B[$.id]===B[R.id]&&A[$.id]===A[R.id]){let N=W[`${B[$.id]},${A[$.id]}`],Q=N.indexOf($.id),Z=N.indexOf(R.id);if(Math.abs(Q-Z)===1)st[N[Math.max(Q,Z)]]=Math.max(st[N[Math.max(Q,Z)]]||0,V+16)}}if(!s)for(let $ of this.SM.free){let R=t.spine.steps[$];if(!R.waitsFor)continue;if(A[R.from]===A[R.to]&&Math.abs(B[R.from]-B[R.to])===1){let E=Math.min(B[R.from],B[R.to]);yt[E]=Math.max(yt[E],(this.waitSize(R.waitsFor,80).w+14)/0.7)}if(B[R.from]===B[R.to]&&Math.abs(A[R.from]-A[R.to])===1){let E=Math.min(A[R.from],A[R.to]);it[E]=Math.max(it[E],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let dt=this.frameW(),Ft=!s&&this.st.stack&&dt>0&&dt<460,ne=Ft||!s&&this.st.cols>0;if(Ft){let $=Math.max(0,...t.links.map((O,I)=>this.linkLabel(I)?.h||0));if($)for(let O=0;O<it.length;O++)it[O]=Math.max(it[O],$+24);let R=Math.min(this.L.labelW,Math.max(68,dt-D[0]-88)),E=Math.max(68,Math.floor(Math.min(D[0],dt-8)-36));for(let O of t.paths){let I={},V={};O.steps.forEach((G)=>{if(G.from===G.to)return;let N=this.linkFor(G.from,G.to);if(N>=0)(I[N]=I[N]||new Set).add(t.links[N].from===G.from?"f":"r")}),O.steps.forEach((G,N)=>{if(G.from===G.to){if(dt-D[0]>=150)return;let X=A[G.from];if(X==null)return;let ot=this.rowsOf([{n:N,text:G.say,tone:G.risk?"red":G.stop?"ink2":"marker"}],this.T.step,E,!0).h,bt=W[`${B[G.from]},${X}`],_t=bt.indexOf(G.from),Gt=ot+34+(this.K[G.from].badges.length?14:0);if(_t>0)st[G.from]=Math.max(st[G.from]||0,Gt);else if(X>0)it[X-1]=Math.max(it[X-1],Gt);else if(bt.length>1)st[bt[1]]=Math.max(st[bt[1]]||0,Gt);else if(it.length)it[0]=Math.max(it[0],Gt);return}let Q=this.linkFor(G.from,G.to),Z=Q>=0?I[Q].size>1?`${Q}:${t.links[Q].from===G.from?"f":"r"}`:String(Q):`loose:${N}`;(V[Z]=V[Z]||{from:G.from,to:G.to,rows:[]}).rows.push({n:N,text:G.say,tone:G.risk?"red":G.stop?"ink2":"marker"})});for(let G of Object.values(V)){let N=this.rowsOf(G.rows,this.T.step,R,!0).h,Q=A[G.from],Z=A[G.to];if(Q==null||Z==null)continue;if(Q===Z){let X=W[`${B[G.from]},${Q}`],ot=X.indexOf(G.from),bt=X.indexOf(G.to);if(Math.abs(ot-bt)===1){let _t=X[Math.max(ot,bt)];st[_t]=Math.max(st[_t]||0,N+24+(this.K[_t].badges.length?14:0))}}else if(Math.abs(Q-Z)===1){let X=Math.min(Q,Z),ot=Q<Z?G.to:G.from;it[X]=Math.max(it[X],N+28+(this.K[ot].badges.length?14:0))}else{let X=Math.min(Q,Z);it[X]=Math.max(it[X],Math.min(N+24,120))}}}}let Ot={};if(ne)(t.callouts||[]).forEach(($,R)=>{if($.link||!$.block||B[$.block]==null)return;let E=D[B[$.block]],O=Math.max(96,(dt?Math.min(E,dt-24):E)-24),I=ht($.text,O,this.T.note),V=Math.max(...I.map((N)=>lt(N,this.T.note)))+24,G=I.length*this.T.note.lh+18;(Ot[$.block]=Ot[$.block]||[]).push({ci:R,c:$,lines:I,w:V,h:G})});let zt=($)=>Ot[$]?Ot[$].reduce((R,E)=>R+E.h+10,0):0;for(let $ of Object.values(W))for(let R=1;R<$.length;R++){let E=zt($[R-1]);if(E)st[$[R]]=E+(st[$[R]]?Math.max(18,st[$[R]]+(this.K[$[R]].badges.length?14:0)):18)}let Et=($,R)=>R===0?0:Math.max(this.L.stack,st[$]||0),Wt=($)=>$.reduce((R,E,O)=>R+K[E]+Et(E,O),0),Nt={};for(let $ of Object.values(W)){let R=0;$.forEach((E,O)=>{R+=Et(E,O),Nt[E]=R,R+=K[E]})}for(let $ of Object.values(W)){let R=$[0];if(this.K[R].kind!=="service")continue;let E=l(R).filter((O)=>A[O]===A[R]&&B[O]!==B[R]&&this.K[W[`${B[O]},${A[O]}`][0]].kind!=="service").map((O)=>Nt[O]+Math.min(K[O],80));K[R]=Math.max(K[R],...E)}let Ht=Array(x).fill(0),Rt=Array(x).fill(0);for(let[$,R]of Object.entries(W)){let E=Number($.split(",")[1]),O=Wt(R);Ht[E]=Math.max(Ht[E],O),Rt[E]=Math.max(Rt[E],O+zt(R[R.length-1]))}let Tt=i&&!s&&new Set(Object.values(e?C:v).map(($)=>$%3)).size>1,Zt=this.L.margin+(!e&&Tt?this.L.lane:0),It=[],Yt=Zt;for(let $=0;$<w;$++)It[$]=Yt,Yt+=D[$]+($<w-1?yt[$]:0);let qt=Yt,pe=qt-Zt,Oe=dt?Math.min(Math.max(pe,300),dt):Math.max(pe,300),Pt=s?[]:ht(t.thesis,Oe,this.ty.thesis),Dt=this.L.margin,Xt=Dt+Pt.length*this.ty.thesis.lh,Jt=Xt+(s?14:e&&Tt?64:62),S=[],P=Jt;for(let $=0;$<x;$++)S[$]=P,P+=Rt[$]+($<x-1?it[$]:0);let F=P,U={};for(let[$,R]of Object.entries(W)){let[E,O]=$.split(",").map(Number),I=S[O];R.forEach((V,G)=>{I+=Et(V,G),U[V]={x:It[E],y:I,w:D[E],h:K[V]},I+=K[V]})}let _=new Map,tt={};for(let[$,R]of Object.entries(Ot)){let E=U[$];if(!E)continue;let O=E.y+E.h+10;for(let I of R){let V={x:E.x+Math.max(0,(E.w-I.w)/2),y:O,w:I.w,h:I.h},G=rt(V,4);_.set(I.ci,{r:G,inner:V,lines:I.lines,text:I.c.text}),tt[`__note_${I.ci}`]=G,O+=I.h+10}}let et=($,R)=>{let E=$.map((N)=>U[N]),O=Math.min(...E.map((N)=>N.x)),I=Math.min(...E.map((N)=>N.y)),V=Math.max(...E.map((N)=>N.x+N.w)),G=Math.max(...$.map((N)=>U[N].y+U[N].h+Math.max(this.sil(this.K[N])==="chip"?8:0,zt(N))));return{x:O-R,y:I-R,w:V-O+R*2,h:G-I+R*2}},at=($)=>{let R=Math.min(...$.map((O)=>O.x)),E=Math.min(...$.map((O)=>O.y));return{x:R,y:E,w:Math.max(...$.map((O)=>O.x+O.w))-R,h:Math.max(...$.map((O)=>O.y+O.h))-E}},ct=[],ft={};for(let $ of t.frames){if($.scope==="machine")continue;let R=t.blocks.filter((O)=>O.frame===$.id).map((O)=>O.id);if(!R.length)continue;let E=et(R,this.L.frame);if($.scope==="process")ft[$.id]=E;ct.push({f:$,rect:E})}for(let $ of t.frames.filter((R)=>R.scope==="machine")){let R=t.blocks.filter((O)=>O.frame===$.id).map((O)=>O.id),E=[...R.length?[et(R,this.L.frame)]:[],...t.frames.filter((O)=>O.parent===$.id&&ft[O.id]).map((O)=>rt(ft[O.id],this.L.inset))];if(E.length)ct.push({f:$,rect:at(E)})}ct.sort(($,R)=>($.f.scope==="machine"?0:1)-(R.f.scope==="machine"?0:1));let gt=Pt.length?Math.max(...Pt.map(($)=>lt($,this.ty.thesis)))+6:0,Ct=[...t.blocks.map(($)=>rt(U[$.id],$.critical&&!s?14:2)),...Object.values(tt),...t.blocks.map(($)=>this.marksZone($.id,U[$.id])).filter(Boolean),...gt?[{x:Zt,y:Dt,w:gt,h:Xt-Dt+8}]:[]],te=[...Ct];for(let $ of ct){let R=lt($.f.label,this.ty.frame)+10,E=this.ty.frame.lh+2,O=$.rect,I={x:O.x+14,y:O.y-E/2,w:R,h:E},V={x:O.x+14,y:O.y+O.h-E/2,w:R,h:E},G=$.f.scope==="process"?[V,{...V,x:O.x+O.w-14-R},I]:[I,{...I,x:O.x+O.w-14-R}],N=(X)=>te.filter((ot)=>Le(rt(X,2),ot)),Q=(X)=>!N(X).length,Z=G.find(Q);if(!Z&&$.f.scope!=="process"){let X={...I,y:Math.min(...N(I).map((bt)=>bt.y))-E-3},ot=X.y+E/2;if(O.y-ot<=40&&Q(X))Z=X,$.rect={...O,y:ot,h:O.h+O.y-ot}}if(!Z&&s){$.label=null;continue}if(!Z)Z=[...G,V,{...V,x:O.x+O.w-14-R}].map((X)=>[X,te.reduce((ot,bt)=>ot+Le(X,bt),0)]).sort((X,ot)=>X[1]-ot[1])[0][0];$.label=Z,te.push(rt(Z,3))}let ve=[];if(Tt&&e)for(let $=0;$<w;$++){let R=t.blocks.filter((O)=>B[O.id]===$).map((O)=>r[O.id]),E=C[$]===0?t.lanes[0]:R.every((O)=>O===2)?t.lanes[2]:t.lanes[1];ve.push({text:E,x:It[$],y:Jt-40,w:D[$],vertical:!1})}else if(Tt)for(let $=0;$<x;$++)ve.push({text:t.lanes[v[$]%3],x:this.L.margin-6,y:S[$],h:Ht[$],vertical:!0});let $e=[...Object.values(U),...Object.values(tt),...ct.flatMap(($)=>$.label?[$.rect,$.label]:[$.rect]),...Pt.length?[{x:Zt,y:Dt,w:Math.max(pe,gt),h:Xt-Dt}]:[]],Me=at($e),oe=this.st.stack&&w===1?22:40,ae=[It[0]-oe,...It.slice(0,-1).map(($,R)=>$+D[R]+yt[R]/2),qt+oe],ie=[Jt-26,...S.slice(0,-1).map(($,R)=>$+Rt[R]+it[R]/2),F+40];return{box:U,text:q,frames:ct,lanes:ve,thesis:{x:Zt,y:Dt,lines:Pt,w:gt},vg:ae,hg:ie,ext:Me,colX:It,colW:D,rowY:S,rowH:Ht,gx:B,gy:A,col:f,fixed:Ct,noteSpots:_,noteObs:tt}}route(){let t=this.G,e=this.B,s=rs({...t.box,...t.noteObs},t.vg,t.hg,t.frames.map((g)=>g.label).filter(Boolean)),n=this.st.stack&&t.colX.length===1?t.vg[t.vg.length-1]:null,o=n==null?null:new Set((e.callouts||[]).filter((g)=>g.link).map((g)=>{let[d,f]=g.link.map((p)=>e.owner[p]);return e.links.findIndex((p)=>p.from===d&&p.to===f||p.from===f&&p.to===d)}).filter((g)=>g>=0)),a=n==null?null:new Set(e.paths.flatMap((g)=>g.steps.filter((d)=>d.from!==d.to).map((d)=>this.linkFor(d.from,d.to))).filter((g)=>g>=0)),i=e.links.map((g,d)=>d).sort((g,d)=>(this.SM.on[d]?1:0)-(this.SM.on[g]?1:0)||(this.rec.has(g)?1:0)-(this.rec.has(d)?1:0)||(e.links[g].kind==="sync"?0:1)-(e.links[d].kind==="sync"?0:1)||g-d),l=[],r=[],u={};for(let g of i){let d=e.links[g],f=!this.SM.on[g]&&(o?.has(g)||a?.has(g))?n:null,p=s(d.from,d.to,l,f,o?.has(g)?200:40),c=[d.from,d.to].sort().join("|"),b=u[c]=(u[c]||0)+1;if(b>1&&p.straight){let y=(b%2===0?1:-1)*Math.ceil((b-1)/2)*10,L=p.pts[0][1]===p.pts[1][1]?1:0;for(let M of p.pts)M[L]+=y}r[g]=p,l.push(p.pts)}cs(r),this.spread(r);let h=[...r.filter(Boolean).map((g)=>g.pts),...this.SM.rails.map((g)=>ue([...r[g.link].pts].reverse(),-13))],m=(g)=>h.some((d)=>this.crossesRect(d,rt(g,3)));for(let g of t.frames){let d=g.label;if(!d||!m(d))continue;let f=[...t.fixed,...t.frames.filter((y)=>y!==g&&y.label).map((y)=>rt(y.label,3))],p=(y)=>!m(y)&&f.every((L)=>!Le(y,L)),b=[...new Set([d.y,g.rect.y-d.h/2,g.rect.y+g.rect.h-d.h/2])].flatMap((y)=>Array.from({length:Math.max(0,Math.floor((g.rect.w-d.w-28)/12)+1)},(L,M)=>({...d,x:g.rect.x+14+M*12,y}))).find(p);if(b)Object.assign(d,b)}this.go=s,this.taken=l,this.routes=r}spread(t){let e=new Map,s=this.B;t.forEach((o,a)=>{if(!o||o.loose)return;let i=s.links[a];[[0,i.from],[o.pts.length-1,i.to]].forEach(([l,r])=>{let u=o.pts[l],h=this.G.box[r],m=Math.abs(u[0]-h.x)<1?"l":Math.abs(u[0]-h.x-h.w)<1?"r":Math.abs(u[1]-h.y)<1?"t":"b",g=`${r}:${m}`;if(!e.has(g))e.set(g,[]);e.get(g).push({r:o,pi:l,ax:m==="l"||m==="r"?1:0,bx:h})})});let n=(o,a)=>{if(o.r.straight)for(let i of o.r.pts)i[o.ax]+=a;else{o.r.pts[o.pi][o.ax]+=a;let i=o.pi===0?1:o.pi-1;o.r.pts[i][o.ax]+=a}};for(let o of e.values()){if(o.length<2)continue;o.sort((a,i)=>a.r.pts[a.pi][a.ax]-i.r.pts[i.pi][i.ax]);for(let a=1;a<o.length;a++){let i=o[a-1].r.pts[o[a-1].pi][o[a-1].ax],l=o[a],r=l.r.pts[l.pi][l.ax];if(r-i>=16)continue;let u=l.ax===1?l.bx.y+l.bx.h-8:l.bx.x+l.bx.w-8;n(l,Math.min(i+16,u)-r)}}for(let[o,a]of e){if(!o.endsWith(":t"))continue;let i=a[0].bx,l=this.marksZone(o.slice(0,-2),i);if(!l)continue;let r=l.x-10;for(let u of[...a].sort((h,m)=>m.r.pts[m.pi][0]-h.r.pts[h.pi][0])){let h=u.r.pts[u.pi][0];if(h<=r){r=h-16;continue}if(r<i.x+8)break;n(u,r-h),r-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>rt(s,3));for(let s of Object.values(t.noteObs||{}))e.push(rt(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,o]=t[s],[a,i]=t[s+1];if(Math.max(n,a)>e.x&&Math.min(n,a)<e.x+e.w&&Math.max(o,i)>e.y&&Math.min(o,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[o,a]of Object.entries(e||{}))if(a!=null)n.setAttribute(o,a);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,o,a,i){let l=this.el("text",{x:e,y:s,"font-size":o.size,"font-weight":o.weight,class:`${o.sans?"t-sans ":""}${a||""}`,"text-anchor":i||"start"},t);return n.forEach((r,u)=>{let h=this.el("tspan",{x:e,dy:u===0?0:o.lh},l);h.textContent=r}),l}render(){this.G=this.arrange(),this.route();let t=this.G;if(this.band=this.frameBand(),this.band&&t.thesis.lines.length)t.thesis.x=vt(t.thesis.x,this.band.x0,Math.max(this.band.x0,this.band.x1-t.thesis.w)),t.ext=this.union([...Object.values(t.box),...Object.values(t.noteObs),...t.frames.flatMap((a)=>a.label?[a.rect,a.label]:[a.rect]),{x:t.thesis.x,y:t.thesis.y,w:t.thesis.w,h:t.thesis.lines.length*this.ty.thesis.lh}]);this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let o=this.el("g",{class:"overview"},this.svg);this.layers={ov:o,frames:this.el("g",{},o),lanes:this.el("g",{class:"lanes"},o),links:this.el("g",{},o),captions:this.el("g",{},o),spineRing:this.el("g",{class:"spine"},o),pathRing:this.el("g",{},o),blocks:this.el("g",{},o),spine:this.el("g",{class:"spine"},o),labels:this.el("g",{},o),notes:this.el("g",{},o),path:this.el("g",{class:"pathlayer"},o),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let a of this.B.blocks)this.drawBlock(a);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,o)=>{if(n&&!this.rec.has(o))for(let[a,i]of n.pts)t.push({x:a-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=wt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((o)=>lt(o,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=xn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=wt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let o=t.label;if(o)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),o.x+5,o.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),o=lt(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],a=this.text(this.layers.lanes,t.x,s,o,this.T.lane,"t-caps t-ink3","middle");a.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),a.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(m,g,d)=>this.R(m,g,d),s=(m)=>this.O(m);return{gear:(m,g,d,f)=>{e("k-ink2",t.circle(g,d,f*2,s({strokeWidth:1.6})),m),e("k-ink2",t.circle(g,d,f*0.8,s({strokeWidth:1.3})),m);for(let p=0;p<8;p++){let c=p*Math.PI/4;e("k-ink2",t.line(g+Math.cos(c)*f,d+Math.sin(c)*f,g+Math.cos(c)*(f+4),d+Math.sin(c)*(f+4),s({strokeWidth:2,roughness:0.6})),m)}},person:(m,g,d,f,p)=>{let c=p||"k-ink2";e(c,t.circle(g,d,16*f,s({strokeWidth:1.6})),m),e(c,t.line(g,d+8*f,g,d+30*f,s({strokeWidth:1.6})),m),e(c,t.line(g-11*f,d+16*f,g+11*f,d+16*f,s({strokeWidth:1.6})),m),e(c,t.line(g,d+30*f,g-9*f,d+44*f,s({strokeWidth:1.6})),m),e(c,t.line(g,d+30*f,g+9*f,d+44*f,s({strokeWidth:1.6})),m)},key:(m,g,d,f,p)=>{let c=p||"k-ink2";e(c,t.circle(g,d,34*f,s({strokeWidth:1.8})),m),e(c,t.circle(g,d,10*f,s({strokeWidth:1.4})),m),e(c,t.line(g+17*f,d,g+78*f,d,s({strokeWidth:2})),m),e(c,t.line(g+60*f,d,g+60*f,d+13*f,s({strokeWidth:2})),m),e(c,t.line(g+72*f,d,g+72*f,d+10*f,s({strokeWidth:2})),m)},cycle:(m,g,d,f,p,c)=>{let b=p||"k-ink2",y=c||1.8,L=-0.3,M=Math.PI*1.65,T=(C)=>[g+Math.cos(C)*f,d+Math.sin(C)*f],[B,A]=T(-0.3),[w,x]=T(M);e(b,t.path(`M ${B} ${A} A ${f} ${f} 0 1 1 ${w} ${x}`,s({strokeWidth:y})),m);let v=Math.atan2(Math.cos(M),-Math.sin(M));e(b,t.line(w,x,w-Math.cos(v-0.5)*7,x-Math.sin(v-0.5)*7,s({strokeWidth:y})),m),e(b,t.line(w,x,w-Math.cos(v+0.5)*7,x-Math.sin(v+0.5)*7,s({strokeWidth:y})),m)},plug:(m,g,d)=>{e("k-ink2",t.rectangle(g-8,d-4,16,12,s({strokeWidth:1.6})),m),e("k-ink2",t.line(g-4,d-4,g-4,d-11,s({strokeWidth:1.8})),m),e("k-ink2",t.line(g+4,d-4,g+4,d-11,s({strokeWidth:1.8})),m),e("k-ink2",t.line(g,d+8,g,d+14,s({strokeWidth:1.6})),m)},shield:(m,g,d)=>e("k-ink2",t.path(`M ${g} ${d-9} L ${g+8} ${d-6} L ${g+7} ${d+3} Q ${g+4} ${d+8} ${g} ${d+10} Q ${g-4} ${d+8} ${g-7} ${d+3} L ${g-8} ${d-6} Z`,s({strokeWidth:1.5})),m),prompt:(m,g,d)=>{e("k-ink2",t.linearPath([[g-7,d-5],[g-1,d],[g-7,d+5]],s({strokeWidth:1.6})),m),e("k-ink2",t.line(g+1,d+6,g+8,d+6,s({strokeWidth:1.6})),m)},sheet:(m,g,d)=>{e("k-ink2",t.polygon([[g-7,d-9],[g+3,d-9],[g+7,d-5],[g+7,d+9],[g-7,d+9]],s({strokeWidth:1.4})),m)}}}glyph(t,e,s,n,o,a){let i=this.rc,l=a||"k-ink2",r=o/44,u=Math.max(1.1,1.7*Math.min(1,r*1.15)),h=(w)=>this.O({strokeWidth:u,roughness:0.7,bowing:0.6,...w}),m=(w)=>s+w*r,g=(w)=>n+w*r,d=(w)=>this.R(l,w,e),f=(w,x,v,C,z)=>d(i.line(m(w),g(x),m(v),g(C),h(z))),p=(w,x)=>d(i.linearPath(w.map(([v,C])=>[m(v),g(C)]),h(x))),c=(w,x)=>d(i.polygon(w.map(([v,C])=>[m(v),g(C)]),h(x))),b=(w,x,v,C)=>d(i.circle(m(w),g(x),v*r,h(C))),y=(w,x,v,C,z)=>d(i.rectangle(m(w),g(x),v*r,C*r,h(z))),L=(w,x,v,C,z)=>d(i.ellipse(m(w),g(x),v*r,C*r,h(z))),M=(w,x)=>d(i.path(w.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,(v,C,z)=>`${m(+C)} ${g(+z)}`),h(x))),T=(w,x,v)=>{p([[w-Math.cos(v-0.55)*6,x-Math.sin(v-0.55)*6],[w,x],[w-Math.cos(v+0.55)*6,x-Math.sin(v+0.55)*6]])},B=(w,x,v,C)=>{f(w,x,v,C),T(v,C,Math.atan2(C-x,v-w))},A={relay:()=>{f(-20,-7,20,-7),f(-20,7,20,7),B(-14,-1,10,-1),B(14,13,-10,13),p([[-20,-15],[-20,15]]),p([[20,-15],[20,15]])},gate:()=>{f(-20,20,20,20),f(0,2,0,20,{strokeWidth:u*1.4}),b(0,-2,9),f(4,-2,22,-2),f(-2,2,-11,17),f(-2,-6,-11,-21),y(-6,16,12,4)},router:()=>{f(-21,0,-6,0),B(-6,0,18,-15),B(-6,0,20,0),B(-6,0,18,15),b(-6,0,5)},guard:()=>{c([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),p([[-7,0],[-2,6],[8,-7]],{strokeWidth:u*1.3})},queue:()=>{for(let w of[-13,0,13])f(-21,w+6,8,w+6,{strokeWidth:u*0.7}),y(-19,w-4,7,8),y(-9,w-4,7,8);f(12,-19,12,19,{strokeWidth:u*1.6}),B(13,0,22,0)},pool:()=>{y(-12,-19,30,22),y(-16,-12,30,22),y(-20,-5,30,22),b(-5,6,8),f(-5,1,-5,6),f(-5,6,-1,8)},log:()=>{for(let w=0;w<4;w++)y(-21+w*10,-3,9,12);f(19,-3,19,9,{strokeLineDash:[2,3]}),B(14,-20,14,-7)},recovery:()=>{L(0,-2,16,6),f(-8,-2,-8,8),f(8,-2,8,8),M("M -8,8 Q 0,12 8,8"),M("M 13,-14 A 18 18 0 1 1 -14,-13"),T(-14,-13,-2.3)},handoff:()=>{y(-22,-9,14,18,{strokeLineDash:[4,3]}),y(8,-9,14,18),B(-6,0,6,0),c([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{M("M -21,0 Q 0,-20 21,0"),M("M -21,0 Q 0,20 21,0"),b(0,0,13),b(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{b(-10,0,18),b(-10,0,6),f(-1,0,21,0),f(15,0,15,7),f(20,0,20,5)},budget:()=>{M("M -19,8 A 19 19 0 0 1 19,8");for(let w of[-160,-125,-90,-55,-20]){let x=w*Math.PI/180;f(Math.cos(x)*15,8+Math.sin(x)*15,Math.cos(x)*19,8+Math.sin(x)*19)}B(0,8,11,-5),f(-21,13,21,13)},timer:()=>{b(0,0,38),f(0,0,0,-12),f(0,0,9,5);for(let[w,x]of[[0,-16],[16,0],[0,16],[-16,0]])f(w*0.85,x*0.85,w,x)},uploader:()=>{M("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),B(0,20,0,-6),f(-12,20,12,20)},codec:()=>{M("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),M("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),f(-3,-3,3,-3),f(-3,4,3,4)},compactor:()=>{for(let w of[-9,0,9])f(-6,w,6,w,{strokeWidth:u*1.3});B(-21,0,-10,0),B(21,0,10,0),f(-21,-14,-21,14),f(21,-14,21,14)},sweeper:()=>{f(16,-20,-2,4,{strokeWidth:u*1.3}),c([[-2,2],[5,8],[-6,20],[-18,12]]);for(let w of[0.3,0.6])f(-2+7*w,2+6*w,-18+18*w,12+8*w);b(12,16,2.5),b(18,12,2)},cache:()=>{c([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{b(0,0,36),f(-6,-9,-6,4,{strokeWidth:u*1.5}),f(6,-9,6,4,{strokeWidth:u*1.5}),f(0,10,0,16)},ui:()=>{y(-21,-15,42,30),f(-21,-7,21,-7);for(let w=0;w<3;w++)b(-16+w*6,-11,3);y(-15,-2,14,11),f(4,0,15,0),f(4,6,12,6)},tool:()=>{y(-21,-15,42,30),p([[-13,-6],[-5,0],[-13,6]],{strokeWidth:u*1.3}),f(-1,7,11,7,{strokeWidth:u*1.3})},docs:()=>{c([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),p([[6,-20],[6,-11],[15,-11]]);for(let w of[-4,3,10])f(-8,w,9,w,{strokeWidth:u*0.8})},sdk:()=>{c([[-15,-6],[5,-6],[5,16],[-15,16]]),c([[-15,-6],[-6,-16],[14,-16],[5,-6]]),c([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{b(0,0,22),b(0,0,8);for(let w=0;w<8;w++){let x=w*Math.PI/4;f(Math.cos(x)*11,Math.sin(x)*11,Math.cos(x)*16,Math.sin(x)*16,{strokeWidth:u*1.4})}}};(A[t]||A.module)()}storeGlyph(t,e,s,n,o,a){let i=o/44,l={x:s-20*i,y:n-16*i,w:40*i,h:30*i},r=os[t]||"pages";if(r==="key"){this.glyph("keys",e,s,n,o,a);return}this.outline(r,e,l,{cls:a||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let o=this.rc,a=(c,b)=>this.R(c,b,e),{mini:i,cls:l,...r}=n,u=(c)=>this.O({...r,...c}),{x:h,y:m,w:g,h:d}=s,f=l||"k-ink",p=i||1;if(t==="cylinder"){let c=10*p;a(f,o.ellipse(h+g/2,m+c,g,c*2,u())),a(f,o.line(h,m+c,h,m+d-c,u())),a(f,o.line(h+g,m+c,h+g,m+d-c,u())),a(f,o.path(`M ${h} ${m+d-c} A ${g/2} ${c} 0 0 0 ${h+g} ${m+d-c}`,u()));return}if(t==="bucket"){let c=13*p,b=Math.min(16*p,g*0.08);a(f,o.ellipse(h+g/2,m+c,g,c*2,u())),a(f,o.line(h,m+c,h+b,m+d,u())),a(f,o.line(h+g,m+c,h+g-b,m+d,u())),a(f,o.path(`M ${h+b} ${m+d} Q ${h+g/2} ${m+d+9*p} ${h+g-b} ${m+d}`,u()));return}if(t==="key"||t==="external"){let c=12*p;a(f,o.path(`M ${h+c} ${m} L ${h+g-c} ${m} Q ${h+g} ${m} ${h+g} ${m+c} L ${h+g} ${m+d-c} Q ${h+g} ${m+d} ${h+g-c} ${m+d} L ${h+c} ${m+d} Q ${h} ${m+d} ${h} ${m+d-c} L ${h} ${m+c} Q ${h} ${m} ${h+c} ${m} Z`,u()));return}if(t==="page"){a(f,o.polygon([[h,m],[h+g-18,m],[h+g,m+18],[h+g,m+d],[h,m+d]],u())),a(f,o.polygon([[h+g-18,m],[h+g-18,m+18],[h+g,m+18]],u({strokeWidth:1.4})));return}if(a(f,o.rectangle(h,m,g,d,u())),t==="service")a(f,o.line(h+6,m+4,h+6,m+d-4,u({strokeWidth:1.4})));if(t==="app"){a(f,o.line(h,m+20,h+g,m+20,u({strokeWidth:1.6})));for(let c=0;c<3;c++)a("k-ink2",o.circle(h+13+c*12,m+10,6,u({strokeWidth:1.2})))}if(t==="package")a(f,o.line(h,m+14,h+g,m+14,u({strokeWidth:1.4}))),a("k-ink2",o.line(h+g/2,m,h+g/2,m+14,u({strokeWidth:1.4})));if(t==="pages")a("k-ink3",o.linearPath([[h+6,m],[h+6,m-6],[h+g+6,m-6],[h+g+6,m+d-6],[h+g,m+d-6]],u({strokeWidth:1.3})));if(t==="chip")for(let c=0;c<7;c++){let b=h+(c+0.5)*g/7;a(f,o.line(b,m+d,b,m+d+8*p,u({strokeWidth:1.8*Math.max(p,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],o=n.k,a=this.sil(t),{x:i,y:l,w:r,h:u}=s;this.seed=wt(`block-${t.id}`);let h=!!this.o.compact,m=this.el("g",{class:"block","data-block":t.id,tabindex:h?null:0,role:h?null:"button","aria-label":h?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:l-8,width:r+16,height:u+16},m);let g=this.el("g",{class:"ring"},m);this.R("k-hl",this.rc.rectangle(i-7,l-7,r+14,u+14,this.O({strokeWidth:5,roughness:1.8})),g),this.el("rect",{class:"paper",x:i+2,y:l+2,width:r-4,height:u-4,rx:6},m);let d=this.doodle(),f=this.unbuilt(t),p={strokeWidth:2.3,...f?{strokeLineDash:[9,6],roughness:1.5}:{}};if(a==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,l+u-15,r-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),m);if(this.outline(a,m,s,p),m.addEventListener("click",(T)=>{if(this.dragMoved)return;T.stopPropagation(),this.pickShape(t.id)}),m.addEventListener("keydown",(T)=>{if(T.key==="Enter"||T.key===" ")T.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:m,box:s},h){if(this.text(m,i+o.l,l+o.t+this.ty.name.size-3,n.name,this.ty.name,""),f)this.pill(m,i+o.l,l+u-o.b-19,t.status,"warn");this.drawBadges(t,m);return}if(a==="actor")d.person(m,i+r-22,l+16,0.62),this.R("k-ink2",this.rc.rectangle(i+r-44,l+22,11,19,this.O({strokeWidth:1.3})),m);if(a==="service")d.gear(m,i+r-21,l+25,7);if(a==="worker")d.cycle(m,i+r-21,l+25,8);if(a==="external")d.plug(m,i+r-21,l+25);if(a==="key")d.key(m,i+r-42,l+28,0.38);if(t.kind==="log")for(let T=0;T<4;T++)this.R("k-ink2",this.rc.rectangle(i+r-o.r-68+T*17,l+u-o.b-15,13,9,this.O({strokeWidth:1.1,roughness:0.7})),m);let c=l+o.t+this.ty.name.size-3;this.text(m,i+o.l,c,n.name,this.ty.name,""),c+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(m,i+o.l,c,n.role,this.T.role,"t-ink2");let b=l+o.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(m,i+o.l,b,n.strip),b+=44;for(let T of n.heaps){let B=Math.max(46,T.lines.length*this.T.heap.lh+18);this.drawHeapIn(m,T,{x:i+10,y:b,w:r-20,h:B}),b+=B+8}let y=this.tagOf(t),L=l+u-o.b-19,M=i+o.l;if(y)M=this.pill(m,M,L,y,"")+6;if(f)this.pill(m,M,L,t.status,"warn");this.drawBadges(t,m)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let o=this.el("g",{class:"strip"},t);n.forEach((a,i)=>{let l=e+16+i*46;if(this.glyph((this.shapeOf(a)||{}).shape||"module",o,l,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(l+19,s+18,l+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),o)}),this.el("title",{},o).textContent=n.map((a)=>this.labelOf(a)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return lt(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,o){let a=this.pillW(n),i=this.el("g",{class:`pill ${o}`},t);return this.el("rect",{x:e,y:s,width:a,height:19,rx:9.5},i),this.text(i,e+7,s+14,[n.toUpperCase()],this.T.tag,`t-caps ${o==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+a}markList(t,e,s,n){let o=n.size+9;return t.map((a)=>{let i=a.tone==="ask",l=i?`? ${a.text}`:Se[a.tone]?`${Se[a.tone]} ${a.text}`:a.text,r=lt(l,n)+16,u=e-r;return e=u-6,i?{d:a,label:l,ask:i,x:u,y:s-3,w:r,h:27,ty:n}:{d:a,label:l,ask:i,x:u,y:s-o/2+7,w:r,h:o,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((a)=>a.x)),o=Math.min(...s.map((a)=>a.y));return{x:n-4,y:o-3,w:Math.max(...s.map((a)=>a.x+a.w))-n+8,h:Math.max(...s.map((a)=>a.y+a.h))-o+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=rt(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let l=this.el("g",{class:"bub"},t);this.el("title",{},l).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(l,e.x,e.y,e.w),this.text(l,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let o={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],a=this.el("g",{class:`bd ${yn[e.d.tone]}`},t);this.el("title",{},a).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},a),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},a);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},a);if(Se[e.d.tone]){let l=this.el("tspan",{class:o},i);l.textContent=Se[e.d.tone];let r=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":o},i);r.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${o}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let a=1;a<t.length-1;a++){let[i,l]=t[a-1],[r,u]=t[a],[h,m]=t[a+1],g=Math.hypot(r-i,u-l)||1,d=Math.hypot(h-r,m-u)||1,f=Math.min(s,g/2,d/2);n+=` L ${r-(r-i)/g*f} ${u-(u-l)/g*f} Q ${r} ${u} ${r+(h-r)/d*f} ${u+(m-u)/d*f}`}let o=t[t.length-1];return`${n} L ${o[0]} ${o[1]}`}drawArrow(t,e,s,n,o,a,i){this.R(a,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[l,r]=e[e.length-2],[u,h]=e[e.length-1],m=Math.atan2(h-r,u-l),g=9+s*1.6,d=(c)=>[u-Math.cos(m)*c,h-Math.sin(m)*c],f=(c,b)=>[u-Math.cos(m)*(c+g)+Math.cos(m+Math.PI/2)*b*g*0.5,h-Math.sin(m)*(c+g)+Math.sin(m+Math.PI/2)*b*g*0.5];if(o==="fill"){let[c,b,y]=[d(0),f(0,1),f(0,-1)];this.el("path",{d:`M ${c[0]} ${c[1]} L ${b[0]} ${b[1]} L ${y[0]} ${y[1]} Z`,class:i},t);return}let p=(c)=>{let b=d(c),y=f(c,1),L=f(c,-1);this.R(a,this.rc.linearPath([y,b,L],this.O({strokeWidth:s,roughness:0.6})),t)};if(p(0),o==="double")p(7)}drawAck(){if(this.o.compact)return;this.seed=wt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((L)=>this.SM.on[L].includes(t)),n=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,[o,a]=n;if(this.band&&n.length>2){let L=-1;for(let M=0;M<n.length-1;M++){let T=Math.hypot(n[M+1][0]-n[M][0],n[M+1][1]-n[M][1]);if(T>L)L=T,o=n[M],a=n[M+1]}}let i=Math.abs(o[1]-a[1])<Math.abs(o[0]-a[0]),l=(L)=>{let M=o[0]+(a[0]-o[0])*L,T=o[1]+(a[1]-o[1])*L;return{cx:M,cy:T,bar:i?{x:M-4,y:T-19,w:8,h:38}:{x:M-19,y:T-4,w:38,h:8}}},r=this.obstacles(),u=(L)=>r.reduce((M,T)=>M+Le(rt(L.bar,2),T),0),h=[0.3,0.2,0.42,0.12,0.55,0.65].map(l).filter((L)=>this.place.free(rt(L.bar,6))),m=[...this.routes.filter(Boolean).map((L)=>L.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],g=(L)=>!m.some((M)=>this.crossesRect(M,L)),d=[this.waitSize(e,140),this.waitSize(e,80)],f=({cx:L,cy:M,bar:T},B)=>(i?[[T.x+T.w+3,M-B.h-3],[T.x+T.w+3,M+3],[T.x-B.w-3,M-B.h-3],[T.x-B.w-3,M+3],[L-B.w/2,T.y-B.h-2],[L-B.w/2,T.y+T.h+2]]:[[T.x+T.w+4,M-B.h/2],[T.x-B.w-4,M-B.h/2],[L+3,T.y-B.h-2],[L+3,T.y+T.h+2]]).map(([A,w])=>({x:A,y:w,w:B.w,h:B.h})),p=(L)=>!this.band||L.x>=this.band.x0&&L.x+L.w<=this.band.x1,c=[!0,!1].flatMap((L)=>[!0,!1].flatMap((M)=>h.flatMap((T)=>d.flatMap((B)=>f(T,B).filter((A)=>this.place.free(A)&&(!L||p(A))&&(!M||g(A))).map((A)=>({x:T,r:A,z:B}))))))[0],b=c?c.x:h[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(l).reduce((L,M)=>u(M)<u(L)?M:L);this.place.add(rt(b.bar,3)),this.checks[`bar${t}`]=rt(b.bar,3);let y=c?{r:c.r,z:c.z}:{r:this.place.around(d[0],rt(b.bar,4),m),z:d[0]};if(c)this.place.add(y.r);if(y.r)this.checks[`lab${t}`]=y.r;return{...b,horiz:i,cap:y}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:o,horiz:a,cap:i}=this.bars[t],l=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},l).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:o.x,y:o.y,width:o.w,height:o.h},l),this.R("k-red",this.rc.rectangle(o.x,o.y,o.w,o.h,this.O({strokeWidth:1.8,roughness:0.6})),l);for(let u=1;u<4;u++){let h=u/4;if(a)this.R("k-red",this.rc.line(o.x,o.y+o.h*h-3,o.x+o.w,o.y+o.h*h+3,this.O({strokeWidth:2.2,roughness:0.4})),l);else this.R("k-red",this.rc.line(o.x+o.w*h-3,o.y,o.x+o.w*h+3,o.y+o.h,this.O({strokeWidth:2.2,roughness:0.4})),l)}if(this.el("circle",{cx:a?s:o.x,cy:a?o.y:n,r:4,class:"disc stop"},l),this.placed.push(rt(o,4)),!i.r)return;let r=this.el("g",{class:"ack-lab"},l);this.drawRows(r,i.r,i.z,"plain"),r.querySelectorAll("text").forEach((u)=>u.setAttribute("class","t-red halo")),this.placed.push(i.r)}fitInline(){return!!(this.o.noCompact&&!this.o.dialog&&!this.o.fill)}wideInline(){return this.fitInline()&&this.st.layout==="wide"}frameW(t=this.st.stack){if(!this.fitInline()&&!(this.o.dialog&&t))return 0;let e=this.canvas.getBoundingClientRect().width;return e?Math.max(0,Math.floor(e/0.84-this.margin(!1,t)*2)-2):0}stepLabelW(t,e=[],s=null){if(!this.st.stack||!this.band||!this.G?.colX?.length)return 0;let{x0:n,x1:o}=this.band,a=this.G.colX[0],i=a+this.G.colW[0],l=36;if(!t||t.length<2){let g=i;if(s){for(let p of e)for(let c=0;c<p.length-1;c++)if(Math.abs(p[c][0]-p[c+1][0])<1&&p[c][0]>g&&Math.min(p[c][1],p[c+1][1])<s.y+s.h+16&&Math.max(p[c][1],p[c+1][1])>s.y-12)g=p[c][0]}let d=[12,26,44].map((p)=>i+8+p).find((p)=>p>g)??g+4,f=o-d-l;return f>=68?Math.min(this.L.labelW,Math.floor(f)):Math.max(68,Math.floor(Math.min(this.G.colW[0],o-n-8)-l))}let r=[t[0],t[1],-1];for(let g=0;g<t.length-1;g++){let d=Math.abs(t[g+1][0]-t[g][0])+Math.abs(t[g+1][1]-t[g][1]);if(d>r[2])r=[t[g],t[g+1],d]}let[u,h]=r;if(Math.abs(u[0]-h[0])<1&&u[0]>i){let g=Math.min(u[1],h[1]),d=Math.max(u[1],h[1]),f=u[0];for(let c of e)for(let b=0;b<c.length-1;b++)if(Math.abs(c[b][0]-c[b+1][0])<1&&c[b][0]>f&&Math.min(c[b][1],c[b+1][1])<d&&Math.max(c[b][1],c[b+1][1])>g)f=c[b][0];let p=o-(f+12)-l;if(p>=68)return Math.min(this.L.labelW,Math.floor(p));return Math.min(this.L.labelW,Math.max(68,Math.floor(u[0]-6-n-l)))}let m=Math.abs(u[0]-h[0])<1?u[0]<a?o-(u[0]+6):Math.max(o-(u[0]+6),u[0]-6-n):o-n-8;return Math.min(this.L.labelW,Math.max(68,Math.floor(m-l)))}frameBand(){let t=this.frameW();if(!t||!this.G?.colX?.length)return null;let e=[...Object.values(this.G.box),...Object.values(this.G.noteObs||{}),...this.G.frames.flatMap((i)=>i.label?[i.rect,i.label]:[i.rect])];this.routes.forEach((i,l)=>{if(i&&!this.rec.has(l))for(let[r,u]of i.pts)e.push({x:r-6,y:u-6,w:12,h:12})});for(let i of this.SM?.rails||[]){let l=this.routes[i.link];if(!l)continue;let r=this.B.spine.steps[i.i]?.waitsFor?24:6;for(let[u,h]of ue([...l.pts].reverse(),-13))e.push({x:u-r,y:h-r,w:r*2,h:r*2})}let s=Math.min(...e.map((i)=>i.x)),n=Math.max(...e.map((i)=>i.x+i.w)),o=Math.max(0,t-(n-s)),a=this.st.stack?Math.max(0,Math.min(o,26-(this.G.colX[0]-s))):o/2;return{x0:s-a,x1:n+(o-a)}}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}drawLinks(){let t=this.B,e=He(this.obstacles(),this.band||this.stackBand(),this.st.stack);this.place=e,this.placed=[];let s=this.G.frames.map(({rect:r})=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h],[r.x,r.y]]),n=[...this.routes.filter(Boolean).map((r)=>r.pts),...s];this.labEls=[],this.linkEls=[];let o=(r,u,h)=>{let m=e(r,u,h);if(m)this.placed.push(m.r);return m};this.leads=[];let a=(r,u,h)=>{if(!u||!u.leader)return;this.leads.push(u.leader),this.R(`${h||"k-ink3"} lead`,this.rc.line(u.leader[0][0],u.leader[0][1],u.leader[1][0],u.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),r)};this.leader=a,this.railPts={};for(let r of this.SM.rails)this.railPts[r.i]=ue([...this.routes[r.link].pts].reverse(),-13);this.loosePts={};for(let r of this.SM.free){let u=t.spine.steps[r];if(u.from!==u.to)this.loosePts[r]=this.loose(u.from,u.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((r,u)=>{if(r.waitsFor)this.bars[u]=this.waitBar(u,r.waitsFor)});let i=t.links.map((r,u)=>u).sort((r,u)=>(this.SM.on[u]?1:0)-(this.SM.on[r]?1:0)||(this.rec.has(r)?1:0)-(this.rec.has(u)?1:0)||r-u);for(let r of i){let u=t.links[r],h=this.routes[r],m=!!this.SM.on[r],g=wn[u.kind];this.seed=wt(`link-${r}-${u.from}-${u.to}`);let d=this.rec.has(r)&&!m?" rec":"",f=this.el("g",{class:`link${d}`,"data-link":r},this.layers.links);this.drawArrow(f,h.pts,m?2.8:g.sw,m?null:g.dash,m?"fill":g.head,m?"k-marker":g.cls,m?"fh-marker":g.fh),this.linkEls[r]=f;let p=this.linkLabel(r);if(!p)continue;let c=o(p,h.pts,n.filter((y)=>y!==h.pts));if(!c)continue;let b=this.el("g",{class:`lab${d}`,"data-link":r},this.layers.labels);if(a(b,c),this.drawRows(b,c.r,p,m?"spine":"plain",m?(y,L)=>this.wireStep(y,L.n,null):null),m&&u.label){let y=this.rowsOf([{text:u.label}],this.T.link),L=this.el("g",{class:"lab plain gone","data-link":r},this.layers.labels);this.drawRows(L,{x:c.r.x+(c.r.w-y.w)/2,y:c.r.y+(c.r.h-y.h)/2,w:y.w,h:y.h},y,"plain"),this.labEls.push({g:L,i:r,plain:!0})}this.labEls.push({g:b,i:r,spine:m})}let l=this.layers.spine;for(let r of this.SM.rails){let u=this.railPts[r.i];this.seed=wt(`rail-${r.i}`);let h=this.el("g",{class:"step","data-step":r.i},l);this.drawArrow(h,u,1.6,null,"open","k-marker","fh-marker");let m=this.rowsOf([{n:r.i,text:t.spine.steps[r.i].say,tone:"marker"}],this.T.step),g=o(m,u,n);if(g)a(h,g,"k-marker"),this.drawRows(h,g.r,m,"spine");this.wireStep(h,r.i,null)}for(let r of this.SM.free){let u=t.spine.steps[r],h=this.el("g",{class:"step","data-step":r},l);this.seed=wt(`spine-free-${r}`),this.drawLoose(h,u,t.spine.steps,"marker",!1,this.T.step,r,this.el("g",{class:"step","data-step":r},this.layers.spineRing),e,n),this.wireStep(h,r,null)}this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,o]=[t,e].sort(),a=this.go(n,o,this.taken).pts;return{pts:ue(n===t?a:[...a].reverse(),9)}}drawLoose(t,e,s,n,o,a,i,l,r,u=[]){let h=e.from===e.to?null:this.loose(e.from,e.to,s),m=this.stepLabelW(h?h.pts:null,u,e.from===e.to?this.G.box[e.from]:null),g=this.rowsOf([{n:i,text:e.say,tone:n}],a,m||void 0,!!m),d=this.el("g",{class:"step","data-step":i}),f=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",p=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let y=this.G.box[e.from],L=this.heapBox(e),M=l||t;if(L){let A=this.el("g",{class:"hl"},M);this.R("k-hl",this.rc.rectangle(L.x-4,L.y-4,L.w+8,L.h+8,this.O({strokeWidth:8,roughness:1.2})),A),this.R(f,this.rc.rectangle(L.x-3,L.y-3,L.w+6,L.h+6,this.O({strokeWidth:2.4,roughness:1.1})),M);let w=r.around(g,{x:y.x,y:L.y,w:y.w,h:y.y+y.h-L.y},u);if(w){let x=(D,q,K,j)=>q<K?[q,K-3]:D>j?[D,j+3]:Array(2).fill((Math.max(D,K)+Math.min(q,j))/2),[v,C]=x(w.x,w.x+w.w,L.x,L.x+L.w),[z,H]=x(w.y,w.y+w.h,L.y,L.y+L.h),W=[[v,z],[C,H]];this.drawArrow(t,W,2,o?[8,6]:null,"fill",f,f.replace("k-","fh-")),this.drawRows(d,w,g,p),this.placed.push(w)}return t.append(d),d}let T=this.el("g",{class:"hl"},M);this.R("k-hl",this.rc.rectangle(y.x-9,y.y-9,y.w+18,y.h+18,this.O({strokeWidth:9,roughness:1.2})),T),this.R(f,this.rc.rectangle(y.x-6,y.y-6,y.w+12,y.h+12,this.O({strokeWidth:2.4,roughness:1.3,...o?{strokeLineDash:[10,7]}:{}})),M);let B=r.around(g,rt(y,8),u);if(B)this.drawRows(d,B,g,p),this.placed.push(B);return t.append(d),d}let c=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(h.pts),this.O({strokeWidth:12,roughness:0.5})),c),this.drawArrow(this.el("g",{class:"loose"},t),h.pts,2.6,o?[11,8]:null,"fill",f,f.replace("k-","fh-"));let b=r(g,h.pts,[...u,h.pts],u.length>0);if(b)this.leader(d,b,f),this.drawRows(d,b.r,g,p),this.placed.push(b.r);return t.append(d),d}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((o)=>t.at.includes(o)||t.flows.some((a)=>this.flows[a]&&(this.flows[a].from===o||this.flows[a].to===o)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,o){let a=e.y+3;for(let i of s.rows){let l=this.el("g",{},t);this.el("rect",{x:e.x,y:a-2,width:e.w,height:i.h+4,fill:"transparent"},l);let r=e.x+4;if(i.n!=null){let g=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:r+11,cy:a+11,r:11,class:`disc${g}`},l),this.text(l,r+11,a+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),r+=28}let u=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",h=s.ty.lh,m=i.n!=null&&i.lines.length===1?a+11-h/2:a;if(this.text(l,r,m+s.ty.size-2,i.lines,s.ty,`${u} halo`),o&&i.n!=null)o(l,i);a+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s,n)=>{let o=this.G.noteSpots&&this.G.noteSpots.get(n);if(o){this.placed.push(o.r),this.drawSticky(this.layers.notes,o.inner,o.lines,o.text);return}let a=this.st.stack&&this.band?Math.min(130,Math.max(84,this.band.x1-(this.G.colX[0]+this.G.colW[0])-52)):this.st.stack?130:176,i=ht(s.text,a,this.T.note),l=Math.max(...i.map((m)=>lt(m,this.T.note)))+24,r=i.length*this.T.note.lh+18;if(s.link){let[m,g]=s.link.map((c)=>this.B.owner[c]),d=this.B.links.findIndex((c)=>c.from===m&&c.to===g||c.from===g&&c.to===m),f=d>=0&&this.routes[d];if(!f)return;let p=this.place({w:l+8,h:r+8},f.pts,e);if(!p)return;if(this.placed.push(p.r),p.leader)this.R("k-ink3 lead",this.rc.line(p.leader[0][0],p.leader[0][1],p.leader[1][0],p.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,rt(p.r,-4),i,s.text);return}let u=this.G.box[s.block];if(!u)return;let h=this.place.around({w:l+8,h:r+8},rt(u,2),e,this.extent());if(!h)return;this.placed.push(h),this.drawSticky(this.layers.notes,rt(h,-4),i,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((d)=>d.flows)):null;this.litLinks=e?new Set(this.B.links.map((d,f)=>d.flows.some((p)=>s.has(p))?f:-1).filter((d)=>d>=0)):null;for(let d of this.labEls||[]){let f=e&&e.steps.some((c)=>c.from!==c.to&&this.linkFor(c.from,c.to)===d.i),p=!!e&&!this.litLinks.has(d.i);d.g.classList.toggle("gone",d.plain?!e||f||p:d.spine&&!!e||!!f||p)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((d)=>d instanceof Element?this.boxOf(d):d);for(let d of this.labEls||[])if(!d.g.classList.contains("gone"))n.push(this.boxOf(d.g));let o=He(n,this.band||this.stackBand(),this.st.stack),a={};e.steps.forEach((d)=>{if(d.from!==d.to){let f=this.linkFor(d.from,d.to);if(f>=0){let p=this.B.links[f].from===d.from?"f":"r";(a[f]=a[f]||new Set).add(p)}}});let i={};e.steps.forEach((d,f)=>{if(d.from!==d.to){let p=this.linkFor(d.from,d.to);if(p>=0){let c=a[p].size>1?`${p}:${this.B.links[p].from===d.from?"f":"r"}`:String(p);(i[c]=i[c]||[]).push(f)}}});let l=e.steps.map((d)=>{if(d.from===d.to)return null;let f=this.linkFor(d.from,d.to);if(f<0)return null;let p=this.routes[f].pts;return this.B.links[f].from===d.from?p:a[f].size>1?ue([...p].reverse(),-11):[...p].reverse()}),r=e.steps.map((d)=>d.from!==d.to&&this.linkFor(d.from,d.to)<0?this.loose(d.from,d.to,e.steps).pts:null),u=this.st.stack&&this.band?[...this.routes.filter((d,f)=>d&&this.litLinks.has(f)).map((d)=>d.pts),...l.filter(Boolean)]:this.routes.filter(Boolean).map((d)=>d.pts),h=[],m=new Set,g=this.st.stack&&this.band?e.steps.map((d,f)=>f).sort((d,f)=>(e.steps[f].from===e.steps[f].to?1:0)-(e.steps[d].from===e.steps[d].to?1:0)||d-f):e.steps.map((d,f)=>f);for(let d of g){let f=e.steps[d],p=f.risk?"red":f.stop?"ink2":"marker",c=f.from===f.to?-1:this.linkFor(f.from,f.to);this.seed=wt(`path-${e.id}-${d}`);let b=this.el("g",{class:"step","data-step":d},t);if(c<0){let y=this.drawLoose(b,f,e.steps,p,!!f.risk,this.T.step,d,this.el("g",{class:"step","data-step":d},this.layers.pathRing),o,[...u,...r.filter((L,M)=>L&&M!==d)]);if(f.stop){let L=this.boxOf(b);this.octagon(b,L.x-12,L.y+11)}this.wireStep(y,d,e),h.push(y)}else{let y=this.B.links[c].from===f.from,L=a[c].size>1,M=l[d],T=L?`${c}:${y?"f":"r"}`:String(c),B=this.el("g",{class:"hl"},b);this.R("k-hl",this.rc.path(this.arrowPath(M),this.O({strokeWidth:12,roughness:0.5})),B);let A=p==="red"?"k-red":p==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(b,M,2.8,f.risk?[11,8]:null,"fill",A,A.replace("k-","fh-")),f.stop){let w=M.length>2?M[Math.floor(M.length/2)]:[(M[0][0]+M[1][0])/2,(M[0][1]+M[1][1])/2];this.octagon(b,w[0],w[1])}if(!m.has(T)){m.add(T);let w=i[T].map((H)=>{let W=e.steps[H];return{n:H,text:W.say,tone:W.risk?"red":W.stop?"ink2":"marker"}}),x=[...u,...r.filter(Boolean)],v=this.stepLabelW(M,x),C=this.rowsOf(w,this.T.step,v||void 0,!!v),z=o(C,M,x,!0);if(z){let H=this.el("g",{class:"step","data-step":d},t);this.leader(H,z,"k-marker"),this.drawRows(H,z.r,C,"spine",(W,D)=>this.wireStep(W,D.n,e)),h.push(H)}}}this.wireStep(b,d,e)}t.append(...h)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(o,a)=>[e+Math.cos(Math.PI/8+a*Math.PI/4)*10,s+Math.sin(Math.PI/8+a*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((o)=>o.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((x)=>this.items[x]),n=new Set(s),o=(x)=>this.items[x]&&this.items[x].type==="component",a=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=a&&a.scope==="process"?this.B.blocks.filter((x)=>x.id!==t&&x.frame===a.id).map((x)=>x.id):[],l=(x)=>{if(n.has(x))return x;let v=this.blockOf[x];if(!v||v===t)return null;return i.includes(v)?`sib:${v}`:`ghost:${v}`},r=Object.values(this.flows).filter((x)=>n.has(x.from)||n.has(x.to)),u=this.walkFlows(),h=e.kind==="worker",m=(x)=>x.kind!=="control"&&(h||x.critical||x.mode==="sync"),g=r.filter((x)=>n.has(x.to)&&o(x.to)&&!n.has(x.from)&&l(x.from)&&x.kind!=="control"),d=g.filter((x)=>u.has(x.id)).sort((x,v)=>u.get(x.id)-u.get(v.id)),f=g.filter((x)=>x.kind==="sync"),p=[...new Set((d.length?d:f.length?f:g).map((x)=>x.to))],c={},b=(x)=>{c[x]=0;let v=[x];while(v.length){let C=v.shift();for(let z of r){if(z.from!==C||!n.has(z.to)||!o(z.to)||Object.hasOwn(c,z.to)||!m(z))continue;c[z.to]=c[C]+1,v.push(z.to)}}};for(let x of p)if(!Object.hasOwn(c,x))b(x);if(!Object.keys(c).length&&s.some(o))b(s.find(o));let y=(x)=>r.some((v)=>u.has(v.id)&&(v.from===x||v.to===x)),L=Object.keys(c).sort((x,v)=>c[x]-c[v]||(y(v)?1:0)-(y(x)?1:0)||s.indexOf(x)-s.indexOf(v)),M=new Set(L),T={};for(let x of s){if(!o(x)||M.has(x))continue;let v=r.filter((z)=>z.kind==="control"&&(z.from===x&&M.has(z.to)||z.to===x&&M.has(z.from)));if(!v.length)continue;let C=v.map((z)=>z.from===x?z.to:z.from).sort((z,H)=>c[z]-c[H])[0];T[x]=C}let B=s.filter((x)=>this.items[x].type==="store"&&this.items[x].medium==="memory"),A=s.filter((x)=>o(x)&&!M.has(x)&&!T[x]),w=s.filter((x)=>!o(x)&&!B.includes(x));return{b:e,ids:s,mine:n,node:l,touching:r,path:L,depth:c,guards:T,heap:B,rest:A,others:w,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,o=ht(s.label,n,this.T.member),a=this.shapeOf(t),i=a&&a.role?ht(a.role,n,this.T.mrole):[],l=s.status!=="live",r=a&&a.shape==="guard"?20:0;return{name:o,role:i,h:Math.max(78,14+o.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(l?20:0)+14+r)}}memberPath(t,e){let{x:s,y:n,w:o,h:a}=e;if(t==="gate")return`M ${s} ${n} L ${s+o} ${n+a*0.12} L ${s+o} ${n+a*0.88} L ${s} ${n+a} Z`;if(t==="relay")return`M ${s} ${n} H ${s+o-16} L ${s+o} ${n+a/2} L ${s+o-16} ${n+a} H ${s} L ${s+8} ${n+a/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+o} V ${n+a-24} Q ${s+o} ${n+a-8} ${s+o/2} ${n+a} Q ${s} ${n+a-8} ${s} ${n+a-24} Z`;let i=t==="watcher"?Math.min(a/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+o} V ${n+a} H ${s} Z`;return`M ${s+i} ${n} H ${s+o-i} Q ${s+o} ${n} ${s+o} ${n+i} V ${n+a-i} Q ${s+o} ${n+a} ${s+o-i} ${n+a} H ${s+i} Q ${s} ${n+a} ${s} ${n+a-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>lt(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[o,a]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,l=ht(e.name,n-i-12,this.T.link);return{w:n,h:o+l.length*this.T.link.lh+a,name:l,sil:s,top:o,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,o=this.G.box[e],a=fe.has(n.kind),i=this.walkFlows(),l={},r={},u=60,h=30,m=ht(n.name,520,this.T.title),g=ht(n.role,560,this.T.role),d=m.length*this.T.title.lh+g.length*this.T.role.lh+50,f=new Map;for(let S of s.touching){let P=s.node(S.from),F=s.node(S.to);if(!P||!F||P===F)continue;let U=[P,F].sort().join("|");if(!f.has(U))f.set(U,{a:P,z:F,flows:[],back:!1,nums:[]});let _=f.get(U);if(_.flows.push(S),P!==_.a)_.back=!0}for(let[S,P]of i){let F=this.flows[S];if(!F)continue;let U=s.node(F.from),_=s.node(F.to);if(U&&_&&U!==_){let tt=f.get([U,_].sort().join("|"));if(tt)tt.nums.push([P,F]);continue}if(U&&U===_&&U.startsWith("ghost:")){let tt=[...f.values()].filter((et)=>(et.a===U||et.z===U)&&et.nums.length).sort((et,at)=>at.flows.filter((ct)=>ct.critical).length-et.flows.filter((ct)=>ct.critical).length)[0];if(tt)tt.nums.push([P,F])}}let p=[...f.values()];for(let S of p){S.nums.sort((U,_)=>U[0]-_[0]),S.strength=Math.max(...S.flows.map((U)=>U.kind==="control"?0:U.mode==="async"?1:2));let P=S.flows.find((U)=>s.node(U.from)===S.a&&i.has(U.id))||S.flows.find((U)=>s.node(U.from)===S.a)||S.flows[0],F=S.flows.map((U)=>U.label).find(Boolean);if(S.size=S.nums.length?this.rowsOf(S.nums.map(([U,_])=>({n:U-1,text:_.label||this.walkSteps()[U-1].say,tone:"marker"})),this.T.link,104):F?this.rowsOf([{text:P.label||F}],this.T.link,104):null,P&&s.node(P.from)!==S.a)[S.a,S.z]=[S.z,S.a]}let c=new Set(s.path),b=(S)=>S.nums.length>0||[S.a,S.z].some((P)=>s.heap.includes(P)||P.startsWith("sib:"))||c.has(S.a)&&c.has(S.z)||s.guards[S.a]===S.z||s.guards[S.z]===S.a||(c.has(S.a)||c.has(S.z))&&s.mine.has(S.a)&&s.mine.has(S.z);for(let S of p)S.tier=b(S)?0:2;let y=(S)=>S.strength*10+S.flows.filter((P)=>P.critical).length;for(let S of new Set(p.flatMap((P)=>[P.a,P.z]))){if(c.has(S)||p.some((F)=>F.tier<2&&(F.a===S||F.z===S)))continue;let P=p.filter((F)=>F.a===S||F.z===S).sort((F,U)=>y(U)-y(F))[0];if(P)P.tier=1}let L=(S,P)=>Math.max(0,...p.filter((F)=>F.size&&F.tier<2&&(F.a===S&&F.z===P||F.a===P&&F.z===S)).map((F)=>F.size.w));if(a){let S=s.ids.filter((et)=>this.items[et].type==="store"),P=s.ids.filter((et)=>this.items[et].type!=="store"),F=d;for(let et of S){let at=this.contentsCard(this.items[et]);l[et]={x:0,y:F,w:at.w,h:at.h},r[et]={kind:"card",card:at},F+=at.h+u}let U=Math.max(...S.map((et)=>l[et].w)),_=Math.max(90,...P.map((et)=>Math.max(...S.map((at)=>L(et,at)+30)))),tt=d;for(let et of P){let at=this.memberW(et,200),ct=this.memberSize(et,at);l[et]={x:U+_,y:tt,w:at,h:ct.h},r[et]={kind:"member",size:ct},tt+=ct.h+u}}else{let S=[];for(let E of s.path)(S[s.depth[E]]=S[s.depth[E]]||[]).push(E);let P={},F={};S.forEach((E,O)=>E.forEach((I,V)=>{P[I]=O,F[I]=V}));let U={};for(let[E,O]of Object.entries(s.guards))(U[O]=U[O]||[]).push(E);for(let[E,O]of Object.entries(U)){let I=P[E],V=Math.min(...S[I].map((Q)=>F[Q])),G=Math.max(...S[I].map((Q)=>F[Q])),N=V;O.forEach((Q,Z)=>{if(P[Q]=I,Z%2===0)N-=1,F[Q]=N;else G+=1,F[Q]=G;S[I].push(Q)})}let _=Object.keys(P),tt=S.length,et=S.map((E)=>Math.max(...E.map((O)=>this.memberW(O,196)))),at={};for(let E of _)at[E]=this.memberSize(E,et[P[E]]);let ct=[...new Set(_.map((E)=>F[E]))].sort((E,O)=>E-O),ft=Object.fromEntries(ct.map((E)=>[E,Math.max(..._.filter((O)=>F[O]===E).map((O)=>at[O].h))])),gt=[];for(let E=0;E<tt-1;E++){let O=64;for(let I of S[E])for(let V of S[E+1])if(F[I]===F[V])O=Math.max(O,L(I,V)+24);gt[E]=Math.min(O,150)}let Ct=[],te=0;for(let E=0;E<tt;E++)Ct[E]=te,te+=et[E]+(E<tt-1?gt[E]:0);let ve=te,$e={};ct.slice(0,-1).forEach((E,O)=>{let I=ct[O+1],V=52;for(let G of _)for(let N of _)if(F[G]===E&&F[N]===I&&P[G]===P[N])V=Math.max(V,L(G,N)?p.find((Q)=>Q.a===G&&Q.z===N||Q.a===N&&Q.z===G).size.h+22:0);$e[E]=Math.min(V,110)});let Me={},oe=d;ct.forEach((E)=>{Me[E]=oe,oe+=ft[E]+($e[E]||0)});for(let E of _){let O=et[P[E]];l[E]={x:Ct[P[E]],y:Me[E in F?F[E]:0]+(ft[F[E]]-at[E].h)/2,w:O,h:at[E].h},r[E]={kind:"member",size:at[E]}}let ae=oe,ie=s.heap;if(ie.length){let E=_.filter((X)=>p.some((ot)=>ot.a===X&&ie.includes(ot.z)||ot.z===X&&ie.includes(ot.a))).map((X)=>P[X]),O=E.length?Math.min(...E):0,I=E.length?Math.max(...E):tt-1;if(I===O&&tt>1)if(I<tt-1)I+=1;else O-=1;let V=tt?Ct[O]:0,G=Math.max(tt?Ct[I]+et[I]-V:0,420),N=G-120-this.pillW("in memory"),Q=ie.map((X)=>{let ot=this.shapeOf(X);return{m:X,name:ht(this.labelOf(X),N,this.T.member),role:ht(ot&&ot.role?ot.role:this.items[X].what||"",N,this.T.mrole)}}),Z=ae+u-12;for(let X of Q){let ot=Math.max(70,16+X.name.length*this.T.member.lh+X.role.length*this.T.mrole.lh+16);l[X.m]={x:V,y:Z,w:G,h:ot},r[X.m]={kind:"heap",lines:X},Z+=ot+18}ae=Z-18}let R=[...[...s.rest,...s.others].map((E)=>({id:E,w:this.memberW(E,196),h:this.memberSize(E,this.memberW(E,196)).h})),...s.sibs.map((E)=>({id:`sib:${E}`,w:226,h:this.sibSize(E).h}))];if(R.length){let E={...l},O=(N)=>{let Q=p.filter((Z)=>Z.a===N||Z.z===N).map((Z)=>Z.a===N?Z.z:Z.a).filter((Z)=>E[Z]).map((Z)=>E[Z].x+E[Z].w/2);return Q.length?Q.reduce((Z,X)=>Z+X,0)/Q.length:null};R.forEach((N,Q)=>{let Z=O(N.id);N.want=Z==null?N.id.startsWith("sib:")?1/0:Q*1000:Z}),R.sort((N,Q)=>(N.id.startsWith("sib:")?1:0)-(Q.id.startsWith("sib:")?1:0)||N.want-Q.want);let I=ae+u+10,V=Math.max(...R.map((N)=>N.h)),G=0;for(let N of R){let Q=Number.isFinite(N.want)?N.want-N.w/2:G,Z=Math.max(G,Math.min(Q,G+40));l[N.id]={x:Z,y:I+(V-N.h)/2,w:N.w,h:N.h},r[N.id]=N.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(N.id.slice(4))}:{kind:"member",size:this.memberSize(N.id,N.w)},G=Z+N.w+52}ae=I+V}}let M=Object.values(l),T=Math.max(...M.map((S)=>S.x+S.w),lt(m[0],this.T.title)+40),B=Math.max(...M.map((S)=>S.y+S.h)),A={x:-h,y:0,w:T+h*2,h:B+h},w=[...new Set(p.flatMap((S)=>[S.a,S.z]).filter((S)=>S.startsWith("ghost:")))].map((S)=>S.slice(6)),x=(S)=>{if(this.K[S].kind==="actor")return!0;let F=s.touching.filter((_)=>(this.blockOf[_.from]===S||this.blockOf[_.to]===S)&&_.kind!=="control"),U=F.filter((_)=>i.has(_.id)).sort((_,tt)=>i.get(_.id)-i.get(tt.id))[0]||F.find((_)=>_.kind==="sync");if(U)return this.blockOf[U.from]===S&&s.path.includes(U.to);return this.G.col[S]<this.G.col[e]},v=(S)=>{let P=p.filter((_)=>_.a===`ghost:${S}`||_.z===`ghost:${S}`).map((_)=>_.a===`ghost:${S}`?_.z:_.a).filter((_)=>l[_]),F=P.filter((_)=>s.path.includes(_)).sort((_,tt)=>s.depth[_]-s.depth[tt]),U=(x(S)&&F.length?F.slice(0,1):P).map((_)=>l[_].y+l[_].h/2);return U.length?U.reduce((_,tt)=>_+tt,0)/U.length:B/2},C=(S)=>vt(Math.max(0,...p.filter((P)=>P.size&&P.tier<2&&S.some((F)=>P.a===`ghost:${F}`||P.z===`ghost:${F}`)).map((P)=>P.size.w))+24,64,160),z=w.filter(x),H=w.filter((S)=>!x(S)),W=(S,P)=>{let F=S.map((_)=>({o:_,s:this.ghostSize(_),c:v(_)})).sort((_,tt)=>_.c-tt.c),U=-1/0;for(let _ of F){let tt=Math.max(U+26,_.c-_.s.h/2);l[`ghost:${_.o}`]={x:P(_.s.w),y:tt,w:_.s.w,h:_.s.h},r[`ghost:${_.o}`]={kind:"ghost",size:_.s,o:_.o},U=tt+_.s.h}},D=C(z),q=C(H);W(z,(S)=>A.x-D-S),W(H,()=>A.x+A.w+q);let K=Object.values(l),j=Math.min(A.x,...K.map((S)=>S.x))-30,J=Math.min(0,...K.map((S)=>S.y))-26,kt=Math.max(A.x+A.w,...K.map((S)=>S.x+S.w))+30,Mt=Math.max(A.y+A.h,...K.map((S)=>S.y+S.h))+30,yt=kt-j,it=Mt-J,st=Math.min(o.w/yt,o.h/it)*1.25,St=[o.x+o.w/2,o.y+o.h/2],Lt=St[0]-yt*st/2-j*st,jt=St[1]-it*st/2-J*st,dt=this.el("g",{class:"inside-art",transform:`translate(${Lt} ${jt}) scale(${st})`},t);this.inK=st,this.inBox={x:Lt+j*st,y:jt+J*st,w:yt*st,h:it*st};let Ft=s.path[0]&&l[s.path[0]],ne=z.length?l[`ghost:${z[0]}`]:Ft;this.inAnchor={x:Lt+(ne?Math.min(ne.x,A.x)-30:j)*st,y:jt+(Ft?Ft.y+Ft.h/2:it/2)*st},this.seed=wt(`inside-${e}`);let Ot=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(A.x,A.y,A.w,A.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),dt);let zt=this.el("g",{class:"in-title"},dt);this.text(zt,A.x+22,40,m,this.T.title,""),this.text(zt,A.x+22,40+(m.length-1)*this.T.title.lh+28,g,this.T.role,"t-ink2");let Et=[{x:A.x+14,y:8,w:Math.max(lt(m[0],this.T.title),...g.map((S)=>lt(S,this.T.role)))+20,h:d-30}];if(Ot){let S=Ot.toUpperCase(),P=lt(S,this.T.lane)+16,F=this.text(dt,A.x+A.w-P-8,24,[S],this.T.lane,"t-caps t-ink3");F.setAttribute("letter-spacing","1.2"),F.classList.add("in-tag"),Et.push({x:A.x+A.w-P-14,y:8,w:P+12,h:24})}let Wt={};for(let[S,P]of Object.entries(l))if(Et.push(rt(P,5)),r[S].kind==="member"||r[S].kind==="card"||r[S].kind==="heap")Wt[S]=this.marksOf(S,P),Et.push(...Wt[S].map((F)=>rt(F,2)));let Nt=[],Ht=[],Rt=[...new Set(Object.values(l).flatMap((S)=>[S.x,S.x+S.w]))].sort((S,P)=>S-P);for(let S=0;S<Rt.length-1;S++)if(Rt[S+1]-Rt[S]>30&&!Object.values(l).some((P)=>P.x<Rt[S]+1&&P.x+P.w>Rt[S+1]-1))Nt.push((Rt[S]+Rt[S+1])/2);Nt.push(j+14,kt-14);let Tt=[...new Set(Object.values(l).flatMap((S)=>[S.y,S.y+S.h]))].sort((S,P)=>S-P);for(let S=0;S<Tt.length-1;S++)if(Tt[S+1]-Tt[S]>26&&!Object.values(l).some((P)=>P.y<Tt[S]+1&&P.y+P.h>Tt[S+1]-1))Ht.push((Tt[S]+Tt[S+1])/2);Ht.push(Mt-14,d-11,J+14);let Zt=rs(l,Nt,Ht,Et.slice(0,Ot?2:1)),It=[],Yt=[...p].sort((S,P)=>S.tier-P.tier||P.nums.length-S.nums.length||P.strength-S.strength||(S.a.startsWith("ghost:")?1:0)-(P.a.startsWith("ghost:")?1:0)),qt=new Map;for(let S of Yt){let P=Zt(S.a,S.z,It);qt.set(S,P),It.push(P.pts)}cs([...qt.values()]);let pe=this.el("g",{},dt),Oe=this.el("g",{},dt),Pt=this.el("g",{},dt),Dt=this.el("g",{},dt);for(let[S,P]of Object.entries(l)){let F=r[S];if(F.kind==="member")this.drawMember(Pt,S,P,F.size,Wt[S]);else if(F.kind==="card")this.drawCard(Pt,{id:S,...P,...F.card},Wt[S]);else if(F.kind==="heap")this.drawHeap(Pt,S,P,F.lines,Wt[S]);else if(F.kind==="sib")this.drawSib(Pt,S.slice(4),P,F.size);else if(F.kind==="ghost")this.drawGhost(pe,F.o,P,F.size)}let Xt=He(Et),Jt=[...qt.values()].map((S)=>S.pts);for(let S of Yt){let P=qt.get(S),F=S.nums.length>0,U=S.a.startsWith("ghost:")||S.z.startsWith("ghost:"),_=S.tier===2,tt=this.el("g",{class:`edge${F?" lit":""}${_?" faint":""}`,"data-a":S.a,"data-b":S.z},Oe);this.el("path",{d:this.arrowPath(P.pts),class:"hit"},tt);let et=F?"k-marker":_||S.strength===0?"k-ink3":S.strength===1||U?"k-ink2":"k-ink";if(this.seed=wt(`edge-${S.a}-${S.z}`),this.drawArrow(tt,P.pts,F?2.6:S.strength===0?1.5:1.9,F?null:S.strength===0?[2,6]:S.strength===1?[9,7]:null,S.strength===2||F?"fill":"open",et,et.replace("k-","fh-")),S.back)this.drawArrow(tt,[...P.pts].reverse().slice(0,2),1.4,null,"open",et,et.replace("k-","fh-"));if(!S.size)continue;let at=Xt(S.size,P.pts,Jt.filter((ft)=>ft!==P.pts));if(!at)continue;let ct=this.el("g",{class:`elab${F?" lit":""}${_?" faint":""}`,"data-a":S.a,"data-b":S.z},Dt);if(at.leader)this.R("k-ink3",this.rc.line(at.leader[0][0],at.leader[0][1],at.leader[1][0],at.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),ct);this.drawRows(ct,at.r,S.size,F?"spine":"plain"),this.el("title",{},ct).textContent=S.flows.map((ft)=>ft.label).filter(Boolean).join("; ")}for(let S of this.B.callouts||[]){let P=ht(S.text,170,this.T.note),F=Math.max(...P.map((ft)=>lt(ft,this.T.note)))+24,U=P.length*this.T.note.lh+18,_=null;if(S.link){let ft=Yt.find((Ct)=>Ct.a===S.link[0]&&Ct.z===S.link[1]||Ct.a===S.link[1]&&Ct.z===S.link[0]),gt=ft&&Xt({w:F,h:U},qt.get(ft).pts,Jt);if(gt&&gt.leader)this.R("k-ink3",this.rc.line(gt.leader[0][0],gt.leader[0][1],gt.leader[1][0],gt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),Dt);_=gt&&gt.r}else{let ft=l[S.source]||(S.block===e?l[s.path[0]]:null);if(!ft)continue;_=Xt.around({w:F,h:U},ft,Jt,A)}if(!_)continue;this.drawSticky(Dt,_,P,S.text);let tt=Lt+(_.x-30)*st,et=jt+(_.y-30)*st,at=Math.max(this.inBox.x+this.inBox.w,Lt+(_.x+_.w+30)*st),ct=Math.max(this.inBox.y+this.inBox.h,jt+(_.y+_.h+30)*st);this.inBox={x:Math.min(this.inBox.x,tt),y:Math.min(this.inBox.y,et),w:0,h:0},this.inBox.w=at-this.inBox.x,this.inBox.h=ct-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,tt)}}sibSize(t){let e=this.K[t],s=ht(e.name,200,this.T.member),n=ht(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=wt(`note-${n}`);let o=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:wt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),o),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),o),this.text(o,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),o}contentsCard(t){let e=t.holds.map((a)=>{let i=ht(a.text,340,this.T.hold),l=a.note?ht(a.note,340,this.T.small):[];return{h:a,what:i,sub:l,height:i.length*this.T.hold.lh+l.length*this.T.small.lh+14}}),s=ht(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((a,i)=>a+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let o=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),o),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let a=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,a+9,i.h.sealed);this.text(n,e.x+40,a+13,i.what,this.T.hold,"");let l=a+13+(i.what.length-1)*this.T.hold.lh;for(let r of i.sub)l+=this.T.small.lh,this.text(n,e.x+40,l,[r],this.T.small,"t-ink3");a+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((o)=>{if(o.dataset.a===e||o.dataset.b===e)o.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let l=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),l);let r=a.status!=="live",u=a.type==="actor",h=a.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=wt(`member-${e}`),h==="pool")for(let f of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+f,s.y-f,s.w,s.h,this.O({strokeWidth:1.2})),i);let m=this.memberPath(h,s),g=this.O({strokeWidth:2,...r||u?{strokeLineDash:[7,6]}:{}});if(h==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:m},i),this.R(u?"k-ink2":"k-ink",this.rc.path(m,g),i),h==="queue")for(let f of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*f,s.y,s.x+s.w*f,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(h==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(h==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(a.type==="store")this.storeGlyph(a.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(h,i,s.x+32,s.y+38,40,"k-ink2");let d=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,d,n.name,this.T.member,""),d+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,d,n.role,this.T.mrole,"t-ink2");if(r)this.pill(i,s.x+62,s.y+s.h-26,a.status,"warn");this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(f)=>{if(this.dragMoved)return;f.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(f)=>{if(f.key==="Enter")f.preventDefault(),f.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}, inside the process`},t);this.seed=wt(`heap-${e}`);let l=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),l),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(r)=>{if(r.key==="Enter")r.preventDefault(),r.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${o.name}, in the same process`},t);this.seed=wt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),a),this.text(a,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(a,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),o.members.filter((l)=>this.items[l]&&this.items[l].type==="component").slice(0,5).forEach((l,r)=>this.glyph((this.shapeOf(l)||{}).shape||"module",a,s.x+26+r*40,s.y+s.h-22,26,"k-ink3")),a.addEventListener("click",(l)=>{if(this.dragMoved)return;l.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(l)=>{if(l.key==="Enter"||l.key===" ")l.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${o.name}`},t);this.seed=wt(`ghost-${e}`);let i=this.doodle(),l={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),a),i.person(a,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),a),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),a);else if(n.sil==="chip")this.outline("chip",a,{x:s.x,y:s.y,w:s.w,h:s.h-9},l);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,a,s,l);else if(this.outline("key",a,s,{...l,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(a,s.x+14,s.y+s.h/2,0.3);this.text(a,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),a.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(r)=>{if(r.key==="Enter"||r.key===" ")r.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,o=0,a=!this.o.dialog&&je();if(this.root.classList.toggle("printing",a),this.root.classList.toggle("inline-fit",this.fitInline()&&!a),!this.o.dialog&&!a&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),l=this.sizeOf(e,!1,!1,0);s=Math.min(t/l.w,i/l.h)<0.84;let r=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let u=this.sizeOf("wide",!0,!1,0);if(Math.min(t/u.w,i/u.h)<r)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1,0).w<r}if(!s&&!a&&this.fitInline()&&e==="wide"){let i=this.sizeOf("wide",!1,!1,0);if(t/i.w<0.84){for(let l=Math.max(1,i.cols)-1;l>=1;l--)if(o=l,t/this.sizeOf("wide",!1,!1,l).w>=0.84)break;if(t/this.sizeOf("wide",!1,!1,o).w<0.84)e="tall",o=0}}if(!s&&e==="tall")n=this.B.paths.length>0&&t<480||t/this.sizeOf("tall",!1,!1,0).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n,o)!==this.key)this.lay(e,s,n,o);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(a);if(cancelAnimationFrame(this.anim),this.setVB(a?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s,n=0){let o=this.frameW(s);return`${this.rev}|${t}|${hs}|${e}|${s}|${n}|${o}`}lay(t,e,s,n=0){this.key=this.layoutKey(t,e,s,n),this.st.layout=t,this.st.stack=s,this.st.cols=n,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s,n=0){let o=this.layoutKey(t,e,s,n);if(!this.full[o]){if(o!==this.key)this.lay(t,e,s,n);let a=this.margin(e,s);this.full[o]={w:this.G.ext.w+a*2,h:this.G.ext.h+a*2,cols:this.G.colX.length}}return this.full[o]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let r=this.st.shape&&this.inBox?null:this.extentBox(),u=r?r.w+e*2:this.inBox.w*1.06,h=r?r.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(u)} / ${Math.round(h)}`,this.canvas.style.height="auto";return}let s=this.fitInline()?this.extentBox():this.G.ext,n=s.w+e*2,o=s.h+e*2;this.canvas.style.aspectRatio="";let a=this.canvas.getBoundingClientRect().width,i=this.o.compact?a/n:Math.max(a/n,0.84),l=this.fitInline()&&(this.st.cols>0||this.st.layout==="tall")?1:1.25;this.canvas.style.height=`${Math.ceil(this.o.fill?this.maxH():this.fitInline()?Math.min(o*i,o*l):Math.min(this.maxH(),o*i,o*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,o=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-o/2,w:n,h:o}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,o=n?this.union([this.G.ext,n]):this.G.ext,a={x:o.x-s,y:o.y-s,w:o.w+s*2,h:o.h+s*2},i=Math.min(1.25,t.width/a.w,t.height/a.h);if(i>=0.84)return this.center(a,i);let l=this.st.layout==="tall",r=this.G.thesis,u=r.lines.length?{x:r.x,y:r.y,w:Math.max(...r.lines.map((L)=>lt(L,this.ty.thesis))),h:r.lines.length*this.ty.thesis.lh}:null,h=rt(this.union([...Object.values(this.G.box),...this.G.frames.map((L)=>L.rect),...u?[u]:[]]),s),m=t.width/a.w>=0.84?a:h,g=l?Math.max(0.84,Math.min(t.width/m.w,Math.max(0.84,t.height/a.h),1.25)):0.84;if(l&&n&&(n.w+s*2>t.width/g||n.h+s*2>t.height/g))g=Math.max(0.84,Math.min(g,t.width/(n.w+s*2),t.height/(n.h+s*2)));let d=t.width/g,f=t.height/g,p=n&&this.wideInline()&&u?this.union([n,u]):n;if(!l&&p&&(p.w+s*2>d||p.h+s*2>f))return this.fitAspect(rt(p,s));let c=(L,M,T)=>T<M?(M+T)/2:vt(L,M,T),b=a.w<=d?a.x+a.w/2-d/2:c(a.x+a.w/2-d/2,h.x+h.w-d,h.x),y=l&&n&&n.h+s*2>f?n.y-s:p?p.y+p.h/2-f/2:a.y;return{x:l&&!n?b:c(p?p.x+p.w/2-d/2:a.x,a.x,a.x+a.w-d),y:c(y,a.y,a.y+a.h-f),w:d,h:f}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let o=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(o,1.25));let a=18/this.ty.name.size;if(o>=a)return this.center(n,Math.min(o,1.25));let i=Math.min(1,Math.max(a,t.width/n.w,t.height/n.h)),l=t.width/i,r=t.height/i;return{x:n.w>l?n.x:n.x-(l-n.w)/2,y:n.h>r?n.y:n.y-(r-n.h)/2,w:l,h:r}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:o,w:a,h:i}=t;if(a/i>s){let l=a/s;o-=(l-i)/2,i=l}else{let l=i*s;n-=(l-a)/2,a=l}return{x:n,y:o,w:a,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,o=t.w*n,a=t.h*n,i=this.inBox,l=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-l<a*0.75?l:vt(this.inAnchor.y-a*0.42,l,i.y+i.h*1.03-a),w:o,h:a}}setVB(t){if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let e=this.canvas.getBoundingClientRect().width;if(e)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/e)})`);let s=this.st.shape&&this.inBox?this.inBox:this.G.ext,n={fl:s.x<t.x-4,ft:s.y<t.y-4,fr:s.x+s.w>t.x+t.w+4,fb:s.y+s.h>t.y+t.h+4};for(let[o,a]of Object.entries(n))this.svg.style.setProperty(`--${o}`,a?o==="fl"||o==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(n).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),o=e||520,a=(l)=>l<0.5?4*l*l*l:1-Math.pow(-2*l+2,3)/2,i=(l)=>{let r=Math.min(1,(l-n)/o),u=a(r);if(this.setVB({x:s.x+(t.x-s.x)*u,y:s.y+(t.y-s.y)*u,w:s.w+(t.w-s.w)*u,h:s.h+(t.h-s.h)*u}),r<1)this.anim=requestAnimationFrame(i)};this.anim=requestAnimationFrame(i)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,l)=>{let r=this.canvas.getBoundingClientRect(),u=this.st.vb;return[u.x+(i-r.left)/r.width*u.w,u.y+(l-r.top)/r.height*u.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e)}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let l=this.canvas.getBoundingClientRect(),r=s.vb.w/l.width;if(e.size===1){let[u,h]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],m=i.clientX-u,g=i.clientY-h;if(Math.hypot(m,g)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)cancelAnimationFrame(this.anim),this.setVB({...s.vb,x:s.vb.x-m*r,y:s.vb.y-g*r})}else if(e.size===2&&s.pts.size===2){let[u,h]=[...e.values()],[m,g]=[...s.pts.values()],d=Math.hypot(m[0]-g[0],m[1]-g[1])/Math.max(Math.hypot(u[0]-h[0],u[1]-h[1]),1),f=(m[0]+g[0])/2,p=(m[1]+g[1])/2,c=s.vb.x+(f-l.left)*r,b=s.vb.y+(p-l.top)*r;this.dragMoved=!0,this.setVB({x:c-(c-s.vb.x)*d,y:b-(b-s.vb.y)*d,w:s.vb.w*d,h:s.vb.h*d})}});let o=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e)}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;i.preventDefault(),cancelAnimationFrame(this.anim);let l=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[r,u]=n(i.clientX,i.clientY),h=this.st.vb;this.setVB({x:r-(r-h.x)*l,y:u-(u-h.y)*l,w:h.w*l,h:h.h*l}),this.zoomed(r,u)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let a=(i)=>{let l=this.st.vb,r=l.x+l.w/2,u=l.y+l.h/2;this.animateTo({x:r-l.w*i/2,y:u-l.h*i/2,w:l.w*i,h:l.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let l=i.target.closest("button")&&i.target.closest("button").dataset.z;if(l==="open"){this.o.onOpen(this.view());return}if(l==="close"){this.o.onClose();return}if(!l||!this.st.vb)return;if(l==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else a(l==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([o,a])=>this.openable(o)&&t>=a.x&&t<=a.x+a.w&&e>=a.y&&e<=a.y+a.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G){if(this.fitInline())this.sizeCanvas(je());this.animateTo(this.home())}if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let o=!n&&t.block&&this.K[t.block]?t.block:null;if(o!==this.st.sel)this.st.sel=o,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape){if(this.fitInline())this.sizeCanvas(je());this.animateTo(this.home())}if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((o)=>({id:o.id,label:o.label,tone:this.pathTone(o),title:o.title})),n=(o,a)=>`<button type="button" class="smap-chip${o.tone?` ${o.tone}`:""}" data-s="${pt(o.id||"")}"${a==null?"":` aria-pressed="${a}"`}${o.title?` title="${pt(o.title)}"`:""}>${pt(o.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((o)=>n(o,String((o.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((o)=>n(o)).join("")}`,t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(o.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((o)=>o.addEventListener("click",()=>this.o.onOpen({story:o.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=pt(e?e.here():"Whole system"),o=s.map((a,i)=>`<button type="button" data-up="${i}">${pt(a)}</button>`);if(!this.st.shape)o.push(`<b>${n}</b>`);else{let a=pt(this.K[this.st.shape].name);if(o.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${a}</button>`:`<b>${a}</b>`),this.st.part)o.push(`<b>${pt(this.labelOf(this.st.part))}</b>`)}t.innerHTML=o.join(" › "),t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(a.dataset.up)e.up(Number(a.dataset.up));else if(a.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(u)=>`<ol>${u.map((h,m)=>`<li class="${h.risk?"risk":h.stop?"stop":""}"><span class="n">${m+1}</span>${pt(h.say)}${h.waitsFor?` (waits for step ${h.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let u=this.st.part?this.shapeOf(s):null,h=this.st.part?this.labelOf(s):this.K[s].name,m=this.st.part?u?u.role:"":this.K[s].role,g=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${pt(h)}</b>${m?` · ${pt(m)}`:""}${g?`. ${pt(g)}`:""}`;let d=this.o.nav&&this.o.nav.deeper(s);if(d)n+=` <button type="button" class="smap-deeper" data-down="${pt(s)}">${pt(d)} ›</button>`}else if(t)n=`<b>${pt(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((h)=>h.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let o=this.B.spine.steps,a=!s&&t?t.id:null,i=(u)=>u.label&&u.title&&u.label!==u.title?`${u.label}: ${u.title}`:u.title||u.label,l=this.B.paths.filter((u)=>u.steps.length&&u.id!==a).map((u)=>`<div class="smap-storyline" data-story="${pt(u.id)}">${u.tone?`<span class="smap-story-dot ${pt(u.tone)}"></span>`:""}<b>${pt(i(u))}</b> ${e(u.steps)}</div>`).join("");this.readout.innerHTML=`${n}${o.length?`<div class="smap-pathline"><b>${pt(this.B.spine.title)}</b> ${e(o)}</div>`:""}${l}`;let r=this.readout.querySelector(".smap-deeper");if(r)r.addEventListener("click",()=>this.o.nav.down(r.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await re(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,o=t?".inside-art":".overview",a=(p)=>[...e.querySelectorAll(p.split(",").map((c)=>`${o} ${c.trim()}`).join(", "))],i=(p,c)=>{let b=p.getBoundingClientRect();return{x:b.x+c,y:b.y+c,w:b.width-2*c,h:b.height-2*c}},l=(p,c)=>p.w>0&&p.h>0&&c.w>0&&c.h>0&&p.x<c.x+c.w&&c.x<p.x+p.w&&p.y<c.y+c.h&&c.y<p.y+p.h,r=(p)=>Number(p.getAttribute("font-size"))*p.getScreenCTM().a,u=(p)=>Math.min(99,...a(p).filter((c)=>c.textContent.trim()).map(r)),h=t?[...a(".part > rect.paper, .part > rect.paper2").map((p)=>[`part "${this.labelOf(p.parentNode.dataset.part)}"`,i(p,1)]),...a(".ghostcard > rect.paper, .sibcard > rect.paper").map((p)=>[p.parentNode.getAttribute("aria-label"),i(p,1)]),...a(".in-title text, .in-tag").map((p)=>["the title",i(p,1)])]:[...a(".block").map((p)=>{let c=p.querySelector("rect.hit").getBoundingClientRect(),b=12*n;return[`block "${this.nameOf(p.dataset.block)}"`,{x:c.x+b,y:c.y+b,w:c.width-2*b,h:c.height-2*b}]}),...a(".thesis text, .lanes text").map((p)=>[`the title "${p.textContent.slice(0,24)}"`,i(p,1)])];for(let p of a(".bd, .bub"))h.push([p.classList.contains("bd")?"a badge":"a question badge",i(p,1)]);let m=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",g=[];for(let p of a(".note"))g.push({el:p,r:i(p,4),say:p.textContent.slice(0,32)});for(let p of a(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!p.textContent.trim())continue;g.push({el:p.closest(m.split(",").map((c)=>`${o} ${c.trim()}`).join(", ")),r:i(p,1),say:p.textContent.slice(0,32)})}let d=[];g.forEach((p,c)=>{for(let[b,y]of h)if(l(p.r,y))d.push(`label "${p.say}" overlaps ${b}`);for(let b=c+1;b<g.length;b++)if(g[b].el!==p.el&&l(p.r,g[b].r))d.push(`labels "${p.say}" and "${g[b].say}" overlap`)});let f=t?{note:u(".note text"),part:u(".part > text"),edge:u(".elab text:not(.t-paper)")}:{note:u(".note text"),step:u(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:u(".block > text")};return{clash:[...new Set(d)],font:f,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((d,f)=>[d,f])),n=(d)=>{for(let f=d;f&&f!==t;f=f.parentNode){let p=getComputedStyle(f);if(p.display==="none"||p.visibility==="hidden"||Number(p.opacity)<0.35)return!1}return!0},o=(d)=>{if(!d.startsWith("rgb"))return 0;let f=d.slice(d.indexOf("(")+1,d.indexOf(")")).split(",").map(Number);return f.length===4?f[3]:1},a=(d)=>{let f=d.getBoundingClientRect();return{x:f.x,y:f.y,w:f.width,h:f.height}},i=(d,f)=>Math.max(0,Math.min(d.x+d.w,f.x+f.w)-Math.max(d.x,f.x))*Math.max(0,Math.min(d.y+d.h,f.y+f.h)-Math.max(d.y,f.y)),l=a(t),r=(d)=>d.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||d.parentNode,u=e.filter((d)=>d.tagName==="text"&&d.textContent.trim()&&n(d)).map((d)=>({t:d,r:a(d),i:s.get(d),u:r(d)})).filter((d)=>d.r.w>1&&i(d.r,l)>0),h=e.filter((d)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(d.tagName)&&n(d)).map((d)=>{let f=getComputedStyle(d);return{e:d,r:a(d),i:s.get(d),fill:f.fill!=="none"&&!f.fill.startsWith("url(")&&o(f.fill)*Number(f.fillOpacity)>=0.6,stroke:f.stroke!=="none"&&o(f.stroke)*Number(f.strokeOpacity)>=0.3&&parseFloat(f.strokeWidth)>0.4}}).filter((d)=>d.fill||d.stroke),m=[];for(let d of u)for(let f of h){if(f.i<=d.i||d.u.contains(f.e))continue;let p=i(d.r,f.r);if(!p)continue;let c=d.t.textContent.slice(0,32);if(f.fill){if(p>6&&p/(d.r.w*d.r.h)>0.04)m.push(`a shape is drawn over "${c}"`);continue}let b=f.e.getScreenCTM().inverse(),y=0;for(let L=d.r.y+2;L<d.r.y+d.r.h-1;L+=2.5)for(let M=d.r.x+1;M<d.r.x+d.r.w-1;M+=2.5)if(f.e.isPointInStroke(new DOMPoint(M,L).matrixTransform(b)))y++;if(y>=3)m.push(`a line is drawn through "${c}"`)}let g=[...t.querySelectorAll(".note")].filter(n).map((d)=>[d.textContent.slice(0,32),a(d)]);for(let d of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(d)||getComputedStyle(d).fill!=="none")continue;let f=d.getTotalLength(),p=d.getScreenCTM();for(let[c,b]of g){let y=0;for(let L=0;L<=f;L+=4){let M=d.getPointAtLength(L).matrixTransform(p);if(M.x>b.x+2&&M.x<b.x+b.w-2&&M.y>b.y+2&&M.y<b.y+b.h-2)y++}if(y>=3)m.push(`an arrow runs under the sticky note "${c}"`)}}return[...new Set(m)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==$n(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),o=n.getTotalLength(),a=[];for(let i=0;i<=o;i+=3)a.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:a}}),e=[];return t.forEach((s,n)=>{for(let o of t.slice(n+1))if(s.pts.filter((i)=>o.pts.some((l)=>Math.hypot(i.x-l.x,i.y-l.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,o.n)} and ${Math.max(s.n,o.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(o)=>o.getClientRects().length&&!o.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((o)=>o.textContent.trim()&&t(o)).map((o)=>[o,rt(this.boxOf(o),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((o)=>[o,rt(this.boxOf(o.querySelector("rect.hit")),-10)]),n=[];for(let o of this.svg.querySelectorAll(".overview .lead")){if(!t(o))continue;let a=o.parentNode,i=o.querySelector("path"),l=i.getTotalLength(),r=[];for(let m=0;m<=l;m+=2)r.push(i.getPointAtLength(m));let u=a.textContent.trim().slice(0,32),h=(m)=>r.filter((g)=>g.x>m.x&&g.x<m.x+m.w&&g.y>m.y&&g.y<m.y+m.h).length>=2;for(let[m,g]of s)if(h(g))n.push(`the leader to "${u}" runs through block "${this.nameOf(m.dataset.block)}"`);for(let[m,g]of e)if(!a.contains(m)&&!m.closest(".block")&&h(g))n.push(`the leader to "${u}" runs through "${m.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(a)=>a.left<t.left-2||a.right>t.right+2||!e&&(a.top<t.top-2||a.bottom>t.bottom+2);for(let a of this.svg.querySelectorAll(".overview .block"))if(n(a.getBoundingClientRect()))s.push(`block "${this.nameOf(a.dataset.block)}" is off screen when the map opens`);for(let a of this.svg.querySelectorAll(".overview > g > .frame"))if(n(a.getBoundingClientRect()))s.push(`group "${this.F[a.dataset.frame].label}" is off screen when the map opens`);let o=this.svg.querySelector(".overview .thesis");if(o&&n(o.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,l)=>s.push({view:t,rule:i,text:l}),o=!!this.st.shape,a=this.clashes(o);for(let i of a.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,l=o?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[r,u]of Object.entries(l))if(a.font[r]<u)n("font",`${r} text renders at ${a.font[r].toFixed(1)} px, want at least ${u}`)}if(o)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!o)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,o,a)=>{o(),await re(2),e.push(...this.check(`${t}${n}`,a))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((o)=>o.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await re(2),e}destroy(){this.gone=!0,Pe.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function ps(t,e,s){if(Tn(t),s.font!==!1&&s.skin!=="clean")Cn();let n=null,o=null,a=null,i=null,l=null,r=[],u,h=new Promise((b)=>{u=b}),m=(b)=>{if(s.onState)s.onState(b)},g=()=>{if(a&&a.open)a.close()},d=async(b)=>{if(!a)a=document.createElement("dialog"),a.className="smap-dialog",a.addEventListener("cancel",(y)=>{if(y.preventDefault(),!o.escape())g()}),t.append(a);if(a.setAttribute("aria-label",i.thesis),!a.open)a.showModal();if(!o)o=new De(a,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:b,onState:(y)=>{if(n.mode)n.want=y;m(y)},onOpen:()=>{},onClose:g});else o.refresh(),o.show(b);return await o.ready,o},f=(b,y)=>{let L=JSON.stringify(b);if(L===l){if(y)c.show(y);return}if(l=L,r=Fe(b,{derived:s.derived}),r.length){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();n=null,o=null,a=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${r.length===1?"a problem":`${r.length} problems`} to fix</b><ul>${r.map((M)=>`<li>${pt(M)}</li>`).join("")}</ul></div></div>`,u();return}if(i=An(b),!n)t.replaceChildren(),n=new De(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:m,onOpen:(M)=>{d(M)},onClose:g}),n.ready.then(u);else n.setModel(i,y);if(o)o.setModel(i,y)},c={get problems(){return r},ready:h,update:f,show(b){if(a&&a.open)o.show(b);else if(n)n.show(b)},async reset(){if(g(),n)await n.reset()},audit:async(b={})=>{if(await h,r.length)return r.map((M)=>({view:"home",rule:"valid",text:M}));let y=n;y.root.classList.add("still"),await re(2);let L=y.check("home",{home:!0,fit:!0});if(b.all){if(!y.o.compact)L.push(...await y.walk(""));else{let M=await d({});M.root.classList.add("still"),await M.reset(),L.push(...M.check("dialog home",{home:!0,fit:M.st.layout==="tall"}),...await M.walk("dialog ")),M.root.classList.remove("still"),g()}if(await y.reset(),ge=!0,y.refresh(),await re(2),y.o.compact)L.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else L.push(...y.check("print",{}));ge=!1,y.refresh(),await re(2)}return y.root.classList.remove("still"),L},destroy(){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=c,f(e),c}var us=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),fs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),ms=new Set(["memory","disk","bucket","keys","pages"]),gs=new Set(["sync","async","copy","control"]),zn=new Set(["live","planned","retired"]),jn=new Set(["zone","machine","process"]),Te=new Set(["store","log"]),Wn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var Vt=(t)=>t.nodes||[];function Ie(t){let e={},s={},n={},o=(i,l,r)=>{for(let u of i)e[u.id]=u,s[u.id]=l,n[u.id]=r,o(Vt(u),u.id,r+1)};return o(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let l=[];for(let r=i;r!=null;r=s[r])l.unshift(r);return l}}}function Hn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let h of["name","title"])if(typeof t[h]!=="string"||!t[h].trim())e.push(`"${h}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(h,m)=>{if(typeof h!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(h))e.push(`${m}: id "${h}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[h])e.push(`id "${h}" is used by a ${s[h]} and a ${m}; ids are unique across the doc`);else s[h]=m};for(let h of t.groups||[])n(h.id,"group");let o=(h)=>{for(let m of h){n(m.id,"node");let g=`node "${m.id}"`;if(!m.name)e.push(`${g}: "name" is required`);if(!m.role)e.push(`${g}: "role" is required`);if(!us.has(m.kind))e.push(`${g}: "kind" is "${m.kind}", not one of ${[...us].join(", ")}`);if(m.shape!=null&&!fs.has(m.shape))e.push(`${g}: "shape" is "${m.shape}", not one of ${[...fs].join(", ")}`);if(m.status!=null&&!zn.has(m.status))e.push(`${g}: "status" is "${m.status}", not live, planned or retired`);if(Te.has(m.kind)&&!ms.has(m.medium))e.push(`${g}: a ${m.kind} node needs "medium", one of ${[...ms].join(", ")}`);if(!Te.has(m.kind)){for(let d of["medium","tag","holds"])if(m[d]!=null)e.push(`${g}: only store and log nodes take "${d}"`)}if(m.shape==="store"&&!Te.has(m.kind))e.push(`${g}: the store shape belongs to store and log nodes`);o(Vt(m))}};o(t.nodes);for(let h of t.stories||[])n(h.id,"story");let{node:a}=Ie(t),i=Object.fromEntries((t.groups||[]).map((h)=>[h.id,h]));for(let h of t.groups||[]){if(!jn.has(h.kind||"zone"))e.push(`group "${h.id}": "kind" is "${h.kind}", not zone, machine or process`);if((h.kind||"zone")==="process"&&(!i[h.in]||i[h.in].kind!=="machine"))e.push(`group "${h.id}": a process group needs "in" naming a machine group`);if((h.kind||"zone")!=="process"&&h.in!=null)e.push(`group "${h.id}": only a process group takes "in"`)}for(let h of Object.values(a))if(h.group!=null&&!i[h.group])e.push(`node "${h.id}": "group" names "${h.group}", which is not a group`);let l=(h,m)=>{if(!a[m])e.push(`${h} names "${m}", which is not a node`)};(t.edges||[]).forEach((h,m)=>{if(l(`edge ${m+1} "from"`,h.from),l(`edge ${m+1} "to"`,h.to),h.from===h.to)e.push(`edge ${m+1} joins "${h.from}" to itself`);if(h.kind!=null&&!gs.has(h.kind))e.push(`edge ${m+1}: "kind" is "${h.kind}", not one of ${[...gs].join(", ")}`)});let r=(h,m)=>m.forEach((g,d)=>{if(l(`${h} step ${d+1} "from"`,g.from),l(`${h} step ${d+1} "to"`,g.to),!g.say)e.push(`${h} step ${d+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');r("path",t.path.steps||[]),(t.path.steps||[]).forEach((h,m)=>{if(h.waitsFor!=null&&!(Number.isInteger(h.waitsFor)&&h.waitsFor>=1&&h.waitsFor<=m))e.push(`path step ${m+1}: "waitsFor" is ${h.waitsFor}, which is not an earlier step`)})}let u=new Set;for(let h of t.stories||[]){if(!h.label)e.push(`story "${h.id}": "label" is required`);else if(u.has(h.label))e.push(`story label "${h.label}" is used twice`);if(u.add(h.label),h.tone!=null&&!["ok","fail","pending"].includes(h.tone))e.push(`story "${h.id}": "tone" is "${h.tone}", not ok, fail or pending`);r(`story "${h.id}"`,h.steps||[]),(h.steps||[]).forEach((m,g)=>{if(m.mark!=null&&!["risk","stop"].includes(m.mark))e.push(`story "${h.id}" step ${g+1}: "mark" is "${m.mark}", not risk or stop`);if(m.waitsFor!=null)e.push(`story "${h.id}" step ${g+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((h,m)=>{if(h.on==null===(h.edge==null))e.push(`note ${m+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(h.on!=null)l(`note ${m+1} "on"`,h.on);if(h.edge!=null&&!(t.edges||[]).some((g)=>g.from===h.edge.from&&g.to===h.edge.to||g.from===h.edge.to&&g.to===h.edge.from))e.push(`note ${m+1}: no edge joins "${h.edge.from}" and "${h.edge.to}"`)}),t.start&&t.start.node!=null)l('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((h)=>h.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Ne(t,e){let s=Ie(t),n=e==null?t.nodes:Vt(s.node[e]),o=e==null?[]:s.chain(e),a={},i={};for(let w of n){a[w.id]=w.id,i[w.id]=w.id;for(let x of Vt(w))a[x.id]=x.id,i[x.id]=w.id}let l={},r=(w)=>{if(Object.hasOwn(a,w))return[a[w],!1];let x=s.chain(w);if(o.every((C,z)=>x[z]===C))return[x.length>o.length+1?a[x[o.length+1]]:null,!1];let v=0;while(v<x.length&&x[v]===o[v])v+=1;return[v===x.length?null:x[v],!0]},u=(w,x)=>{let[v,C]=r(w),[z,H]=r(x);if(v==null||z==null||C&&H)return null;for(let[W,D]of[[v,C],[z,H]])if(D)l[W]=!0,i[W]=W;if(i[v]===i[z]&&v===i[v]!==(z===i[z]))v=v===i[v]?z:v,z=v;return[v,z]},h=[],m=new Set;for(let w of t.edges||[]){let x=u(w.from,w.to);if(!x||x[0]===x[1])continue;let v=w.kind||"sync",C=`${x[0]}|${x[1]}|${v}`;if(m.has(C))continue;m.add(C),h.push({from:x[0],to:x[1],...w.label?{label:w.label}:{},style:v})}let g=(w,x)=>{let v=[],C=[],z=null;return w.forEach((H)=>{let W=u(H.from,H.to);if(!W){z=null,C.push(null);return}let D=i[W[0]]===i[W[1]]?i[W[0]]:null;if(D&&z&&z.box===D){z.n+=1,Object.assign(z.step,{from:D,to:D,say:`${z.say} (and ${z.n-1} more)`}),C.push(v.length);return}let q={from:W[0],to:W[1],say:H.say,...x(H)};v.push(q),C.push(v.length),z=D?{box:D,step:q,say:H.say,n:1}:null}),{out:v,at:C}},d=t.path&&g(t.path.steps||[],()=>({}));if(d)d.out.forEach((w,x)=>{let v=t.path.steps.find((z,H)=>d.at[H]===x+1&&z.waitsFor!=null),C=v&&d.at[v.waitsFor-1];if(C&&C<=x&&i[w.from]!==i[w.to])w.waitsFor=C});let f=(t.stories||[]).map((w)=>({st:w,w:g(w.steps||[],(x)=>x.mark?{mark:x.mark}:{})})).filter((w)=>w.w.out.length),p=(w)=>{let x=Vt(w),v={id:w.id,kind:w.kind,name:w.name,role:w.role};if(w.group&&!l[w.id])v.group=w.group;if(Te.has(w.kind)){if(v.medium=w.medium,w.tag)v.tag=w.tag;if(w.holds)v.contents=w.holds}for(let C of["about","critical","status","badges","lane"])if(w[C]!=null)v[C]=w[C];if(x.length)v.parts=x.map(c);return v},c=(w)=>{let x=w.shape||Wn[w.kind],v={id:w.id,shape:x,name:w.name,role:w.role};if(x==="store"){if(v.medium=w.medium,w.tag)v.tag=w.tag}for(let C of["about","status","badges"])if(w[C]!=null)v[C]=w[C];return v},b=(w)=>{let x=s.node[w];return{id:w,kind:"external",name:x.name,role:x.role,...x.about?{about:x.about}:{},...x.status?{status:x.status}:{}}},y=[...n.map(p),...Object.keys(l).map(b)],L=new Set(y.map((w)=>w.group).filter(Boolean));for(let w of t.groups||[])if(L.has(w.id)&&w.kind==="process")L.add(w.in);let M=(t.groups||[]).filter((w)=>L.has(w.id)).map((w)=>({id:w.id,label:w.label,kind:w.kind||"zone",...w.in?{in:w.in}:{}})),T=[];for(let w of t.notes||[]){if(w.on!=null){if(a[w.on]===w.on)T.push({on:w.on,text:w.text});continue}let x=u(w.edge.from,w.edge.to);if(x&&x[0]!==x[1]&&h.some((v)=>v.from===x[0]&&v.to===x[1]||v.from===x[1]&&v.to===x[0]))T.push({link:{from:x[0],to:x[1]},text:w.text})}let B=e==null?null:s.node[e],A={title:B?B.claim||`${B.name}: ${B.role}`:t.title,blocks:y};if(M.length)A.groups=M;if(h.length)A.links=h;if(d&&d.out.length)A.path={title:t.path.title,steps:d.out};if(f.length)A.stories=f.map(({st:w,w:x})=>({id:w.id,label:w.label,...w.title?{title:w.title}:{},...w.tone?{tone:w.tone}:{},steps:x.out}));if(T.length)A.notes=T;if(t.lanes)A.lanes=t.lanes;return A}var Pn=String.raw`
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
`,Dn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Fn=()=>`<div class="arch-key" aria-label="Key">${Dn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Nn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),In=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Pn,(s?e:document.head).append(n)};function bs(t,e,s={}){In(t);let n=e,o=null,a=[],i=null,l=s.state||{},r=l.focus??null,u=document.createElement("div");u.className="arch",t.replaceChildren(u);let h=(f)=>{if(s.onState)s.onState({...r!=null?{focus:r}:{},...f})},m=(f,p)=>{r=f,i.update(Ne(n,r),p||{}),h(p||{})},g={trail:()=>r==null?[]:[n.name,...o.chain(r).slice(0,-1).map((f)=>o.node[f].name)],here:()=>r==null?n.name:o.node[r].name,up:(f)=>{let p=o.chain(r),c=f===0?null:p[f-1];m(c,{block:p[f]})},deeper:(f)=>{let p=o.node[f];if(!p)return null;let c=r==null?o.depth[f]===1:o.parent[f]===r,b=r==null?o.depth[f]===2:o.parent[o.parent[f]]===r;if(c&&Vt(p).some((y)=>Vt(y).length))return`Zoom into ${p.name}`;if(b&&Vt(p).length)return`Zoom into ${p.name}`;if(!c&&!b)return`Go to ${p.name}`;return null},down:(f)=>{let p=r==null?o.depth[f]===1:o.parent[f]===r,c=r==null?o.depth[f]===2:o.parent[o.parent[f]]===r;if(p)m(f,{});else if(c)m(o.parent[f],{block:f});else m(o.parent[f],{block:f})}},d=()=>{if(a=Hn(n),a.length){if(i)i.destroy(),i=null;u.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${a.length===1?"a problem":`${a.length} problems`} to fix</b><ul>${a.map((b)=>`<li>${Nn(b)}</li>`).join("")}</ul></div>`;return}if(o=Ie(n),r!=null&&!o.node[r])r=null;let f=Ne(n,r),p=Fe(f,{derived:!0});if(p.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${p.join("; ")}`);if(i){i.update(f);return}u.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Fn()}`;let c={story:l.story,block:l.block,part:l.part};if(!s.state&&n.start){if(n.start.story)c.story=n.start.story;if(n.start.node){let b=o.parent[n.start.node];if(r=b==null?null:o.parent[b],c.block=b==null?n.start.node:b,b!=null)c.part=n.start.node}}i=ps(u.querySelector(".arch-map"),Ne(n,r),{skin:"clean",nav:g,derived:!0,fill:s.fill,compact:s.compact,state:c,onState:h})};return d(),{get problems(){return a},get ready(){return i?i.ready:Promise.resolve()},update(f){n=f,d()},show(f){if(!i)return;let p=f.focus??null;if(p!==r)m(p,f);else i.show(f)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var _n={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Gn=/(^|\.)slack\.com$/i,qn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,ws=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function k(t){return String(t??"").replace(/[&<>"']/g,(e)=>_n[e])}function Bt(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function be(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function xt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function At(t){let e=xt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Ut(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let o=Math.floor(s/60),a=s%60;return a?`${o}h ${a}m`:`${o}h`}function $t(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!Gn.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function ce(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(qn.test(e))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function xs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60,a=String(o).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${a}`;return`${n}:${a}`}function ee(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function nt(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function _e(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ks(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let l=_e(i);if(l)n.set(l,i)}let o=new Set,a=t.firstChild;for(let i of Array.from(e.childNodes)){let l=_e(i),r=l?n.get(l)??null:a,h=r!==null&&!o.has(r)&&r.nodeType===i.nodeType&&r.nodeName===i.nodeName&&(Boolean(l)||!_e(r))?r:i.cloneNode(!0);if(h!==a)t.insertBefore(h,a);if(o.add(h),h.nodeType===3){if(h.textContent!==i.textContent)h.textContent=i.textContent}else if(h.nodeType===1){let m=h,g=i,d=m.tagName==="DETAILS",f=m.tagName==="INPUT"||m.tagName==="TEXTAREA";for(let p of Array.from(m.attributes)){if(d&&p.name==="open")continue;if(f&&(p.name==="value"||p.name==="checked"))continue;if(!g.hasAttribute(p.name))m.removeAttribute(p.name)}for(let p of Array.from(g.attributes)){if(d&&p.name==="open")continue;if(f&&(p.name==="value"||p.name==="checked"))continue;if(m.getAttribute(p.name)!==p.value)m.setAttribute(p.name,p.value)}if(!m.hasAttribute("data-preserve")&&!f)ks(m,g)}a=h.nextSibling}for(let i of s)if(!o.has(i))i.remove()}function ys(t,e){let s=document.createElement("template");s.innerHTML=e,ks(t,s.content)}var Kn=`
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
`.trim();var Qn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Ce(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function mt(t,e,s=""){let n=$t(t);if(!n)return`<span${s?` class="${k(s)}"`:""}>${k(e)}</span>`;return`<button type="button" class="cc-link${s?` ${k(s)}`:""}" data-cc-open="${k(n)}">${k(e)}</button>`}function Y(t){let e=[],s=(o)=>{return e.push(o),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(o,a)=>s(`<code>${k(a)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(o,a,i)=>{let l=a.startsWith("https://")||a.startsWith("#/")?a:`#/item/${encodeURIComponent(a)}`;return s(mt(l,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(o,a,i)=>s(mt(a,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(o,a)=>s(mt(a,Ce(a)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(o,a,i)=>s(mt(i,a))).replace(Qn,(o)=>s(mt(o,Ce(o))));return n=k(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(o,a)=>e[Number(a)]??"")}function Ss(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function Ge(t,e){let s=t.map((o)=>`<th scope="col">${Y(o)}</th>`).join(""),n=e.map((o)=>{let a=Array.isArray(o)?o:o.cells,i=!Array.isArray(o)&&o.tone?` class="cc-row-tone tone-${k(o.tone)}"`:"",l=a.map((r)=>{if(typeof r==="string")return`<td>${Y(r)}</td>`;return`<td${r.tone?` class="cc-cell-tone tone-${k(r.tone)}"`:""}>${Y(r.text)}</td>`}).join("");return`<tr${i}>${l}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function ut(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let o=e[n];if(!o.trim()){n++;continue}if(o.match(/^\s*```([^\s]*)/)){let r=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))r.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${k(r.join(`
`))}</code></pre>`);continue}let i=o.match(/^(#{1,4})\s+(.+)/);if(i){let r=Math.min(6,i[1].length+2);s.push(`<h${r} class="cc-md-h">${Y(i[2])}</h${r}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(o)){s.push("<hr>"),n++;continue}if(o.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let r=Ss(o),u=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())u.push(Ss(e[n])),n++;s.push(Ge(r,u));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(o)){let r=/^\s*\d+\./.test(o),u=[];while(n<e.length&&(r?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let h=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(m,g)=>g.toLowerCase()==="x"?"✓ ":"○ ");u.push(`<li>${Y(h)}</li>`),n++}s.push(`<${r?"ol":"ul"} class="cc-list">${u.join("")}</${r?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(o)){let r=[];while(n<e.length&&/^\s*>/.test(e[n]))r.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${Y(r.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let l=[o];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))l.push(e[n]),n++;s.push(`<p>${Y(l.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var le=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Ls=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Zn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function se(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),o=n==="json"||n==="jsonc",a="",i=0;for(let r of s.matchAll(Zn)){let u=r.index??0;if(u>i)a+=k(s.slice(i,u));let h=r[0];if(h.startsWith("//")||h.startsWith("#")||h.startsWith("--"))a+=`<span class="tok-com">${k(h)}</span>`;else if(h[0]==='"'||h[0]==="'"||h[0]==="`")a+=`<span class="tok-str">${k(h)}</span>`;else if(/^\d/.test(h))a+=`<span class="tok-num">${k(h)}</span>`;else if(!o&&(Ls.has(h)||Ls.has(h.toUpperCase())&&n==="sql"))a+=`<span class="tok-kw">${k(h)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(h)&&!o)a+=`<span class="tok-type">${k(h)}</span>`;else a+=k(h);i=u+h.length}if(i<s.length)a+=k(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${k(e)}</span></div>`:""}<pre class="cc-code"><code>${a}</code></pre></div>`}function Yn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((m)=>({x:m.x,y:Number(m.y)||0,series:m.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",o=n==="area"?"area":n==="line"?"line":"bar",a=e.encoding??{},i=String(a.x?.field??"x"),l=String(a.y?.field??"y"),r=a.color?.field?String(a.color.field):void 0,h=(e.data?.values??[]).map((m)=>({x:typeof m[i]==="number"?m[i]:String(m[i]??""),y:Number(m[l])||0,series:r?String(m[r]??""):void 0}));return{chartType:o,data:h,xLabel:typeof a.x?.title==="string"?a.x.title:void 0,yLabel:typeof a.y?.title==="string"?a.y.title:void 0}}function Es(t){let{chartType:e,data:s,xLabel:n,yLabel:o}=Yn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let a=Array.from(new Set(s.map((w)=>w.series??"value"))),i=Array.from(new Set(s.map((w)=>String(w.x)))),l=Math.max(1,...s.map((w)=>w.y)),r=Math.pow(10,Math.floor(Math.log10(l)))/2,u=Math.ceil(l/r)*r,h=560,m=240,g=48,d=18,f=a.length>1?30:16,p=n?44:30,c=h-g-d,b=m-f-p,y=[];for(let w=0;w<=4;w++){let x=u*w/4,v=f+b-x/u*b;y.push(`<line x1="${g}" y1="${v}" x2="${h-d}" y2="${v}" stroke="#ecefe9"/><text x="${g-8}" y="${v+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(x)?x:x.toFixed(1)}</text>`)}let L=[],M=[],T=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let w=c/i.length,x=Math.min(w*0.72,64*a.length),v=Math.max(6,x/a.length-2);i.forEach((C,z)=>{let H=g+z*w+w/2;if(z%T===0){let W=C.length>12?`${C.slice(0,11)}…`:C;M.push(`<text x="${H}" y="${m-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(W)}</text>`)}a.forEach((W,D)=>{let q=s.find((Mt)=>String(Mt.x)===C&&(Mt.series??"value")===W);if(!q)return;let K=Math.max(0,q.y)/u*b,j=H-x/2+D*(v+2),J=f+b-K,kt=le[D%le.length];L.push(`<rect x="${j}" y="${J}" width="${v}" height="${K}" rx="3" fill="${kt}"><title>${k(`${C}: ${q.y}`)}</title></rect>`)})})}else{let w=(x)=>i.length===1?g+c/2:g+x/(i.length-1)*c;i.forEach((x,v)=>{if(v%T===0||v===i.length-1){let C=x.length>12?`${x.slice(0,11)}…`:x;M.push(`<text x="${w(v)}" y="${m-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(C)}</text>`)}}),a.forEach((x,v)=>{let C=le[v%le.length],z=i.map((W,D)=>{let q=s.find((K)=>String(K.x)===W&&(K.series??"value")===x);return q?{x:w(D),y:f+b-Math.max(0,q.y)/u*b,cat:W,val:q.y}:null}).filter((W)=>W!==null);if(!z.length)return;let H=z.map((W,D)=>`${D===0?"M":"L"}${W.x},${W.y}`).join(" ");if(e==="area"){let W=f+b,D=`${H} L${z[z.length-1].x},${W} L${z[0].x},${W} Z`;L.push(`<path d="${D}" fill="${C}" fill-opacity="0.14"/>`)}L.push(`<path d="${H}" fill="none" stroke="${C}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let W of z)L.push(`<circle cx="${W.x}" cy="${W.y}" r="3.2" fill="${C}"><title>${k(`${W.cat}: ${W.val}`)}</title></circle>`)})}let B=a.length>1?a.map((w,x)=>`<rect x="${g+x*110}" y="8" width="10" height="10" rx="2" fill="${le[x%le.length]}"/><text x="${g+x*110+14}" y="17" font-size="10.5" fill="#424e46">${k(w)}</text>`).join(""):"",A=(n?`<text x="${g+c/2}" y="${m-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${k(n)}</text>`:"")+(o?`<text x="12" y="${f+b/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${f+b/2})">${k(o)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${h} ${m}" role="img" aria-label="Chart">${B}${y.join("")}<line x1="${g}" y1="${f+b}" x2="${h-d}" y2="${f+b}" stroke="#cfd8d1"/>${L.join("")}${M.join("")}${A}</svg>`}function qe(t,e){let s=ce(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?ce(t.poster):null,o=n?"metadata":"auto",a=t.chapters?.length?[...t.chapters].sort((r,u)=>r.at-u.at):[],i=a.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${k(e)}">${a.map((r,u)=>`<button type="button" class="cc-chapter${u===0?" on":""}" data-cc-seek="${k(e)}" data-cc-at="${k(r.at)}" aria-pressed="${u===0?"true":"false"}"><time>${k(xs(r.at))}</time><span>${k(r.label)}</span></button>`).join("")}</nav>`:"",l=t.caption?`<figcaption>${Y(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${k(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${o}" src="${k(s)}"${n?` poster="${k(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${k(t.alt)}"`:""} data-key="vid-${k(e)}" data-cc-video="${k(e)}" data-preserve></video></div>${i}${l}</figure>`}function de(t,e){let s=ce(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${Y(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${k(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${k(s)}" data-cc-zoom-alt="${k(t.alt)}"${t.caption?` data-cc-zoom-caption="${k(t.caption)}"`:""} aria-label="Inspect image: ${k(t.alt)}"><img class="cc-image" src="${k(s)}" alt="${k(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function Rs(t,e){return qe(t,e)}function Ts(t,e){return de(t,e)}function Bs(t){return`<div class="cc-prose">${ut(t.text)}</div>`}function As(t,e,s){if("beats"in t){if(!t.beats.length)return"";let o=Math.min(Math.max(0,s),t.beats.length-1),a=t.beats[o],i=t.beats.map((u,h)=>`<button type="button" class="cc-step-btn${h===o?" on":h<o?" seen":""}" data-cc-step="${k(e)}" data-index="${h}" aria-current="${h===o?"step":"false"}"><span class="cc-step-n">${h+1}</span><span>${k(u.label)}</span></button>`).join(""),l=o>0?`<button type="button" class="cc-btn ghost" data-cc-step="${k(e)}" data-index="${o-1}">‹ Back</button>`:"<span></span>",r=o<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${k(e)}" data-index="${o+1}">Next: ${k(t.beats[o+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${k(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${ut(a.text)}</div></div><div class="cc-step-foot">${l}${r}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${k(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((o)=>`<blockquote class="cc-quote">${Y(o)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${Y(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${Y(t.matters)}</p></div>${n}</div>`}function Os(t){let e=k(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${k(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${ut(t.text)}</div></div>`}function zs(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${k(t.title||"Risk to weigh")}</strong><div class="cc-prose">${ut(t.text)}</div></div></div>`}function js(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?se(s.code,s.language??""):"",o=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let l=i.match(/^([+-])\s+/);return`<li class="${l?l[1]==="+"?"plus":"minus":""}">${Y(l?i.slice(l[0].length):i)}</li>`}).join("")}</ul>`:"",a=s.consequence?`<p class="cc-compare-text">${Y(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${k(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${a}${n}${o}</article>`}).join("")}</div>`}function Cs(t,e,s,n){let o=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${o}"><span class="cc-eyebrow">${k(e)}</span><div class="cc-prose">${ut(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${o}"><span class="cc-eyebrow">${k(t.label??e)}</span>${de(t,s)}</div>`}function Ws(t,e="ba"){let s=`<div class="cc-ba">${Cs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${Cs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${Y(t.caption)}</figcaption></figure>`}function Hs(t){return Ge(t.columns,t.rows)}function Ps(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,o)=>{let a=n.label===t.recommended,i=a?'<span class="cc-rec">Recommended</span>':"",l=n.detail?`<span class="cc-opt-detail">${Y(n.detail)}</span>`:"",r=n.cost?`<span class="cc-opt-cost">${Y(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${a?" recommended":""}" data-cc-answer="${k(t.card)}" data-cc-label="${k(n.label)}" data-key-idx="${o+1}"><span class="cc-choice-top"><strong>${k(n.label)}</strong><kbd>${o+1}</kbd></span>${i}${l}${r}</button>`;return`<div class="cc-choice static${a?" recommended":""}"><span class="cc-choice-top"><strong>${k(n.label)}</strong></span>${i}${l}${r}</div>`}).join("")}</div>`}function Ds(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((a)=>{let i=nt(a.state),l=a.state==="skipped"||a.state==="stopped"?" inactive":"",r=a.label?`<strong class="cc-status-item-label">${Y(a.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${l}" data-state="${k(a.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${k(a.state)}</span><div class="cc-status-item-body">${r}<span>${Y(a.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=nt(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${k(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${k(e)}</strong><span>${Y(t.text??"")}</span></p>`}var Xn=8,Fs=3;function we(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Ns(t){return t.toLowerCase()==="skipped"}function Is(t){return we(t)||Ns(t)}function _s(t){return nt(t)==="good"||Is(t)}function Jn(t){return xt(t.finished)??xt(t.started)??xt(t.queued)}function xe(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ke(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${At(t)}`}function Gs(t,e){let n=2*Math.PI*20,o=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${k(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${o.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function he(t,e,s,n,o,a){let i=nt(t.state),l=xt(t.queued),r=xt(t.started),u=xt(t.finished),h=i==="working",m=_s(t.state),g=r??(m?u??l??e:l??e),d=u??(h?n:r??g),f=Math.max(e,Math.min(e+s,g)),p=Math.max(f,Math.min(e+s,d)),c=(f-e)/s*100,b=Math.max(2,(p-f)/s*100),y=Math.max(0,d-g),L=m?r!=null&&u!=null?Ut(Math.max(0,u-r)):"":r!=null?Ut(y):"queued",M="";if(l!=null&&r!=null&&r>l){let j=Math.max(e,l),J=(j-e)/s*100,kt=Math.max(1,(f-j)/s*100);M=`<span class="cc-task-qbar" style="left:${J.toFixed(2)}%;width:${kt.toFixed(2)}%" title="Queued ${k(Ut(r-l))}"></span>`}let T=$t(t.href),B=T?`<button type="button" class="cc-link cc-task-title" data-cc-open="${k(T)}">${k(t.title)}</button>`:`<span class="cc-task-title">${k(t.title)}</span>`,A=o?`<span class="cc-task-role">${k(t.role)}</span>`:"",w=t.dollars!=null&&t.dollars>0?be(t.dollars):"",x=[L,w].filter(Boolean).join(" · "),v=x?`<span class="cc-task-mobile-meta">${k(x)}</span>`:"",C='<span class="cc-muted">—</span>';if(t.record){let j=$t(t.record.url??t.record.href),J=t.record.kind?`<em class="cc-rec-kind">${k(t.record.kind)}</em>`:"";C=j?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${k(j)}">${J}<span>${k(t.record.title)}</span></button>`:`<span class="cc-task-rec">${J}<span>${k(t.record.title)}</span></span>`}let z=t.reason||t.progress,H=z?`<div class="cc-task-note tone-${i}">${k(z)}</div>`:"",W=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${k(t.id)}"><summary>${Bt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((j)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${k(j.role)}</strong><span>${k(j.reason??j.status)}</span></li>`).join("")}</ul></details>`:"",D=(j)=>a?Ke(j):At(j),q=r!=null?u!=null?a&&xe(r)===xe(u)?`${Ke(r)}–${At(u)}`:`${D(r)}–${D(u)}`:m?D(r):`${D(r)}–now`:!m&&l!=null?`queued ${D(l)}`:"",K=q&&L?`${q} (${L})`:q||L;return`<div class="cc-task-row" data-key="task-${k(t.id)}" data-state="${k(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${B}
      </div>
      <div class="cc-task-sub">
        ${A}
        <span class="cc-state-pill tone-${i}">${k(t.state)}</span>
        ${v}
      </div>
      ${H}
      ${W}
    </div>
    <div class="cc-task-bar-col"${K?` title="${k(K)}"`:""}>
      <div class="cc-task-track">
        ${M}
        <span class="cc-task-bar tone-${i}${h?" live":""}" style="left:${c.toFixed(2)}%;width:${b.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${k(L)}</span>
    </div>
    <div class="cc-task-cost">${k(w)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${C}</div>
  </div>`}function to(t){let e=t.filter((g)=>nt(g.state)==="good").length,s=t.filter((g)=>nt(g.state)==="working").length,n=t.filter((g)=>nt(g.state)==="todo").length,o=t.filter((g)=>nt(g.state)==="warn").length,a=t.filter((g)=>g.state==="blocked").length,i=t.filter((g)=>g.state==="failed").length,l=t.filter((g)=>Ns(g.state)).length,r=t.filter((g)=>we(g.state)).length,u=t.length-r-l,h=[];if(s)h.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)h.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(o)h.push(`<span class="cc-stat tone-warn"><strong>${o}</strong><small>waiting</small></span>`);if(a)h.push(`<span class="cc-stat tone-bad"><strong>${a}</strong><small>blocked</small></span>`);if(i)h.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(l)h.push(`<span class="cc-stat tone-plain"><strong>${l}</strong><small>skipped</small></span>`);if(r)h.push(`<span class="cc-stat tone-plain"><strong>${r}</strong><small>stopped</small></span>`);let m=t.map((g)=>{let d=nt(g.state),f=Is(g.state)?" inactive":"",p=$t(g.href),c=p?mt(p,g.title,"cc-link"):`<span class="cc-checklist-title">${Y(g.title)}</span>`,b=g.role?`<span class="cc-role">${k(g.role)}</span>`:"",y=g.detail?`<p class="cc-checklist-detail">${Y(g.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${d}${f}" data-state="${k(g.state)}"><span class="cc-dot tone-${d}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${c}${b}</div>${y}</div><span class="cc-state-pill tone-${d}">${k(g.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${Gs(e,u)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${u}</strong><small>tasks done</small></span>
        ${h.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${m}</ul>
  </div>`}function qs(t,e,s){if(!e.length&&t.tasks?.length)return to(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((x)=>nt(x.state)==="good").length,o=e.filter((x)=>nt(x.state)==="working").length,a=e.filter((x)=>nt(x.state)==="warn").length,i=e.filter((x)=>nt(x.state)==="bad").length,l=e.filter((x)=>we(x.state)).length,r=e.length-l,u=e.reduce((x,v)=>x+(v.dollars??0),0),h=[],m=[];for(let x of e){let v=xt(x.queued),C=xt(x.started),z=xt(x.finished);if(v!=null)h.push(v);if(C!=null)h.push(C);if(z!=null)m.push(z);else if(nt(x.state)==="working")m.push(s);else if(C!=null)m.push(C)}let g=h.length?Math.min(...h):s-60000,d=m.length?Math.max(...m):s,f=Math.max(60000,d-g),p=g+f,c=xe(g)!==xe(p),b=null,y=null,L=[0,0.333,0.666,1].map((x,v)=>{let C=g+f*x,z;if(v===3&&o>0&&Math.abs(p-s)<5000)z="now";else if(c){let W=xe(C);if(W!==b)b=W,z=Ke(C);else z=At(C)}else z=At(C);let H=z===y?"":z;return y=z,`<span>${k(H)}</span>`}),M=[`<span class="cc-stat"><strong>${k(be(u))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${k(Ut(p-g))}</strong><small>elapsed</small></span>`,o?`<span class="cc-stat tone-working"><strong>${o}</strong><small>working</small></span>`:"",a?`<span class="cc-stat tone-warn"><strong>${a}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",l?`<span class="cc-stat tone-plain"><strong>${l}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),T=Array.from(new Set(e.map((x)=>x.role))),B=(t.groupByRole??!0)&&T.length>1,A=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${L.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,w;if(e.length<=Xn)if(B)w=T.map((x)=>{let v=e.filter((W)=>W.role===x),C=v.filter((W)=>nt(W.state)==="good").length,z=v.filter((W)=>!we(W.state)).length,H=v.map((W)=>he(W,g,f,s,!1,c)).join("");return`<div class="cc-swimlane" data-key="lane-${k(x)}"><div class="cc-swimlane-head"><strong>${k(x)}</strong><span>${C}/${z} done</span></div>${H}</div>`}).join("");else w=e.map((x)=>he(x,g,f,s,!0,c)).join("");else{let x=[],v=[];for(let H of e)if(_s(H.state))v.push(H);else x.push(H);let C="";if(x.length)if(B)C=T.filter((H)=>x.some((W)=>W.role===H)).map((H)=>{let W=e.filter((j)=>j.role===H),D=W.filter((j)=>nt(j.state)==="good").length,q=W.filter((j)=>!we(j.state)).length,K=x.filter((j)=>j.role===H).map((j)=>he(j,g,f,s,!1,c)).join("");return`<div class="cc-swimlane" data-key="lane-${k(H)}"><div class="cc-swimlane-head"><strong>${k(H)}</strong><span>${D}/${q} done</span></div>${K}</div>`}).join("");else C=x.map((H)=>he(H,g,f,s,!0,c)).join("");let z="";if(v.length){let H=v.map((j,J)=>({task:j,idx:J,at:Jn(j)})).sort((j,J)=>{if(j.at!=null&&J.at!=null){if(j.at!==J.at)return J.at-j.at}else if(j.at!=null)return-1;else if(J.at!=null)return 1;return j.idx-J.idx}).map((j)=>j.task),W=H.slice(0,Fs).map((j)=>he(j,g,f,s,!0,c)).join(""),D=H.slice(Fs),q=D.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${D.length} more finished</summary><div class="cc-tasks-more-rows">${D.map((j)=>he(j,g,f,s,!0,c)).join("")}</div></details>`:"";z=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${x.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",l?`${l} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${W}${q}</div>`}w=`${C}${z}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${Gs(n,r)}<div class="cc-tasks-stats">${M}</div></div>
    ${A}
    <div class="cc-tasks-body">${w}</div>
  </div>`}function ke(t,e,s){let n=`cc-card-${ee(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function eo(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function so(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function Qt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Ks(t){let e=Qt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function no(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function oo(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Vs(t,e){if(!e.length)return"";let s=[...e].sort((a,i)=>Ks(a.state)-Ks(i.state)),n=s.map((a)=>{let i=Qt(a.state),l=a.url?mt(a.url,a.name):`<span>${k(a.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${l}</span><span class="cc-state-pill tone-${i}">${k(a.state)}</span></li>`}).join(""),o=s.some((a)=>Qt(a.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${k(t)}"${o?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function ao(t,e,s){if(!e)return"";if(typeof e==="string"){let r={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[u,h]=r[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${h}">${k(u)}</span>`),""}if(oo(e)){let r=e.items??[],u=e.total??r.length,h=e.passed??r.filter((p)=>Qt(p.state)==="good"||["skipped","neutral"].includes(p.state.toLowerCase())).length,m=e.failed??r.filter((p)=>Qt(p.state)==="bad").length,g=e.pending??r.filter((p)=>Qt(p.state)==="warn").length,d=m>0||e.state==="fail"?"bad":g>0||e.state==="pending"?"warn":u>0||e.state==="pass"?"good":"plain",f;if(u>0){let p=m>0?` · ${m} failed`:g>0?` · ${g} running`:"";f=`${h}/${u} checks${p}`}else{let p={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};f=e.state&&p[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${d}">${k(f)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${k(e.failing.join(", "))}</span>`);return Vs(t,r)}let n=Object.entries(e);if(!n.length)return"";let o=n.map(([r,u])=>({name:r,state:String(u)})),a=o.filter((r)=>Qt(r.state)==="good"||["skipped","neutral"].includes(r.state.toLowerCase())).length,l=o.some((r)=>Qt(r.state)==="bad")?"bad":a===o.length?"good":"warn";return s.push(`<span class="cc-fact tone-${l}">${a}/${o.length} checks</span>`),Vs(t,o)}function io(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,o]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${k(n)}</span>`);return}if(t.decision){let[n,o]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${k(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${Y(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let o=no(n.state),a=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${o}">${k(n.author)} · ${k(a)}</span>`)}}function Be(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Us(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Qs(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function ro(t,e){if(!t.media?.length)return"";let s=t.media.filter((a)=>a.kind==="video"),n=t.media.filter((a)=>a.kind==="image"),o=[];if(s.length){let a=s.map((i,l)=>qe(i,`${e}-vid-${l}`)).join("");o.push(`<div class="cc-pr-videos">${a}</div>`)}if(n.length){let a=n.map((i,l)=>de(i,`${e}-img-${l}`)).join("");o.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${a}</div>`)}if(!o.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${o.join("")}</section>`}function co(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((o,a)=>{let i=`${s}-diag-${a}`,l=o.title?`<span class="cc-eyebrow">${k(o.title)}</span>`:"",r=o.caption?`<figcaption>${Y(o.caption)}</figcaption>`:"";if(o.arch)return e?.archMounts.push({key:i,doc:o.arch}),`<div class="cc-pr-diagram">${l}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${k(i)}" data-preserve data-cc-arch-key="${k(i)}"></div>${r}</figure></div>`;let u=o.format??"mermaid";return e?.visualMounts?.push({key:i,format:u,source:o.source??""}),`<div class="cc-pr-diagram">${l}<figure class="cc-visual" data-cc-visual="${k(u)}" data-cc-visual-key="${k(i)}">${se(o.source??"",u)}${r}</figure></div>`}).join("")}</section>`}var lo=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function ho(t){let e=t.sections;if(!e)return"";let s=[];for(let[o,a]of lo){let i=e[o];if(!i||!i.trim())continue;let l=o==="stored_data"?" highlight-warn":o==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${l}" data-pr-body="${k(o)}"><span class="cc-eyebrow">${k(a)}</span><div class="cc-prose">${ut(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${k(t.id)}"><summary>Full description</summary><div class="cc-prose">${ut(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${ut(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function po(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Qs(e),n=e.items??[],o=n.length?`<ol class="cc-stack-list">${n.map((l,r)=>{let u=l.key??(l.number!=null?`#${l.number}`:""),h=l.url??l.href,m=u?h?mt(h,u):`<strong>${k(u)}</strong>`:"",g=l.title?`<span class="cc-stack-title">${k(l.title)}</span>`:"",d=l.head?`<code class="cc-head">${k(l.head.slice(0,7))}</code>`:"",f=l.status?`<span class="cc-state-pill tone-${nt(l.status)}">${k(l.status)}</span>`:"";return`<li class="cc-stack-item${l.current?" current":""}"${l.current?' aria-current="step"':""}><span class="cc-stack-idx">${r+1}</span><span class="cc-stack-main">${m}${g}</span><span class="cc-stack-meta">${d}${f}</span></li>`}).join("")}</ol>`:"",a="";if(e.decides&&n.length){let l=n.filter((r)=>!r.current);if(l.length){let r=l.map((u)=>{let h=u.key??(u.number!=null?`#${u.number}`:u.title??"");return u.head?`${h} at ${u.head.slice(0,7)}`:h}).join(", ");a=`<p class="cc-stack-decides">One tap also decides ${k(r)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${k(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${k(s||"Stack")}</span></div>${i}${o}${a}</section>`}function Zs(t){return`<details class="cc-fold-inline" data-key="ask-${k(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${k(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function uo(t){let e=t.card??t.id,s=t.options.map(eo),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${Y(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${Y(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${ut(t.body)}</div>`:"",o=t.facts?.length?`<div class="cc-facts">${t.facts.map((u)=>`<span class="cc-fact">${k(u.label)}: ${Y(u.value)}</span>`).join("")}</div>`:"",a=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${k(t.answered.label)}</strong>${t.answered.at?` · ${k(At(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),l=`<div class="cc-choices">${s.map((u,h)=>{let m=u.label===t.recommended;return`<button type="button" class="cc-choice${m?" recommended":""}" data-cc-answer="${k(e)}" data-cc-label="${k(u.label)}" data-key-idx="${h+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${k(u.label)}</strong><kbd>${h+1}</kbd></span>${m?'<span class="cc-rec">Recommended</span>':""}${u.detail?`<span class="cc-opt-detail">${Y(u.detail)}</span>`:""}${u.cost?`<span class="cc-opt-cost">${Y(u.cost)}</span>`:""}</button>`}).join("")}</div>`,r=t.href?mt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${k(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${r}</div>
    <h3 class="cc-card-title">${k(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${Y(t.why)}</p>`:""}
    ${n}
    ${o}
    ${l}
    ${a}
    ${Zs(e)}
  </article>`}function fo(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((o)=>Boolean(o&&o.trim().toLowerCase()===s))}function Ys(t,e,s="pr"){let n=t.card??t.id,o=t.options??[],a=t.key??Be(t.repo,t.number)??t.id,i=t.url??Us(t.repo,t.number)??t.href,l=t.status?`<span class="cc-state-pill tone-${so(t.tone,nt(t.status))}">${k(t.status)}</span>`:"",r=Qs(t.stack),u=r?`<span class="cc-pill">${k(r)}</span>`:"",h=[];if(t.branch&&t.base)h.push(`<code class="cc-pr-ref">${k(t.branch)} → ${k(t.base)}</code>`);else if(t.base)h.push(`<code class="cc-pr-ref">→ ${k(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)h.push(`<span class="cc-df-count"><b class="add">+${k(t.additions??0)}</b> <b class="del">−${k(t.deletions??0)}</b></span>`);if(t.head)h.push(`<code class="cc-head">${k(t.head.slice(0,7))}</code>`);let m=[];if(t.author)m.push(`<span class="cc-muted">by ${k(t.author)}</span>`);if(t.labels?.length)for(let J of t.labels)m.push(`<span class="cc-pill">${k(J)}</span>`);let g=m.length?`<div class="cc-pr-meta">${m.join("")}</div>`:"",d=t.headline??t.title,f=t.headline&&t.title&&t.headline!==t.title&&!fo(t,a)?`<p class="cc-card-why">${k(t.title)}</p>`:"",p=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${Y(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${Y(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${Y(t.lead.downstream)}</p></div>`:""}</div>`:"",c=[];if(t.risk)c.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${ut(t.risk)}</div></div>`);if(t.blocker)c.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${ut(t.blocker)}</div></div>`);let b=c.length?`<div class="cc-pr-alerts">${c.join("")}</div>`:"",y=[],L=ao(t.id,t.checks,y);io(t.review,y);let M=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(M!=null)y.push(`<span class="cc-fact">${k(Bt(M,"file"))}</span>`);let T=y.length?`<div class="cc-facts">${y.join("")}</div>`:"",B=ro(t,`${s}-${t.id}`),A=co(t,e,`${s}-${t.id}`),w=ho(t),x=po(t),v=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${k(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((J)=>`<li><code>${k(J)}</code></li>`).join("")}</ul></details>`:"",C=new Set(t.carried??[]),z=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!C.has(t.askedHead)),H=t.answered?.head,W=Boolean(t.answered&&!t.answered.error&&H&&t.head&&H!==t.head&&!C.has(H)),D=z?`<p class="cc-pr-stale">Asked at <code>${k(t.askedHead.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:W?`<p class="cc-pr-stale">Decided at <code>${k(H.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:"",q=Boolean(t.answered&&!t.answered.error&&!W),K=o.length?`<div class="cc-pr-picks">${o.map((J)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(J)?" primary":""}" data-cc-answer="${k(n)}" data-cc-label="${k(J)}"${t.head?` data-cc-head="${k(t.head)}"`:""}${q?" disabled":""}><span>${k(J)}</span></button>`}).join("")}</div>`:"",j=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${k(t.answered.label)}</strong>${H?` · <code>${k(H.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${k(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?mt(i,a):k(a)}</span>${l}${u}</div>
      ${h.length?`<div class="cc-pr-top-right">${h.join("")}</div>`:""}
    </div>
    ${g}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${k(d)}</h3>${f}</div>
    ${p}
    ${b}
    ${T}
    ${L}
    ${B}
    ${A}
    ${w}
    ${x}
    ${v}
    ${D}
    ${t.refused?`<p class="cc-error">${k(t.refused)}</p>`:""}
    ${K}
    ${j}
    ${t.card||o.length?Zs(n):""}
  </article>`}function Ve(t){let e=nt(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=$t(t.href??`#/item/${encodeURIComponent(t.id)}`),o=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${k(n)}"><span class="cc-dot tone-${e}"></span><span>${Y(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${Y(t.title)}</span></span>`,a=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${k(t.id)}"><summary>${Bt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((l)=>`<li><span class="cc-dot tone-bad"></span><strong>${k(l.role)}</strong><span>${k(l.reason??l.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${k(t.id)}"><summary>Full brief</summary><div class="cc-prose">${ut(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${k(t.id)}">
    <div class="cc-work-row-head">${o}<span class="cc-state-pill tone-${e}">${k(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${k(s)}</p>`:""}
    ${a}
    ${i}
  </div>`}function Xs(t,e,s,n,o,a=null,i){let l=t.items?.length?new Set(t.items):null,r=s.filter((p)=>!l||l.has(p.id)||Boolean(a&&p.card&&l.has(p.card))),u=n.filter((p)=>!l||l.has(p.id)||l.has(p.key??"")||Boolean(a&&p.card&&l.has(p.card))),h=a?r.map((p,c)=>ke(a,`${e}:cards:decision:${p.id}:${c}`,{...p,kind:"decision",card:p.card??p.id,blockKind:"cards"})):r.map(uo),m=a?u.map((p,c)=>ke(a,`${e}:cards:pr:${p.id}:${c}`,{...p,kind:"pr",card:p.card??p.id,blockKind:"cards"})):u.map((p,c)=>Ys(p,i,`${e}:pr:${c}`)),g=new Set([...s.map((p)=>p.id),...n.map((p)=>p.id)]),d=o.filter((p)=>!g.has(p.id)&&(!l||l.has(p.id))).map(Ve),f=[...h,...m,...d];if(!f.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${f.join("")}</div>`}function Ue(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function mo(t,e){let s=t.change??t.key??Be(t.repo,t.number),n=e.find((h)=>s!=null&&(h.id===s||h.key===s)||t.repo!=null&&t.number!=null&&h.repo===t.repo&&h.number===t.number);if(!n&&!Ue(t))return null;let o=n?.repo??t.repo,a=n?.number??t.number,i=n?.key??t.key??Be(o,a)??t.change,l=n?.id??t.id??i??"pr",r=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,u=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:l,key:i,repo:o,number:a,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??l,headline:n?.headline??t.headline,url:n?.url??t.url??Us(o,a),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:r,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:u,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Js(t,e,s,n=null,o){let a=mo(t,s),i=t.change??t.key??Be(t.repo,t.number)??"change";if(n){let l=a?{...a,kind:"pr",card:a.card??a.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return ke(n,`${e}:change:${l.id}`,l)}if(!a)return`<p class="cc-empty">Change ${k(i)} is not in the live rows.</p>`;return Ys(a,o,e)}function tn(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ve).join("")}</div>`}function en(t,e){if(t.steps?.length){let a=new Map(e.map((r)=>[r.id,r])),i=t.steps.map((r)=>{let u=r.items??r.orders??[];if(u.length){let f=u.map((y)=>a.get(y)).filter((y)=>Boolean(y)),p=f.filter((y)=>nt(y.status)==="good").length,c=f.length||u.length,b=f.some((y)=>nt(y.status)==="bad");return{label:r.label,total:c,done:p,bad:b,pct:c?Math.round(p/c*100):0,sub:`${p} of ${c}`,state:void 0}}if(r.total!=null&&r.total>0){let f=r.done!=null?Math.min(r.done,r.total):r.state&&nt(r.state)==="good"?r.total:0,p=r.state?nt(r.state)==="bad":!1;return{label:r.label,total:r.total,done:f,bad:p,pct:Math.round(f/r.total*100),sub:r.text??`${f} of ${r.total}`,state:r.state}}let h=r.state??"todo",m=nt(h),g=m==="good"?1:0,d=m==="good"||m==="bad"?100:m==="working"?50:0;return{label:r.label,total:1,done:g,bad:m==="bad",pct:d,sub:r.text??h,state:h}}),l=i.findIndex((r)=>r.done<r.total);return`<ol class="cc-progress-steps">${i.map((r,u)=>{let h=r.state?nt(r.state):null,m=h==="good"||r.done===r.total&&r.total>0&&!r.bad?"done":r.bad?"bad":h==="working"?"now":h==="warn"?"warn":h==="todo"?"todo":h==="plain"?"muted":!r.state&&u===l?"now":"",g=r.state?` data-state="${k(r.state)}"`:"";return`<li class="${m}"${g}><i style="--done:${r.pct}%"></i><strong>${Y(r.label)}</strong><small>${Y(r.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((a)=>t.items.includes(a.id)):e,n=s.filter((a)=>nt(a.status)==="good").length,o=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${o.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ve).join("")}</div>
  </div>`}function sn(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((l,r)=>{let u=l.state?nt(l.state):"plain",h=l.state==="skipped"||l.state==="stopped"?" inactive":"",m=l.state?` data-state="${k(l.state)}"`:"",g=l.state?`<span class="cc-state-pill tone-${u}">${k(l.state)}</span>`:"",d=l.text?`<div class="cc-prose">${ut(l.text)}</div>`:"",f=l.image?`<div class="cc-howto-media">${de(l.image,`${s}-step-${r}`)}</div>`:"";return`<li class="cc-howto-step tone-${u}${h}"${m}><span class="cc-howto-num tone-${u}" aria-hidden="true">${r+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${Y(l.label)}</strong>${g}</div>${d}${f}</div></li>`}).join("")}</ol>`;let o=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let r=(i.items??i.orders??[]).map((d)=>o.get(d)??{id:d,title:d,status:"working"}),u=r.filter((d)=>nt(d.status)==="good").length,h=r.length?Math.round(u/r.length*100):0,m=u===r.length&&r.length>0?"good":r.some((d)=>nt(d.status)==="bad")?"bad":u>0?"warn":"plain",g=r.map((d)=>{let f=nt(d.status),p=d.href??`#/item/${encodeURIComponent(d.id)}`;return`<li>${mt(p,d.title)}<span class="cc-state-pill tone-${f}">${k(d.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${m}"><div class="cc-path-head"><strong>${k(i.label)}</strong><span>${u} of ${r.length} done</span><i style="--done:${h}%"></i></div><ul>${g}</ul></li>`}).join("")}</ol>`}var go={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},bo={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},wo=/^(\d{4})-(\d{2})-(\d{2})$/;function on(t){if(typeof t!=="string")return null;let e=t.trim().match(wo);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function xo(t,e,s){let n=on(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let o=xt(t);if(o==null)return String(t);if(e)return`${new Date(o).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${At(o)}`;return At(o)}function an(t,e){let n=(!e.length&&t.events?.length?t.events.map((u,h)=>({id:`ev-${h}`,at:u.at,kind:u.kind??"",text:u.text,detail:u.detail,tone:u.tone,url:u.url,href:u.href})):e.map((u)=>({id:u.id,at:u.at,kind:u.kind,text:u.text,detail:u.detail,tone:void 0,url:u.url,href:u.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let o=new Set,a=new Set;for(let u of n){let h=on(u.at);if(h!=null){let g=new Date(h);o.add(`${g.getUTCFullYear()}-${g.getUTCMonth()}-${g.getUTCDate()}`),a.add(g.getUTCFullYear());continue}let m=xt(u.at);if(m!=null){let g=new Date(m);o.add(`${g.getFullYear()}-${g.getMonth()}-${g.getDate()}`),a.add(g.getFullYear())}}let i=o.size>1,l=a.size>1;return`<ol class="cc-timeline">${n.map((u,h)=>{let m=u.id??`${u.at}:${u.kind}:${h}`,g=u.kind?go[u.kind]??u.kind:"",d=$t(u.href??u.url),f=d?mt(d,u.text):Y(u.text),p=u.tone?` class="tone-${k(u.tone)}"`:"",c=g?`<strong>${k(g)}</strong> `:"",b=u.detail?`<span class="cc-muted">${Y(u.detail)}</span> `:"";return`<li data-key="mom-${k(m)}"${p}><time>${k(xo(u.at,i,l))}</time><p>${c}${b}${f}</p></li>`}).join("")}</ol>`}function Ze(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,o=s.mine?" mine":s.bot?" bot":"",a=s.url?` ${mt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Ze(e.get(s.id)??[],e);return`<div class="cc-df-note${o}"><strong>${k(n)}</strong>${a}<div class="cc-prose">${ut(s.body)}</div>${i}</div>`}).join("")}function ko(t,e,s,n){let o=e.filter((h)=>h.path===t.path&&!h.reply_to),a=new Map;for(let h of o)if(h.line!=null){let m=`${h.side??"RIGHT"}:${h.line}`,g=a.get(m)??[];g.push(h),a.set(m,g)}let i=o.filter((h)=>h.line==null),l=o.some((h)=>h.bot||h.mine),r=bo[t.status??"modified"]??t.status??"",u=(t.hunks??[]).map((h)=>{let m=h.lines.map((g)=>{let d=[...g.new!=null?a.get(`RIGHT:${g.new}`)??[]:[],...g.old!=null?a.get(`LEFT:${g.old}`)??[]:[]],f=g.kind==="add"?"+":g.kind==="del"?"−":" ",p=d.length?`<tr class="cc-df-notes"><td colspan="3">${Ze(d,s)}</td></tr>`:"";return`<tr class="cc-df-${k(g.kind)}"><td class="cc-df-n">${k(g.old??"")}</td><td class="cc-df-n">${k(g.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${f}</span>${k(g.text)}</td></tr>${p}`}).join("");return`<div class="cc-df-hunk">${h.why?`<p class="cc-df-why"><strong>Why:</strong> ${Y(h.why)}</p>`:""}<div class="cc-df-sec">Line ${k(h.new)}${h.section?` · ${k(h.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${m}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${k(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${r?`<em>${k(r)}</em> `:""}${k(t.path)}${t.was?` <small>from ${k(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${k(t.added)}</b> <b class="del">−${k(t.removed)}</b>${o.length?` <span class="cc-pill${l?" warn":""}">${Bt(o.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Ze(i,s)}</div>`:""}
    ${u||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function rn(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let o=n.comments??[],a=new Map;for(let d of o){if(!d.reply_to)continue;let f=a.get(d.reply_to)??[];f.push(d),a.set(d.reply_to,f)}let i=n.files.reduce((d,f)=>d+(Number(f.added)||0),0),l=n.files.reduce((d,f)=>d+(Number(f.removed)||0),0),r=Number(n.more)||0,u=n.files.findIndex((d)=>o.some((f)=>f.path===d.path)),h=u>=0?u:0,m=`<div class="cc-df-head">${n.title?`<strong>${k(n.title)}</strong>`:""}<span>${Bt(n.files.length+r,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${l}</b></span></div>`,g=n.files.map((d,f)=>ko(d,o,a,f===h)).join("");return`<div class="cc-df" data-key="diff-${k(n.id)}">${m}${g}${r?`<p class="cc-muted">${Bt(r,"more file")} not shown.</p>`:""}</div>`}).join("")}var nn=96,Qe=1200,yo={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},vo=["path","file_path","command","pattern","query","url","prompt","title"];function ye(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=nn)return e;return`${e.slice(0,nn-1)}…`}function $o(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function Mo(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function So(t){if(t.description?.trim())return ye(t.description);let e=$o(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return ye(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let r of vo){let u=e[r];if(typeof u==="string"&&u.trim()){n=u.trim();break}}let o=Mo(t.tool),a=yo[o],i=n?ye(n):"";if(a)return i?`${a[0]} ${i}`:a[1];let l=o?`${o[0].toUpperCase()}${o.slice(1)}`:t.tool;return i?`${l}: ${i}`:l}function Lo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return ye(s);return t.reason?ye(t.reason):""}function Eo(t){if(t.length<=Qe)return t;return`${t.slice(0,Qe)}
… (${t.length-Qe} more chars truncated)`}function Ro(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Ut(t)}function To(t){let e=t.at!=null?At(t.at):"",s=t.duration_ms!=null?Ro(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Co(t,e){let s=t.run?e.find((o)=>o.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function cn(t,e,s,n,o){let a=Co(t,e);if(!a)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=nt(a.status),l=xt(a.started),r=xt(a.finished),u=i==="working",h=l!=null&&(r!=null||u)?Ut((r??s)-l):null,m=a.role.toLowerCase()==="job",g;if(a.result&&m){let w=Lo(a),x=a.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,v=w&&w.toLowerCase()!==a.status.toLowerCase()?`<span>${k(w)}</span>`:"";g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(a.status)}</strong>${v}</p><details class="cc-fold-inline cc-run-output" data-key="output-${k(a.id)}"><summary>Output <span class="cc-pill">${Bt(x,"line")}</span></summary><pre class="cc-pre"><code>${k(a.result)}</code></pre></details></section>`}else if(a.result)g=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${k(a.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${ut(a.result)}</div></details></section>`;else g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(a.status)}</strong>${a.progress||a.reason?`<span>${k(a.progress??a.reason)}</span>`:""}</p></section>`;let d=a.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${a.produced.map((w,x)=>{let v=$t(w.href),C=$t(w.url),z=v??C,H=z?mt(z,w.title):`<strong>${k(w.title)}</strong>`,W=C?Ce(C):"",D=C&&(v||W&&W!==w.title)?mt(C,W,"cc-subtle-link"):"",q=w.body?`<details class="cc-fold-inline" data-key="prod-${k(a.id)}-${x}"><summary>Read record</summary><div class="cc-prose">${ut(w.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${k(a.id)}-${x}"><div class="cc-produced-head">${w.kind?`<span class="cc-pill">${k(w.kind)}</span>`:""}${H}${D}${w.path?`<code class="cc-path-code">${k(w.path)}</code>`:""}</div>${q}</div>`}).join("")}</div></section>`:"",f=n.get(a.id),p=f&&(f.status==="loaded"||f.steps.length>0)?f.steps:a.steps,c=Boolean(p?.length||f||a.has_steps===!0||a.step_count!=null&&a.step_count>0||o&&a.has_steps!==!1),b="";if(c){let w=f?.status==="loaded"||Boolean(a.steps?.length)?"1":f?.status==="loading"?"loading":"0",x=p?.length??(a.step_count!=null?Number(a.step_count)||0:void 0),v;if(f?.status==="error"&&!f.steps.length)v=`<p class="cc-error">${k(f.error??"Failed to load tool calls.")}</p>`;else if(f?.status==="loading"&&!f.steps.length)v='<p class="cc-muted">Loading tool calls…</p>';else if(p!=null)if(!p.length)v=u?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let z=p.map((D,q)=>{let K=D.ok!==!1,j=So(D),J=To(D),kt=K?"":'<span class="cc-step-status tone-bad">failed</span>',Mt=`<span class="cc-dot tone-${K?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${k(j)}</span>${kt}${J?`<span class="cc-step-meta">${k(J)}</span>`:""}`,yt=`rstep-${k(a.id)}-${k(D.id??String(q))}`;if(D.input||D.output){let it=D.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${k(D.input)}</code></pre></div>`:"",st=D.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${k(Eo(D.output))}</code></pre></div>`:"";return`<li data-key="${yt}"><details><summary>${Mt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${k(D.tool)}</code></div>${it}${st}</div></details></li>`}return`<li class="cc-step-plain" data-key="${yt}">${Mt}</li>`}).join(""),H=f?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':f?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${k(a.id)}" data-after="${k(f.next)}">Load more calls</button></div>`:"",W=f?.status==="error"?`<p class="cc-error">${k(f.error??"Failed to load more tool calls.")}</p>`:"";v=`<ol class="cc-run-steps">${z}</ol>${H}${W}`}else v='<p class="cc-muted">Open to load tool calls.</p>';let C=x!=null&&(p!=null||x>0)?` <span class="cc-pill">${f?.next!=null?`First ${Bt(x,"call")}`:Bt(x,"call")}</span>`:"";b=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${k(a.id)}" data-cc-steps-run="${k(a.id)}" data-cc-steps-loaded="${w}"${u?' data-cc-steps-live="1"':""}><summary>What it did${C}</summary>${v}</details></section>`}let y=[];if(a.dollars!=null)y.push(["Spend",be(a.dollars)]);if(a.model)y.push(["Model",a.model]);if(h)y.push(["Duration",h]);if(a.host)y.push(["Host",a.host]);if(a.about)y.push(["For",a.about]);let L=a.tokens?Object.entries(a.tokens):[],M=[];if(a.attach)M.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${k(a.attach)}</code></pre></div>`);if(L.length)M.push(`<dl class="cc-facts-grid">${L.map(([w,x])=>`<div class="cc-fact-box"><dt>${k(`${w} tokens`)}</dt><dd>${k(Number(x).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let T=M.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${k(a.id)}"><summary>Details</summary><div class="cc-run-details-body">${M.join("")}</div></details>`:"",B=y.length||T?`<section class="cc-run-section" data-run-section="facts">${y.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${y.map(([w,x])=>`<div class="cc-fact-box"><dt>${k(w)}</dt><dd>${k(x)}</dd></div>`).join("")}</dl>`:""}${T}</section>`:"",A=a.title&&a.title!==t.title?a.title:"";return`<div class="cc-run" data-key="run-${k(a.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${k(a.status)}</span><strong>${k(a.role)}</strong>${A?`<span class="cc-muted">${k(A)}</span>`:""}</div>
    ${g}
    ${d}
    ${b}
    ${B}
  </div>`}function Ae(t,e){return t.id??`${t.kind}-${e}-${ee(t.title??t.kind)}`}function Xe(t,e,s){let n=s?t[s]:void 0,o=e?t[e]:void 0,a=t.all,i={};for(let l of[a,o,n]){if(!l)continue;for(let[r,u]of Object.entries(l))if(u!==void 0)i[r]=u}return i}function Bo(t){return`<section class="cc-glance tone-${k(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${k(t.tone)}" aria-hidden="true"></span><strong>${k(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${Y(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${Y(t.next)}</strong>${t.why?`<span class="cc-glance-why">${Y(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function Ao(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${k(e)}" data-preserve data-cc-arch-key="${k(e)}"></div>`}function Oo(t,e,s){let n=(e.decisions??[]).find((o)=>o.card===s||o.id===s);if(n)return n;for(let o of Object.values(t)){let a=o.decisions?.find((i)=>i.card===s||i.id===s);if(a)return a}return}function zo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((o)=>o.id===e||o.key===e);if(n)return n}return}function jo(t,e,s,n){let o="scope"in t?t.scope:void 0,a=Xe(n.rows,o,t.id);switch(t.kind){case"text":return Bs(t);case"story":return As(t,e,n.storySteps.get(e)??0);case"callout":return Os(t);case"risk":return zs(t);case"compare":return js(t);case"before_after":return Ws(t,e);case"table":return Hs(t);case"options":{if(n.hostedCards){let i=t.card?Oo(n.rows,a,t.card):void 0,l=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return ke(n.hostedCards,`${e}:options:${l.id}:${s}`,l)}return Ps(t)}case"status":return Ds(t);case"change":{let i=a.prs??[],l=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),r=n.hostedCards&&l&&!i.some((u)=>u.id===l||u.key===l)?zo(n.rows,l):void 0;return Js(t,`${e}:${s}`,r?[...i,r]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return Rs(t,`${e}:${s}`);case"image":return Ts(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${Y(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${Ao(n,`${e}:${s}`,t.arch)}${i}</figure>`;let l=t.format??"mermaid";return n.visualMounts?.push({key:e,format:l,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${k(l)}" data-cc-visual-key="${k(e)}">${se(t.source??"",l)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${Y(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${k(e)}">${Es(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${Y(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${se(t.source,t.language??"")}${i}</figure>`}case"diff":return rn(t,a.diffs??[]);case"tasks":{let i=t.items?.length?(a.tasks??[]).filter((l)=>t.items.includes(l.id)):a.tasks??[];return qs(t,i,n.now)}case"cards":return Xs(t,`${e}:${s}`,a.decisions??[],a.prs??[],a.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return tn(t,a.items??[]);case"progress":return en(t,a.items??[]);case"path":return sn(t,a.items??[],`${e}:${s}`);case"timeline":return an(t,a.moments??[]);case"run":return cn(t,a.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${k(e)}" data-preserve data-cc-custom-key="${k(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${k(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${k(e)}"></iframe></div>`}default:return""}}function Ye(t,e,s,n,o=!1){let a=jo(t,e,s,n),i=k(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${a}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(o)return`<div class="cc-tab-inner cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${a}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${a}</section>`}let l=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,r=t.kind==="change"&&Ue(t),u=!o&&!r&&t.title?`<h2 class="cc-block-title">${k(t.title)}</h2>`:"",h=!o&&l?`<p class="cc-block-intro">${Y(t.text)}</p>`:"",m=`${u}${h}${a}`;if(o)return`<div class="cc-tab-inner" data-key="${k(e)}" data-cc-block="${i}">${m}</div>`;return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${m}</section>`}function Wo(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((o)=>o.b.kind==="change"?o.b.repo:void 0).filter((o)=>Boolean(o)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function ln(t,e){let s=[],n=new Set;for(let o=0;o<t.blocks.length;o++){let a=t.blocks[o],i=Ae(a,o);if(a.group){if(n.has(a.group))continue;n.add(a.group);let l=a.group,r=t.blocks.map((d,f)=>({b:d,idx:f,key:Ae(d,f)})).filter((d)=>d.b.group===l),u=`grp-${ee(l)}`,h=Math.min(e.groupTabs.get(u)??0,r.length-1),m=r[h],g=r.map((d,f)=>{let p=Wo(d.b,r);return`<button type="button" role="tab" aria-selected="${f===h}" class="cc-tab${f===h?" on":""}" data-cc-tab="${k(u)}" data-index="${f}">${k(p)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${k(u)}" data-cc-group-key="${k(u)}" data-cc-group-len="${r.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${k(l)}</h2><div class="cc-tablist" role="tablist">${g}</div></div><div class="cc-tabpanel" role="tabpanel">${Ye(m.b,m.key,m.idx,e,!0)}</div></section>`);continue}if(a.fold){let l=a.title||a.kind.replace(/_/g," "),r=a.text&&a.kind!=="text"&&a.kind!=="callout"&&a.kind!=="risk"&&a.kind!=="status"?`<span>${k(a.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${k(i)}"><summary><strong>${k(l)}</strong>${r}</summary><div class="cc-fold-body">${Ye(a,i,o,e,!0)}</div></details>`);continue}s.push(Ye(a,i,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${k(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${Y(t.summary)}</p>`:""}
    </header>
    ${t.glance?Bo(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Ho(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let o=0;o<s.length;o++){let a=s[o].id;if(a)n.set(a,o)}for(let o of e){let a=o.id?n.get(o.id):void 0;if(a!=null)s[a]=o;else{if(o.id)n.set(o.id,s.length);s.push(o)}}return s}var dn="[data-cc-arch-key], [data-smap], .smap, dialog.smap-dialog";class Je extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=Ms,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#K(e)),this.#t.addEventListener("input",(e)=>this.#V(e)),this.#t.addEventListener("submit",(e)=>this.#Q(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#G(e),!0),this.addEventListener("keydown",(e)=>this.#Y(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,o]of Object.entries(t))s[n]={...s[n]??{},...o};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},o=ln(this.#s,n);if(ys(this.#h,o),this.#q(),this.#j(),this.#O(),this.#H(t),this.#W(e),this.#F(),this.#b)this.#D(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#W(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let o=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!o)continue;let a=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===o){if(o.dataset.archState=i.ready?"ready":"loading",i.digest!==a)i.digest=a,i.handle.update(n);continue}if(i)i.handle.destroy();o.dataset.archState="loading";let l=bs(o,n,{compact:!1}),r={host:o,handle:l,digest:a,ready:!1};this.#i.set(s,r),l.ready.then(()=>{if(this.#i.get(s)?.handle===l)r.ready=!0,o.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#H(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,o]of this.#d)if(!s.has(n))o.el.remove(),this.#d.delete(n);for(let{slotName:n,card:o}of t){let a=JSON.stringify(o),i=this.#d.get(n);if(i&&i.digest===a&&i.renderer===e)continue;let l=i?.el??document.createElement("div");if(l.className="cc-card-host",l.slot=n,l.dataset.ccCardHost=o.card??o.id,!i)this.appendChild(l);l.replaceChildren(),this.#d.set(n,{el:l,digest:a,renderer:e}),e(o,l)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#O());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),o=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,a=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",o>0)if(o>a*1.45){let i=Math.round(Math.min(o,Math.max(a*1.15,o*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(o)}px`}#O(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#P(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let o=t.querySelector(":scope > figcaption"),a=Array.from(t.childNodes).filter((l)=>l!==o);if(!a.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let l of a)n.appendChild(l);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),o)t.insertBefore(s,o);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#D(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:o}of t){let a=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!a)continue;a.dataset.ccVisualState="loading",Promise.resolve(e(a,n,o)).then(()=>{if(a.isConnected)this.#P(a)}).catch(()=>{}).finally(()=>{if(a.isConnected)a.dataset.ccVisualState="ready"})}}#F(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Ae(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let o=ee(`${s.html??""}
${s.css??""}
${s.code??""}`),a=this.#l.get(e);if(!a||a.iframe!==n||a.digest!==o){let i={iframe:n,block:s,key:e,digest:o,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=$s(e,s)}else if(a.block=s,a.ready)this.#z(a)}}#z(t){let e=t.block.scope??"all",s=Xe(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#z(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let o=Array.isArray(e.picks)?e.picks.filter((a)=>typeof a?.card==="string"&&typeof a?.label==="string"):[];if(o.length)this.#n("cc-answers",{picks:o,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let o=$t(e.route);if(o)this.#n("cc-open",{route:o,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let o=e.closest("[data-cc-step]");if(o?.dataset.ccStep&&o.dataset.index!=null){this.#c.set(o.dataset.ccStep,Number(o.dataset.index)),this.#e();return}let a=e.closest("[data-cc-tab]");if(a?.dataset.ccTab&&a.dataset.index!=null){this.#x.set(a.dataset.ccTab,Number(a.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let l=e.closest("[data-cc-seek]");if(l?.dataset.ccSeek&&l.dataset.ccAt!=null){let u=l.dataset.ccSeek,h=Number(l.dataset.ccAt),m=this.#t.querySelector(`video[data-cc-video="${CSS.escape(u)}"]`);if(m&&Number.isFinite(h))m.currentTime=h,this.#L(u,h);return}let r=e.closest("[data-cc-zoom-src]");if(r?.dataset.ccZoomSrc){let u=ce(r.dataset.ccZoomSrc);if(u){let h=r.dataset.ccZoomAlt??"",m=r.dataset.ccZoomCaption||h;this.#_(u,h,m)}return}}#_(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(l)=>{if(l.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let o=document.createElement("figure");o.className="cc-lightbox-figure";let a=document.createElement("img");if(a.className="cc-lightbox-img",a.src=t,a.alt=e,o.append(a),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,o.append(i)}this.#r.replaceChildren(n,o),this.#r.showModal()}#G(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#q(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),o=0;for(let a=0;a<n.length;a++)if(Number(n[a].dataset.ccAt??0)<=e+0.05)o=a;for(let a=0;a<n.length;a++){let i=a===o;n[a].classList.toggle("on",i),n[a].setAttribute("aria-pressed",String(i))}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let o=s.dataset.ccStepsLive==="1";if(o)t.add(n);let a=this.#k.has(n);if(!s.open||!o&&!a)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let o=this.#w;if(!o)return;let a=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:a}),this.#e();Promise.resolve().then(()=>o(t,e)).then((l)=>{if(this.#p.get(t)!==i)return;let r=Array.isArray(l)?{steps:l}:l;this.#a.set(t,{status:"loaded",steps:Ho(a,r.steps),next:r.next}),this.#e()}).catch((l)=>{if(this.#p.get(t)!==i)return;let r=l instanceof Error?l.message:String(l);this.#a.set(t,{status:"error",steps:a,error:r}),this.#e()})}#Q(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Z(t){if(this.#t.querySelector("dialog.smap-dialog[open]")||this.querySelector("dialog.smap-dialog[open]"))return!0;for(let s of t){if(s===this)break;if(s instanceof Element&&s.matches(dn))return!0}let e=this.#t.activeElement;if(!e&&document.activeElement&&document.activeElement!==this&&this.contains(document.activeElement))e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return Boolean(e?.closest(dn))}#Y(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;let e=t.composedPath();if(e.some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=Number(s.dataset.ccStoryLen??0),a=this.#c.get(n)??0;if(a<o-1)t.preventDefault(),this.#c.set(n,a+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=this.#c.get(n)??0;if(o>0)t.preventDefault(),this.#c.set(n,o-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,o=Number(s.dataset.ccGroupLen??0);if(o>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+o)%o;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){if(this.#Z(e))return;let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function hn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,Je)}hn();export{hn as defineCcPage,Je as CcPage};
