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
`,ls={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},fn={...ls,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ds={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:13,weight:650,lh:16,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:13,weight:700,lh:16,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},mn={...ds,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},ns={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},gn={sketch:{ty:ls,glimpse:fn,ly:ns,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ds,glimpse:mn,ly:{...ns,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var bn={main:0,background:1,control:2},ze=["Main path","Background","Control"],wn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},xn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},os={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},kn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},as=new Set(["service","worker","app"]),fe=new Set(["store","log"]),yn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},Se={ok:"✓",fail:"✗",warn:"!",info:""},vn={ok:"ok",fail:"fail",pending:"wait"},ut=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),wt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},me=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),$t=(t,e,s)=>Math.max(e,Math.min(s,t)),ct=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),Le=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),re=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),$n=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),Ee=null,Re=new Map,ht=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Re.has(s))Ee=Ee||document.createElement("canvas").getContext("2d"),Ee.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Re.set(s,Ee.measureText(t).width);return Re.get(s)},Mn=(t,e,s)=>{if(ht(t,s)<=e)return[t];let n=[],o="";for(let a of t.split(/(?<=[/_.:-])/))for(let i of ht(a,s)>e?[...a]:[a])if(o&&ht(o+i,s)>e)n.push(o),o=i;else o+=i;if(o)n.push(o);return n},pt=(t,e,s)=>{let n=[],o="";for(let a of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>Mn(i,e,s))){let i=o?`${o} ${a}`:a;if(!o||ht(i,s)<=e)o=i;else n.push(o),o=a}if(o)n.push(o);return n},Sn=(t,e,s,n=!1)=>{let o=pt(t,e,s),a=e;if(!n&&o.length>2){let c=pt(t,e*1.3,s);if(c.length<o.length)o=c,a=e*1.3}if(o.length<2)return o;let i=Math.min(a,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((c)=>ht(c,s)))),d=a;while(d-i>2){let c=(i+d)/2;if(pt(t,c,s).length<=o.length)d=c;else i=c}return pt(t,d,s)},hs=0,Pe=new Set,ge=!1,je=()=>ge||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,is=!1,Ln=()=>{if(is)return;is=!0;let t=()=>{for(let e of Pe)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{ge=!0,t()}),addEventListener("afterprint",()=>{ge=!1,t()})},We=null,En=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},Rn=()=>{if(!We){let t=En().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));We=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Re.clear(),hs+=1})}return We},Tn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=un,(s?e:document.head).append(n)},Cn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Bn=()=>{let t=(n,o)=>{let a=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",o.fill||"none"),i.setAttribute("stroke",o.stroke||"#000"),i.setAttribute("stroke-width",o.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),o.strokeLineDash)i.setAttribute("stroke-dasharray",o.strokeLineDash.join(" "));return a.append(i),a},e=(n,o)=>`M ${n.map(([a,i])=>`${a} ${i}`).join(" L ")}${o?" Z":""}`,s=(n,o,a,i)=>`M ${n-a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n+a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n-a/2} ${o} Z`;return{line:(n,o,a,i,d)=>t(`M ${n} ${o} L ${a} ${i}`,d),linearPath:(n,o)=>t(e(n,!1),o),polygon:(n,o)=>t(e(n,!0),o),path:(n,o)=>t(n,o),circle:(n,o,a,i)=>t(s(n,o,a,a),i),ellipse:(n,o,a,i,d)=>t(s(n,o,a,i),d),rectangle:(n,o,a,i,d)=>{let c=Math.max(0,Math.min(8,a/4,i/4));return t(`M ${n+c} ${o} H ${n+a-c} Q ${n+a} ${o} ${n+a} ${o+c} V ${o+i-c} Q ${n+a} ${o+i} ${n+a-c} ${o+i} H ${n+c} Q ${n} ${o+i} ${n} ${o+i-c} V ${o+c} Q ${n} ${o} ${n+c} ${o} Z`,d)}}};function rs(t,e,s,n){let o=Object.entries(t),a=n||[],i=(m,p,h,r,b,k)=>{let E=Math.min(m,h),M=Math.max(m,h),R=Math.min(p,r),A=Math.max(p,r);return M>b.x-k&&E<b.x+b.w+k&&A>b.y-k&&R<b.y+b.h+k},d=(m,p,h)=>{for(let r=0;r<m.length-1;r++){let[b,k]=m[r],[E,M]=m[r+1];for(let[R,A]of o){if(R===p&&r===0||R===h&&r===m.length-2)continue;if(i(b,k,E,M,A,7))return!0}}return!1},c=(m)=>m.slice(1).reduce((p,h,r)=>p+Math.abs(h[0]-m[r][0])+Math.abs(h[1]-m[r][1]),0),f=(m,p)=>{let h=0;for(let r=0;r<m.length-1;r++){let[b,k]=m[r],[E,M]=m[r+1];for(let R of p)for(let A=0;A<R.length-1;A++){let[O,x]=R[A],[w,v]=R[A+1],C=k===M;if(C===(x===v)){if(C&&Math.abs(k-x)<6&&Math.min(b,E)<Math.max(O,w)&&Math.min(O,w)<Math.max(b,E))h+=2;if(!C&&Math.abs(b-O)<6&&Math.min(k,M)<Math.max(x,v)&&Math.min(x,v)<Math.max(k,M))h+=2;continue}let[F,W,N]=C?[b,E,k]:[O,w,x],[K,V,j]=C?[O,x,v]:[b,k,M];if(K>Math.min(F,W)&&K<Math.max(F,W)&&N>Math.min(V,j)&&N<Math.max(V,j))h+=1}}return h},l=(m,p)=>{let h=t[m],r=t[p],b=[],k=h.x+h.w/2,E=h.y+h.h/2,M=r.x+r.w/2,R=r.y+r.h/2,A=Math.max(h.y,r.y),O=Math.min(h.y+h.h,r.y+r.h);if(O-A>=22){let j=(A+O)/2;if(h.x+h.w<=r.x)b.push({pts:[[h.x+h.w,j],[r.x,j]],straight:!0});else if(r.x+r.w<=h.x)b.push({pts:[[h.x,j],[r.x+r.w,j]],straight:!0})}let x=Math.max(h.x,r.x),w=Math.min(h.x+h.w,r.x+r.w);if(w-x>=22){let j=(x+w)/2;if(h.y+h.h<=r.y)b.push({pts:[[j,h.y+h.h],[j,r.y]],straight:!0});else if(r.y+r.h<=h.y)b.push({pts:[[j,h.y],[j,r.y+r.h]],straight:!0})}let v=$t(R,h.y+14,h.y+h.h-14),C=$t(E,r.y+14,r.y+r.h-14),z=$t(M,h.x+14,h.x+h.w-14),F=$t(k,r.x+14,r.x+r.w-14),W=(j,tt)=>tt>j.x+j.w?j.x+j.w:j.x,N=(j,tt)=>tt>j.y+j.h?j.y+j.h:j.y,K=(j,tt)=>tt>=j.x+j.w||tt<=j.x,V=(j,tt)=>tt>=j.y+j.h||tt<=j.y;if(V(r,v)&&K(h,F))b.push({pts:[[W(h,F),v],[F,v],[F,N(r,v)]]});if(K(r,z)&&V(h,C))b.push({pts:[[z,N(h,C)],[z,C],[W(r,z),C]]});for(let j of e){if(!K(h,j)||!K(r,j))continue;if(Math.abs(v-C)<1)b.push({pts:[[W(h,j),v],[W(r,j),C]],straight:!0,via:!0});else b.push({pts:[[W(h,j),v],[j,v],[j,C],[W(r,j),C]],gut:["v",j]})}for(let j of s){if(!V(h,j)||!V(r,j))continue;if(Math.abs(z-F)<1)continue;b.push({pts:[[z,N(h,j)],[z,j],[F,j],[F,N(r,j)]],gut:["h",j]})}return b},u=(m,p,h)=>{let r=0;for(let b=0;b<m.length-1;b++){let[k,E]=m[b],[M,R]=m[b+1];for(let[A,O]of o){if(A===p&&b===0||A===h&&b===m.length-2)continue;if(i(k,E,M,R,O,7))r+=1}}return r},g=(m,p)=>{let h=t[m],r=t[p],b=h.y+h.h/2,k=r.y+r.h/2,E=h.x+h.w/2,M=r.x+r.w/2,R=(v,C)=>C>=v.x+v.w||C<=v.x,A=(v,C)=>C>=v.y+v.h||C<=v.y,O=(v,C)=>C>v.x+v.w?v.x+v.w:v.x,x=(v,C)=>C>v.y+v.h?v.y+v.h:v.y,w=[];for(let v of s){for(let C of e){if(!R(h,C))continue;for(let z of e){if(!R(r,z))continue;w.push({pts:[[O(h,C),b],[C,b],[C,v],[z,v],[z,k],[O(r,z),k]]})}if(A(r,v))w.push({pts:[[O(h,C),b],[C,b],[C,v],[M,v],[M,x(r,v)]]})}if(A(h,v)){for(let C of e)if(R(r,C))w.push({pts:[[E,x(h,v)],[E,v],[C,v],[C,k],[O(r,C),k]]})}}return w.map((v)=>({...v,pts:v.pts.filter((C,z,F)=>z===0||C[0]!==F[z-1][0]||C[1]!==F[z-1][1])}))};return(m,p,h,r=null,b=200)=>{let k=null,E=(M)=>c(M.pts)+(M.pts.length-2)*48+f(M.pts,h)*36+a.reduce((R,A)=>R+M.pts.slice(1).filter((O,x)=>i(M.pts[x][0],M.pts[x][1],O[0],O[1],A,2)).length,0)*400+(r!=null&&M.gut?.[0]==="v"&&Math.abs(M.gut[1]-r)>1?b:0);for(let M of[...l(m,p),...g(m,p)]){if(M.via)continue;if(d(M.pts,m,p))continue;let R=E(M);if(!k||R<k.score)k={...M,score:R}}if(k)return k;for(let M of[...l(m,p),...g(m,p)]){if(M.via)continue;let R=u(M.pts,m,p)*2000+E(M);if(!k||R<k.score)k={...M,score:R,loose:!0}}return k}}function cs(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[o,a]=s.gut,[i,d]=[s.pts[n],s.pts[n+1]],c=o==="v"?Math.min(i[1],d[1]):Math.min(i[0],d[0]),f=o==="v"?Math.max(i[1],d[1]):Math.max(i[0],d[0]),l=`${o}${Math.round(a)}`;if(!e.has(l))e.set(l,[]);e.get(l).push({r:s,kind:o,lo:c,hi:f})});for(let s of e.values()){let n=[];for(let o of s){let a=0;for(let d of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((c)=>c.off===d&&c.lo<o.hi+14&&o.lo<c.hi+14)){a=d;break}n.push({off:a,lo:o.lo,hi:o.hi});let i=o.kind==="v"?0:1;o.r.pts[1][i]+=a,o.r.pts[2][i]+=a}}}function He(t,e=null,s=!1){let n=t.map((h)=>({...h})),o=[],a=(h)=>e?Math.max(0,e.x0-h.x)+Math.max(0,h.x+h.w-e.x1):0,i=(h)=>s&&h>0?1e4+h*20:h*8,d=(h,[[r,b],[k,E]])=>{let M=Math.ceil(Math.hypot(k-r,E-b)/3);for(let R=0;R<=M;R++){let A=r+(k-r)*R/M,O=b+(E-b)*R/M;if(A>h.x&&A<h.x+h.w&&O>h.y&&O<h.y+h.h)return!0}return!1},c=(h)=>n.every((r)=>!(h.x<r.x+r.w&&r.x<h.x+h.w&&h.y<r.y+r.h&&r.y<h.y+h.h))&&!o.some((r)=>d(h,r)),f=(h,r)=>{for(let b=0;b<h.length-1;b++){let[k,E]=h[b],[M,R]=h[b+1];if(Math.max(k,M)>r.x&&Math.min(k,M)<r.x+r.w&&Math.max(E,R)>r.y&&Math.min(E,R)<r.y+r.h)return!0}return!1},l=(h,r,b)=>[[$t(r,h.x,h.x+h.w),$t(b,h.y,h.y+h.h)],[r,b]],u=(h,[r,b],[k,E])=>{let M=(k-r)**2+(E-b)**2,R=M?$t(((h.x+h.w/2-r)*(k-r)+(h.y+h.h/2-b)*(E-b))/M,0.15,0.85):0.5;return l(h,r+(k-r)*R,b+(E-b)*R)},g=([[h,r],[b,k]])=>{let E=Math.ceil(Math.hypot(b-h,k-r)/4);for(let M=1;M<E;M++){let R=h+(b-h)*M/E,A=r+(k-r)*M/E;if(n.some((O)=>R>O.x&&R<O.x+O.w&&A>O.y&&A<O.y+O.h))return!0}return!1},m=(h,r,b,k,E,M,R,A)=>{let O=null;for(let x=30;x<=(M||520);x+=14){let w=null;for(let v=0;v<24;v++){let C=v/24*Math.PI*2,z={x:r+Math.cos(C)*x-h.w/2,y:b+Math.sin(C)*x-h.h/2,w:h.w,h:h.h};if(!c(z))continue;let F=k.filter((j)=>f(j,z)).length,W=R?R(z):null;if(E&&(E==="clear"&&F||!W))continue;let N=W?k.filter((j)=>j!==A&&f(j,{x:Math.min(W[0][0],W[1][0]),y:Math.min(W[0][1],W[1][1]),w:Math.max(1,Math.abs(W[1][0]-W[0][0])),h:Math.max(1,Math.abs(W[1][1]-W[0][1]))})).length:0,K=a(z),V=F*4000+i(K)+N*14+x*0.4;if(!w||V<w.score)w={r:z,cost:F,ox:K,lc:N,score:V}}if(w){if(!O||w.score<O.score)O=w;if(!w.cost&&!w.ox&&!w.lc)return w.r}}return O?O.r:null},p=(h,r,b,k)=>{let E=[];for(let K=0;K<r.length-1;K++)E.push([r[K],r[K+1],Math.abs(r[K+1][0]-r[K][0])+Math.abs(r[K+1][1]-r[K][1])]);E.sort((K,V)=>V[2]-K[2]);let M=null;if(E.forEach(([K,V,j],tt)=>{if(j<10)return;let kt=Math.abs(K[1]-V[1])<Math.abs(K[0]-V[0]),Lt=Math.min(90,Math.ceil(j/(s?8:12))),yt=e&&!kt&&j>(s?40:120)?Array.from({length:Lt},(st,vt)=>(vt+0.5)/Lt):[0.5,0.38,0.62,0.26,0.74,0.14,0.86],at=e?s?[5,11,18,26,36,48,62]:[5,13,24,38,52,68]:[5,13,24,38];for(let st of yt){let vt=K[0]+(V[0]-K[0])*st,Mt=K[1]+(V[1]-K[1])*st,zt=s&&e?$t(vt-h.w/2,e.x0,Math.max(e.x0,e.x1-h.w)):vt-h.w/2;for(let lt of at){let Nt=kt?[[vt-h.w/2,Mt-h.h-lt],[vt-h.w/2,Mt+lt],...zt!==vt-h.w/2?[[zt,Mt-h.h-lt],[zt,Mt+lt]]:[]]:[[vt+lt,Mt-h.h/2],[vt-h.w-lt,Mt-h.h/2]];for(let[ne,jt]of Nt){let Wt={x:ne,y:jt,w:h.w,h:h.h};if(!c(Wt))continue;let Et=b.filter((Pt)=>f(Pt,Wt)).length,Ht=a(Wt),It=Math.abs(st-0.5)*30+lt*1.1+tt*8+Et*4000+i(Ht);if(!M||It<M.cost)M={r:Wt,cost:It,n:Et,ox:Ht}}}}}),M&&!M.n&&!M.ox)return n.push(M.r),{r:M.r,leader:null};let[R,A]=E[0]||[r[0],r[r.length-1]],O=(R[0]+A[0])/2,x=(R[1]+A[1])/2,w=k?(K)=>u(K,R,A):(K)=>l(K,O,x),v=(K)=>E.flatMap(([V,j])=>[0.5,0.3,0.7,0.15,0.85].map((tt)=>l(K,V[0]+(j[0]-V[0])*tt,V[1]+(j[1]-V[1])*tt))).find((V)=>!g(V))||null,C=(K)=>{let V=w(K);return g(V)?v(K):V},z=m(h,O,x,b,"clear",e?360:140,C,r);if(M&&!M.n&&(!z||a(z)>=M.ox))return n.push(M.r),{r:M.r,leader:null};let F=(s?z&&!a(z):z)?z:m(h,O,x,b,"clear",520,C,r);if(s&&M&&!M.ox&&(!F||a(F)>0))return n.push(M.r),{r:M.r,leader:null};if(M&&!F)return n.push(M.r),{r:M.r,leader:null};let W=(s&&F&&a(F)?null:F)||m(h,O,x,b,"tied",520,C,r)||(s?F:null)||m(h,O,x,b,null,520,null,r);if(!W)return null;let N=C(W);if(n.push(W),N)o.push(N);return{r:W,leader:N}};return p.around=(h,r,b,k)=>{let E=[],M=(v)=>s&&e?$t(v,e.x0,Math.max(e.x0,e.x1-h.w)):v;for(let v of[12,26,44])E.push([r.x+r.w+v,r.y+r.h-h.h+8],[r.x+r.w+v,r.y-4],[M(r.x+r.w-h.w+20),r.y+r.h+v],[M(r.x),r.y+r.h+v],[M(r.x+r.w-h.w),r.y-h.h-v],...s?[[M(r.x),r.y-h.h-v]]:[],[r.x-h.w-v,r.y+r.h-h.h],[r.x-h.w-v,r.y]);let R=(v)=>k?Math.max(0,k.x-v.x)+Math.max(0,v.x+v.w-k.x-k.w)+Math.max(0,k.y-v.y)+Math.max(0,v.y+v.h-k.y-k.h):0,A=(v)=>b.filter((C)=>f(C,v)).length,O=null,x=null;if(E.forEach(([v,C],z)=>{let F={x:v,y:C,w:h.w,h:h.h};if(!c(F))return;let W=A(F),N=a(F),K=z+W*4000+R(F)*0.6+i(N);if(!O||K<O.cost)O={r:F,cost:K,n:W,ox:N};if(!W&&(!x||N<x.ox))x={r:F,n:0,ox:N}}),O&&(O.n||O.ox)){let v=r.x+r.w/2,C=r.y+r.h/2;for(let z of[!1,!0]){let F=z&&O.n?x:null;for(let W=30;W<=260&&(O.n||O.ox&&!z);W+=14)for(let N=0;N<24;N++){let K=N/24*Math.PI*2,V={x:v+Math.cos(K)*W-h.w/2,y:C+Math.sin(K)*W-h.h/2,w:h.w,h:h.h};if(!c(V)||A(V)||!z&&R(V))continue;let j=a(V);if(!e||!j){O={r:V,n:0,ox:0},F=null;break}if(z&&O.n&&(!F||j<F.ox))F={r:V,n:0,ox:j}}if(F)O=F}}let w=O?O.r:m(h,r.x+r.w/2,r.y+r.h/2,b);if(w)n.push(w);return w},p.add=(h)=>n.push(h),p.free=c,p}var ue=(t,e)=>{let s=t.slice(1).map((n,o)=>{let a=t[o],i=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]);return{h:i,off:e*(i?Math.sign(n[0]-a[0]):Math.sign(n[1]-a[1]))}});return t.map(([n,o],a)=>{let i=n,d=o;for(let c of a===0?[s[0]]:a===t.length-1?[s[s.length-1]]:[s[a-1],s[a]])if(c.h)d=o+c.off;else i=n-c.off;return[i,d]})};function De(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],o=t.links||[],a=t.stories||[],i=t.path&&t.path.steps||[],d={},c={},f=(r,b)=>{if(Object.hasOwn(d,r))s.push(`id "${r}" is used twice; ids are unique across groups, blocks, parts and stories`);else d[r]=b};for(let r of n)f(r.id,"group");for(let r of t.blocks){f(r.id,"block"),c[r.id]=r.id;for(let b of r.parts||[])f(b.id,"part"),c[b.id]=r.id}for(let r of a)f(r.id,"story");let l=me(n);for(let r of n)if((r.kind||"zone")==="process"){if(!r.in)s.push(`group "${r.id}": a process group needs "in" naming the machine group it runs on`);else if(!l[r.in]||l[r.in].kind!=="machine")s.push(`group "${r.id}": "in" names "${r.in}", which is not a machine group`)}else if(r.in)s.push(`group "${r.id}": only a process group takes "in"`);let u=(r,b,k)=>{if(d[k]!=="block"&&d[k]!=="part")s.push(`${r}: "${b}" names "${k}", which is not a block or part`)};for(let r of t.blocks){if(r.group&&d[r.group]!=="group")s.push(`block "${r.id}": "group" names "${r.group}", which is not a group`);let b=fe.has(r.kind);if(b&&!r.medium)s.push(`block "${r.id}": a ${r.kind} block needs a "medium"`);if(!b){for(let k of["medium","tag","contents"])if(r[k]!=null)s.push(`block "${r.id}": only store and log blocks take "${k}"`)}for(let k of r.parts||[]){if(k.shape==="store"&&!k.medium)s.push(`part "${k.id}": a store part needs a "medium"`);if(k.shape!=="store"){for(let E of["medium","tag"])if(k[E]!=null)s.push(`part "${k.id}": only a store part takes "${E}"`)}}}o.forEach((r,b)=>{if(u(`link ${b+1}`,"from",r.from),u(`link ${b+1}`,"to",r.to),r.from===r.to)s.push(`link ${b+1}: joins "${r.from}" to itself`);else if(c[r.from]&&c[r.from]===c[r.to]&&(r.from===c[r.from]||r.to===c[r.to]))s.push(`link ${b+1}: joins block "${c[r.from]}" to one of its own parts`)}),i.forEach((r,b)=>{if(u(`path step ${b+1}`,"from",r.from),u(`path step ${b+1}`,"to",r.to),r.waitsFor!=null&&!(Number.isInteger(r.waitsFor)&&r.waitsFor>=1&&r.waitsFor<=b))s.push(`path step ${b+1}: "waitsFor" is ${r.waitsFor}, which is not an earlier step`);else if(r.waitsFor!=null&&c[r.from]&&c[r.from]===c[r.to])s.push(`path step ${b+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${c[r.from]}"`);if(r.mark!=null)s.push(`path step ${b+1}: "mark" belongs only on story steps`)});let g=new Set;for(let r of a){if(g.has(r.label))s.push(`story label "${r.label}" is used twice`);g.add(r.label),(r.steps||[]).forEach((b,k)=>{if(u(`story "${r.id}" step ${k+1}`,"from",b.from),u(`story "${r.id}" step ${k+1}`,"to",b.to),b.waitsFor!=null)s.push(`story "${r.id}" step ${k+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((r,b)=>{if(r.link==null){u(`note ${b+1}`,"on",r.on);return}if(r.on!=null)s.push(`note ${b+1}: give "on" or "link", not both`);if(u(`note ${b+1}`,"link.from",r.link.from),u(`note ${b+1}`,"link.to",r.link.to),!o.some((k)=>k.from===r.link.from&&k.to===r.link.to||k.from===r.link.to&&k.to===r.link.from))s.push(`note ${b+1}: no link joins "${r.link.from}" and "${r.link.to}"`)});let m=t.start||{};if(m.story!=null&&d[m.story]!=="story")s.push(`start: "story" names "${m.story}", which is not a story`);if(m.block!=null){let r=t.blocks.find((b)=>b.id===m.block);if(!r)s.push(`start: "block" names "${m.block}", which is not a block`);else if(!(r.parts||[]).length&&!(r.contents||[]).length)s.push(`start: block "${r.id}" has no parts to open`)}if(e.derived)return s;let p=new Set([...o,...i,...a.flatMap((r)=>r.steps||[])].flatMap((r)=>[r.from,r.to]));for(let r of t.blocks)for(let b of r.parts||[])if(!p.has(b.id))s.push(`part "${b.id}" in block "${r.id}" is in no link or step`);let h=new Set(o.filter((r)=>c[r.from]&&c[r.to]&&c[r.from]!==c[r.to]).map((r)=>`${[c[r.from],c[r.to]].sort().join("|")}|${r.style||"sync"}`));if(h.size>12)s.push(`the links roll up to ${h.size} arrows between blocks; keep it to 12`);return s}function An(t){let e={};for(let b of t.blocks){e[b.id]=b.id;for(let k of b.parts||[])e[k.id]=b.id}let s={},n=[],o=t.blocks.map((b,k)=>{let E=fe.has(b.kind),M=b.parts||[],R=[];if(E||!M.length)s[b.id]={id:b.id,label:b.name,type:E?"store":b.kind==="actor"?"actor":"component",status:b.status||"live",what:b.about||"",medium:b.medium,tag:b.tag,holds:b.contents||[],badges:[]},R.push(b.id);for(let A of M)s[A.id]={id:A.id,label:A.name,type:A.shape==="store"?"store":"component",status:A.status||"live",what:A.about||"",medium:A.medium,tag:A.tag,holds:[],badges:A.badges||[]},n.push({part:A.id,shape:A.shape,role:A.role}),R.push(A.id);return{id:b.id,kind:b.kind,name:b.name,role:b.role,what:b.about||"",frame:b.group||null,members:R,medium:b.medium,tag:b.tag,status:b.status||"live",critical:!!b.critical,badges:b.badges||[],lane:b.lane||null,open:M.length>0||(b.contents||[]).length>0,index:k}}),a=me(t.blocks),i=(b)=>{if(s[b])return b;let k=a[b].parts;return(k.find((E)=>E.shape!=="store")||k[0]).id},d={},c=[];(t.links||[]).forEach((b,k)=>{let E=b.style||"sync",M={id:`l${k}`,src:b.from,dst:b.to,from:i(b.from),to:i(b.to),label:b.label||"",kind:E,mode:E==="sync"||E==="control"?"sync":"async",critical:!1,hidden:!!b.hidden};d[M.id]=M;let R=e[b.from],A=e[b.to];if(R===A)return;let O=`${[R,A].sort().join("|")}|${E}`,x=c.find((w)=>w.key===O);if(!x)x={key:O,from:R,to:A,kind:E,label:"",flows:[],hidden:!0},c.push(x);if(!x.label)x.label=M.label;x.flows.push(M.id),x.hidden=x.hidden&&M.hidden});let f=Object.values(d),l=(b)=>{let k=e[b.from],E=e[b.to],M=f.filter((R)=>R.src===b.from&&R.dst===b.to||R.src===b.to&&R.dst===b.from);if(!M.length&&k!==E){if(M=f.filter((R)=>e[R.src]===k&&e[R.dst]===E),!M.length)M=f.filter((R)=>e[R.src]===E&&e[R.dst]===k)}return{from:k,to:E,at:[b.from,b.to],say:b.say,flows:M.map((R)=>R.id)}},u=t.path||{title:"",steps:[]},g={title:u.title,steps:u.steps.map((b)=>({...l(b),waitsFor:b.waitsFor||null}))};for(let b of g.steps)for(let k of b.flows)d[k].critical=!0;let m=(t.stories||[]).map((b)=>({id:b.id,label:b.label,title:b.title||b.label,tone:b.tone||null,steps:b.steps.map((k)=>({...l(k),stop:k.mark==="stop",risk:k.mark==="risk"}))})),p=(b)=>{let k=new Map;return b.forEach((E,M)=>{for(let R of E.flows)if(!k.has(R))k.set(R,M+1)}),k},h={"":p(g.steps)};for(let b of m)h[b.id]=p(b.steps);let r=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((b)=>({id:b.id,scope:b.kind||"zone",label:b.label,parent:b.in||null})),blocks:o,parts:n,items:s,owner:e,flows:d,links:c.map(({key:b,...k})=>k),spine:g,paths:m,walks:h,callouts:(t.notes||[]).map((b)=>b.link?{block:null,link:[b.link.from,b.link.to],text:b.text,source:null}:{block:e[b.on],text:b.text,source:b.on}),lanes:[r.main||ze[0],r.background||ze[1],r.control||ze[2]],start:t.start||null}}var On=0;class Fe{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=gn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++On,this.st={layout:null,stack:!1,cols:0,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Bn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((o)=>{this.markReady=o}),this.interactions(),Pe.add(this),Ln(),this.ro=new ResizeObserver(()=>{let o=this.canvas.getBoundingClientRect(),a=`${Math.round(o.width)}x${s.dialog?Math.round(o.height):0}`;if(a===this.sized)return;this.sized=a,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),Rn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=me(t.blocks),this.F=me(t.frames),this.P=me(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return vn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(fe.has(t.kind))return os[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return fe.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=kn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(ht(t.name,this.ty.name)+e.g,this.o.compact?0:ht(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>ht(s,this.ty.name)))+e.g+e.l+e.r+4}blockFooter(t,e){if(this.o.compact)return{pills:[],logOff:null,h:this.unbuilt(t)?26:0};let s=this.tagOf(t),n=[...s?[{text:s,cls:"",w:this.pillW(s)}]:[],...this.unbuilt(t)?[{text:t.status,cls:"warn",w:this.pillW(t.status)}]:[]],o=[];for(let f of n){let l=o[o.length-1];if(l&&l.w+6+f.w<=e)l.items.push({...f,dx:l.w+6}),l.w+=6+f.w;else o.push({w:f.w,items:[{...f,dx:0}]})}let a=t.kind==="log";if(!o.length)return{pills:[],logOff:a?15:null,h:a?26:0};let i=o.flatMap((f,l)=>f.items.map((u)=>({text:u.text,cls:u.cls,dx:u.dx,off:19+(o.length-1-l)*22}))),d=26+(o.length-1)*22;if(!a||o[o.length-1].w+8+68<=e)return{pills:i,logOff:a?15:null,h:d};let c=34+(o.length-1)*22;return{pills:i,logOff:c,h:c+8}}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,o=pt(t.name,n-s.g,this.ty.name),a=this.o.compact?[]:pt(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.blockFooter(t,n),d=this.o.compact?[]:this.stripOf(t),c=this.o.compact?[]:this.heapOf(t).map((l)=>{let u=this.shapeOf(l);return{m:l,lines:pt(u&&u.role?u.role:this.labelOf(l),e-76,this.T.heap)}}),f=c.reduce((l,u)=>l+Math.max(46,u.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:o,role:a,foot:i,strip:d,heaps:c,h:s.t+o.length*this.ty.name.lh+4+a.length*this.T.role.lh+(d.length?44:0)+(f?f+6:0)+i.h+s.b}}heapOf(t){return as.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!as.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,o)=>o===e.path.findIndex((a)=>e.depth[a]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((o,a)=>{if(o.from===o.to){s.push(a);return}let i=this.linkFor(o.from,o.to,!0);if(i>=0){(e[i]=e[i]||[]).push(a);return}let d=this.linkFor(o.to,o.from,!0);if(d>=0){n.push({i:a,link:d});return}s.push(a)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,o=(i,d)=>{let c=n.map((f,l)=>f.from===i&&f.to===d?l:-1).filter((f)=>f>=0);return c.find((f)=>n[f].kind==="sync")??c[0]??-1},a=o(t,e);return a>=0||s?a:o(e,t)}rowsOf(t,e,s,n=!1){let o=this.frameW(),a=n||!s&&this.st.stack&&o>0&&o<460,i=s||(a?Math.min(this.L.labelW,92):this.L.labelW),d=t.map((c)=>{let f=c.text?Sn(c.text,i,e,a):[],l=(f.length?Math.max(...f.map((u)=>ht(u,e))):0)+(c.n!=null?28:0);return{...c,lines:f,w:l,h:Math.max(c.n!=null?22:0,f.length*e.lh)}});return{rows:d,w:Math.max(...d.map((c)=>c.w))+8,h:d.reduce((c,f)=>c+f.h,0)+(d.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach(($,T)=>{for(let L of[$.from,$.to])if(!Object.hasOwn(n,L))n[L]=T});let o={};t.links.forEach(($,T)=>{for(let L of[$.from,$.to])if(!Object.hasOwn(o,L))o[L]=T});let a=new Set(Object.keys(n)),i=t.spine.steps.length>0,d=($)=>t.links.filter((T)=>T.from===$||T.to===$).map((T)=>T.from===$?T.to:T.from),c={};for(let $ of t.blocks){let T=t.links.filter((L)=>L.from===$.id||L.to===$.id);if($.lane)c[$.id]=bn[$.lane];else if(a.has($.id)||T.some((L)=>L.kind==="sync"&&a.has(L.from===$.id?L.to:L.from)))c[$.id]=0;else if(T.length&&T.every((L)=>L.kind==="control")||$.medium==="keys")c[$.id]=2;else c[$.id]=i?1:0}let f=($)=>{let T=$.frame&&this.F[$.frame];return!T?null:T.scope==="process"?T.parent:T.id},l=[],u=null;for(let $ of t.blocks){let T=f($);if(!T){if(!u)u={id:null,list:[]},l.push(u);u.list.push($);continue}u=null;let L=l.find((B)=>B.id===T);if(!L)L={id:T,list:[]},l.push(L);L.list.push($)}let g=($)=>Math.min(99,...$.map((T)=>n[T.id]??99)),m=!e&&this.st.cols>0?this.st.cols:0,p={},h={},r=0,b=0;for(let $ of l){let T=$.id&&this.F[$.id],L=T&&T.scope==="machine"?[...t.frames.filter((P)=>P.scope==="process"&&P.parent===T.id).map((P,Q)=>({list:$.list.filter((I)=>I.frame===P.id),i:Q})).filter((P)=>P.list.length).sort((P,Q)=>g(P.list)-g(Q.list)||P.i-Q.i).map((P)=>P.list),$.list.filter((P)=>P.frame===T.id)].filter((P)=>P.length):[$.list],B=[],_=0;for(let P of L){let Q={},I=new Set;for(let H of[0,1,2]){let U=0;for(let Y of P.filter((rt)=>c[rt.id]===H)){let rt=d(Y.id).filter((qt)=>Object.hasOwn(Q,qt)).map((qt)=>Q[qt]),Bt=H===0||!rt.length?U:Math.min(...rt),te=Bt;for(let qt=0;qt<99;qt++){let ts=[Bt+qt,Bt-qt].find((es)=>es>=0&&!I.has(`${H},${es}`));if(ts!=null){te=ts;break}}I.add(`${H},${te}`),Q[Y.id]=te,U=te+1}}let X=Math.max(...Object.values(Q))+1;B.push({list:P,rel:Q,off:_,width:X}),_+=X}if(m&&$.id&&r>0&&r+_>m)b+=1,r=0;for(let{list:P,rel:Q,off:I}of B)for(let X of P){let H=r+I+Q[X.id];if(m&&!$.id)h[X.id]=b+Math.floor(H/m),p[X.id]=H%m;else h[X.id]=b,p[X.id]=H}if(m&&!$.id)b+=Math.floor((r+_)/m),r=(r+_)%m;else r+=_}let k={};for(let $ of t.blocks)k[$.id]=e?[c[$.id]&&!this.st.stack?1:0,p[$.id]]:[p[$.id],(h[$.id]||0)*3+c[$.id]];let E=($)=>{let T=[...new Set(t.blocks.map((L)=>k[L.id][$]))].sort((L,B)=>L-B);return Object.fromEntries(T.map((L,B)=>[L,B]))},M=E(0),R=E(1),A={},O={};for(let $ of t.blocks)A[$.id]=M[k[$.id][0]],O[$.id]=R[k[$.id][1]];let x=Object.keys(M).length,w=Object.keys(R).length,v=Object.fromEntries(Object.entries(R).map(([$,T])=>[T,Number($)])),C=Object.fromEntries(Object.entries(M).map(([$,T])=>[T,Number($)])),z=($)=>[c[$],n[$]??99,o[$]??99,this.K[$].index],F=($,T)=>{let L=z($),B=z(T);for(let _=0;_<L.length;_++)if(L[_]!==B[_])return L[_]-B[_];return 0},W={};for(let $ of t.blocks)(W[`${A[$.id]},${O[$.id]}`]=W[`${A[$.id]},${O[$.id]}`]||[]).push($.id);for(let $ of Object.keys(W))W[$].sort(F);let N=Array(x).fill(e?this.L.phone:this.L.minW);for(let $ of t.blocks)N[A[$.id]]=Math.max(N[A[$.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW($))),Math.ceil(this.wordW($)));let K={},V={};for(let $ of t.blocks)K[$.id]=this.blockText($,N[A[$.id]]),V[$.id]=K[$.id].h;this.SM=this.spineMap();let j=($,T)=>{let L=null;return t.links.forEach((B,_)=>{if(B.from===$&&B.to===T||B.from===T&&B.to===$){let P=this.linkLabel(_);if(P)L=!L||P.w>L.w?P:L}}),L},tt=($,T)=>{let L=null;for(let B of this.SM.rails){let _=t.links[B.link];if(_.from===$&&_.to===T||_.from===T&&_.to===$){let P=this.rowsOf([{n:B.i,text:t.spine.steps[B.i].say,tone:"marker"}],this.T.step);L=!L||P.w>L.w?P:L}}return L},[kt,Lt]=e?this.L.phoneGutter:this.L.gutter,yt=Array(Math.max(0,x-1)).fill(kt),at=Array(Math.max(0,w-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),st={},vt=($)=>{let T=$.frame&&this.F[$.frame];return!T?[]:T.parent?[T.id,T.parent]:[T.id]},Mt=($,T)=>{let L=vt($),B=vt(T);return(L.filter((_)=>!B.includes(_)).length+B.filter((_)=>!L.includes(_)).length)*this.L.frame},zt=($,T)=>t.links.some((L,B)=>(L.from===$&&L.to===T||L.from===T&&L.to===$)&&[...this.SM.on[B]||[],...this.SM.rails.filter((_)=>_.link===B).map((_)=>_.i)].some((_)=>t.spine.steps[_].waitsFor));if(!s)for(let $ of t.blocks)for(let T of t.blocks){if($.id>=T.id)continue;let L=j($.id,T.id),B=tt($.id,T.id);if(!L&&!B)continue;let _=Math.max(L?L.w:0,B?B.w:0),P=Math.max(L?L.h:0,B?B.h:0),Q=Mt($,T)+(zt($.id,T.id)?36:0);if(O[$.id]===O[T.id]&&Math.abs(A[$.id]-A[T.id])===1){let I=Math.min(A[$.id],A[T.id]);yt[I]=$t(Math.max(yt[I],_+18+Q),kt,Lt+Q)}if(A[$.id]===A[T.id]&&Math.abs(O[$.id]-O[T.id])===1){let I=Math.min(O[$.id],O[T.id]);at[I]=$t(Math.max(at[I],P+20+Q),at[I],130+Q)}if(A[$.id]===A[T.id]&&O[$.id]===O[T.id]){let I=W[`${A[$.id]},${O[$.id]}`],X=I.indexOf($.id),H=I.indexOf(T.id);if(Math.abs(X-H)===1)st[I[Math.max(X,H)]]=Math.max(st[I[Math.max(X,H)]]||0,P+16)}}if(!s)for(let $ of this.SM.free){let T=t.spine.steps[$];if(!T.waitsFor)continue;if(O[T.from]===O[T.to]&&Math.abs(A[T.from]-A[T.to])===1){let L=Math.min(A[T.from],A[T.to]);yt[L]=Math.max(yt[L],(this.waitSize(T.waitsFor,80).w+14)/0.7)}if(A[T.from]===A[T.to]&&Math.abs(O[T.from]-O[T.to])===1){let L=Math.min(O[T.from],O[T.to]);at[L]=Math.max(at[L],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let lt=this.frameW(),Nt=!s&&this.st.stack&&lt>0&&lt<460,ne=Nt||!s&&this.st.cols>0;if(Nt){if(x===1){let L=[];for(let H=0;H<w;H++)for(let U of W[`0,${H}`]||[])L.push({id:U,j:H});let B=Object.fromEntries(L.map((H,U)=>[H.id,U])),_=Array(Math.max(0,L.length-1)).fill(0),P=Array(Math.max(0,L.length-1)).fill(0),Q=(H,U,Y)=>{if(!Y||B[H]==null||B[U]==null)return;for(let rt=Math.min(B[H],B[U]);rt<Math.max(B[H],B[U]);rt++)_[rt]=Math.max(_[rt],Y)},I=(H)=>this.rowsOf(H,this.T.step).h,X=(H,U)=>{if(H.from!==H.to||B[H.from]==null||B[H.from]>=P.length)return;P[B[H.from]]=Math.max(P[B[H.from]],I([{n:U,text:H.say,tone:H.risk?"red":H.stop?"ink2":"marker"}]))};t.links.forEach((H,U)=>Q(H.from,H.to,this.linkLabel(U)?.h||0));for(let H of this.SM.rails){let U=t.links[H.link];Q(U.from,U.to,I([{n:H.i,text:t.spine.steps[H.i].say,tone:"marker"}]))}this.SM.free.forEach((H)=>X(t.spine.steps[H],H));for(let H of t.paths){let U={};H.steps.forEach((Y,rt)=>{if(Y.from===Y.to){X(Y,rt);return}let Bt=this.linkFor(Y.from,Y.to),te=Bt>=0?`${Bt}:${t.links[Bt].from===Y.from?"f":"r"}`:`l:${rt}`;(U[te]=U[te]||{a:Y.from,b:Y.to,rows:[]}).rows.push({n:rt,text:Y.say,tone:Y.risk?"red":Y.stop?"ink2":"marker"})});for(let Y of Object.values(U))Q(Y.a,Y.b,I(Y.rows))}for(let H=0;H<L.length-1;H++){let U=L[H],Y=L[H+1],rt=Math.max(_[H]?_[H]+(U.j===Y.j?20:24):0,P[H]?P[H]+26:0);if(!rt)continue;if(U.j===Y.j)st[Y.id]=Math.max(st[Y.id]||0,rt);else at[U.j]=Math.max(at[U.j],rt)}}else{let L=Math.max(0,...t.links.map((B,_)=>this.linkLabel(_)?.h||0));if(L)for(let B=0;B<at.length;B++)at[B]=Math.max(at[B],L+24)}let $=Math.min(this.L.labelW,Math.max(68,lt-N[0]-88)),T=Math.max(68,Math.floor(Math.min(N[0],lt-8)-36));for(let L of t.paths){let B={},_={};L.steps.forEach((P)=>{if(P.from===P.to)return;let Q=this.linkFor(P.from,P.to);if(Q>=0)(B[Q]=B[Q]||new Set).add(t.links[Q].from===P.from?"f":"r")}),L.steps.forEach((P,Q)=>{if(P.from===P.to){if(lt-N[0]>=150)return;let H=O[P.from];if(H==null)return;let U=this.rowsOf([{n:Q,text:P.say,tone:P.risk?"red":P.stop?"ink2":"marker"}],this.T.step,T,!0).h,Y=W[`${A[P.from]},${H}`],rt=Y.indexOf(P.from),Bt=U+34+(this.K[P.from].badges.length?14:0);if(rt>0)st[P.from]=Math.max(st[P.from]||0,Bt);else if(H>0)at[H-1]=Math.max(at[H-1],Bt);else if(Y.length>1)st[Y[1]]=Math.max(st[Y[1]]||0,Bt);else if(at.length)at[0]=Math.max(at[0],Bt);return}let I=this.linkFor(P.from,P.to),X=I>=0?B[I].size>1?`${I}:${t.links[I].from===P.from?"f":"r"}`:String(I):`loose:${Q}`;(_[X]=_[X]||{from:P.from,to:P.to,rows:[]}).rows.push({n:Q,text:P.say,tone:P.risk?"red":P.stop?"ink2":"marker"})});for(let P of Object.values(_)){let Q=this.rowsOf(P.rows,this.T.step,$,!0).h,I=O[P.from],X=O[P.to];if(I==null||X==null)continue;if(I===X){let H=W[`${A[P.from]},${I}`],U=H.indexOf(P.from),Y=H.indexOf(P.to);if(Math.abs(U-Y)===1){let rt=H[Math.max(U,Y)];st[rt]=Math.max(st[rt]||0,Q+24+(this.K[rt].badges.length?14:0))}}else if(Math.abs(I-X)===1){let H=Math.min(I,X),U=I<X?P.to:P.from;at[H]=Math.max(at[H],Q+28+(this.K[U].badges.length?14:0))}else{let H=Math.min(I,X);at[H]=Math.max(at[H],Math.min(Q+24,120))}}}}let jt={};if(ne)(t.callouts||[]).forEach(($,T)=>{if($.link||!$.block||A[$.block]==null)return;let L=N[A[$.block]],B=Math.max(96,(lt?Math.min(L,lt-24):L)-24),_=pt($.text,B,this.T.note),P=Math.max(..._.map((I)=>ht(I,this.T.note)))+24,Q=_.length*this.T.note.lh+18;(jt[$.block]=jt[$.block]||[]).push({ci:T,c:$,lines:_,w:P,h:Q})});let Wt=($)=>jt[$]?jt[$].reduce((T,L)=>T+L.h+10,0):0;for(let $ of Object.values(W))for(let T=1;T<$.length;T++){let L=Wt($[T-1]);if(L)st[$[T]]=L+(st[$[T]]?Math.max(18,st[$[T]]+(this.K[$[T]].badges.length?14:0)):18)}let Et=($,T)=>T===0?0:Math.max(this.L.stack,st[$]||0),Ht=($)=>$.reduce((T,L,B)=>T+V[L]+Et(L,B),0),It={};for(let $ of Object.values(W)){let T=0;$.forEach((L,B)=>{T+=Et(L,B),It[L]=T,T+=V[L]})}for(let $ of Object.values(W)){let T=$[0];if(this.K[T].kind!=="service")continue;let L=d(T).filter((B)=>O[B]===O[T]&&A[B]!==A[T]&&this.K[W[`${A[B]},${O[B]}`][0]].kind!=="service").map((B)=>It[B]+Math.min(V[B],80));V[T]=Math.max(V[T],...L)}let Pt=Array(w).fill(0),Rt=Array(w).fill(0);for(let[$,T]of Object.entries(W)){let L=Number($.split(",")[1]),B=Ht(T);Pt[L]=Math.max(Pt[L],B),Rt[L]=Math.max(Rt[L],B+Wt(T[T.length-1]))}let Tt=i&&!s&&new Set(Object.values(e?C:v).map(($)=>$%3)).size>1,Qt=this.L.margin+(!e&&Tt?this.L.lane:0),_t=[],Zt=Qt;for(let $=0;$<x;$++)_t[$]=Zt,Zt+=N[$]+($<x-1?yt[$]:0);let Gt=Zt,pe=Gt-Qt,Oe=lt?Math.min(Math.max(pe,300),lt):Math.max(pe,300),Ft=s?[]:pt(t.thesis,Oe,this.ty.thesis),Dt=this.L.margin,Yt=Dt+Ft.length*this.ty.thesis.lh,Xt=Yt+(s?14:e&&Tt?64:62),S=[],D=Xt;for(let $=0;$<w;$++)S[$]=D,D+=Rt[$]+($<w-1?at[$]:0);let G=D,Z={};for(let[$,T]of Object.entries(W)){let[L,B]=$.split(",").map(Number),_=S[B];T.forEach((P,Q)=>{_+=Et(P,Q),Z[P]={x:_t[L],y:_,w:N[L],h:V[P]},_+=V[P]})}let q=new Map,et={};for(let[$,T]of Object.entries(jt)){let L=Z[$];if(!L)continue;let B=L.y+L.h+10;for(let _ of T){let P={x:L.x+Math.max(0,(L.w-_.w)/2),y:B,w:_.w,h:_.h},Q=ct(P,4);q.set(_.ci,{r:Q,inner:P,lines:_.lines,text:_.c.text}),et[`__note_${_.ci}`]=Q,B+=_.h+10}}let nt=($,T)=>{let L=$.map((I)=>Z[I]),B=Math.min(...L.map((I)=>I.x)),_=Math.min(...L.map((I)=>I.y)),P=Math.max(...L.map((I)=>I.x+I.w)),Q=Math.max(...$.map((I)=>Z[I].y+Z[I].h+Math.max(this.sil(this.K[I])==="chip"?8:0,Wt(I))));return{x:B-T,y:_-T,w:P-B+T*2,h:Q-_+T*2}},it=($)=>{let T=Math.min(...$.map((B)=>B.x)),L=Math.min(...$.map((B)=>B.y));return{x:T,y:L,w:Math.max(...$.map((B)=>B.x+B.w))-T,h:Math.max(...$.map((B)=>B.y+B.h))-L}},dt=[],mt={};for(let $ of t.frames){if($.scope==="machine")continue;let T=t.blocks.filter((B)=>B.frame===$.id).map((B)=>B.id);if(!T.length)continue;let L=nt(T,this.L.frame);if($.scope==="process")mt[$.id]=L;dt.push({f:$,rect:L})}for(let $ of t.frames.filter((T)=>T.scope==="machine")){let T=t.blocks.filter((B)=>B.frame===$.id).map((B)=>B.id),L=[...T.length?[nt(T,this.L.frame)]:[],...t.frames.filter((B)=>B.parent===$.id&&mt[B.id]).map((B)=>ct(mt[B.id],this.L.inset))];if(L.length)dt.push({f:$,rect:it(L)})}dt.sort(($,T)=>($.f.scope==="machine"?0:1)-(T.f.scope==="machine"?0:1));let bt=Ft.length?Math.max(...Ft.map(($)=>ht($,this.ty.thesis)))+6:0,Ct=[...t.blocks.map(($)=>ct(Z[$.id],$.critical&&!s?14:2)),...Object.values(et),...t.blocks.map(($)=>this.marksZone($.id,Z[$.id])).filter(Boolean),...bt?[{x:Qt,y:Dt,w:bt,h:Yt-Dt+8}]:[]],Jt=[...Ct];for(let $ of dt){let T=ht($.f.label,this.ty.frame)+10,L=this.ty.frame.lh+2,B=$.rect,_={x:B.x+14,y:B.y-L/2,w:T,h:L},P={x:B.x+14,y:B.y+B.h-L/2,w:T,h:L},Q=$.f.scope==="process"?[P,{...P,x:B.x+B.w-14-T},_]:[_,{..._,x:B.x+B.w-14-T}],I=(U)=>Jt.filter((Y)=>Le(ct(U,2),Y)),X=(U)=>!I(U).length,H=Q.find(X);if(!H&&$.f.scope!=="process"){let U={..._,y:Math.min(...I(_).map((rt)=>rt.y))-L-3},Y=U.y+L/2;if(B.y-Y<=40&&X(U))H=U,$.rect={...B,y:Y,h:B.h+B.y-Y}}if(!H&&s){$.label=null;continue}if(!H)H=[...Q,P,{...P,x:B.x+B.w-14-T}].map((U)=>[U,Jt.reduce((Y,rt)=>Y+Le(U,rt),0)]).sort((U,Y)=>U[1]-Y[1])[0][0];$.label=H,Jt.push(ct(H,3))}let ve=[];if(Tt&&e)for(let $=0;$<x;$++){let T=t.blocks.filter((B)=>A[B.id]===$).map((B)=>c[B.id]),L=C[$]===0?t.lanes[0]:T.every((B)=>B===2)?t.lanes[2]:t.lanes[1];ve.push({text:L,x:_t[$],y:Xt-40,w:N[$],vertical:!1})}else if(Tt)for(let $=0;$<w;$++)ve.push({text:t.lanes[v[$]%3],x:this.L.margin-6,y:S[$],h:Pt[$],vertical:!0});let $e=[...Object.values(Z),...Object.values(et),...dt.flatMap(($)=>$.label?[$.rect,$.label]:[$.rect]),...Ft.length?[{x:Qt,y:Dt,w:Math.max(pe,bt),h:Yt-Dt}]:[]],Me=it($e),oe=this.st.stack&&x===1?22:40,ae=[_t[0]-oe,..._t.slice(0,-1).map(($,T)=>$+N[T]+yt[T]/2),Gt+oe],ie=[Xt-26,...S.slice(0,-1).map(($,T)=>$+Rt[T]+at[T]/2),G+40];return{box:Z,text:K,frames:dt,lanes:ve,thesis:{x:Qt,y:Dt,lines:Ft,w:bt},vg:ae,hg:ie,ext:Me,colX:_t,colW:N,rowY:S,rowH:Pt,gx:A,gy:O,col:p,fixed:Ct,noteSpots:q,noteObs:et}}route(){let t=this.G,e=this.B,s=rs({...t.box,...t.noteObs},t.vg,t.hg,t.frames.map((g)=>g.label).filter(Boolean)),n=this.st.stack&&t.colX.length===1?t.vg[t.vg.length-1]:null,o=n==null?null:new Set((e.callouts||[]).filter((g)=>g.link).map((g)=>{let[m,p]=g.link.map((h)=>e.owner[h]);return e.links.findIndex((h)=>h.from===m&&h.to===p||h.from===p&&h.to===m)}).filter((g)=>g>=0)),a=n==null?null:new Set(e.paths.flatMap((g)=>g.steps.filter((m)=>m.from!==m.to).map((m)=>this.linkFor(m.from,m.to))).filter((g)=>g>=0)),i=e.links.map((g,m)=>m).sort((g,m)=>(this.SM.on[m]?1:0)-(this.SM.on[g]?1:0)||(this.rec.has(g)?1:0)-(this.rec.has(m)?1:0)||(e.links[g].kind==="sync"?0:1)-(e.links[m].kind==="sync"?0:1)||g-m),d=[],c=[],f={};for(let g of i){let m=e.links[g],p=!this.SM.on[g]&&(o?.has(g)||a?.has(g))?n:null,h=s(m.from,m.to,d,p,o?.has(g)?200:40),r=[m.from,m.to].sort().join("|"),b=f[r]=(f[r]||0)+1;if(b>1&&h.straight){let k=(b%2===0?1:-1)*Math.ceil((b-1)/2)*10,E=h.pts[0][1]===h.pts[1][1]?1:0;for(let M of h.pts)M[E]+=k}c[g]=h,d.push(h.pts)}cs(c),this.spread(c);let l=[...c.filter(Boolean).map((g)=>g.pts),...this.SM.rails.map((g)=>ue([...c[g.link].pts].reverse(),-13))],u=(g)=>l.some((m)=>this.crossesRect(m,ct(g,3)));for(let g of t.frames){let m=g.label;if(!m||!u(m))continue;let p=[...t.fixed,...t.frames.filter((k)=>k!==g&&k.label).map((k)=>ct(k.label,3))],h=(k)=>!u(k)&&p.every((E)=>!Le(k,E)),b=[...new Set([m.y,g.rect.y-m.h/2,g.rect.y+g.rect.h-m.h/2])].flatMap((k)=>Array.from({length:Math.max(0,Math.floor((g.rect.w-m.w-28)/12)+1)},(E,M)=>({...m,x:g.rect.x+14+M*12,y:k}))).find(h);if(b)Object.assign(m,b)}this.go=s,this.taken=d,this.routes=c}spread(t){let e=new Map,s=this.B;t.forEach((o,a)=>{if(!o||o.loose)return;let i=s.links[a];[[0,i.from],[o.pts.length-1,i.to]].forEach(([d,c])=>{let f=o.pts[d],l=this.G.box[c],u=Math.abs(f[0]-l.x)<1?"l":Math.abs(f[0]-l.x-l.w)<1?"r":Math.abs(f[1]-l.y)<1?"t":"b",g=`${c}:${u}`;if(!e.has(g))e.set(g,[]);e.get(g).push({r:o,pi:d,ax:u==="l"||u==="r"?1:0,bx:l})})});let n=(o,a)=>{if(o.r.straight)for(let i of o.r.pts)i[o.ax]+=a;else{o.r.pts[o.pi][o.ax]+=a;let i=o.pi===0?1:o.pi-1;o.r.pts[i][o.ax]+=a}};for(let o of e.values()){if(o.length<2)continue;o.sort((a,i)=>a.r.pts[a.pi][a.ax]-i.r.pts[i.pi][i.ax]);for(let a=1;a<o.length;a++){let i=o[a-1].r.pts[o[a-1].pi][o[a-1].ax],d=o[a],c=d.r.pts[d.pi][d.ax];if(c-i>=16)continue;let f=d.ax===1?d.bx.y+d.bx.h-8:d.bx.x+d.bx.w-8;n(d,Math.min(i+16,f)-c)}}for(let[o,a]of e){if(!o.endsWith(":t"))continue;let i=a[0].bx,d=this.marksZone(o.slice(0,-2),i);if(!d)continue;let c=d.x-10;for(let f of[...a].sort((l,u)=>u.r.pts[u.pi][0]-l.r.pts[l.pi][0])){let l=f.r.pts[f.pi][0];if(l<=c){c=l-16;continue}if(c<i.x+8)break;n(f,c-l),c-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>ct(s,3));for(let s of Object.values(t.noteObs||{}))e.push(ct(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,o]=t[s],[a,i]=t[s+1];if(Math.max(n,a)>e.x&&Math.min(n,a)<e.x+e.w&&Math.max(o,i)>e.y&&Math.min(o,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[o,a]of Object.entries(e||{}))if(a!=null)n.setAttribute(o,a);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,o,a,i){let d=this.el("text",{x:e,y:s,"font-size":o.size,"font-weight":o.weight,class:`${o.sans?"t-sans ":""}${a||""}`,"text-anchor":i||"start"},t);return n.forEach((c,f)=>{let l=this.el("tspan",{x:e,dy:f===0?0:o.lh},d);l.textContent=c}),d}render(){this.G=this.arrange(),this.route();let t=this.G;if(this.band=this.frameBand(),this.band&&t.thesis.lines.length)t.thesis.x=$t(t.thesis.x,this.band.x0,Math.max(this.band.x0,this.band.x1-t.thesis.w)),t.ext=this.union([...Object.values(t.box),...Object.values(t.noteObs),...t.frames.flatMap((a)=>a.label?[a.rect,a.label]:[a.rect]),{x:t.thesis.x,y:t.thesis.y,w:t.thesis.w,h:t.thesis.lines.length*this.ty.thesis.lh}]);this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let o=this.el("g",{class:"overview"},this.svg);this.layers={ov:o,frames:this.el("g",{},o),lanes:this.el("g",{class:"lanes"},o),links:this.el("g",{},o),captions:this.el("g",{},o),spineRing:this.el("g",{class:"spine"},o),pathRing:this.el("g",{},o),blocks:this.el("g",{},o),spine:this.el("g",{class:"spine"},o),labels:this.el("g",{},o),notes:this.el("g",{},o),path:this.el("g",{class:"pathlayer"},o),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let a of this.B.blocks)this.drawBlock(a);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,o)=>{if(n&&!this.rec.has(o))for(let[a,i]of n.pts)t.push({x:a-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=wt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((o)=>ht(o,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=xn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=wt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let o=t.label;if(o)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),o.x+5,o.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),o=ht(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],a=this.text(this.layers.lanes,t.x,s,o,this.T.lane,"t-caps t-ink3","middle");a.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),a.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(u,g,m)=>this.R(u,g,m),s=(u)=>this.O(u);return{gear:(u,g,m,p)=>{e("k-ink2",t.circle(g,m,p*2,s({strokeWidth:1.6})),u),e("k-ink2",t.circle(g,m,p*0.8,s({strokeWidth:1.3})),u);for(let h=0;h<8;h++){let r=h*Math.PI/4;e("k-ink2",t.line(g+Math.cos(r)*p,m+Math.sin(r)*p,g+Math.cos(r)*(p+4),m+Math.sin(r)*(p+4),s({strokeWidth:2,roughness:0.6})),u)}},person:(u,g,m,p,h)=>{let r=h||"k-ink2";e(r,t.circle(g,m,16*p,s({strokeWidth:1.6})),u),e(r,t.line(g,m+8*p,g,m+30*p,s({strokeWidth:1.6})),u),e(r,t.line(g-11*p,m+16*p,g+11*p,m+16*p,s({strokeWidth:1.6})),u),e(r,t.line(g,m+30*p,g-9*p,m+44*p,s({strokeWidth:1.6})),u),e(r,t.line(g,m+30*p,g+9*p,m+44*p,s({strokeWidth:1.6})),u)},key:(u,g,m,p,h)=>{let r=h||"k-ink2";e(r,t.circle(g,m,34*p,s({strokeWidth:1.8})),u),e(r,t.circle(g,m,10*p,s({strokeWidth:1.4})),u),e(r,t.line(g+17*p,m,g+78*p,m,s({strokeWidth:2})),u),e(r,t.line(g+60*p,m,g+60*p,m+13*p,s({strokeWidth:2})),u),e(r,t.line(g+72*p,m,g+72*p,m+10*p,s({strokeWidth:2})),u)},cycle:(u,g,m,p,h,r)=>{let b=h||"k-ink2",k=r||1.8,E=-0.3,M=Math.PI*1.65,R=(C)=>[g+Math.cos(C)*p,m+Math.sin(C)*p],[A,O]=R(-0.3),[x,w]=R(M);e(b,t.path(`M ${A} ${O} A ${p} ${p} 0 1 1 ${x} ${w}`,s({strokeWidth:k})),u);let v=Math.atan2(Math.cos(M),-Math.sin(M));e(b,t.line(x,w,x-Math.cos(v-0.5)*7,w-Math.sin(v-0.5)*7,s({strokeWidth:k})),u),e(b,t.line(x,w,x-Math.cos(v+0.5)*7,w-Math.sin(v+0.5)*7,s({strokeWidth:k})),u)},plug:(u,g,m)=>{e("k-ink2",t.rectangle(g-8,m-4,16,12,s({strokeWidth:1.6})),u),e("k-ink2",t.line(g-4,m-4,g-4,m-11,s({strokeWidth:1.8})),u),e("k-ink2",t.line(g+4,m-4,g+4,m-11,s({strokeWidth:1.8})),u),e("k-ink2",t.line(g,m+8,g,m+14,s({strokeWidth:1.6})),u)},shield:(u,g,m)=>e("k-ink2",t.path(`M ${g} ${m-9} L ${g+8} ${m-6} L ${g+7} ${m+3} Q ${g+4} ${m+8} ${g} ${m+10} Q ${g-4} ${m+8} ${g-7} ${m+3} L ${g-8} ${m-6} Z`,s({strokeWidth:1.5})),u),prompt:(u,g,m)=>{e("k-ink2",t.linearPath([[g-7,m-5],[g-1,m],[g-7,m+5]],s({strokeWidth:1.6})),u),e("k-ink2",t.line(g+1,m+6,g+8,m+6,s({strokeWidth:1.6})),u)},sheet:(u,g,m)=>{e("k-ink2",t.polygon([[g-7,m-9],[g+3,m-9],[g+7,m-5],[g+7,m+9],[g-7,m+9]],s({strokeWidth:1.4})),u)}}}glyph(t,e,s,n,o,a){let i=this.rc,d=a||"k-ink2",c=o/44,f=Math.max(1.1,1.7*Math.min(1,c*1.15)),l=(x)=>this.O({strokeWidth:f,roughness:0.7,bowing:0.6,...x}),u=(x)=>s+x*c,g=(x)=>n+x*c,m=(x)=>this.R(d,x,e),p=(x,w,v,C,z)=>m(i.line(u(x),g(w),u(v),g(C),l(z))),h=(x,w)=>m(i.linearPath(x.map(([v,C])=>[u(v),g(C)]),l(w))),r=(x,w)=>m(i.polygon(x.map(([v,C])=>[u(v),g(C)]),l(w))),b=(x,w,v,C)=>m(i.circle(u(x),g(w),v*c,l(C))),k=(x,w,v,C,z)=>m(i.rectangle(u(x),g(w),v*c,C*c,l(z))),E=(x,w,v,C,z)=>m(i.ellipse(u(x),g(w),v*c,C*c,l(z))),M=(x,w)=>m(i.path(x.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,(v,C,z)=>`${u(+C)} ${g(+z)}`),l(w))),R=(x,w,v)=>{h([[x-Math.cos(v-0.55)*6,w-Math.sin(v-0.55)*6],[x,w],[x-Math.cos(v+0.55)*6,w-Math.sin(v+0.55)*6]])},A=(x,w,v,C)=>{p(x,w,v,C),R(v,C,Math.atan2(C-w,v-x))},O={relay:()=>{p(-20,-7,20,-7),p(-20,7,20,7),A(-14,-1,10,-1),A(14,13,-10,13),h([[-20,-15],[-20,15]]),h([[20,-15],[20,15]])},gate:()=>{p(-20,20,20,20),p(0,2,0,20,{strokeWidth:f*1.4}),b(0,-2,9),p(4,-2,22,-2),p(-2,2,-11,17),p(-2,-6,-11,-21),k(-6,16,12,4)},router:()=>{p(-21,0,-6,0),A(-6,0,18,-15),A(-6,0,20,0),A(-6,0,18,15),b(-6,0,5)},guard:()=>{r([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),h([[-7,0],[-2,6],[8,-7]],{strokeWidth:f*1.3})},queue:()=>{for(let x of[-13,0,13])p(-21,x+6,8,x+6,{strokeWidth:f*0.7}),k(-19,x-4,7,8),k(-9,x-4,7,8);p(12,-19,12,19,{strokeWidth:f*1.6}),A(13,0,22,0)},pool:()=>{k(-12,-19,30,22),k(-16,-12,30,22),k(-20,-5,30,22),b(-5,6,8),p(-5,1,-5,6),p(-5,6,-1,8)},log:()=>{for(let x=0;x<4;x++)k(-21+x*10,-3,9,12);p(19,-3,19,9,{strokeLineDash:[2,3]}),A(14,-20,14,-7)},recovery:()=>{E(0,-2,16,6),p(-8,-2,-8,8),p(8,-2,8,8),M("M -8,8 Q 0,12 8,8"),M("M 13,-14 A 18 18 0 1 1 -14,-13"),R(-14,-13,-2.3)},handoff:()=>{k(-22,-9,14,18,{strokeLineDash:[4,3]}),k(8,-9,14,18),A(-6,0,6,0),r([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{M("M -21,0 Q 0,-20 21,0"),M("M -21,0 Q 0,20 21,0"),b(0,0,13),b(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{b(-10,0,18),b(-10,0,6),p(-1,0,21,0),p(15,0,15,7),p(20,0,20,5)},budget:()=>{M("M -19,8 A 19 19 0 0 1 19,8");for(let x of[-160,-125,-90,-55,-20]){let w=x*Math.PI/180;p(Math.cos(w)*15,8+Math.sin(w)*15,Math.cos(w)*19,8+Math.sin(w)*19)}A(0,8,11,-5),p(-21,13,21,13)},timer:()=>{b(0,0,38),p(0,0,0,-12),p(0,0,9,5);for(let[x,w]of[[0,-16],[16,0],[0,16],[-16,0]])p(x*0.85,w*0.85,x,w)},uploader:()=>{M("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),A(0,20,0,-6),p(-12,20,12,20)},codec:()=>{M("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),M("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),p(-3,-3,3,-3),p(-3,4,3,4)},compactor:()=>{for(let x of[-9,0,9])p(-6,x,6,x,{strokeWidth:f*1.3});A(-21,0,-10,0),A(21,0,10,0),p(-21,-14,-21,14),p(21,-14,21,14)},sweeper:()=>{p(16,-20,-2,4,{strokeWidth:f*1.3}),r([[-2,2],[5,8],[-6,20],[-18,12]]);for(let x of[0.3,0.6])p(-2+7*x,2+6*x,-18+18*x,12+8*x);b(12,16,2.5),b(18,12,2)},cache:()=>{r([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{b(0,0,36),p(-6,-9,-6,4,{strokeWidth:f*1.5}),p(6,-9,6,4,{strokeWidth:f*1.5}),p(0,10,0,16)},ui:()=>{k(-21,-15,42,30),p(-21,-7,21,-7);for(let x=0;x<3;x++)b(-16+x*6,-11,3);k(-15,-2,14,11),p(4,0,15,0),p(4,6,12,6)},tool:()=>{k(-21,-15,42,30),h([[-13,-6],[-5,0],[-13,6]],{strokeWidth:f*1.3}),p(-1,7,11,7,{strokeWidth:f*1.3})},docs:()=>{r([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),h([[6,-20],[6,-11],[15,-11]]);for(let x of[-4,3,10])p(-8,x,9,x,{strokeWidth:f*0.8})},sdk:()=>{r([[-15,-6],[5,-6],[5,16],[-15,16]]),r([[-15,-6],[-6,-16],[14,-16],[5,-6]]),r([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{b(0,0,22),b(0,0,8);for(let x=0;x<8;x++){let w=x*Math.PI/4;p(Math.cos(w)*11,Math.sin(w)*11,Math.cos(w)*16,Math.sin(w)*16,{strokeWidth:f*1.4})}}};(O[t]||O.module)()}storeGlyph(t,e,s,n,o,a){let i=o/44,d={x:s-20*i,y:n-16*i,w:40*i,h:30*i},c=os[t]||"pages";if(c==="key"){this.glyph("keys",e,s,n,o,a);return}this.outline(c,e,d,{cls:a||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let o=this.rc,a=(r,b)=>this.R(r,b,e),{mini:i,cls:d,...c}=n,f=(r)=>this.O({...c,...r}),{x:l,y:u,w:g,h:m}=s,p=d||"k-ink",h=i||1;if(t==="cylinder"){let r=10*h;a(p,o.ellipse(l+g/2,u+r,g,r*2,f())),a(p,o.line(l,u+r,l,u+m-r,f())),a(p,o.line(l+g,u+r,l+g,u+m-r,f())),a(p,o.path(`M ${l} ${u+m-r} A ${g/2} ${r} 0 0 0 ${l+g} ${u+m-r}`,f()));return}if(t==="bucket"){let r=13*h,b=Math.min(16*h,g*0.08);a(p,o.ellipse(l+g/2,u+r,g,r*2,f())),a(p,o.line(l,u+r,l+b,u+m,f())),a(p,o.line(l+g,u+r,l+g-b,u+m,f())),a(p,o.path(`M ${l+b} ${u+m} Q ${l+g/2} ${u+m+9*h} ${l+g-b} ${u+m}`,f()));return}if(t==="key"||t==="external"){let r=12*h;a(p,o.path(`M ${l+r} ${u} L ${l+g-r} ${u} Q ${l+g} ${u} ${l+g} ${u+r} L ${l+g} ${u+m-r} Q ${l+g} ${u+m} ${l+g-r} ${u+m} L ${l+r} ${u+m} Q ${l} ${u+m} ${l} ${u+m-r} L ${l} ${u+r} Q ${l} ${u} ${l+r} ${u} Z`,f()));return}if(t==="page"){a(p,o.polygon([[l,u],[l+g-18,u],[l+g,u+18],[l+g,u+m],[l,u+m]],f())),a(p,o.polygon([[l+g-18,u],[l+g-18,u+18],[l+g,u+18]],f({strokeWidth:1.4})));return}if(a(p,o.rectangle(l,u,g,m,f())),t==="service")a(p,o.line(l+6,u+4,l+6,u+m-4,f({strokeWidth:1.4})));if(t==="app"){a(p,o.line(l,u+20,l+g,u+20,f({strokeWidth:1.6})));for(let r=0;r<3;r++)a("k-ink2",o.circle(l+13+r*12,u+10,6,f({strokeWidth:1.2})))}if(t==="package")a(p,o.line(l,u+14,l+g,u+14,f({strokeWidth:1.4}))),a("k-ink2",o.line(l+g/2,u,l+g/2,u+14,f({strokeWidth:1.4})));if(t==="pages")a("k-ink3",o.linearPath([[l+6,u],[l+6,u-6],[l+g+6,u-6],[l+g+6,u+m-6],[l+g,u+m-6]],f({strokeWidth:1.3})));if(t==="chip")for(let r=0;r<7;r++){let b=l+(r+0.5)*g/7;a(p,o.line(b,u+m,b,u+m+8*h,f({strokeWidth:1.8*Math.max(h,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],o=n.k,a=this.sil(t),{x:i,y:d,w:c,h:f}=s;this.seed=wt(`block-${t.id}`);let l=!!this.o.compact,u=this.el("g",{class:"block","data-block":t.id,tabindex:l?null:0,role:l?null:"button","aria-label":l?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:d-8,width:c+16,height:f+16},u);let g=this.el("g",{class:"ring"},u);this.R("k-hl",this.rc.rectangle(i-7,d-7,c+14,f+14,this.O({strokeWidth:5,roughness:1.8})),g),this.el("rect",{class:"paper",x:i+2,y:d+2,width:c-4,height:f-4,rx:6},u);let m=this.doodle(),p=this.unbuilt(t),h={strokeWidth:2.3,...p?{strokeLineDash:[9,6],roughness:1.5}:{}};if(a==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,d+f-15,c-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),u);if(this.outline(a,u,s,h),u.addEventListener("click",(k)=>{if(this.dragMoved)return;k.stopPropagation(),this.pickShape(t.id)}),u.addEventListener("keydown",(k)=>{if(k.key==="Enter"||k.key===" ")k.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:u,box:s},l){if(this.text(u,i+o.l,d+o.t+this.ty.name.size-3,n.name,this.ty.name,""),p)this.pill(u,i+o.l,d+f-o.b-19,t.status,"warn");this.drawBadges(t,u);return}if(a==="actor")m.person(u,i+c-22,d+16,0.62),this.R("k-ink2",this.rc.rectangle(i+c-44,d+22,11,19,this.O({strokeWidth:1.3})),u);if(a==="service")m.gear(u,i+c-21,d+25,7);if(a==="worker")m.cycle(u,i+c-21,d+25,8);if(a==="external")m.plug(u,i+c-21,d+25);if(a==="key")m.key(u,i+c-42,d+28,0.38);if(n.foot.logOff!=null)for(let k=0;k<4;k++)this.R("k-ink2",this.rc.rectangle(i+c-o.r-68+k*17,d+f-o.b-n.foot.logOff,13,9,this.O({strokeWidth:1.1,roughness:0.7})),u);let r=d+o.t+this.ty.name.size-3;this.text(u,i+o.l,r,n.name,this.ty.name,""),r+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(u,i+o.l,r,n.role,this.T.role,"t-ink2");let b=d+o.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(u,i+o.l,b,n.strip),b+=44;for(let k of n.heaps){let E=Math.max(46,k.lines.length*this.T.heap.lh+18);this.drawHeapIn(u,k,{x:i+10,y:b,w:c-20,h:E}),b+=E+8}for(let k of n.foot.pills)this.pill(u,i+o.l+k.dx,d+f-o.b-k.off,k.text,k.cls);this.drawBadges(t,u)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let o=this.el("g",{class:"strip"},t);n.forEach((a,i)=>{let d=e+16+i*46;if(this.glyph((this.shapeOf(a)||{}).shape||"module",o,d,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(d+19,s+18,d+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),o)}),this.el("title",{},o).textContent=n.map((a)=>this.labelOf(a)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return ht(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,o){let a=this.pillW(n),i=this.el("g",{class:`pill ${o}`},t);return this.el("rect",{x:e,y:s,width:a,height:19,rx:9.5},i),this.text(i,e+7,s+14,[n.toUpperCase()],this.T.tag,`t-caps ${o==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+a}markList(t,e,s,n){let o=n.size+9;return t.map((a)=>{let i=a.tone==="ask",d=i?`? ${a.text}`:Se[a.tone]?`${Se[a.tone]} ${a.text}`:a.text,c=ht(d,n)+16,f=e-c;return e=f-6,i?{d:a,label:d,ask:i,x:f,y:s-3,w:c,h:27,ty:n}:{d:a,label:d,ask:i,x:f,y:s-o/2+7,w:c,h:o,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((a)=>a.x)),o=Math.min(...s.map((a)=>a.y));return{x:n-4,y:o-3,w:Math.max(...s.map((a)=>a.x+a.w))-n+8,h:Math.max(...s.map((a)=>a.y+a.h))-o+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=ct(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let d=this.el("g",{class:"bub"},t);this.el("title",{},d).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(d,e.x,e.y,e.w),this.text(d,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let o={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],a=this.el("g",{class:`bd ${yn[e.d.tone]}`},t);this.el("title",{},a).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},a),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},a);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},a);if(Se[e.d.tone]){let d=this.el("tspan",{class:o},i);d.textContent=Se[e.d.tone];let c=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":o},i);c.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${o}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let a=1;a<t.length-1;a++){let[i,d]=t[a-1],[c,f]=t[a],[l,u]=t[a+1],g=Math.hypot(c-i,f-d)||1,m=Math.hypot(l-c,u-f)||1,p=Math.min(s,g/2,m/2);n+=` L ${c-(c-i)/g*p} ${f-(f-d)/g*p} Q ${c} ${f} ${c+(l-c)/m*p} ${f+(u-f)/m*p}`}let o=t[t.length-1];return`${n} L ${o[0]} ${o[1]}`}drawArrow(t,e,s,n,o,a,i){this.R(a,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[d,c]=e[e.length-2],[f,l]=e[e.length-1],u=Math.atan2(l-c,f-d),g=9+s*1.6,m=(r)=>[f-Math.cos(u)*r,l-Math.sin(u)*r],p=(r,b)=>[f-Math.cos(u)*(r+g)+Math.cos(u+Math.PI/2)*b*g*0.5,l-Math.sin(u)*(r+g)+Math.sin(u+Math.PI/2)*b*g*0.5];if(o==="fill"){let[r,b,k]=[m(0),p(0,1),p(0,-1)];this.el("path",{d:`M ${r[0]} ${r[1]} L ${b[0]} ${b[1]} L ${k[0]} ${k[1]} Z`,class:i},t);return}let h=(r)=>{let b=m(r),k=p(r,1),E=p(r,-1);this.R(a,this.rc.linearPath([k,b,E],this.O({strokeWidth:s,roughness:0.6})),t)};if(h(0),o==="double")h(7)}drawAck(){if(this.o.compact)return;this.seed=wt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((E)=>this.SM.on[E].includes(t)),n=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,[o,a]=n;if(this.band&&n.length>2){let E=-1;for(let M=0;M<n.length-1;M++){let R=Math.hypot(n[M+1][0]-n[M][0],n[M+1][1]-n[M][1]);if(R>E)E=R,o=n[M],a=n[M+1]}}let i=Math.abs(o[1]-a[1])<Math.abs(o[0]-a[0]),d=(E)=>{let M=o[0]+(a[0]-o[0])*E,R=o[1]+(a[1]-o[1])*E;return{cx:M,cy:R,bar:i?{x:M-4,y:R-19,w:8,h:38}:{x:M-19,y:R-4,w:38,h:8}}},c=this.obstacles(),f=(E)=>c.reduce((M,R)=>M+Le(ct(E.bar,2),R),0),l=[0.3,0.2,0.42,0.12,0.55,0.65].map(d).filter((E)=>this.place.free(ct(E.bar,6))),u=[...this.routes.filter(Boolean).map((E)=>E.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],g=(E)=>!u.some((M)=>this.crossesRect(M,E)),m=[this.waitSize(e,140),this.waitSize(e,80)],p=({cx:E,cy:M,bar:R},A)=>(i?[[R.x+R.w+3,M-A.h-3],[R.x+R.w+3,M+3],[R.x-A.w-3,M-A.h-3],[R.x-A.w-3,M+3],[E-A.w/2,R.y-A.h-2],[E-A.w/2,R.y+R.h+2]]:[[R.x+R.w+4,M-A.h/2],[R.x-A.w-4,M-A.h/2],[E+3,R.y-A.h-2],[E+3,R.y+R.h+2]]).map(([O,x])=>({x:O,y:x,w:A.w,h:A.h})),h=(E)=>!this.band||E.x>=this.band.x0&&E.x+E.w<=this.band.x1,r=[!0,!1].flatMap((E)=>[!0,!1].flatMap((M)=>l.flatMap((R)=>m.flatMap((A)=>p(R,A).filter((O)=>this.place.free(O)&&(!E||h(O))&&(!M||g(O))).map((O)=>({x:R,r:O,z:A}))))))[0],b=r?r.x:l[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(d).reduce((E,M)=>f(M)<f(E)?M:E);this.place.add(ct(b.bar,3)),this.checks[`bar${t}`]=ct(b.bar,3);let k=r?{r:r.r,z:r.z}:{r:this.place.around(m[0],ct(b.bar,4),u),z:m[0]};if(r)this.place.add(k.r);if(k.r)this.checks[`lab${t}`]=k.r;return{...b,horiz:i,cap:k}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:o,horiz:a,cap:i}=this.bars[t],d=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},d).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:o.x,y:o.y,width:o.w,height:o.h},d),this.R("k-red",this.rc.rectangle(o.x,o.y,o.w,o.h,this.O({strokeWidth:1.8,roughness:0.6})),d);for(let f=1;f<4;f++){let l=f/4;if(a)this.R("k-red",this.rc.line(o.x,o.y+o.h*l-3,o.x+o.w,o.y+o.h*l+3,this.O({strokeWidth:2.2,roughness:0.4})),d);else this.R("k-red",this.rc.line(o.x+o.w*l-3,o.y,o.x+o.w*l+3,o.y+o.h,this.O({strokeWidth:2.2,roughness:0.4})),d)}if(this.el("circle",{cx:a?s:o.x,cy:a?o.y:n,r:4,class:"disc stop"},d),this.placed.push(ct(o,4)),!i.r)return;let c=this.el("g",{class:"ack-lab"},d);this.drawRows(c,i.r,i.z,"plain"),c.querySelectorAll("text").forEach((f)=>f.setAttribute("class","t-red halo")),this.placed.push(i.r)}fitInline(){return!!(this.o.noCompact&&!this.o.dialog&&!this.o.fill)}wideInline(){return this.fitInline()&&this.st.layout==="wide"}frameW(t=this.st.stack){if(!this.fitInline()&&!(this.o.dialog&&t))return 0;let e=this.canvas.getBoundingClientRect().width;return e?Math.max(0,Math.floor(e/0.84-this.margin(!1,t)*2)-2):0}stepLabelW(t,e=[],s=null){if(!this.st.stack||!this.band||!this.G?.colX?.length)return 0;let{x0:n,x1:o}=this.band,a=this.G.colX[0],i=a+this.G.colW[0],d=36;if(!t||t.length<2){let g=i;if(s){for(let h of e)for(let r=0;r<h.length-1;r++)if(Math.abs(h[r][0]-h[r+1][0])<1&&h[r][0]>g&&Math.min(h[r][1],h[r+1][1])<s.y+s.h+16&&Math.max(h[r][1],h[r+1][1])>s.y-12)g=h[r][0]}let m=[12,26,44].map((h)=>i+8+h).find((h)=>h>g)??g+4,p=o-m-d;return p>=68?Math.min(this.L.labelW,Math.floor(p)):Math.max(68,Math.floor(Math.min(this.G.colW[0],o-n-8)-d))}let c=[t[0],t[1],-1];for(let g=0;g<t.length-1;g++){let m=Math.abs(t[g+1][0]-t[g][0])+Math.abs(t[g+1][1]-t[g][1]);if(m>c[2])c=[t[g],t[g+1],m]}let[f,l]=c;if(Math.abs(f[0]-l[0])<1&&f[0]>i){let g=Math.min(f[1],l[1]),m=Math.max(f[1],l[1]),p=f[0];for(let r of e)for(let b=0;b<r.length-1;b++)if(Math.abs(r[b][0]-r[b+1][0])<1&&r[b][0]>p&&Math.min(r[b][1],r[b+1][1])<m&&Math.max(r[b][1],r[b+1][1])>g)p=r[b][0];let h=o-(p+12)-d;if(h>=68)return Math.min(this.L.labelW,Math.floor(h));return Math.min(this.L.labelW,Math.max(68,Math.floor(f[0]-6-n-d)))}let u=Math.abs(f[0]-l[0])<1?f[0]<a?o-(f[0]+6):Math.max(o-(f[0]+6),f[0]-6-n):o-n-8;return Math.min(this.L.labelW,Math.max(68,Math.floor(u-d)))}frameBand(){let t=this.frameW();if(!t||!this.G?.colX?.length)return null;let e=[...Object.values(this.G.box),...Object.values(this.G.noteObs||{}),...this.G.frames.flatMap((i)=>i.label?[i.rect,i.label]:[i.rect])];this.routes.forEach((i,d)=>{if(i&&!this.rec.has(d))for(let[c,f]of i.pts)e.push({x:c-6,y:f-6,w:12,h:12})});for(let i of this.SM?.rails||[]){let d=this.routes[i.link];if(!d)continue;let c=this.B.spine.steps[i.i]?.waitsFor?24:6;for(let[f,l]of ue([...d.pts].reverse(),-13))e.push({x:f-c,y:l-c,w:c*2,h:c*2})}let s=Math.min(...e.map((i)=>i.x)),n=Math.max(...e.map((i)=>i.x+i.w)),o=Math.max(0,t-(n-s)),a=this.st.stack?Math.max(0,Math.min(o,26-(this.G.colX[0]-s))):o/2;return{x0:s-a,x1:n+(o-a)}}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}dialogBand(){if(!this.o.dialog||!this.G?.ext)return null;let t=this.canvas.getBoundingClientRect().width,e=t?Math.max(0,Math.floor(t/0.84-this.margin(!1,this.st.stack)*2)-2):0;if(!e)return null;let s=Math.max(0,e-this.G.ext.w);return{x0:this.G.ext.x-s/2,x1:this.G.ext.x+this.G.ext.w+s/2}}drawLinks(){let t=this.B,e=He(this.obstacles(),this.band||this.stackBand(),this.st.stack);this.place=e,this.placed=[];let s=this.G.frames.map(({rect:l})=>[[l.x,l.y],[l.x+l.w,l.y],[l.x+l.w,l.y+l.h],[l.x,l.y+l.h],[l.x,l.y]]),n=[...this.routes.filter(Boolean).map((l)=>l.pts),...s];this.labEls=[],this.linkEls=[];let o=(l,u,g)=>{let m=e(l,u,g);if(m)this.placed.push(m.r);return m};this.leads=[];let a=(l,u,g)=>{if(!u||!u.leader)return;this.leads.push(u.leader),this.R(`${g||"k-ink3"} lead`,this.rc.line(u.leader[0][0],u.leader[0][1],u.leader[1][0],u.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),l)};this.leader=a,this.railPts={};for(let l of this.SM.rails)this.railPts[l.i]=ue([...this.routes[l.link].pts].reverse(),-13);this.loosePts={};for(let l of this.SM.free){let u=t.spine.steps[l];if(u.from!==u.to)this.loosePts[l]=this.loose(u.from,u.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((l,u)=>{if(l.waitsFor)this.bars[u]=this.waitBar(u,l.waitsFor)});let i=this.layers.spine,d=(l)=>{let u=t.spine.steps[l],g=this.el("g",{class:"step","data-step":l},i);this.seed=wt(`spine-free-${l}`),this.drawLoose(g,u,t.spine.steps,"marker",!1,this.T.step,l,this.el("g",{class:"step","data-step":l},this.layers.spineRing),e,n),this.wireStep(g,l,null)},c=this.st.stack?this.SM.free.filter((l)=>t.spine.steps[l].from===t.spine.steps[l].to):[];for(let l of c)d(l);let f=t.links.map((l,u)=>u).sort((l,u)=>(this.SM.on[u]?1:0)-(this.SM.on[l]?1:0)||(this.rec.has(l)?1:0)-(this.rec.has(u)?1:0)||l-u);for(let l of f){let u=t.links[l],g=this.routes[l],m=!!this.SM.on[l],p=wn[u.kind];this.seed=wt(`link-${l}-${u.from}-${u.to}`);let h=this.rec.has(l)&&!m?" rec":"",r=this.el("g",{class:`link${h}`,"data-link":l},this.layers.links);this.drawArrow(r,g.pts,m?2.8:p.sw,m?null:p.dash,m?"fill":p.head,m?"k-marker":p.cls,m?"fh-marker":p.fh),this.linkEls[l]=r;let b=this.linkLabel(l);if(!b)continue;let k=o(b,g.pts,n.filter((M)=>M!==g.pts));if(!k)continue;let E=this.el("g",{class:`lab${h}`,"data-link":l},this.layers.labels);if(a(E,k),this.drawRows(E,k.r,b,m?"spine":"plain",m?(M,R)=>this.wireStep(M,R.n,null):null),m&&u.label){let M=this.rowsOf([{text:u.label}],this.T.link),R=this.el("g",{class:"lab plain gone","data-link":l},this.layers.labels);this.drawRows(R,{x:k.r.x+(k.r.w-M.w)/2,y:k.r.y+(k.r.h-M.h)/2,w:M.w,h:M.h},M,"plain"),this.labEls.push({g:R,i:l,plain:!0})}this.labEls.push({g:E,i:l,spine:m})}for(let l of this.SM.rails){let u=this.railPts[l.i];this.seed=wt(`rail-${l.i}`);let g=this.el("g",{class:"step","data-step":l.i},i);this.drawArrow(g,u,1.6,null,"open","k-marker","fh-marker");let m=this.rowsOf([{n:l.i,text:t.spine.steps[l.i].say,tone:"marker"}],this.T.step),p=o(m,u,n);if(p)a(g,p,"k-marker"),this.drawRows(g,p.r,m,"spine");this.wireStep(g,l.i,null)}for(let l of this.SM.free)if(!c.includes(l))d(l);this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,o]=[t,e].sort(),a=this.go(n,o,this.taken).pts;return{pts:ue(n===t?a:[...a].reverse(),9)}}drawLoose(t,e,s,n,o,a,i,d,c,f=[]){let l=e.from===e.to?null:this.loose(e.from,e.to,s),u=this.stepLabelW(l?l.pts:null,f,e.from===e.to?this.G.box[e.from]:null),g=this.rowsOf([{n:i,text:e.say,tone:n}],a,u||void 0,!!u),m=this.el("g",{class:"step","data-step":i}),p=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",h=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let k=this.G.box[e.from],E=this.heapBox(e),M=d||t;if(E){let O=this.el("g",{class:"hl"},M);this.R("k-hl",this.rc.rectangle(E.x-4,E.y-4,E.w+8,E.h+8,this.O({strokeWidth:8,roughness:1.2})),O),this.R(p,this.rc.rectangle(E.x-3,E.y-3,E.w+6,E.h+6,this.O({strokeWidth:2.4,roughness:1.1})),M);let x=c.around(g,{x:k.x,y:E.y,w:k.w,h:k.y+k.h-E.y},f);if(x){let w=(N,K,V,j)=>K<V?[K,V-3]:N>j?[N,j+3]:Array(2).fill((Math.max(N,V)+Math.min(K,j))/2),[v,C]=w(x.x,x.x+x.w,E.x,E.x+E.w),[z,F]=w(x.y,x.y+x.h,E.y,E.y+E.h),W=[[v,z],[C,F]];this.drawArrow(t,W,2,o?[8,6]:null,"fill",p,p.replace("k-","fh-")),this.drawRows(m,x,g,h),this.placed.push(x)}return t.append(m),m}let R=this.el("g",{class:"hl"},M);this.R("k-hl",this.rc.rectangle(k.x-9,k.y-9,k.w+18,k.h+18,this.O({strokeWidth:9,roughness:1.2})),R),this.R(p,this.rc.rectangle(k.x-6,k.y-6,k.w+12,k.h+12,this.O({strokeWidth:2.4,roughness:1.3,...o?{strokeLineDash:[10,7]}:{}})),M);let A=c.around(g,ct(k,8),f);if(A)this.drawRows(m,A,g,h),this.placed.push(A);return t.append(m),m}let r=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(l.pts),this.O({strokeWidth:12,roughness:0.5})),r),this.drawArrow(this.el("g",{class:"loose"},t),l.pts,2.6,o?[11,8]:null,"fill",p,p.replace("k-","fh-"));let b=c(g,l.pts,[...f,l.pts],f.length>0);if(b)this.leader(m,b,p),this.drawRows(m,b.r,g,h),this.placed.push(b.r);return t.append(m),m}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((o)=>t.at.includes(o)||t.flows.some((a)=>this.flows[a]&&(this.flows[a].from===o||this.flows[a].to===o)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,o){let a=e.y+3;for(let i of s.rows){let d=this.el("g",{},t);this.el("rect",{x:e.x,y:a-2,width:e.w,height:i.h+4,fill:"transparent"},d);let c=e.x+4;if(i.n!=null){let g=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:c+11,cy:a+11,r:11,class:`disc${g}`},d),this.text(d,c+11,a+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),c+=28}let f=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",l=s.ty.lh,u=i.n!=null&&i.lines.length===1?a+11-l/2:a;if(this.text(d,c,u+s.ty.size-2,i.lines,s.ty,`${f} halo`),o&&i.n!=null)o(d,i);a+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s,n)=>{let o=this.G.noteSpots&&this.G.noteSpots.get(n);if(o){this.placed.push(o.r),this.drawSticky(this.layers.notes,o.inner,o.lines,o.text);return}let a=this.st.stack&&this.band?Math.min(130,Math.max(84,this.band.x1-(this.G.colX[0]+this.G.colW[0])-52)):this.st.stack?130:176,i=pt(s.text,a,this.T.note),d=Math.max(...i.map((u)=>ht(u,this.T.note)))+24,c=i.length*this.T.note.lh+18;if(s.link){let[u,g]=s.link.map((r)=>this.B.owner[r]),m=this.B.links.findIndex((r)=>r.from===u&&r.to===g||r.from===g&&r.to===u),p=m>=0&&this.routes[m];if(!p)return;let h=this.place({w:d+8,h:c+8},p.pts,e);if(!h)return;if(this.placed.push(h.r),h.leader)this.R("k-ink3 lead",this.rc.line(h.leader[0][0],h.leader[0][1],h.leader[1][0],h.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,ct(h.r,-4),i,s.text);return}let f=this.G.box[s.block];if(!f)return;let l=this.place.around({w:d+8,h:c+8},ct(f,2),e,this.extent());if(!l)return;this.placed.push(l),this.drawSticky(this.layers.notes,ct(l,-4),i,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((p)=>p.flows)):null;this.litLinks=e?new Set(this.B.links.map((p,h)=>p.flows.some((r)=>s.has(r))?h:-1).filter((p)=>p>=0)):null;for(let p of this.labEls||[]){let h=e&&e.steps.some((b)=>b.from!==b.to&&this.linkFor(b.from,b.to)===p.i),r=!!e&&!this.litLinks.has(p.i);p.g.classList.toggle("gone",p.plain?!e||h||r:p.spine&&!!e||!!h||r)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((p)=>p instanceof Element?this.boxOf(p):p);for(let p of this.labEls||[])if(!p.g.classList.contains("gone"))n.push(this.boxOf(p.g));let o=!!(this.band&&(this.st.stack||this.wideInline())),a=He(n,this.band||this.stackBand()||this.dialogBand(),this.st.stack||o),i={};e.steps.forEach((p)=>{if(p.from!==p.to){let h=this.linkFor(p.from,p.to);if(h>=0){let r=this.B.links[h].from===p.from?"f":"r";(i[h]=i[h]||new Set).add(r)}}});let d={};e.steps.forEach((p,h)=>{if(p.from!==p.to){let r=this.linkFor(p.from,p.to);if(r>=0){let b=i[r].size>1?`${r}:${this.B.links[r].from===p.from?"f":"r"}`:String(r);(d[b]=d[b]||[]).push(h)}}});let c=e.steps.map((p)=>{if(p.from===p.to)return null;let h=this.linkFor(p.from,p.to);if(h<0)return null;let r=this.routes[h].pts;return this.B.links[h].from===p.from?r:i[h].size>1?ue([...r].reverse(),-11):[...r].reverse()}),f=e.steps.map((p)=>p.from!==p.to&&this.linkFor(p.from,p.to)<0?this.loose(p.from,p.to,e.steps).pts:null),l=o?[...this.routes.filter((p,h)=>p&&this.litLinks.has(h)).map((p)=>p.pts),...c.filter(Boolean)]:this.routes.filter(Boolean).map((p)=>p.pts),u=[],g=new Set,m=this.st.stack&&this.band?e.steps.map((p,h)=>h).sort((p,h)=>(e.steps[h].from===e.steps[h].to?1:0)-(e.steps[p].from===e.steps[p].to?1:0)||p-h):e.steps.map((p,h)=>h);for(let p of m){let h=e.steps[p],r=h.risk?"red":h.stop?"ink2":"marker",b=h.from===h.to?-1:this.linkFor(h.from,h.to);this.seed=wt(`path-${e.id}-${p}`);let k=this.el("g",{class:"step","data-step":p},t);if(b<0){let E=this.drawLoose(k,h,e.steps,r,!!h.risk,this.T.step,p,this.el("g",{class:"step","data-step":p},this.layers.pathRing),a,[...l,...f.filter((M,R)=>M&&R!==p)]);if(h.stop){let M=this.boxOf(k);this.octagon(k,M.x-12,M.y+11)}this.wireStep(E,p,e),u.push(E)}else{let E=this.B.links[b].from===h.from,M=i[b].size>1,R=c[p],A=M?`${b}:${E?"f":"r"}`:String(b),O=this.el("g",{class:"hl"},k);this.R("k-hl",this.rc.path(this.arrowPath(R),this.O({strokeWidth:12,roughness:0.5})),O);let x=r==="red"?"k-red":r==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(k,R,2.8,h.risk?[11,8]:null,"fill",x,x.replace("k-","fh-")),h.stop){let w=R.length>2?R[Math.floor(R.length/2)]:[(R[0][0]+R[1][0])/2,(R[0][1]+R[1][1])/2];this.octagon(k,w[0],w[1]),a.add({x:w[0]-12,y:w[1]-12,w:24,h:24})}if(!g.has(A)){g.add(A);let w=d[A].map((W)=>{let N=e.steps[W];return{n:W,text:N.say,tone:N.risk?"red":N.stop?"ink2":"marker"}}),v=[...l,...f.filter(Boolean)],C=this.stepLabelW(R,v),z=this.rowsOf(w,this.T.step,C||void 0,!!C),F=a(z,R,v,!0);if(F){let W=this.el("g",{class:"step","data-step":p},t);this.leader(W,F,"k-marker"),this.drawRows(W,F.r,z,"spine",(N,K)=>this.wireStep(N,K.n,e)),u.push(W)}}}this.wireStep(k,p,e)}t.append(...u)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(o,a)=>[e+Math.cos(Math.PI/8+a*Math.PI/4)*10,s+Math.sin(Math.PI/8+a*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((o)=>o.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((w)=>this.items[w]),n=new Set(s),o=(w)=>this.items[w]&&this.items[w].type==="component",a=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=a&&a.scope==="process"?this.B.blocks.filter((w)=>w.id!==t&&w.frame===a.id).map((w)=>w.id):[],d=(w)=>{if(n.has(w))return w;let v=this.blockOf[w];if(!v||v===t)return null;return i.includes(v)?`sib:${v}`:`ghost:${v}`},c=Object.values(this.flows).filter((w)=>n.has(w.from)||n.has(w.to)),f=this.walkFlows(),l=e.kind==="worker",u=(w)=>w.kind!=="control"&&(l||w.critical||w.mode==="sync"),g=c.filter((w)=>n.has(w.to)&&o(w.to)&&!n.has(w.from)&&d(w.from)&&w.kind!=="control"),m=g.filter((w)=>f.has(w.id)).sort((w,v)=>f.get(w.id)-f.get(v.id)),p=g.filter((w)=>w.kind==="sync"),h=[...new Set((m.length?m:p.length?p:g).map((w)=>w.to))],r={},b=(w)=>{r[w]=0;let v=[w];while(v.length){let C=v.shift();for(let z of c){if(z.from!==C||!n.has(z.to)||!o(z.to)||Object.hasOwn(r,z.to)||!u(z))continue;r[z.to]=r[C]+1,v.push(z.to)}}};for(let w of h)if(!Object.hasOwn(r,w))b(w);if(!Object.keys(r).length&&s.some(o))b(s.find(o));let k=(w)=>c.some((v)=>f.has(v.id)&&(v.from===w||v.to===w)),E=Object.keys(r).sort((w,v)=>r[w]-r[v]||(k(v)?1:0)-(k(w)?1:0)||s.indexOf(w)-s.indexOf(v)),M=new Set(E),R={};for(let w of s){if(!o(w)||M.has(w))continue;let v=c.filter((z)=>z.kind==="control"&&(z.from===w&&M.has(z.to)||z.to===w&&M.has(z.from)));if(!v.length)continue;let C=v.map((z)=>z.from===w?z.to:z.from).sort((z,F)=>r[z]-r[F])[0];R[w]=C}let A=s.filter((w)=>this.items[w].type==="store"&&this.items[w].medium==="memory"),O=s.filter((w)=>o(w)&&!M.has(w)&&!R[w]),x=s.filter((w)=>!o(w)&&!A.includes(w));return{b:e,ids:s,mine:n,node:d,touching:c,path:E,depth:r,guards:R,heap:A,rest:O,others:x,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,o=pt(s.label,n,this.T.member),a=this.shapeOf(t),i=a&&a.role?pt(a.role,n,this.T.mrole):[],d=s.status!=="live",c=a&&a.shape==="guard"?20:0;return{name:o,role:i,h:Math.max(78,14+o.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(d?20:0)+14+c)}}memberPath(t,e){let{x:s,y:n,w:o,h:a}=e;if(t==="gate")return`M ${s} ${n} L ${s+o} ${n+a*0.12} L ${s+o} ${n+a*0.88} L ${s} ${n+a} Z`;if(t==="relay")return`M ${s} ${n} H ${s+o-16} L ${s+o} ${n+a/2} L ${s+o-16} ${n+a} H ${s} L ${s+8} ${n+a/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+o} V ${n+a-24} Q ${s+o} ${n+a-8} ${s+o/2} ${n+a} Q ${s} ${n+a-8} ${s} ${n+a-24} Z`;let i=t==="watcher"?Math.min(a/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+o} V ${n+a} H ${s} Z`;return`M ${s+i} ${n} H ${s+o-i} Q ${s+o} ${n} ${s+o} ${n+i} V ${n+a-i} Q ${s+o} ${n+a} ${s+o-i} ${n+a} H ${s+i} Q ${s} ${n+a} ${s} ${n+a-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>ht(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[o,a]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,d=pt(e.name,n-i-12,this.T.link);return{w:n,h:o+d.length*this.T.link.lh+a,name:d,sil:s,top:o,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,o=this.G.box[e],a=fe.has(n.kind),i=this.walkFlows(),d={},c={},f=60,l=30,u=pt(n.name,520,this.T.title),g=pt(n.role,560,this.T.role),m=u.length*this.T.title.lh+g.length*this.T.role.lh+50,p=new Map;for(let S of s.touching){let D=s.node(S.from),G=s.node(S.to);if(!D||!G||D===G)continue;let Z=[D,G].sort().join("|");if(!p.has(Z))p.set(Z,{a:D,z:G,flows:[],back:!1,nums:[]});let q=p.get(Z);if(q.flows.push(S),D!==q.a)q.back=!0}for(let[S,D]of i){let G=this.flows[S];if(!G)continue;let Z=s.node(G.from),q=s.node(G.to);if(Z&&q&&Z!==q){let et=p.get([Z,q].sort().join("|"));if(et)et.nums.push([D,G]);continue}if(Z&&Z===q&&Z.startsWith("ghost:")){let et=[...p.values()].filter((nt)=>(nt.a===Z||nt.z===Z)&&nt.nums.length).sort((nt,it)=>it.flows.filter((dt)=>dt.critical).length-nt.flows.filter((dt)=>dt.critical).length)[0];if(et)et.nums.push([D,G])}}let h=[...p.values()];for(let S of h){S.nums.sort((Z,q)=>Z[0]-q[0]),S.strength=Math.max(...S.flows.map((Z)=>Z.kind==="control"?0:Z.mode==="async"?1:2));let D=S.flows.find((Z)=>s.node(Z.from)===S.a&&i.has(Z.id))||S.flows.find((Z)=>s.node(Z.from)===S.a)||S.flows[0],G=S.flows.map((Z)=>Z.label).find(Boolean);if(S.size=S.nums.length?this.rowsOf(S.nums.map(([Z,q])=>({n:Z-1,text:q.label||this.walkSteps()[Z-1].say,tone:"marker"})),this.T.link,104):G?this.rowsOf([{text:D.label||G}],this.T.link,104):null,D&&s.node(D.from)!==S.a)[S.a,S.z]=[S.z,S.a]}let r=new Set(s.path),b=(S)=>S.nums.length>0||[S.a,S.z].some((D)=>s.heap.includes(D)||D.startsWith("sib:"))||r.has(S.a)&&r.has(S.z)||s.guards[S.a]===S.z||s.guards[S.z]===S.a||(r.has(S.a)||r.has(S.z))&&s.mine.has(S.a)&&s.mine.has(S.z);for(let S of h)S.tier=b(S)?0:2;let k=(S)=>S.strength*10+S.flows.filter((D)=>D.critical).length;for(let S of new Set(h.flatMap((D)=>[D.a,D.z]))){if(r.has(S)||h.some((G)=>G.tier<2&&(G.a===S||G.z===S)))continue;let D=h.filter((G)=>G.a===S||G.z===S).sort((G,Z)=>k(Z)-k(G))[0];if(D)D.tier=1}let E=(S,D)=>Math.max(0,...h.filter((G)=>G.size&&G.tier<2&&(G.a===S&&G.z===D||G.a===D&&G.z===S)).map((G)=>G.size.w));if(a){let S=s.ids.filter((nt)=>this.items[nt].type==="store"),D=s.ids.filter((nt)=>this.items[nt].type!=="store"),G=m;for(let nt of S){let it=this.contentsCard(this.items[nt]);d[nt]={x:0,y:G,w:it.w,h:it.h},c[nt]={kind:"card",card:it},G+=it.h+f}let Z=Math.max(...S.map((nt)=>d[nt].w)),q=Math.max(90,...D.map((nt)=>Math.max(...S.map((it)=>E(nt,it)+30)))),et=m;for(let nt of D){let it=this.memberW(nt,200),dt=this.memberSize(nt,it);d[nt]={x:Z+q,y:et,w:it,h:dt.h},c[nt]={kind:"member",size:dt},et+=dt.h+f}}else{let S=[];for(let L of s.path)(S[s.depth[L]]=S[s.depth[L]]||[]).push(L);let D={},G={};S.forEach((L,B)=>L.forEach((_,P)=>{D[_]=B,G[_]=P}));let Z={};for(let[L,B]of Object.entries(s.guards))(Z[B]=Z[B]||[]).push(L);for(let[L,B]of Object.entries(Z)){let _=D[L],P=Math.min(...S[_].map((X)=>G[X])),Q=Math.max(...S[_].map((X)=>G[X])),I=P;B.forEach((X,H)=>{if(D[X]=_,H%2===0)I-=1,G[X]=I;else Q+=1,G[X]=Q;S[_].push(X)})}let q=Object.keys(D),et=S.length,nt=S.map((L)=>Math.max(...L.map((B)=>this.memberW(B,196)))),it={};for(let L of q)it[L]=this.memberSize(L,nt[D[L]]);let dt=[...new Set(q.map((L)=>G[L]))].sort((L,B)=>L-B),mt=Object.fromEntries(dt.map((L)=>[L,Math.max(...q.filter((B)=>G[B]===L).map((B)=>it[B].h))])),bt=[];for(let L=0;L<et-1;L++){let B=64;for(let _ of S[L])for(let P of S[L+1])if(G[_]===G[P])B=Math.max(B,E(_,P)+24);bt[L]=Math.min(B,150)}let Ct=[],Jt=0;for(let L=0;L<et;L++)Ct[L]=Jt,Jt+=nt[L]+(L<et-1?bt[L]:0);let ve=Jt,$e={};dt.slice(0,-1).forEach((L,B)=>{let _=dt[B+1],P=52;for(let Q of q)for(let I of q)if(G[Q]===L&&G[I]===_&&D[Q]===D[I])P=Math.max(P,E(Q,I)?h.find((X)=>X.a===Q&&X.z===I||X.a===I&&X.z===Q).size.h+22:0);$e[L]=Math.min(P,110)});let Me={},oe=m;dt.forEach((L)=>{Me[L]=oe,oe+=mt[L]+($e[L]||0)});for(let L of q){let B=nt[D[L]];d[L]={x:Ct[D[L]],y:Me[L in G?G[L]:0]+(mt[G[L]]-it[L].h)/2,w:B,h:it[L].h},c[L]={kind:"member",size:it[L]}}let ae=oe,ie=s.heap;if(ie.length){let L=q.filter((U)=>h.some((Y)=>Y.a===U&&ie.includes(Y.z)||Y.z===U&&ie.includes(Y.a))).map((U)=>D[U]),B=L.length?Math.min(...L):0,_=L.length?Math.max(...L):et-1;if(_===B&&et>1)if(_<et-1)_+=1;else B-=1;let P=et?Ct[B]:0,Q=Math.max(et?Ct[_]+nt[_]-P:0,420),I=Q-120-this.pillW("in memory"),X=ie.map((U)=>{let Y=this.shapeOf(U);return{m:U,name:pt(this.labelOf(U),I,this.T.member),role:pt(Y&&Y.role?Y.role:this.items[U].what||"",I,this.T.mrole)}}),H=ae+f-12;for(let U of X){let Y=Math.max(70,16+U.name.length*this.T.member.lh+U.role.length*this.T.mrole.lh+16);d[U.m]={x:P,y:H,w:Q,h:Y},c[U.m]={kind:"heap",lines:U},H+=Y+18}ae=H-18}let T=[...[...s.rest,...s.others].map((L)=>({id:L,w:this.memberW(L,196),h:this.memberSize(L,this.memberW(L,196)).h})),...s.sibs.map((L)=>({id:`sib:${L}`,w:226,h:this.sibSize(L).h}))];if(T.length){let L={...d},B=(I)=>{let X=h.filter((H)=>H.a===I||H.z===I).map((H)=>H.a===I?H.z:H.a).filter((H)=>L[H]).map((H)=>L[H].x+L[H].w/2);return X.length?X.reduce((H,U)=>H+U,0)/X.length:null};T.forEach((I,X)=>{let H=B(I.id);I.want=H==null?I.id.startsWith("sib:")?1/0:X*1000:H}),T.sort((I,X)=>(I.id.startsWith("sib:")?1:0)-(X.id.startsWith("sib:")?1:0)||I.want-X.want);let _=ae+f+10,P=Math.max(...T.map((I)=>I.h)),Q=0;for(let I of T){let X=Number.isFinite(I.want)?I.want-I.w/2:Q,H=Math.max(Q,Math.min(X,Q+40));d[I.id]={x:H,y:_+(P-I.h)/2,w:I.w,h:I.h},c[I.id]=I.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(I.id.slice(4))}:{kind:"member",size:this.memberSize(I.id,I.w)},Q=H+I.w+52}ae=_+P}}let M=Object.values(d),R=Math.max(...M.map((S)=>S.x+S.w),ht(u[0],this.T.title)+40),A=Math.max(...M.map((S)=>S.y+S.h)),O={x:-l,y:0,w:R+l*2,h:A+l},x=[...new Set(h.flatMap((S)=>[S.a,S.z]).filter((S)=>S.startsWith("ghost:")))].map((S)=>S.slice(6)),w=(S)=>{if(this.K[S].kind==="actor")return!0;let G=s.touching.filter((q)=>(this.blockOf[q.from]===S||this.blockOf[q.to]===S)&&q.kind!=="control"),Z=G.filter((q)=>i.has(q.id)).sort((q,et)=>i.get(q.id)-i.get(et.id))[0]||G.find((q)=>q.kind==="sync");if(Z)return this.blockOf[Z.from]===S&&s.path.includes(Z.to);return this.G.col[S]<this.G.col[e]},v=(S)=>{let D=h.filter((q)=>q.a===`ghost:${S}`||q.z===`ghost:${S}`).map((q)=>q.a===`ghost:${S}`?q.z:q.a).filter((q)=>d[q]),G=D.filter((q)=>s.path.includes(q)).sort((q,et)=>s.depth[q]-s.depth[et]),Z=(w(S)&&G.length?G.slice(0,1):D).map((q)=>d[q].y+d[q].h/2);return Z.length?Z.reduce((q,et)=>q+et,0)/Z.length:A/2},C=(S)=>$t(Math.max(0,...h.filter((D)=>D.size&&D.tier<2&&S.some((G)=>D.a===`ghost:${G}`||D.z===`ghost:${G}`)).map((D)=>D.size.w))+24,64,160),z=x.filter(w),F=x.filter((S)=>!w(S)),W=(S,D)=>{let G=S.map((q)=>({o:q,s:this.ghostSize(q),c:v(q)})).sort((q,et)=>q.c-et.c),Z=-1/0;for(let q of G){let et=Math.max(Z+26,q.c-q.s.h/2);d[`ghost:${q.o}`]={x:D(q.s.w),y:et,w:q.s.w,h:q.s.h},c[`ghost:${q.o}`]={kind:"ghost",size:q.s,o:q.o},Z=et+q.s.h}},N=C(z),K=C(F);W(z,(S)=>O.x-N-S),W(F,()=>O.x+O.w+K);let V=Object.values(d),j=Math.min(O.x,...V.map((S)=>S.x))-30,tt=Math.min(0,...V.map((S)=>S.y))-26,kt=Math.max(O.x+O.w,...V.map((S)=>S.x+S.w))+30,Lt=Math.max(O.y+O.h,...V.map((S)=>S.y+S.h))+30,yt=kt-j,at=Lt-tt,st=Math.min(o.w/yt,o.h/at)*1.25,vt=[o.x+o.w/2,o.y+o.h/2],Mt=vt[0]-yt*st/2-j*st,zt=vt[1]-at*st/2-tt*st,lt=this.el("g",{class:"inside-art",transform:`translate(${Mt} ${zt}) scale(${st})`},t);this.inK=st,this.inBox={x:Mt+j*st,y:zt+tt*st,w:yt*st,h:at*st};let Nt=s.path[0]&&d[s.path[0]],ne=z.length?d[`ghost:${z[0]}`]:Nt;this.inAnchor={x:Mt+(ne?Math.min(ne.x,O.x)-30:j)*st,y:zt+(Nt?Nt.y+Nt.h/2:at/2)*st},this.seed=wt(`inside-${e}`);let jt=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(O.x,O.y,O.w,O.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),lt);let Wt=this.el("g",{class:"in-title"},lt);this.text(Wt,O.x+22,40,u,this.T.title,""),this.text(Wt,O.x+22,40+(u.length-1)*this.T.title.lh+28,g,this.T.role,"t-ink2");let Et=[{x:O.x+14,y:8,w:Math.max(ht(u[0],this.T.title),...g.map((S)=>ht(S,this.T.role)))+20,h:m-30}];if(jt){let S=jt.toUpperCase(),D=ht(S,this.T.lane)+16,G=this.text(lt,O.x+O.w-D-8,24,[S],this.T.lane,"t-caps t-ink3");G.setAttribute("letter-spacing","1.2"),G.classList.add("in-tag"),Et.push({x:O.x+O.w-D-14,y:8,w:D+12,h:24})}let Ht={};for(let[S,D]of Object.entries(d))if(Et.push(ct(D,5)),c[S].kind==="member"||c[S].kind==="card"||c[S].kind==="heap")Ht[S]=this.marksOf(S,D),Et.push(...Ht[S].map((G)=>ct(G,2)));let It=[],Pt=[],Rt=[...new Set(Object.values(d).flatMap((S)=>[S.x,S.x+S.w]))].sort((S,D)=>S-D);for(let S=0;S<Rt.length-1;S++)if(Rt[S+1]-Rt[S]>30&&!Object.values(d).some((D)=>D.x<Rt[S]+1&&D.x+D.w>Rt[S+1]-1))It.push((Rt[S]+Rt[S+1])/2);It.push(j+14,kt-14);let Tt=[...new Set(Object.values(d).flatMap((S)=>[S.y,S.y+S.h]))].sort((S,D)=>S-D);for(let S=0;S<Tt.length-1;S++)if(Tt[S+1]-Tt[S]>26&&!Object.values(d).some((D)=>D.y<Tt[S]+1&&D.y+D.h>Tt[S+1]-1))Pt.push((Tt[S]+Tt[S+1])/2);Pt.push(Lt-14,m-11,tt+14);let Qt=rs(d,It,Pt,Et.slice(0,jt?2:1)),_t=[],Zt=[...h].sort((S,D)=>S.tier-D.tier||D.nums.length-S.nums.length||D.strength-S.strength||(S.a.startsWith("ghost:")?1:0)-(D.a.startsWith("ghost:")?1:0)),Gt=new Map;for(let S of Zt){let D=Qt(S.a,S.z,_t);Gt.set(S,D),_t.push(D.pts)}cs([...Gt.values()]);let pe=this.el("g",{},lt),Oe=this.el("g",{},lt),Ft=this.el("g",{},lt),Dt=this.el("g",{},lt);for(let[S,D]of Object.entries(d)){let G=c[S];if(G.kind==="member")this.drawMember(Ft,S,D,G.size,Ht[S]);else if(G.kind==="card")this.drawCard(Ft,{id:S,...D,...G.card},Ht[S]);else if(G.kind==="heap")this.drawHeap(Ft,S,D,G.lines,Ht[S]);else if(G.kind==="sib")this.drawSib(Ft,S.slice(4),D,G.size);else if(G.kind==="ghost")this.drawGhost(pe,G.o,D,G.size)}let Yt=He(Et),Xt=[...Gt.values()].map((S)=>S.pts);for(let S of Zt){let D=Gt.get(S),G=S.nums.length>0,Z=S.a.startsWith("ghost:")||S.z.startsWith("ghost:"),q=S.tier===2,et=this.el("g",{class:`edge${G?" lit":""}${q?" faint":""}`,"data-a":S.a,"data-b":S.z},Oe);this.el("path",{d:this.arrowPath(D.pts),class:"hit"},et);let nt=G?"k-marker":q||S.strength===0?"k-ink3":S.strength===1||Z?"k-ink2":"k-ink";if(this.seed=wt(`edge-${S.a}-${S.z}`),this.drawArrow(et,D.pts,G?2.6:S.strength===0?1.5:1.9,G?null:S.strength===0?[2,6]:S.strength===1?[9,7]:null,S.strength===2||G?"fill":"open",nt,nt.replace("k-","fh-")),S.back)this.drawArrow(et,[...D.pts].reverse().slice(0,2),1.4,null,"open",nt,nt.replace("k-","fh-"));if(!S.size)continue;let it=Yt(S.size,D.pts,Xt.filter((mt)=>mt!==D.pts));if(!it)continue;let dt=this.el("g",{class:`elab${G?" lit":""}${q?" faint":""}`,"data-a":S.a,"data-b":S.z},Dt);if(it.leader)this.R("k-ink3",this.rc.line(it.leader[0][0],it.leader[0][1],it.leader[1][0],it.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),dt);this.drawRows(dt,it.r,S.size,G?"spine":"plain"),this.el("title",{},dt).textContent=S.flows.map((mt)=>mt.label).filter(Boolean).join("; ")}for(let S of this.B.callouts||[]){let D=pt(S.text,170,this.T.note),G=Math.max(...D.map((mt)=>ht(mt,this.T.note)))+24,Z=D.length*this.T.note.lh+18,q=null;if(S.link){let mt=Zt.find((Ct)=>Ct.a===S.link[0]&&Ct.z===S.link[1]||Ct.a===S.link[1]&&Ct.z===S.link[0]),bt=mt&&Yt({w:G,h:Z},Gt.get(mt).pts,Xt);if(bt&&bt.leader)this.R("k-ink3",this.rc.line(bt.leader[0][0],bt.leader[0][1],bt.leader[1][0],bt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),Dt);q=bt&&bt.r}else{let mt=d[S.source]||(S.block===e?d[s.path[0]]:null);if(!mt)continue;q=Yt.around({w:G,h:Z},mt,Xt,O)}if(!q)continue;this.drawSticky(Dt,q,D,S.text);let et=Mt+(q.x-30)*st,nt=zt+(q.y-30)*st,it=Math.max(this.inBox.x+this.inBox.w,Mt+(q.x+q.w+30)*st),dt=Math.max(this.inBox.y+this.inBox.h,zt+(q.y+q.h+30)*st);this.inBox={x:Math.min(this.inBox.x,et),y:Math.min(this.inBox.y,nt),w:0,h:0},this.inBox.w=it-this.inBox.x,this.inBox.h=dt-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,et)}}sibSize(t){let e=this.K[t],s=pt(e.name,200,this.T.member),n=pt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=wt(`note-${n}`);let o=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:wt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),o),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),o),this.text(o,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),o}contentsCard(t){let e=t.holds.map((a)=>{let i=pt(a.text,340,this.T.hold),d=a.note?pt(a.note,340,this.T.small):[];return{h:a,what:i,sub:d,height:i.length*this.T.hold.lh+d.length*this.T.small.lh+14}}),s=pt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((a,i)=>a+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let o=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),o),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let a=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,a+9,i.h.sealed);this.text(n,e.x+40,a+13,i.what,this.T.hold,"");let d=a+13+(i.what.length-1)*this.T.hold.lh;for(let c of i.sub)d+=this.T.small.lh,this.text(n,e.x+40,d,[c],this.T.small,"t-ink3");a+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((o)=>{if(o.dataset.a===e||o.dataset.b===e)o.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let d=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),d);let c=a.status!=="live",f=a.type==="actor",l=a.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=wt(`member-${e}`),l==="pool")for(let p of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+p,s.y-p,s.w,s.h,this.O({strokeWidth:1.2})),i);let u=this.memberPath(l,s),g=this.O({strokeWidth:2,...c||f?{strokeLineDash:[7,6]}:{}});if(l==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:u},i),this.R(f?"k-ink2":"k-ink",this.rc.path(u,g),i),l==="queue")for(let p of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*p,s.y,s.x+s.w*p,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(l==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(l==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(a.type==="store")this.storeGlyph(a.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(l,i,s.x+32,s.y+38,40,"k-ink2");let m=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,m,n.name,this.T.member,""),m+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,m,n.role,this.T.mrole,"t-ink2");if(c)this.pill(i,s.x+62,s.y+s.h-26,a.status,"warn");this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(p)=>{if(this.dragMoved)return;p.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(p)=>{if(p.key==="Enter")p.preventDefault(),p.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}, inside the process`},t);this.seed=wt(`heap-${e}`);let d=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),d),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(c)=>{if(c.key==="Enter")c.preventDefault(),c.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${o.name}, in the same process`},t);this.seed=wt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),a),this.text(a,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(a,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),o.members.filter((d)=>this.items[d]&&this.items[d].type==="component").slice(0,5).forEach((d,c)=>this.glyph((this.shapeOf(d)||{}).shape||"module",a,s.x+26+c*40,s.y+s.h-22,26,"k-ink3")),a.addEventListener("click",(d)=>{if(this.dragMoved)return;d.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(d)=>{if(d.key==="Enter"||d.key===" ")d.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${o.name}`},t);this.seed=wt(`ghost-${e}`);let i=this.doodle(),d={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),a),i.person(a,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),a),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),a);else if(n.sil==="chip")this.outline("chip",a,{x:s.x,y:s.y,w:s.w,h:s.h-9},d);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,a,s,d);else if(this.outline("key",a,s,{...d,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(a,s.x+14,s.y+s.h/2,0.3);this.text(a,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),a.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(c)=>{if(c.key==="Enter"||c.key===" ")c.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,o=0,a=!this.o.dialog&&je();if(this.root.classList.toggle("printing",a),this.root.classList.toggle("inline-fit",this.fitInline()&&!a),!this.o.dialog&&!a&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),d=this.sizeOf(e,!1,!1,0);s=Math.min(t/d.w,i/d.h)<0.84;let c=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let f=this.sizeOf("wide",!0,!1,0);if(Math.min(t/f.w,i/f.h)<c)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1,0).w<c}if(!s&&!a&&this.fitInline()&&e==="wide"){let i=this.sizeOf("wide",!1,!1,0);if(t/i.w<0.84){for(let d=Math.max(1,i.cols)-1;d>=1;d--)if(o=d,t/this.sizeOf("wide",!1,!1,d).w>=0.84)break;if(t/this.sizeOf("wide",!1,!1,o).w<0.84)e="tall",o=0}}if(!s&&e==="tall")n=this.B.paths.length>0&&t<480||t/this.sizeOf("tall",!1,!1,0).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n,o)!==this.key)this.lay(e,s,n,o);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(a);if(cancelAnimationFrame(this.anim),this.setVB(a?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s,n=0){let o=this.frameW(s);return`${this.rev}|${t}|${hs}|${e}|${s}|${n}|${o}`}lay(t,e,s,n=0){this.key=this.layoutKey(t,e,s,n),this.st.layout=t,this.st.stack=s,this.st.cols=n,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s,n=0){let o=this.layoutKey(t,e,s,n);if(!this.full[o]){if(o!==this.key)this.lay(t,e,s,n);let a=this.margin(e,s);this.full[o]={w:this.G.ext.w+a*2,h:this.G.ext.h+a*2,cols:this.G.colX.length}}return this.full[o]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let c=this.st.shape&&this.inBox?null:this.extentBox(),f=c?c.w+e*2:this.inBox.w*1.06,l=c?c.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(f)} / ${Math.round(l)}`,this.canvas.style.height="auto";return}let s=this.fitInline()?this.extentBox():this.G.ext,n=s.w+e*2,o=s.h+e*2;this.canvas.style.aspectRatio="";let a=this.canvas.getBoundingClientRect().width,i=this.o.compact?a/n:Math.max(a/n,0.84),d=this.fitInline()&&(this.st.cols>0||this.st.layout==="tall")?1:1.25;this.canvas.style.height=`${Math.ceil(this.o.fill?this.maxH():this.fitInline()?Math.min(o*i,o*d):Math.min(this.maxH(),o*i,o*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,o=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-o/2,w:n,h:o}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,o=n?this.union([this.G.ext,n]):this.G.ext,a={x:o.x-s,y:o.y-s,w:o.w+s*2,h:o.h+s*2},i=Math.min(1.25,t.width/a.w,t.height/a.h);if(i>=0.84)return this.center(a,i);let d=this.st.layout==="tall",c=this.G.thesis,f=c.lines.length?{x:c.x,y:c.y,w:Math.max(...c.lines.map((E)=>ht(E,this.ty.thesis))),h:c.lines.length*this.ty.thesis.lh}:null,l=ct(this.union([...Object.values(this.G.box),...this.G.frames.map((E)=>E.rect),...f?[f]:[]]),s),u=t.width/a.w>=0.84?a:l,g=d?Math.max(0.84,Math.min(t.width/u.w,Math.max(0.84,t.height/a.h),1.25)):0.84;if(d&&n&&(n.w+s*2>t.width/g||n.h+s*2>t.height/g))g=Math.max(0.84,Math.min(g,t.width/(n.w+s*2),t.height/(n.h+s*2)));let m=t.width/g,p=t.height/g,h=n&&this.wideInline()&&f?this.union([n,f]):n;if(!d&&h&&(h.w+s*2>m||h.h+s*2>p))return this.fitAspect(ct(h,s));let r=(E,M,R)=>R<M?(M+R)/2:$t(E,M,R),b=a.w<=m?a.x+a.w/2-m/2:r(a.x+a.w/2-m/2,l.x+l.w-m,l.x),k=d&&n&&n.h+s*2>p?n.y-s:h?h.y+h.h/2-p/2:a.y;return{x:d&&!n?b:r(h?h.x+h.w/2-m/2:a.x,a.x,a.x+a.w-m),y:r(k,a.y,a.y+a.h-p),w:m,h:p}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let o=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(o,1.25));let a=18/this.ty.name.size;if(o>=a)return this.center(n,Math.min(o,1.25));let i=Math.min(1,Math.max(a,t.width/n.w,t.height/n.h)),d=t.width/i,c=t.height/i;return{x:n.w>d?n.x:n.x-(d-n.w)/2,y:n.h>c?n.y:n.y-(c-n.h)/2,w:d,h:c}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:o,w:a,h:i}=t;if(a/i>s){let d=a/s;o-=(d-i)/2,i=d}else{let d=i*s;n-=(d-a)/2,a=d}return{x:n,y:o,w:a,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,o=t.w*n,a=t.h*n,i=this.inBox,d=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-d<a*0.75?d:$t(this.inAnchor.y-a*0.42,d,i.y+i.h*1.03-a),w:o,h:a}}setVB(t){if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let e=this.canvas.getBoundingClientRect().width;if(e)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/e)})`);let s=this.st.shape&&this.inBox?this.inBox:this.G.ext,n={fl:s.x<t.x-4,ft:s.y<t.y-4,fr:s.x+s.w>t.x+t.w+4,fb:s.y+s.h>t.y+t.h+4};for(let[o,a]of Object.entries(n))this.svg.style.setProperty(`--${o}`,a?o==="fl"||o==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(n).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),o=e||520,a=(d)=>d<0.5?4*d*d*d:1-Math.pow(-2*d+2,3)/2,i=(d)=>{let c=Math.min(1,(d-n)/o),f=a(c);if(this.setVB({x:s.x+(t.x-s.x)*f,y:s.y+(t.y-s.y)*f,w:s.w+(t.w-s.w)*f,h:s.h+(t.h-s.h)*f}),c<1)this.anim=requestAnimationFrame(i)};this.anim=requestAnimationFrame(i)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,d)=>{let c=this.canvas.getBoundingClientRect(),f=this.st.vb;return[f.x+(i-c.left)/c.width*f.w,f.y+(d-c.top)/c.height*f.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e)}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let d=this.canvas.getBoundingClientRect(),c=s.vb.w/d.width;if(e.size===1){let[f,l]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],u=i.clientX-f,g=i.clientY-l;if(Math.hypot(u,g)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)cancelAnimationFrame(this.anim),this.setVB({...s.vb,x:s.vb.x-u*c,y:s.vb.y-g*c})}else if(e.size===2&&s.pts.size===2){let[f,l]=[...e.values()],[u,g]=[...s.pts.values()],m=Math.hypot(u[0]-g[0],u[1]-g[1])/Math.max(Math.hypot(f[0]-l[0],f[1]-l[1]),1),p=(u[0]+g[0])/2,h=(u[1]+g[1])/2,r=s.vb.x+(p-d.left)*c,b=s.vb.y+(h-d.top)*c;this.dragMoved=!0,this.setVB({x:r-(r-s.vb.x)*m,y:b-(b-s.vb.y)*m,w:s.vb.w*m,h:s.vb.h*m})}});let o=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e)}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;i.preventDefault(),cancelAnimationFrame(this.anim);let d=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[c,f]=n(i.clientX,i.clientY),l=this.st.vb;this.setVB({x:c-(c-l.x)*d,y:f-(f-l.y)*d,w:l.w*d,h:l.h*d}),this.zoomed(c,f)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let a=(i)=>{let d=this.st.vb,c=d.x+d.w/2,f=d.y+d.h/2;this.animateTo({x:c-d.w*i/2,y:f-d.h*i/2,w:d.w*i,h:d.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let d=i.target.closest("button")&&i.target.closest("button").dataset.z;if(d==="open"){this.o.onOpen(this.view());return}if(d==="close"){this.o.onClose();return}if(!d||!this.st.vb)return;if(d==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else a(d==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([o,a])=>this.openable(o)&&t>=a.x&&t<=a.x+a.w&&e>=a.y&&e<=a.y+a.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G){if(this.fitInline())this.sizeCanvas(je());this.animateTo(this.home())}if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let o=!n&&t.block&&this.K[t.block]?t.block:null;if(o!==this.st.sel)this.st.sel=o,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape){if(this.fitInline())this.sizeCanvas(je());this.animateTo(this.home())}if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((o)=>({id:o.id,label:o.label,tone:this.pathTone(o),title:o.title})),n=(o,a)=>`<button type="button" class="smap-chip${o.tone?` ${o.tone}`:""}" data-s="${ut(o.id||"")}"${a==null?"":` aria-pressed="${a}"`}${o.title?` title="${ut(o.title)}"`:""}>${ut(o.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((o)=>n(o,String((o.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((o)=>n(o)).join("")}`,t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(o.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((o)=>o.addEventListener("click",()=>this.o.onOpen({story:o.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=ut(e?e.here():"Whole system"),o=s.map((a,i)=>`<button type="button" data-up="${i}">${ut(a)}</button>`);if(!this.st.shape)o.push(`<b>${n}</b>`);else{let a=ut(this.K[this.st.shape].name);if(o.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${a}</button>`:`<b>${a}</b>`),this.st.part)o.push(`<b>${ut(this.labelOf(this.st.part))}</b>`)}t.innerHTML=o.join(" › "),t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(a.dataset.up)e.up(Number(a.dataset.up));else if(a.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(f)=>`<ol>${f.map((l,u)=>`<li class="${l.risk?"risk":l.stop?"stop":""}"><span class="n">${u+1}</span>${ut(l.say)}${l.waitsFor?` (waits for step ${l.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let f=this.st.part?this.shapeOf(s):null,l=this.st.part?this.labelOf(s):this.K[s].name,u=this.st.part?f?f.role:"":this.K[s].role,g=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${ut(l)}</b>${u?` · ${ut(u)}`:""}${g?`. ${ut(g)}`:""}`;let m=this.o.nav&&this.o.nav.deeper(s);if(m)n+=` <button type="button" class="smap-deeper" data-down="${ut(s)}">${ut(m)} ›</button>`}else if(t)n=`<b>${ut(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((l)=>l.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let o=this.B.spine.steps,a=!s&&t?t.id:null,i=(f)=>f.label&&f.title&&f.label!==f.title?`${f.label}: ${f.title}`:f.title||f.label,d=this.B.paths.filter((f)=>f.steps.length&&f.id!==a).map((f)=>`<div class="smap-storyline" data-story="${ut(f.id)}">${f.tone?`<span class="smap-story-dot ${ut(f.tone)}"></span>`:""}<b>${ut(i(f))}</b> ${e(f.steps)}</div>`).join("");this.readout.innerHTML=`${n}${o.length?`<div class="smap-pathline"><b>${ut(this.B.spine.title)}</b> ${e(o)}</div>`:""}${d}`;let c=this.readout.querySelector(".smap-deeper");if(c)c.addEventListener("click",()=>this.o.nav.down(c.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await re(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,o=t?".inside-art":".overview",a=(h)=>[...e.querySelectorAll(h.split(",").map((r)=>`${o} ${r.trim()}`).join(", "))],i=(h,r)=>{let b=h.getBoundingClientRect();return{x:b.x+r,y:b.y+r,w:b.width-2*r,h:b.height-2*r}},d=(h,r)=>h.w>0&&h.h>0&&r.w>0&&r.h>0&&h.x<r.x+r.w&&r.x<h.x+h.w&&h.y<r.y+r.h&&r.y<h.y+h.h,c=(h)=>Number(h.getAttribute("font-size"))*h.getScreenCTM().a,f=(h)=>Math.min(99,...a(h).filter((r)=>r.textContent.trim()).map(c)),l=t?[...a(".part > rect.paper, .part > rect.paper2").map((h)=>[`part "${this.labelOf(h.parentNode.dataset.part)}"`,i(h,1)]),...a(".ghostcard > rect.paper, .sibcard > rect.paper").map((h)=>[h.parentNode.getAttribute("aria-label"),i(h,1)]),...a(".in-title text, .in-tag").map((h)=>["the title",i(h,1)])]:[...a(".block").map((h)=>{let r=h.querySelector("rect.hit").getBoundingClientRect(),b=12*n;return[`block "${this.nameOf(h.dataset.block)}"`,{x:r.x+b,y:r.y+b,w:r.width-2*b,h:r.height-2*b}]}),...a(".thesis text, .lanes text").map((h)=>[`the title "${h.textContent.slice(0,24)}"`,i(h,1)])];for(let h of a(".bd, .bub"))l.push([h.classList.contains("bd")?"a badge":"a question badge",i(h,1)]);let u=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",g=[];for(let h of a(".note"))g.push({el:h,r:i(h,4),say:h.textContent.slice(0,32)});for(let h of a(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!h.textContent.trim())continue;g.push({el:h.closest(u.split(",").map((r)=>`${o} ${r.trim()}`).join(", ")),r:i(h,1),say:h.textContent.slice(0,32)})}let m=[];g.forEach((h,r)=>{for(let[b,k]of l)if(d(h.r,k))m.push(`label "${h.say}" overlaps ${b}`);for(let b=r+1;b<g.length;b++)if(g[b].el!==h.el&&d(h.r,g[b].r))m.push(`labels "${h.say}" and "${g[b].say}" overlap`)});let p=t?{note:f(".note text"),part:f(".part > text"),edge:f(".elab text:not(.t-paper)")}:{note:f(".note text"),step:f(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:f(".block > text")};return{clash:[...new Set(m)],font:p,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((m,p)=>[m,p])),n=(m)=>{for(let p=m;p&&p!==t;p=p.parentNode){let h=getComputedStyle(p);if(h.display==="none"||h.visibility==="hidden"||Number(h.opacity)<0.35)return!1}return!0},o=(m)=>{if(!m.startsWith("rgb"))return 0;let p=m.slice(m.indexOf("(")+1,m.indexOf(")")).split(",").map(Number);return p.length===4?p[3]:1},a=(m)=>{let p=m.getBoundingClientRect();return{x:p.x,y:p.y,w:p.width,h:p.height}},i=(m,p)=>Math.max(0,Math.min(m.x+m.w,p.x+p.w)-Math.max(m.x,p.x))*Math.max(0,Math.min(m.y+m.h,p.y+p.h)-Math.max(m.y,p.y)),d=a(t),c=(m)=>m.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||m.parentNode,f=e.filter((m)=>m.tagName==="text"&&m.textContent.trim()&&n(m)).map((m)=>({t:m,r:a(m),i:s.get(m),u:c(m)})).filter((m)=>m.r.w>1&&i(m.r,d)>0),l=e.filter((m)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(m.tagName)&&n(m)).map((m)=>{let p=getComputedStyle(m);return{e:m,r:a(m),i:s.get(m),fill:p.fill!=="none"&&!p.fill.startsWith("url(")&&o(p.fill)*Number(p.fillOpacity)>=0.6,stroke:p.stroke!=="none"&&o(p.stroke)*Number(p.strokeOpacity)>=0.3&&parseFloat(p.strokeWidth)>0.4}}).filter((m)=>m.fill||m.stroke),u=[];for(let m of f)for(let p of l){if(p.i<=m.i||m.u.contains(p.e))continue;let h=i(m.r,p.r);if(!h)continue;let r=m.t.textContent.slice(0,32);if(p.fill){if(h>6&&h/(m.r.w*m.r.h)>0.04)u.push(`a shape is drawn over "${r}"`);continue}let b=p.e.getScreenCTM().inverse(),k=0;for(let E=m.r.y+2;E<m.r.y+m.r.h-1;E+=2.5)for(let M=m.r.x+1;M<m.r.x+m.r.w-1;M+=2.5)if(p.e.isPointInStroke(new DOMPoint(M,E).matrixTransform(b)))k++;if(k>=3)u.push(`a line is drawn through "${r}"`)}let g=[...t.querySelectorAll(".note")].filter(n).map((m)=>[m.textContent.slice(0,32),a(m)]);for(let m of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(m)||getComputedStyle(m).fill!=="none")continue;let p=m.getTotalLength(),h=m.getScreenCTM();for(let[r,b]of g){let k=0;for(let E=0;E<=p;E+=4){let M=m.getPointAtLength(E).matrixTransform(h);if(M.x>b.x+2&&M.x<b.x+b.w-2&&M.y>b.y+2&&M.y<b.y+b.h-2)k++}if(k>=3)u.push(`an arrow runs under the sticky note "${r}"`)}}return[...new Set(u)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==$n(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),o=n.getTotalLength(),a=[];for(let i=0;i<=o;i+=3)a.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:a}}),e=[];return t.forEach((s,n)=>{for(let o of t.slice(n+1))if(s.pts.filter((i)=>o.pts.some((d)=>Math.hypot(i.x-d.x,i.y-d.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,o.n)} and ${Math.max(s.n,o.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(o)=>o.getClientRects().length&&!o.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((o)=>o.textContent.trim()&&t(o)).map((o)=>[o,ct(this.boxOf(o),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((o)=>[o,ct(this.boxOf(o.querySelector("rect.hit")),-10)]),n=[];for(let o of this.svg.querySelectorAll(".overview .lead")){if(!t(o))continue;let a=o.parentNode,i=o.querySelector("path"),d=i.getTotalLength(),c=[];for(let u=0;u<=d;u+=2)c.push(i.getPointAtLength(u));let f=a.textContent.trim().slice(0,32),l=(u)=>c.filter((g)=>g.x>u.x&&g.x<u.x+u.w&&g.y>u.y&&g.y<u.y+u.h).length>=2;for(let[u,g]of s)if(l(g))n.push(`the leader to "${f}" runs through block "${this.nameOf(u.dataset.block)}"`);for(let[u,g]of e)if(!a.contains(u)&&!u.closest(".block")&&l(g))n.push(`the leader to "${f}" runs through "${u.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(a)=>a.left<t.left-2||a.right>t.right+2||!e&&(a.top<t.top-2||a.bottom>t.bottom+2);for(let a of this.svg.querySelectorAll(".overview .block"))if(n(a.getBoundingClientRect()))s.push(`block "${this.nameOf(a.dataset.block)}" is off screen when the map opens`);for(let a of this.svg.querySelectorAll(".overview > g > .frame"))if(n(a.getBoundingClientRect()))s.push(`group "${this.F[a.dataset.frame].label}" is off screen when the map opens`);let o=this.svg.querySelector(".overview .thesis");if(o&&n(o.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,d)=>s.push({view:t,rule:i,text:d}),o=!!this.st.shape,a=this.clashes(o);for(let i of a.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,d=o?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[c,f]of Object.entries(d))if(a.font[c]<f)n("font",`${c} text renders at ${a.font[c].toFixed(1)} px, want at least ${f}`)}if(o)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!o)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,o,a)=>{o(),await re(2),e.push(...this.check(`${t}${n}`,a))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((o)=>o.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await re(2),e}destroy(){this.gone=!0,Pe.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function ps(t,e,s){if(Tn(t),s.font!==!1&&s.skin!=="clean")Cn();let n=null,o=null,a=null,i=null,d=null,c=[],f,l=new Promise((b)=>{f=b}),u=(b)=>{if(s.onState)s.onState(b)},g=()=>{if(a&&a.open)a.close()},m=async(b)=>{if(!a)a=document.createElement("dialog"),a.className="smap-dialog",a.addEventListener("cancel",(k)=>{if(k.preventDefault(),!o.escape())g()}),t.append(a);if(a.setAttribute("aria-label",i.thesis),!a.open)a.showModal();if(!o)o=new Fe(a,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:b,onState:(k)=>{if(n.mode)n.want=k;u(k)},onOpen:()=>{},onClose:g});else o.refresh(),o.show(b);return await o.ready,o},p=(b,k)=>{let E=JSON.stringify(b);if(E===d){if(k)r.show(k);return}if(d=E,c=De(b,{derived:s.derived}),c.length){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();n=null,o=null,a=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${c.length===1?"a problem":`${c.length} problems`} to fix</b><ul>${c.map((M)=>`<li>${ut(M)}</li>`).join("")}</ul></div></div>`,f();return}if(i=An(b),!n)t.replaceChildren(),n=new Fe(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:u,onOpen:(M)=>{m(M)},onClose:g}),n.ready.then(f);else n.setModel(i,k);if(o)o.setModel(i,k)},r={get problems(){return c},ready:l,update:p,show(b){if(a&&a.open)o.show(b);else if(n)n.show(b)},async reset(){if(g(),n)await n.reset()},audit:async(b={})=>{if(await l,c.length)return c.map((M)=>({view:"home",rule:"valid",text:M}));let k=n;k.root.classList.add("still"),await re(2);let E=k.check("home",{home:!0,fit:!0});if(b.all){if(!k.o.compact)E.push(...await k.walk(""));else{let M=await m({});M.root.classList.add("still"),await M.reset(),E.push(...M.check("dialog home",{home:!0,fit:M.st.layout==="tall"}),...await M.walk("dialog ")),M.root.classList.remove("still"),g()}if(await k.reset(),ge=!0,k.refresh(),await re(2),k.o.compact)E.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else E.push(...k.check("print",{}));ge=!1,k.refresh(),await re(2)}return k.root.classList.remove("still"),E},destroy(){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=r,p(e),r}var us=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),fs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),ms=new Set(["memory","disk","bucket","keys","pages"]),gs=new Set(["sync","async","copy","control"]),zn=new Set(["live","planned","retired"]),jn=new Set(["zone","machine","process"]),Te=new Set(["store","log"]),Wn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var Kt=(t)=>t.nodes||[];function Ie(t){let e={},s={},n={},o=(i,d,c)=>{for(let f of i)e[f.id]=f,s[f.id]=d,n[f.id]=c,o(Kt(f),f.id,c+1)};return o(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let d=[];for(let c=i;c!=null;c=s[c])d.unshift(c);return d}}}function Hn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let l of["name","title"])if(typeof t[l]!=="string"||!t[l].trim())e.push(`"${l}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(l,u)=>{if(typeof l!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(l))e.push(`${u}: id "${l}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[l])e.push(`id "${l}" is used by a ${s[l]} and a ${u}; ids are unique across the doc`);else s[l]=u};for(let l of t.groups||[])n(l.id,"group");let o=(l)=>{for(let u of l){n(u.id,"node");let g=`node "${u.id}"`;if(!u.name)e.push(`${g}: "name" is required`);if(!u.role)e.push(`${g}: "role" is required`);if(!us.has(u.kind))e.push(`${g}: "kind" is "${u.kind}", not one of ${[...us].join(", ")}`);if(u.shape!=null&&!fs.has(u.shape))e.push(`${g}: "shape" is "${u.shape}", not one of ${[...fs].join(", ")}`);if(u.status!=null&&!zn.has(u.status))e.push(`${g}: "status" is "${u.status}", not live, planned or retired`);if(Te.has(u.kind)&&!ms.has(u.medium))e.push(`${g}: a ${u.kind} node needs "medium", one of ${[...ms].join(", ")}`);if(!Te.has(u.kind)){for(let m of["medium","tag","holds"])if(u[m]!=null)e.push(`${g}: only store and log nodes take "${m}"`)}if(u.shape==="store"&&!Te.has(u.kind))e.push(`${g}: the store shape belongs to store and log nodes`);o(Kt(u))}};o(t.nodes);for(let l of t.stories||[])n(l.id,"story");let{node:a}=Ie(t),i=Object.fromEntries((t.groups||[]).map((l)=>[l.id,l]));for(let l of t.groups||[]){if(!jn.has(l.kind||"zone"))e.push(`group "${l.id}": "kind" is "${l.kind}", not zone, machine or process`);if((l.kind||"zone")==="process"&&(!i[l.in]||i[l.in].kind!=="machine"))e.push(`group "${l.id}": a process group needs "in" naming a machine group`);if((l.kind||"zone")!=="process"&&l.in!=null)e.push(`group "${l.id}": only a process group takes "in"`)}for(let l of Object.values(a))if(l.group!=null&&!i[l.group])e.push(`node "${l.id}": "group" names "${l.group}", which is not a group`);let d=(l,u)=>{if(!a[u])e.push(`${l} names "${u}", which is not a node`)};(t.edges||[]).forEach((l,u)=>{if(d(`edge ${u+1} "from"`,l.from),d(`edge ${u+1} "to"`,l.to),l.from===l.to)e.push(`edge ${u+1} joins "${l.from}" to itself`);if(l.kind!=null&&!gs.has(l.kind))e.push(`edge ${u+1}: "kind" is "${l.kind}", not one of ${[...gs].join(", ")}`)});let c=(l,u)=>u.forEach((g,m)=>{if(d(`${l} step ${m+1} "from"`,g.from),d(`${l} step ${m+1} "to"`,g.to),!g.say)e.push(`${l} step ${m+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');c("path",t.path.steps||[]),(t.path.steps||[]).forEach((l,u)=>{if(l.waitsFor!=null&&!(Number.isInteger(l.waitsFor)&&l.waitsFor>=1&&l.waitsFor<=u))e.push(`path step ${u+1}: "waitsFor" is ${l.waitsFor}, which is not an earlier step`)})}let f=new Set;for(let l of t.stories||[]){if(!l.label)e.push(`story "${l.id}": "label" is required`);else if(f.has(l.label))e.push(`story label "${l.label}" is used twice`);if(f.add(l.label),l.tone!=null&&!["ok","fail","pending"].includes(l.tone))e.push(`story "${l.id}": "tone" is "${l.tone}", not ok, fail or pending`);c(`story "${l.id}"`,l.steps||[]),(l.steps||[]).forEach((u,g)=>{if(u.mark!=null&&!["risk","stop"].includes(u.mark))e.push(`story "${l.id}" step ${g+1}: "mark" is "${u.mark}", not risk or stop`);if(u.waitsFor!=null)e.push(`story "${l.id}" step ${g+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((l,u)=>{if(l.on==null===(l.edge==null))e.push(`note ${u+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(l.on!=null)d(`note ${u+1} "on"`,l.on);if(l.edge!=null&&!(t.edges||[]).some((g)=>g.from===l.edge.from&&g.to===l.edge.to||g.from===l.edge.to&&g.to===l.edge.from))e.push(`note ${u+1}: no edge joins "${l.edge.from}" and "${l.edge.to}"`)}),t.start&&t.start.node!=null)d('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((l)=>l.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Ne(t,e){let s=Ie(t),n=e==null?t.nodes:Kt(s.node[e]),o=e==null?[]:s.chain(e),a={},i={};for(let x of n){a[x.id]=x.id,i[x.id]=x.id;for(let w of Kt(x))a[w.id]=w.id,i[w.id]=x.id}let d={},c=(x)=>{if(Object.hasOwn(a,x))return[a[x],!1];let w=s.chain(x);if(o.every((C,z)=>w[z]===C))return[w.length>o.length+1?a[w[o.length+1]]:null,!1];let v=0;while(v<w.length&&w[v]===o[v])v+=1;return[v===w.length?null:w[v],!0]},f=(x,w)=>{let[v,C]=c(x),[z,F]=c(w);if(v==null||z==null||C&&F)return null;for(let[W,N]of[[v,C],[z,F]])if(N)d[W]=!0,i[W]=W;if(i[v]===i[z]&&v===i[v]!==(z===i[z]))v=v===i[v]?z:v,z=v;return[v,z]},l=[],u=new Set;for(let x of t.edges||[]){let w=f(x.from,x.to);if(!w||w[0]===w[1])continue;let v=x.kind||"sync",C=`${w[0]}|${w[1]}|${v}`;if(u.has(C))continue;u.add(C),l.push({from:w[0],to:w[1],...x.label?{label:x.label}:{},style:v})}let g=(x,w)=>{let v=[],C=[],z=null;return x.forEach((F)=>{let W=f(F.from,F.to);if(!W){z=null,C.push(null);return}let N=i[W[0]]===i[W[1]]?i[W[0]]:null;if(N&&z&&z.box===N){z.n+=1,Object.assign(z.step,{from:N,to:N,say:`${z.say} (and ${z.n-1} more)`}),C.push(v.length);return}let K={from:W[0],to:W[1],say:F.say,...w(F)};v.push(K),C.push(v.length),z=N?{box:N,step:K,say:F.say,n:1}:null}),{out:v,at:C}},m=t.path&&g(t.path.steps||[],()=>({}));if(m)m.out.forEach((x,w)=>{let v=t.path.steps.find((z,F)=>m.at[F]===w+1&&z.waitsFor!=null),C=v&&m.at[v.waitsFor-1];if(C&&C<=w&&i[x.from]!==i[x.to])x.waitsFor=C});let p=(t.stories||[]).map((x)=>({st:x,w:g(x.steps||[],(w)=>w.mark?{mark:w.mark}:{})})).filter((x)=>x.w.out.length),h=(x)=>{let w=Kt(x),v={id:x.id,kind:x.kind,name:x.name,role:x.role};if(x.group&&!d[x.id])v.group=x.group;if(Te.has(x.kind)){if(v.medium=x.medium,x.tag)v.tag=x.tag;if(x.holds)v.contents=x.holds}for(let C of["about","critical","status","badges","lane"])if(x[C]!=null)v[C]=x[C];if(w.length)v.parts=w.map(r);return v},r=(x)=>{let w=x.shape||Wn[x.kind],v={id:x.id,shape:w,name:x.name,role:x.role};if(w==="store"){if(v.medium=x.medium,x.tag)v.tag=x.tag}for(let C of["about","status","badges"])if(x[C]!=null)v[C]=x[C];return v},b=(x)=>{let w=s.node[x];return{id:x,kind:"external",name:w.name,role:w.role,...w.about?{about:w.about}:{},...w.status?{status:w.status}:{}}},k=[...n.map(h),...Object.keys(d).map(b)],E=new Set(k.map((x)=>x.group).filter(Boolean));for(let x of t.groups||[])if(E.has(x.id)&&x.kind==="process")E.add(x.in);let M=(t.groups||[]).filter((x)=>E.has(x.id)).map((x)=>({id:x.id,label:x.label,kind:x.kind||"zone",...x.in?{in:x.in}:{}})),R=[];for(let x of t.notes||[]){if(x.on!=null){if(a[x.on]===x.on)R.push({on:x.on,text:x.text});continue}let w=f(x.edge.from,x.edge.to);if(w&&w[0]!==w[1]&&l.some((v)=>v.from===w[0]&&v.to===w[1]||v.from===w[1]&&v.to===w[0]))R.push({link:{from:w[0],to:w[1]},text:x.text})}let A=e==null?null:s.node[e],O={title:A?A.claim||`${A.name}: ${A.role}`:t.title,blocks:k};if(M.length)O.groups=M;if(l.length)O.links=l;if(m&&m.out.length)O.path={title:t.path.title,steps:m.out};if(p.length)O.stories=p.map(({st:x,w})=>({id:x.id,label:x.label,...x.title?{title:x.title}:{},...x.tone?{tone:x.tone}:{},steps:w.out}));if(R.length)O.notes=R;if(t.lanes)O.lanes=t.lanes;return O}var Pn=String.raw`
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
`,Fn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Dn=()=>`<div class="arch-key" aria-label="Key">${Fn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Nn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),In=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Pn,(s?e:document.head).append(n)};function bs(t,e,s={}){In(t);let n=e,o=null,a=[],i=null,d=s.state||{},c=d.focus??null,f=document.createElement("div");f.className="arch",t.replaceChildren(f);let l=(p)=>{if(s.onState)s.onState({...c!=null?{focus:c}:{},...p})},u=(p,h)=>{c=p,i.update(Ne(n,c),h||{}),l(h||{})},g={trail:()=>c==null?[]:[n.name,...o.chain(c).slice(0,-1).map((p)=>o.node[p].name)],here:()=>c==null?n.name:o.node[c].name,up:(p)=>{let h=o.chain(c),r=p===0?null:h[p-1];u(r,{block:h[p]})},deeper:(p)=>{let h=o.node[p];if(!h)return null;let r=c==null?o.depth[p]===1:o.parent[p]===c,b=c==null?o.depth[p]===2:o.parent[o.parent[p]]===c;if(r&&Kt(h).some((k)=>Kt(k).length))return`Zoom into ${h.name}`;if(b&&Kt(h).length)return`Zoom into ${h.name}`;if(!r&&!b)return`Go to ${h.name}`;return null},down:(p)=>{let h=c==null?o.depth[p]===1:o.parent[p]===c,r=c==null?o.depth[p]===2:o.parent[o.parent[p]]===c;if(h)u(p,{});else if(r)u(o.parent[p],{block:p});else u(o.parent[p],{block:p})}},m=()=>{if(a=Hn(n),a.length){if(i)i.destroy(),i=null;f.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${a.length===1?"a problem":`${a.length} problems`} to fix</b><ul>${a.map((b)=>`<li>${Nn(b)}</li>`).join("")}</ul></div>`;return}if(o=Ie(n),c!=null&&!o.node[c])c=null;let p=Ne(n,c),h=De(p,{derived:!0});if(h.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${h.join("; ")}`);if(i){i.update(p);return}f.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Dn()}`;let r={story:d.story,block:d.block,part:d.part};if(!s.state&&n.start){if(n.start.story)r.story=n.start.story;if(n.start.node){let b=o.parent[n.start.node];if(c=b==null?null:o.parent[b],r.block=b==null?n.start.node:b,b!=null)r.part=n.start.node}}i=ps(f.querySelector(".arch-map"),Ne(n,c),{skin:"clean",nav:g,derived:!0,fill:s.fill,compact:s.compact,state:r,onState:l})};return m(),{get problems(){return a},get ready(){return i?i.ready:Promise.resolve()},update(p){n=p,m()},show(p){if(!i)return;let h=p.focus??null;if(h!==c)u(h,p);else i.show(p)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var _n={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Gn=/(^|\.)slack\.com$/i,qn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,ws=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function y(t){return String(t??"").replace(/[&<>"']/g,(e)=>_n[e])}function At(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function be(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function xt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function Ot(t){let e=xt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Vt(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let o=Math.floor(s/60),a=s%60;return a?`${o}h ${a}m`:`${o}h`}function St(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!Gn.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function ce(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(qn.test(e))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function xs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60,a=String(o).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${a}`;return`${n}:${a}`}function ee(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function ot(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function _e(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ks(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let d=_e(i);if(d)n.set(d,i)}let o=new Set,a=t.firstChild;for(let i of Array.from(e.childNodes)){let d=_e(i),c=d?n.get(d)??null:a,l=c!==null&&!o.has(c)&&c.nodeType===i.nodeType&&c.nodeName===i.nodeName&&(Boolean(d)||!_e(c))?c:i.cloneNode(!0);if(l!==a)t.insertBefore(l,a);if(o.add(l),l.nodeType===3){if(l.textContent!==i.textContent)l.textContent=i.textContent}else if(l.nodeType===1){let u=l,g=i,m=u.tagName==="DETAILS",p=u.tagName==="INPUT"||u.tagName==="TEXTAREA";for(let h of Array.from(u.attributes)){if(m&&h.name==="open")continue;if(p&&(h.name==="value"||h.name==="checked"))continue;if(!g.hasAttribute(h.name))u.removeAttribute(h.name)}for(let h of Array.from(g.attributes)){if(m&&h.name==="open")continue;if(p&&(h.name==="value"||h.name==="checked"))continue;if(u.getAttribute(h.name)!==h.value)u.setAttribute(h.name,h.value)}if(!u.hasAttribute("data-preserve")&&!p)ks(u,g)}a=l.nextSibling}for(let i of s)if(!o.has(i))i.remove()}function ys(t,e){let s=document.createElement("template");s.innerHTML=e,ks(t,s.content)}var Kn=`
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
`.trim();var Qn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Ce(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function gt(t,e,s=""){let n=St(t);if(!n)return`<span${s?` class="${y(s)}"`:""}>${y(e)}</span>`;return`<button type="button" class="cc-link${s?` ${y(s)}`:""}" data-cc-open="${y(n)}">${y(e)}</button>`}function J(t){let e=[],s=(o)=>{return e.push(o),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(o,a)=>s(`<code>${y(a)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(o,a,i)=>{let d=a.startsWith("https://")||a.startsWith("#/")?a:`#/item/${encodeURIComponent(a)}`;return s(gt(d,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(o,a,i)=>s(gt(a,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(o,a)=>s(gt(a,Ce(a)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(o,a,i)=>s(gt(i,a))).replace(Qn,(o)=>s(gt(o,Ce(o))));return n=y(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(o,a)=>e[Number(a)]??"")}function Ss(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function Ge(t,e){let s=t.map((o)=>`<th scope="col">${J(o)}</th>`).join(""),n=e.map((o)=>{let a=Array.isArray(o)?o:o.cells,i=!Array.isArray(o)&&o.tone?` class="cc-row-tone tone-${y(o.tone)}"`:"",d=a.map((c)=>{if(typeof c==="string")return`<td>${J(c)}</td>`;return`<td${c.tone?` class="cc-cell-tone tone-${y(c.tone)}"`:""}>${J(c.text)}</td>`}).join("");return`<tr${i}>${d}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function ft(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let o=e[n];if(!o.trim()){n++;continue}if(o.match(/^\s*```([^\s]*)/)){let c=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))c.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${y(c.join(`
`))}</code></pre>`);continue}let i=o.match(/^(#{1,4})\s+(.+)/);if(i){let c=Math.min(6,i[1].length+2);s.push(`<h${c} class="cc-md-h">${J(i[2])}</h${c}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(o)){s.push("<hr>"),n++;continue}if(o.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let c=Ss(o),f=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())f.push(Ss(e[n])),n++;s.push(Ge(c,f));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(o)){let c=/^\s*\d+\./.test(o),f=[];while(n<e.length&&(c?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let l=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(u,g)=>g.toLowerCase()==="x"?"✓ ":"○ ");f.push(`<li>${J(l)}</li>`),n++}s.push(`<${c?"ol":"ul"} class="cc-list">${f.join("")}</${c?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(o)){let c=[];while(n<e.length&&/^\s*>/.test(e[n]))c.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${J(c.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let d=[o];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))d.push(e[n]),n++;s.push(`<p>${J(d.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var le=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Ls=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Zn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function se(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),o=n==="json"||n==="jsonc",a="",i=0;for(let c of s.matchAll(Zn)){let f=c.index??0;if(f>i)a+=y(s.slice(i,f));let l=c[0];if(l.startsWith("//")||l.startsWith("#")||l.startsWith("--"))a+=`<span class="tok-com">${y(l)}</span>`;else if(l[0]==='"'||l[0]==="'"||l[0]==="`")a+=`<span class="tok-str">${y(l)}</span>`;else if(/^\d/.test(l))a+=`<span class="tok-num">${y(l)}</span>`;else if(!o&&(Ls.has(l)||Ls.has(l.toUpperCase())&&n==="sql"))a+=`<span class="tok-kw">${y(l)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(l)&&!o)a+=`<span class="tok-type">${y(l)}</span>`;else a+=y(l);i=f+l.length}if(i<s.length)a+=y(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${y(e)}</span></div>`:""}<pre class="cc-code"><code>${a}</code></pre></div>`}function Yn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((u)=>({x:u.x,y:Number(u.y)||0,series:u.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",o=n==="area"?"area":n==="line"?"line":"bar",a=e.encoding??{},i=String(a.x?.field??"x"),d=String(a.y?.field??"y"),c=a.color?.field?String(a.color.field):void 0,l=(e.data?.values??[]).map((u)=>({x:typeof u[i]==="number"?u[i]:String(u[i]??""),y:Number(u[d])||0,series:c?String(u[c]??""):void 0}));return{chartType:o,data:l,xLabel:typeof a.x?.title==="string"?a.x.title:void 0,yLabel:typeof a.y?.title==="string"?a.y.title:void 0}}function Es(t){let{chartType:e,data:s,xLabel:n,yLabel:o}=Yn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let a=Array.from(new Set(s.map((x)=>x.series??"value"))),i=Array.from(new Set(s.map((x)=>String(x.x)))),d=Math.max(1,...s.map((x)=>x.y)),c=Math.pow(10,Math.floor(Math.log10(d)))/2,f=Math.ceil(d/c)*c,l=560,u=240,g=48,m=18,p=a.length>1?30:16,h=n?44:30,r=l-g-m,b=u-p-h,k=[];for(let x=0;x<=4;x++){let w=f*x/4,v=p+b-w/f*b;k.push(`<line x1="${g}" y1="${v}" x2="${l-m}" y2="${v}" stroke="#ecefe9"/><text x="${g-8}" y="${v+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(w)?w:w.toFixed(1)}</text>`)}let E=[],M=[],R=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let x=r/i.length,w=Math.min(x*0.72,64*a.length),v=Math.max(6,w/a.length-2);i.forEach((C,z)=>{let F=g+z*x+x/2;if(z%R===0){let W=C.length>12?`${C.slice(0,11)}…`:C;M.push(`<text x="${F}" y="${u-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(W)}</text>`)}a.forEach((W,N)=>{let K=s.find((Lt)=>String(Lt.x)===C&&(Lt.series??"value")===W);if(!K)return;let V=Math.max(0,K.y)/f*b,j=F-w/2+N*(v+2),tt=p+b-V,kt=le[N%le.length];E.push(`<rect x="${j}" y="${tt}" width="${v}" height="${V}" rx="3" fill="${kt}"><title>${y(`${C}: ${K.y}`)}</title></rect>`)})})}else{let x=(w)=>i.length===1?g+r/2:g+w/(i.length-1)*r;i.forEach((w,v)=>{if(v%R===0||v===i.length-1){let C=w.length>12?`${w.slice(0,11)}…`:w;M.push(`<text x="${x(v)}" y="${u-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(C)}</text>`)}}),a.forEach((w,v)=>{let C=le[v%le.length],z=i.map((W,N)=>{let K=s.find((V)=>String(V.x)===W&&(V.series??"value")===w);return K?{x:x(N),y:p+b-Math.max(0,K.y)/f*b,cat:W,val:K.y}:null}).filter((W)=>W!==null);if(!z.length)return;let F=z.map((W,N)=>`${N===0?"M":"L"}${W.x},${W.y}`).join(" ");if(e==="area"){let W=p+b,N=`${F} L${z[z.length-1].x},${W} L${z[0].x},${W} Z`;E.push(`<path d="${N}" fill="${C}" fill-opacity="0.14"/>`)}E.push(`<path d="${F}" fill="none" stroke="${C}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let W of z)E.push(`<circle cx="${W.x}" cy="${W.y}" r="3.2" fill="${C}"><title>${y(`${W.cat}: ${W.val}`)}</title></circle>`)})}let A=a.length>1?a.map((x,w)=>`<rect x="${g+w*110}" y="8" width="10" height="10" rx="2" fill="${le[w%le.length]}"/><text x="${g+w*110+14}" y="17" font-size="10.5" fill="#424e46">${y(x)}</text>`).join(""):"",O=(n?`<text x="${g+r/2}" y="${u-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${y(n)}</text>`:"")+(o?`<text x="12" y="${p+b/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${p+b/2})">${y(o)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${l} ${u}" role="img" aria-label="Chart">${A}${k.join("")}<line x1="${g}" y1="${p+b}" x2="${l-m}" y2="${p+b}" stroke="#cfd8d1"/>${E.join("")}${M.join("")}${O}</svg>`}function qe(t,e){let s=ce(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?ce(t.poster):null,o=n?"metadata":"auto",a=t.chapters?.length?[...t.chapters].sort((c,f)=>c.at-f.at):[],i=a.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${y(e)}">${a.map((c,f)=>`<button type="button" class="cc-chapter${f===0?" on":""}" data-cc-seek="${y(e)}" data-cc-at="${y(c.at)}" aria-pressed="${f===0?"true":"false"}"><time>${y(xs(c.at))}</time><span>${y(c.label)}</span></button>`).join("")}</nav>`:"",d=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${y(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${o}" src="${y(s)}"${n?` poster="${y(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${y(t.alt)}"`:""} data-key="vid-${y(e)}" data-cc-video="${y(e)}" data-preserve></video></div>${i}${d}</figure>`}function de(t,e){let s=ce(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${y(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${y(s)}" data-cc-zoom-alt="${y(t.alt)}"${t.caption?` data-cc-zoom-caption="${y(t.caption)}"`:""} aria-label="Inspect image: ${y(t.alt)}"><img class="cc-image" src="${y(s)}" alt="${y(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function Rs(t,e){return qe(t,e)}function Ts(t,e){return de(t,e)}function Bs(t){return`<div class="cc-prose">${ft(t.text)}</div>`}function As(t,e,s){if("beats"in t){if(!t.beats.length)return"";let o=Math.min(Math.max(0,s),t.beats.length-1),a=t.beats[o],i=t.beats.map((f,l)=>`<button type="button" class="cc-step-btn${l===o?" on":l<o?" seen":""}" data-cc-step="${y(e)}" data-index="${l}" aria-current="${l===o?"step":"false"}"><span class="cc-step-n">${l+1}</span><span>${y(f.label)}</span></button>`).join(""),d=o>0?`<button type="button" class="cc-btn ghost" data-cc-step="${y(e)}" data-index="${o-1}">‹ Back</button>`:"<span></span>",c=o<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${y(e)}" data-index="${o+1}">Next: ${y(t.beats[o+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${y(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${ft(a.text)}</div></div><div class="cc-step-foot">${d}${c}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${y(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((o)=>`<blockquote class="cc-quote">${J(o)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${J(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${J(t.matters)}</p></div>${n}</div>`}function Os(t){let e=y(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${y(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${ft(t.text)}</div></div>`}function zs(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${y(t.title||"Risk to weigh")}</strong><div class="cc-prose">${ft(t.text)}</div></div></div>`}function js(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?se(s.code,s.language??""):"",o=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let d=i.match(/^([+-])\s+/);return`<li class="${d?d[1]==="+"?"plus":"minus":""}">${J(d?i.slice(d[0].length):i)}</li>`}).join("")}</ul>`:"",a=s.consequence?`<p class="cc-compare-text">${J(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${y(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${a}${n}${o}</article>`}).join("")}</div>`}function Cs(t,e,s,n){let o=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${o}"><span class="cc-eyebrow">${y(e)}</span><div class="cc-prose">${ft(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${o}"><span class="cc-eyebrow">${y(t.label??e)}</span>${de(t,s)}</div>`}function Ws(t,e="ba"){let s=`<div class="cc-ba">${Cs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${Cs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${J(t.caption)}</figcaption></figure>`}function Hs(t){return Ge(t.columns,t.rows)}function Ps(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,o)=>{let a=n.label===t.recommended,i=a?'<span class="cc-rec">Recommended</span>':"",d=n.detail?`<span class="cc-opt-detail">${J(n.detail)}</span>`:"",c=n.cost?`<span class="cc-opt-cost">${J(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${a?" recommended":""}" data-cc-answer="${y(t.card)}" data-cc-label="${y(n.label)}" data-key-idx="${o+1}"><span class="cc-choice-top"><strong>${y(n.label)}</strong><kbd>${o+1}</kbd></span>${i}${d}${c}</button>`;return`<div class="cc-choice static${a?" recommended":""}"><span class="cc-choice-top"><strong>${y(n.label)}</strong></span>${i}${d}${c}</div>`}).join("")}</div>`}function Fs(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((a)=>{let i=ot(a.state),d=a.state==="skipped"||a.state==="stopped"?" inactive":"",c=a.label?`<strong class="cc-status-item-label">${J(a.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${d}" data-state="${y(a.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${y(a.state)}</span><div class="cc-status-item-body">${c}<span>${J(a.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=ot(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${y(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${y(e)}</strong><span>${J(t.text??"")}</span></p>`}var Xn=8,Ds=3;function we(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Ns(t){return t.toLowerCase()==="skipped"}function Is(t){return we(t)||Ns(t)}function _s(t){return ot(t)==="good"||Is(t)}function Jn(t){return xt(t.finished)??xt(t.started)??xt(t.queued)}function xe(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ke(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${Ot(t)}`}function Gs(t,e){let n=2*Math.PI*20,o=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${y(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${o.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function he(t,e,s,n,o,a){let i=ot(t.state),d=xt(t.queued),c=xt(t.started),f=xt(t.finished),l=i==="working",u=_s(t.state),g=c??(u?f??d??e:d??e),m=f??(l?n:c??g),p=Math.max(e,Math.min(e+s,g)),h=Math.max(p,Math.min(e+s,m)),r=(p-e)/s*100,b=Math.max(2,(h-p)/s*100),k=Math.max(0,m-g),E=u?c!=null&&f!=null?Vt(Math.max(0,f-c)):"":c!=null?Vt(k):"queued",M="";if(d!=null&&c!=null&&c>d){let j=Math.max(e,d),tt=(j-e)/s*100,kt=Math.max(1,(p-j)/s*100);M=`<span class="cc-task-qbar" style="left:${tt.toFixed(2)}%;width:${kt.toFixed(2)}%" title="Queued ${y(Vt(c-d))}"></span>`}let R=St(t.href),A=R?`<button type="button" class="cc-link cc-task-title" data-cc-open="${y(R)}">${y(t.title)}</button>`:`<span class="cc-task-title">${y(t.title)}</span>`,O=o?`<span class="cc-task-role">${y(t.role)}</span>`:"",x=t.dollars!=null&&t.dollars>0?be(t.dollars):"",w=[E,x].filter(Boolean).join(" · "),v=w?`<span class="cc-task-mobile-meta">${y(w)}</span>`:"",C='<span class="cc-muted">—</span>';if(t.record){let j=St(t.record.url??t.record.href),tt=t.record.kind?`<em class="cc-rec-kind">${y(t.record.kind)}</em>`:"";C=j?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${y(j)}">${tt}<span>${y(t.record.title)}</span></button>`:`<span class="cc-task-rec">${tt}<span>${y(t.record.title)}</span></span>`}let z=t.reason||t.progress,F=z?`<div class="cc-task-note tone-${i}">${y(z)}</div>`:"",W=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${y(t.id)}"><summary>${At(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((j)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${y(j.role)}</strong><span>${y(j.reason??j.status)}</span></li>`).join("")}</ul></details>`:"",N=(j)=>a?Ke(j):Ot(j),K=c!=null?f!=null?a&&xe(c)===xe(f)?`${Ke(c)}–${Ot(f)}`:`${N(c)}–${N(f)}`:u?N(c):`${N(c)}–now`:!u&&d!=null?`queued ${N(d)}`:"",V=K&&E?`${K} (${E})`:K||E;return`<div class="cc-task-row" data-key="task-${y(t.id)}" data-state="${y(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${A}
      </div>
      <div class="cc-task-sub">
        ${O}
        <span class="cc-state-pill tone-${i}">${y(t.state)}</span>
        ${v}
      </div>
      ${F}
      ${W}
    </div>
    <div class="cc-task-bar-col"${V?` title="${y(V)}"`:""}>
      <div class="cc-task-track">
        ${M}
        <span class="cc-task-bar tone-${i}${l?" live":""}" style="left:${r.toFixed(2)}%;width:${b.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${y(E)}</span>
    </div>
    <div class="cc-task-cost">${y(x)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${C}</div>
  </div>`}function to(t){let e=t.filter((g)=>ot(g.state)==="good").length,s=t.filter((g)=>ot(g.state)==="working").length,n=t.filter((g)=>ot(g.state)==="todo").length,o=t.filter((g)=>ot(g.state)==="warn").length,a=t.filter((g)=>g.state==="blocked").length,i=t.filter((g)=>g.state==="failed").length,d=t.filter((g)=>Ns(g.state)).length,c=t.filter((g)=>we(g.state)).length,f=t.length-c-d,l=[];if(s)l.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)l.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(o)l.push(`<span class="cc-stat tone-warn"><strong>${o}</strong><small>waiting</small></span>`);if(a)l.push(`<span class="cc-stat tone-bad"><strong>${a}</strong><small>blocked</small></span>`);if(i)l.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(d)l.push(`<span class="cc-stat tone-plain"><strong>${d}</strong><small>skipped</small></span>`);if(c)l.push(`<span class="cc-stat tone-plain"><strong>${c}</strong><small>stopped</small></span>`);let u=t.map((g)=>{let m=ot(g.state),p=Is(g.state)?" inactive":"",h=St(g.href),r=h?gt(h,g.title,"cc-link"):`<span class="cc-checklist-title">${J(g.title)}</span>`,b=g.role?`<span class="cc-role">${y(g.role)}</span>`:"",k=g.detail?`<p class="cc-checklist-detail">${J(g.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${m}${p}" data-state="${y(g.state)}"><span class="cc-dot tone-${m}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${r}${b}</div>${k}</div><span class="cc-state-pill tone-${m}">${y(g.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${Gs(e,f)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${f}</strong><small>tasks done</small></span>
        ${l.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${u}</ul>
  </div>`}function qs(t,e,s){if(!e.length&&t.tasks?.length)return to(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((w)=>ot(w.state)==="good").length,o=e.filter((w)=>ot(w.state)==="working").length,a=e.filter((w)=>ot(w.state)==="warn").length,i=e.filter((w)=>ot(w.state)==="bad").length,d=e.filter((w)=>we(w.state)).length,c=e.length-d,f=e.reduce((w,v)=>w+(v.dollars??0),0),l=[],u=[];for(let w of e){let v=xt(w.queued),C=xt(w.started),z=xt(w.finished);if(v!=null)l.push(v);if(C!=null)l.push(C);if(z!=null)u.push(z);else if(ot(w.state)==="working")u.push(s);else if(C!=null)u.push(C)}let g=l.length?Math.min(...l):s-60000,m=u.length?Math.max(...u):s,p=Math.max(60000,m-g),h=g+p,r=xe(g)!==xe(h),b=null,k=null,E=[0,0.333,0.666,1].map((w,v)=>{let C=g+p*w,z;if(v===3&&o>0&&Math.abs(h-s)<5000)z="now";else if(r){let W=xe(C);if(W!==b)b=W,z=Ke(C);else z=Ot(C)}else z=Ot(C);let F=z===k?"":z;return k=z,`<span>${y(F)}</span>`}),M=[`<span class="cc-stat"><strong>${y(be(f))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${y(Vt(h-g))}</strong><small>elapsed</small></span>`,o?`<span class="cc-stat tone-working"><strong>${o}</strong><small>working</small></span>`:"",a?`<span class="cc-stat tone-warn"><strong>${a}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",d?`<span class="cc-stat tone-plain"><strong>${d}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),R=Array.from(new Set(e.map((w)=>w.role))),A=(t.groupByRole??!0)&&R.length>1,O=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${E.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,x;if(e.length<=Xn)if(A)x=R.map((w)=>{let v=e.filter((W)=>W.role===w),C=v.filter((W)=>ot(W.state)==="good").length,z=v.filter((W)=>!we(W.state)).length,F=v.map((W)=>he(W,g,p,s,!1,r)).join("");return`<div class="cc-swimlane" data-key="lane-${y(w)}"><div class="cc-swimlane-head"><strong>${y(w)}</strong><span>${C}/${z} done</span></div>${F}</div>`}).join("");else x=e.map((w)=>he(w,g,p,s,!0,r)).join("");else{let w=[],v=[];for(let F of e)if(_s(F.state))v.push(F);else w.push(F);let C="";if(w.length)if(A)C=R.filter((F)=>w.some((W)=>W.role===F)).map((F)=>{let W=e.filter((j)=>j.role===F),N=W.filter((j)=>ot(j.state)==="good").length,K=W.filter((j)=>!we(j.state)).length,V=w.filter((j)=>j.role===F).map((j)=>he(j,g,p,s,!1,r)).join("");return`<div class="cc-swimlane" data-key="lane-${y(F)}"><div class="cc-swimlane-head"><strong>${y(F)}</strong><span>${N}/${K} done</span></div>${V}</div>`}).join("");else C=w.map((F)=>he(F,g,p,s,!0,r)).join("");let z="";if(v.length){let F=v.map((j,tt)=>({task:j,idx:tt,at:Jn(j)})).sort((j,tt)=>{if(j.at!=null&&tt.at!=null){if(j.at!==tt.at)return tt.at-j.at}else if(j.at!=null)return-1;else if(tt.at!=null)return 1;return j.idx-tt.idx}).map((j)=>j.task),W=F.slice(0,Ds).map((j)=>he(j,g,p,s,!0,r)).join(""),N=F.slice(Ds),K=N.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${N.length} more finished</summary><div class="cc-tasks-more-rows">${N.map((j)=>he(j,g,p,s,!0,r)).join("")}</div></details>`:"";z=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${w.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",d?`${d} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${W}${K}</div>`}x=`${C}${z}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${Gs(n,c)}<div class="cc-tasks-stats">${M}</div></div>
    ${O}
    <div class="cc-tasks-body">${x}</div>
  </div>`}function ke(t,e,s){let n=`cc-card-${ee(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function eo(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function so(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function Ut(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Ks(t){let e=Ut(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function no(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function oo(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Vs(t,e){if(!e.length)return"";let s=[...e].sort((a,i)=>Ks(a.state)-Ks(i.state)),n=s.map((a)=>{let i=Ut(a.state),d=a.url?gt(a.url,a.name):`<span>${y(a.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${d}</span><span class="cc-state-pill tone-${i}">${y(a.state)}</span></li>`}).join(""),o=s.some((a)=>Ut(a.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${y(t)}"${o?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function ao(t,e,s){if(!e)return"";if(typeof e==="string"){let c={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[f,l]=c[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${l}">${y(f)}</span>`),""}if(oo(e)){let c=e.items??[],f=e.total??c.length,l=e.passed??c.filter((h)=>Ut(h.state)==="good"||["skipped","neutral"].includes(h.state.toLowerCase())).length,u=e.failed??c.filter((h)=>Ut(h.state)==="bad").length,g=e.pending??c.filter((h)=>Ut(h.state)==="warn").length,m=u>0||e.state==="fail"?"bad":g>0||e.state==="pending"?"warn":f>0||e.state==="pass"?"good":"plain",p;if(f>0){let h=u>0?` · ${u} failed`:g>0?` · ${g} running`:"";p=`${l}/${f} checks${h}`}else{let h={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};p=e.state&&h[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${m}">${y(p)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${y(e.failing.join(", "))}</span>`);return Vs(t,c)}let n=Object.entries(e);if(!n.length)return"";let o=n.map(([c,f])=>({name:c,state:String(f)})),a=o.filter((c)=>Ut(c.state)==="good"||["skipped","neutral"].includes(c.state.toLowerCase())).length,d=o.some((c)=>Ut(c.state)==="bad")?"bad":a===o.length?"good":"warn";return s.push(`<span class="cc-fact tone-${d}">${a}/${o.length} checks</span>`),Vs(t,o)}function io(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,o]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${y(n)}</span>`);return}if(t.decision){let[n,o]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${y(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${J(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let o=no(n.state),a=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${o}">${y(n.author)} · ${y(a)}</span>`)}}function Be(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Us(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Qs(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function ro(t,e){if(!t.media?.length)return"";let s=t.media.filter((a)=>a.kind==="video"),n=t.media.filter((a)=>a.kind==="image"),o=[];if(s.length){let a=s.map((i,d)=>qe(i,`${e}-vid-${d}`)).join("");o.push(`<div class="cc-pr-videos">${a}</div>`)}if(n.length){let a=n.map((i,d)=>de(i,`${e}-img-${d}`)).join("");o.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${a}</div>`)}if(!o.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${o.join("")}</section>`}function co(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((o,a)=>{let i=`${s}-diag-${a}`,d=o.title?`<span class="cc-eyebrow">${y(o.title)}</span>`:"",c=o.caption?`<figcaption>${J(o.caption)}</figcaption>`:"";if(o.arch)return e?.archMounts.push({key:i,doc:o.arch}),`<div class="cc-pr-diagram">${d}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${y(i)}" data-preserve data-cc-arch-key="${y(i)}"></div>${c}</figure></div>`;let f=o.format??"mermaid";return e?.visualMounts?.push({key:i,format:f,source:o.source??""}),`<div class="cc-pr-diagram">${d}<figure class="cc-visual" data-cc-visual="${y(f)}" data-cc-visual-key="${y(i)}">${se(o.source??"",f)}${c}</figure></div>`}).join("")}</section>`}var lo=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function ho(t){let e=t.sections;if(!e)return"";let s=[];for(let[o,a]of lo){let i=e[o];if(!i||!i.trim())continue;let d=o==="stored_data"?" highlight-warn":o==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${d}" data-pr-body="${y(o)}"><span class="cc-eyebrow">${y(a)}</span><div class="cc-prose">${ft(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${y(t.id)}"><summary>Full description</summary><div class="cc-prose">${ft(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${ft(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function po(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Qs(e),n=e.items??[],o=n.length?`<ol class="cc-stack-list">${n.map((d,c)=>{let f=d.key??(d.number!=null?`#${d.number}`:""),l=d.url??d.href,u=f?l?gt(l,f):`<strong>${y(f)}</strong>`:"",g=d.title?`<span class="cc-stack-title">${y(d.title)}</span>`:"",m=d.head?`<code class="cc-head">${y(d.head.slice(0,7))}</code>`:"",p=d.status?`<span class="cc-state-pill tone-${ot(d.status)}">${y(d.status)}</span>`:"";return`<li class="cc-stack-item${d.current?" current":""}"${d.current?' aria-current="step"':""}><span class="cc-stack-idx">${c+1}</span><span class="cc-stack-main">${u}${g}</span><span class="cc-stack-meta">${m}${p}</span></li>`}).join("")}</ol>`:"",a="";if(e.decides&&n.length){let d=n.filter((c)=>!c.current);if(d.length){let c=d.map((f)=>{let l=f.key??(f.number!=null?`#${f.number}`:f.title??"");return f.head?`${l} at ${f.head.slice(0,7)}`:l}).join(", ");a=`<p class="cc-stack-decides">One tap also decides ${y(c)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${y(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${y(s||"Stack")}</span></div>${i}${o}${a}</section>`}function Zs(t){return`<details class="cc-fold-inline" data-key="ask-${y(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${y(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function uo(t){let e=t.card??t.id,s=t.options.map(eo),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${J(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${J(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${ft(t.body)}</div>`:"",o=t.facts?.length?`<div class="cc-facts">${t.facts.map((f)=>`<span class="cc-fact">${y(f.label)}: ${J(f.value)}</span>`).join("")}</div>`:"",a=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${y(t.answered.label)}</strong>${t.answered.at?` · ${y(Ot(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),d=`<div class="cc-choices">${s.map((f,l)=>{let u=f.label===t.recommended;return`<button type="button" class="cc-choice${u?" recommended":""}" data-cc-answer="${y(e)}" data-cc-label="${y(f.label)}" data-key-idx="${l+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${y(f.label)}</strong><kbd>${l+1}</kbd></span>${u?'<span class="cc-rec">Recommended</span>':""}${f.detail?`<span class="cc-opt-detail">${J(f.detail)}</span>`:""}${f.cost?`<span class="cc-opt-cost">${J(f.cost)}</span>`:""}</button>`}).join("")}</div>`,c=t.href?gt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${y(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${c}</div>
    <h3 class="cc-card-title">${y(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${J(t.why)}</p>`:""}
    ${n}
    ${o}
    ${d}
    ${a}
    ${Zs(e)}
  </article>`}function fo(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((o)=>Boolean(o&&o.trim().toLowerCase()===s))}function Ys(t,e,s="pr"){let n=t.card??t.id,o=t.options??[],a=t.key??Be(t.repo,t.number)??t.id,i=t.url??Us(t.repo,t.number)??t.href,d=t.status?`<span class="cc-state-pill tone-${so(t.tone,ot(t.status))}">${y(t.status)}</span>`:"",c=Qs(t.stack),f=c?`<span class="cc-pill">${y(c)}</span>`:"",l=[];if(t.branch&&t.base)l.push(`<code class="cc-pr-ref">${y(t.branch)} → ${y(t.base)}</code>`);else if(t.base)l.push(`<code class="cc-pr-ref">→ ${y(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)l.push(`<span class="cc-df-count"><b class="add">+${y(t.additions??0)}</b> <b class="del">−${y(t.deletions??0)}</b></span>`);if(t.head)l.push(`<code class="cc-head">${y(t.head.slice(0,7))}</code>`);let u=[];if(t.author)u.push(`<span class="cc-muted">by ${y(t.author)}</span>`);if(t.labels?.length)for(let tt of t.labels)u.push(`<span class="cc-pill">${y(tt)}</span>`);let g=u.length?`<div class="cc-pr-meta">${u.join("")}</div>`:"",m=t.headline??t.title,p=t.headline&&t.title&&t.headline!==t.title&&!fo(t,a)?`<p class="cc-card-why">${y(t.title)}</p>`:"",h=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${J(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${J(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${J(t.lead.downstream)}</p></div>`:""}</div>`:"",r=[];if(t.risk)r.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${ft(t.risk)}</div></div>`);if(t.blocker)r.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${ft(t.blocker)}</div></div>`);let b=r.length?`<div class="cc-pr-alerts">${r.join("")}</div>`:"",k=[],E=ao(t.id,t.checks,k);io(t.review,k);let M=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(M!=null)k.push(`<span class="cc-fact">${y(At(M,"file"))}</span>`);let R=k.length?`<div class="cc-facts">${k.join("")}</div>`:"",A=ro(t,`${s}-${t.id}`),O=co(t,e,`${s}-${t.id}`),x=ho(t),w=po(t),v=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${y(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((tt)=>`<li><code>${y(tt)}</code></li>`).join("")}</ul></details>`:"",C=new Set(t.carried??[]),z=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!C.has(t.askedHead)),F=t.answered?.head,W=Boolean(t.answered&&!t.answered.error&&F&&t.head&&F!==t.head&&!C.has(F)),N=z?`<p class="cc-pr-stale">Asked at <code>${y(t.askedHead.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:W?`<p class="cc-pr-stale">Decided at <code>${y(F.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:"",K=Boolean(t.answered&&!t.answered.error&&!W),V=o.length?`<div class="cc-pr-picks">${o.map((tt)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(tt)?" primary":""}" data-cc-answer="${y(n)}" data-cc-label="${y(tt)}"${t.head?` data-cc-head="${y(t.head)}"`:""}${K?" disabled":""}><span>${y(tt)}</span></button>`}).join("")}</div>`:"",j=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${y(t.answered.label)}</strong>${F?` · <code>${y(F.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${y(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?gt(i,a):y(a)}</span>${d}${f}</div>
      ${l.length?`<div class="cc-pr-top-right">${l.join("")}</div>`:""}
    </div>
    ${g}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${y(m)}</h3>${p}</div>
    ${h}
    ${b}
    ${R}
    ${E}
    ${A}
    ${O}
    ${x}
    ${w}
    ${v}
    ${N}
    ${t.refused?`<p class="cc-error">${y(t.refused)}</p>`:""}
    ${V}
    ${j}
    ${t.card||o.length?Zs(n):""}
  </article>`}function Ve(t){let e=ot(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=St(t.href??`#/item/${encodeURIComponent(t.id)}`),o=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${y(n)}"><span class="cc-dot tone-${e}"></span><span>${J(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${J(t.title)}</span></span>`,a=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${y(t.id)}"><summary>${At(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((d)=>`<li><span class="cc-dot tone-bad"></span><strong>${y(d.role)}</strong><span>${y(d.reason??d.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${y(t.id)}"><summary>Full brief</summary><div class="cc-prose">${ft(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${y(t.id)}">
    <div class="cc-work-row-head">${o}<span class="cc-state-pill tone-${e}">${y(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${y(s)}</p>`:""}
    ${a}
    ${i}
  </div>`}function Xs(t,e,s,n,o,a=null,i){let d=t.items?.length?new Set(t.items):null,c=s.filter((h)=>!d||d.has(h.id)||Boolean(a&&h.card&&d.has(h.card))),f=n.filter((h)=>!d||d.has(h.id)||d.has(h.key??"")||Boolean(a&&h.card&&d.has(h.card))),l=a?c.map((h,r)=>ke(a,`${e}:cards:decision:${h.id}:${r}`,{...h,kind:"decision",card:h.card??h.id,blockKind:"cards"})):c.map(uo),u=a?f.map((h,r)=>ke(a,`${e}:cards:pr:${h.id}:${r}`,{...h,kind:"pr",card:h.card??h.id,blockKind:"cards"})):f.map((h,r)=>Ys(h,i,`${e}:pr:${r}`)),g=new Set([...s.map((h)=>h.id),...n.map((h)=>h.id)]),m=o.filter((h)=>!g.has(h.id)&&(!d||d.has(h.id))).map(Ve),p=[...l,...u,...m];if(!p.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${p.join("")}</div>`}function Ue(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function mo(t,e){let s=t.change??t.key??Be(t.repo,t.number),n=e.find((l)=>s!=null&&(l.id===s||l.key===s)||t.repo!=null&&t.number!=null&&l.repo===t.repo&&l.number===t.number);if(!n&&!Ue(t))return null;let o=n?.repo??t.repo,a=n?.number??t.number,i=n?.key??t.key??Be(o,a)??t.change,d=n?.id??t.id??i??"pr",c=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,f=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:d,key:i,repo:o,number:a,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??d,headline:n?.headline??t.headline,url:n?.url??t.url??Us(o,a),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:c,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:f,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Js(t,e,s,n=null,o){let a=mo(t,s),i=t.change??t.key??Be(t.repo,t.number)??"change";if(n){let d=a?{...a,kind:"pr",card:a.card??a.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return ke(n,`${e}:change:${d.id}`,d)}if(!a)return`<p class="cc-empty">Change ${y(i)} is not in the live rows.</p>`;return Ys(a,o,e)}function tn(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ve).join("")}</div>`}function en(t,e){if(t.steps?.length){let a=new Map(e.map((c)=>[c.id,c])),i=t.steps.map((c)=>{let f=c.items??c.orders??[];if(f.length){let p=f.map((k)=>a.get(k)).filter((k)=>Boolean(k)),h=p.filter((k)=>ot(k.status)==="good").length,r=p.length||f.length,b=p.some((k)=>ot(k.status)==="bad");return{label:c.label,total:r,done:h,bad:b,pct:r?Math.round(h/r*100):0,sub:`${h} of ${r}`,state:void 0}}if(c.total!=null&&c.total>0){let p=c.done!=null?Math.min(c.done,c.total):c.state&&ot(c.state)==="good"?c.total:0,h=c.state?ot(c.state)==="bad":!1;return{label:c.label,total:c.total,done:p,bad:h,pct:Math.round(p/c.total*100),sub:c.text??`${p} of ${c.total}`,state:c.state}}let l=c.state??"todo",u=ot(l),g=u==="good"?1:0,m=u==="good"||u==="bad"?100:u==="working"?50:0;return{label:c.label,total:1,done:g,bad:u==="bad",pct:m,sub:c.text??l,state:l}}),d=i.findIndex((c)=>c.done<c.total);return`<ol class="cc-progress-steps">${i.map((c,f)=>{let l=c.state?ot(c.state):null,u=l==="good"||c.done===c.total&&c.total>0&&!c.bad?"done":c.bad?"bad":l==="working"?"now":l==="warn"?"warn":l==="todo"?"todo":l==="plain"?"muted":!c.state&&f===d?"now":"",g=c.state?` data-state="${y(c.state)}"`:"";return`<li class="${u}"${g}><i style="--done:${c.pct}%"></i><strong>${J(c.label)}</strong><small>${J(c.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((a)=>t.items.includes(a.id)):e,n=s.filter((a)=>ot(a.status)==="good").length,o=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${o.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ve).join("")}</div>
  </div>`}function sn(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((d,c)=>{let f=d.state?ot(d.state):"plain",l=d.state==="skipped"||d.state==="stopped"?" inactive":"",u=d.state?` data-state="${y(d.state)}"`:"",g=d.state?`<span class="cc-state-pill tone-${f}">${y(d.state)}</span>`:"",m=d.text?`<div class="cc-prose">${ft(d.text)}</div>`:"",p=d.image?`<div class="cc-howto-media">${de(d.image,`${s}-step-${c}`)}</div>`:"";return`<li class="cc-howto-step tone-${f}${l}"${u}><span class="cc-howto-num tone-${f}" aria-hidden="true">${c+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${J(d.label)}</strong>${g}</div>${m}${p}</div></li>`}).join("")}</ol>`;let o=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let c=(i.items??i.orders??[]).map((m)=>o.get(m)??{id:m,title:m,status:"working"}),f=c.filter((m)=>ot(m.status)==="good").length,l=c.length?Math.round(f/c.length*100):0,u=f===c.length&&c.length>0?"good":c.some((m)=>ot(m.status)==="bad")?"bad":f>0?"warn":"plain",g=c.map((m)=>{let p=ot(m.status),h=m.href??`#/item/${encodeURIComponent(m.id)}`;return`<li>${gt(h,m.title)}<span class="cc-state-pill tone-${p}">${y(m.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${u}"><div class="cc-path-head"><strong>${y(i.label)}</strong><span>${f} of ${c.length} done</span><i style="--done:${l}%"></i></div><ul>${g}</ul></li>`}).join("")}</ol>`}var go={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},bo={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},wo=/^(\d{4})-(\d{2})-(\d{2})$/;function on(t){if(typeof t!=="string")return null;let e=t.trim().match(wo);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function xo(t,e,s){let n=on(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let o=xt(t);if(o==null)return String(t);if(e)return`${new Date(o).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${Ot(o)}`;return Ot(o)}function an(t,e){let n=(!e.length&&t.events?.length?t.events.map((f,l)=>({id:`ev-${l}`,at:f.at,kind:f.kind??"",text:f.text,detail:f.detail,tone:f.tone,url:f.url,href:f.href})):e.map((f)=>({id:f.id,at:f.at,kind:f.kind,text:f.text,detail:f.detail,tone:void 0,url:f.url,href:f.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let o=new Set,a=new Set;for(let f of n){let l=on(f.at);if(l!=null){let g=new Date(l);o.add(`${g.getUTCFullYear()}-${g.getUTCMonth()}-${g.getUTCDate()}`),a.add(g.getUTCFullYear());continue}let u=xt(f.at);if(u!=null){let g=new Date(u);o.add(`${g.getFullYear()}-${g.getMonth()}-${g.getDate()}`),a.add(g.getFullYear())}}let i=o.size>1,d=a.size>1;return`<ol class="cc-timeline">${n.map((f,l)=>{let u=f.id??`${f.at}:${f.kind}:${l}`,g=f.kind?go[f.kind]??f.kind:"",m=St(f.href??f.url),p=m?gt(m,f.text):J(f.text),h=f.tone?` class="tone-${y(f.tone)}"`:"",r=g?`<strong>${y(g)}</strong> `:"",b=f.detail?`<span class="cc-muted">${J(f.detail)}</span> `:"";return`<li data-key="mom-${y(u)}"${h}><time>${y(xo(f.at,i,d))}</time><p>${r}${b}${p}</p></li>`}).join("")}</ol>`}function Ze(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,o=s.mine?" mine":s.bot?" bot":"",a=s.url?` ${gt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Ze(e.get(s.id)??[],e);return`<div class="cc-df-note${o}"><strong>${y(n)}</strong>${a}<div class="cc-prose">${ft(s.body)}</div>${i}</div>`}).join("")}function ko(t,e,s,n){let o=e.filter((l)=>l.path===t.path&&!l.reply_to),a=new Map;for(let l of o)if(l.line!=null){let u=`${l.side??"RIGHT"}:${l.line}`,g=a.get(u)??[];g.push(l),a.set(u,g)}let i=o.filter((l)=>l.line==null),d=o.some((l)=>l.bot||l.mine),c=bo[t.status??"modified"]??t.status??"",f=(t.hunks??[]).map((l)=>{let u=l.lines.map((g)=>{let m=[...g.new!=null?a.get(`RIGHT:${g.new}`)??[]:[],...g.old!=null?a.get(`LEFT:${g.old}`)??[]:[]],p=g.kind==="add"?"+":g.kind==="del"?"−":" ",h=m.length?`<tr class="cc-df-notes"><td colspan="3">${Ze(m,s)}</td></tr>`:"";return`<tr class="cc-df-${y(g.kind)}"><td class="cc-df-n">${y(g.old??"")}</td><td class="cc-df-n">${y(g.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${p}</span>${y(g.text)}</td></tr>${h}`}).join("");return`<div class="cc-df-hunk">${l.why?`<p class="cc-df-why"><strong>Why:</strong> ${J(l.why)}</p>`:""}<div class="cc-df-sec">Line ${y(l.new)}${l.section?` · ${y(l.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${u}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${y(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${c?`<em>${y(c)}</em> `:""}${y(t.path)}${t.was?` <small>from ${y(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${y(t.added)}</b> <b class="del">−${y(t.removed)}</b>${o.length?` <span class="cc-pill${d?" warn":""}">${At(o.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Ze(i,s)}</div>`:""}
    ${f||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function rn(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let o=n.comments??[],a=new Map;for(let m of o){if(!m.reply_to)continue;let p=a.get(m.reply_to)??[];p.push(m),a.set(m.reply_to,p)}let i=n.files.reduce((m,p)=>m+(Number(p.added)||0),0),d=n.files.reduce((m,p)=>m+(Number(p.removed)||0),0),c=Number(n.more)||0,f=n.files.findIndex((m)=>o.some((p)=>p.path===m.path)),l=f>=0?f:0,u=`<div class="cc-df-head">${n.title?`<strong>${y(n.title)}</strong>`:""}<span>${At(n.files.length+c,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${d}</b></span></div>`,g=n.files.map((m,p)=>ko(m,o,a,p===l)).join("");return`<div class="cc-df" data-key="diff-${y(n.id)}">${u}${g}${c?`<p class="cc-muted">${At(c,"more file")} not shown.</p>`:""}</div>`}).join("")}var nn=96,Qe=1200,yo={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},vo=["path","file_path","command","pattern","query","url","prompt","title"];function ye(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=nn)return e;return`${e.slice(0,nn-1)}…`}function $o(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function Mo(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function So(t){if(t.description?.trim())return ye(t.description);let e=$o(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return ye(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let c of vo){let f=e[c];if(typeof f==="string"&&f.trim()){n=f.trim();break}}let o=Mo(t.tool),a=yo[o],i=n?ye(n):"";if(a)return i?`${a[0]} ${i}`:a[1];let d=o?`${o[0].toUpperCase()}${o.slice(1)}`:t.tool;return i?`${d}: ${i}`:d}function Lo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return ye(s);return t.reason?ye(t.reason):""}function Eo(t){if(t.length<=Qe)return t;return`${t.slice(0,Qe)}
… (${t.length-Qe} more chars truncated)`}function Ro(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Vt(t)}function To(t){let e=t.at!=null?Ot(t.at):"",s=t.duration_ms!=null?Ro(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Co(t,e){let s=t.run?e.find((o)=>o.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function cn(t,e,s,n,o){let a=Co(t,e);if(!a)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=ot(a.status),d=xt(a.started),c=xt(a.finished),f=i==="working",l=d!=null&&(c!=null||f)?Vt((c??s)-d):null,u=a.role.toLowerCase()==="job",g;if(a.result&&u){let x=Lo(a),w=a.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,v=x&&x.toLowerCase()!==a.status.toLowerCase()?`<span>${y(x)}</span>`:"";g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(a.status)}</strong>${v}</p><details class="cc-fold-inline cc-run-output" data-key="output-${y(a.id)}"><summary>Output <span class="cc-pill">${At(w,"line")}</span></summary><pre class="cc-pre"><code>${y(a.result)}</code></pre></details></section>`}else if(a.result)g=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${y(a.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${ft(a.result)}</div></details></section>`;else g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(a.status)}</strong>${a.progress||a.reason?`<span>${y(a.progress??a.reason)}</span>`:""}</p></section>`;let m=a.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${a.produced.map((x,w)=>{let v=St(x.href),C=St(x.url),z=v??C,F=z?gt(z,x.title):`<strong>${y(x.title)}</strong>`,W=C?Ce(C):"",N=C&&(v||W&&W!==x.title)?gt(C,W,"cc-subtle-link"):"",K=x.body?`<details class="cc-fold-inline" data-key="prod-${y(a.id)}-${w}"><summary>Read record</summary><div class="cc-prose">${ft(x.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${y(a.id)}-${w}"><div class="cc-produced-head">${x.kind?`<span class="cc-pill">${y(x.kind)}</span>`:""}${F}${N}${x.path?`<code class="cc-path-code">${y(x.path)}</code>`:""}</div>${K}</div>`}).join("")}</div></section>`:"",p=n.get(a.id),h=p&&(p.status==="loaded"||p.steps.length>0)?p.steps:a.steps,r=Boolean(h?.length||p||a.has_steps===!0||a.step_count!=null&&a.step_count>0||o&&a.has_steps!==!1),b="";if(r){let x=p?.status==="loaded"||Boolean(a.steps?.length)?"1":p?.status==="loading"?"loading":"0",w=h?.length??(a.step_count!=null?Number(a.step_count)||0:void 0),v;if(p?.status==="error"&&!p.steps.length)v=`<p class="cc-error">${y(p.error??"Failed to load tool calls.")}</p>`;else if(p?.status==="loading"&&!p.steps.length)v='<p class="cc-muted">Loading tool calls…</p>';else if(h!=null)if(!h.length)v=f?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let z=h.map((N,K)=>{let V=N.ok!==!1,j=So(N),tt=To(N),kt=V?"":'<span class="cc-step-status tone-bad">failed</span>',Lt=`<span class="cc-dot tone-${V?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${y(j)}</span>${kt}${tt?`<span class="cc-step-meta">${y(tt)}</span>`:""}`,yt=`rstep-${y(a.id)}-${y(N.id??String(K))}`;if(N.input||N.output){let at=N.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${y(N.input)}</code></pre></div>`:"",st=N.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${y(Eo(N.output))}</code></pre></div>`:"";return`<li data-key="${yt}"><details><summary>${Lt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${y(N.tool)}</code></div>${at}${st}</div></details></li>`}return`<li class="cc-step-plain" data-key="${yt}">${Lt}</li>`}).join(""),F=p?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':p?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${y(a.id)}" data-after="${y(p.next)}">Load more calls</button></div>`:"",W=p?.status==="error"?`<p class="cc-error">${y(p.error??"Failed to load more tool calls.")}</p>`:"";v=`<ol class="cc-run-steps">${z}</ol>${F}${W}`}else v='<p class="cc-muted">Open to load tool calls.</p>';let C=w!=null&&(h!=null||w>0)?` <span class="cc-pill">${p?.next!=null?`First ${At(w,"call")}`:At(w,"call")}</span>`:"";b=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${y(a.id)}" data-cc-steps-run="${y(a.id)}" data-cc-steps-loaded="${x}"${f?' data-cc-steps-live="1"':""}><summary>What it did${C}</summary>${v}</details></section>`}let k=[];if(a.dollars!=null)k.push(["Spend",be(a.dollars)]);if(a.model)k.push(["Model",a.model]);if(l)k.push(["Duration",l]);if(a.host)k.push(["Host",a.host]);if(a.about)k.push(["For",a.about]);let E=a.tokens?Object.entries(a.tokens):[],M=[];if(a.attach)M.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${y(a.attach)}</code></pre></div>`);if(E.length)M.push(`<dl class="cc-facts-grid">${E.map(([x,w])=>`<div class="cc-fact-box"><dt>${y(`${x} tokens`)}</dt><dd>${y(Number(w).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let R=M.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${y(a.id)}"><summary>Details</summary><div class="cc-run-details-body">${M.join("")}</div></details>`:"",A=k.length||R?`<section class="cc-run-section" data-run-section="facts">${k.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${k.map(([x,w])=>`<div class="cc-fact-box"><dt>${y(x)}</dt><dd>${y(w)}</dd></div>`).join("")}</dl>`:""}${R}</section>`:"",O=a.title&&a.title!==t.title?a.title:"";return`<div class="cc-run" data-key="run-${y(a.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${y(a.status)}</span><strong>${y(a.role)}</strong>${O?`<span class="cc-muted">${y(O)}</span>`:""}</div>
    ${g}
    ${m}
    ${b}
    ${A}
  </div>`}function Ae(t,e){return t.id??`${t.kind}-${e}-${ee(t.title??t.kind)}`}function Xe(t,e,s){let n=s?t[s]:void 0,o=e?t[e]:void 0,a=t.all,i={};for(let d of[a,o,n]){if(!d)continue;for(let[c,f]of Object.entries(d))if(f!==void 0)i[c]=f}return i}function Bo(t){return`<section class="cc-glance tone-${y(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${y(t.tone)}" aria-hidden="true"></span><strong>${y(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${J(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${J(t.next)}</strong>${t.why?`<span class="cc-glance-why">${J(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function Ao(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${y(e)}" data-preserve data-cc-arch-key="${y(e)}"></div>`}function Oo(t,e,s){let n=(e.decisions??[]).find((o)=>o.card===s||o.id===s);if(n)return n;for(let o of Object.values(t)){let a=o.decisions?.find((i)=>i.card===s||i.id===s);if(a)return a}return}function zo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((o)=>o.id===e||o.key===e);if(n)return n}return}function jo(t,e,s,n){let o="scope"in t?t.scope:void 0,a=Xe(n.rows,o,t.id);switch(t.kind){case"text":return Bs(t);case"story":return As(t,e,n.storySteps.get(e)??0);case"callout":return Os(t);case"risk":return zs(t);case"compare":return js(t);case"before_after":return Ws(t,e);case"table":return Hs(t);case"options":{if(n.hostedCards){let i=t.card?Oo(n.rows,a,t.card):void 0,d=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return ke(n.hostedCards,`${e}:options:${d.id}:${s}`,d)}return Ps(t)}case"status":return Fs(t);case"change":{let i=a.prs??[],d=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),c=n.hostedCards&&d&&!i.some((f)=>f.id===d||f.key===d)?zo(n.rows,d):void 0;return Js(t,`${e}:${s}`,c?[...i,c]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return Rs(t,`${e}:${s}`);case"image":return Ts(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${Ao(n,`${e}:${s}`,t.arch)}${i}</figure>`;let d=t.format??"mermaid";return n.visualMounts?.push({key:e,format:d,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${y(d)}" data-cc-visual-key="${y(e)}">${se(t.source??"",d)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${y(e)}">${Es(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${J(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${se(t.source,t.language??"")}${i}</figure>`}case"diff":return rn(t,a.diffs??[]);case"tasks":{let i=t.items?.length?(a.tasks??[]).filter((d)=>t.items.includes(d.id)):a.tasks??[];return qs(t,i,n.now)}case"cards":return Xs(t,`${e}:${s}`,a.decisions??[],a.prs??[],a.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return tn(t,a.items??[]);case"progress":return en(t,a.items??[]);case"path":return sn(t,a.items??[],`${e}:${s}`);case"timeline":return an(t,a.moments??[]);case"run":return cn(t,a.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${y(e)}" data-preserve data-cc-custom-key="${y(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${y(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${y(e)}"></iframe></div>`}default:return""}}function Ye(t,e,s,n,o=!1){let a=jo(t,e,s,n),i=y(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${a}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(o)return`<div class="cc-tab-inner cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${a}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${a}</section>`}let d=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,c=t.kind==="change"&&Ue(t),f=!o&&!c&&t.title?`<h2 class="cc-block-title">${y(t.title)}</h2>`:"",l=!o&&d?`<p class="cc-block-intro">${J(t.text)}</p>`:"",u=`${f}${l}${a}`;if(o)return`<div class="cc-tab-inner" data-key="${y(e)}" data-cc-block="${i}">${u}</div>`;return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${u}</section>`}function Wo(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((o)=>o.b.kind==="change"?o.b.repo:void 0).filter((o)=>Boolean(o)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function ln(t,e){let s=[],n=new Set;for(let o=0;o<t.blocks.length;o++){let a=t.blocks[o],i=Ae(a,o);if(a.group){if(n.has(a.group))continue;n.add(a.group);let d=a.group,c=t.blocks.map((m,p)=>({b:m,idx:p,key:Ae(m,p)})).filter((m)=>m.b.group===d),f=`grp-${ee(d)}`,l=Math.min(e.groupTabs.get(f)??0,c.length-1),u=c[l],g=c.map((m,p)=>{let h=Wo(m.b,c);return`<button type="button" role="tab" aria-selected="${p===l}" class="cc-tab${p===l?" on":""}" data-cc-tab="${y(f)}" data-index="${p}">${y(h)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${y(f)}" data-cc-group-key="${y(f)}" data-cc-group-len="${c.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${y(d)}</h2><div class="cc-tablist" role="tablist">${g}</div></div><div class="cc-tabpanel" role="tabpanel">${Ye(u.b,u.key,u.idx,e,!0)}</div></section>`);continue}if(a.fold){let d=a.title||a.kind.replace(/_/g," "),c=a.text&&a.kind!=="text"&&a.kind!=="callout"&&a.kind!=="risk"&&a.kind!=="status"?`<span>${y(a.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${y(i)}"><summary><strong>${y(d)}</strong>${c}</summary><div class="cc-fold-body">${Ye(a,i,o,e,!0)}</div></details>`);continue}s.push(Ye(a,i,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${y(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${J(t.summary)}</p>`:""}
    </header>
    ${t.glance?Bo(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Ho(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let o=0;o<s.length;o++){let a=s[o].id;if(a)n.set(a,o)}for(let o of e){let a=o.id?n.get(o.id):void 0;if(a!=null)s[a]=o;else{if(o.id)n.set(o.id,s.length);s.push(o)}}return s}var dn="[data-cc-arch-key], [data-smap], .smap, dialog.smap-dialog";class Je extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=Ms,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#K(e)),this.#t.addEventListener("input",(e)=>this.#V(e)),this.#t.addEventListener("submit",(e)=>this.#Q(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#G(e),!0),this.addEventListener("keydown",(e)=>this.#Y(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,o]of Object.entries(t))s[n]={...s[n]??{},...o};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},o=ln(this.#s,n);if(ys(this.#h,o),this.#q(),this.#j(),this.#O(),this.#H(t),this.#W(e),this.#D(),this.#b)this.#F(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#W(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let o=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!o)continue;let a=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===o){if(o.dataset.archState=i.ready?"ready":"loading",i.digest!==a)i.digest=a,i.handle.update(n);continue}if(i)i.handle.destroy();o.dataset.archState="loading";let d=bs(o,n,{compact:!1}),c={host:o,handle:d,digest:a,ready:!1};this.#i.set(s,c),d.ready.then(()=>{if(this.#i.get(s)?.handle===d)c.ready=!0,o.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#H(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,o]of this.#d)if(!s.has(n))o.el.remove(),this.#d.delete(n);for(let{slotName:n,card:o}of t){let a=JSON.stringify(o),i=this.#d.get(n);if(i&&i.digest===a&&i.renderer===e)continue;let d=i?.el??document.createElement("div");if(d.className="cc-card-host",d.slot=n,d.dataset.ccCardHost=o.card??o.id,!i)this.appendChild(d);d.replaceChildren(),this.#d.set(n,{el:d,digest:a,renderer:e}),e(o,d)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#O());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),o=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,a=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",o>0)if(o>a*1.45){let i=Math.round(Math.min(o,Math.max(a*1.15,o*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(o)}px`}#O(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#P(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let o=t.querySelector(":scope > figcaption"),a=Array.from(t.childNodes).filter((d)=>d!==o);if(!a.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let d of a)n.appendChild(d);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),o)t.insertBefore(s,o);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#F(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:o}of t){let a=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!a)continue;a.dataset.ccVisualState="loading",Promise.resolve(e(a,n,o)).then(()=>{if(a.isConnected)this.#P(a)}).catch(()=>{}).finally(()=>{if(a.isConnected)a.dataset.ccVisualState="ready"})}}#D(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Ae(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let o=ee(`${s.html??""}
${s.css??""}
${s.code??""}`),a=this.#l.get(e);if(!a||a.iframe!==n||a.digest!==o){let i={iframe:n,block:s,key:e,digest:o,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=$s(e,s)}else if(a.block=s,a.ready)this.#z(a)}}#z(t){let e=t.block.scope??"all",s=Xe(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#z(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let o=Array.isArray(e.picks)?e.picks.filter((a)=>typeof a?.card==="string"&&typeof a?.label==="string"):[];if(o.length)this.#n("cc-answers",{picks:o,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let o=St(e.route);if(o)this.#n("cc-open",{route:o,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let o=e.closest("[data-cc-step]");if(o?.dataset.ccStep&&o.dataset.index!=null){this.#c.set(o.dataset.ccStep,Number(o.dataset.index)),this.#e();return}let a=e.closest("[data-cc-tab]");if(a?.dataset.ccTab&&a.dataset.index!=null){this.#x.set(a.dataset.ccTab,Number(a.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let d=e.closest("[data-cc-seek]");if(d?.dataset.ccSeek&&d.dataset.ccAt!=null){let f=d.dataset.ccSeek,l=Number(d.dataset.ccAt),u=this.#t.querySelector(`video[data-cc-video="${CSS.escape(f)}"]`);if(u&&Number.isFinite(l))u.currentTime=l,this.#L(f,l);return}let c=e.closest("[data-cc-zoom-src]");if(c?.dataset.ccZoomSrc){let f=ce(c.dataset.ccZoomSrc);if(f){let l=c.dataset.ccZoomAlt??"",u=c.dataset.ccZoomCaption||l;this.#_(f,l,u)}return}}#_(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(d)=>{if(d.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let o=document.createElement("figure");o.className="cc-lightbox-figure";let a=document.createElement("img");if(a.className="cc-lightbox-img",a.src=t,a.alt=e,o.append(a),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,o.append(i)}this.#r.replaceChildren(n,o),this.#r.showModal()}#G(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#q(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),o=0;for(let a=0;a<n.length;a++)if(Number(n[a].dataset.ccAt??0)<=e+0.05)o=a;for(let a=0;a<n.length;a++){let i=a===o;n[a].classList.toggle("on",i),n[a].setAttribute("aria-pressed",String(i))}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let o=s.dataset.ccStepsLive==="1";if(o)t.add(n);let a=this.#k.has(n);if(!s.open||!o&&!a)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let o=this.#w;if(!o)return;let a=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:a}),this.#e();Promise.resolve().then(()=>o(t,e)).then((d)=>{if(this.#p.get(t)!==i)return;let c=Array.isArray(d)?{steps:d}:d;this.#a.set(t,{status:"loaded",steps:Ho(a,c.steps),next:c.next}),this.#e()}).catch((d)=>{if(this.#p.get(t)!==i)return;let c=d instanceof Error?d.message:String(d);this.#a.set(t,{status:"error",steps:a,error:c}),this.#e()})}#Q(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Z(t){if(this.#t.querySelector("dialog.smap-dialog[open]")||this.querySelector("dialog.smap-dialog[open]"))return!0;for(let s of t){if(s===this)break;if(s instanceof Element&&s.matches(dn))return!0}let e=this.#t.activeElement;if(!e&&document.activeElement&&document.activeElement!==this&&this.contains(document.activeElement))e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return Boolean(e?.closest(dn))}#Y(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;let e=t.composedPath();if(e.some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=Number(s.dataset.ccStoryLen??0),a=this.#c.get(n)??0;if(a<o-1)t.preventDefault(),this.#c.set(n,a+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=this.#c.get(n)??0;if(o>0)t.preventDefault(),this.#c.set(n,o-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,o=Number(s.dataset.ccGroupLen??0);if(o>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+o)%o;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){if(this.#Z(e))return;let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function hn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,Je)}hn();export{hn as defineCcPage,Je as CcPage};
