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
`,ls={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},fn={...ls,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ds={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:12.5,weight:650,lh:15,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:12,weight:700,lh:15,sans:!0},tag:{size:11,weight:700,lh:13,sans:!0},lane:{size:11.5,weight:650,lh:14,sans:!0},disc:{size:12,weight:700,lh:15,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},mn={...ds,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},ns={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},gn={sketch:{ty:ls,glimpse:fn,ly:ns,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ds,glimpse:mn,ly:{...ns,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var bn={main:0,background:1,control:2},ze=["Main path","Background","Control"],wn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},xn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},os={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},kn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},as=new Set(["service","worker","app"]),pe=new Set(["store","log"]),yn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},Me={ok:"✓",fail:"✗",warn:"!",info:""},vn={ok:"ok",fail:"fail",pending:"wait"},dt=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),bt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},ue=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),Mt=(t,e,s)=>Math.max(e,Math.min(s,t)),it=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),Se=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),ae=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),$n=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),Le=null,Ee=new Map,ct=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Ee.has(s))Le=Le||document.createElement("canvas").getContext("2d"),Le.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Ee.set(s,Le.measureText(t).width);return Ee.get(s)},Mn=(t,e,s)=>{if(ct(t,s)<=e)return[t];let n=[],o="";for(let a of t.split(/(?<=[/_.:-])/))for(let i of ct(a,s)>e?[...a]:[a])if(o&&ct(o+i,s)>e)n.push(o),o=i;else o+=i;if(o)n.push(o);return n},lt=(t,e,s)=>{let n=[],o="";for(let a of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>Mn(i,e,s))){let i=o?`${o} ${a}`:a;if(!o||ct(i,s)<=e)o=i;else n.push(o),o=a}if(o)n.push(o);return n},Sn=(t,e,s,n=!1)=>{let o=lt(t,e,s),a=e;if(!n&&o.length>2){let d=lt(t,e*1.3,s);if(d.length<o.length)o=d,a=e*1.3}if(o.length<2)return o;let i=Math.min(a,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((d)=>ct(d,s)))),c=a;while(c-i>2){let d=(i+c)/2;if(lt(t,d,s).length<=o.length)c=d;else i=d}return lt(t,c,s)},hs=0,We=new Set,fe=!1,je=()=>fe||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,is=!1,Ln=()=>{if(is)return;is=!0;let t=()=>{for(let e of We)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{fe=!0,t()}),addEventListener("afterprint",()=>{fe=!1,t()})},He=null,En=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},Rn=()=>{if(!He){let t=En().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));He=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Ee.clear(),hs+=1})}return He},Tn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=un,(s?e:document.head).append(n)},Cn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Bn=()=>{let t=(n,o)=>{let a=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",o.fill||"none"),i.setAttribute("stroke",o.stroke||"#000"),i.setAttribute("stroke-width",o.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),o.strokeLineDash)i.setAttribute("stroke-dasharray",o.strokeLineDash.join(" "));return a.append(i),a},e=(n,o)=>`M ${n.map(([a,i])=>`${a} ${i}`).join(" L ")}${o?" Z":""}`,s=(n,o,a,i)=>`M ${n-a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n+a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n-a/2} ${o} Z`;return{line:(n,o,a,i,c)=>t(`M ${n} ${o} L ${a} ${i}`,c),linearPath:(n,o)=>t(e(n,!1),o),polygon:(n,o)=>t(e(n,!0),o),path:(n,o)=>t(n,o),circle:(n,o,a,i)=>t(s(n,o,a,a),i),ellipse:(n,o,a,i,c)=>t(s(n,o,a,i),c),rectangle:(n,o,a,i,c)=>{let d=Math.max(0,Math.min(8,a/4,i/4));return t(`M ${n+d} ${o} H ${n+a-d} Q ${n+a} ${o} ${n+a} ${o+d} V ${o+i-d} Q ${n+a} ${o+i} ${n+a-d} ${o+i} H ${n+d} Q ${n} ${o+i} ${n} ${o+i-d} V ${o+d} Q ${n} ${o} ${n+d} ${o} Z`,c)}}};function rs(t,e,s,n){let o=Object.entries(t),a=n||[],i=(u,m,p,h,b,y)=>{let L=Math.min(u,p),S=Math.max(u,p),C=Math.min(m,h),B=Math.max(m,h);return S>b.x-y&&L<b.x+b.w+y&&B>b.y-y&&C<b.y+b.h+y},c=(u,m,p)=>{for(let h=0;h<u.length-1;h++){let[b,y]=u[h],[L,S]=u[h+1];for(let[C,B]of o){if(C===m&&h===0||C===p&&h===u.length-2)continue;if(i(b,y,L,S,B,7))return!0}}return!1},d=(u)=>u.slice(1).reduce((m,p,h)=>m+Math.abs(p[0]-u[h][0])+Math.abs(p[1]-u[h][1]),0),f=(u,m)=>{let p=0;for(let h=0;h<u.length-1;h++){let[b,y]=u[h],[L,S]=u[h+1];for(let C of m)for(let B=0;B<C.length-1;B++){let[A,w]=C[B],[x,$]=C[B+1],T=y===S;if(T===(w===$)){if(T&&Math.abs(y-w)<6&&Math.min(b,L)<Math.max(A,x)&&Math.min(A,x)<Math.max(b,L))p+=2;if(!T&&Math.abs(b-A)<6&&Math.min(y,S)<Math.max(w,$)&&Math.min(w,$)<Math.max(y,S))p+=2;continue}let[F,H,_]=T?[b,L,y]:[A,x,w],[G,U,P]=T?[A,w,$]:[b,y,S];if(G>Math.min(F,H)&&G<Math.max(F,H)&&_>Math.min(U,P)&&_<Math.max(U,P))p+=1}}return p},l=(u,m)=>{let p=t[u],h=t[m],b=[],y=p.x+p.w/2,L=p.y+p.h/2,S=h.x+h.w/2,C=h.y+h.h/2,B=Math.max(p.y,h.y),A=Math.min(p.y+p.h,h.y+h.h);if(A-B>=22){let P=(B+A)/2;if(p.x+p.w<=h.x)b.push({pts:[[p.x+p.w,P],[h.x,P]],straight:!0});else if(h.x+h.w<=p.x)b.push({pts:[[p.x,P],[h.x+h.w,P]],straight:!0})}let w=Math.max(p.x,h.x),x=Math.min(p.x+p.w,h.x+h.w);if(x-w>=22){let P=(w+x)/2;if(p.y+p.h<=h.y)b.push({pts:[[P,p.y+p.h],[P,h.y]],straight:!0});else if(h.y+h.h<=p.y)b.push({pts:[[P,p.y],[P,h.y+h.h]],straight:!0})}let $=Mt(C,p.y+14,p.y+p.h-14),T=Mt(L,h.y+14,h.y+h.h-14),z=Mt(S,p.x+14,p.x+p.w-14),F=Mt(y,h.x+14,h.x+h.w-14),H=(P,X)=>X>P.x+P.w?P.x+P.w:P.x,_=(P,X)=>X>P.y+P.h?P.y+P.h:P.y,G=(P,X)=>X>=P.x+P.w||X<=P.x,U=(P,X)=>X>=P.y+P.h||X<=P.y;if(U(h,$)&&G(p,F))b.push({pts:[[H(p,F),$],[F,$],[F,_(h,$)]]});if(G(h,z)&&U(p,T))b.push({pts:[[z,_(p,T)],[z,T],[H(h,z),T]]});for(let P of e){if(!G(p,P)||!G(h,P))continue;if(Math.abs($-T)<1)b.push({pts:[[H(p,P),$],[H(h,P),T]],straight:!0,via:!0});else b.push({pts:[[H(p,P),$],[P,$],[P,T],[H(h,P),T]],gut:["v",P]})}for(let P of s){if(!U(p,P)||!U(h,P))continue;if(Math.abs(z-F)<1)continue;b.push({pts:[[z,_(p,P)],[z,P],[F,P],[F,_(h,P)]],gut:["h",P]})}return b},r=(u,m,p)=>{let h=0;for(let b=0;b<u.length-1;b++){let[y,L]=u[b],[S,C]=u[b+1];for(let[B,A]of o){if(B===m&&b===0||B===p&&b===u.length-2)continue;if(i(y,L,S,C,A,7))h+=1}}return h},g=(u,m)=>{let p=t[u],h=t[m],b=p.y+p.h/2,y=h.y+h.h/2,L=p.x+p.w/2,S=h.x+h.w/2,C=($,T)=>T>=$.x+$.w||T<=$.x,B=($,T)=>T>=$.y+$.h||T<=$.y,A=($,T)=>T>$.x+$.w?$.x+$.w:$.x,w=($,T)=>T>$.y+$.h?$.y+$.h:$.y,x=[];for(let $ of s){for(let T of e){if(!C(p,T))continue;for(let z of e){if(!C(h,z))continue;x.push({pts:[[A(p,T),b],[T,b],[T,$],[z,$],[z,y],[A(h,z),y]]})}if(B(h,$))x.push({pts:[[A(p,T),b],[T,b],[T,$],[S,$],[S,w(h,$)]]})}if(B(p,$)){for(let T of e)if(C(h,T))x.push({pts:[[L,w(p,$)],[L,$],[T,$],[T,y],[A(h,T),y]]})}}return x.map(($)=>({...$,pts:$.pts.filter((T,z,F)=>z===0||T[0]!==F[z-1][0]||T[1]!==F[z-1][1])}))};return(u,m,p,h=null)=>{let b=null,y=(L)=>d(L.pts)+(L.pts.length-2)*48+f(L.pts,p)*36+a.reduce((S,C)=>S+L.pts.slice(1).filter((B,A)=>i(L.pts[A][0],L.pts[A][1],B[0],B[1],C,2)).length,0)*400+(h!=null&&L.gut?.[0]==="v"&&Math.abs(L.gut[1]-h)>1?200:0);for(let L of[...l(u,m),...g(u,m)]){if(L.via)continue;if(c(L.pts,u,m))continue;let S=y(L);if(!b||S<b.score)b={...L,score:S}}if(b)return b;for(let L of[...l(u,m),...g(u,m)]){if(L.via)continue;let S=r(L.pts,u,m)*2000+y(L);if(!b||S<b.score)b={...L,score:S,loose:!0}}return b}}function cs(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[o,a]=s.gut,[i,c]=[s.pts[n],s.pts[n+1]],d=o==="v"?Math.min(i[1],c[1]):Math.min(i[0],c[0]),f=o==="v"?Math.max(i[1],c[1]):Math.max(i[0],c[0]),l=`${o}${Math.round(a)}`;if(!e.has(l))e.set(l,[]);e.get(l).push({r:s,kind:o,lo:d,hi:f})});for(let s of e.values()){let n=[];for(let o of s){let a=0;for(let c of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((d)=>d.off===c&&d.lo<o.hi+14&&o.lo<d.hi+14)){a=c;break}n.push({off:a,lo:o.lo,hi:o.hi});let i=o.kind==="v"?0:1;o.r.pts[1][i]+=a,o.r.pts[2][i]+=a}}}function Pe(t,e=null,s=!1){let n=t.map((p)=>({...p})),o=[],a=(p)=>e?Math.max(0,e.x0-p.x)+Math.max(0,p.x+p.w-e.x1):0,i=s?60:8,c=(p,[[h,b],[y,L]])=>{let S=Math.ceil(Math.hypot(y-h,L-b)/3);for(let C=0;C<=S;C++){let B=h+(y-h)*C/S,A=b+(L-b)*C/S;if(B>p.x&&B<p.x+p.w&&A>p.y&&A<p.y+p.h)return!0}return!1},d=(p)=>n.every((h)=>!(p.x<h.x+h.w&&h.x<p.x+p.w&&p.y<h.y+h.h&&h.y<p.y+p.h))&&!o.some((h)=>c(p,h)),f=(p,h)=>{for(let b=0;b<p.length-1;b++){let[y,L]=p[b],[S,C]=p[b+1];if(Math.max(y,S)>h.x&&Math.min(y,S)<h.x+h.w&&Math.max(L,C)>h.y&&Math.min(L,C)<h.y+h.h)return!0}return!1},l=(p,h,b)=>[[Mt(h,p.x,p.x+p.w),Mt(b,p.y,p.y+p.h)],[h,b]],r=(p,[h,b],[y,L])=>{let S=(y-h)**2+(L-b)**2,C=S?Mt(((p.x+p.w/2-h)*(y-h)+(p.y+p.h/2-b)*(L-b))/S,0.15,0.85):0.5;return l(p,h+(y-h)*C,b+(L-b)*C)},g=([[p,h],[b,y]])=>{let L=Math.ceil(Math.hypot(b-p,y-h)/4);for(let S=1;S<L;S++){let C=p+(b-p)*S/L,B=h+(y-h)*S/L;if(n.some((A)=>C>A.x&&C<A.x+A.w&&B>A.y&&B<A.y+A.h))return!0}return!1},u=(p,h,b,y,L,S,C,B)=>{let A=null;for(let w=30;w<=(S||520);w+=14){let x=null;for(let $=0;$<24;$++){let T=$/24*Math.PI*2,z={x:h+Math.cos(T)*w-p.w/2,y:b+Math.sin(T)*w-p.h/2,w:p.w,h:p.h};if(!d(z))continue;let F=y.filter((P)=>f(P,z)).length,H=C?C(z):null;if(L&&(L==="clear"&&F||!H))continue;let _=H?y.filter((P)=>P!==B&&f(P,{x:Math.min(H[0][0],H[1][0]),y:Math.min(H[0][1],H[1][1]),w:Math.max(1,Math.abs(H[1][0]-H[0][0])),h:Math.max(1,Math.abs(H[1][1]-H[0][1]))})).length:0,G=a(z),U=F*4000+G*i+_*14+w*0.4;if(!x||U<x.score)x={r:z,cost:F,ox:G,lc:_,score:U}}if(x){if(!A||x.score<A.score)A=x;if(!x.cost&&!x.ox&&!x.lc)return x.r}}return A?A.r:null},m=(p,h,b,y)=>{let L=[];for(let G=0;G<h.length-1;G++)L.push([h[G],h[G+1],Math.abs(h[G+1][0]-h[G][0])+Math.abs(h[G+1][1]-h[G][1])]);L.sort((G,U)=>U[2]-G[2]);let S=null;if(L.forEach(([G,U,P],X)=>{if(P<10)return;let xt=Math.abs(G[1]-U[1])<Math.abs(G[0]-U[0]),Lt=Math.min(90,Math.ceil(P/(s?8:12))),kt=e&&!xt&&P>(s?40:120)?Array.from({length:Lt},(nt,yt)=>(yt+0.5)/Lt):[0.5,0.38,0.62,0.26,0.74,0.14,0.86],pt=e?[5,13,24,38,52,68]:[5,13,24,38];for(let nt of kt){let yt=G[0]+(U[0]-G[0])*nt,$t=G[1]+(U[1]-G[1])*nt;for(let vt of pt){let ut=s&&e?Mt(yt-p.w/2,e.x0,Math.max(e.x0,e.x1-p.w)):yt-p.w/2,Ft=xt?[[yt-p.w/2,$t-p.h-vt],[yt-p.w/2,$t+vt],...ut!==yt-p.w/2?[[ut,$t-p.h-vt],[ut,$t+vt]]:[]]:[[yt+vt,$t-p.h/2],[yt-p.w-vt,$t-p.h/2]];for(let[ee,Ot]of Ft){let zt={x:ee,y:Ot,w:p.w,h:p.h};if(!d(zt))continue;let Et=b.filter((Pt)=>f(Pt,zt)).length,Ht=a(zt),Nt=Math.abs(nt-0.5)*30+vt*1.1+X*8+Et*4000+Ht*i;if(!S||Nt<S.cost)S={r:zt,cost:Nt,n:Et,ox:Ht}}}}}),S&&!S.n&&!S.ox)return n.push(S.r),{r:S.r,leader:null};let[C,B]=L[0]||[h[0],h[h.length-1]],A=(C[0]+B[0])/2,w=(C[1]+B[1])/2,x=y?(G)=>r(G,C,B):(G)=>l(G,A,w),$=(G)=>L.flatMap(([U,P])=>[0.5,0.3,0.7,0.15,0.85].map((X)=>l(G,U[0]+(P[0]-U[0])*X,U[1]+(P[1]-U[1])*X))).find((U)=>!g(U))||null,T=(G)=>{let U=x(G);return g(U)?$(G):U},z=u(p,A,w,b,"clear",e?360:140,T,h);if(S&&!S.n&&(!z||a(z)>=S.ox))return n.push(S.r),{r:S.r,leader:null};let F=z||u(p,A,w,b,"clear",520,T,h);if(S&&!F)return n.push(S.r),{r:S.r,leader:null};let H=F||u(p,A,w,b,"tied",520,T,h)||u(p,A,w,b,null,520,null,h);if(!H)return null;let _=T(H);if(n.push(H),_)o.push(_);return{r:H,leader:_}};return m.around=(p,h,b,y)=>{let L=[];for(let w of[12,26,44])L.push([h.x+h.w+w,h.y+h.h-p.h+8],[h.x+h.w+w,h.y-4],[h.x+h.w-p.w+20,h.y+h.h+w],[h.x,h.y+h.h+w],[h.x+h.w-p.w,h.y-p.h-w],[h.x-p.w-w,h.y+h.h-p.h],[h.x-p.w-w,h.y]);let S=(w)=>y?Math.max(0,y.x-w.x)+Math.max(0,w.x+w.w-y.x-y.w)+Math.max(0,y.y-w.y)+Math.max(0,w.y+w.h-y.y-y.h):0,C=(w)=>b.filter((x)=>f(x,w)).length,B=null;if(L.forEach(([w,x],$)=>{let T={x:w,y:x,w:p.w,h:p.h};if(!d(T))return;let z=C(T),F=a(T),H=$+z*4000+S(T)*0.6+F*8;if(!B||H<B.cost)B={r:T,cost:H,n:z,ox:F}}),B&&(B.n||B.ox)){let w=h.x+h.w/2,x=h.y+h.h/2;for(let $ of[!1,!0])for(let T=30;T<=260&&(B.n||B.ox&&!$);T+=14)for(let z=0;z<24;z++){let F=z/24*Math.PI*2,H={x:w+Math.cos(F)*T-p.w/2,y:x+Math.sin(F)*T-p.h/2,w:p.w,h:p.h};if(d(H)&&!C(H)&&(!e||!a(H)||$&&B.n)&&($||!S(H))){B={r:H,n:0,ox:a(H)};break}}}let A=B?B.r:u(p,h.x+h.w/2,h.y+h.h/2,b);if(A)n.push(A);return A},m.add=(p)=>n.push(p),m.free=d,m}var he=(t,e)=>{let s=t.slice(1).map((n,o)=>{let a=t[o],i=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]);return{h:i,off:e*(i?Math.sign(n[0]-a[0]):Math.sign(n[1]-a[1]))}});return t.map(([n,o],a)=>{let i=n,c=o;for(let d of a===0?[s[0]]:a===t.length-1?[s[s.length-1]]:[s[a-1],s[a]])if(d.h)c=o+d.off;else i=n-d.off;return[i,c]})};function Fe(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],o=t.links||[],a=t.stories||[],i=t.path&&t.path.steps||[],c={},d={},f=(h,b)=>{if(Object.hasOwn(c,h))s.push(`id "${h}" is used twice; ids are unique across groups, blocks, parts and stories`);else c[h]=b};for(let h of n)f(h.id,"group");for(let h of t.blocks){f(h.id,"block"),d[h.id]=h.id;for(let b of h.parts||[])f(b.id,"part"),d[b.id]=h.id}for(let h of a)f(h.id,"story");let l=ue(n);for(let h of n)if((h.kind||"zone")==="process"){if(!h.in)s.push(`group "${h.id}": a process group needs "in" naming the machine group it runs on`);else if(!l[h.in]||l[h.in].kind!=="machine")s.push(`group "${h.id}": "in" names "${h.in}", which is not a machine group`)}else if(h.in)s.push(`group "${h.id}": only a process group takes "in"`);let r=(h,b,y)=>{if(c[y]!=="block"&&c[y]!=="part")s.push(`${h}: "${b}" names "${y}", which is not a block or part`)};for(let h of t.blocks){if(h.group&&c[h.group]!=="group")s.push(`block "${h.id}": "group" names "${h.group}", which is not a group`);let b=pe.has(h.kind);if(b&&!h.medium)s.push(`block "${h.id}": a ${h.kind} block needs a "medium"`);if(!b){for(let y of["medium","tag","contents"])if(h[y]!=null)s.push(`block "${h.id}": only store and log blocks take "${y}"`)}for(let y of h.parts||[]){if(y.shape==="store"&&!y.medium)s.push(`part "${y.id}": a store part needs a "medium"`);if(y.shape!=="store"){for(let L of["medium","tag"])if(y[L]!=null)s.push(`part "${y.id}": only a store part takes "${L}"`)}}}o.forEach((h,b)=>{if(r(`link ${b+1}`,"from",h.from),r(`link ${b+1}`,"to",h.to),h.from===h.to)s.push(`link ${b+1}: joins "${h.from}" to itself`);else if(d[h.from]&&d[h.from]===d[h.to]&&(h.from===d[h.from]||h.to===d[h.to]))s.push(`link ${b+1}: joins block "${d[h.from]}" to one of its own parts`)}),i.forEach((h,b)=>{if(r(`path step ${b+1}`,"from",h.from),r(`path step ${b+1}`,"to",h.to),h.waitsFor!=null&&!(Number.isInteger(h.waitsFor)&&h.waitsFor>=1&&h.waitsFor<=b))s.push(`path step ${b+1}: "waitsFor" is ${h.waitsFor}, which is not an earlier step`);else if(h.waitsFor!=null&&d[h.from]&&d[h.from]===d[h.to])s.push(`path step ${b+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${d[h.from]}"`);if(h.mark!=null)s.push(`path step ${b+1}: "mark" belongs only on story steps`)});let g=new Set;for(let h of a){if(g.has(h.label))s.push(`story label "${h.label}" is used twice`);g.add(h.label),(h.steps||[]).forEach((b,y)=>{if(r(`story "${h.id}" step ${y+1}`,"from",b.from),r(`story "${h.id}" step ${y+1}`,"to",b.to),b.waitsFor!=null)s.push(`story "${h.id}" step ${y+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((h,b)=>{if(h.link==null){r(`note ${b+1}`,"on",h.on);return}if(h.on!=null)s.push(`note ${b+1}: give "on" or "link", not both`);if(r(`note ${b+1}`,"link.from",h.link.from),r(`note ${b+1}`,"link.to",h.link.to),!o.some((y)=>y.from===h.link.from&&y.to===h.link.to||y.from===h.link.to&&y.to===h.link.from))s.push(`note ${b+1}: no link joins "${h.link.from}" and "${h.link.to}"`)});let u=t.start||{};if(u.story!=null&&c[u.story]!=="story")s.push(`start: "story" names "${u.story}", which is not a story`);if(u.block!=null){let h=t.blocks.find((b)=>b.id===u.block);if(!h)s.push(`start: "block" names "${u.block}", which is not a block`);else if(!(h.parts||[]).length&&!(h.contents||[]).length)s.push(`start: block "${h.id}" has no parts to open`)}if(e.derived)return s;let m=new Set([...o,...i,...a.flatMap((h)=>h.steps||[])].flatMap((h)=>[h.from,h.to]));for(let h of t.blocks)for(let b of h.parts||[])if(!m.has(b.id))s.push(`part "${b.id}" in block "${h.id}" is in no link or step`);let p=new Set(o.filter((h)=>d[h.from]&&d[h.to]&&d[h.from]!==d[h.to]).map((h)=>`${[d[h.from],d[h.to]].sort().join("|")}|${h.style||"sync"}`));if(p.size>12)s.push(`the links roll up to ${p.size} arrows between blocks; keep it to 12`);return s}function An(t){let e={};for(let b of t.blocks){e[b.id]=b.id;for(let y of b.parts||[])e[y.id]=b.id}let s={},n=[],o=t.blocks.map((b,y)=>{let L=pe.has(b.kind),S=b.parts||[],C=[];if(L||!S.length)s[b.id]={id:b.id,label:b.name,type:L?"store":b.kind==="actor"?"actor":"component",status:b.status||"live",what:b.about||"",medium:b.medium,tag:b.tag,holds:b.contents||[],badges:[]},C.push(b.id);for(let B of S)s[B.id]={id:B.id,label:B.name,type:B.shape==="store"?"store":"component",status:B.status||"live",what:B.about||"",medium:B.medium,tag:B.tag,holds:[],badges:B.badges||[]},n.push({part:B.id,shape:B.shape,role:B.role}),C.push(B.id);return{id:b.id,kind:b.kind,name:b.name,role:b.role,what:b.about||"",frame:b.group||null,members:C,medium:b.medium,tag:b.tag,status:b.status||"live",critical:!!b.critical,badges:b.badges||[],lane:b.lane||null,open:S.length>0||(b.contents||[]).length>0,index:y}}),a=ue(t.blocks),i=(b)=>{if(s[b])return b;let y=a[b].parts;return(y.find((L)=>L.shape!=="store")||y[0]).id},c={},d=[];(t.links||[]).forEach((b,y)=>{let L=b.style||"sync",S={id:`l${y}`,src:b.from,dst:b.to,from:i(b.from),to:i(b.to),label:b.label||"",kind:L,mode:L==="sync"||L==="control"?"sync":"async",critical:!1,hidden:!!b.hidden};c[S.id]=S;let C=e[b.from],B=e[b.to];if(C===B)return;let A=`${[C,B].sort().join("|")}|${L}`,w=d.find((x)=>x.key===A);if(!w)w={key:A,from:C,to:B,kind:L,label:"",flows:[],hidden:!0},d.push(w);if(!w.label)w.label=S.label;w.flows.push(S.id),w.hidden=w.hidden&&S.hidden});let f=Object.values(c),l=(b)=>{let y=e[b.from],L=e[b.to],S=f.filter((C)=>C.src===b.from&&C.dst===b.to||C.src===b.to&&C.dst===b.from);if(!S.length&&y!==L){if(S=f.filter((C)=>e[C.src]===y&&e[C.dst]===L),!S.length)S=f.filter((C)=>e[C.src]===L&&e[C.dst]===y)}return{from:y,to:L,at:[b.from,b.to],say:b.say,flows:S.map((C)=>C.id)}},r=t.path||{title:"",steps:[]},g={title:r.title,steps:r.steps.map((b)=>({...l(b),waitsFor:b.waitsFor||null}))};for(let b of g.steps)for(let y of b.flows)c[y].critical=!0;let u=(t.stories||[]).map((b)=>({id:b.id,label:b.label,title:b.title||b.label,tone:b.tone||null,steps:b.steps.map((y)=>({...l(y),stop:y.mark==="stop",risk:y.mark==="risk"}))})),m=(b)=>{let y=new Map;return b.forEach((L,S)=>{for(let C of L.flows)if(!y.has(C))y.set(C,S+1)}),y},p={"":m(g.steps)};for(let b of u)p[b.id]=m(b.steps);let h=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((b)=>({id:b.id,scope:b.kind||"zone",label:b.label,parent:b.in||null})),blocks:o,parts:n,items:s,owner:e,flows:c,links:d.map(({key:b,...y})=>y),spine:g,paths:u,walks:p,callouts:(t.notes||[]).map((b)=>b.link?{block:null,link:[b.link.from,b.link.to],text:b.text,source:null}:{block:e[b.on],text:b.text,source:b.on}),lanes:[h.main||ze[0],h.background||ze[1],h.control||ze[2]],start:t.start||null}}var On=0;class De{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=gn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++On,this.st={layout:null,stack:!1,cols:0,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Bn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((o)=>{this.markReady=o}),this.interactions(),We.add(this),Ln(),this.ro=new ResizeObserver(()=>{let o=this.canvas.getBoundingClientRect(),a=`${Math.round(o.width)}x${s.dialog?Math.round(o.height):0}`;if(a===this.sized)return;this.sized=a,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),Rn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=ue(t.blocks),this.F=ue(t.frames),this.P=ue(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return vn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(pe.has(t.kind))return os[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return pe.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=kn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(ct(t.name,this.ty.name)+e.g,this.o.compact?0:ct(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>ct(s,this.ty.name)))+e.g+e.l+e.r+4}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,o=lt(t.name,n-s.g,this.ty.name),a=this.o.compact?[]:lt(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.unbuilt(t)||!this.o.compact&&(this.tagOf(t)||t.kind==="log")?26:0,c=this.o.compact?[]:this.stripOf(t),d=this.o.compact?[]:this.heapOf(t).map((l)=>{let r=this.shapeOf(l);return{m:l,lines:lt(r&&r.role?r.role:this.labelOf(l),e-76,this.T.heap)}}),f=d.reduce((l,r)=>l+Math.max(46,r.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:o,role:a,foot:i,strip:c,heaps:d,h:s.t+o.length*this.ty.name.lh+4+a.length*this.T.role.lh+(c.length?44:0)+(f?f+6:0)+i+s.b}}heapOf(t){return as.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!as.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,o)=>o===e.path.findIndex((a)=>e.depth[a]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((o,a)=>{if(o.from===o.to){s.push(a);return}let i=this.linkFor(o.from,o.to,!0);if(i>=0){(e[i]=e[i]||[]).push(a);return}let c=this.linkFor(o.to,o.from,!0);if(c>=0){n.push({i:a,link:c});return}s.push(a)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,o=(i,c)=>{let d=n.map((f,l)=>f.from===i&&f.to===c?l:-1).filter((f)=>f>=0);return d.find((f)=>n[f].kind==="sync")??d[0]??-1},a=o(t,e);return a>=0||s?a:o(e,t)}rowsOf(t,e,s){let n=!s&&this.st.stack&&this.frameW()>0&&this.frameW()<420,o=n?Math.min(this.L.labelW,92):s||this.L.labelW,a=t.map((i)=>{let c=i.text?Sn(i.text,o,e,n):[],d=(c.length?Math.max(...c.map((f)=>ct(f,e))):0)+(i.n!=null?28:0);return{...i,lines:c,w:d,h:Math.max(i.n!=null?22:0,c.length*e.lh)}});return{rows:a,w:Math.max(...a.map((i)=>i.w))+8,h:a.reduce((i,c)=>i+c.h,0)+(a.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((v,R)=>{for(let E of[v.from,v.to])if(!Object.hasOwn(n,E))n[E]=R});let o={};t.links.forEach((v,R)=>{for(let E of[v.from,v.to])if(!Object.hasOwn(o,E))o[E]=R});let a=new Set(Object.keys(n)),i=t.spine.steps.length>0,c=(v)=>t.links.filter((R)=>R.from===v||R.to===v).map((R)=>R.from===v?R.to:R.from),d={};for(let v of t.blocks){let R=t.links.filter((E)=>E.from===v.id||E.to===v.id);if(v.lane)d[v.id]=bn[v.lane];else if(a.has(v.id)||R.some((E)=>E.kind==="sync"&&a.has(E.from===v.id?E.to:E.from)))d[v.id]=0;else if(R.length&&R.every((E)=>E.kind==="control")||v.medium==="keys")d[v.id]=2;else d[v.id]=i?1:0}let f=(v)=>{let R=v.frame&&this.F[v.frame];return!R?null:R.scope==="process"?R.parent:R.id},l=[],r=null;for(let v of t.blocks){let R=f(v);if(!R){if(!r)r={id:null,list:[]},l.push(r);r.list.push(v);continue}r=null;let E=l.find((O)=>O.id===R);if(!E)E={id:R,list:[]},l.push(E);E.list.push(v)}let g=(v)=>Math.min(99,...v.map((R)=>n[R.id]??99)),u=!e&&this.st.cols>0?this.st.cols:0,m={},p={},h=0,b=0;for(let v of l){let R=v.id&&this.F[v.id],E=R&&R.scope==="machine"?[...t.frames.filter((V)=>V.scope==="process"&&V.parent===R.id).map((V,Y)=>({list:v.list.filter((j)=>j.frame===V.id),i:Y})).filter((V)=>V.list.length).sort((V,Y)=>g(V.list)-g(Y.list)||V.i-Y.i).map((V)=>V.list),v.list.filter((V)=>V.frame===R.id)].filter((V)=>V.length):[v.list],O=[],I=0;for(let V of E){let Y={},j=new Set;for(let q of[0,1,2]){let J=0;for(let at of V.filter((jt)=>d[jt.id]===q)){let jt=c(at.id).filter((Gt)=>Object.hasOwn(Y,Gt)).map((Gt)=>Y[Gt]),Oe=q===0||!jt.length?J:Math.min(...jt),$e=Oe;for(let Gt=0;Gt<99;Gt++){let ts=[Oe+Gt,Oe-Gt].find((es)=>es>=0&&!j.has(`${q},${es}`));if(ts!=null){$e=ts;break}}j.add(`${q},${$e}`),Y[at.id]=$e,J=$e+1}}let K=Math.max(...Object.values(Y))+1;O.push({list:V,rel:Y,off:I,width:K}),I+=K}if(u&&v.id&&h>0&&h+I>u)b+=1,h=0;for(let{list:V,rel:Y,off:j}of O)for(let K of V){let q=h+j+Y[K.id];if(u&&!v.id)p[K.id]=b+Math.floor(q/u),m[K.id]=q%u;else p[K.id]=b,m[K.id]=q}if(u&&!v.id)b+=Math.floor((h+I)/u),h=(h+I)%u;else h+=I}let y={};for(let v of t.blocks)y[v.id]=e?[d[v.id]&&!this.st.stack?1:0,m[v.id]]:[m[v.id],(p[v.id]||0)*3+d[v.id]];let L=(v)=>{let R=[...new Set(t.blocks.map((E)=>y[E.id][v]))].sort((E,O)=>E-O);return Object.fromEntries(R.map((E,O)=>[E,O]))},S=L(0),C=L(1),B={},A={};for(let v of t.blocks)B[v.id]=S[y[v.id][0]],A[v.id]=C[y[v.id][1]];let w=Object.keys(S).length,x=Object.keys(C).length,$=Object.fromEntries(Object.entries(C).map(([v,R])=>[R,Number(v)])),T=Object.fromEntries(Object.entries(S).map(([v,R])=>[R,Number(v)])),z=(v)=>[d[v],n[v]??99,o[v]??99,this.K[v].index],F=(v,R)=>{let E=z(v),O=z(R);for(let I=0;I<E.length;I++)if(E[I]!==O[I])return E[I]-O[I];return 0},H={};for(let v of t.blocks)(H[`${B[v.id]},${A[v.id]}`]=H[`${B[v.id]},${A[v.id]}`]||[]).push(v.id);for(let v of Object.keys(H))H[v].sort(F);let _=Array(w).fill(e?this.L.phone:this.L.minW);for(let v of t.blocks)_[B[v.id]]=Math.max(_[B[v.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(v))),Math.ceil(this.wordW(v)));let G={},U={};for(let v of t.blocks)G[v.id]=this.blockText(v,_[B[v.id]]),U[v.id]=G[v.id].h;this.SM=this.spineMap();let P=(v,R)=>{let E=null;return t.links.forEach((O,I)=>{if(O.from===v&&O.to===R||O.from===R&&O.to===v){let V=this.linkLabel(I);if(V)E=!E||V.w>E.w?V:E}}),E},X=(v,R)=>{let E=null;for(let O of this.SM.rails){let I=t.links[O.link];if(I.from===v&&I.to===R||I.from===R&&I.to===v){let V=this.rowsOf([{n:O.i,text:t.spine.steps[O.i].say,tone:"marker"}],this.T.step);E=!E||V.w>E.w?V:E}}return E},[xt,Lt]=e?this.L.phoneGutter:this.L.gutter,kt=Array(Math.max(0,w-1)).fill(xt),pt=Array(Math.max(0,x-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),nt={},yt=(v)=>{let R=v.frame&&this.F[v.frame];return!R?[]:R.parent?[R.id,R.parent]:[R.id]},$t=(v,R)=>{let E=yt(v),O=yt(R);return(E.filter((I)=>!O.includes(I)).length+O.filter((I)=>!E.includes(I)).length)*this.L.frame},vt=(v,R)=>t.links.some((E,O)=>(E.from===v&&E.to===R||E.from===R&&E.to===v)&&[...this.SM.on[O]||[],...this.SM.rails.filter((I)=>I.link===O).map((I)=>I.i)].some((I)=>t.spine.steps[I].waitsFor));if(!s)for(let v of t.blocks)for(let R of t.blocks){if(v.id>=R.id)continue;let E=P(v.id,R.id),O=X(v.id,R.id);if(!E&&!O)continue;let I=Math.max(E?E.w:0,O?O.w:0),V=Math.max(E?E.h:0,O?O.h:0),Y=$t(v,R)+(vt(v.id,R.id)?36:0);if(A[v.id]===A[R.id]&&Math.abs(B[v.id]-B[R.id])===1){let j=Math.min(B[v.id],B[R.id]);kt[j]=Mt(Math.max(kt[j],I+18+Y),xt,Lt+Y)}if(B[v.id]===B[R.id]&&Math.abs(A[v.id]-A[R.id])===1){let j=Math.min(A[v.id],A[R.id]);pt[j]=Mt(Math.max(pt[j],V+20+Y),pt[j],130+Y)}if(B[v.id]===B[R.id]&&A[v.id]===A[R.id]){let j=H[`${B[v.id]},${A[v.id]}`],K=j.indexOf(v.id),q=j.indexOf(R.id);if(Math.abs(K-q)===1)nt[j[Math.max(K,q)]]=Math.max(nt[j[Math.max(K,q)]]||0,V+16)}}if(!s)for(let v of this.SM.free){let R=t.spine.steps[v];if(!R.waitsFor)continue;if(A[R.from]===A[R.to]&&Math.abs(B[R.from]-B[R.to])===1){let E=Math.min(B[R.from],B[R.to]);kt[E]=Math.max(kt[E],(this.waitSize(R.waitsFor,80).w+14)/0.7)}if(B[R.from]===B[R.to]&&Math.abs(A[R.from]-A[R.to])===1){let E=Math.min(A[R.from],A[R.to]);pt[E]=Math.max(pt[E],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let ut=this.frameW(),Ft=!s&&this.st.stack&&ut>0&&ut<460,ee=Ft||!s&&this.st.cols>0;if(Ft&&w===1){let v=[];for(let j=0;j<x;j++)for(let K of H[`0,${j}`]||[])v.push({id:K,j});let R=Object.fromEntries(v.map((j,K)=>[j.id,K])),E=Array(Math.max(0,v.length-1)).fill(0),O=Array(Math.max(0,v.length-1)).fill(0),I=(j,K,q)=>{if(!q||R[j]==null||R[K]==null)return;for(let J=Math.min(R[j],R[K]);J<Math.max(R[j],R[K]);J++)E[J]=Math.max(E[J],q)},V=(j)=>this.rowsOf(j,this.T.step).h,Y=(j,K)=>{if(j.from!==j.to||R[j.from]==null||R[j.from]>=O.length)return;O[R[j.from]]=Math.max(O[R[j.from]],V([{n:K,text:j.say,tone:j.risk?"red":j.stop?"ink2":"marker"}]))};t.links.forEach((j,K)=>I(j.from,j.to,this.linkLabel(K)?.h||0));for(let j of this.SM.rails){let K=t.links[j.link];I(K.from,K.to,V([{n:j.i,text:t.spine.steps[j.i].say,tone:"marker"}]))}this.SM.free.forEach((j)=>Y(t.spine.steps[j],j));for(let j of t.paths){let K={};j.steps.forEach((q,J)=>{if(q.from===q.to){Y(q,J);return}let at=this.linkFor(q.from,q.to),jt=at>=0?`${at}:${t.links[at].from===q.from?"f":"r"}`:`l:${J}`;(K[jt]=K[jt]||{a:q.from,b:q.to,rows:[]}).rows.push({n:J,text:q.say,tone:q.risk?"red":q.stop?"ink2":"marker"})});for(let q of Object.values(K))I(q.a,q.b,V(q.rows))}for(let j=0;j<v.length-1;j++){let K=v[j],q=v[j+1],J=Math.max(E[j]?E[j]+(K.j===q.j?20:24):0,O[j]?O[j]+26:0);if(!J)continue;if(K.j===q.j)nt[q.id]=Math.max(nt[q.id]||0,J);else pt[K.j]=Math.max(pt[K.j],J)}}let Ot={};if(ee)(t.callouts||[]).forEach((v,R)=>{if(v.link||!v.block||B[v.block]==null)return;let E=_[B[v.block]],O=Math.max(96,(ut?Math.min(E,ut-24):E)-24),I=lt(v.text,O,this.T.note),V=Math.max(...I.map((j)=>ct(j,this.T.note)))+24,Y=I.length*this.T.note.lh+18;(Ot[v.block]=Ot[v.block]||[]).push({ci:R,c:v,lines:I,w:V,h:Y})});let zt=(v)=>Ot[v]?Ot[v].reduce((R,E)=>R+E.h+10,0):0;for(let v of Object.values(H))for(let R=1;R<v.length;R++){let E=zt(v[R-1]);if(E)nt[v[R]]=E+(nt[v[R]]?Math.max(18,nt[v[R]]+(this.K[v[R]].badges.length?14:0)):18)}let Et=(v,R)=>R===0?0:Math.max(this.L.stack,nt[v]||0),Ht=(v)=>v.reduce((R,E,O)=>R+U[E]+Et(E,O),0),Nt={};for(let v of Object.values(H)){let R=0;v.forEach((E,O)=>{R+=Et(E,O),Nt[E]=R,R+=U[E]})}for(let v of Object.values(H)){let R=v[0];if(this.K[R].kind!=="service")continue;let E=c(R).filter((O)=>A[O]===A[R]&&B[O]!==B[R]&&this.K[H[`${B[O]},${A[O]}`][0]].kind!=="service").map((O)=>Nt[O]+Math.min(U[O],80));U[R]=Math.max(U[R],...E)}let Pt=Array(x).fill(0),Rt=Array(x).fill(0);for(let[v,R]of Object.entries(H)){let E=Number(v.split(",")[1]),O=Ht(R);Pt[E]=Math.max(Pt[E],O),Rt[E]=Math.max(Rt[E],O+zt(R[R.length-1]))}let Tt=i&&!s&&new Set(Object.values(e?T:$).map((v)=>v%3)).size>1,Ut=this.L.margin+(!e&&Tt?this.L.lane:0),It=[],Qt=Ut;for(let v=0;v<w;v++)It[v]=Qt,Qt+=_[v]+(v<w-1?kt[v]:0);let _t=Qt,de=_t-Ut,Ae=ut?Math.min(Math.max(de,300),ut):Math.max(de,300),Wt=s?[]:lt(t.thesis,Ae,this.ty.thesis),Dt=this.L.margin,Zt=Dt+Wt.length*this.ty.thesis.lh,Yt=Zt+(s?14:e&&Tt?64:62),M=[],W=Yt;for(let v=0;v<x;v++)M[v]=W,W+=Rt[v]+(v<x-1?pt[v]:0);let D=W,Q={};for(let[v,R]of Object.entries(H)){let[E,O]=v.split(",").map(Number),I=M[O];R.forEach((V,Y)=>{I+=Et(V,Y),Q[V]={x:It[E],y:I,w:_[E],h:U[V]},I+=U[V]})}let N=new Map,tt={};for(let[v,R]of Object.entries(Ot)){let E=Q[v];if(!E)continue;let O=E.y+E.h+10;for(let I of R){let V={x:E.x+Math.max(0,(E.w-I.w)/2),y:O,w:I.w,h:I.h},Y=it(V,4);N.set(I.ci,{r:Y,inner:V,lines:I.lines,text:I.c.text}),tt[`__note_${I.ci}`]=Y,O+=I.h+10}}let et=(v,R)=>{let E=v.map((j)=>Q[j]),O=Math.min(...E.map((j)=>j.x)),I=Math.min(...E.map((j)=>j.y)),V=Math.max(...E.map((j)=>j.x+j.w)),Y=Math.max(...v.map((j)=>Q[j].y+Q[j].h+Math.max(this.sil(this.K[j])==="chip"?8:0,zt(j))));return{x:O-R,y:I-R,w:V-O+R*2,h:Y-I+R*2}},ot=(v)=>{let R=Math.min(...v.map((O)=>O.x)),E=Math.min(...v.map((O)=>O.y));return{x:R,y:E,w:Math.max(...v.map((O)=>O.x+O.w))-R,h:Math.max(...v.map((O)=>O.y+O.h))-E}},rt=[],ft={};for(let v of t.frames){if(v.scope==="machine")continue;let R=t.blocks.filter((O)=>O.frame===v.id).map((O)=>O.id);if(!R.length)continue;let E=et(R,this.L.frame);if(v.scope==="process")ft[v.id]=E;rt.push({f:v,rect:E})}for(let v of t.frames.filter((R)=>R.scope==="machine")){let R=t.blocks.filter((O)=>O.frame===v.id).map((O)=>O.id),E=[...R.length?[et(R,this.L.frame)]:[],...t.frames.filter((O)=>O.parent===v.id&&ft[O.id]).map((O)=>it(ft[O.id],this.L.inset))];if(E.length)rt.push({f:v,rect:ot(E)})}rt.sort((v,R)=>(v.f.scope==="machine"?0:1)-(R.f.scope==="machine"?0:1));let gt=Wt.length?Math.max(...Wt.map((v)=>ct(v,this.ty.thesis)))+6:0,Ct=[...t.blocks.map((v)=>it(Q[v.id],v.critical&&!s?14:2)),...Object.values(tt),...t.blocks.map((v)=>this.marksZone(v.id,Q[v.id])).filter(Boolean),...gt?[{x:Ut,y:Dt,w:gt,h:Zt-Dt+8}]:[]],Xt=[...Ct];for(let v of rt){let R=ct(v.f.label,this.ty.frame)+10,E=this.ty.frame.lh+2,O=v.rect,I={x:O.x+14,y:O.y-E/2,w:R,h:E},V={x:O.x+14,y:O.y+O.h-E/2,w:R,h:E},Y=v.f.scope==="process"?[V,{...V,x:O.x+O.w-14-R},I]:[I,{...I,x:O.x+O.w-14-R}],j=(J)=>Xt.filter((at)=>Se(it(J,2),at)),K=(J)=>!j(J).length,q=Y.find(K);if(!q&&v.f.scope!=="process"){let J={...I,y:Math.min(...j(I).map((jt)=>jt.y))-E-3},at=J.y+E/2;if(O.y-at<=40&&K(J))q=J,v.rect={...O,y:at,h:O.h+O.y-at}}if(!q&&s){v.label=null;continue}if(!q)q=[...Y,V,{...V,x:O.x+O.w-14-R}].map((J)=>[J,Xt.reduce((at,jt)=>at+Se(J,jt),0)]).sort((J,at)=>J[1]-at[1])[0][0];v.label=q,Xt.push(it(q,3))}let ke=[];if(Tt&&e)for(let v=0;v<w;v++){let R=t.blocks.filter((O)=>B[O.id]===v).map((O)=>d[O.id]),E=T[v]===0?t.lanes[0]:R.every((O)=>O===2)?t.lanes[2]:t.lanes[1];ke.push({text:E,x:It[v],y:Yt-40,w:_[v],vertical:!1})}else if(Tt)for(let v=0;v<x;v++)ke.push({text:t.lanes[$[v]%3],x:this.L.margin-6,y:M[v],h:Pt[v],vertical:!0});let ye=[...Object.values(Q),...Object.values(tt),...rt.flatMap((v)=>v.label?[v.rect,v.label]:[v.rect]),...Wt.length?[{x:Ut,y:Dt,w:Math.max(de,gt),h:Zt-Dt}]:[]],ve=ot(ye),se=this.st.stack&&w===1?22:40,ne=[It[0]-se,...It.slice(0,-1).map((v,R)=>v+_[R]+kt[R]/2),_t+se],oe=[Yt-26,...M.slice(0,-1).map((v,R)=>v+Rt[R]+pt[R]/2),D+40];return{box:Q,text:G,frames:rt,lanes:ke,thesis:{x:Ut,y:Dt,lines:Wt,w:gt},vg:ne,hg:oe,ext:ve,colX:It,colW:_,rowY:M,rowH:Pt,gx:B,gy:A,col:m,fixed:Ct,noteSpots:N,noteObs:tt}}route(){let t=this.G,e=this.B,s=rs({...t.box,...t.noteObs},t.vg,t.hg,t.frames.map((r)=>r.label).filter(Boolean)),n=this.st.stack&&t.colX.length===1?t.vg[t.vg.length-1]:null,o=n==null?null:new Set((e.callouts||[]).filter((r)=>r.link).map((r)=>{let[g,u]=r.link.map((m)=>e.owner[m]);return e.links.findIndex((m)=>m.from===g&&m.to===u||m.from===u&&m.to===g)}).filter((r)=>r>=0)),a=e.links.map((r,g)=>g).sort((r,g)=>(this.SM.on[g]?1:0)-(this.SM.on[r]?1:0)||(this.rec.has(r)?1:0)-(this.rec.has(g)?1:0)||(e.links[r].kind==="sync"?0:1)-(e.links[g].kind==="sync"?0:1)||r-g),i=[],c=[],d={};for(let r of a){let g=e.links[r],u=s(g.from,g.to,i,o?.has(r)&&!this.SM.on[r]?n:null),m=[g.from,g.to].sort().join("|"),p=d[m]=(d[m]||0)+1;if(p>1&&u.straight){let h=(p%2===0?1:-1)*Math.ceil((p-1)/2)*10,b=u.pts[0][1]===u.pts[1][1]?1:0;for(let y of u.pts)y[b]+=h}c[r]=u,i.push(u.pts)}cs(c),this.spread(c);let f=[...c.filter(Boolean).map((r)=>r.pts),...this.SM.rails.map((r)=>he([...c[r.link].pts].reverse(),-13))],l=(r)=>f.some((g)=>this.crossesRect(g,it(r,3)));for(let r of t.frames){let g=r.label;if(!g||!l(g))continue;let u=[...t.fixed,...t.frames.filter((b)=>b!==r&&b.label).map((b)=>it(b.label,3))],m=(b)=>!l(b)&&u.every((y)=>!Se(b,y)),h=[...new Set([g.y,r.rect.y-g.h/2,r.rect.y+r.rect.h-g.h/2])].flatMap((b)=>Array.from({length:Math.max(0,Math.floor((r.rect.w-g.w-28)/12)+1)},(y,L)=>({...g,x:r.rect.x+14+L*12,y:b}))).find(m);if(h)Object.assign(g,h)}this.go=s,this.taken=i,this.routes=c}spread(t){let e=new Map,s=this.B;t.forEach((o,a)=>{if(!o||o.loose)return;let i=s.links[a];[[0,i.from],[o.pts.length-1,i.to]].forEach(([c,d])=>{let f=o.pts[c],l=this.G.box[d],r=Math.abs(f[0]-l.x)<1?"l":Math.abs(f[0]-l.x-l.w)<1?"r":Math.abs(f[1]-l.y)<1?"t":"b",g=`${d}:${r}`;if(!e.has(g))e.set(g,[]);e.get(g).push({r:o,pi:c,ax:r==="l"||r==="r"?1:0,bx:l})})});let n=(o,a)=>{if(o.r.straight)for(let i of o.r.pts)i[o.ax]+=a;else{o.r.pts[o.pi][o.ax]+=a;let i=o.pi===0?1:o.pi-1;o.r.pts[i][o.ax]+=a}};for(let o of e.values()){if(o.length<2)continue;o.sort((a,i)=>a.r.pts[a.pi][a.ax]-i.r.pts[i.pi][i.ax]);for(let a=1;a<o.length;a++){let i=o[a-1].r.pts[o[a-1].pi][o[a-1].ax],c=o[a],d=c.r.pts[c.pi][c.ax];if(d-i>=16)continue;let f=c.ax===1?c.bx.y+c.bx.h-8:c.bx.x+c.bx.w-8;n(c,Math.min(i+16,f)-d)}}for(let[o,a]of e){if(!o.endsWith(":t"))continue;let i=a[0].bx,c=this.marksZone(o.slice(0,-2),i);if(!c)continue;let d=c.x-10;for(let f of[...a].sort((l,r)=>r.r.pts[r.pi][0]-l.r.pts[l.pi][0])){let l=f.r.pts[f.pi][0];if(l<=d){d=l-16;continue}if(d<i.x+8)break;n(f,d-l),d-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>it(s,3));for(let s of Object.values(t.noteObs||{}))e.push(it(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,o]=t[s],[a,i]=t[s+1];if(Math.max(n,a)>e.x&&Math.min(n,a)<e.x+e.w&&Math.max(o,i)>e.y&&Math.min(o,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[o,a]of Object.entries(e||{}))if(a!=null)n.setAttribute(o,a);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,o,a,i){let c=this.el("text",{x:e,y:s,"font-size":o.size,"font-weight":o.weight,class:`${o.sans?"t-sans ":""}${a||""}`,"text-anchor":i||"start"},t);return n.forEach((d,f)=>{let l=this.el("tspan",{x:e,dy:f===0?0:o.lh},c);l.textContent=d}),c}render(){this.G=this.arrange(),this.route();let t=this.G;if(this.band=this.frameBand(),this.band&&t.thesis.lines.length)t.thesis.x=Mt(t.thesis.x,this.band.x0,Math.max(this.band.x0,this.band.x1-t.thesis.w)),t.ext=this.union([...Object.values(t.box),...Object.values(t.noteObs),...t.frames.flatMap((a)=>a.label?[a.rect,a.label]:[a.rect]),{x:t.thesis.x,y:t.thesis.y,w:t.thesis.w,h:t.thesis.lines.length*this.ty.thesis.lh}]);this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let o=this.el("g",{class:"overview"},this.svg);this.layers={ov:o,frames:this.el("g",{},o),lanes:this.el("g",{class:"lanes"},o),links:this.el("g",{},o),captions:this.el("g",{},o),spineRing:this.el("g",{class:"spine"},o),pathRing:this.el("g",{},o),blocks:this.el("g",{},o),spine:this.el("g",{class:"spine"},o),labels:this.el("g",{},o),notes:this.el("g",{},o),path:this.el("g",{class:"pathlayer"},o),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let a of this.B.blocks)this.drawBlock(a);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,o)=>{if(n&&!this.rec.has(o))for(let[a,i]of n.pts)t.push({x:a-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=bt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((o)=>ct(o,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=xn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=bt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let o=t.label;if(o)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),o.x+5,o.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),o=ct(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],a=this.text(this.layers.lanes,t.x,s,o,this.T.lane,"t-caps t-ink3","middle");a.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),a.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(r,g,u)=>this.R(r,g,u),s=(r)=>this.O(r);return{gear:(r,g,u,m)=>{e("k-ink2",t.circle(g,u,m*2,s({strokeWidth:1.6})),r),e("k-ink2",t.circle(g,u,m*0.8,s({strokeWidth:1.3})),r);for(let p=0;p<8;p++){let h=p*Math.PI/4;e("k-ink2",t.line(g+Math.cos(h)*m,u+Math.sin(h)*m,g+Math.cos(h)*(m+4),u+Math.sin(h)*(m+4),s({strokeWidth:2,roughness:0.6})),r)}},person:(r,g,u,m,p)=>{let h=p||"k-ink2";e(h,t.circle(g,u,16*m,s({strokeWidth:1.6})),r),e(h,t.line(g,u+8*m,g,u+30*m,s({strokeWidth:1.6})),r),e(h,t.line(g-11*m,u+16*m,g+11*m,u+16*m,s({strokeWidth:1.6})),r),e(h,t.line(g,u+30*m,g-9*m,u+44*m,s({strokeWidth:1.6})),r),e(h,t.line(g,u+30*m,g+9*m,u+44*m,s({strokeWidth:1.6})),r)},key:(r,g,u,m,p)=>{let h=p||"k-ink2";e(h,t.circle(g,u,34*m,s({strokeWidth:1.8})),r),e(h,t.circle(g,u,10*m,s({strokeWidth:1.4})),r),e(h,t.line(g+17*m,u,g+78*m,u,s({strokeWidth:2})),r),e(h,t.line(g+60*m,u,g+60*m,u+13*m,s({strokeWidth:2})),r),e(h,t.line(g+72*m,u,g+72*m,u+10*m,s({strokeWidth:2})),r)},cycle:(r,g,u,m,p,h)=>{let b=p||"k-ink2",y=h||1.8,L=-0.3,S=Math.PI*1.65,C=(T)=>[g+Math.cos(T)*m,u+Math.sin(T)*m],[B,A]=C(-0.3),[w,x]=C(S);e(b,t.path(`M ${B} ${A} A ${m} ${m} 0 1 1 ${w} ${x}`,s({strokeWidth:y})),r);let $=Math.atan2(Math.cos(S),-Math.sin(S));e(b,t.line(w,x,w-Math.cos($-0.5)*7,x-Math.sin($-0.5)*7,s({strokeWidth:y})),r),e(b,t.line(w,x,w-Math.cos($+0.5)*7,x-Math.sin($+0.5)*7,s({strokeWidth:y})),r)},plug:(r,g,u)=>{e("k-ink2",t.rectangle(g-8,u-4,16,12,s({strokeWidth:1.6})),r),e("k-ink2",t.line(g-4,u-4,g-4,u-11,s({strokeWidth:1.8})),r),e("k-ink2",t.line(g+4,u-4,g+4,u-11,s({strokeWidth:1.8})),r),e("k-ink2",t.line(g,u+8,g,u+14,s({strokeWidth:1.6})),r)},shield:(r,g,u)=>e("k-ink2",t.path(`M ${g} ${u-9} L ${g+8} ${u-6} L ${g+7} ${u+3} Q ${g+4} ${u+8} ${g} ${u+10} Q ${g-4} ${u+8} ${g-7} ${u+3} L ${g-8} ${u-6} Z`,s({strokeWidth:1.5})),r),prompt:(r,g,u)=>{e("k-ink2",t.linearPath([[g-7,u-5],[g-1,u],[g-7,u+5]],s({strokeWidth:1.6})),r),e("k-ink2",t.line(g+1,u+6,g+8,u+6,s({strokeWidth:1.6})),r)},sheet:(r,g,u)=>{e("k-ink2",t.polygon([[g-7,u-9],[g+3,u-9],[g+7,u-5],[g+7,u+9],[g-7,u+9]],s({strokeWidth:1.4})),r)}}}glyph(t,e,s,n,o,a){let i=this.rc,c=a||"k-ink2",d=o/44,f=Math.max(1.1,1.7*Math.min(1,d*1.15)),l=(w)=>this.O({strokeWidth:f,roughness:0.7,bowing:0.6,...w}),r=(w)=>s+w*d,g=(w)=>n+w*d,u=(w)=>this.R(c,w,e),m=(w,x,$,T,z)=>u(i.line(r(w),g(x),r($),g(T),l(z))),p=(w,x)=>u(i.linearPath(w.map(([$,T])=>[r($),g(T)]),l(x))),h=(w,x)=>u(i.polygon(w.map(([$,T])=>[r($),g(T)]),l(x))),b=(w,x,$,T)=>u(i.circle(r(w),g(x),$*d,l(T))),y=(w,x,$,T,z)=>u(i.rectangle(r(w),g(x),$*d,T*d,l(z))),L=(w,x,$,T,z)=>u(i.ellipse(r(w),g(x),$*d,T*d,l(z))),S=(w,x)=>u(i.path(w.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,($,T,z)=>`${r(+T)} ${g(+z)}`),l(x))),C=(w,x,$)=>{p([[w-Math.cos($-0.55)*6,x-Math.sin($-0.55)*6],[w,x],[w-Math.cos($+0.55)*6,x-Math.sin($+0.55)*6]])},B=(w,x,$,T)=>{m(w,x,$,T),C($,T,Math.atan2(T-x,$-w))},A={relay:()=>{m(-20,-7,20,-7),m(-20,7,20,7),B(-14,-1,10,-1),B(14,13,-10,13),p([[-20,-15],[-20,15]]),p([[20,-15],[20,15]])},gate:()=>{m(-20,20,20,20),m(0,2,0,20,{strokeWidth:f*1.4}),b(0,-2,9),m(4,-2,22,-2),m(-2,2,-11,17),m(-2,-6,-11,-21),y(-6,16,12,4)},router:()=>{m(-21,0,-6,0),B(-6,0,18,-15),B(-6,0,20,0),B(-6,0,18,15),b(-6,0,5)},guard:()=>{h([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),p([[-7,0],[-2,6],[8,-7]],{strokeWidth:f*1.3})},queue:()=>{for(let w of[-13,0,13])m(-21,w+6,8,w+6,{strokeWidth:f*0.7}),y(-19,w-4,7,8),y(-9,w-4,7,8);m(12,-19,12,19,{strokeWidth:f*1.6}),B(13,0,22,0)},pool:()=>{y(-12,-19,30,22),y(-16,-12,30,22),y(-20,-5,30,22),b(-5,6,8),m(-5,1,-5,6),m(-5,6,-1,8)},log:()=>{for(let w=0;w<4;w++)y(-21+w*10,-3,9,12);m(19,-3,19,9,{strokeLineDash:[2,3]}),B(14,-20,14,-7)},recovery:()=>{L(0,-2,16,6),m(-8,-2,-8,8),m(8,-2,8,8),S("M -8,8 Q 0,12 8,8"),S("M 13,-14 A 18 18 0 1 1 -14,-13"),C(-14,-13,-2.3)},handoff:()=>{y(-22,-9,14,18,{strokeLineDash:[4,3]}),y(8,-9,14,18),B(-6,0,6,0),h([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{S("M -21,0 Q 0,-20 21,0"),S("M -21,0 Q 0,20 21,0"),b(0,0,13),b(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{b(-10,0,18),b(-10,0,6),m(-1,0,21,0),m(15,0,15,7),m(20,0,20,5)},budget:()=>{S("M -19,8 A 19 19 0 0 1 19,8");for(let w of[-160,-125,-90,-55,-20]){let x=w*Math.PI/180;m(Math.cos(x)*15,8+Math.sin(x)*15,Math.cos(x)*19,8+Math.sin(x)*19)}B(0,8,11,-5),m(-21,13,21,13)},timer:()=>{b(0,0,38),m(0,0,0,-12),m(0,0,9,5);for(let[w,x]of[[0,-16],[16,0],[0,16],[-16,0]])m(w*0.85,x*0.85,w,x)},uploader:()=>{S("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),B(0,20,0,-6),m(-12,20,12,20)},codec:()=>{S("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),S("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),m(-3,-3,3,-3),m(-3,4,3,4)},compactor:()=>{for(let w of[-9,0,9])m(-6,w,6,w,{strokeWidth:f*1.3});B(-21,0,-10,0),B(21,0,10,0),m(-21,-14,-21,14),m(21,-14,21,14)},sweeper:()=>{m(16,-20,-2,4,{strokeWidth:f*1.3}),h([[-2,2],[5,8],[-6,20],[-18,12]]);for(let w of[0.3,0.6])m(-2+7*w,2+6*w,-18+18*w,12+8*w);b(12,16,2.5),b(18,12,2)},cache:()=>{h([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{b(0,0,36),m(-6,-9,-6,4,{strokeWidth:f*1.5}),m(6,-9,6,4,{strokeWidth:f*1.5}),m(0,10,0,16)},ui:()=>{y(-21,-15,42,30),m(-21,-7,21,-7);for(let w=0;w<3;w++)b(-16+w*6,-11,3);y(-15,-2,14,11),m(4,0,15,0),m(4,6,12,6)},tool:()=>{y(-21,-15,42,30),p([[-13,-6],[-5,0],[-13,6]],{strokeWidth:f*1.3}),m(-1,7,11,7,{strokeWidth:f*1.3})},docs:()=>{h([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),p([[6,-20],[6,-11],[15,-11]]);for(let w of[-4,3,10])m(-8,w,9,w,{strokeWidth:f*0.8})},sdk:()=>{h([[-15,-6],[5,-6],[5,16],[-15,16]]),h([[-15,-6],[-6,-16],[14,-16],[5,-6]]),h([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{b(0,0,22),b(0,0,8);for(let w=0;w<8;w++){let x=w*Math.PI/4;m(Math.cos(x)*11,Math.sin(x)*11,Math.cos(x)*16,Math.sin(x)*16,{strokeWidth:f*1.4})}}};(A[t]||A.module)()}storeGlyph(t,e,s,n,o,a){let i=o/44,c={x:s-20*i,y:n-16*i,w:40*i,h:30*i},d=os[t]||"pages";if(d==="key"){this.glyph("keys",e,s,n,o,a);return}this.outline(d,e,c,{cls:a||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let o=this.rc,a=(h,b)=>this.R(h,b,e),{mini:i,cls:c,...d}=n,f=(h)=>this.O({...d,...h}),{x:l,y:r,w:g,h:u}=s,m=c||"k-ink",p=i||1;if(t==="cylinder"){let h=10*p;a(m,o.ellipse(l+g/2,r+h,g,h*2,f())),a(m,o.line(l,r+h,l,r+u-h,f())),a(m,o.line(l+g,r+h,l+g,r+u-h,f())),a(m,o.path(`M ${l} ${r+u-h} A ${g/2} ${h} 0 0 0 ${l+g} ${r+u-h}`,f()));return}if(t==="bucket"){let h=13*p,b=Math.min(16*p,g*0.08);a(m,o.ellipse(l+g/2,r+h,g,h*2,f())),a(m,o.line(l,r+h,l+b,r+u,f())),a(m,o.line(l+g,r+h,l+g-b,r+u,f())),a(m,o.path(`M ${l+b} ${r+u} Q ${l+g/2} ${r+u+9*p} ${l+g-b} ${r+u}`,f()));return}if(t==="key"||t==="external"){let h=12*p;a(m,o.path(`M ${l+h} ${r} L ${l+g-h} ${r} Q ${l+g} ${r} ${l+g} ${r+h} L ${l+g} ${r+u-h} Q ${l+g} ${r+u} ${l+g-h} ${r+u} L ${l+h} ${r+u} Q ${l} ${r+u} ${l} ${r+u-h} L ${l} ${r+h} Q ${l} ${r} ${l+h} ${r} Z`,f()));return}if(t==="page"){a(m,o.polygon([[l,r],[l+g-18,r],[l+g,r+18],[l+g,r+u],[l,r+u]],f())),a(m,o.polygon([[l+g-18,r],[l+g-18,r+18],[l+g,r+18]],f({strokeWidth:1.4})));return}if(a(m,o.rectangle(l,r,g,u,f())),t==="service")a(m,o.line(l+6,r+4,l+6,r+u-4,f({strokeWidth:1.4})));if(t==="app"){a(m,o.line(l,r+20,l+g,r+20,f({strokeWidth:1.6})));for(let h=0;h<3;h++)a("k-ink2",o.circle(l+13+h*12,r+10,6,f({strokeWidth:1.2})))}if(t==="package")a(m,o.line(l,r+14,l+g,r+14,f({strokeWidth:1.4}))),a("k-ink2",o.line(l+g/2,r,l+g/2,r+14,f({strokeWidth:1.4})));if(t==="pages")a("k-ink3",o.linearPath([[l+6,r],[l+6,r-6],[l+g+6,r-6],[l+g+6,r+u-6],[l+g,r+u-6]],f({strokeWidth:1.3})));if(t==="chip")for(let h=0;h<7;h++){let b=l+(h+0.5)*g/7;a(m,o.line(b,r+u,b,r+u+8*p,f({strokeWidth:1.8*Math.max(p,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],o=n.k,a=this.sil(t),{x:i,y:c,w:d,h:f}=s;this.seed=bt(`block-${t.id}`);let l=!!this.o.compact,r=this.el("g",{class:"block","data-block":t.id,tabindex:l?null:0,role:l?null:"button","aria-label":l?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:c-8,width:d+16,height:f+16},r);let g=this.el("g",{class:"ring"},r);this.R("k-hl",this.rc.rectangle(i-7,c-7,d+14,f+14,this.O({strokeWidth:5,roughness:1.8})),g),this.el("rect",{class:"paper",x:i+2,y:c+2,width:d-4,height:f-4,rx:6},r);let u=this.doodle(),m=this.unbuilt(t),p={strokeWidth:2.3,...m?{strokeLineDash:[9,6],roughness:1.5}:{}};if(a==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,c+f-15,d-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),r);if(this.outline(a,r,s,p),r.addEventListener("click",(C)=>{if(this.dragMoved)return;C.stopPropagation(),this.pickShape(t.id)}),r.addEventListener("keydown",(C)=>{if(C.key==="Enter"||C.key===" ")C.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:r,box:s},l){if(this.text(r,i+o.l,c+o.t+this.ty.name.size-3,n.name,this.ty.name,""),m)this.pill(r,i+o.l,c+f-o.b-19,t.status,"warn");this.drawBadges(t,r);return}if(a==="actor")u.person(r,i+d-22,c+16,0.62),this.R("k-ink2",this.rc.rectangle(i+d-44,c+22,11,19,this.O({strokeWidth:1.3})),r);if(a==="service")u.gear(r,i+d-21,c+25,7);if(a==="worker")u.cycle(r,i+d-21,c+25,8);if(a==="external")u.plug(r,i+d-21,c+25);if(a==="key")u.key(r,i+d-42,c+28,0.38);if(t.kind==="log")for(let C=0;C<4;C++)this.R("k-ink2",this.rc.rectangle(i+d-o.r-68+C*17,c+f-o.b-15,13,9,this.O({strokeWidth:1.1,roughness:0.7})),r);let h=c+o.t+this.ty.name.size-3;this.text(r,i+o.l,h,n.name,this.ty.name,""),h+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(r,i+o.l,h,n.role,this.T.role,"t-ink2");let b=c+o.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(r,i+o.l,b,n.strip),b+=44;for(let C of n.heaps){let B=Math.max(46,C.lines.length*this.T.heap.lh+18);this.drawHeapIn(r,C,{x:i+10,y:b,w:d-20,h:B}),b+=B+8}let y=this.tagOf(t),L=c+f-o.b-19,S=i+o.l;if(y)S=this.pill(r,S,L,y,"")+6;if(m)this.pill(r,S,L,t.status,"warn");this.drawBadges(t,r)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let o=this.el("g",{class:"strip"},t);n.forEach((a,i)=>{let c=e+16+i*46;if(this.glyph((this.shapeOf(a)||{}).shape||"module",o,c,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(c+19,s+18,c+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),o)}),this.el("title",{},o).textContent=n.map((a)=>this.labelOf(a)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return ct(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,o){let a=this.pillW(n),i=this.el("g",{class:`pill ${o}`},t);return this.el("rect",{x:e,y:s,width:a,height:17,rx:8.5},i),this.text(i,e+7,s+12.5,[n.toUpperCase()],this.T.tag,`t-caps ${o==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+a}markList(t,e,s,n){let o=n.size+9;return t.map((a)=>{let i=a.tone==="ask",c=i?`? ${a.text}`:Me[a.tone]?`${Me[a.tone]} ${a.text}`:a.text,d=ct(c,n)+16,f=e-d;return e=f-6,i?{d:a,label:c,ask:i,x:f,y:s-3,w:d,h:27,ty:n}:{d:a,label:c,ask:i,x:f,y:s-o/2+7,w:d,h:o,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((a)=>a.x)),o=Math.min(...s.map((a)=>a.y));return{x:n-4,y:o-3,w:Math.max(...s.map((a)=>a.x+a.w))-n+8,h:Math.max(...s.map((a)=>a.y+a.h))-o+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=it(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let c=this.el("g",{class:"bub"},t);this.el("title",{},c).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(c,e.x,e.y,e.w),this.text(c,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let o={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],a=this.el("g",{class:`bd ${yn[e.d.tone]}`},t);this.el("title",{},a).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},a),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},a);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},a);if(Me[e.d.tone]){let c=this.el("tspan",{class:o},i);c.textContent=Me[e.d.tone];let d=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":o},i);d.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${o}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let a=1;a<t.length-1;a++){let[i,c]=t[a-1],[d,f]=t[a],[l,r]=t[a+1],g=Math.hypot(d-i,f-c)||1,u=Math.hypot(l-d,r-f)||1,m=Math.min(s,g/2,u/2);n+=` L ${d-(d-i)/g*m} ${f-(f-c)/g*m} Q ${d} ${f} ${d+(l-d)/u*m} ${f+(r-f)/u*m}`}let o=t[t.length-1];return`${n} L ${o[0]} ${o[1]}`}drawArrow(t,e,s,n,o,a,i){this.R(a,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[c,d]=e[e.length-2],[f,l]=e[e.length-1],r=Math.atan2(l-d,f-c),g=9+s*1.6,u=(h)=>[f-Math.cos(r)*h,l-Math.sin(r)*h],m=(h,b)=>[f-Math.cos(r)*(h+g)+Math.cos(r+Math.PI/2)*b*g*0.5,l-Math.sin(r)*(h+g)+Math.sin(r+Math.PI/2)*b*g*0.5];if(o==="fill"){let[h,b,y]=[u(0),m(0,1),m(0,-1)];this.el("path",{d:`M ${h[0]} ${h[1]} L ${b[0]} ${b[1]} L ${y[0]} ${y[1]} Z`,class:i},t);return}let p=(h)=>{let b=u(h),y=m(h,1),L=m(h,-1);this.R(a,this.rc.linearPath([y,b,L],this.O({strokeWidth:s,roughness:0.6})),t)};if(p(0),o==="double")p(7)}drawAck(){if(this.o.compact)return;this.seed=bt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((L)=>this.SM.on[L].includes(t)),n=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,[o,a]=n;if(this.band&&n.length>2){let L=-1;for(let S=0;S<n.length-1;S++){let C=Math.hypot(n[S+1][0]-n[S][0],n[S+1][1]-n[S][1]);if(C>L)L=C,o=n[S],a=n[S+1]}}let i=Math.abs(o[1]-a[1])<Math.abs(o[0]-a[0]),c=(L)=>{let S=o[0]+(a[0]-o[0])*L,C=o[1]+(a[1]-o[1])*L;return{cx:S,cy:C,bar:i?{x:S-4,y:C-19,w:8,h:38}:{x:S-19,y:C-4,w:38,h:8}}},d=this.obstacles(),f=(L)=>d.reduce((S,C)=>S+Se(it(L.bar,2),C),0),l=[0.3,0.2,0.42,0.12,0.55,0.65].map(c).filter((L)=>this.place.free(it(L.bar,6))),r=[...this.routes.filter(Boolean).map((L)=>L.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],g=(L)=>!r.some((S)=>this.crossesRect(S,L)),u=[this.waitSize(e,140),this.waitSize(e,80)],m=({cx:L,cy:S,bar:C},B)=>(i?[[C.x+C.w+3,S-B.h-3],[C.x+C.w+3,S+3],[C.x-B.w-3,S-B.h-3],[C.x-B.w-3,S+3],[L-B.w/2,C.y-B.h-2],[L-B.w/2,C.y+C.h+2]]:[[C.x+C.w+4,S-B.h/2],[C.x-B.w-4,S-B.h/2],[L+3,C.y-B.h-2],[L+3,C.y+C.h+2]]).map(([A,w])=>({x:A,y:w,w:B.w,h:B.h})),p=(L)=>!this.band||L.x>=this.band.x0&&L.x+L.w<=this.band.x1,h=[!0,!1].flatMap((L)=>[!0,!1].flatMap((S)=>l.flatMap((C)=>u.flatMap((B)=>m(C,B).filter((A)=>this.place.free(A)&&(!L||p(A))&&(!S||g(A))).map((A)=>({x:C,r:A,z:B}))))))[0],b=h?h.x:l[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(c).reduce((L,S)=>f(S)<f(L)?S:L);this.place.add(it(b.bar,3)),this.checks[`bar${t}`]=it(b.bar,3);let y=h?{r:h.r,z:h.z}:{r:this.place.around(u[0],it(b.bar,4),r),z:u[0]};if(h)this.place.add(y.r);if(y.r)this.checks[`lab${t}`]=y.r;return{...b,horiz:i,cap:y}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:o,horiz:a,cap:i}=this.bars[t],c=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},c).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:o.x,y:o.y,width:o.w,height:o.h},c),this.R("k-red",this.rc.rectangle(o.x,o.y,o.w,o.h,this.O({strokeWidth:1.8,roughness:0.6})),c);for(let f=1;f<4;f++){let l=f/4;if(a)this.R("k-red",this.rc.line(o.x,o.y+o.h*l-3,o.x+o.w,o.y+o.h*l+3,this.O({strokeWidth:2.2,roughness:0.4})),c);else this.R("k-red",this.rc.line(o.x+o.w*l-3,o.y,o.x+o.w*l+3,o.y+o.h,this.O({strokeWidth:2.2,roughness:0.4})),c)}if(this.el("circle",{cx:a?s:o.x,cy:a?o.y:n,r:4,class:"disc stop"},c),this.placed.push(it(o,4)),!i.r)return;let d=this.el("g",{class:"ack-lab"},c);this.drawRows(d,i.r,i.z,"plain"),d.querySelectorAll("text").forEach((f)=>f.setAttribute("class","t-red halo")),this.placed.push(i.r)}fitInline(){return!!(this.o.noCompact&&!this.o.dialog&&!this.o.fill)}wideInline(){return this.fitInline()&&this.st.layout==="wide"}frameW(t=this.st.stack){if(!this.fitInline())return 0;let e=this.canvas.getBoundingClientRect().width;return e?Math.max(0,Math.floor(e/0.84-this.margin(!1,t)*2)-2):0}frameBand(){let t=this.frameW();if(!t||!this.G?.colX?.length)return null;let e=[...Object.values(this.G.box),...Object.values(this.G.noteObs||{}),...this.G.frames.flatMap((i)=>i.label?[i.rect,i.label]:[i.rect])];this.routes.forEach((i,c)=>{if(i&&!this.rec.has(c))for(let[d,f]of i.pts)e.push({x:d-6,y:f-6,w:12,h:12})});for(let i of this.SM?.rails||[]){let c=this.routes[i.link];if(!c)continue;let d=this.B.spine.steps[i.i]?.waitsFor?24:6;for(let[f,l]of he([...c.pts].reverse(),-13))e.push({x:f-d,y:l-d,w:d*2,h:d*2})}let s=Math.min(...e.map((i)=>i.x)),n=Math.max(...e.map((i)=>i.x+i.w)),o=Math.max(0,t-(n-s)),a=this.st.stack?Math.max(0,Math.min(o,26-(this.G.colX[0]-s))):o/2;return{x0:s-a,x1:n+(o-a)}}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}dialogBand(){if(!this.o.dialog||!this.G?.ext)return null;let t=this.canvas.getBoundingClientRect().width,e=t?Math.max(0,Math.floor(t/0.84-this.margin(!1,this.st.stack)*2)-2):0;if(!e)return null;let s=Math.max(0,e-this.G.ext.w);return{x0:this.G.ext.x-s/2,x1:this.G.ext.x+this.G.ext.w+s/2}}drawLinks(){let t=this.B,e=Pe(this.obstacles(),this.band||this.stackBand(),this.st.stack);this.place=e,this.placed=[];let s=this.G.frames.map(({rect:l})=>[[l.x,l.y],[l.x+l.w,l.y],[l.x+l.w,l.y+l.h],[l.x,l.y+l.h],[l.x,l.y]]),n=[...this.routes.filter(Boolean).map((l)=>l.pts),...s];this.labEls=[],this.linkEls=[];let o=(l,r,g)=>{let u=e(l,r,g);if(u)this.placed.push(u.r);return u};this.leads=[];let a=(l,r,g)=>{if(!r||!r.leader)return;this.leads.push(r.leader),this.R(`${g||"k-ink3"} lead`,this.rc.line(r.leader[0][0],r.leader[0][1],r.leader[1][0],r.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),l)};this.leader=a,this.railPts={};for(let l of this.SM.rails)this.railPts[l.i]=he([...this.routes[l.link].pts].reverse(),-13);this.loosePts={};for(let l of this.SM.free){let r=t.spine.steps[l];if(r.from!==r.to)this.loosePts[l]=this.loose(r.from,r.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((l,r)=>{if(l.waitsFor)this.bars[r]=this.waitBar(r,l.waitsFor)});let i=this.layers.spine,c=(l)=>{let r=t.spine.steps[l],g=this.el("g",{class:"step","data-step":l},i);this.seed=bt(`spine-free-${l}`),this.drawLoose(g,r,t.spine.steps,"marker",!1,this.T.step,l,this.el("g",{class:"step","data-step":l},this.layers.spineRing),e,n),this.wireStep(g,l,null)},d=this.st.stack?this.SM.free.filter((l)=>t.spine.steps[l].from===t.spine.steps[l].to):[];for(let l of d)c(l);let f=t.links.map((l,r)=>r).sort((l,r)=>(this.SM.on[r]?1:0)-(this.SM.on[l]?1:0)||(this.rec.has(l)?1:0)-(this.rec.has(r)?1:0)||l-r);for(let l of f){let r=t.links[l],g=this.routes[l],u=!!this.SM.on[l],m=wn[r.kind];this.seed=bt(`link-${l}-${r.from}-${r.to}`);let p=this.rec.has(l)&&!u?" rec":"",h=this.el("g",{class:`link${p}`,"data-link":l},this.layers.links);this.drawArrow(h,g.pts,u?2.8:m.sw,u?null:m.dash,u?"fill":m.head,u?"k-marker":m.cls,u?"fh-marker":m.fh),this.linkEls[l]=h;let b=this.linkLabel(l);if(!b)continue;let y=o(b,g.pts,n.filter((S)=>S!==g.pts));if(!y)continue;let L=this.el("g",{class:`lab${p}`,"data-link":l},this.layers.labels);if(a(L,y),this.drawRows(L,y.r,b,u?"spine":"plain",u?(S,C)=>this.wireStep(S,C.n,null):null),u&&r.label){let S=this.rowsOf([{text:r.label}],this.T.link),C=this.el("g",{class:"lab plain gone","data-link":l},this.layers.labels);this.drawRows(C,{x:y.r.x+(y.r.w-S.w)/2,y:y.r.y+(y.r.h-S.h)/2,w:S.w,h:S.h},S,"plain"),this.labEls.push({g:C,i:l,plain:!0})}this.labEls.push({g:L,i:l,spine:u})}for(let l of this.SM.rails){let r=this.railPts[l.i];this.seed=bt(`rail-${l.i}`);let g=this.el("g",{class:"step","data-step":l.i},i);this.drawArrow(g,r,1.6,null,"open","k-marker","fh-marker");let u=this.rowsOf([{n:l.i,text:t.spine.steps[l.i].say,tone:"marker"}],this.T.step),m=o(u,r,n);if(m)a(g,m,"k-marker"),this.drawRows(g,m.r,u,"spine");this.wireStep(g,l.i,null)}for(let l of this.SM.free)if(!d.includes(l))c(l);this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,o]=[t,e].sort(),a=this.go(n,o,this.taken).pts;return{pts:he(n===t?a:[...a].reverse(),9)}}drawLoose(t,e,s,n,o,a,i,c,d,f=[]){let l=this.rowsOf([{n:i,text:e.say,tone:n}],a),r=this.el("g",{class:"step","data-step":i}),g=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",u=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let b=this.G.box[e.from],y=this.heapBox(e),L=c||t;if(y){let B=this.el("g",{class:"hl"},L);this.R("k-hl",this.rc.rectangle(y.x-4,y.y-4,y.w+8,y.h+8,this.O({strokeWidth:8,roughness:1.2})),B),this.R(g,this.rc.rectangle(y.x-3,y.y-3,y.w+6,y.h+6,this.O({strokeWidth:2.4,roughness:1.1})),L);let A=d.around(l,{x:b.x,y:y.y,w:b.w,h:b.y+b.h-y.y},f);if(A){let w=(H,_,G,U)=>_<G?[_,G-3]:H>U?[H,U+3]:Array(2).fill((Math.max(H,G)+Math.min(_,U))/2),[x,$]=w(A.x,A.x+A.w,y.x,y.x+y.w),[T,z]=w(A.y,A.y+A.h,y.y,y.y+y.h),F=[[x,T],[$,z]];this.drawArrow(t,F,2,o?[8,6]:null,"fill",g,g.replace("k-","fh-")),this.drawRows(r,A,l,u),this.placed.push(A)}return t.append(r),r}let S=this.el("g",{class:"hl"},L);this.R("k-hl",this.rc.rectangle(b.x-9,b.y-9,b.w+18,b.h+18,this.O({strokeWidth:9,roughness:1.2})),S),this.R(g,this.rc.rectangle(b.x-6,b.y-6,b.w+12,b.h+12,this.O({strokeWidth:2.4,roughness:1.3,...o?{strokeLineDash:[10,7]}:{}})),L);let C=d.around(l,it(b,8),f);if(C)this.drawRows(r,C,l,u),this.placed.push(C);return t.append(r),r}let m=this.loose(e.from,e.to,s),p=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(m.pts),this.O({strokeWidth:12,roughness:0.5})),p),this.drawArrow(this.el("g",{class:"loose"},t),m.pts,2.6,o?[11,8]:null,"fill",g,g.replace("k-","fh-"));let h=d(l,m.pts,[...f,m.pts],f.length>0);if(h)this.leader(r,h,g),this.drawRows(r,h.r,l,u),this.placed.push(h.r);return t.append(r),r}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((o)=>t.at.includes(o)||t.flows.some((a)=>this.flows[a]&&(this.flows[a].from===o||this.flows[a].to===o)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,o){let a=e.y+3;for(let i of s.rows){let c=this.el("g",{},t);this.el("rect",{x:e.x,y:a-2,width:e.w,height:i.h+4,fill:"transparent"},c);let d=e.x+4;if(i.n!=null){let g=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:d+11,cy:a+11,r:11,class:`disc${g}`},c),this.text(c,d+11,a+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),d+=28}let f=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",l=s.ty.lh,r=i.n!=null&&i.lines.length===1?a+11-l/2:a;if(this.text(c,d,r+s.ty.size-2,i.lines,s.ty,`${f} halo`),o&&i.n!=null)o(c,i);a+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s,n)=>{let o=this.G.noteSpots&&this.G.noteSpots.get(n);if(o){this.placed.push(o.r),this.drawSticky(this.layers.notes,o.inner,o.lines,o.text);return}let a=this.st.stack&&this.band?Math.min(130,Math.max(84,this.band.x1-(this.G.colX[0]+this.G.colW[0])-52)):this.st.stack?130:176,i=lt(s.text,a,this.T.note),c=Math.max(...i.map((r)=>ct(r,this.T.note)))+24,d=i.length*this.T.note.lh+18;if(s.link){let[r,g]=s.link.map((h)=>this.B.owner[h]),u=this.B.links.findIndex((h)=>h.from===r&&h.to===g||h.from===g&&h.to===r),m=u>=0&&this.routes[u];if(!m)return;let p=this.place({w:c+8,h:d+8},m.pts,e);if(!p)return;if(this.placed.push(p.r),p.leader)this.R("k-ink3 lead",this.rc.line(p.leader[0][0],p.leader[0][1],p.leader[1][0],p.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,it(p.r,-4),i,s.text);return}let f=this.G.box[s.block];if(!f)return;let l=this.place.around({w:c+8,h:d+8},it(f,2),e,this.extent());if(!l)return;this.placed.push(l),this.drawSticky(this.layers.notes,it(l,-4),i,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((r)=>r.flows)):null;this.litLinks=e?new Set(this.B.links.map((r,g)=>r.flows.some((u)=>s.has(u))?g:-1).filter((r)=>r>=0)):null;for(let r of this.labEls||[]){let g=e&&e.steps.some((m)=>m.from!==m.to&&this.linkFor(m.from,m.to)===r.i),u=!!e&&!this.litLinks.has(r.i);r.g.classList.toggle("gone",r.plain?!e||g||u:r.spine&&!!e||!!g||u)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((r)=>r instanceof Element?this.boxOf(r):r);for(let r of this.labEls||[])if(!r.g.classList.contains("gone"))n.push(this.boxOf(r.g));let o=Pe(n,this.band||this.stackBand()||this.dialogBand(),this.st.stack),a={};e.steps.forEach((r)=>{if(r.from!==r.to){let g=this.linkFor(r.from,r.to);if(g>=0){let u=this.B.links[g].from===r.from?"f":"r";(a[g]=a[g]||new Set).add(u)}}});let i={};e.steps.forEach((r,g)=>{if(r.from!==r.to){let u=this.linkFor(r.from,r.to);if(u>=0){let m=a[u].size>1?`${u}:${this.B.links[u].from===r.from?"f":"r"}`:String(u);(i[m]=i[m]||[]).push(g)}}});let c=this.routes.filter(Boolean).map((r)=>r.pts),d=e.steps.map((r)=>r.from!==r.to&&this.linkFor(r.from,r.to)<0?this.loose(r.from,r.to,e.steps).pts:null),f=[],l=new Set;e.steps.forEach((r,g)=>{let u=r.risk?"red":r.stop?"ink2":"marker",m=r.from===r.to?-1:this.linkFor(r.from,r.to);this.seed=bt(`path-${e.id}-${g}`);let p=this.el("g",{class:"step","data-step":g},t);if(m<0){let h=this.drawLoose(p,r,e.steps,u,!!r.risk,this.T.step,g,this.el("g",{class:"step","data-step":g},this.layers.pathRing),o,[...c,...d.filter((b,y)=>b&&y!==g)]);if(r.stop){let b=this.boxOf(p);this.octagon(p,b.x-12,b.y+11)}this.wireStep(h,g,e),f.push(h)}else{let h=this.routes[m].pts,b=this.B.links[m].from===r.from,y=a[m].size>1,L=b?h:y?he([...h].reverse(),-11):[...h].reverse(),S=y?`${m}:${b?"f":"r"}`:String(m),C=this.el("g",{class:"hl"},p);this.R("k-hl",this.rc.path(this.arrowPath(L),this.O({strokeWidth:12,roughness:0.5})),C);let B=u==="red"?"k-red":u==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(p,L,2.8,r.risk?[11,8]:null,"fill",B,B.replace("k-","fh-")),r.stop){let A=L.length>2?L[Math.floor(L.length/2)]:[(L[0][0]+L[1][0])/2,(L[0][1]+L[1][1])/2];this.octagon(p,A[0],A[1]),o.add({x:A[0]-12,y:A[1]-12,w:24,h:24})}if(!l.has(S)){l.add(S);let A=i[S].map(($)=>{let T=e.steps[$];return{n:$,text:T.say,tone:T.risk?"red":T.stop?"ink2":"marker"}}),w=this.rowsOf(A,this.T.step),x=o(w,L,c,!0);if(x){let $=this.el("g",{class:"step","data-step":g},t);this.leader($,x,"k-marker"),this.drawRows($,x.r,w,"spine",(T,z)=>this.wireStep(T,z.n,e)),f.push($)}}}this.wireStep(p,g,e)}),t.append(...f)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(o,a)=>[e+Math.cos(Math.PI/8+a*Math.PI/4)*10,s+Math.sin(Math.PI/8+a*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((o)=>o.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((x)=>this.items[x]),n=new Set(s),o=(x)=>this.items[x]&&this.items[x].type==="component",a=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=a&&a.scope==="process"?this.B.blocks.filter((x)=>x.id!==t&&x.frame===a.id).map((x)=>x.id):[],c=(x)=>{if(n.has(x))return x;let $=this.blockOf[x];if(!$||$===t)return null;return i.includes($)?`sib:${$}`:`ghost:${$}`},d=Object.values(this.flows).filter((x)=>n.has(x.from)||n.has(x.to)),f=this.walkFlows(),l=e.kind==="worker",r=(x)=>x.kind!=="control"&&(l||x.critical||x.mode==="sync"),g=d.filter((x)=>n.has(x.to)&&o(x.to)&&!n.has(x.from)&&c(x.from)&&x.kind!=="control"),u=g.filter((x)=>f.has(x.id)).sort((x,$)=>f.get(x.id)-f.get($.id)),m=g.filter((x)=>x.kind==="sync"),p=[...new Set((u.length?u:m.length?m:g).map((x)=>x.to))],h={},b=(x)=>{h[x]=0;let $=[x];while($.length){let T=$.shift();for(let z of d){if(z.from!==T||!n.has(z.to)||!o(z.to)||Object.hasOwn(h,z.to)||!r(z))continue;h[z.to]=h[T]+1,$.push(z.to)}}};for(let x of p)if(!Object.hasOwn(h,x))b(x);if(!Object.keys(h).length&&s.some(o))b(s.find(o));let y=(x)=>d.some(($)=>f.has($.id)&&($.from===x||$.to===x)),L=Object.keys(h).sort((x,$)=>h[x]-h[$]||(y($)?1:0)-(y(x)?1:0)||s.indexOf(x)-s.indexOf($)),S=new Set(L),C={};for(let x of s){if(!o(x)||S.has(x))continue;let $=d.filter((z)=>z.kind==="control"&&(z.from===x&&S.has(z.to)||z.to===x&&S.has(z.from)));if(!$.length)continue;let T=$.map((z)=>z.from===x?z.to:z.from).sort((z,F)=>h[z]-h[F])[0];C[x]=T}let B=s.filter((x)=>this.items[x].type==="store"&&this.items[x].medium==="memory"),A=s.filter((x)=>o(x)&&!S.has(x)&&!C[x]),w=s.filter((x)=>!o(x)&&!B.includes(x));return{b:e,ids:s,mine:n,node:c,touching:d,path:L,depth:h,guards:C,heap:B,rest:A,others:w,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,o=lt(s.label,n,this.T.member),a=this.shapeOf(t),i=a&&a.role?lt(a.role,n,this.T.mrole):[],c=s.status!=="live",d=a&&a.shape==="guard"?20:0;return{name:o,role:i,h:Math.max(78,14+o.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(c?20:0)+14+d)}}memberPath(t,e){let{x:s,y:n,w:o,h:a}=e;if(t==="gate")return`M ${s} ${n} L ${s+o} ${n+a*0.12} L ${s+o} ${n+a*0.88} L ${s} ${n+a} Z`;if(t==="relay")return`M ${s} ${n} H ${s+o-16} L ${s+o} ${n+a/2} L ${s+o-16} ${n+a} H ${s} L ${s+8} ${n+a/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+o} V ${n+a-24} Q ${s+o} ${n+a-8} ${s+o/2} ${n+a} Q ${s} ${n+a-8} ${s} ${n+a-24} Z`;let i=t==="watcher"?Math.min(a/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+o} V ${n+a} H ${s} Z`;return`M ${s+i} ${n} H ${s+o-i} Q ${s+o} ${n} ${s+o} ${n+i} V ${n+a-i} Q ${s+o} ${n+a} ${s+o-i} ${n+a} H ${s+i} Q ${s} ${n+a} ${s} ${n+a-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>ct(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[o,a]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,c=lt(e.name,n-i-12,this.T.link);return{w:n,h:o+c.length*this.T.link.lh+a,name:c,sil:s,top:o,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,o=this.G.box[e],a=pe.has(n.kind),i=this.walkFlows(),c={},d={},f=60,l=30,r=lt(n.name,520,this.T.title),g=lt(n.role,560,this.T.role),u=r.length*this.T.title.lh+g.length*this.T.role.lh+50,m=new Map;for(let M of s.touching){let W=s.node(M.from),D=s.node(M.to);if(!W||!D||W===D)continue;let Q=[W,D].sort().join("|");if(!m.has(Q))m.set(Q,{a:W,z:D,flows:[],back:!1,nums:[]});let N=m.get(Q);if(N.flows.push(M),W!==N.a)N.back=!0}for(let[M,W]of i){let D=this.flows[M];if(!D)continue;let Q=s.node(D.from),N=s.node(D.to);if(Q&&N&&Q!==N){let tt=m.get([Q,N].sort().join("|"));if(tt)tt.nums.push([W,D]);continue}if(Q&&Q===N&&Q.startsWith("ghost:")){let tt=[...m.values()].filter((et)=>(et.a===Q||et.z===Q)&&et.nums.length).sort((et,ot)=>ot.flows.filter((rt)=>rt.critical).length-et.flows.filter((rt)=>rt.critical).length)[0];if(tt)tt.nums.push([W,D])}}let p=[...m.values()];for(let M of p){M.nums.sort((Q,N)=>Q[0]-N[0]),M.strength=Math.max(...M.flows.map((Q)=>Q.kind==="control"?0:Q.mode==="async"?1:2));let W=M.flows.find((Q)=>s.node(Q.from)===M.a&&i.has(Q.id))||M.flows.find((Q)=>s.node(Q.from)===M.a)||M.flows[0],D=M.flows.map((Q)=>Q.label).find(Boolean);if(M.size=M.nums.length?this.rowsOf(M.nums.map(([Q,N])=>({n:Q-1,text:N.label||this.walkSteps()[Q-1].say,tone:"marker"})),this.T.link,104):D?this.rowsOf([{text:W.label||D}],this.T.link,104):null,W&&s.node(W.from)!==M.a)[M.a,M.z]=[M.z,M.a]}let h=new Set(s.path),b=(M)=>M.nums.length>0||[M.a,M.z].some((W)=>s.heap.includes(W)||W.startsWith("sib:"))||h.has(M.a)&&h.has(M.z)||s.guards[M.a]===M.z||s.guards[M.z]===M.a||(h.has(M.a)||h.has(M.z))&&s.mine.has(M.a)&&s.mine.has(M.z);for(let M of p)M.tier=b(M)?0:2;let y=(M)=>M.strength*10+M.flows.filter((W)=>W.critical).length;for(let M of new Set(p.flatMap((W)=>[W.a,W.z]))){if(h.has(M)||p.some((D)=>D.tier<2&&(D.a===M||D.z===M)))continue;let W=p.filter((D)=>D.a===M||D.z===M).sort((D,Q)=>y(Q)-y(D))[0];if(W)W.tier=1}let L=(M,W)=>Math.max(0,...p.filter((D)=>D.size&&D.tier<2&&(D.a===M&&D.z===W||D.a===W&&D.z===M)).map((D)=>D.size.w));if(a){let M=s.ids.filter((et)=>this.items[et].type==="store"),W=s.ids.filter((et)=>this.items[et].type!=="store"),D=u;for(let et of M){let ot=this.contentsCard(this.items[et]);c[et]={x:0,y:D,w:ot.w,h:ot.h},d[et]={kind:"card",card:ot},D+=ot.h+f}let Q=Math.max(...M.map((et)=>c[et].w)),N=Math.max(90,...W.map((et)=>Math.max(...M.map((ot)=>L(et,ot)+30)))),tt=u;for(let et of W){let ot=this.memberW(et,200),rt=this.memberSize(et,ot);c[et]={x:Q+N,y:tt,w:ot,h:rt.h},d[et]={kind:"member",size:rt},tt+=rt.h+f}}else{let M=[];for(let E of s.path)(M[s.depth[E]]=M[s.depth[E]]||[]).push(E);let W={},D={};M.forEach((E,O)=>E.forEach((I,V)=>{W[I]=O,D[I]=V}));let Q={};for(let[E,O]of Object.entries(s.guards))(Q[O]=Q[O]||[]).push(E);for(let[E,O]of Object.entries(Q)){let I=W[E],V=Math.min(...M[I].map((K)=>D[K])),Y=Math.max(...M[I].map((K)=>D[K])),j=V;O.forEach((K,q)=>{if(W[K]=I,q%2===0)j-=1,D[K]=j;else Y+=1,D[K]=Y;M[I].push(K)})}let N=Object.keys(W),tt=M.length,et=M.map((E)=>Math.max(...E.map((O)=>this.memberW(O,196)))),ot={};for(let E of N)ot[E]=this.memberSize(E,et[W[E]]);let rt=[...new Set(N.map((E)=>D[E]))].sort((E,O)=>E-O),ft=Object.fromEntries(rt.map((E)=>[E,Math.max(...N.filter((O)=>D[O]===E).map((O)=>ot[O].h))])),gt=[];for(let E=0;E<tt-1;E++){let O=64;for(let I of M[E])for(let V of M[E+1])if(D[I]===D[V])O=Math.max(O,L(I,V)+24);gt[E]=Math.min(O,150)}let Ct=[],Xt=0;for(let E=0;E<tt;E++)Ct[E]=Xt,Xt+=et[E]+(E<tt-1?gt[E]:0);let ke=Xt,ye={};rt.slice(0,-1).forEach((E,O)=>{let I=rt[O+1],V=52;for(let Y of N)for(let j of N)if(D[Y]===E&&D[j]===I&&W[Y]===W[j])V=Math.max(V,L(Y,j)?p.find((K)=>K.a===Y&&K.z===j||K.a===j&&K.z===Y).size.h+22:0);ye[E]=Math.min(V,110)});let ve={},se=u;rt.forEach((E)=>{ve[E]=se,se+=ft[E]+(ye[E]||0)});for(let E of N){let O=et[W[E]];c[E]={x:Ct[W[E]],y:ve[E in D?D[E]:0]+(ft[D[E]]-ot[E].h)/2,w:O,h:ot[E].h},d[E]={kind:"member",size:ot[E]}}let ne=se,oe=s.heap;if(oe.length){let E=N.filter((J)=>p.some((at)=>at.a===J&&oe.includes(at.z)||at.z===J&&oe.includes(at.a))).map((J)=>W[J]),O=E.length?Math.min(...E):0,I=E.length?Math.max(...E):tt-1;if(I===O&&tt>1)if(I<tt-1)I+=1;else O-=1;let V=tt?Ct[O]:0,Y=Math.max(tt?Ct[I]+et[I]-V:0,420),j=Y-120-this.pillW("in memory"),K=oe.map((J)=>{let at=this.shapeOf(J);return{m:J,name:lt(this.labelOf(J),j,this.T.member),role:lt(at&&at.role?at.role:this.items[J].what||"",j,this.T.mrole)}}),q=ne+f-12;for(let J of K){let at=Math.max(70,16+J.name.length*this.T.member.lh+J.role.length*this.T.mrole.lh+16);c[J.m]={x:V,y:q,w:Y,h:at},d[J.m]={kind:"heap",lines:J},q+=at+18}ne=q-18}let R=[...[...s.rest,...s.others].map((E)=>({id:E,w:this.memberW(E,196),h:this.memberSize(E,this.memberW(E,196)).h})),...s.sibs.map((E)=>({id:`sib:${E}`,w:226,h:this.sibSize(E).h}))];if(R.length){let E={...c},O=(j)=>{let K=p.filter((q)=>q.a===j||q.z===j).map((q)=>q.a===j?q.z:q.a).filter((q)=>E[q]).map((q)=>E[q].x+E[q].w/2);return K.length?K.reduce((q,J)=>q+J,0)/K.length:null};R.forEach((j,K)=>{let q=O(j.id);j.want=q==null?j.id.startsWith("sib:")?1/0:K*1000:q}),R.sort((j,K)=>(j.id.startsWith("sib:")?1:0)-(K.id.startsWith("sib:")?1:0)||j.want-K.want);let I=ne+f+10,V=Math.max(...R.map((j)=>j.h)),Y=0;for(let j of R){let K=Number.isFinite(j.want)?j.want-j.w/2:Y,q=Math.max(Y,Math.min(K,Y+40));c[j.id]={x:q,y:I+(V-j.h)/2,w:j.w,h:j.h},d[j.id]=j.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(j.id.slice(4))}:{kind:"member",size:this.memberSize(j.id,j.w)},Y=q+j.w+52}ne=I+V}}let S=Object.values(c),C=Math.max(...S.map((M)=>M.x+M.w),ct(r[0],this.T.title)+40),B=Math.max(...S.map((M)=>M.y+M.h)),A={x:-l,y:0,w:C+l*2,h:B+l},w=[...new Set(p.flatMap((M)=>[M.a,M.z]).filter((M)=>M.startsWith("ghost:")))].map((M)=>M.slice(6)),x=(M)=>{if(this.K[M].kind==="actor")return!0;let D=s.touching.filter((N)=>(this.blockOf[N.from]===M||this.blockOf[N.to]===M)&&N.kind!=="control"),Q=D.filter((N)=>i.has(N.id)).sort((N,tt)=>i.get(N.id)-i.get(tt.id))[0]||D.find((N)=>N.kind==="sync");if(Q)return this.blockOf[Q.from]===M&&s.path.includes(Q.to);return this.G.col[M]<this.G.col[e]},$=(M)=>{let W=p.filter((N)=>N.a===`ghost:${M}`||N.z===`ghost:${M}`).map((N)=>N.a===`ghost:${M}`?N.z:N.a).filter((N)=>c[N]),D=W.filter((N)=>s.path.includes(N)).sort((N,tt)=>s.depth[N]-s.depth[tt]),Q=(x(M)&&D.length?D.slice(0,1):W).map((N)=>c[N].y+c[N].h/2);return Q.length?Q.reduce((N,tt)=>N+tt,0)/Q.length:B/2},T=(M)=>Mt(Math.max(0,...p.filter((W)=>W.size&&W.tier<2&&M.some((D)=>W.a===`ghost:${D}`||W.z===`ghost:${D}`)).map((W)=>W.size.w))+24,64,160),z=w.filter(x),F=w.filter((M)=>!x(M)),H=(M,W)=>{let D=M.map((N)=>({o:N,s:this.ghostSize(N),c:$(N)})).sort((N,tt)=>N.c-tt.c),Q=-1/0;for(let N of D){let tt=Math.max(Q+26,N.c-N.s.h/2);c[`ghost:${N.o}`]={x:W(N.s.w),y:tt,w:N.s.w,h:N.s.h},d[`ghost:${N.o}`]={kind:"ghost",size:N.s,o:N.o},Q=tt+N.s.h}},_=T(z),G=T(F);H(z,(M)=>A.x-_-M),H(F,()=>A.x+A.w+G);let U=Object.values(c),P=Math.min(A.x,...U.map((M)=>M.x))-30,X=Math.min(0,...U.map((M)=>M.y))-26,xt=Math.max(A.x+A.w,...U.map((M)=>M.x+M.w))+30,Lt=Math.max(A.y+A.h,...U.map((M)=>M.y+M.h))+30,kt=xt-P,pt=Lt-X,nt=Math.min(o.w/kt,o.h/pt)*1.25,yt=[o.x+o.w/2,o.y+o.h/2],$t=yt[0]-kt*nt/2-P*nt,vt=yt[1]-pt*nt/2-X*nt,ut=this.el("g",{class:"inside-art",transform:`translate(${$t} ${vt}) scale(${nt})`},t);this.inK=nt,this.inBox={x:$t+P*nt,y:vt+X*nt,w:kt*nt,h:pt*nt};let Ft=s.path[0]&&c[s.path[0]],ee=z.length?c[`ghost:${z[0]}`]:Ft;this.inAnchor={x:$t+(ee?Math.min(ee.x,A.x)-30:P)*nt,y:vt+(Ft?Ft.y+Ft.h/2:pt/2)*nt},this.seed=bt(`inside-${e}`);let Ot=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(A.x,A.y,A.w,A.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),ut);let zt=this.el("g",{class:"in-title"},ut);this.text(zt,A.x+22,40,r,this.T.title,""),this.text(zt,A.x+22,40+(r.length-1)*this.T.title.lh+28,g,this.T.role,"t-ink2");let Et=[{x:A.x+14,y:8,w:Math.max(ct(r[0],this.T.title),...g.map((M)=>ct(M,this.T.role)))+20,h:u-30}];if(Ot){let M=Ot.toUpperCase(),W=ct(M,this.T.lane)+16,D=this.text(ut,A.x+A.w-W-8,24,[M],this.T.lane,"t-caps t-ink3");D.setAttribute("letter-spacing","1.2"),D.classList.add("in-tag"),Et.push({x:A.x+A.w-W-14,y:8,w:W+12,h:24})}let Ht={};for(let[M,W]of Object.entries(c))if(Et.push(it(W,5)),d[M].kind==="member"||d[M].kind==="card"||d[M].kind==="heap")Ht[M]=this.marksOf(M,W),Et.push(...Ht[M].map((D)=>it(D,2)));let Nt=[],Pt=[],Rt=[...new Set(Object.values(c).flatMap((M)=>[M.x,M.x+M.w]))].sort((M,W)=>M-W);for(let M=0;M<Rt.length-1;M++)if(Rt[M+1]-Rt[M]>30&&!Object.values(c).some((W)=>W.x<Rt[M]+1&&W.x+W.w>Rt[M+1]-1))Nt.push((Rt[M]+Rt[M+1])/2);Nt.push(P+14,xt-14);let Tt=[...new Set(Object.values(c).flatMap((M)=>[M.y,M.y+M.h]))].sort((M,W)=>M-W);for(let M=0;M<Tt.length-1;M++)if(Tt[M+1]-Tt[M]>26&&!Object.values(c).some((W)=>W.y<Tt[M]+1&&W.y+W.h>Tt[M+1]-1))Pt.push((Tt[M]+Tt[M+1])/2);Pt.push(Lt-14,u-11,X+14);let Ut=rs(c,Nt,Pt,Et.slice(0,Ot?2:1)),It=[],Qt=[...p].sort((M,W)=>M.tier-W.tier||W.nums.length-M.nums.length||W.strength-M.strength||(M.a.startsWith("ghost:")?1:0)-(W.a.startsWith("ghost:")?1:0)),_t=new Map;for(let M of Qt){let W=Ut(M.a,M.z,It);_t.set(M,W),It.push(W.pts)}cs([..._t.values()]);let de=this.el("g",{},ut),Ae=this.el("g",{},ut),Wt=this.el("g",{},ut),Dt=this.el("g",{},ut);for(let[M,W]of Object.entries(c)){let D=d[M];if(D.kind==="member")this.drawMember(Wt,M,W,D.size,Ht[M]);else if(D.kind==="card")this.drawCard(Wt,{id:M,...W,...D.card},Ht[M]);else if(D.kind==="heap")this.drawHeap(Wt,M,W,D.lines,Ht[M]);else if(D.kind==="sib")this.drawSib(Wt,M.slice(4),W,D.size);else if(D.kind==="ghost")this.drawGhost(de,D.o,W,D.size)}let Zt=Pe(Et),Yt=[..._t.values()].map((M)=>M.pts);for(let M of Qt){let W=_t.get(M),D=M.nums.length>0,Q=M.a.startsWith("ghost:")||M.z.startsWith("ghost:"),N=M.tier===2,tt=this.el("g",{class:`edge${D?" lit":""}${N?" faint":""}`,"data-a":M.a,"data-b":M.z},Ae);this.el("path",{d:this.arrowPath(W.pts),class:"hit"},tt);let et=D?"k-marker":N||M.strength===0?"k-ink3":M.strength===1||Q?"k-ink2":"k-ink";if(this.seed=bt(`edge-${M.a}-${M.z}`),this.drawArrow(tt,W.pts,D?2.6:M.strength===0?1.5:1.9,D?null:M.strength===0?[2,6]:M.strength===1?[9,7]:null,M.strength===2||D?"fill":"open",et,et.replace("k-","fh-")),M.back)this.drawArrow(tt,[...W.pts].reverse().slice(0,2),1.4,null,"open",et,et.replace("k-","fh-"));if(!M.size)continue;let ot=Zt(M.size,W.pts,Yt.filter((ft)=>ft!==W.pts));if(!ot)continue;let rt=this.el("g",{class:`elab${D?" lit":""}${N?" faint":""}`,"data-a":M.a,"data-b":M.z},Dt);if(ot.leader)this.R("k-ink3",this.rc.line(ot.leader[0][0],ot.leader[0][1],ot.leader[1][0],ot.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),rt);this.drawRows(rt,ot.r,M.size,D?"spine":"plain"),this.el("title",{},rt).textContent=M.flows.map((ft)=>ft.label).filter(Boolean).join("; ")}for(let M of this.B.callouts||[]){let W=lt(M.text,170,this.T.note),D=Math.max(...W.map((ft)=>ct(ft,this.T.note)))+24,Q=W.length*this.T.note.lh+18,N=null;if(M.link){let ft=Qt.find((Ct)=>Ct.a===M.link[0]&&Ct.z===M.link[1]||Ct.a===M.link[1]&&Ct.z===M.link[0]),gt=ft&&Zt({w:D,h:Q},_t.get(ft).pts,Yt);if(gt&&gt.leader)this.R("k-ink3",this.rc.line(gt.leader[0][0],gt.leader[0][1],gt.leader[1][0],gt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),Dt);N=gt&&gt.r}else{let ft=c[M.source]||(M.block===e?c[s.path[0]]:null);if(!ft)continue;N=Zt.around({w:D,h:Q},ft,Yt,A)}if(!N)continue;this.drawSticky(Dt,N,W,M.text);let tt=$t+(N.x-30)*nt,et=vt+(N.y-30)*nt,ot=Math.max(this.inBox.x+this.inBox.w,$t+(N.x+N.w+30)*nt),rt=Math.max(this.inBox.y+this.inBox.h,vt+(N.y+N.h+30)*nt);this.inBox={x:Math.min(this.inBox.x,tt),y:Math.min(this.inBox.y,et),w:0,h:0},this.inBox.w=ot-this.inBox.x,this.inBox.h=rt-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,tt)}}sibSize(t){let e=this.K[t],s=lt(e.name,200,this.T.member),n=lt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=bt(`note-${n}`);let o=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:bt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),o),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),o),this.text(o,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),o}contentsCard(t){let e=t.holds.map((a)=>{let i=lt(a.text,340,this.T.hold),c=a.note?lt(a.note,340,this.T.small):[];return{h:a,what:i,sub:c,height:i.length*this.T.hold.lh+c.length*this.T.small.lh+14}}),s=lt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((a,i)=>a+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let o=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),o),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let a=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,a+9,i.h.sealed);this.text(n,e.x+40,a+13,i.what,this.T.hold,"");let c=a+13+(i.what.length-1)*this.T.hold.lh;for(let d of i.sub)c+=this.T.small.lh,this.text(n,e.x+40,c,[d],this.T.small,"t-ink3");a+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((o)=>{if(o.dataset.a===e||o.dataset.b===e)o.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let c=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c);let d=a.status!=="live",f=a.type==="actor",l=a.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=bt(`member-${e}`),l==="pool")for(let m of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+m,s.y-m,s.w,s.h,this.O({strokeWidth:1.2})),i);let r=this.memberPath(l,s),g=this.O({strokeWidth:2,...d||f?{strokeLineDash:[7,6]}:{}});if(l==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:r},i),this.R(f?"k-ink2":"k-ink",this.rc.path(r,g),i),l==="queue")for(let m of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*m,s.y,s.x+s.w*m,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(l==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(l==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(a.type==="store")this.storeGlyph(a.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(l,i,s.x+32,s.y+38,40,"k-ink2");let u=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,u,n.name,this.T.member,""),u+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,u,n.role,this.T.mrole,"t-ink2");if(d)this.pill(i,s.x+62,s.y+s.h-26,a.status,"warn");this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(m)=>{if(this.dragMoved)return;m.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(m)=>{if(m.key==="Enter")m.preventDefault(),m.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}, inside the process`},t);this.seed=bt(`heap-${e}`);let c=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(d)=>{if(this.dragMoved)return;d.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(d)=>{if(d.key==="Enter")d.preventDefault(),d.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${o.name}, in the same process`},t);this.seed=bt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),a),this.text(a,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(a,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),o.members.filter((c)=>this.items[c]&&this.items[c].type==="component").slice(0,5).forEach((c,d)=>this.glyph((this.shapeOf(c)||{}).shape||"module",a,s.x+26+d*40,s.y+s.h-22,26,"k-ink3")),a.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(c)=>{if(c.key==="Enter"||c.key===" ")c.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${o.name}`},t);this.seed=bt(`ghost-${e}`);let i=this.doodle(),c={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),a),i.person(a,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),a),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),a);else if(n.sil==="chip")this.outline("chip",a,{x:s.x,y:s.y,w:s.w,h:s.h-9},c);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,a,s,c);else if(this.outline("key",a,s,{...c,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(a,s.x+14,s.y+s.h/2,0.3);this.text(a,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),a.addEventListener("click",(d)=>{if(this.dragMoved)return;d.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(d)=>{if(d.key==="Enter"||d.key===" ")d.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,o=0,a=!this.o.dialog&&je();if(this.root.classList.toggle("printing",a),this.root.classList.toggle("inline-fit",this.fitInline()&&!a),!this.o.dialog&&!a&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),c=this.sizeOf(e,!1,!1,0);s=Math.min(t/c.w,i/c.h)<0.84;let d=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let f=this.sizeOf("wide",!0,!1,0);if(Math.min(t/f.w,i/f.h)<d)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1,0).w<d}if(!s&&!a&&this.fitInline()&&e==="wide"){let i=this.sizeOf("wide",!1,!1,0);if(t/i.w<0.84){for(let c=Math.max(1,i.cols)-1;c>=1;c--)if(o=c,t/this.sizeOf("wide",!1,!1,c).w>=0.84)break;if(t/this.sizeOf("wide",!1,!1,o).w<0.84)e="tall",o=0}}if(!s&&e==="tall")n=t/this.sizeOf("tall",!1,!1,0).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n,o)!==this.key)this.lay(e,s,n,o);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(a);if(cancelAnimationFrame(this.anim),this.setVB(a?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s,n=0){let o=this.fitInline()?this.frameW(s):0;return`${this.rev}|${t}|${hs}|${e}|${s}|${n}|${o}`}lay(t,e,s,n=0){this.key=this.layoutKey(t,e,s,n),this.st.layout=t,this.st.stack=s,this.st.cols=n,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s,n=0){let o=this.layoutKey(t,e,s,n);if(!this.full[o]){if(o!==this.key)this.lay(t,e,s,n);let a=this.margin(e,s);this.full[o]={w:this.G.ext.w+a*2,h:this.G.ext.h+a*2,cols:this.G.colX.length}}return this.full[o]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let d=this.st.shape&&this.inBox?null:this.extentBox(),f=d?d.w+e*2:this.inBox.w*1.06,l=d?d.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(f)} / ${Math.round(l)}`,this.canvas.style.height="auto";return}let s=this.wideInline()?this.extentBox():this.G.ext,n=s.w+e*2,o=s.h+e*2;this.canvas.style.aspectRatio="";let a=this.canvas.getBoundingClientRect().width,i=this.o.compact?a/n:Math.max(a/n,0.84),c=this.fitInline()&&(this.st.cols>0||this.st.layout==="tall")?1:1.25;this.canvas.style.height=`${Math.ceil(this.o.fill?this.maxH():this.fitInline()?Math.min(o*i,o*c):Math.min(this.maxH(),o*i,o*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,o=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-o/2,w:n,h:o}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,o=n?this.union([this.G.ext,n]):this.G.ext,a={x:o.x-s,y:o.y-s,w:o.w+s*2,h:o.h+s*2},i=Math.min(1.25,t.width/a.w,t.height/a.h);if(i>=0.84)return this.center(a,i);let c=this.st.layout==="tall",d=this.G.thesis,f=d.lines.length?{x:d.x,y:d.y,w:Math.max(...d.lines.map((y)=>ct(y,this.ty.thesis))),h:d.lines.length*this.ty.thesis.lh}:null,l=it(this.union([...Object.values(this.G.box),...this.G.frames.map((y)=>y.rect),...f?[f]:[]]),s),r=t.width/a.w>=0.84?a:l,g=c?Math.min(t.width/r.w,Math.max(0.84,t.height/a.h),1.25):0.84,u=t.width/g,m=t.height/g,p=n&&this.wideInline()&&f?this.union([n,f]):n;if(p&&(p.w+s*2>u||p.h+s*2>m))return this.fitAspect(it(p,s));let h=(y,L,S)=>S<L?(L+S)/2:Mt(y,L,S),b=a.w<=u?a.x+a.w/2-u/2:h(a.x+a.w/2-u/2,l.x+l.w-u,l.x);return{x:c&&!n?b:h(p?p.x+p.w/2-u/2:a.x,a.x,a.x+a.w-u),y:h(p?p.y+p.h/2-m/2:a.y,a.y,a.y+a.h-m),w:u,h:m}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let o=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(o,1.25));let a=18/this.ty.name.size;if(o>=a)return this.center(n,Math.min(o,1.25));let i=Math.min(1,Math.max(a,t.width/n.w,t.height/n.h)),c=t.width/i,d=t.height/i;return{x:n.w>c?n.x:n.x-(c-n.w)/2,y:n.h>d?n.y:n.y-(d-n.h)/2,w:c,h:d}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:o,w:a,h:i}=t;if(a/i>s){let c=a/s;o-=(c-i)/2,i=c}else{let c=i*s;n-=(c-a)/2,a=c}return{x:n,y:o,w:a,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,o=t.w*n,a=t.h*n,i=this.inBox,c=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-c<a*0.75?c:Mt(this.inAnchor.y-a*0.42,c,i.y+i.h*1.03-a),w:o,h:a}}setVB(t){if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let e=this.canvas.getBoundingClientRect().width;if(e)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/e)})`);let s=this.st.shape&&this.inBox?this.inBox:this.G.ext,n={fl:s.x<t.x-4,ft:s.y<t.y-4,fr:s.x+s.w>t.x+t.w+4,fb:s.y+s.h>t.y+t.h+4};for(let[o,a]of Object.entries(n))this.svg.style.setProperty(`--${o}`,a?o==="fl"||o==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(n).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),o=e||520,a=(c)=>c<0.5?4*c*c*c:1-Math.pow(-2*c+2,3)/2,i=(c)=>{let d=Math.min(1,(c-n)/o),f=a(d);if(this.setVB({x:s.x+(t.x-s.x)*f,y:s.y+(t.y-s.y)*f,w:s.w+(t.w-s.w)*f,h:s.h+(t.h-s.h)*f}),d<1)this.anim=requestAnimationFrame(i)};this.anim=requestAnimationFrame(i)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,c)=>{let d=this.canvas.getBoundingClientRect(),f=this.st.vb;return[f.x+(i-d.left)/d.width*f.w,f.y+(c-d.top)/d.height*f.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e)}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let c=this.canvas.getBoundingClientRect(),d=s.vb.w/c.width;if(e.size===1){let[f,l]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],r=i.clientX-f,g=i.clientY-l;if(Math.hypot(r,g)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)cancelAnimationFrame(this.anim),this.setVB({...s.vb,x:s.vb.x-r*d,y:s.vb.y-g*d})}else if(e.size===2&&s.pts.size===2){let[f,l]=[...e.values()],[r,g]=[...s.pts.values()],u=Math.hypot(r[0]-g[0],r[1]-g[1])/Math.max(Math.hypot(f[0]-l[0],f[1]-l[1]),1),m=(r[0]+g[0])/2,p=(r[1]+g[1])/2,h=s.vb.x+(m-c.left)*d,b=s.vb.y+(p-c.top)*d;this.dragMoved=!0,this.setVB({x:h-(h-s.vb.x)*u,y:b-(b-s.vb.y)*u,w:s.vb.w*u,h:s.vb.h*u})}});let o=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e)}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;i.preventDefault(),cancelAnimationFrame(this.anim);let c=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[d,f]=n(i.clientX,i.clientY),l=this.st.vb;this.setVB({x:d-(d-l.x)*c,y:f-(f-l.y)*c,w:l.w*c,h:l.h*c}),this.zoomed(d,f)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let a=(i)=>{let c=this.st.vb,d=c.x+c.w/2,f=c.y+c.h/2;this.animateTo({x:d-c.w*i/2,y:f-c.h*i/2,w:c.w*i,h:c.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let c=i.target.closest("button")&&i.target.closest("button").dataset.z;if(c==="open"){this.o.onOpen(this.view());return}if(c==="close"){this.o.onClose();return}if(!c||!this.st.vb)return;if(c==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else a(c==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([o,a])=>this.openable(o)&&t>=a.x&&t<=a.x+a.w&&e>=a.y&&e<=a.y+a.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G){if(this.wideInline())this.sizeCanvas(je());this.animateTo(this.home())}if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let o=!n&&t.block&&this.K[t.block]?t.block:null;if(o!==this.st.sel)this.st.sel=o,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape){if(this.wideInline())this.sizeCanvas(je());this.animateTo(this.home())}if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((o)=>({id:o.id,label:o.label,tone:this.pathTone(o),title:o.title})),n=(o,a)=>`<button type="button" class="smap-chip${o.tone?` ${o.tone}`:""}" data-s="${dt(o.id||"")}"${a==null?"":` aria-pressed="${a}"`}${o.title?` title="${dt(o.title)}"`:""}>${dt(o.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((o)=>n(o,String((o.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((o)=>n(o)).join("")}`,t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(o.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((o)=>o.addEventListener("click",()=>this.o.onOpen({story:o.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=dt(e?e.here():"Whole system"),o=s.map((a,i)=>`<button type="button" data-up="${i}">${dt(a)}</button>`);if(!this.st.shape)o.push(`<b>${n}</b>`);else{let a=dt(this.K[this.st.shape].name);if(o.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${a}</button>`:`<b>${a}</b>`),this.st.part)o.push(`<b>${dt(this.labelOf(this.st.part))}</b>`)}t.innerHTML=o.join(" › "),t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(a.dataset.up)e.up(Number(a.dataset.up));else if(a.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(f)=>`<ol>${f.map((l,r)=>`<li class="${l.risk?"risk":l.stop?"stop":""}"><span class="n">${r+1}</span>${dt(l.say)}${l.waitsFor?` (waits for step ${l.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let f=this.st.part?this.shapeOf(s):null,l=this.st.part?this.labelOf(s):this.K[s].name,r=this.st.part?f?f.role:"":this.K[s].role,g=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${dt(l)}</b>${r?` · ${dt(r)}`:""}${g?`. ${dt(g)}`:""}`;let u=this.o.nav&&this.o.nav.deeper(s);if(u)n+=` <button type="button" class="smap-deeper" data-down="${dt(s)}">${dt(u)} ›</button>`}else if(t)n=`<b>${dt(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((l)=>l.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let o=this.B.spine.steps,a=!s&&t?t.id:null,i=(f)=>f.label&&f.title&&f.label!==f.title?`${f.label}: ${f.title}`:f.title||f.label,c=this.B.paths.filter((f)=>f.steps.length&&f.id!==a).map((f)=>`<div class="smap-storyline" data-story="${dt(f.id)}">${f.tone?`<span class="smap-story-dot ${dt(f.tone)}"></span>`:""}<b>${dt(i(f))}</b> ${e(f.steps)}</div>`).join("");this.readout.innerHTML=`${n}${o.length?`<div class="smap-pathline"><b>${dt(this.B.spine.title)}</b> ${e(o)}</div>`:""}${c}`;let d=this.readout.querySelector(".smap-deeper");if(d)d.addEventListener("click",()=>this.o.nav.down(d.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await ae(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,o=t?".inside-art":".overview",a=(p)=>[...e.querySelectorAll(p.split(",").map((h)=>`${o} ${h.trim()}`).join(", "))],i=(p,h)=>{let b=p.getBoundingClientRect();return{x:b.x+h,y:b.y+h,w:b.width-2*h,h:b.height-2*h}},c=(p,h)=>p.w>0&&p.h>0&&h.w>0&&h.h>0&&p.x<h.x+h.w&&h.x<p.x+p.w&&p.y<h.y+h.h&&h.y<p.y+p.h,d=(p)=>Number(p.getAttribute("font-size"))*p.getScreenCTM().a,f=(p)=>Math.min(99,...a(p).filter((h)=>h.textContent.trim()).map(d)),l=t?[...a(".part > rect.paper, .part > rect.paper2").map((p)=>[`part "${this.labelOf(p.parentNode.dataset.part)}"`,i(p,1)]),...a(".ghostcard > rect.paper, .sibcard > rect.paper").map((p)=>[p.parentNode.getAttribute("aria-label"),i(p,1)]),...a(".in-title text, .in-tag").map((p)=>["the title",i(p,1)])]:[...a(".block").map((p)=>{let h=p.querySelector("rect.hit").getBoundingClientRect(),b=12*n;return[`block "${this.nameOf(p.dataset.block)}"`,{x:h.x+b,y:h.y+b,w:h.width-2*b,h:h.height-2*b}]}),...a(".thesis text, .lanes text").map((p)=>[`the title "${p.textContent.slice(0,24)}"`,i(p,1)])];for(let p of a(".bd, .bub"))l.push([p.classList.contains("bd")?"a badge":"a question badge",i(p,1)]);let r=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",g=[];for(let p of a(".note"))g.push({el:p,r:i(p,4),say:p.textContent.slice(0,32)});for(let p of a(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!p.textContent.trim())continue;g.push({el:p.closest(r.split(",").map((h)=>`${o} ${h.trim()}`).join(", ")),r:i(p,1),say:p.textContent.slice(0,32)})}let u=[];g.forEach((p,h)=>{for(let[b,y]of l)if(c(p.r,y))u.push(`label "${p.say}" overlaps ${b}`);for(let b=h+1;b<g.length;b++)if(g[b].el!==p.el&&c(p.r,g[b].r))u.push(`labels "${p.say}" and "${g[b].say}" overlap`)});let m=t?{note:f(".note text"),part:f(".part > text"),edge:f(".elab text:not(.t-paper)")}:{note:f(".note text"),step:f(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:f(".block > text")};return{clash:[...new Set(u)],font:m,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((u,m)=>[u,m])),n=(u)=>{for(let m=u;m&&m!==t;m=m.parentNode){let p=getComputedStyle(m);if(p.display==="none"||p.visibility==="hidden"||Number(p.opacity)<0.35)return!1}return!0},o=(u)=>{if(!u.startsWith("rgb"))return 0;let m=u.slice(u.indexOf("(")+1,u.indexOf(")")).split(",").map(Number);return m.length===4?m[3]:1},a=(u)=>{let m=u.getBoundingClientRect();return{x:m.x,y:m.y,w:m.width,h:m.height}},i=(u,m)=>Math.max(0,Math.min(u.x+u.w,m.x+m.w)-Math.max(u.x,m.x))*Math.max(0,Math.min(u.y+u.h,m.y+m.h)-Math.max(u.y,m.y)),c=a(t),d=(u)=>u.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||u.parentNode,f=e.filter((u)=>u.tagName==="text"&&u.textContent.trim()&&n(u)).map((u)=>({t:u,r:a(u),i:s.get(u),u:d(u)})).filter((u)=>u.r.w>1&&i(u.r,c)>0),l=e.filter((u)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(u.tagName)&&n(u)).map((u)=>{let m=getComputedStyle(u);return{e:u,r:a(u),i:s.get(u),fill:m.fill!=="none"&&!m.fill.startsWith("url(")&&o(m.fill)*Number(m.fillOpacity)>=0.6,stroke:m.stroke!=="none"&&o(m.stroke)*Number(m.strokeOpacity)>=0.3&&parseFloat(m.strokeWidth)>0.4}}).filter((u)=>u.fill||u.stroke),r=[];for(let u of f)for(let m of l){if(m.i<=u.i||u.u.contains(m.e))continue;let p=i(u.r,m.r);if(!p)continue;let h=u.t.textContent.slice(0,32);if(m.fill){if(p>6&&p/(u.r.w*u.r.h)>0.04)r.push(`a shape is drawn over "${h}"`);continue}let b=m.e.getScreenCTM().inverse(),y=0;for(let L=u.r.y+2;L<u.r.y+u.r.h-1;L+=2.5)for(let S=u.r.x+1;S<u.r.x+u.r.w-1;S+=2.5)if(m.e.isPointInStroke(new DOMPoint(S,L).matrixTransform(b)))y++;if(y>=3)r.push(`a line is drawn through "${h}"`)}let g=[...t.querySelectorAll(".note")].filter(n).map((u)=>[u.textContent.slice(0,32),a(u)]);for(let u of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(u)||getComputedStyle(u).fill!=="none")continue;let m=u.getTotalLength(),p=u.getScreenCTM();for(let[h,b]of g){let y=0;for(let L=0;L<=m;L+=4){let S=u.getPointAtLength(L).matrixTransform(p);if(S.x>b.x+2&&S.x<b.x+b.w-2&&S.y>b.y+2&&S.y<b.y+b.h-2)y++}if(y>=3)r.push(`an arrow runs under the sticky note "${h}"`)}}return[...new Set(r)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==$n(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),o=n.getTotalLength(),a=[];for(let i=0;i<=o;i+=3)a.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:a}}),e=[];return t.forEach((s,n)=>{for(let o of t.slice(n+1))if(s.pts.filter((i)=>o.pts.some((c)=>Math.hypot(i.x-c.x,i.y-c.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,o.n)} and ${Math.max(s.n,o.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(o)=>o.getClientRects().length&&!o.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((o)=>o.textContent.trim()&&t(o)).map((o)=>[o,it(this.boxOf(o),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((o)=>[o,it(this.boxOf(o.querySelector("rect.hit")),-10)]),n=[];for(let o of this.svg.querySelectorAll(".overview .lead")){if(!t(o))continue;let a=o.parentNode,i=o.querySelector("path"),c=i.getTotalLength(),d=[];for(let r=0;r<=c;r+=2)d.push(i.getPointAtLength(r));let f=a.textContent.trim().slice(0,32),l=(r)=>d.filter((g)=>g.x>r.x&&g.x<r.x+r.w&&g.y>r.y&&g.y<r.y+r.h).length>=2;for(let[r,g]of s)if(l(g))n.push(`the leader to "${f}" runs through block "${this.nameOf(r.dataset.block)}"`);for(let[r,g]of e)if(!a.contains(r)&&!r.closest(".block")&&l(g))n.push(`the leader to "${f}" runs through "${r.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(a)=>a.left<t.left-2||a.right>t.right+2||!e&&(a.top<t.top-2||a.bottom>t.bottom+2);for(let a of this.svg.querySelectorAll(".overview .block"))if(n(a.getBoundingClientRect()))s.push(`block "${this.nameOf(a.dataset.block)}" is off screen when the map opens`);for(let a of this.svg.querySelectorAll(".overview > g > .frame"))if(n(a.getBoundingClientRect()))s.push(`group "${this.F[a.dataset.frame].label}" is off screen when the map opens`);let o=this.svg.querySelector(".overview .thesis");if(o&&n(o.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,c)=>s.push({view:t,rule:i,text:c}),o=!!this.st.shape,a=this.clashes(o);for(let i of a.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,c=o?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[d,f]of Object.entries(c))if(a.font[d]<f)n("font",`${d} text renders at ${a.font[d].toFixed(1)} px, want at least ${f}`)}if(o)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!o)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,o,a)=>{o(),await ae(2),e.push(...this.check(`${t}${n}`,a))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((o)=>o.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await ae(2),e}destroy(){this.gone=!0,We.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function ps(t,e,s){if(Tn(t),s.font!==!1&&s.skin!=="clean")Cn();let n=null,o=null,a=null,i=null,c=null,d=[],f,l=new Promise((b)=>{f=b}),r=(b)=>{if(s.onState)s.onState(b)},g=()=>{if(a&&a.open)a.close()},u=async(b)=>{if(!a)a=document.createElement("dialog"),a.className="smap-dialog",a.addEventListener("cancel",(y)=>{if(y.preventDefault(),!o.escape())g()}),t.append(a);if(a.setAttribute("aria-label",i.thesis),!a.open)a.showModal();if(!o)o=new De(a,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:b,onState:(y)=>{if(n.mode)n.want=y;r(y)},onOpen:()=>{},onClose:g});else o.refresh(),o.show(b);return await o.ready,o},m=(b,y)=>{let L=JSON.stringify(b);if(L===c){if(y)h.show(y);return}if(c=L,d=Fe(b,{derived:s.derived}),d.length){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();n=null,o=null,a=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${d.length===1?"a problem":`${d.length} problems`} to fix</b><ul>${d.map((S)=>`<li>${dt(S)}</li>`).join("")}</ul></div></div>`,f();return}if(i=An(b),!n)t.replaceChildren(),n=new De(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:r,onOpen:(S)=>{u(S)},onClose:g}),n.ready.then(f);else n.setModel(i,y);if(o)o.setModel(i,y)},h={get problems(){return d},ready:l,update:m,show(b){if(a&&a.open)o.show(b);else if(n)n.show(b)},async reset(){if(g(),n)await n.reset()},audit:async(b={})=>{if(await l,d.length)return d.map((S)=>({view:"home",rule:"valid",text:S}));let y=n;y.root.classList.add("still"),await ae(2);let L=y.check("home",{home:!0,fit:!0});if(b.all){if(!y.o.compact)L.push(...await y.walk(""));else{let S=await u({});S.root.classList.add("still"),await S.reset(),L.push(...S.check("dialog home",{home:!0,fit:S.st.layout==="tall"}),...await S.walk("dialog ")),S.root.classList.remove("still"),g()}if(await y.reset(),fe=!0,y.refresh(),await ae(2),y.o.compact)L.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else L.push(...y.check("print",{}));fe=!1,y.refresh(),await ae(2)}return y.root.classList.remove("still"),L},destroy(){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=h,m(e),h}var us=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),fs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),ms=new Set(["memory","disk","bucket","keys","pages"]),gs=new Set(["sync","async","copy","control"]),zn=new Set(["live","planned","retired"]),jn=new Set(["zone","machine","process"]),Re=new Set(["store","log"]),Hn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var qt=(t)=>t.nodes||[];function Ie(t){let e={},s={},n={},o=(i,c,d)=>{for(let f of i)e[f.id]=f,s[f.id]=c,n[f.id]=d,o(qt(f),f.id,d+1)};return o(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let c=[];for(let d=i;d!=null;d=s[d])c.unshift(d);return c}}}function Pn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let l of["name","title"])if(typeof t[l]!=="string"||!t[l].trim())e.push(`"${l}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(l,r)=>{if(typeof l!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(l))e.push(`${r}: id "${l}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[l])e.push(`id "${l}" is used by a ${s[l]} and a ${r}; ids are unique across the doc`);else s[l]=r};for(let l of t.groups||[])n(l.id,"group");let o=(l)=>{for(let r of l){n(r.id,"node");let g=`node "${r.id}"`;if(!r.name)e.push(`${g}: "name" is required`);if(!r.role)e.push(`${g}: "role" is required`);if(!us.has(r.kind))e.push(`${g}: "kind" is "${r.kind}", not one of ${[...us].join(", ")}`);if(r.shape!=null&&!fs.has(r.shape))e.push(`${g}: "shape" is "${r.shape}", not one of ${[...fs].join(", ")}`);if(r.status!=null&&!zn.has(r.status))e.push(`${g}: "status" is "${r.status}", not live, planned or retired`);if(Re.has(r.kind)&&!ms.has(r.medium))e.push(`${g}: a ${r.kind} node needs "medium", one of ${[...ms].join(", ")}`);if(!Re.has(r.kind)){for(let u of["medium","tag","holds"])if(r[u]!=null)e.push(`${g}: only store and log nodes take "${u}"`)}if(r.shape==="store"&&!Re.has(r.kind))e.push(`${g}: the store shape belongs to store and log nodes`);o(qt(r))}};o(t.nodes);for(let l of t.stories||[])n(l.id,"story");let{node:a}=Ie(t),i=Object.fromEntries((t.groups||[]).map((l)=>[l.id,l]));for(let l of t.groups||[]){if(!jn.has(l.kind||"zone"))e.push(`group "${l.id}": "kind" is "${l.kind}", not zone, machine or process`);if((l.kind||"zone")==="process"&&(!i[l.in]||i[l.in].kind!=="machine"))e.push(`group "${l.id}": a process group needs "in" naming a machine group`);if((l.kind||"zone")!=="process"&&l.in!=null)e.push(`group "${l.id}": only a process group takes "in"`)}for(let l of Object.values(a))if(l.group!=null&&!i[l.group])e.push(`node "${l.id}": "group" names "${l.group}", which is not a group`);let c=(l,r)=>{if(!a[r])e.push(`${l} names "${r}", which is not a node`)};(t.edges||[]).forEach((l,r)=>{if(c(`edge ${r+1} "from"`,l.from),c(`edge ${r+1} "to"`,l.to),l.from===l.to)e.push(`edge ${r+1} joins "${l.from}" to itself`);if(l.kind!=null&&!gs.has(l.kind))e.push(`edge ${r+1}: "kind" is "${l.kind}", not one of ${[...gs].join(", ")}`)});let d=(l,r)=>r.forEach((g,u)=>{if(c(`${l} step ${u+1} "from"`,g.from),c(`${l} step ${u+1} "to"`,g.to),!g.say)e.push(`${l} step ${u+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');d("path",t.path.steps||[]),(t.path.steps||[]).forEach((l,r)=>{if(l.waitsFor!=null&&!(Number.isInteger(l.waitsFor)&&l.waitsFor>=1&&l.waitsFor<=r))e.push(`path step ${r+1}: "waitsFor" is ${l.waitsFor}, which is not an earlier step`)})}let f=new Set;for(let l of t.stories||[]){if(!l.label)e.push(`story "${l.id}": "label" is required`);else if(f.has(l.label))e.push(`story label "${l.label}" is used twice`);if(f.add(l.label),l.tone!=null&&!["ok","fail","pending"].includes(l.tone))e.push(`story "${l.id}": "tone" is "${l.tone}", not ok, fail or pending`);d(`story "${l.id}"`,l.steps||[]),(l.steps||[]).forEach((r,g)=>{if(r.mark!=null&&!["risk","stop"].includes(r.mark))e.push(`story "${l.id}" step ${g+1}: "mark" is "${r.mark}", not risk or stop`);if(r.waitsFor!=null)e.push(`story "${l.id}" step ${g+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((l,r)=>{if(l.on==null===(l.edge==null))e.push(`note ${r+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(l.on!=null)c(`note ${r+1} "on"`,l.on);if(l.edge!=null&&!(t.edges||[]).some((g)=>g.from===l.edge.from&&g.to===l.edge.to||g.from===l.edge.to&&g.to===l.edge.from))e.push(`note ${r+1}: no edge joins "${l.edge.from}" and "${l.edge.to}"`)}),t.start&&t.start.node!=null)c('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((l)=>l.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Ne(t,e){let s=Ie(t),n=e==null?t.nodes:qt(s.node[e]),o=e==null?[]:s.chain(e),a={},i={};for(let w of n){a[w.id]=w.id,i[w.id]=w.id;for(let x of qt(w))a[x.id]=x.id,i[x.id]=w.id}let c={},d=(w)=>{if(Object.hasOwn(a,w))return[a[w],!1];let x=s.chain(w);if(o.every((T,z)=>x[z]===T))return[x.length>o.length+1?a[x[o.length+1]]:null,!1];let $=0;while($<x.length&&x[$]===o[$])$+=1;return[$===x.length?null:x[$],!0]},f=(w,x)=>{let[$,T]=d(w),[z,F]=d(x);if($==null||z==null||T&&F)return null;for(let[H,_]of[[$,T],[z,F]])if(_)c[H]=!0,i[H]=H;if(i[$]===i[z]&&$===i[$]!==(z===i[z]))$=$===i[$]?z:$,z=$;return[$,z]},l=[],r=new Set;for(let w of t.edges||[]){let x=f(w.from,w.to);if(!x||x[0]===x[1])continue;let $=w.kind||"sync",T=`${x[0]}|${x[1]}|${$}`;if(r.has(T))continue;r.add(T),l.push({from:x[0],to:x[1],...w.label?{label:w.label}:{},style:$})}let g=(w,x)=>{let $=[],T=[],z=null;return w.forEach((F)=>{let H=f(F.from,F.to);if(!H){z=null,T.push(null);return}let _=i[H[0]]===i[H[1]]?i[H[0]]:null;if(_&&z&&z.box===_){z.n+=1,Object.assign(z.step,{from:_,to:_,say:`${z.say} (and ${z.n-1} more)`}),T.push($.length);return}let G={from:H[0],to:H[1],say:F.say,...x(F)};$.push(G),T.push($.length),z=_?{box:_,step:G,say:F.say,n:1}:null}),{out:$,at:T}},u=t.path&&g(t.path.steps||[],()=>({}));if(u)u.out.forEach((w,x)=>{let $=t.path.steps.find((z,F)=>u.at[F]===x+1&&z.waitsFor!=null),T=$&&u.at[$.waitsFor-1];if(T&&T<=x&&i[w.from]!==i[w.to])w.waitsFor=T});let m=(t.stories||[]).map((w)=>({st:w,w:g(w.steps||[],(x)=>x.mark?{mark:x.mark}:{})})).filter((w)=>w.w.out.length),p=(w)=>{let x=qt(w),$={id:w.id,kind:w.kind,name:w.name,role:w.role};if(w.group&&!c[w.id])$.group=w.group;if(Re.has(w.kind)){if($.medium=w.medium,w.tag)$.tag=w.tag;if(w.holds)$.contents=w.holds}for(let T of["about","critical","status","badges","lane"])if(w[T]!=null)$[T]=w[T];if(x.length)$.parts=x.map(h);return $},h=(w)=>{let x=w.shape||Hn[w.kind],$={id:w.id,shape:x,name:w.name,role:w.role};if(x==="store"){if($.medium=w.medium,w.tag)$.tag=w.tag}for(let T of["about","status","badges"])if(w[T]!=null)$[T]=w[T];return $},b=(w)=>{let x=s.node[w];return{id:w,kind:"external",name:x.name,role:x.role,...x.about?{about:x.about}:{},...x.status?{status:x.status}:{}}},y=[...n.map(p),...Object.keys(c).map(b)],L=new Set(y.map((w)=>w.group).filter(Boolean));for(let w of t.groups||[])if(L.has(w.id)&&w.kind==="process")L.add(w.in);let S=(t.groups||[]).filter((w)=>L.has(w.id)).map((w)=>({id:w.id,label:w.label,kind:w.kind||"zone",...w.in?{in:w.in}:{}})),C=[];for(let w of t.notes||[]){if(w.on!=null){if(a[w.on]===w.on)C.push({on:w.on,text:w.text});continue}let x=f(w.edge.from,w.edge.to);if(x&&x[0]!==x[1]&&l.some(($)=>$.from===x[0]&&$.to===x[1]||$.from===x[1]&&$.to===x[0]))C.push({link:{from:x[0],to:x[1]},text:w.text})}let B=e==null?null:s.node[e],A={title:B?B.claim||`${B.name}: ${B.role}`:t.title,blocks:y};if(S.length)A.groups=S;if(l.length)A.links=l;if(u&&u.out.length)A.path={title:t.path.title,steps:u.out};if(m.length)A.stories=m.map(({st:w,w:x})=>({id:w.id,label:w.label,...w.title?{title:w.title}:{},...w.tone?{tone:w.tone}:{},steps:x.out}));if(C.length)A.notes=C;if(t.lanes)A.lanes=t.lanes;return A}var Wn=String.raw`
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
`,Dn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Fn=()=>`<div class="arch-key" aria-label="Key">${Dn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Nn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),In=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Wn,(s?e:document.head).append(n)};function bs(t,e,s={}){In(t);let n=e,o=null,a=[],i=null,c=s.state||{},d=c.focus??null,f=document.createElement("div");f.className="arch",t.replaceChildren(f);let l=(m)=>{if(s.onState)s.onState({...d!=null?{focus:d}:{},...m})},r=(m,p)=>{d=m,i.update(Ne(n,d),p||{}),l(p||{})},g={trail:()=>d==null?[]:[n.name,...o.chain(d).slice(0,-1).map((m)=>o.node[m].name)],here:()=>d==null?n.name:o.node[d].name,up:(m)=>{let p=o.chain(d),h=m===0?null:p[m-1];r(h,{block:p[m]})},deeper:(m)=>{let p=o.node[m];if(!p)return null;let h=d==null?o.depth[m]===1:o.parent[m]===d,b=d==null?o.depth[m]===2:o.parent[o.parent[m]]===d;if(h&&qt(p).some((y)=>qt(y).length))return`Zoom into ${p.name}`;if(b&&qt(p).length)return`Zoom into ${p.name}`;if(!h&&!b)return`Go to ${p.name}`;return null},down:(m)=>{let p=d==null?o.depth[m]===1:o.parent[m]===d,h=d==null?o.depth[m]===2:o.parent[o.parent[m]]===d;if(p)r(m,{});else if(h)r(o.parent[m],{block:m});else r(o.parent[m],{block:m})}},u=()=>{if(a=Pn(n),a.length){if(i)i.destroy(),i=null;f.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${a.length===1?"a problem":`${a.length} problems`} to fix</b><ul>${a.map((b)=>`<li>${Nn(b)}</li>`).join("")}</ul></div>`;return}if(o=Ie(n),d!=null&&!o.node[d])d=null;let m=Ne(n,d),p=Fe(m,{derived:!0});if(p.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${p.join("; ")}`);if(i){i.update(m);return}f.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Fn()}`;let h={story:c.story,block:c.block,part:c.part};if(!s.state&&n.start){if(n.start.story)h.story=n.start.story;if(n.start.node){let b=o.parent[n.start.node];if(d=b==null?null:o.parent[b],h.block=b==null?n.start.node:b,b!=null)h.part=n.start.node}}i=ps(f.querySelector(".arch-map"),Ne(n,d),{skin:"clean",nav:g,derived:!0,fill:s.fill,compact:s.compact,state:h,onState:l})};return u(),{get problems(){return a},get ready(){return i?i.ready:Promise.resolve()},update(m){n=m,u()},show(m){if(!i)return;let p=m.focus??null;if(p!==d)r(p,m);else i.show(m)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var _n={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Gn=/(^|\.)slack\.com$/i,qn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,ws=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function k(t){return String(t??"").replace(/[&<>"']/g,(e)=>_n[e])}function Bt(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function me(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function wt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function At(t){let e=wt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Vt(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let o=Math.floor(s/60),a=s%60;return a?`${o}h ${a}m`:`${o}h`}function St(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!Gn.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function ie(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(qn.test(e))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function xs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60,a=String(o).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${a}`;return`${n}:${a}`}function Jt(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function st(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function _e(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ks(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let c=_e(i);if(c)n.set(c,i)}let o=new Set,a=t.firstChild;for(let i of Array.from(e.childNodes)){let c=_e(i),d=c?n.get(c)??null:a,l=d!==null&&!o.has(d)&&d.nodeType===i.nodeType&&d.nodeName===i.nodeName&&(Boolean(c)||!_e(d))?d:i.cloneNode(!0);if(l!==a)t.insertBefore(l,a);if(o.add(l),l.nodeType===3){if(l.textContent!==i.textContent)l.textContent=i.textContent}else if(l.nodeType===1){let r=l,g=i,u=r.tagName==="DETAILS",m=r.tagName==="INPUT"||r.tagName==="TEXTAREA";for(let p of Array.from(r.attributes)){if(u&&p.name==="open")continue;if(m&&(p.name==="value"||p.name==="checked"))continue;if(!g.hasAttribute(p.name))r.removeAttribute(p.name)}for(let p of Array.from(g.attributes)){if(u&&p.name==="open")continue;if(m&&(p.name==="value"||p.name==="checked"))continue;if(r.getAttribute(p.name)!==p.value)r.setAttribute(p.name,p.value)}if(!r.hasAttribute("data-preserve")&&!m)ks(r,g)}a=l.nextSibling}for(let i of s)if(!o.has(i))i.remove()}function ys(t,e){let s=document.createElement("template");s.innerHTML=e,ks(t,s.content)}var Vn=`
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
`.trim();function vs(t){return t.replace(/<\/script/gi,"<\\/script")}function Kn(t){return`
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
`.trim()}var Un="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:";function $s(t,e){let s=`${Vn}
${e.css??""}`,n=e.html??'<div id="app" data-kit-component="custom"></div>',o=e.code?`<script>${vs(e.code)}</script>`:"";return`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${Un}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${s}</style></head><body>${n}<script>${vs(Kn(t))}</script>${o}</body></html>`}var Ms=`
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
`.trim();var Qn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Te(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function mt(t,e,s=""){let n=St(t);if(!n)return`<span${s?` class="${k(s)}"`:""}>${k(e)}</span>`;return`<button type="button" class="cc-link${s?` ${k(s)}`:""}" data-cc-open="${k(n)}">${k(e)}</button>`}function Z(t){let e=[],s=(o)=>{return e.push(o),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(o,a)=>s(`<code>${k(a)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(o,a,i)=>{let c=a.startsWith("https://")||a.startsWith("#/")?a:`#/item/${encodeURIComponent(a)}`;return s(mt(c,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(o,a,i)=>s(mt(a,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(o,a)=>s(mt(a,Te(a)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(o,a,i)=>s(mt(i,a))).replace(Qn,(o)=>s(mt(o,Te(o))));return n=k(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(o,a)=>e[Number(a)]??"")}function Ss(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function Ge(t,e){let s=t.map((o)=>`<th scope="col">${Z(o)}</th>`).join(""),n=e.map((o)=>{let a=Array.isArray(o)?o:o.cells,i=!Array.isArray(o)&&o.tone?` class="cc-row-tone tone-${k(o.tone)}"`:"",c=a.map((d)=>{if(typeof d==="string")return`<td>${Z(d)}</td>`;return`<td${d.tone?` class="cc-cell-tone tone-${k(d.tone)}"`:""}>${Z(d.text)}</td>`}).join("");return`<tr${i}>${c}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function ht(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let o=e[n];if(!o.trim()){n++;continue}if(o.match(/^\s*```([^\s]*)/)){let d=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))d.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${k(d.join(`
`))}</code></pre>`);continue}let i=o.match(/^(#{1,4})\s+(.+)/);if(i){let d=Math.min(6,i[1].length+2);s.push(`<h${d} class="cc-md-h">${Z(i[2])}</h${d}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(o)){s.push("<hr>"),n++;continue}if(o.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let d=Ss(o),f=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())f.push(Ss(e[n])),n++;s.push(Ge(d,f));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(o)){let d=/^\s*\d+\./.test(o),f=[];while(n<e.length&&(d?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let l=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(r,g)=>g.toLowerCase()==="x"?"✓ ":"○ ");f.push(`<li>${Z(l)}</li>`),n++}s.push(`<${d?"ol":"ul"} class="cc-list">${f.join("")}</${d?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(o)){let d=[];while(n<e.length&&/^\s*>/.test(e[n]))d.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${Z(d.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let c=[o];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))c.push(e[n]),n++;s.push(`<p>${Z(c.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var re=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Ls=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Zn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function te(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),o=n==="json"||n==="jsonc",a="",i=0;for(let d of s.matchAll(Zn)){let f=d.index??0;if(f>i)a+=k(s.slice(i,f));let l=d[0];if(l.startsWith("//")||l.startsWith("#")||l.startsWith("--"))a+=`<span class="tok-com">${k(l)}</span>`;else if(l[0]==='"'||l[0]==="'"||l[0]==="`")a+=`<span class="tok-str">${k(l)}</span>`;else if(/^\d/.test(l))a+=`<span class="tok-num">${k(l)}</span>`;else if(!o&&(Ls.has(l)||Ls.has(l.toUpperCase())&&n==="sql"))a+=`<span class="tok-kw">${k(l)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(l)&&!o)a+=`<span class="tok-type">${k(l)}</span>`;else a+=k(l);i=f+l.length}if(i<s.length)a+=k(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${k(e)}</span></div>`:""}<pre class="cc-code"><code>${a}</code></pre></div>`}function Yn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((r)=>({x:r.x,y:Number(r.y)||0,series:r.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",o=n==="area"?"area":n==="line"?"line":"bar",a=e.encoding??{},i=String(a.x?.field??"x"),c=String(a.y?.field??"y"),d=a.color?.field?String(a.color.field):void 0,l=(e.data?.values??[]).map((r)=>({x:typeof r[i]==="number"?r[i]:String(r[i]??""),y:Number(r[c])||0,series:d?String(r[d]??""):void 0}));return{chartType:o,data:l,xLabel:typeof a.x?.title==="string"?a.x.title:void 0,yLabel:typeof a.y?.title==="string"?a.y.title:void 0}}function Es(t){let{chartType:e,data:s,xLabel:n,yLabel:o}=Yn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let a=Array.from(new Set(s.map((w)=>w.series??"value"))),i=Array.from(new Set(s.map((w)=>String(w.x)))),c=Math.max(1,...s.map((w)=>w.y)),d=Math.pow(10,Math.floor(Math.log10(c)))/2,f=Math.ceil(c/d)*d,l=560,r=240,g=48,u=18,m=a.length>1?30:16,p=n?44:30,h=l-g-u,b=r-m-p,y=[];for(let w=0;w<=4;w++){let x=f*w/4,$=m+b-x/f*b;y.push(`<line x1="${g}" y1="${$}" x2="${l-u}" y2="${$}" stroke="#ecefe9"/><text x="${g-8}" y="${$+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(x)?x:x.toFixed(1)}</text>`)}let L=[],S=[],C=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let w=h/i.length,x=Math.min(w*0.72,64*a.length),$=Math.max(6,x/a.length-2);i.forEach((T,z)=>{let F=g+z*w+w/2;if(z%C===0){let H=T.length>12?`${T.slice(0,11)}…`:T;S.push(`<text x="${F}" y="${r-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(H)}</text>`)}a.forEach((H,_)=>{let G=s.find((Lt)=>String(Lt.x)===T&&(Lt.series??"value")===H);if(!G)return;let U=Math.max(0,G.y)/f*b,P=F-x/2+_*($+2),X=m+b-U,xt=re[_%re.length];L.push(`<rect x="${P}" y="${X}" width="${$}" height="${U}" rx="3" fill="${xt}"><title>${k(`${T}: ${G.y}`)}</title></rect>`)})})}else{let w=(x)=>i.length===1?g+h/2:g+x/(i.length-1)*h;i.forEach((x,$)=>{if($%C===0||$===i.length-1){let T=x.length>12?`${x.slice(0,11)}…`:x;S.push(`<text x="${w($)}" y="${r-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(T)}</text>`)}}),a.forEach((x,$)=>{let T=re[$%re.length],z=i.map((H,_)=>{let G=s.find((U)=>String(U.x)===H&&(U.series??"value")===x);return G?{x:w(_),y:m+b-Math.max(0,G.y)/f*b,cat:H,val:G.y}:null}).filter((H)=>H!==null);if(!z.length)return;let F=z.map((H,_)=>`${_===0?"M":"L"}${H.x},${H.y}`).join(" ");if(e==="area"){let H=m+b,_=`${F} L${z[z.length-1].x},${H} L${z[0].x},${H} Z`;L.push(`<path d="${_}" fill="${T}" fill-opacity="0.14"/>`)}L.push(`<path d="${F}" fill="none" stroke="${T}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let H of z)L.push(`<circle cx="${H.x}" cy="${H.y}" r="3.2" fill="${T}"><title>${k(`${H.cat}: ${H.val}`)}</title></circle>`)})}let B=a.length>1?a.map((w,x)=>`<rect x="${g+x*110}" y="8" width="10" height="10" rx="2" fill="${re[x%re.length]}"/><text x="${g+x*110+14}" y="17" font-size="10.5" fill="#424e46">${k(w)}</text>`).join(""):"",A=(n?`<text x="${g+h/2}" y="${r-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${k(n)}</text>`:"")+(o?`<text x="12" y="${m+b/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${m+b/2})">${k(o)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${l} ${r}" role="img" aria-label="Chart">${B}${y.join("")}<line x1="${g}" y1="${m+b}" x2="${l-u}" y2="${m+b}" stroke="#cfd8d1"/>${L.join("")}${S.join("")}${A}</svg>`}function qe(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?ie(t.poster):null,o=n?"metadata":"auto",a=t.chapters?.length?[...t.chapters].sort((d,f)=>d.at-f.at):[],i=a.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${k(e)}">${a.map((d,f)=>`<button type="button" class="cc-chapter${f===0?" on":""}" data-cc-seek="${k(e)}" data-cc-at="${k(d.at)}" aria-pressed="${f===0?"true":"false"}"><time>${k(xs(d.at))}</time><span>${k(d.label)}</span></button>`).join("")}</nav>`:"",c=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${k(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${o}" src="${k(s)}"${n?` poster="${k(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${k(t.alt)}"`:""} data-key="vid-${k(e)}" data-cc-video="${k(e)}" data-preserve></video></div>${i}${c}</figure>`}function ce(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${k(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${k(s)}" data-cc-zoom-alt="${k(t.alt)}"${t.caption?` data-cc-zoom-caption="${k(t.caption)}"`:""} aria-label="Inspect image: ${k(t.alt)}"><img class="cc-image" src="${k(s)}" alt="${k(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function Rs(t,e){return qe(t,e)}function Ts(t,e){return ce(t,e)}function Bs(t){return`<div class="cc-prose">${ht(t.text)}</div>`}function As(t,e,s){if("beats"in t){if(!t.beats.length)return"";let o=Math.min(Math.max(0,s),t.beats.length-1),a=t.beats[o],i=t.beats.map((f,l)=>`<button type="button" class="cc-step-btn${l===o?" on":l<o?" seen":""}" data-cc-step="${k(e)}" data-index="${l}" aria-current="${l===o?"step":"false"}"><span class="cc-step-n">${l+1}</span><span>${k(f.label)}</span></button>`).join(""),c=o>0?`<button type="button" class="cc-btn ghost" data-cc-step="${k(e)}" data-index="${o-1}">‹ Back</button>`:"<span></span>",d=o<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${k(e)}" data-index="${o+1}">Next: ${k(t.beats[o+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${k(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${ht(a.text)}</div></div><div class="cc-step-foot">${c}${d}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${k(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((o)=>`<blockquote class="cc-quote">${Z(o)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${Z(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${Z(t.matters)}</p></div>${n}</div>`}function Os(t){let e=k(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${k(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${ht(t.text)}</div></div>`}function zs(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${k(t.title||"Risk to weigh")}</strong><div class="cc-prose">${ht(t.text)}</div></div></div>`}function js(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?te(s.code,s.language??""):"",o=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let c=i.match(/^([+-])\s+/);return`<li class="${c?c[1]==="+"?"plus":"minus":""}">${Z(c?i.slice(c[0].length):i)}</li>`}).join("")}</ul>`:"",a=s.consequence?`<p class="cc-compare-text">${Z(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${k(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${a}${n}${o}</article>`}).join("")}</div>`}function Cs(t,e,s,n){let o=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${o}"><span class="cc-eyebrow">${k(e)}</span><div class="cc-prose">${ht(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${o}"><span class="cc-eyebrow">${k(t.label??e)}</span>${ce(t,s)}</div>`}function Hs(t,e="ba"){let s=`<div class="cc-ba">${Cs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${Cs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${Z(t.caption)}</figcaption></figure>`}function Ps(t){return Ge(t.columns,t.rows)}function Ws(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,o)=>{let a=n.label===t.recommended,i=a?'<span class="cc-rec">Recommended</span>':"",c=n.detail?`<span class="cc-opt-detail">${Z(n.detail)}</span>`:"",d=n.cost?`<span class="cc-opt-cost">${Z(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${a?" recommended":""}" data-cc-answer="${k(t.card)}" data-cc-label="${k(n.label)}" data-key-idx="${o+1}"><span class="cc-choice-top"><strong>${k(n.label)}</strong><kbd>${o+1}</kbd></span>${i}${c}${d}</button>`;return`<div class="cc-choice static${a?" recommended":""}"><span class="cc-choice-top"><strong>${k(n.label)}</strong></span>${i}${c}${d}</div>`}).join("")}</div>`}function Ds(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((a)=>{let i=st(a.state),c=a.state==="skipped"||a.state==="stopped"?" inactive":"",d=a.label?`<strong class="cc-status-item-label">${Z(a.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${c}" data-state="${k(a.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${k(a.state)}</span><div class="cc-status-item-body">${d}<span>${Z(a.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=st(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${k(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${k(e)}</strong><span>${Z(t.text??"")}</span></p>`}var Xn=8,Fs=3;function ge(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Ns(t){return t.toLowerCase()==="skipped"}function Is(t){return ge(t)||Ns(t)}function _s(t){return st(t)==="good"||Is(t)}function Jn(t){return wt(t.finished)??wt(t.started)??wt(t.queued)}function be(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ve(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${At(t)}`}function Gs(t,e){let n=2*Math.PI*20,o=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${k(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${o.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function le(t,e,s,n,o,a){let i=st(t.state),c=wt(t.queued),d=wt(t.started),f=wt(t.finished),l=i==="working",r=_s(t.state),g=d??(r?f??c??e:c??e),u=f??(l?n:d??g),m=Math.max(e,Math.min(e+s,g)),p=Math.max(m,Math.min(e+s,u)),h=(m-e)/s*100,b=Math.max(2,(p-m)/s*100),y=Math.max(0,u-g),L=r?d!=null&&f!=null?Vt(Math.max(0,f-d)):"":d!=null?Vt(y):"queued",S="";if(c!=null&&d!=null&&d>c){let P=Math.max(e,c),X=(P-e)/s*100,xt=Math.max(1,(m-P)/s*100);S=`<span class="cc-task-qbar" style="left:${X.toFixed(2)}%;width:${xt.toFixed(2)}%" title="Queued ${k(Vt(d-c))}"></span>`}let C=St(t.href),B=C?`<button type="button" class="cc-link cc-task-title" data-cc-open="${k(C)}">${k(t.title)}</button>`:`<span class="cc-task-title">${k(t.title)}</span>`,A=o?`<span class="cc-task-role">${k(t.role)}</span>`:"",w=t.dollars!=null&&t.dollars>0?me(t.dollars):"",x=[L,w].filter(Boolean).join(" · "),$=x?`<span class="cc-task-mobile-meta">${k(x)}</span>`:"",T='<span class="cc-muted">—</span>';if(t.record){let P=St(t.record.url??t.record.href),X=t.record.kind?`<em class="cc-rec-kind">${k(t.record.kind)}</em>`:"";T=P?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${k(P)}">${X}<span>${k(t.record.title)}</span></button>`:`<span class="cc-task-rec">${X}<span>${k(t.record.title)}</span></span>`}let z=t.reason||t.progress,F=z?`<div class="cc-task-note tone-${i}">${k(z)}</div>`:"",H=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${k(t.id)}"><summary>${Bt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((P)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${k(P.role)}</strong><span>${k(P.reason??P.status)}</span></li>`).join("")}</ul></details>`:"",_=(P)=>a?Ve(P):At(P),G=d!=null?f!=null?a&&be(d)===be(f)?`${Ve(d)}–${At(f)}`:`${_(d)}–${_(f)}`:r?_(d):`${_(d)}–now`:!r&&c!=null?`queued ${_(c)}`:"",U=G&&L?`${G} (${L})`:G||L;return`<div class="cc-task-row" data-key="task-${k(t.id)}" data-state="${k(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${B}
      </div>
      <div class="cc-task-sub">
        ${A}
        <span class="cc-state-pill tone-${i}">${k(t.state)}</span>
        ${$}
      </div>
      ${F}
      ${H}
    </div>
    <div class="cc-task-bar-col"${U?` title="${k(U)}"`:""}>
      <div class="cc-task-track">
        ${S}
        <span class="cc-task-bar tone-${i}${l?" live":""}" style="left:${h.toFixed(2)}%;width:${b.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${k(L)}</span>
    </div>
    <div class="cc-task-cost">${k(w)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${T}</div>
  </div>`}function to(t){let e=t.filter((g)=>st(g.state)==="good").length,s=t.filter((g)=>st(g.state)==="working").length,n=t.filter((g)=>st(g.state)==="todo").length,o=t.filter((g)=>st(g.state)==="warn").length,a=t.filter((g)=>g.state==="blocked").length,i=t.filter((g)=>g.state==="failed").length,c=t.filter((g)=>Ns(g.state)).length,d=t.filter((g)=>ge(g.state)).length,f=t.length-d-c,l=[];if(s)l.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)l.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(o)l.push(`<span class="cc-stat tone-warn"><strong>${o}</strong><small>waiting</small></span>`);if(a)l.push(`<span class="cc-stat tone-bad"><strong>${a}</strong><small>blocked</small></span>`);if(i)l.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(c)l.push(`<span class="cc-stat tone-plain"><strong>${c}</strong><small>skipped</small></span>`);if(d)l.push(`<span class="cc-stat tone-plain"><strong>${d}</strong><small>stopped</small></span>`);let r=t.map((g)=>{let u=st(g.state),m=Is(g.state)?" inactive":"",p=St(g.href),h=p?mt(p,g.title,"cc-link"):`<span class="cc-checklist-title">${Z(g.title)}</span>`,b=g.role?`<span class="cc-role">${k(g.role)}</span>`:"",y=g.detail?`<p class="cc-checklist-detail">${Z(g.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${u}${m}" data-state="${k(g.state)}"><span class="cc-dot tone-${u}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${h}${b}</div>${y}</div><span class="cc-state-pill tone-${u}">${k(g.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${Gs(e,f)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${f}</strong><small>tasks done</small></span>
        ${l.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${r}</ul>
  </div>`}function qs(t,e,s){if(!e.length&&t.tasks?.length)return to(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((x)=>st(x.state)==="good").length,o=e.filter((x)=>st(x.state)==="working").length,a=e.filter((x)=>st(x.state)==="warn").length,i=e.filter((x)=>st(x.state)==="bad").length,c=e.filter((x)=>ge(x.state)).length,d=e.length-c,f=e.reduce((x,$)=>x+($.dollars??0),0),l=[],r=[];for(let x of e){let $=wt(x.queued),T=wt(x.started),z=wt(x.finished);if($!=null)l.push($);if(T!=null)l.push(T);if(z!=null)r.push(z);else if(st(x.state)==="working")r.push(s);else if(T!=null)r.push(T)}let g=l.length?Math.min(...l):s-60000,u=r.length?Math.max(...r):s,m=Math.max(60000,u-g),p=g+m,h=be(g)!==be(p),b=null,y=null,L=[0,0.333,0.666,1].map((x,$)=>{let T=g+m*x,z;if($===3&&o>0&&Math.abs(p-s)<5000)z="now";else if(h){let H=be(T);if(H!==b)b=H,z=Ve(T);else z=At(T)}else z=At(T);let F=z===y?"":z;return y=z,`<span>${k(F)}</span>`}),S=[`<span class="cc-stat"><strong>${k(me(f))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${k(Vt(p-g))}</strong><small>elapsed</small></span>`,o?`<span class="cc-stat tone-working"><strong>${o}</strong><small>working</small></span>`:"",a?`<span class="cc-stat tone-warn"><strong>${a}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",c?`<span class="cc-stat tone-plain"><strong>${c}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),C=Array.from(new Set(e.map((x)=>x.role))),B=(t.groupByRole??!0)&&C.length>1,A=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${L.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,w;if(e.length<=Xn)if(B)w=C.map((x)=>{let $=e.filter((H)=>H.role===x),T=$.filter((H)=>st(H.state)==="good").length,z=$.filter((H)=>!ge(H.state)).length,F=$.map((H)=>le(H,g,m,s,!1,h)).join("");return`<div class="cc-swimlane" data-key="lane-${k(x)}"><div class="cc-swimlane-head"><strong>${k(x)}</strong><span>${T}/${z} done</span></div>${F}</div>`}).join("");else w=e.map((x)=>le(x,g,m,s,!0,h)).join("");else{let x=[],$=[];for(let F of e)if(_s(F.state))$.push(F);else x.push(F);let T="";if(x.length)if(B)T=C.filter((F)=>x.some((H)=>H.role===F)).map((F)=>{let H=e.filter((P)=>P.role===F),_=H.filter((P)=>st(P.state)==="good").length,G=H.filter((P)=>!ge(P.state)).length,U=x.filter((P)=>P.role===F).map((P)=>le(P,g,m,s,!1,h)).join("");return`<div class="cc-swimlane" data-key="lane-${k(F)}"><div class="cc-swimlane-head"><strong>${k(F)}</strong><span>${_}/${G} done</span></div>${U}</div>`}).join("");else T=x.map((F)=>le(F,g,m,s,!0,h)).join("");let z="";if($.length){let F=$.map((P,X)=>({task:P,idx:X,at:Jn(P)})).sort((P,X)=>{if(P.at!=null&&X.at!=null){if(P.at!==X.at)return X.at-P.at}else if(P.at!=null)return-1;else if(X.at!=null)return 1;return P.idx-X.idx}).map((P)=>P.task),H=F.slice(0,Fs).map((P)=>le(P,g,m,s,!0,h)).join(""),_=F.slice(Fs),G=_.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${_.length} more finished</summary><div class="cc-tasks-more-rows">${_.map((P)=>le(P,g,m,s,!0,h)).join("")}</div></details>`:"";z=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${x.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",c?`${c} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${H}${G}</div>`}w=`${T}${z}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${Gs(n,d)}<div class="cc-tasks-stats">${S}</div></div>
    ${A}
    <div class="cc-tasks-body">${w}</div>
  </div>`}function we(t,e,s){let n=`cc-card-${Jt(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function eo(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function so(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function Kt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Vs(t){let e=Kt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function no(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function oo(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Ks(t,e){if(!e.length)return"";let s=[...e].sort((a,i)=>Vs(a.state)-Vs(i.state)),n=s.map((a)=>{let i=Kt(a.state),c=a.url?mt(a.url,a.name):`<span>${k(a.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${c}</span><span class="cc-state-pill tone-${i}">${k(a.state)}</span></li>`}).join(""),o=s.some((a)=>Kt(a.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${k(t)}"${o?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function ao(t,e,s){if(!e)return"";if(typeof e==="string"){let d={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[f,l]=d[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${l}">${k(f)}</span>`),""}if(oo(e)){let d=e.items??[],f=e.total??d.length,l=e.passed??d.filter((p)=>Kt(p.state)==="good"||["skipped","neutral"].includes(p.state.toLowerCase())).length,r=e.failed??d.filter((p)=>Kt(p.state)==="bad").length,g=e.pending??d.filter((p)=>Kt(p.state)==="warn").length,u=r>0||e.state==="fail"?"bad":g>0||e.state==="pending"?"warn":f>0||e.state==="pass"?"good":"plain",m;if(f>0){let p=r>0?` · ${r} failed`:g>0?` · ${g} running`:"";m=`${l}/${f} checks${p}`}else{let p={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};m=e.state&&p[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${u}">${k(m)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${k(e.failing.join(", "))}</span>`);return Ks(t,d)}let n=Object.entries(e);if(!n.length)return"";let o=n.map(([d,f])=>({name:d,state:String(f)})),a=o.filter((d)=>Kt(d.state)==="good"||["skipped","neutral"].includes(d.state.toLowerCase())).length,c=o.some((d)=>Kt(d.state)==="bad")?"bad":a===o.length?"good":"warn";return s.push(`<span class="cc-fact tone-${c}">${a}/${o.length} checks</span>`),Ks(t,o)}function io(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,o]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${k(n)}</span>`);return}if(t.decision){let[n,o]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${k(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${Z(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let o=no(n.state),a=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${o}">${k(n.author)} · ${k(a)}</span>`)}}function Ce(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Us(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Qs(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function ro(t,e){if(!t.media?.length)return"";let s=t.media.filter((a)=>a.kind==="video"),n=t.media.filter((a)=>a.kind==="image"),o=[];if(s.length){let a=s.map((i,c)=>qe(i,`${e}-vid-${c}`)).join("");o.push(`<div class="cc-pr-videos">${a}</div>`)}if(n.length){let a=n.map((i,c)=>ce(i,`${e}-img-${c}`)).join("");o.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${a}</div>`)}if(!o.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${o.join("")}</section>`}function co(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((o,a)=>{let i=`${s}-diag-${a}`,c=o.title?`<span class="cc-eyebrow">${k(o.title)}</span>`:"",d=o.caption?`<figcaption>${Z(o.caption)}</figcaption>`:"";if(o.arch)return e?.archMounts.push({key:i,doc:o.arch}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${k(i)}" data-preserve data-cc-arch-key="${k(i)}"></div>${d}</figure></div>`;let f=o.format??"mermaid";return e?.visualMounts?.push({key:i,format:f,source:o.source??""}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual" data-cc-visual="${k(f)}" data-cc-visual-key="${k(i)}">${te(o.source??"",f)}${d}</figure></div>`}).join("")}</section>`}var lo=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function ho(t){let e=t.sections;if(!e)return"";let s=[];for(let[o,a]of lo){let i=e[o];if(!i||!i.trim())continue;let c=o==="stored_data"?" highlight-warn":o==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${c}" data-pr-body="${k(o)}"><span class="cc-eyebrow">${k(a)}</span><div class="cc-prose">${ht(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${k(t.id)}"><summary>Full description</summary><div class="cc-prose">${ht(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${ht(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function po(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Qs(e),n=e.items??[],o=n.length?`<ol class="cc-stack-list">${n.map((c,d)=>{let f=c.key??(c.number!=null?`#${c.number}`:""),l=c.url??c.href,r=f?l?mt(l,f):`<strong>${k(f)}</strong>`:"",g=c.title?`<span class="cc-stack-title">${k(c.title)}</span>`:"",u=c.head?`<code class="cc-head">${k(c.head.slice(0,7))}</code>`:"",m=c.status?`<span class="cc-state-pill tone-${st(c.status)}">${k(c.status)}</span>`:"";return`<li class="cc-stack-item${c.current?" current":""}"${c.current?' aria-current="step"':""}><span class="cc-stack-idx">${d+1}</span><span class="cc-stack-main">${r}${g}</span><span class="cc-stack-meta">${u}${m}</span></li>`}).join("")}</ol>`:"",a="";if(e.decides&&n.length){let c=n.filter((d)=>!d.current);if(c.length){let d=c.map((f)=>{let l=f.key??(f.number!=null?`#${f.number}`:f.title??"");return f.head?`${l} at ${f.head.slice(0,7)}`:l}).join(", ");a=`<p class="cc-stack-decides">One tap also decides ${k(d)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${k(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${k(s||"Stack")}</span></div>${i}${o}${a}</section>`}function Zs(t){return`<details class="cc-fold-inline" data-key="ask-${k(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${k(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function uo(t){let e=t.card??t.id,s=t.options.map(eo),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${Z(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${Z(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${ht(t.body)}</div>`:"",o=t.facts?.length?`<div class="cc-facts">${t.facts.map((f)=>`<span class="cc-fact">${k(f.label)}: ${Z(f.value)}</span>`).join("")}</div>`:"",a=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${k(t.answered.label)}</strong>${t.answered.at?` · ${k(At(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),c=`<div class="cc-choices">${s.map((f,l)=>{let r=f.label===t.recommended;return`<button type="button" class="cc-choice${r?" recommended":""}" data-cc-answer="${k(e)}" data-cc-label="${k(f.label)}" data-key-idx="${l+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${k(f.label)}</strong><kbd>${l+1}</kbd></span>${r?'<span class="cc-rec">Recommended</span>':""}${f.detail?`<span class="cc-opt-detail">${Z(f.detail)}</span>`:""}${f.cost?`<span class="cc-opt-cost">${Z(f.cost)}</span>`:""}</button>`}).join("")}</div>`,d=t.href?mt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${k(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${d}</div>
    <h3 class="cc-card-title">${k(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${Z(t.why)}</p>`:""}
    ${n}
    ${o}
    ${c}
    ${a}
    ${Zs(e)}
  </article>`}function fo(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((o)=>Boolean(o&&o.trim().toLowerCase()===s))}function Ys(t,e,s="pr"){let n=t.card??t.id,o=t.options??[],a=t.key??Ce(t.repo,t.number)??t.id,i=t.url??Us(t.repo,t.number)??t.href,c=t.status?`<span class="cc-state-pill tone-${so(t.tone,st(t.status))}">${k(t.status)}</span>`:"",d=Qs(t.stack),f=d?`<span class="cc-pill">${k(d)}</span>`:"",l=[];if(t.branch&&t.base)l.push(`<code class="cc-pr-ref">${k(t.branch)} → ${k(t.base)}</code>`);else if(t.base)l.push(`<code class="cc-pr-ref">→ ${k(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)l.push(`<span class="cc-df-count"><b class="add">+${k(t.additions??0)}</b> <b class="del">−${k(t.deletions??0)}</b></span>`);if(t.head)l.push(`<code class="cc-head">${k(t.head.slice(0,7))}</code>`);let r=[];if(t.author)r.push(`<span class="cc-muted">by ${k(t.author)}</span>`);if(t.labels?.length)for(let X of t.labels)r.push(`<span class="cc-pill">${k(X)}</span>`);let g=r.length?`<div class="cc-pr-meta">${r.join("")}</div>`:"",u=t.headline??t.title,m=t.headline&&t.title&&t.headline!==t.title&&!fo(t,a)?`<p class="cc-card-why">${k(t.title)}</p>`:"",p=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${Z(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${Z(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${Z(t.lead.downstream)}</p></div>`:""}</div>`:"",h=[];if(t.risk)h.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${ht(t.risk)}</div></div>`);if(t.blocker)h.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${ht(t.blocker)}</div></div>`);let b=h.length?`<div class="cc-pr-alerts">${h.join("")}</div>`:"",y=[],L=ao(t.id,t.checks,y);io(t.review,y);let S=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(S!=null)y.push(`<span class="cc-fact">${k(Bt(S,"file"))}</span>`);let C=y.length?`<div class="cc-facts">${y.join("")}</div>`:"",B=ro(t,`${s}-${t.id}`),A=co(t,e,`${s}-${t.id}`),w=ho(t),x=po(t),$=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${k(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((X)=>`<li><code>${k(X)}</code></li>`).join("")}</ul></details>`:"",T=new Set(t.carried??[]),z=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!T.has(t.askedHead)),F=t.answered?.head,H=Boolean(t.answered&&!t.answered.error&&F&&t.head&&F!==t.head&&!T.has(F)),_=z?`<p class="cc-pr-stale">Asked at <code>${k(t.askedHead.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:H?`<p class="cc-pr-stale">Decided at <code>${k(F.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:"",G=Boolean(t.answered&&!t.answered.error&&!H),U=o.length?`<div class="cc-pr-picks">${o.map((X)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(X)?" primary":""}" data-cc-answer="${k(n)}" data-cc-label="${k(X)}"${t.head?` data-cc-head="${k(t.head)}"`:""}${G?" disabled":""}><span>${k(X)}</span></button>`}).join("")}</div>`:"",P=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${k(t.answered.label)}</strong>${F?` · <code>${k(F.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${k(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?mt(i,a):k(a)}</span>${c}${f}</div>
      ${l.length?`<div class="cc-pr-top-right">${l.join("")}</div>`:""}
    </div>
    ${g}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${k(u)}</h3>${m}</div>
    ${p}
    ${b}
    ${C}
    ${L}
    ${B}
    ${A}
    ${w}
    ${x}
    ${$}
    ${_}
    ${t.refused?`<p class="cc-error">${k(t.refused)}</p>`:""}
    ${U}
    ${P}
    ${t.card||o.length?Zs(n):""}
  </article>`}function Ke(t){let e=st(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=St(t.href??`#/item/${encodeURIComponent(t.id)}`),o=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${k(n)}"><span class="cc-dot tone-${e}"></span><span>${Z(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${Z(t.title)}</span></span>`,a=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${k(t.id)}"><summary>${Bt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((c)=>`<li><span class="cc-dot tone-bad"></span><strong>${k(c.role)}</strong><span>${k(c.reason??c.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${k(t.id)}"><summary>Full brief</summary><div class="cc-prose">${ht(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${k(t.id)}">
    <div class="cc-work-row-head">${o}<span class="cc-state-pill tone-${e}">${k(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${k(s)}</p>`:""}
    ${a}
    ${i}
  </div>`}function Xs(t,e,s,n,o,a=null,i){let c=t.items?.length?new Set(t.items):null,d=s.filter((p)=>!c||c.has(p.id)||Boolean(a&&p.card&&c.has(p.card))),f=n.filter((p)=>!c||c.has(p.id)||c.has(p.key??"")||Boolean(a&&p.card&&c.has(p.card))),l=a?d.map((p,h)=>we(a,`${e}:cards:decision:${p.id}:${h}`,{...p,kind:"decision",card:p.card??p.id,blockKind:"cards"})):d.map(uo),r=a?f.map((p,h)=>we(a,`${e}:cards:pr:${p.id}:${h}`,{...p,kind:"pr",card:p.card??p.id,blockKind:"cards"})):f.map((p,h)=>Ys(p,i,`${e}:pr:${h}`)),g=new Set([...s.map((p)=>p.id),...n.map((p)=>p.id)]),u=o.filter((p)=>!g.has(p.id)&&(!c||c.has(p.id))).map(Ke),m=[...l,...r,...u];if(!m.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${m.join("")}</div>`}function Ue(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function mo(t,e){let s=t.change??t.key??Ce(t.repo,t.number),n=e.find((l)=>s!=null&&(l.id===s||l.key===s)||t.repo!=null&&t.number!=null&&l.repo===t.repo&&l.number===t.number);if(!n&&!Ue(t))return null;let o=n?.repo??t.repo,a=n?.number??t.number,i=n?.key??t.key??Ce(o,a)??t.change,c=n?.id??t.id??i??"pr",d=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,f=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:c,key:i,repo:o,number:a,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??c,headline:n?.headline??t.headline,url:n?.url??t.url??Us(o,a),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:d,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:f,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Js(t,e,s,n=null,o){let a=mo(t,s),i=t.change??t.key??Ce(t.repo,t.number)??"change";if(n){let c=a?{...a,kind:"pr",card:a.card??a.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return we(n,`${e}:change:${c.id}`,c)}if(!a)return`<p class="cc-empty">Change ${k(i)} is not in the live rows.</p>`;return Ys(a,o,e)}function tn(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ke).join("")}</div>`}function en(t,e){if(t.steps?.length){let a=new Map(e.map((d)=>[d.id,d])),i=t.steps.map((d)=>{let f=d.items??d.orders??[];if(f.length){let m=f.map((y)=>a.get(y)).filter((y)=>Boolean(y)),p=m.filter((y)=>st(y.status)==="good").length,h=m.length||f.length,b=m.some((y)=>st(y.status)==="bad");return{label:d.label,total:h,done:p,bad:b,pct:h?Math.round(p/h*100):0,sub:`${p} of ${h}`,state:void 0}}if(d.total!=null&&d.total>0){let m=d.done!=null?Math.min(d.done,d.total):d.state&&st(d.state)==="good"?d.total:0,p=d.state?st(d.state)==="bad":!1;return{label:d.label,total:d.total,done:m,bad:p,pct:Math.round(m/d.total*100),sub:d.text??`${m} of ${d.total}`,state:d.state}}let l=d.state??"todo",r=st(l),g=r==="good"?1:0,u=r==="good"||r==="bad"?100:r==="working"?50:0;return{label:d.label,total:1,done:g,bad:r==="bad",pct:u,sub:d.text??l,state:l}}),c=i.findIndex((d)=>d.done<d.total);return`<ol class="cc-progress-steps">${i.map((d,f)=>{let l=d.state?st(d.state):null,r=l==="good"||d.done===d.total&&d.total>0&&!d.bad?"done":d.bad?"bad":l==="working"?"now":l==="warn"?"warn":l==="todo"?"todo":l==="plain"?"muted":!d.state&&f===c?"now":"",g=d.state?` data-state="${k(d.state)}"`:"";return`<li class="${r}"${g}><i style="--done:${d.pct}%"></i><strong>${Z(d.label)}</strong><small>${Z(d.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((a)=>t.items.includes(a.id)):e,n=s.filter((a)=>st(a.status)==="good").length,o=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${o.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ke).join("")}</div>
  </div>`}function sn(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((c,d)=>{let f=c.state?st(c.state):"plain",l=c.state==="skipped"||c.state==="stopped"?" inactive":"",r=c.state?` data-state="${k(c.state)}"`:"",g=c.state?`<span class="cc-state-pill tone-${f}">${k(c.state)}</span>`:"",u=c.text?`<div class="cc-prose">${ht(c.text)}</div>`:"",m=c.image?`<div class="cc-howto-media">${ce(c.image,`${s}-step-${d}`)}</div>`:"";return`<li class="cc-howto-step tone-${f}${l}"${r}><span class="cc-howto-num tone-${f}" aria-hidden="true">${d+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${Z(c.label)}</strong>${g}</div>${u}${m}</div></li>`}).join("")}</ol>`;let o=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let d=(i.items??i.orders??[]).map((u)=>o.get(u)??{id:u,title:u,status:"working"}),f=d.filter((u)=>st(u.status)==="good").length,l=d.length?Math.round(f/d.length*100):0,r=f===d.length&&d.length>0?"good":d.some((u)=>st(u.status)==="bad")?"bad":f>0?"warn":"plain",g=d.map((u)=>{let m=st(u.status),p=u.href??`#/item/${encodeURIComponent(u.id)}`;return`<li>${mt(p,u.title)}<span class="cc-state-pill tone-${m}">${k(u.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${r}"><div class="cc-path-head"><strong>${k(i.label)}</strong><span>${f} of ${d.length} done</span><i style="--done:${l}%"></i></div><ul>${g}</ul></li>`}).join("")}</ol>`}var go={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},bo={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},wo=/^(\d{4})-(\d{2})-(\d{2})$/;function on(t){if(typeof t!=="string")return null;let e=t.trim().match(wo);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function xo(t,e,s){let n=on(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let o=wt(t);if(o==null)return String(t);if(e)return`${new Date(o).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${At(o)}`;return At(o)}function an(t,e){let n=(!e.length&&t.events?.length?t.events.map((f,l)=>({id:`ev-${l}`,at:f.at,kind:f.kind??"",text:f.text,detail:f.detail,tone:f.tone,url:f.url,href:f.href})):e.map((f)=>({id:f.id,at:f.at,kind:f.kind,text:f.text,detail:f.detail,tone:void 0,url:f.url,href:f.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let o=new Set,a=new Set;for(let f of n){let l=on(f.at);if(l!=null){let g=new Date(l);o.add(`${g.getUTCFullYear()}-${g.getUTCMonth()}-${g.getUTCDate()}`),a.add(g.getUTCFullYear());continue}let r=wt(f.at);if(r!=null){let g=new Date(r);o.add(`${g.getFullYear()}-${g.getMonth()}-${g.getDate()}`),a.add(g.getFullYear())}}let i=o.size>1,c=a.size>1;return`<ol class="cc-timeline">${n.map((f,l)=>{let r=f.id??`${f.at}:${f.kind}:${l}`,g=f.kind?go[f.kind]??f.kind:"",u=St(f.href??f.url),m=u?mt(u,f.text):Z(f.text),p=f.tone?` class="tone-${k(f.tone)}"`:"",h=g?`<strong>${k(g)}</strong> `:"",b=f.detail?`<span class="cc-muted">${Z(f.detail)}</span> `:"";return`<li data-key="mom-${k(r)}"${p}><time>${k(xo(f.at,i,c))}</time><p>${h}${b}${m}</p></li>`}).join("")}</ol>`}function Ze(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,o=s.mine?" mine":s.bot?" bot":"",a=s.url?` ${mt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Ze(e.get(s.id)??[],e);return`<div class="cc-df-note${o}"><strong>${k(n)}</strong>${a}<div class="cc-prose">${ht(s.body)}</div>${i}</div>`}).join("")}function ko(t,e,s,n){let o=e.filter((l)=>l.path===t.path&&!l.reply_to),a=new Map;for(let l of o)if(l.line!=null){let r=`${l.side??"RIGHT"}:${l.line}`,g=a.get(r)??[];g.push(l),a.set(r,g)}let i=o.filter((l)=>l.line==null),c=o.some((l)=>l.bot||l.mine),d=bo[t.status??"modified"]??t.status??"",f=(t.hunks??[]).map((l)=>{let r=l.lines.map((g)=>{let u=[...g.new!=null?a.get(`RIGHT:${g.new}`)??[]:[],...g.old!=null?a.get(`LEFT:${g.old}`)??[]:[]],m=g.kind==="add"?"+":g.kind==="del"?"−":" ",p=u.length?`<tr class="cc-df-notes"><td colspan="3">${Ze(u,s)}</td></tr>`:"";return`<tr class="cc-df-${k(g.kind)}"><td class="cc-df-n">${k(g.old??"")}</td><td class="cc-df-n">${k(g.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${m}</span>${k(g.text)}</td></tr>${p}`}).join("");return`<div class="cc-df-hunk">${l.why?`<p class="cc-df-why"><strong>Why:</strong> ${Z(l.why)}</p>`:""}<div class="cc-df-sec">Line ${k(l.new)}${l.section?` · ${k(l.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${r}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${k(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${d?`<em>${k(d)}</em> `:""}${k(t.path)}${t.was?` <small>from ${k(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${k(t.added)}</b> <b class="del">−${k(t.removed)}</b>${o.length?` <span class="cc-pill${c?" warn":""}">${Bt(o.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Ze(i,s)}</div>`:""}
    ${f||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function rn(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let o=n.comments??[],a=new Map;for(let u of o){if(!u.reply_to)continue;let m=a.get(u.reply_to)??[];m.push(u),a.set(u.reply_to,m)}let i=n.files.reduce((u,m)=>u+(Number(m.added)||0),0),c=n.files.reduce((u,m)=>u+(Number(m.removed)||0),0),d=Number(n.more)||0,f=n.files.findIndex((u)=>o.some((m)=>m.path===u.path)),l=f>=0?f:0,r=`<div class="cc-df-head">${n.title?`<strong>${k(n.title)}</strong>`:""}<span>${Bt(n.files.length+d,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${c}</b></span></div>`,g=n.files.map((u,m)=>ko(u,o,a,m===l)).join("");return`<div class="cc-df" data-key="diff-${k(n.id)}">${r}${g}${d?`<p class="cc-muted">${Bt(d,"more file")} not shown.</p>`:""}</div>`}).join("")}var nn=96,Qe=1200,yo={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},vo=["path","file_path","command","pattern","query","url","prompt","title"];function xe(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=nn)return e;return`${e.slice(0,nn-1)}…`}function $o(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function Mo(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function So(t){if(t.description?.trim())return xe(t.description);let e=$o(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return xe(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let d of vo){let f=e[d];if(typeof f==="string"&&f.trim()){n=f.trim();break}}let o=Mo(t.tool),a=yo[o],i=n?xe(n):"";if(a)return i?`${a[0]} ${i}`:a[1];let c=o?`${o[0].toUpperCase()}${o.slice(1)}`:t.tool;return i?`${c}: ${i}`:c}function Lo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return xe(s);return t.reason?xe(t.reason):""}function Eo(t){if(t.length<=Qe)return t;return`${t.slice(0,Qe)}
… (${t.length-Qe} more chars truncated)`}function Ro(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Vt(t)}function To(t){let e=t.at!=null?At(t.at):"",s=t.duration_ms!=null?Ro(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Co(t,e){let s=t.run?e.find((o)=>o.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function cn(t,e,s,n,o){let a=Co(t,e);if(!a)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=st(a.status),c=wt(a.started),d=wt(a.finished),f=i==="working",l=c!=null&&(d!=null||f)?Vt((d??s)-c):null,r=a.role.toLowerCase()==="job",g;if(a.result&&r){let w=Lo(a),x=a.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,$=w&&w.toLowerCase()!==a.status.toLowerCase()?`<span>${k(w)}</span>`:"";g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(a.status)}</strong>${$}</p><details class="cc-fold-inline cc-run-output" data-key="output-${k(a.id)}"><summary>Output <span class="cc-pill">${Bt(x,"line")}</span></summary><pre class="cc-pre"><code>${k(a.result)}</code></pre></details></section>`}else if(a.result)g=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${k(a.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${ht(a.result)}</div></details></section>`;else g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(a.status)}</strong>${a.progress||a.reason?`<span>${k(a.progress??a.reason)}</span>`:""}</p></section>`;let u=a.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${a.produced.map((w,x)=>{let $=St(w.href),T=St(w.url),z=$??T,F=z?mt(z,w.title):`<strong>${k(w.title)}</strong>`,H=T?Te(T):"",_=T&&($||H&&H!==w.title)?mt(T,H,"cc-subtle-link"):"",G=w.body?`<details class="cc-fold-inline" data-key="prod-${k(a.id)}-${x}"><summary>Read record</summary><div class="cc-prose">${ht(w.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${k(a.id)}-${x}"><div class="cc-produced-head">${w.kind?`<span class="cc-pill">${k(w.kind)}</span>`:""}${F}${_}${w.path?`<code class="cc-path-code">${k(w.path)}</code>`:""}</div>${G}</div>`}).join("")}</div></section>`:"",m=n.get(a.id),p=m&&(m.status==="loaded"||m.steps.length>0)?m.steps:a.steps,h=Boolean(p?.length||m||a.has_steps===!0||a.step_count!=null&&a.step_count>0||o&&a.has_steps!==!1),b="";if(h){let w=m?.status==="loaded"||Boolean(a.steps?.length)?"1":m?.status==="loading"?"loading":"0",x=p?.length??(a.step_count!=null?Number(a.step_count)||0:void 0),$;if(m?.status==="error"&&!m.steps.length)$=`<p class="cc-error">${k(m.error??"Failed to load tool calls.")}</p>`;else if(m?.status==="loading"&&!m.steps.length)$='<p class="cc-muted">Loading tool calls…</p>';else if(p!=null)if(!p.length)$=f?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let z=p.map((_,G)=>{let U=_.ok!==!1,P=So(_),X=To(_),xt=U?"":'<span class="cc-step-status tone-bad">failed</span>',Lt=`<span class="cc-dot tone-${U?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${k(P)}</span>${xt}${X?`<span class="cc-step-meta">${k(X)}</span>`:""}`,kt=`rstep-${k(a.id)}-${k(_.id??String(G))}`;if(_.input||_.output){let pt=_.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${k(_.input)}</code></pre></div>`:"",nt=_.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${k(Eo(_.output))}</code></pre></div>`:"";return`<li data-key="${kt}"><details><summary>${Lt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${k(_.tool)}</code></div>${pt}${nt}</div></details></li>`}return`<li class="cc-step-plain" data-key="${kt}">${Lt}</li>`}).join(""),F=m?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':m?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${k(a.id)}" data-after="${k(m.next)}">Load more calls</button></div>`:"",H=m?.status==="error"?`<p class="cc-error">${k(m.error??"Failed to load more tool calls.")}</p>`:"";$=`<ol class="cc-run-steps">${z}</ol>${F}${H}`}else $='<p class="cc-muted">Open to load tool calls.</p>';let T=x!=null&&(p!=null||x>0)?` <span class="cc-pill">${m?.next!=null?`First ${Bt(x,"call")}`:Bt(x,"call")}</span>`:"";b=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${k(a.id)}" data-cc-steps-run="${k(a.id)}" data-cc-steps-loaded="${w}"${f?' data-cc-steps-live="1"':""}><summary>What it did${T}</summary>${$}</details></section>`}let y=[];if(a.dollars!=null)y.push(["Spend",me(a.dollars)]);if(a.model)y.push(["Model",a.model]);if(l)y.push(["Duration",l]);if(a.host)y.push(["Host",a.host]);if(a.about)y.push(["For",a.about]);let L=a.tokens?Object.entries(a.tokens):[],S=[];if(a.attach)S.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${k(a.attach)}</code></pre></div>`);if(L.length)S.push(`<dl class="cc-facts-grid">${L.map(([w,x])=>`<div class="cc-fact-box"><dt>${k(`${w} tokens`)}</dt><dd>${k(Number(x).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let C=S.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${k(a.id)}"><summary>Details</summary><div class="cc-run-details-body">${S.join("")}</div></details>`:"",B=y.length||C?`<section class="cc-run-section" data-run-section="facts">${y.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${y.map(([w,x])=>`<div class="cc-fact-box"><dt>${k(w)}</dt><dd>${k(x)}</dd></div>`).join("")}</dl>`:""}${C}</section>`:"",A=a.title&&a.title!==t.title?a.title:"";return`<div class="cc-run" data-key="run-${k(a.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${k(a.status)}</span><strong>${k(a.role)}</strong>${A?`<span class="cc-muted">${k(A)}</span>`:""}</div>
    ${g}
    ${u}
    ${b}
    ${B}
  </div>`}function Be(t,e){return t.id??`${t.kind}-${e}-${Jt(t.title??t.kind)}`}function Xe(t,e,s){let n=s?t[s]:void 0,o=e?t[e]:void 0,a=t.all,i={};for(let c of[a,o,n]){if(!c)continue;for(let[d,f]of Object.entries(c))if(f!==void 0)i[d]=f}return i}function Bo(t){return`<section class="cc-glance tone-${k(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${k(t.tone)}" aria-hidden="true"></span><strong>${k(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${Z(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${Z(t.next)}</strong>${t.why?`<span class="cc-glance-why">${Z(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function Ao(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${k(e)}" data-preserve data-cc-arch-key="${k(e)}"></div>`}function Oo(t,e,s){let n=(e.decisions??[]).find((o)=>o.card===s||o.id===s);if(n)return n;for(let o of Object.values(t)){let a=o.decisions?.find((i)=>i.card===s||i.id===s);if(a)return a}return}function zo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((o)=>o.id===e||o.key===e);if(n)return n}return}function jo(t,e,s,n){let o="scope"in t?t.scope:void 0,a=Xe(n.rows,o,t.id);switch(t.kind){case"text":return Bs(t);case"story":return As(t,e,n.storySteps.get(e)??0);case"callout":return Os(t);case"risk":return zs(t);case"compare":return js(t);case"before_after":return Hs(t,e);case"table":return Ps(t);case"options":{if(n.hostedCards){let i=t.card?Oo(n.rows,a,t.card):void 0,c=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return we(n.hostedCards,`${e}:options:${c.id}:${s}`,c)}return Ws(t)}case"status":return Ds(t);case"change":{let i=a.prs??[],c=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),d=n.hostedCards&&c&&!i.some((f)=>f.id===c||f.key===c)?zo(n.rows,c):void 0;return Js(t,`${e}:${s}`,d?[...i,d]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return Rs(t,`${e}:${s}`);case"image":return Ts(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${Ao(n,`${e}:${s}`,t.arch)}${i}</figure>`;let c=t.format??"mermaid";return n.visualMounts?.push({key:e,format:c,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${k(c)}" data-cc-visual-key="${k(e)}">${te(t.source??"",c)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${k(e)}">${Es(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${te(t.source,t.language??"")}${i}</figure>`}case"diff":return rn(t,a.diffs??[]);case"tasks":{let i=t.items?.length?(a.tasks??[]).filter((c)=>t.items.includes(c.id)):a.tasks??[];return qs(t,i,n.now)}case"cards":return Xs(t,`${e}:${s}`,a.decisions??[],a.prs??[],a.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return tn(t,a.items??[]);case"progress":return en(t,a.items??[]);case"path":return sn(t,a.items??[],`${e}:${s}`);case"timeline":return an(t,a.moments??[]);case"run":return cn(t,a.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${k(e)}" data-preserve data-cc-custom-key="${k(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${k(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${k(e)}"></iframe></div>`}default:return""}}function Ye(t,e,s,n,o=!1){let a=jo(t,e,s,n),i=k(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${a}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(o)return`<div class="cc-tab-inner cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${a}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${a}</section>`}let c=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,d=t.kind==="change"&&Ue(t),f=!o&&!d&&t.title?`<h2 class="cc-block-title">${k(t.title)}</h2>`:"",l=!o&&c?`<p class="cc-block-intro">${Z(t.text)}</p>`:"",r=`${f}${l}${a}`;if(o)return`<div class="cc-tab-inner" data-key="${k(e)}" data-cc-block="${i}">${r}</div>`;return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${r}</section>`}function Ho(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((o)=>o.b.kind==="change"?o.b.repo:void 0).filter((o)=>Boolean(o)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function ln(t,e){let s=[],n=new Set;for(let o=0;o<t.blocks.length;o++){let a=t.blocks[o],i=Be(a,o);if(a.group){if(n.has(a.group))continue;n.add(a.group);let c=a.group,d=t.blocks.map((u,m)=>({b:u,idx:m,key:Be(u,m)})).filter((u)=>u.b.group===c),f=`grp-${Jt(c)}`,l=Math.min(e.groupTabs.get(f)??0,d.length-1),r=d[l],g=d.map((u,m)=>{let p=Ho(u.b,d);return`<button type="button" role="tab" aria-selected="${m===l}" class="cc-tab${m===l?" on":""}" data-cc-tab="${k(f)}" data-index="${m}">${k(p)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${k(f)}" data-cc-group-key="${k(f)}" data-cc-group-len="${d.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${k(c)}</h2><div class="cc-tablist" role="tablist">${g}</div></div><div class="cc-tabpanel" role="tabpanel">${Ye(r.b,r.key,r.idx,e,!0)}</div></section>`);continue}if(a.fold){let c=a.title||a.kind.replace(/_/g," "),d=a.text&&a.kind!=="text"&&a.kind!=="callout"&&a.kind!=="risk"&&a.kind!=="status"?`<span>${k(a.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${k(i)}"><summary><strong>${k(c)}</strong>${d}</summary><div class="cc-fold-body">${Ye(a,i,o,e,!0)}</div></details>`);continue}s.push(Ye(a,i,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${k(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${Z(t.summary)}</p>`:""}
    </header>
    ${t.glance?Bo(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Po(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let o=0;o<s.length;o++){let a=s[o].id;if(a)n.set(a,o)}for(let o of e){let a=o.id?n.get(o.id):void 0;if(a!=null)s[a]=o;else{if(o.id)n.set(o.id,s.length);s.push(o)}}return s}var dn="[data-cc-arch-key], [data-smap], .smap, dialog.smap-dialog";class Je extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=Ms,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#V(e)),this.#t.addEventListener("input",(e)=>this.#K(e)),this.#t.addEventListener("submit",(e)=>this.#Q(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#G(e),!0),this.addEventListener("keydown",(e)=>this.#Y(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,o]of Object.entries(t))s[n]={...s[n]??{},...o};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},o=ln(this.#s,n);if(ys(this.#h,o),this.#q(),this.#j(),this.#O(),this.#P(t),this.#H(e),this.#F(),this.#b)this.#D(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#H(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let o=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!o)continue;let a=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===o){if(o.dataset.archState=i.ready?"ready":"loading",i.digest!==a)i.digest=a,i.handle.update(n);continue}if(i)i.handle.destroy();o.dataset.archState="loading";let c=bs(o,n,{compact:!1}),d={host:o,handle:c,digest:a,ready:!1};this.#i.set(s,d),c.ready.then(()=>{if(this.#i.get(s)?.handle===c)d.ready=!0,o.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#P(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,o]of this.#d)if(!s.has(n))o.el.remove(),this.#d.delete(n);for(let{slotName:n,card:o}of t){let a=JSON.stringify(o),i=this.#d.get(n);if(i&&i.digest===a&&i.renderer===e)continue;let c=i?.el??document.createElement("div");if(c.className="cc-card-host",c.slot=n,c.dataset.ccCardHost=o.card??o.id,!i)this.appendChild(c);c.replaceChildren(),this.#d.set(n,{el:c,digest:a,renderer:e}),e(o,c)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#O());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),o=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,a=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",o>0)if(o>a*1.45){let i=Math.round(Math.min(o,Math.max(a*1.15,o*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(o)}px`}#O(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#W(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let o=t.querySelector(":scope > figcaption"),a=Array.from(t.childNodes).filter((c)=>c!==o);if(!a.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let c of a)n.appendChild(c);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),o)t.insertBefore(s,o);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#D(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:o}of t){let a=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!a)continue;a.dataset.ccVisualState="loading",Promise.resolve(e(a,n,o)).then(()=>{if(a.isConnected)this.#W(a)}).catch(()=>{}).finally(()=>{if(a.isConnected)a.dataset.ccVisualState="ready"})}}#F(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Be(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let o=Jt(`${s.html??""}
${s.css??""}
${s.code??""}`),a=this.#l.get(e);if(!a||a.iframe!==n||a.digest!==o){let i={iframe:n,block:s,key:e,digest:o,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=$s(e,s)}else if(a.block=s,a.ready)this.#z(a)}}#z(t){let e=t.block.scope??"all",s=Xe(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#z(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let o=Array.isArray(e.picks)?e.picks.filter((a)=>typeof a?.card==="string"&&typeof a?.label==="string"):[];if(o.length)this.#n("cc-answers",{picks:o,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let o=St(e.route);if(o)this.#n("cc-open",{route:o,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let o=e.closest("[data-cc-step]");if(o?.dataset.ccStep&&o.dataset.index!=null){this.#c.set(o.dataset.ccStep,Number(o.dataset.index)),this.#e();return}let a=e.closest("[data-cc-tab]");if(a?.dataset.ccTab&&a.dataset.index!=null){this.#x.set(a.dataset.ccTab,Number(a.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let c=e.closest("[data-cc-seek]");if(c?.dataset.ccSeek&&c.dataset.ccAt!=null){let f=c.dataset.ccSeek,l=Number(c.dataset.ccAt),r=this.#t.querySelector(`video[data-cc-video="${CSS.escape(f)}"]`);if(r&&Number.isFinite(l))r.currentTime=l,this.#L(f,l);return}let d=e.closest("[data-cc-zoom-src]");if(d?.dataset.ccZoomSrc){let f=ie(d.dataset.ccZoomSrc);if(f){let l=d.dataset.ccZoomAlt??"",r=d.dataset.ccZoomCaption||l;this.#_(f,l,r)}return}}#_(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(c)=>{if(c.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let o=document.createElement("figure");o.className="cc-lightbox-figure";let a=document.createElement("img");if(a.className="cc-lightbox-img",a.src=t,a.alt=e,o.append(a),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,o.append(i)}this.#r.replaceChildren(n,o),this.#r.showModal()}#G(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#q(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),o=0;for(let a=0;a<n.length;a++)if(Number(n[a].dataset.ccAt??0)<=e+0.05)o=a;for(let a=0;a<n.length;a++){let i=a===o;n[a].classList.toggle("on",i),n[a].setAttribute("aria-pressed",String(i))}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let o=s.dataset.ccStepsLive==="1";if(o)t.add(n);let a=this.#k.has(n);if(!s.open||!o&&!a)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let o=this.#w;if(!o)return;let a=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:a}),this.#e();Promise.resolve().then(()=>o(t,e)).then((c)=>{if(this.#p.get(t)!==i)return;let d=Array.isArray(c)?{steps:c}:c;this.#a.set(t,{status:"loaded",steps:Po(a,d.steps),next:d.next}),this.#e()}).catch((c)=>{if(this.#p.get(t)!==i)return;let d=c instanceof Error?c.message:String(c);this.#a.set(t,{status:"error",steps:a,error:d}),this.#e()})}#Q(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Z(t){if(this.#t.querySelector("dialog.smap-dialog[open]")||this.querySelector("dialog.smap-dialog[open]"))return!0;for(let s of t){if(s===this)break;if(s instanceof Element&&s.matches(dn))return!0}let e=this.#t.activeElement;if(!e&&document.activeElement&&document.activeElement!==this&&this.contains(document.activeElement))e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return Boolean(e?.closest(dn))}#Y(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;let e=t.composedPath();if(e.some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=Number(s.dataset.ccStoryLen??0),a=this.#c.get(n)??0;if(a<o-1)t.preventDefault(),this.#c.set(n,a+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=this.#c.get(n)??0;if(o>0)t.preventDefault(),this.#c.set(n,o-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,o=Number(s.dataset.ccGroupLen??0);if(o>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+o)%o;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){if(this.#Z(e))return;let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function hn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,Je)}hn();export{hn as defineCcPage,Je as CcPage};
