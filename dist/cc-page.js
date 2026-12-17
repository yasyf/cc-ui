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
`,ls={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},fn={...ls,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ds={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:12.5,weight:650,lh:15,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:12,weight:700,lh:15,sans:!0},tag:{size:11,weight:700,lh:13,sans:!0},lane:{size:11.5,weight:650,lh:14,sans:!0},disc:{size:12,weight:700,lh:15,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},mn={...ds,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},ns={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},gn={sketch:{ty:ls,glimpse:fn,ly:ns,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ds,glimpse:mn,ly:{...ns,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var bn={main:0,background:1,control:2},ze=["Main path","Background","Control"],wn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},xn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},os={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},kn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},as=new Set(["service","worker","app"]),pe=new Set(["store","log"]),yn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},Me={ok:"✓",fail:"✗",warn:"!",info:""},vn={ok:"ok",fail:"fail",pending:"wait"},dt=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),bt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},ue=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),Mt=(t,e,s)=>Math.max(e,Math.min(s,t)),it=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),Se=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),ae=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),$n=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),Le=null,Ee=new Map,ct=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Ee.has(s))Le=Le||document.createElement("canvas").getContext("2d"),Le.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Ee.set(s,Le.measureText(t).width);return Ee.get(s)},Mn=(t,e,s)=>{if(ct(t,s)<=e)return[t];let n=[],o="";for(let a of t.split(/(?<=[/_.:-])/))for(let i of ct(a,s)>e?[...a]:[a])if(o&&ct(o+i,s)>e)n.push(o),o=i;else o+=i;if(o)n.push(o);return n},lt=(t,e,s)=>{let n=[],o="";for(let a of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>Mn(i,e,s))){let i=o?`${o} ${a}`:a;if(!o||ct(i,s)<=e)o=i;else n.push(o),o=a}if(o)n.push(o);return n},Sn=(t,e,s,n=!1)=>{let o=lt(t,e,s),a=e;if(!n&&o.length>2){let d=lt(t,e*1.3,s);if(d.length<o.length)o=d,a=e*1.3}if(o.length<2)return o;let i=Math.min(a,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((d)=>ct(d,s)))),l=a;while(l-i>2){let d=(i+l)/2;if(lt(t,d,s).length<=o.length)l=d;else i=d}return lt(t,l,s)},hs=0,We=new Set,fe=!1,je=()=>fe||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,is=!1,Ln=()=>{if(is)return;is=!0;let t=()=>{for(let e of We)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{fe=!0,t()}),addEventListener("afterprint",()=>{fe=!1,t()})},He=null,En=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},Rn=()=>{if(!He){let t=En().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));He=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Ee.clear(),hs+=1})}return He},Tn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=un,(s?e:document.head).append(n)},Cn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Bn=()=>{let t=(n,o)=>{let a=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",o.fill||"none"),i.setAttribute("stroke",o.stroke||"#000"),i.setAttribute("stroke-width",o.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),o.strokeLineDash)i.setAttribute("stroke-dasharray",o.strokeLineDash.join(" "));return a.append(i),a},e=(n,o)=>`M ${n.map(([a,i])=>`${a} ${i}`).join(" L ")}${o?" Z":""}`,s=(n,o,a,i)=>`M ${n-a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n+a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n-a/2} ${o} Z`;return{line:(n,o,a,i,l)=>t(`M ${n} ${o} L ${a} ${i}`,l),linearPath:(n,o)=>t(e(n,!1),o),polygon:(n,o)=>t(e(n,!0),o),path:(n,o)=>t(n,o),circle:(n,o,a,i)=>t(s(n,o,a,a),i),ellipse:(n,o,a,i,l)=>t(s(n,o,a,i),l),rectangle:(n,o,a,i,l)=>{let d=Math.max(0,Math.min(8,a/4,i/4));return t(`M ${n+d} ${o} H ${n+a-d} Q ${n+a} ${o} ${n+a} ${o+d} V ${o+i-d} Q ${n+a} ${o+i} ${n+a-d} ${o+i} H ${n+d} Q ${n} ${o+i} ${n} ${o+i-d} V ${o+d} Q ${n} ${o} ${n+d} ${o} Z`,l)}}};function rs(t,e,s,n){let o=Object.entries(t),a=n||[],i=(f,m,p,h,b,k)=>{let S=Math.min(f,p),L=Math.max(f,p),A=Math.min(m,h),C=Math.max(m,h);return L>b.x-k&&S<b.x+b.w+k&&C>b.y-k&&A<b.y+b.h+k},l=(f,m,p)=>{for(let h=0;h<f.length-1;h++){let[b,k]=f[h],[S,L]=f[h+1];for(let[A,C]of o){if(A===m&&h===0||A===p&&h===f.length-2)continue;if(i(b,k,S,L,C,7))return!0}}return!1},d=(f)=>f.slice(1).reduce((m,p,h)=>m+Math.abs(p[0]-f[h][0])+Math.abs(p[1]-f[h][1]),0),u=(f,m)=>{let p=0;for(let h=0;h<f.length-1;h++){let[b,k]=f[h],[S,L]=f[h+1];for(let A of m)for(let C=0;C<A.length-1;C++){let[B,w]=A[C],[x,$]=A[C+1],T=k===L;if(T===(w===$)){if(T&&Math.abs(k-w)<6&&Math.min(b,S)<Math.max(B,x)&&Math.min(B,x)<Math.max(b,S))p+=2;if(!T&&Math.abs(b-B)<6&&Math.min(k,L)<Math.max(w,$)&&Math.min(w,$)<Math.max(k,L))p+=2;continue}let[F,H,_]=T?[b,S,k]:[B,x,w],[G,U,P]=T?[B,w,$]:[b,k,L];if(G>Math.min(F,H)&&G<Math.max(F,H)&&_>Math.min(U,P)&&_<Math.max(U,P))p+=1}}return p},r=(f,m)=>{let p=t[f],h=t[m],b=[],k=p.x+p.w/2,S=p.y+p.h/2,L=h.x+h.w/2,A=h.y+h.h/2,C=Math.max(p.y,h.y),B=Math.min(p.y+p.h,h.y+h.h);if(B-C>=22){let P=(C+B)/2;if(p.x+p.w<=h.x)b.push({pts:[[p.x+p.w,P],[h.x,P]],straight:!0});else if(h.x+h.w<=p.x)b.push({pts:[[p.x,P],[h.x+h.w,P]],straight:!0})}let w=Math.max(p.x,h.x),x=Math.min(p.x+p.w,h.x+h.w);if(x-w>=22){let P=(w+x)/2;if(p.y+p.h<=h.y)b.push({pts:[[P,p.y+p.h],[P,h.y]],straight:!0});else if(h.y+h.h<=p.y)b.push({pts:[[P,p.y],[P,h.y+h.h]],straight:!0})}let $=Mt(A,p.y+14,p.y+p.h-14),T=Mt(S,h.y+14,h.y+h.h-14),z=Mt(L,p.x+14,p.x+p.w-14),F=Mt(k,h.x+14,h.x+h.w-14),H=(P,X)=>X>P.x+P.w?P.x+P.w:P.x,_=(P,X)=>X>P.y+P.h?P.y+P.h:P.y,G=(P,X)=>X>=P.x+P.w||X<=P.x,U=(P,X)=>X>=P.y+P.h||X<=P.y;if(U(h,$)&&G(p,F))b.push({pts:[[H(p,F),$],[F,$],[F,_(h,$)]]});if(G(h,z)&&U(p,T))b.push({pts:[[z,_(p,T)],[z,T],[H(h,z),T]]});for(let P of e){if(!G(p,P)||!G(h,P))continue;if(Math.abs($-T)<1)b.push({pts:[[H(p,P),$],[H(h,P),T]],straight:!0,via:!0});else b.push({pts:[[H(p,P),$],[P,$],[P,T],[H(h,P),T]],gut:["v",P]})}for(let P of s){if(!U(p,P)||!U(h,P))continue;if(Math.abs(z-F)<1)continue;b.push({pts:[[z,_(p,P)],[z,P],[F,P],[F,_(h,P)]],gut:["h",P]})}return b},c=(f,m,p)=>{let h=0;for(let b=0;b<f.length-1;b++){let[k,S]=f[b],[L,A]=f[b+1];for(let[C,B]of o){if(C===m&&b===0||C===p&&b===f.length-2)continue;if(i(k,S,L,A,B,7))h+=1}}return h},g=(f,m)=>{let p=t[f],h=t[m],b=p.y+p.h/2,k=h.y+h.h/2,S=p.x+p.w/2,L=h.x+h.w/2,A=($,T)=>T>=$.x+$.w||T<=$.x,C=($,T)=>T>=$.y+$.h||T<=$.y,B=($,T)=>T>$.x+$.w?$.x+$.w:$.x,w=($,T)=>T>$.y+$.h?$.y+$.h:$.y,x=[];for(let $ of s){for(let T of e){if(!A(p,T))continue;for(let z of e){if(!A(h,z))continue;x.push({pts:[[B(p,T),b],[T,b],[T,$],[z,$],[z,k],[B(h,z),k]]})}if(C(h,$))x.push({pts:[[B(p,T),b],[T,b],[T,$],[L,$],[L,w(h,$)]]})}if(C(p,$)){for(let T of e)if(A(h,T))x.push({pts:[[S,w(p,$)],[S,$],[T,$],[T,k],[B(h,T),k]]})}}return x.map(($)=>({...$,pts:$.pts.filter((T,z,F)=>z===0||T[0]!==F[z-1][0]||T[1]!==F[z-1][1])}))};return(f,m,p,h=null)=>{let b=null,k=(S)=>d(S.pts)+(S.pts.length-2)*48+u(S.pts,p)*36+a.reduce((L,A)=>L+S.pts.slice(1).filter((C,B)=>i(S.pts[B][0],S.pts[B][1],C[0],C[1],A,2)).length,0)*400+(h!=null&&S.gut?.[0]==="v"&&Math.abs(S.gut[1]-h)>1?200:0);for(let S of[...r(f,m),...g(f,m)]){if(S.via)continue;if(l(S.pts,f,m))continue;let L=k(S);if(!b||L<b.score)b={...S,score:L}}if(b)return b;for(let S of[...r(f,m),...g(f,m)]){if(S.via)continue;let L=c(S.pts,f,m)*2000+k(S);if(!b||L<b.score)b={...S,score:L,loose:!0}}return b}}function cs(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[o,a]=s.gut,[i,l]=[s.pts[n],s.pts[n+1]],d=o==="v"?Math.min(i[1],l[1]):Math.min(i[0],l[0]),u=o==="v"?Math.max(i[1],l[1]):Math.max(i[0],l[0]),r=`${o}${Math.round(a)}`;if(!e.has(r))e.set(r,[]);e.get(r).push({r:s,kind:o,lo:d,hi:u})});for(let s of e.values()){let n=[];for(let o of s){let a=0;for(let l of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((d)=>d.off===l&&d.lo<o.hi+14&&o.lo<d.hi+14)){a=l;break}n.push({off:a,lo:o.lo,hi:o.hi});let i=o.kind==="v"?0:1;o.r.pts[1][i]+=a,o.r.pts[2][i]+=a}}}function Pe(t,e=null,s=!1){let n=t.map((p)=>({...p})),o=[],a=(p)=>e?Math.max(0,e.x0-p.x)+Math.max(0,p.x+p.w-e.x1):0,i=s?60:8,l=(p,[[h,b],[k,S]])=>{let L=Math.ceil(Math.hypot(k-h,S-b)/3);for(let A=0;A<=L;A++){let C=h+(k-h)*A/L,B=b+(S-b)*A/L;if(C>p.x&&C<p.x+p.w&&B>p.y&&B<p.y+p.h)return!0}return!1},d=(p)=>n.every((h)=>!(p.x<h.x+h.w&&h.x<p.x+p.w&&p.y<h.y+h.h&&h.y<p.y+p.h))&&!o.some((h)=>l(p,h)),u=(p,h)=>{for(let b=0;b<p.length-1;b++){let[k,S]=p[b],[L,A]=p[b+1];if(Math.max(k,L)>h.x&&Math.min(k,L)<h.x+h.w&&Math.max(S,A)>h.y&&Math.min(S,A)<h.y+h.h)return!0}return!1},r=(p,h,b)=>[[Mt(h,p.x,p.x+p.w),Mt(b,p.y,p.y+p.h)],[h,b]],c=(p,[h,b],[k,S])=>{let L=(k-h)**2+(S-b)**2,A=L?Mt(((p.x+p.w/2-h)*(k-h)+(p.y+p.h/2-b)*(S-b))/L,0.15,0.85):0.5;return r(p,h+(k-h)*A,b+(S-b)*A)},g=([[p,h],[b,k]])=>{let S=Math.ceil(Math.hypot(b-p,k-h)/4);for(let L=1;L<S;L++){let A=p+(b-p)*L/S,C=h+(k-h)*L/S;if(n.some((B)=>A>B.x&&A<B.x+B.w&&C>B.y&&C<B.y+B.h))return!0}return!1},f=(p,h,b,k,S,L,A,C)=>{let B=null;for(let w=30;w<=(L||520);w+=14){let x=null;for(let $=0;$<24;$++){let T=$/24*Math.PI*2,z={x:h+Math.cos(T)*w-p.w/2,y:b+Math.sin(T)*w-p.h/2,w:p.w,h:p.h};if(!d(z))continue;let F=k.filter((P)=>u(P,z)).length,H=A?A(z):null;if(S&&(S==="clear"&&F||!H))continue;let _=H?k.filter((P)=>P!==C&&u(P,{x:Math.min(H[0][0],H[1][0]),y:Math.min(H[0][1],H[1][1]),w:Math.max(1,Math.abs(H[1][0]-H[0][0])),h:Math.max(1,Math.abs(H[1][1]-H[0][1]))})).length:0,G=a(z),U=F*4000+G*i+_*14+w*0.4;if(!x||U<x.score)x={r:z,cost:F,ox:G,lc:_,score:U}}if(x){if(!B||x.score<B.score)B=x;if(!x.cost&&!x.ox&&!x.lc)return x.r}}return B?B.r:null},m=(p,h,b,k)=>{let S=[];for(let G=0;G<h.length-1;G++)S.push([h[G],h[G+1],Math.abs(h[G+1][0]-h[G][0])+Math.abs(h[G+1][1]-h[G][1])]);S.sort((G,U)=>U[2]-G[2]);let L=null;if(S.forEach(([G,U,P],X)=>{if(P<10)return;let xt=Math.abs(G[1]-U[1])<Math.abs(G[0]-U[0]),Lt=Math.min(90,Math.ceil(P/(s?8:12))),kt=e&&!xt&&P>(s?40:120)?Array.from({length:Lt},(nt,yt)=>(yt+0.5)/Lt):[0.5,0.38,0.62,0.26,0.74,0.14,0.86],pt=e?[5,13,24,38,52,68]:[5,13,24,38];for(let nt of kt){let yt=G[0]+(U[0]-G[0])*nt,$t=G[1]+(U[1]-G[1])*nt;for(let vt of pt){let ut=s&&e?Mt(yt-p.w/2,e.x0,Math.max(e.x0,e.x1-p.w)):yt-p.w/2,Ft=xt?[[yt-p.w/2,$t-p.h-vt],[yt-p.w/2,$t+vt],...ut!==yt-p.w/2?[[ut,$t-p.h-vt],[ut,$t+vt]]:[]]:[[yt+vt,$t-p.h/2],[yt-p.w-vt,$t-p.h/2]];for(let[ee,Ot]of Ft){let zt={x:ee,y:Ot,w:p.w,h:p.h};if(!d(zt))continue;let Et=b.filter((Pt)=>u(Pt,zt)).length,Ht=a(zt),Nt=Math.abs(nt-0.5)*30+vt*1.1+X*8+Et*4000+Ht*i;if(!L||Nt<L.cost)L={r:zt,cost:Nt,n:Et,ox:Ht}}}}}),L&&!L.n&&!L.ox)return n.push(L.r),{r:L.r,leader:null};let[A,C]=S[0]||[h[0],h[h.length-1]],B=(A[0]+C[0])/2,w=(A[1]+C[1])/2,x=k?(G)=>c(G,A,C):(G)=>r(G,B,w),$=(G)=>S.flatMap(([U,P])=>[0.5,0.3,0.7,0.15,0.85].map((X)=>r(G,U[0]+(P[0]-U[0])*X,U[1]+(P[1]-U[1])*X))).find((U)=>!g(U))||null,T=(G)=>{let U=x(G);return g(U)?$(G):U},z=f(p,B,w,b,"clear",e?360:140,T,h);if(L&&!L.n&&(!z||a(z)>=L.ox))return n.push(L.r),{r:L.r,leader:null};let F=z||f(p,B,w,b,"clear",520,T,h);if(L&&!F)return n.push(L.r),{r:L.r,leader:null};let H=F||f(p,B,w,b,"tied",520,T,h)||f(p,B,w,b,null,520,null,h);if(!H)return null;let _=T(H);if(n.push(H),_)o.push(_);return{r:H,leader:_}};return m.around=(p,h,b,k)=>{let S=[];for(let w of[12,26,44])S.push([h.x+h.w+w,h.y+h.h-p.h+8],[h.x+h.w+w,h.y-4],[h.x+h.w-p.w+20,h.y+h.h+w],[h.x,h.y+h.h+w],[h.x+h.w-p.w,h.y-p.h-w],[h.x-p.w-w,h.y+h.h-p.h],[h.x-p.w-w,h.y]);let L=(w)=>k?Math.max(0,k.x-w.x)+Math.max(0,w.x+w.w-k.x-k.w)+Math.max(0,k.y-w.y)+Math.max(0,w.y+w.h-k.y-k.h):0,A=(w)=>b.filter((x)=>u(x,w)).length,C=null;if(S.forEach(([w,x],$)=>{let T={x:w,y:x,w:p.w,h:p.h};if(!d(T))return;let z=A(T),F=a(T),H=$+z*4000+L(T)*0.6+F*8;if(!C||H<C.cost)C={r:T,cost:H,n:z,ox:F}}),C&&(C.n||C.ox)){let w=h.x+h.w/2,x=h.y+h.h/2;for(let $ of[!1,!0])for(let T=30;T<=260&&(C.n||C.ox&&!$);T+=14)for(let z=0;z<24;z++){let F=z/24*Math.PI*2,H={x:w+Math.cos(F)*T-p.w/2,y:x+Math.sin(F)*T-p.h/2,w:p.w,h:p.h};if(d(H)&&!A(H)&&(!e||!a(H)||$&&C.n)&&($||!L(H))){C={r:H,n:0,ox:a(H)};break}}}let B=C?C.r:f(p,h.x+h.w/2,h.y+h.h/2,b);if(B)n.push(B);return B},m.add=(p)=>n.push(p),m.free=d,m}var he=(t,e)=>{let s=t.slice(1).map((n,o)=>{let a=t[o],i=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]);return{h:i,off:e*(i?Math.sign(n[0]-a[0]):Math.sign(n[1]-a[1]))}});return t.map(([n,o],a)=>{let i=n,l=o;for(let d of a===0?[s[0]]:a===t.length-1?[s[s.length-1]]:[s[a-1],s[a]])if(d.h)l=o+d.off;else i=n-d.off;return[i,l]})};function Fe(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],o=t.links||[],a=t.stories||[],i=t.path&&t.path.steps||[],l={},d={},u=(h,b)=>{if(Object.hasOwn(l,h))s.push(`id "${h}" is used twice; ids are unique across groups, blocks, parts and stories`);else l[h]=b};for(let h of n)u(h.id,"group");for(let h of t.blocks){u(h.id,"block"),d[h.id]=h.id;for(let b of h.parts||[])u(b.id,"part"),d[b.id]=h.id}for(let h of a)u(h.id,"story");let r=ue(n);for(let h of n)if((h.kind||"zone")==="process"){if(!h.in)s.push(`group "${h.id}": a process group needs "in" naming the machine group it runs on`);else if(!r[h.in]||r[h.in].kind!=="machine")s.push(`group "${h.id}": "in" names "${h.in}", which is not a machine group`)}else if(h.in)s.push(`group "${h.id}": only a process group takes "in"`);let c=(h,b,k)=>{if(l[k]!=="block"&&l[k]!=="part")s.push(`${h}: "${b}" names "${k}", which is not a block or part`)};for(let h of t.blocks){if(h.group&&l[h.group]!=="group")s.push(`block "${h.id}": "group" names "${h.group}", which is not a group`);let b=pe.has(h.kind);if(b&&!h.medium)s.push(`block "${h.id}": a ${h.kind} block needs a "medium"`);if(!b){for(let k of["medium","tag","contents"])if(h[k]!=null)s.push(`block "${h.id}": only store and log blocks take "${k}"`)}for(let k of h.parts||[]){if(k.shape==="store"&&!k.medium)s.push(`part "${k.id}": a store part needs a "medium"`);if(k.shape!=="store"){for(let S of["medium","tag"])if(k[S]!=null)s.push(`part "${k.id}": only a store part takes "${S}"`)}}}o.forEach((h,b)=>{if(c(`link ${b+1}`,"from",h.from),c(`link ${b+1}`,"to",h.to),h.from===h.to)s.push(`link ${b+1}: joins "${h.from}" to itself`);else if(d[h.from]&&d[h.from]===d[h.to]&&(h.from===d[h.from]||h.to===d[h.to]))s.push(`link ${b+1}: joins block "${d[h.from]}" to one of its own parts`)}),i.forEach((h,b)=>{if(c(`path step ${b+1}`,"from",h.from),c(`path step ${b+1}`,"to",h.to),h.waitsFor!=null&&!(Number.isInteger(h.waitsFor)&&h.waitsFor>=1&&h.waitsFor<=b))s.push(`path step ${b+1}: "waitsFor" is ${h.waitsFor}, which is not an earlier step`);else if(h.waitsFor!=null&&d[h.from]&&d[h.from]===d[h.to])s.push(`path step ${b+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${d[h.from]}"`);if(h.mark!=null)s.push(`path step ${b+1}: "mark" belongs only on story steps`)});let g=new Set;for(let h of a){if(g.has(h.label))s.push(`story label "${h.label}" is used twice`);g.add(h.label),(h.steps||[]).forEach((b,k)=>{if(c(`story "${h.id}" step ${k+1}`,"from",b.from),c(`story "${h.id}" step ${k+1}`,"to",b.to),b.waitsFor!=null)s.push(`story "${h.id}" step ${k+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((h,b)=>{if(h.link==null){c(`note ${b+1}`,"on",h.on);return}if(h.on!=null)s.push(`note ${b+1}: give "on" or "link", not both`);if(c(`note ${b+1}`,"link.from",h.link.from),c(`note ${b+1}`,"link.to",h.link.to),!o.some((k)=>k.from===h.link.from&&k.to===h.link.to||k.from===h.link.to&&k.to===h.link.from))s.push(`note ${b+1}: no link joins "${h.link.from}" and "${h.link.to}"`)});let f=t.start||{};if(f.story!=null&&l[f.story]!=="story")s.push(`start: "story" names "${f.story}", which is not a story`);if(f.block!=null){let h=t.blocks.find((b)=>b.id===f.block);if(!h)s.push(`start: "block" names "${f.block}", which is not a block`);else if(!(h.parts||[]).length&&!(h.contents||[]).length)s.push(`start: block "${h.id}" has no parts to open`)}if(e.derived)return s;let m=new Set([...o,...i,...a.flatMap((h)=>h.steps||[])].flatMap((h)=>[h.from,h.to]));for(let h of t.blocks)for(let b of h.parts||[])if(!m.has(b.id))s.push(`part "${b.id}" in block "${h.id}" is in no link or step`);let p=new Set(o.filter((h)=>d[h.from]&&d[h.to]&&d[h.from]!==d[h.to]).map((h)=>`${[d[h.from],d[h.to]].sort().join("|")}|${h.style||"sync"}`));if(p.size>12)s.push(`the links roll up to ${p.size} arrows between blocks; keep it to 12`);return s}function An(t){let e={};for(let b of t.blocks){e[b.id]=b.id;for(let k of b.parts||[])e[k.id]=b.id}let s={},n=[],o=t.blocks.map((b,k)=>{let S=pe.has(b.kind),L=b.parts||[],A=[];if(S||!L.length)s[b.id]={id:b.id,label:b.name,type:S?"store":b.kind==="actor"?"actor":"component",status:b.status||"live",what:b.about||"",medium:b.medium,tag:b.tag,holds:b.contents||[],badges:[]},A.push(b.id);for(let C of L)s[C.id]={id:C.id,label:C.name,type:C.shape==="store"?"store":"component",status:C.status||"live",what:C.about||"",medium:C.medium,tag:C.tag,holds:[],badges:C.badges||[]},n.push({part:C.id,shape:C.shape,role:C.role}),A.push(C.id);return{id:b.id,kind:b.kind,name:b.name,role:b.role,what:b.about||"",frame:b.group||null,members:A,medium:b.medium,tag:b.tag,status:b.status||"live",critical:!!b.critical,badges:b.badges||[],lane:b.lane||null,open:L.length>0||(b.contents||[]).length>0,index:k}}),a=ue(t.blocks),i=(b)=>{if(s[b])return b;let k=a[b].parts;return(k.find((S)=>S.shape!=="store")||k[0]).id},l={},d=[];(t.links||[]).forEach((b,k)=>{let S=b.style||"sync",L={id:`l${k}`,src:b.from,dst:b.to,from:i(b.from),to:i(b.to),label:b.label||"",kind:S,mode:S==="sync"||S==="control"?"sync":"async",critical:!1,hidden:!!b.hidden};l[L.id]=L;let A=e[b.from],C=e[b.to];if(A===C)return;let B=`${[A,C].sort().join("|")}|${S}`,w=d.find((x)=>x.key===B);if(!w)w={key:B,from:A,to:C,kind:S,label:"",flows:[],hidden:!0},d.push(w);if(!w.label)w.label=L.label;w.flows.push(L.id),w.hidden=w.hidden&&L.hidden});let u=Object.values(l),r=(b)=>{let k=e[b.from],S=e[b.to],L=u.filter((A)=>A.src===b.from&&A.dst===b.to||A.src===b.to&&A.dst===b.from);if(!L.length&&k!==S){if(L=u.filter((A)=>e[A.src]===k&&e[A.dst]===S),!L.length)L=u.filter((A)=>e[A.src]===S&&e[A.dst]===k)}return{from:k,to:S,at:[b.from,b.to],say:b.say,flows:L.map((A)=>A.id)}},c=t.path||{title:"",steps:[]},g={title:c.title,steps:c.steps.map((b)=>({...r(b),waitsFor:b.waitsFor||null}))};for(let b of g.steps)for(let k of b.flows)l[k].critical=!0;let f=(t.stories||[]).map((b)=>({id:b.id,label:b.label,title:b.title||b.label,tone:b.tone||null,steps:b.steps.map((k)=>({...r(k),stop:k.mark==="stop",risk:k.mark==="risk"}))})),m=(b)=>{let k=new Map;return b.forEach((S,L)=>{for(let A of S.flows)if(!k.has(A))k.set(A,L+1)}),k},p={"":m(g.steps)};for(let b of f)p[b.id]=m(b.steps);let h=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((b)=>({id:b.id,scope:b.kind||"zone",label:b.label,parent:b.in||null})),blocks:o,parts:n,items:s,owner:e,flows:l,links:d.map(({key:b,...k})=>k),spine:g,paths:f,walks:p,callouts:(t.notes||[]).map((b)=>b.link?{block:null,link:[b.link.from,b.link.to],text:b.text,source:null}:{block:e[b.on],text:b.text,source:b.on}),lanes:[h.main||ze[0],h.background||ze[1],h.control||ze[2]],start:t.start||null}}var On=0;class De{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=gn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++On,this.st={layout:null,stack:!1,cols:0,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Bn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((o)=>{this.markReady=o}),this.interactions(),We.add(this),Ln(),this.ro=new ResizeObserver(()=>{let o=this.canvas.getBoundingClientRect(),a=`${Math.round(o.width)}x${s.dialog?Math.round(o.height):0}`;if(a===this.sized)return;this.sized=a,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),Rn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=ue(t.blocks),this.F=ue(t.frames),this.P=ue(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return vn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(pe.has(t.kind))return os[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return pe.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=kn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(ct(t.name,this.ty.name)+e.g,this.o.compact?0:ct(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>ct(s,this.ty.name)))+e.g+e.l+e.r+4}blockFooter(t,e){if(this.o.compact)return{pills:[],logOff:null,h:this.unbuilt(t)?26:0};let s=this.tagOf(t),n=[...s?[{text:s,cls:"",w:this.pillW(s)}]:[],...this.unbuilt(t)?[{text:t.status,cls:"warn",w:this.pillW(t.status)}]:[]],o=[];for(let u of n){let r=o[o.length-1];if(r&&r.w+6+u.w<=e)r.items.push({...u,dx:r.w+6}),r.w+=6+u.w;else o.push({w:u.w,items:[{...u,dx:0}]})}let a=t.kind==="log";if(!o.length)return{pills:[],logOff:a?15:null,h:a?26:0};let i=o.flatMap((u,r)=>u.items.map((c)=>({text:c.text,cls:c.cls,dx:c.dx,off:19+(o.length-1-r)*22}))),l=26+(o.length-1)*22;if(!a||o[o.length-1].w+8+68<=e)return{pills:i,logOff:a?15:null,h:l};let d=34+(o.length-1)*22;return{pills:i,logOff:d,h:d+8}}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,o=lt(t.name,n-s.g,this.ty.name),a=this.o.compact?[]:lt(t.role,this.sil(t)==="actor"||this.sil(t)==="external"?n-s.g:n,this.T.role),i=this.blockFooter(t,n),l=this.o.compact?[]:this.stripOf(t),d=this.o.compact?[]:this.heapOf(t).map((r)=>{let c=this.shapeOf(r);return{m:r,lines:lt(c&&c.role?c.role:this.labelOf(r),e-76,this.T.heap)}}),u=d.reduce((r,c)=>r+Math.max(46,c.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:o,role:a,foot:i,strip:l,heaps:d,h:s.t+o.length*this.ty.name.lh+4+a.length*this.T.role.lh+(l.length?44:0)+(u?u+6:0)+i.h+s.b}}heapOf(t){return as.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!as.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,o)=>o===e.path.findIndex((a)=>e.depth[a]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((o,a)=>{if(o.from===o.to){s.push(a);return}let i=this.linkFor(o.from,o.to,!0);if(i>=0){(e[i]=e[i]||[]).push(a);return}let l=this.linkFor(o.to,o.from,!0);if(l>=0){n.push({i:a,link:l});return}s.push(a)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,o=(i,l)=>{let d=n.map((u,r)=>u.from===i&&u.to===l?r:-1).filter((u)=>u>=0);return d.find((u)=>n[u].kind==="sync")??d[0]??-1},a=o(t,e);return a>=0||s?a:o(e,t)}rowsOf(t,e,s){let n=!s&&this.st.stack&&this.frameW()>0&&this.frameW()<420,o=n?Math.min(this.L.labelW,92):s||this.L.labelW,a=t.map((i)=>{let l=i.text?Sn(i.text,o,e,n):[],d=(l.length?Math.max(...l.map((u)=>ct(u,e))):0)+(i.n!=null?28:0);return{...i,lines:l,w:d,h:Math.max(i.n!=null?22:0,l.length*e.lh)}});return{rows:a,w:Math.max(...a.map((i)=>i.w))+8,h:a.reduce((i,l)=>i+l.h,0)+(a.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((v,R)=>{for(let E of[v.from,v.to])if(!Object.hasOwn(n,E))n[E]=R});let o={};t.links.forEach((v,R)=>{for(let E of[v.from,v.to])if(!Object.hasOwn(o,E))o[E]=R});let a=new Set(Object.keys(n)),i=t.spine.steps.length>0,l=(v)=>t.links.filter((R)=>R.from===v||R.to===v).map((R)=>R.from===v?R.to:R.from),d={};for(let v of t.blocks){let R=t.links.filter((E)=>E.from===v.id||E.to===v.id);if(v.lane)d[v.id]=bn[v.lane];else if(a.has(v.id)||R.some((E)=>E.kind==="sync"&&a.has(E.from===v.id?E.to:E.from)))d[v.id]=0;else if(R.length&&R.every((E)=>E.kind==="control")||v.medium==="keys")d[v.id]=2;else d[v.id]=i?1:0}let u=(v)=>{let R=v.frame&&this.F[v.frame];return!R?null:R.scope==="process"?R.parent:R.id},r=[],c=null;for(let v of t.blocks){let R=u(v);if(!R){if(!c)c={id:null,list:[]},r.push(c);c.list.push(v);continue}c=null;let E=r.find((O)=>O.id===R);if(!E)E={id:R,list:[]},r.push(E);E.list.push(v)}let g=(v)=>Math.min(99,...v.map((R)=>n[R.id]??99)),f=!e&&this.st.cols>0?this.st.cols:0,m={},p={},h=0,b=0;for(let v of r){let R=v.id&&this.F[v.id],E=R&&R.scope==="machine"?[...t.frames.filter((V)=>V.scope==="process"&&V.parent===R.id).map((V,Y)=>({list:v.list.filter((j)=>j.frame===V.id),i:Y})).filter((V)=>V.list.length).sort((V,Y)=>g(V.list)-g(Y.list)||V.i-Y.i).map((V)=>V.list),v.list.filter((V)=>V.frame===R.id)].filter((V)=>V.length):[v.list],O=[],I=0;for(let V of E){let Y={},j=new Set;for(let q of[0,1,2]){let J=0;for(let at of V.filter((jt)=>d[jt.id]===q)){let jt=l(at.id).filter((Gt)=>Object.hasOwn(Y,Gt)).map((Gt)=>Y[Gt]),Oe=q===0||!jt.length?J:Math.min(...jt),$e=Oe;for(let Gt=0;Gt<99;Gt++){let ts=[Oe+Gt,Oe-Gt].find((es)=>es>=0&&!j.has(`${q},${es}`));if(ts!=null){$e=ts;break}}j.add(`${q},${$e}`),Y[at.id]=$e,J=$e+1}}let K=Math.max(...Object.values(Y))+1;O.push({list:V,rel:Y,off:I,width:K}),I+=K}if(f&&v.id&&h>0&&h+I>f)b+=1,h=0;for(let{list:V,rel:Y,off:j}of O)for(let K of V){let q=h+j+Y[K.id];if(f&&!v.id)p[K.id]=b+Math.floor(q/f),m[K.id]=q%f;else p[K.id]=b,m[K.id]=q}if(f&&!v.id)b+=Math.floor((h+I)/f),h=(h+I)%f;else h+=I}let k={};for(let v of t.blocks)k[v.id]=e?[d[v.id]&&!this.st.stack?1:0,m[v.id]]:[m[v.id],(p[v.id]||0)*3+d[v.id]];let S=(v)=>{let R=[...new Set(t.blocks.map((E)=>k[E.id][v]))].sort((E,O)=>E-O);return Object.fromEntries(R.map((E,O)=>[E,O]))},L=S(0),A=S(1),C={},B={};for(let v of t.blocks)C[v.id]=L[k[v.id][0]],B[v.id]=A[k[v.id][1]];let w=Object.keys(L).length,x=Object.keys(A).length,$=Object.fromEntries(Object.entries(A).map(([v,R])=>[R,Number(v)])),T=Object.fromEntries(Object.entries(L).map(([v,R])=>[R,Number(v)])),z=(v)=>[d[v],n[v]??99,o[v]??99,this.K[v].index],F=(v,R)=>{let E=z(v),O=z(R);for(let I=0;I<E.length;I++)if(E[I]!==O[I])return E[I]-O[I];return 0},H={};for(let v of t.blocks)(H[`${C[v.id]},${B[v.id]}`]=H[`${C[v.id]},${B[v.id]}`]||[]).push(v.id);for(let v of Object.keys(H))H[v].sort(F);let _=Array(w).fill(e?this.L.phone:this.L.minW);for(let v of t.blocks)_[C[v.id]]=Math.max(_[C[v.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(v))),Math.ceil(this.wordW(v)));let G={},U={};for(let v of t.blocks)G[v.id]=this.blockText(v,_[C[v.id]]),U[v.id]=G[v.id].h;this.SM=this.spineMap();let P=(v,R)=>{let E=null;return t.links.forEach((O,I)=>{if(O.from===v&&O.to===R||O.from===R&&O.to===v){let V=this.linkLabel(I);if(V)E=!E||V.w>E.w?V:E}}),E},X=(v,R)=>{let E=null;for(let O of this.SM.rails){let I=t.links[O.link];if(I.from===v&&I.to===R||I.from===R&&I.to===v){let V=this.rowsOf([{n:O.i,text:t.spine.steps[O.i].say,tone:"marker"}],this.T.step);E=!E||V.w>E.w?V:E}}return E},[xt,Lt]=e?this.L.phoneGutter:this.L.gutter,kt=Array(Math.max(0,w-1)).fill(xt),pt=Array(Math.max(0,x-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),nt={},yt=(v)=>{let R=v.frame&&this.F[v.frame];return!R?[]:R.parent?[R.id,R.parent]:[R.id]},$t=(v,R)=>{let E=yt(v),O=yt(R);return(E.filter((I)=>!O.includes(I)).length+O.filter((I)=>!E.includes(I)).length)*this.L.frame},vt=(v,R)=>t.links.some((E,O)=>(E.from===v&&E.to===R||E.from===R&&E.to===v)&&[...this.SM.on[O]||[],...this.SM.rails.filter((I)=>I.link===O).map((I)=>I.i)].some((I)=>t.spine.steps[I].waitsFor));if(!s)for(let v of t.blocks)for(let R of t.blocks){if(v.id>=R.id)continue;let E=P(v.id,R.id),O=X(v.id,R.id);if(!E&&!O)continue;let I=Math.max(E?E.w:0,O?O.w:0),V=Math.max(E?E.h:0,O?O.h:0),Y=$t(v,R)+(vt(v.id,R.id)?36:0);if(B[v.id]===B[R.id]&&Math.abs(C[v.id]-C[R.id])===1){let j=Math.min(C[v.id],C[R.id]);kt[j]=Mt(Math.max(kt[j],I+18+Y),xt,Lt+Y)}if(C[v.id]===C[R.id]&&Math.abs(B[v.id]-B[R.id])===1){let j=Math.min(B[v.id],B[R.id]);pt[j]=Mt(Math.max(pt[j],V+20+Y),pt[j],130+Y)}if(C[v.id]===C[R.id]&&B[v.id]===B[R.id]){let j=H[`${C[v.id]},${B[v.id]}`],K=j.indexOf(v.id),q=j.indexOf(R.id);if(Math.abs(K-q)===1)nt[j[Math.max(K,q)]]=Math.max(nt[j[Math.max(K,q)]]||0,V+16)}}if(!s)for(let v of this.SM.free){let R=t.spine.steps[v];if(!R.waitsFor)continue;if(B[R.from]===B[R.to]&&Math.abs(C[R.from]-C[R.to])===1){let E=Math.min(C[R.from],C[R.to]);kt[E]=Math.max(kt[E],(this.waitSize(R.waitsFor,80).w+14)/0.7)}if(C[R.from]===C[R.to]&&Math.abs(B[R.from]-B[R.to])===1){let E=Math.min(B[R.from],B[R.to]);pt[E]=Math.max(pt[E],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let ut=this.frameW(),Ft=!s&&this.st.stack&&ut>0&&ut<460,ee=Ft||!s&&this.st.cols>0;if(Ft&&w===1){let v=[];for(let j=0;j<x;j++)for(let K of H[`0,${j}`]||[])v.push({id:K,j});let R=Object.fromEntries(v.map((j,K)=>[j.id,K])),E=Array(Math.max(0,v.length-1)).fill(0),O=Array(Math.max(0,v.length-1)).fill(0),I=(j,K,q)=>{if(!q||R[j]==null||R[K]==null)return;for(let J=Math.min(R[j],R[K]);J<Math.max(R[j],R[K]);J++)E[J]=Math.max(E[J],q)},V=(j)=>this.rowsOf(j,this.T.step).h,Y=(j,K)=>{if(j.from!==j.to||R[j.from]==null||R[j.from]>=O.length)return;O[R[j.from]]=Math.max(O[R[j.from]],V([{n:K,text:j.say,tone:j.risk?"red":j.stop?"ink2":"marker"}]))};t.links.forEach((j,K)=>I(j.from,j.to,this.linkLabel(K)?.h||0));for(let j of this.SM.rails){let K=t.links[j.link];I(K.from,K.to,V([{n:j.i,text:t.spine.steps[j.i].say,tone:"marker"}]))}this.SM.free.forEach((j)=>Y(t.spine.steps[j],j));for(let j of t.paths){let K={};j.steps.forEach((q,J)=>{if(q.from===q.to){Y(q,J);return}let at=this.linkFor(q.from,q.to),jt=at>=0?`${at}:${t.links[at].from===q.from?"f":"r"}`:`l:${J}`;(K[jt]=K[jt]||{a:q.from,b:q.to,rows:[]}).rows.push({n:J,text:q.say,tone:q.risk?"red":q.stop?"ink2":"marker"})});for(let q of Object.values(K))I(q.a,q.b,V(q.rows))}for(let j=0;j<v.length-1;j++){let K=v[j],q=v[j+1],J=Math.max(E[j]?E[j]+(K.j===q.j?20:24):0,O[j]?O[j]+26:0);if(!J)continue;if(K.j===q.j)nt[q.id]=Math.max(nt[q.id]||0,J);else pt[K.j]=Math.max(pt[K.j],J)}}let Ot={};if(ee)(t.callouts||[]).forEach((v,R)=>{if(v.link||!v.block||C[v.block]==null)return;let E=_[C[v.block]],O=Math.max(96,(ut?Math.min(E,ut-24):E)-24),I=lt(v.text,O,this.T.note),V=Math.max(...I.map((j)=>ct(j,this.T.note)))+24,Y=I.length*this.T.note.lh+18;(Ot[v.block]=Ot[v.block]||[]).push({ci:R,c:v,lines:I,w:V,h:Y})});let zt=(v)=>Ot[v]?Ot[v].reduce((R,E)=>R+E.h+10,0):0;for(let v of Object.values(H))for(let R=1;R<v.length;R++){let E=zt(v[R-1]);if(E)nt[v[R]]=E+(nt[v[R]]?Math.max(18,nt[v[R]]+(this.K[v[R]].badges.length?14:0)):18)}let Et=(v,R)=>R===0?0:Math.max(this.L.stack,nt[v]||0),Ht=(v)=>v.reduce((R,E,O)=>R+U[E]+Et(E,O),0),Nt={};for(let v of Object.values(H)){let R=0;v.forEach((E,O)=>{R+=Et(E,O),Nt[E]=R,R+=U[E]})}for(let v of Object.values(H)){let R=v[0];if(this.K[R].kind!=="service")continue;let E=l(R).filter((O)=>B[O]===B[R]&&C[O]!==C[R]&&this.K[H[`${C[O]},${B[O]}`][0]].kind!=="service").map((O)=>Nt[O]+Math.min(U[O],80));U[R]=Math.max(U[R],...E)}let Pt=Array(x).fill(0),Rt=Array(x).fill(0);for(let[v,R]of Object.entries(H)){let E=Number(v.split(",")[1]),O=Ht(R);Pt[E]=Math.max(Pt[E],O),Rt[E]=Math.max(Rt[E],O+zt(R[R.length-1]))}let Tt=i&&!s&&new Set(Object.values(e?T:$).map((v)=>v%3)).size>1,Ut=this.L.margin+(!e&&Tt?this.L.lane:0),It=[],Qt=Ut;for(let v=0;v<w;v++)It[v]=Qt,Qt+=_[v]+(v<w-1?kt[v]:0);let _t=Qt,de=_t-Ut,Ae=ut?Math.min(Math.max(de,300),ut):Math.max(de,300),Wt=s?[]:lt(t.thesis,Ae,this.ty.thesis),Dt=this.L.margin,Zt=Dt+Wt.length*this.ty.thesis.lh,Yt=Zt+(s?14:e&&Tt?64:62),M=[],W=Yt;for(let v=0;v<x;v++)M[v]=W,W+=Rt[v]+(v<x-1?pt[v]:0);let D=W,Q={};for(let[v,R]of Object.entries(H)){let[E,O]=v.split(",").map(Number),I=M[O];R.forEach((V,Y)=>{I+=Et(V,Y),Q[V]={x:It[E],y:I,w:_[E],h:U[V]},I+=U[V]})}let N=new Map,tt={};for(let[v,R]of Object.entries(Ot)){let E=Q[v];if(!E)continue;let O=E.y+E.h+10;for(let I of R){let V={x:E.x+Math.max(0,(E.w-I.w)/2),y:O,w:I.w,h:I.h},Y=it(V,4);N.set(I.ci,{r:Y,inner:V,lines:I.lines,text:I.c.text}),tt[`__note_${I.ci}`]=Y,O+=I.h+10}}let et=(v,R)=>{let E=v.map((j)=>Q[j]),O=Math.min(...E.map((j)=>j.x)),I=Math.min(...E.map((j)=>j.y)),V=Math.max(...E.map((j)=>j.x+j.w)),Y=Math.max(...v.map((j)=>Q[j].y+Q[j].h+Math.max(this.sil(this.K[j])==="chip"?8:0,zt(j))));return{x:O-R,y:I-R,w:V-O+R*2,h:Y-I+R*2}},ot=(v)=>{let R=Math.min(...v.map((O)=>O.x)),E=Math.min(...v.map((O)=>O.y));return{x:R,y:E,w:Math.max(...v.map((O)=>O.x+O.w))-R,h:Math.max(...v.map((O)=>O.y+O.h))-E}},rt=[],ft={};for(let v of t.frames){if(v.scope==="machine")continue;let R=t.blocks.filter((O)=>O.frame===v.id).map((O)=>O.id);if(!R.length)continue;let E=et(R,this.L.frame);if(v.scope==="process")ft[v.id]=E;rt.push({f:v,rect:E})}for(let v of t.frames.filter((R)=>R.scope==="machine")){let R=t.blocks.filter((O)=>O.frame===v.id).map((O)=>O.id),E=[...R.length?[et(R,this.L.frame)]:[],...t.frames.filter((O)=>O.parent===v.id&&ft[O.id]).map((O)=>it(ft[O.id],this.L.inset))];if(E.length)rt.push({f:v,rect:ot(E)})}rt.sort((v,R)=>(v.f.scope==="machine"?0:1)-(R.f.scope==="machine"?0:1));let gt=Wt.length?Math.max(...Wt.map((v)=>ct(v,this.ty.thesis)))+6:0,Ct=[...t.blocks.map((v)=>it(Q[v.id],v.critical&&!s?14:2)),...Object.values(tt),...t.blocks.map((v)=>this.marksZone(v.id,Q[v.id])).filter(Boolean),...gt?[{x:Ut,y:Dt,w:gt,h:Zt-Dt+8}]:[]],Xt=[...Ct];for(let v of rt){let R=ct(v.f.label,this.ty.frame)+10,E=this.ty.frame.lh+2,O=v.rect,I={x:O.x+14,y:O.y-E/2,w:R,h:E},V={x:O.x+14,y:O.y+O.h-E/2,w:R,h:E},Y=v.f.scope==="process"?[V,{...V,x:O.x+O.w-14-R},I]:[I,{...I,x:O.x+O.w-14-R}],j=(J)=>Xt.filter((at)=>Se(it(J,2),at)),K=(J)=>!j(J).length,q=Y.find(K);if(!q&&v.f.scope!=="process"){let J={...I,y:Math.min(...j(I).map((jt)=>jt.y))-E-3},at=J.y+E/2;if(O.y-at<=40&&K(J))q=J,v.rect={...O,y:at,h:O.h+O.y-at}}if(!q&&s){v.label=null;continue}if(!q)q=[...Y,V,{...V,x:O.x+O.w-14-R}].map((J)=>[J,Xt.reduce((at,jt)=>at+Se(J,jt),0)]).sort((J,at)=>J[1]-at[1])[0][0];v.label=q,Xt.push(it(q,3))}let ke=[];if(Tt&&e)for(let v=0;v<w;v++){let R=t.blocks.filter((O)=>C[O.id]===v).map((O)=>d[O.id]),E=T[v]===0?t.lanes[0]:R.every((O)=>O===2)?t.lanes[2]:t.lanes[1];ke.push({text:E,x:It[v],y:Yt-40,w:_[v],vertical:!1})}else if(Tt)for(let v=0;v<x;v++)ke.push({text:t.lanes[$[v]%3],x:this.L.margin-6,y:M[v],h:Pt[v],vertical:!0});let ye=[...Object.values(Q),...Object.values(tt),...rt.flatMap((v)=>v.label?[v.rect,v.label]:[v.rect]),...Wt.length?[{x:Ut,y:Dt,w:Math.max(de,gt),h:Zt-Dt}]:[]],ve=ot(ye),se=this.st.stack&&w===1?22:40,ne=[It[0]-se,...It.slice(0,-1).map((v,R)=>v+_[R]+kt[R]/2),_t+se],oe=[Yt-26,...M.slice(0,-1).map((v,R)=>v+Rt[R]+pt[R]/2),D+40];return{box:Q,text:G,frames:rt,lanes:ke,thesis:{x:Ut,y:Dt,lines:Wt,w:gt},vg:ne,hg:oe,ext:ve,colX:It,colW:_,rowY:M,rowH:Pt,gx:C,gy:B,col:m,fixed:Ct,noteSpots:N,noteObs:tt}}route(){let t=this.G,e=this.B,s=rs({...t.box,...t.noteObs},t.vg,t.hg,t.frames.map((c)=>c.label).filter(Boolean)),n=this.st.stack&&t.colX.length===1?t.vg[t.vg.length-1]:null,o=n==null?null:new Set((e.callouts||[]).filter((c)=>c.link).map((c)=>{let[g,f]=c.link.map((m)=>e.owner[m]);return e.links.findIndex((m)=>m.from===g&&m.to===f||m.from===f&&m.to===g)}).filter((c)=>c>=0)),a=e.links.map((c,g)=>g).sort((c,g)=>(this.SM.on[g]?1:0)-(this.SM.on[c]?1:0)||(this.rec.has(c)?1:0)-(this.rec.has(g)?1:0)||(e.links[c].kind==="sync"?0:1)-(e.links[g].kind==="sync"?0:1)||c-g),i=[],l=[],d={};for(let c of a){let g=e.links[c],f=s(g.from,g.to,i,o?.has(c)&&!this.SM.on[c]?n:null),m=[g.from,g.to].sort().join("|"),p=d[m]=(d[m]||0)+1;if(p>1&&f.straight){let h=(p%2===0?1:-1)*Math.ceil((p-1)/2)*10,b=f.pts[0][1]===f.pts[1][1]?1:0;for(let k of f.pts)k[b]+=h}l[c]=f,i.push(f.pts)}cs(l),this.spread(l);let u=[...l.filter(Boolean).map((c)=>c.pts),...this.SM.rails.map((c)=>he([...l[c.link].pts].reverse(),-13))],r=(c)=>u.some((g)=>this.crossesRect(g,it(c,3)));for(let c of t.frames){let g=c.label;if(!g||!r(g))continue;let f=[...t.fixed,...t.frames.filter((b)=>b!==c&&b.label).map((b)=>it(b.label,3))],m=(b)=>!r(b)&&f.every((k)=>!Se(b,k)),h=[...new Set([g.y,c.rect.y-g.h/2,c.rect.y+c.rect.h-g.h/2])].flatMap((b)=>Array.from({length:Math.max(0,Math.floor((c.rect.w-g.w-28)/12)+1)},(k,S)=>({...g,x:c.rect.x+14+S*12,y:b}))).find(m);if(h)Object.assign(g,h)}this.go=s,this.taken=i,this.routes=l}spread(t){let e=new Map,s=this.B;t.forEach((o,a)=>{if(!o||o.loose)return;let i=s.links[a];[[0,i.from],[o.pts.length-1,i.to]].forEach(([l,d])=>{let u=o.pts[l],r=this.G.box[d],c=Math.abs(u[0]-r.x)<1?"l":Math.abs(u[0]-r.x-r.w)<1?"r":Math.abs(u[1]-r.y)<1?"t":"b",g=`${d}:${c}`;if(!e.has(g))e.set(g,[]);e.get(g).push({r:o,pi:l,ax:c==="l"||c==="r"?1:0,bx:r})})});let n=(o,a)=>{if(o.r.straight)for(let i of o.r.pts)i[o.ax]+=a;else{o.r.pts[o.pi][o.ax]+=a;let i=o.pi===0?1:o.pi-1;o.r.pts[i][o.ax]+=a}};for(let o of e.values()){if(o.length<2)continue;o.sort((a,i)=>a.r.pts[a.pi][a.ax]-i.r.pts[i.pi][i.ax]);for(let a=1;a<o.length;a++){let i=o[a-1].r.pts[o[a-1].pi][o[a-1].ax],l=o[a],d=l.r.pts[l.pi][l.ax];if(d-i>=16)continue;let u=l.ax===1?l.bx.y+l.bx.h-8:l.bx.x+l.bx.w-8;n(l,Math.min(i+16,u)-d)}}for(let[o,a]of e){if(!o.endsWith(":t"))continue;let i=a[0].bx,l=this.marksZone(o.slice(0,-2),i);if(!l)continue;let d=l.x-10;for(let u of[...a].sort((r,c)=>c.r.pts[c.pi][0]-r.r.pts[r.pi][0])){let r=u.r.pts[u.pi][0];if(r<=d){d=r-16;continue}if(d<i.x+8)break;n(u,d-r),d-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>it(s,3));for(let s of Object.values(t.noteObs||{}))e.push(it(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,o]=t[s],[a,i]=t[s+1];if(Math.max(n,a)>e.x&&Math.min(n,a)<e.x+e.w&&Math.max(o,i)>e.y&&Math.min(o,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[o,a]of Object.entries(e||{}))if(a!=null)n.setAttribute(o,a);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,o,a,i){let l=this.el("text",{x:e,y:s,"font-size":o.size,"font-weight":o.weight,class:`${o.sans?"t-sans ":""}${a||""}`,"text-anchor":i||"start"},t);return n.forEach((d,u)=>{let r=this.el("tspan",{x:e,dy:u===0?0:o.lh},l);r.textContent=d}),l}render(){this.G=this.arrange(),this.route();let t=this.G;if(this.band=this.frameBand(),this.band&&t.thesis.lines.length)t.thesis.x=Mt(t.thesis.x,this.band.x0,Math.max(this.band.x0,this.band.x1-t.thesis.w)),t.ext=this.union([...Object.values(t.box),...Object.values(t.noteObs),...t.frames.flatMap((a)=>a.label?[a.rect,a.label]:[a.rect]),{x:t.thesis.x,y:t.thesis.y,w:t.thesis.w,h:t.thesis.lines.length*this.ty.thesis.lh}]);this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let o=this.el("g",{class:"overview"},this.svg);this.layers={ov:o,frames:this.el("g",{},o),lanes:this.el("g",{class:"lanes"},o),links:this.el("g",{},o),captions:this.el("g",{},o),spineRing:this.el("g",{class:"spine"},o),pathRing:this.el("g",{},o),blocks:this.el("g",{},o),spine:this.el("g",{class:"spine"},o),labels:this.el("g",{},o),notes:this.el("g",{},o),path:this.el("g",{class:"pathlayer"},o),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let a of this.B.blocks)this.drawBlock(a);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,o)=>{if(n&&!this.rec.has(o))for(let[a,i]of n.pts)t.push({x:a-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=bt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((o)=>ct(o,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=xn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=bt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let o=t.label;if(o)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),o.x+5,o.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),o=ct(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],a=this.text(this.layers.lanes,t.x,s,o,this.T.lane,"t-caps t-ink3","middle");a.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),a.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(c,g,f)=>this.R(c,g,f),s=(c)=>this.O(c);return{gear:(c,g,f,m)=>{e("k-ink2",t.circle(g,f,m*2,s({strokeWidth:1.6})),c),e("k-ink2",t.circle(g,f,m*0.8,s({strokeWidth:1.3})),c);for(let p=0;p<8;p++){let h=p*Math.PI/4;e("k-ink2",t.line(g+Math.cos(h)*m,f+Math.sin(h)*m,g+Math.cos(h)*(m+4),f+Math.sin(h)*(m+4),s({strokeWidth:2,roughness:0.6})),c)}},person:(c,g,f,m,p)=>{let h=p||"k-ink2";e(h,t.circle(g,f,16*m,s({strokeWidth:1.6})),c),e(h,t.line(g,f+8*m,g,f+30*m,s({strokeWidth:1.6})),c),e(h,t.line(g-11*m,f+16*m,g+11*m,f+16*m,s({strokeWidth:1.6})),c),e(h,t.line(g,f+30*m,g-9*m,f+44*m,s({strokeWidth:1.6})),c),e(h,t.line(g,f+30*m,g+9*m,f+44*m,s({strokeWidth:1.6})),c)},key:(c,g,f,m,p)=>{let h=p||"k-ink2";e(h,t.circle(g,f,34*m,s({strokeWidth:1.8})),c),e(h,t.circle(g,f,10*m,s({strokeWidth:1.4})),c),e(h,t.line(g+17*m,f,g+78*m,f,s({strokeWidth:2})),c),e(h,t.line(g+60*m,f,g+60*m,f+13*m,s({strokeWidth:2})),c),e(h,t.line(g+72*m,f,g+72*m,f+10*m,s({strokeWidth:2})),c)},cycle:(c,g,f,m,p,h)=>{let b=p||"k-ink2",k=h||1.8,S=-0.3,L=Math.PI*1.65,A=(T)=>[g+Math.cos(T)*m,f+Math.sin(T)*m],[C,B]=A(-0.3),[w,x]=A(L);e(b,t.path(`M ${C} ${B} A ${m} ${m} 0 1 1 ${w} ${x}`,s({strokeWidth:k})),c);let $=Math.atan2(Math.cos(L),-Math.sin(L));e(b,t.line(w,x,w-Math.cos($-0.5)*7,x-Math.sin($-0.5)*7,s({strokeWidth:k})),c),e(b,t.line(w,x,w-Math.cos($+0.5)*7,x-Math.sin($+0.5)*7,s({strokeWidth:k})),c)},plug:(c,g,f)=>{e("k-ink2",t.rectangle(g-8,f-4,16,12,s({strokeWidth:1.6})),c),e("k-ink2",t.line(g-4,f-4,g-4,f-11,s({strokeWidth:1.8})),c),e("k-ink2",t.line(g+4,f-4,g+4,f-11,s({strokeWidth:1.8})),c),e("k-ink2",t.line(g,f+8,g,f+14,s({strokeWidth:1.6})),c)},shield:(c,g,f)=>e("k-ink2",t.path(`M ${g} ${f-9} L ${g+8} ${f-6} L ${g+7} ${f+3} Q ${g+4} ${f+8} ${g} ${f+10} Q ${g-4} ${f+8} ${g-7} ${f+3} L ${g-8} ${f-6} Z`,s({strokeWidth:1.5})),c),prompt:(c,g,f)=>{e("k-ink2",t.linearPath([[g-7,f-5],[g-1,f],[g-7,f+5]],s({strokeWidth:1.6})),c),e("k-ink2",t.line(g+1,f+6,g+8,f+6,s({strokeWidth:1.6})),c)},sheet:(c,g,f)=>{e("k-ink2",t.polygon([[g-7,f-9],[g+3,f-9],[g+7,f-5],[g+7,f+9],[g-7,f+9]],s({strokeWidth:1.4})),c)}}}glyph(t,e,s,n,o,a){let i=this.rc,l=a||"k-ink2",d=o/44,u=Math.max(1.1,1.7*Math.min(1,d*1.15)),r=(w)=>this.O({strokeWidth:u,roughness:0.7,bowing:0.6,...w}),c=(w)=>s+w*d,g=(w)=>n+w*d,f=(w)=>this.R(l,w,e),m=(w,x,$,T,z)=>f(i.line(c(w),g(x),c($),g(T),r(z))),p=(w,x)=>f(i.linearPath(w.map(([$,T])=>[c($),g(T)]),r(x))),h=(w,x)=>f(i.polygon(w.map(([$,T])=>[c($),g(T)]),r(x))),b=(w,x,$,T)=>f(i.circle(c(w),g(x),$*d,r(T))),k=(w,x,$,T,z)=>f(i.rectangle(c(w),g(x),$*d,T*d,r(z))),S=(w,x,$,T,z)=>f(i.ellipse(c(w),g(x),$*d,T*d,r(z))),L=(w,x)=>f(i.path(w.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,($,T,z)=>`${c(+T)} ${g(+z)}`),r(x))),A=(w,x,$)=>{p([[w-Math.cos($-0.55)*6,x-Math.sin($-0.55)*6],[w,x],[w-Math.cos($+0.55)*6,x-Math.sin($+0.55)*6]])},C=(w,x,$,T)=>{m(w,x,$,T),A($,T,Math.atan2(T-x,$-w))},B={relay:()=>{m(-20,-7,20,-7),m(-20,7,20,7),C(-14,-1,10,-1),C(14,13,-10,13),p([[-20,-15],[-20,15]]),p([[20,-15],[20,15]])},gate:()=>{m(-20,20,20,20),m(0,2,0,20,{strokeWidth:u*1.4}),b(0,-2,9),m(4,-2,22,-2),m(-2,2,-11,17),m(-2,-6,-11,-21),k(-6,16,12,4)},router:()=>{m(-21,0,-6,0),C(-6,0,18,-15),C(-6,0,20,0),C(-6,0,18,15),b(-6,0,5)},guard:()=>{h([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),p([[-7,0],[-2,6],[8,-7]],{strokeWidth:u*1.3})},queue:()=>{for(let w of[-13,0,13])m(-21,w+6,8,w+6,{strokeWidth:u*0.7}),k(-19,w-4,7,8),k(-9,w-4,7,8);m(12,-19,12,19,{strokeWidth:u*1.6}),C(13,0,22,0)},pool:()=>{k(-12,-19,30,22),k(-16,-12,30,22),k(-20,-5,30,22),b(-5,6,8),m(-5,1,-5,6),m(-5,6,-1,8)},log:()=>{for(let w=0;w<4;w++)k(-21+w*10,-3,9,12);m(19,-3,19,9,{strokeLineDash:[2,3]}),C(14,-20,14,-7)},recovery:()=>{S(0,-2,16,6),m(-8,-2,-8,8),m(8,-2,8,8),L("M -8,8 Q 0,12 8,8"),L("M 13,-14 A 18 18 0 1 1 -14,-13"),A(-14,-13,-2.3)},handoff:()=>{k(-22,-9,14,18,{strokeLineDash:[4,3]}),k(8,-9,14,18),C(-6,0,6,0),h([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{L("M -21,0 Q 0,-20 21,0"),L("M -21,0 Q 0,20 21,0"),b(0,0,13),b(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{b(-10,0,18),b(-10,0,6),m(-1,0,21,0),m(15,0,15,7),m(20,0,20,5)},budget:()=>{L("M -19,8 A 19 19 0 0 1 19,8");for(let w of[-160,-125,-90,-55,-20]){let x=w*Math.PI/180;m(Math.cos(x)*15,8+Math.sin(x)*15,Math.cos(x)*19,8+Math.sin(x)*19)}C(0,8,11,-5),m(-21,13,21,13)},timer:()=>{b(0,0,38),m(0,0,0,-12),m(0,0,9,5);for(let[w,x]of[[0,-16],[16,0],[0,16],[-16,0]])m(w*0.85,x*0.85,w,x)},uploader:()=>{L("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),C(0,20,0,-6),m(-12,20,12,20)},codec:()=>{L("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),L("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),m(-3,-3,3,-3),m(-3,4,3,4)},compactor:()=>{for(let w of[-9,0,9])m(-6,w,6,w,{strokeWidth:u*1.3});C(-21,0,-10,0),C(21,0,10,0),m(-21,-14,-21,14),m(21,-14,21,14)},sweeper:()=>{m(16,-20,-2,4,{strokeWidth:u*1.3}),h([[-2,2],[5,8],[-6,20],[-18,12]]);for(let w of[0.3,0.6])m(-2+7*w,2+6*w,-18+18*w,12+8*w);b(12,16,2.5),b(18,12,2)},cache:()=>{h([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{b(0,0,36),m(-6,-9,-6,4,{strokeWidth:u*1.5}),m(6,-9,6,4,{strokeWidth:u*1.5}),m(0,10,0,16)},ui:()=>{k(-21,-15,42,30),m(-21,-7,21,-7);for(let w=0;w<3;w++)b(-16+w*6,-11,3);k(-15,-2,14,11),m(4,0,15,0),m(4,6,12,6)},tool:()=>{k(-21,-15,42,30),p([[-13,-6],[-5,0],[-13,6]],{strokeWidth:u*1.3}),m(-1,7,11,7,{strokeWidth:u*1.3})},docs:()=>{h([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),p([[6,-20],[6,-11],[15,-11]]);for(let w of[-4,3,10])m(-8,w,9,w,{strokeWidth:u*0.8})},sdk:()=>{h([[-15,-6],[5,-6],[5,16],[-15,16]]),h([[-15,-6],[-6,-16],[14,-16],[5,-6]]),h([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{b(0,0,22),b(0,0,8);for(let w=0;w<8;w++){let x=w*Math.PI/4;m(Math.cos(x)*11,Math.sin(x)*11,Math.cos(x)*16,Math.sin(x)*16,{strokeWidth:u*1.4})}}};(B[t]||B.module)()}storeGlyph(t,e,s,n,o,a){let i=o/44,l={x:s-20*i,y:n-16*i,w:40*i,h:30*i},d=os[t]||"pages";if(d==="key"){this.glyph("keys",e,s,n,o,a);return}this.outline(d,e,l,{cls:a||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let o=this.rc,a=(h,b)=>this.R(h,b,e),{mini:i,cls:l,...d}=n,u=(h)=>this.O({...d,...h}),{x:r,y:c,w:g,h:f}=s,m=l||"k-ink",p=i||1;if(t==="cylinder"){let h=10*p;a(m,o.ellipse(r+g/2,c+h,g,h*2,u())),a(m,o.line(r,c+h,r,c+f-h,u())),a(m,o.line(r+g,c+h,r+g,c+f-h,u())),a(m,o.path(`M ${r} ${c+f-h} A ${g/2} ${h} 0 0 0 ${r+g} ${c+f-h}`,u()));return}if(t==="bucket"){let h=13*p,b=Math.min(16*p,g*0.08);a(m,o.ellipse(r+g/2,c+h,g,h*2,u())),a(m,o.line(r,c+h,r+b,c+f,u())),a(m,o.line(r+g,c+h,r+g-b,c+f,u())),a(m,o.path(`M ${r+b} ${c+f} Q ${r+g/2} ${c+f+9*p} ${r+g-b} ${c+f}`,u()));return}if(t==="key"||t==="external"){let h=12*p;a(m,o.path(`M ${r+h} ${c} L ${r+g-h} ${c} Q ${r+g} ${c} ${r+g} ${c+h} L ${r+g} ${c+f-h} Q ${r+g} ${c+f} ${r+g-h} ${c+f} L ${r+h} ${c+f} Q ${r} ${c+f} ${r} ${c+f-h} L ${r} ${c+h} Q ${r} ${c} ${r+h} ${c} Z`,u()));return}if(t==="page"){a(m,o.polygon([[r,c],[r+g-18,c],[r+g,c+18],[r+g,c+f],[r,c+f]],u())),a(m,o.polygon([[r+g-18,c],[r+g-18,c+18],[r+g,c+18]],u({strokeWidth:1.4})));return}if(a(m,o.rectangle(r,c,g,f,u())),t==="service")a(m,o.line(r+6,c+4,r+6,c+f-4,u({strokeWidth:1.4})));if(t==="app"){a(m,o.line(r,c+20,r+g,c+20,u({strokeWidth:1.6})));for(let h=0;h<3;h++)a("k-ink2",o.circle(r+13+h*12,c+10,6,u({strokeWidth:1.2})))}if(t==="package")a(m,o.line(r,c+14,r+g,c+14,u({strokeWidth:1.4}))),a("k-ink2",o.line(r+g/2,c,r+g/2,c+14,u({strokeWidth:1.4})));if(t==="pages")a("k-ink3",o.linearPath([[r+6,c],[r+6,c-6],[r+g+6,c-6],[r+g+6,c+f-6],[r+g,c+f-6]],u({strokeWidth:1.3})));if(t==="chip")for(let h=0;h<7;h++){let b=r+(h+0.5)*g/7;a(m,o.line(b,c+f,b,c+f+8*p,u({strokeWidth:1.8*Math.max(p,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],o=n.k,a=this.sil(t),{x:i,y:l,w:d,h:u}=s;this.seed=bt(`block-${t.id}`);let r=!!this.o.compact,c=this.el("g",{class:"block","data-block":t.id,tabindex:r?null:0,role:r?null:"button","aria-label":r?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:l-8,width:d+16,height:u+16},c);let g=this.el("g",{class:"ring"},c);this.R("k-hl",this.rc.rectangle(i-7,l-7,d+14,u+14,this.O({strokeWidth:5,roughness:1.8})),g),this.el("rect",{class:"paper",x:i+2,y:l+2,width:d-4,height:u-4,rx:6},c);let f=this.doodle(),m=this.unbuilt(t),p={strokeWidth:2.3,...m?{strokeLineDash:[9,6],roughness:1.5}:{}};if(a==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,l+u-15,d-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),c);if(this.outline(a,c,s,p),c.addEventListener("click",(k)=>{if(this.dragMoved)return;k.stopPropagation(),this.pickShape(t.id)}),c.addEventListener("keydown",(k)=>{if(k.key==="Enter"||k.key===" ")k.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:c,box:s},r){if(this.text(c,i+o.l,l+o.t+this.ty.name.size-3,n.name,this.ty.name,""),m)this.pill(c,i+o.l,l+u-o.b-19,t.status,"warn");this.drawBadges(t,c);return}if(a==="actor")f.person(c,i+d-22,l+16,0.62),this.R("k-ink2",this.rc.rectangle(i+d-44,l+22,11,19,this.O({strokeWidth:1.3})),c);if(a==="service")f.gear(c,i+d-21,l+25,7);if(a==="worker")f.cycle(c,i+d-21,l+25,8);if(a==="external")f.plug(c,i+d-21,l+25);if(a==="key")f.key(c,i+d-42,l+28,0.38);if(n.foot.logOff!=null)for(let k=0;k<4;k++)this.R("k-ink2",this.rc.rectangle(i+d-o.r-68+k*17,l+u-o.b-n.foot.logOff,13,9,this.O({strokeWidth:1.1,roughness:0.7})),c);let h=l+o.t+this.ty.name.size-3;this.text(c,i+o.l,h,n.name,this.ty.name,""),h+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(c,i+o.l,h,n.role,this.T.role,"t-ink2");let b=l+o.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(c,i+o.l,b,n.strip),b+=44;for(let k of n.heaps){let S=Math.max(46,k.lines.length*this.T.heap.lh+18);this.drawHeapIn(c,k,{x:i+10,y:b,w:d-20,h:S}),b+=S+8}for(let k of n.foot.pills)this.pill(c,i+o.l+k.dx,l+u-o.b-k.off,k.text,k.cls);this.drawBadges(t,c)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let o=this.el("g",{class:"strip"},t);n.forEach((a,i)=>{let l=e+16+i*46;if(this.glyph((this.shapeOf(a)||{}).shape||"module",o,l,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(l+19,s+18,l+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),o)}),this.el("title",{},o).textContent=n.map((a)=>this.labelOf(a)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return ct(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,o){let a=this.pillW(n),i=this.el("g",{class:`pill ${o}`},t);return this.el("rect",{x:e,y:s,width:a,height:17,rx:8.5},i),this.text(i,e+7,s+12.5,[n.toUpperCase()],this.T.tag,`t-caps ${o==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+a}markList(t,e,s,n){let o=n.size+9;return t.map((a)=>{let i=a.tone==="ask",l=i?`? ${a.text}`:Me[a.tone]?`${Me[a.tone]} ${a.text}`:a.text,d=ct(l,n)+16,u=e-d;return e=u-6,i?{d:a,label:l,ask:i,x:u,y:s-3,w:d,h:27,ty:n}:{d:a,label:l,ask:i,x:u,y:s-o/2+7,w:d,h:o,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((a)=>a.x)),o=Math.min(...s.map((a)=>a.y));return{x:n-4,y:o-3,w:Math.max(...s.map((a)=>a.x+a.w))-n+8,h:Math.max(...s.map((a)=>a.y+a.h))-o+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=it(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let l=this.el("g",{class:"bub"},t);this.el("title",{},l).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(l,e.x,e.y,e.w),this.text(l,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let o={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],a=this.el("g",{class:`bd ${yn[e.d.tone]}`},t);this.el("title",{},a).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},a),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},a);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},a);if(Me[e.d.tone]){let l=this.el("tspan",{class:o},i);l.textContent=Me[e.d.tone];let d=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":o},i);d.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${o}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let a=1;a<t.length-1;a++){let[i,l]=t[a-1],[d,u]=t[a],[r,c]=t[a+1],g=Math.hypot(d-i,u-l)||1,f=Math.hypot(r-d,c-u)||1,m=Math.min(s,g/2,f/2);n+=` L ${d-(d-i)/g*m} ${u-(u-l)/g*m} Q ${d} ${u} ${d+(r-d)/f*m} ${u+(c-u)/f*m}`}let o=t[t.length-1];return`${n} L ${o[0]} ${o[1]}`}drawArrow(t,e,s,n,o,a,i){this.R(a,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[l,d]=e[e.length-2],[u,r]=e[e.length-1],c=Math.atan2(r-d,u-l),g=9+s*1.6,f=(h)=>[u-Math.cos(c)*h,r-Math.sin(c)*h],m=(h,b)=>[u-Math.cos(c)*(h+g)+Math.cos(c+Math.PI/2)*b*g*0.5,r-Math.sin(c)*(h+g)+Math.sin(c+Math.PI/2)*b*g*0.5];if(o==="fill"){let[h,b,k]=[f(0),m(0,1),m(0,-1)];this.el("path",{d:`M ${h[0]} ${h[1]} L ${b[0]} ${b[1]} L ${k[0]} ${k[1]} Z`,class:i},t);return}let p=(h)=>{let b=f(h),k=m(h,1),S=m(h,-1);this.R(a,this.rc.linearPath([k,b,S],this.O({strokeWidth:s,roughness:0.6})),t)};if(p(0),o==="double")p(7)}drawAck(){if(this.o.compact)return;this.seed=bt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((S)=>this.SM.on[S].includes(t)),n=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,[o,a]=n;if(this.band&&n.length>2){let S=-1;for(let L=0;L<n.length-1;L++){let A=Math.hypot(n[L+1][0]-n[L][0],n[L+1][1]-n[L][1]);if(A>S)S=A,o=n[L],a=n[L+1]}}let i=Math.abs(o[1]-a[1])<Math.abs(o[0]-a[0]),l=(S)=>{let L=o[0]+(a[0]-o[0])*S,A=o[1]+(a[1]-o[1])*S;return{cx:L,cy:A,bar:i?{x:L-4,y:A-19,w:8,h:38}:{x:L-19,y:A-4,w:38,h:8}}},d=this.obstacles(),u=(S)=>d.reduce((L,A)=>L+Se(it(S.bar,2),A),0),r=[0.3,0.2,0.42,0.12,0.55,0.65].map(l).filter((S)=>this.place.free(it(S.bar,6))),c=[...this.routes.filter(Boolean).map((S)=>S.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],g=(S)=>!c.some((L)=>this.crossesRect(L,S)),f=[this.waitSize(e,140),this.waitSize(e,80)],m=({cx:S,cy:L,bar:A},C)=>(i?[[A.x+A.w+3,L-C.h-3],[A.x+A.w+3,L+3],[A.x-C.w-3,L-C.h-3],[A.x-C.w-3,L+3],[S-C.w/2,A.y-C.h-2],[S-C.w/2,A.y+A.h+2]]:[[A.x+A.w+4,L-C.h/2],[A.x-C.w-4,L-C.h/2],[S+3,A.y-C.h-2],[S+3,A.y+A.h+2]]).map(([B,w])=>({x:B,y:w,w:C.w,h:C.h})),p=(S)=>!this.band||S.x>=this.band.x0&&S.x+S.w<=this.band.x1,h=[!0,!1].flatMap((S)=>[!0,!1].flatMap((L)=>r.flatMap((A)=>f.flatMap((C)=>m(A,C).filter((B)=>this.place.free(B)&&(!S||p(B))&&(!L||g(B))).map((B)=>({x:A,r:B,z:C}))))))[0],b=h?h.x:r[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(l).reduce((S,L)=>u(L)<u(S)?L:S);this.place.add(it(b.bar,3)),this.checks[`bar${t}`]=it(b.bar,3);let k=h?{r:h.r,z:h.z}:{r:this.place.around(f[0],it(b.bar,4),c),z:f[0]};if(h)this.place.add(k.r);if(k.r)this.checks[`lab${t}`]=k.r;return{...b,horiz:i,cap:k}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:o,horiz:a,cap:i}=this.bars[t],l=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},l).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:o.x,y:o.y,width:o.w,height:o.h},l),this.R("k-red",this.rc.rectangle(o.x,o.y,o.w,o.h,this.O({strokeWidth:1.8,roughness:0.6})),l);for(let u=1;u<4;u++){let r=u/4;if(a)this.R("k-red",this.rc.line(o.x,o.y+o.h*r-3,o.x+o.w,o.y+o.h*r+3,this.O({strokeWidth:2.2,roughness:0.4})),l);else this.R("k-red",this.rc.line(o.x+o.w*r-3,o.y,o.x+o.w*r+3,o.y+o.h,this.O({strokeWidth:2.2,roughness:0.4})),l)}if(this.el("circle",{cx:a?s:o.x,cy:a?o.y:n,r:4,class:"disc stop"},l),this.placed.push(it(o,4)),!i.r)return;let d=this.el("g",{class:"ack-lab"},l);this.drawRows(d,i.r,i.z,"plain"),d.querySelectorAll("text").forEach((u)=>u.setAttribute("class","t-red halo")),this.placed.push(i.r)}fitInline(){return!!(this.o.noCompact&&!this.o.dialog&&!this.o.fill)}wideInline(){return this.fitInline()&&this.st.layout==="wide"}frameW(t=this.st.stack){if(!this.fitInline())return 0;let e=this.canvas.getBoundingClientRect().width;return e?Math.max(0,Math.floor(e/0.84-this.margin(!1,t)*2)-2):0}frameBand(){let t=this.frameW();if(!t||!this.G?.colX?.length)return null;let e=[...Object.values(this.G.box),...Object.values(this.G.noteObs||{}),...this.G.frames.flatMap((i)=>i.label?[i.rect,i.label]:[i.rect])];this.routes.forEach((i,l)=>{if(i&&!this.rec.has(l))for(let[d,u]of i.pts)e.push({x:d-6,y:u-6,w:12,h:12})});for(let i of this.SM?.rails||[]){let l=this.routes[i.link];if(!l)continue;let d=this.B.spine.steps[i.i]?.waitsFor?24:6;for(let[u,r]of he([...l.pts].reverse(),-13))e.push({x:u-d,y:r-d,w:d*2,h:d*2})}let s=Math.min(...e.map((i)=>i.x)),n=Math.max(...e.map((i)=>i.x+i.w)),o=Math.max(0,t-(n-s)),a=this.st.stack?Math.max(0,Math.min(o,26-(this.G.colX[0]-s))):o/2;return{x0:s-a,x1:n+(o-a)}}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}dialogBand(){if(!this.o.dialog||!this.G?.ext)return null;let t=this.canvas.getBoundingClientRect().width,e=t?Math.max(0,Math.floor(t/0.84-this.margin(!1,this.st.stack)*2)-2):0;if(!e)return null;let s=Math.max(0,e-this.G.ext.w);return{x0:this.G.ext.x-s/2,x1:this.G.ext.x+this.G.ext.w+s/2}}drawLinks(){let t=this.B,e=Pe(this.obstacles(),this.band||this.stackBand(),this.st.stack);this.place=e,this.placed=[];let s=this.G.frames.map(({rect:r})=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h],[r.x,r.y]]),n=[...this.routes.filter(Boolean).map((r)=>r.pts),...s];this.labEls=[],this.linkEls=[];let o=(r,c,g)=>{let f=e(r,c,g);if(f)this.placed.push(f.r);return f};this.leads=[];let a=(r,c,g)=>{if(!c||!c.leader)return;this.leads.push(c.leader),this.R(`${g||"k-ink3"} lead`,this.rc.line(c.leader[0][0],c.leader[0][1],c.leader[1][0],c.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),r)};this.leader=a,this.railPts={};for(let r of this.SM.rails)this.railPts[r.i]=he([...this.routes[r.link].pts].reverse(),-13);this.loosePts={};for(let r of this.SM.free){let c=t.spine.steps[r];if(c.from!==c.to)this.loosePts[r]=this.loose(c.from,c.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((r,c)=>{if(r.waitsFor)this.bars[c]=this.waitBar(c,r.waitsFor)});let i=this.layers.spine,l=(r)=>{let c=t.spine.steps[r],g=this.el("g",{class:"step","data-step":r},i);this.seed=bt(`spine-free-${r}`),this.drawLoose(g,c,t.spine.steps,"marker",!1,this.T.step,r,this.el("g",{class:"step","data-step":r},this.layers.spineRing),e,n),this.wireStep(g,r,null)},d=this.st.stack?this.SM.free.filter((r)=>t.spine.steps[r].from===t.spine.steps[r].to):[];for(let r of d)l(r);let u=t.links.map((r,c)=>c).sort((r,c)=>(this.SM.on[c]?1:0)-(this.SM.on[r]?1:0)||(this.rec.has(r)?1:0)-(this.rec.has(c)?1:0)||r-c);for(let r of u){let c=t.links[r],g=this.routes[r],f=!!this.SM.on[r],m=wn[c.kind];this.seed=bt(`link-${r}-${c.from}-${c.to}`);let p=this.rec.has(r)&&!f?" rec":"",h=this.el("g",{class:`link${p}`,"data-link":r},this.layers.links);this.drawArrow(h,g.pts,f?2.8:m.sw,f?null:m.dash,f?"fill":m.head,f?"k-marker":m.cls,f?"fh-marker":m.fh),this.linkEls[r]=h;let b=this.linkLabel(r);if(!b)continue;let k=o(b,g.pts,n.filter((L)=>L!==g.pts));if(!k)continue;let S=this.el("g",{class:`lab${p}`,"data-link":r},this.layers.labels);if(a(S,k),this.drawRows(S,k.r,b,f?"spine":"plain",f?(L,A)=>this.wireStep(L,A.n,null):null),f&&c.label){let L=this.rowsOf([{text:c.label}],this.T.link),A=this.el("g",{class:"lab plain gone","data-link":r},this.layers.labels);this.drawRows(A,{x:k.r.x+(k.r.w-L.w)/2,y:k.r.y+(k.r.h-L.h)/2,w:L.w,h:L.h},L,"plain"),this.labEls.push({g:A,i:r,plain:!0})}this.labEls.push({g:S,i:r,spine:f})}for(let r of this.SM.rails){let c=this.railPts[r.i];this.seed=bt(`rail-${r.i}`);let g=this.el("g",{class:"step","data-step":r.i},i);this.drawArrow(g,c,1.6,null,"open","k-marker","fh-marker");let f=this.rowsOf([{n:r.i,text:t.spine.steps[r.i].say,tone:"marker"}],this.T.step),m=o(f,c,n);if(m)a(g,m,"k-marker"),this.drawRows(g,m.r,f,"spine");this.wireStep(g,r.i,null)}for(let r of this.SM.free)if(!d.includes(r))l(r);this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,o]=[t,e].sort(),a=this.go(n,o,this.taken).pts;return{pts:he(n===t?a:[...a].reverse(),9)}}drawLoose(t,e,s,n,o,a,i,l,d,u=[]){let r=this.rowsOf([{n:i,text:e.say,tone:n}],a),c=this.el("g",{class:"step","data-step":i}),g=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",f=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let b=this.G.box[e.from],k=this.heapBox(e),S=l||t;if(k){let C=this.el("g",{class:"hl"},S);this.R("k-hl",this.rc.rectangle(k.x-4,k.y-4,k.w+8,k.h+8,this.O({strokeWidth:8,roughness:1.2})),C),this.R(g,this.rc.rectangle(k.x-3,k.y-3,k.w+6,k.h+6,this.O({strokeWidth:2.4,roughness:1.1})),S);let B=d.around(r,{x:b.x,y:k.y,w:b.w,h:b.y+b.h-k.y},u);if(B){let w=(H,_,G,U)=>_<G?[_,G-3]:H>U?[H,U+3]:Array(2).fill((Math.max(H,G)+Math.min(_,U))/2),[x,$]=w(B.x,B.x+B.w,k.x,k.x+k.w),[T,z]=w(B.y,B.y+B.h,k.y,k.y+k.h),F=[[x,T],[$,z]];this.drawArrow(t,F,2,o?[8,6]:null,"fill",g,g.replace("k-","fh-")),this.drawRows(c,B,r,f),this.placed.push(B)}return t.append(c),c}let L=this.el("g",{class:"hl"},S);this.R("k-hl",this.rc.rectangle(b.x-9,b.y-9,b.w+18,b.h+18,this.O({strokeWidth:9,roughness:1.2})),L),this.R(g,this.rc.rectangle(b.x-6,b.y-6,b.w+12,b.h+12,this.O({strokeWidth:2.4,roughness:1.3,...o?{strokeLineDash:[10,7]}:{}})),S);let A=d.around(r,it(b,8),u);if(A)this.drawRows(c,A,r,f),this.placed.push(A);return t.append(c),c}let m=this.loose(e.from,e.to,s),p=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(m.pts),this.O({strokeWidth:12,roughness:0.5})),p),this.drawArrow(this.el("g",{class:"loose"},t),m.pts,2.6,o?[11,8]:null,"fill",g,g.replace("k-","fh-"));let h=d(r,m.pts,[...u,m.pts],u.length>0);if(h)this.leader(c,h,g),this.drawRows(c,h.r,r,f),this.placed.push(h.r);return t.append(c),c}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((o)=>t.at.includes(o)||t.flows.some((a)=>this.flows[a]&&(this.flows[a].from===o||this.flows[a].to===o)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,o){let a=e.y+3;for(let i of s.rows){let l=this.el("g",{},t);this.el("rect",{x:e.x,y:a-2,width:e.w,height:i.h+4,fill:"transparent"},l);let d=e.x+4;if(i.n!=null){let g=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:d+11,cy:a+11,r:11,class:`disc${g}`},l),this.text(l,d+11,a+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),d+=28}let u=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",r=s.ty.lh,c=i.n!=null&&i.lines.length===1?a+11-r/2:a;if(this.text(l,d,c+s.ty.size-2,i.lines,s.ty,`${u} halo`),o&&i.n!=null)o(l,i);a+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s,n)=>{let o=this.G.noteSpots&&this.G.noteSpots.get(n);if(o){this.placed.push(o.r),this.drawSticky(this.layers.notes,o.inner,o.lines,o.text);return}let a=this.st.stack&&this.band?Math.min(130,Math.max(84,this.band.x1-(this.G.colX[0]+this.G.colW[0])-52)):this.st.stack?130:176,i=lt(s.text,a,this.T.note),l=Math.max(...i.map((c)=>ct(c,this.T.note)))+24,d=i.length*this.T.note.lh+18;if(s.link){let[c,g]=s.link.map((h)=>this.B.owner[h]),f=this.B.links.findIndex((h)=>h.from===c&&h.to===g||h.from===g&&h.to===c),m=f>=0&&this.routes[f];if(!m)return;let p=this.place({w:l+8,h:d+8},m.pts,e);if(!p)return;if(this.placed.push(p.r),p.leader)this.R("k-ink3 lead",this.rc.line(p.leader[0][0],p.leader[0][1],p.leader[1][0],p.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,it(p.r,-4),i,s.text);return}let u=this.G.box[s.block];if(!u)return;let r=this.place.around({w:l+8,h:d+8},it(u,2),e,this.extent());if(!r)return;this.placed.push(r),this.drawSticky(this.layers.notes,it(r,-4),i,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((c)=>c.flows)):null;this.litLinks=e?new Set(this.B.links.map((c,g)=>c.flows.some((f)=>s.has(f))?g:-1).filter((c)=>c>=0)):null;for(let c of this.labEls||[]){let g=e&&e.steps.some((m)=>m.from!==m.to&&this.linkFor(m.from,m.to)===c.i),f=!!e&&!this.litLinks.has(c.i);c.g.classList.toggle("gone",c.plain?!e||g||f:c.spine&&!!e||!!g||f)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((c)=>c instanceof Element?this.boxOf(c):c);for(let c of this.labEls||[])if(!c.g.classList.contains("gone"))n.push(this.boxOf(c.g));let o=Pe(n,this.band||this.stackBand()||this.dialogBand(),this.st.stack),a={};e.steps.forEach((c)=>{if(c.from!==c.to){let g=this.linkFor(c.from,c.to);if(g>=0){let f=this.B.links[g].from===c.from?"f":"r";(a[g]=a[g]||new Set).add(f)}}});let i={};e.steps.forEach((c,g)=>{if(c.from!==c.to){let f=this.linkFor(c.from,c.to);if(f>=0){let m=a[f].size>1?`${f}:${this.B.links[f].from===c.from?"f":"r"}`:String(f);(i[m]=i[m]||[]).push(g)}}});let l=this.routes.filter(Boolean).map((c)=>c.pts),d=e.steps.map((c)=>c.from!==c.to&&this.linkFor(c.from,c.to)<0?this.loose(c.from,c.to,e.steps).pts:null),u=[],r=new Set;e.steps.forEach((c,g)=>{let f=c.risk?"red":c.stop?"ink2":"marker",m=c.from===c.to?-1:this.linkFor(c.from,c.to);this.seed=bt(`path-${e.id}-${g}`);let p=this.el("g",{class:"step","data-step":g},t);if(m<0){let h=this.drawLoose(p,c,e.steps,f,!!c.risk,this.T.step,g,this.el("g",{class:"step","data-step":g},this.layers.pathRing),o,[...l,...d.filter((b,k)=>b&&k!==g)]);if(c.stop){let b=this.boxOf(p);this.octagon(p,b.x-12,b.y+11)}this.wireStep(h,g,e),u.push(h)}else{let h=this.routes[m].pts,b=this.B.links[m].from===c.from,k=a[m].size>1,S=b?h:k?he([...h].reverse(),-11):[...h].reverse(),L=k?`${m}:${b?"f":"r"}`:String(m),A=this.el("g",{class:"hl"},p);this.R("k-hl",this.rc.path(this.arrowPath(S),this.O({strokeWidth:12,roughness:0.5})),A);let C=f==="red"?"k-red":f==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(p,S,2.8,c.risk?[11,8]:null,"fill",C,C.replace("k-","fh-")),c.stop){let B=S.length>2?S[Math.floor(S.length/2)]:[(S[0][0]+S[1][0])/2,(S[0][1]+S[1][1])/2];this.octagon(p,B[0],B[1]),o.add({x:B[0]-12,y:B[1]-12,w:24,h:24})}if(!r.has(L)){r.add(L);let B=i[L].map(($)=>{let T=e.steps[$];return{n:$,text:T.say,tone:T.risk?"red":T.stop?"ink2":"marker"}}),w=this.rowsOf(B,this.T.step),x=o(w,S,l,!0);if(x){let $=this.el("g",{class:"step","data-step":g},t);this.leader($,x,"k-marker"),this.drawRows($,x.r,w,"spine",(T,z)=>this.wireStep(T,z.n,e)),u.push($)}}}this.wireStep(p,g,e)}),t.append(...u)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(o,a)=>[e+Math.cos(Math.PI/8+a*Math.PI/4)*10,s+Math.sin(Math.PI/8+a*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((o)=>o.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((x)=>this.items[x]),n=new Set(s),o=(x)=>this.items[x]&&this.items[x].type==="component",a=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=a&&a.scope==="process"?this.B.blocks.filter((x)=>x.id!==t&&x.frame===a.id).map((x)=>x.id):[],l=(x)=>{if(n.has(x))return x;let $=this.blockOf[x];if(!$||$===t)return null;return i.includes($)?`sib:${$}`:`ghost:${$}`},d=Object.values(this.flows).filter((x)=>n.has(x.from)||n.has(x.to)),u=this.walkFlows(),r=e.kind==="worker",c=(x)=>x.kind!=="control"&&(r||x.critical||x.mode==="sync"),g=d.filter((x)=>n.has(x.to)&&o(x.to)&&!n.has(x.from)&&l(x.from)&&x.kind!=="control"),f=g.filter((x)=>u.has(x.id)).sort((x,$)=>u.get(x.id)-u.get($.id)),m=g.filter((x)=>x.kind==="sync"),p=[...new Set((f.length?f:m.length?m:g).map((x)=>x.to))],h={},b=(x)=>{h[x]=0;let $=[x];while($.length){let T=$.shift();for(let z of d){if(z.from!==T||!n.has(z.to)||!o(z.to)||Object.hasOwn(h,z.to)||!c(z))continue;h[z.to]=h[T]+1,$.push(z.to)}}};for(let x of p)if(!Object.hasOwn(h,x))b(x);if(!Object.keys(h).length&&s.some(o))b(s.find(o));let k=(x)=>d.some(($)=>u.has($.id)&&($.from===x||$.to===x)),S=Object.keys(h).sort((x,$)=>h[x]-h[$]||(k($)?1:0)-(k(x)?1:0)||s.indexOf(x)-s.indexOf($)),L=new Set(S),A={};for(let x of s){if(!o(x)||L.has(x))continue;let $=d.filter((z)=>z.kind==="control"&&(z.from===x&&L.has(z.to)||z.to===x&&L.has(z.from)));if(!$.length)continue;let T=$.map((z)=>z.from===x?z.to:z.from).sort((z,F)=>h[z]-h[F])[0];A[x]=T}let C=s.filter((x)=>this.items[x].type==="store"&&this.items[x].medium==="memory"),B=s.filter((x)=>o(x)&&!L.has(x)&&!A[x]),w=s.filter((x)=>!o(x)&&!C.includes(x));return{b:e,ids:s,mine:n,node:l,touching:d,path:S,depth:h,guards:A,heap:C,rest:B,others:w,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,o=lt(s.label,n,this.T.member),a=this.shapeOf(t),i=a&&a.role?lt(a.role,n,this.T.mrole):[],l=s.status!=="live",d=a&&a.shape==="guard"?20:0;return{name:o,role:i,h:Math.max(78,14+o.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(l?20:0)+14+d)}}memberPath(t,e){let{x:s,y:n,w:o,h:a}=e;if(t==="gate")return`M ${s} ${n} L ${s+o} ${n+a*0.12} L ${s+o} ${n+a*0.88} L ${s} ${n+a} Z`;if(t==="relay")return`M ${s} ${n} H ${s+o-16} L ${s+o} ${n+a/2} L ${s+o-16} ${n+a} H ${s} L ${s+8} ${n+a/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+o} V ${n+a-24} Q ${s+o} ${n+a-8} ${s+o/2} ${n+a} Q ${s} ${n+a-8} ${s} ${n+a-24} Z`;let i=t==="watcher"?Math.min(a/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+o} V ${n+a} H ${s} Z`;return`M ${s+i} ${n} H ${s+o-i} Q ${s+o} ${n} ${s+o} ${n+i} V ${n+a-i} Q ${s+o} ${n+a} ${s+o-i} ${n+a} H ${s+i} Q ${s} ${n+a} ${s} ${n+a-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>ct(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[o,a]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,l=lt(e.name,n-i-12,this.T.link);return{w:n,h:o+l.length*this.T.link.lh+a,name:l,sil:s,top:o,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,o=this.G.box[e],a=pe.has(n.kind),i=this.walkFlows(),l={},d={},u=60,r=30,c=lt(n.name,520,this.T.title),g=lt(n.role,560,this.T.role),f=c.length*this.T.title.lh+g.length*this.T.role.lh+50,m=new Map;for(let M of s.touching){let W=s.node(M.from),D=s.node(M.to);if(!W||!D||W===D)continue;let Q=[W,D].sort().join("|");if(!m.has(Q))m.set(Q,{a:W,z:D,flows:[],back:!1,nums:[]});let N=m.get(Q);if(N.flows.push(M),W!==N.a)N.back=!0}for(let[M,W]of i){let D=this.flows[M];if(!D)continue;let Q=s.node(D.from),N=s.node(D.to);if(Q&&N&&Q!==N){let tt=m.get([Q,N].sort().join("|"));if(tt)tt.nums.push([W,D]);continue}if(Q&&Q===N&&Q.startsWith("ghost:")){let tt=[...m.values()].filter((et)=>(et.a===Q||et.z===Q)&&et.nums.length).sort((et,ot)=>ot.flows.filter((rt)=>rt.critical).length-et.flows.filter((rt)=>rt.critical).length)[0];if(tt)tt.nums.push([W,D])}}let p=[...m.values()];for(let M of p){M.nums.sort((Q,N)=>Q[0]-N[0]),M.strength=Math.max(...M.flows.map((Q)=>Q.kind==="control"?0:Q.mode==="async"?1:2));let W=M.flows.find((Q)=>s.node(Q.from)===M.a&&i.has(Q.id))||M.flows.find((Q)=>s.node(Q.from)===M.a)||M.flows[0],D=M.flows.map((Q)=>Q.label).find(Boolean);if(M.size=M.nums.length?this.rowsOf(M.nums.map(([Q,N])=>({n:Q-1,text:N.label||this.walkSteps()[Q-1].say,tone:"marker"})),this.T.link,104):D?this.rowsOf([{text:W.label||D}],this.T.link,104):null,W&&s.node(W.from)!==M.a)[M.a,M.z]=[M.z,M.a]}let h=new Set(s.path),b=(M)=>M.nums.length>0||[M.a,M.z].some((W)=>s.heap.includes(W)||W.startsWith("sib:"))||h.has(M.a)&&h.has(M.z)||s.guards[M.a]===M.z||s.guards[M.z]===M.a||(h.has(M.a)||h.has(M.z))&&s.mine.has(M.a)&&s.mine.has(M.z);for(let M of p)M.tier=b(M)?0:2;let k=(M)=>M.strength*10+M.flows.filter((W)=>W.critical).length;for(let M of new Set(p.flatMap((W)=>[W.a,W.z]))){if(h.has(M)||p.some((D)=>D.tier<2&&(D.a===M||D.z===M)))continue;let W=p.filter((D)=>D.a===M||D.z===M).sort((D,Q)=>k(Q)-k(D))[0];if(W)W.tier=1}let S=(M,W)=>Math.max(0,...p.filter((D)=>D.size&&D.tier<2&&(D.a===M&&D.z===W||D.a===W&&D.z===M)).map((D)=>D.size.w));if(a){let M=s.ids.filter((et)=>this.items[et].type==="store"),W=s.ids.filter((et)=>this.items[et].type!=="store"),D=f;for(let et of M){let ot=this.contentsCard(this.items[et]);l[et]={x:0,y:D,w:ot.w,h:ot.h},d[et]={kind:"card",card:ot},D+=ot.h+u}let Q=Math.max(...M.map((et)=>l[et].w)),N=Math.max(90,...W.map((et)=>Math.max(...M.map((ot)=>S(et,ot)+30)))),tt=f;for(let et of W){let ot=this.memberW(et,200),rt=this.memberSize(et,ot);l[et]={x:Q+N,y:tt,w:ot,h:rt.h},d[et]={kind:"member",size:rt},tt+=rt.h+u}}else{let M=[];for(let E of s.path)(M[s.depth[E]]=M[s.depth[E]]||[]).push(E);let W={},D={};M.forEach((E,O)=>E.forEach((I,V)=>{W[I]=O,D[I]=V}));let Q={};for(let[E,O]of Object.entries(s.guards))(Q[O]=Q[O]||[]).push(E);for(let[E,O]of Object.entries(Q)){let I=W[E],V=Math.min(...M[I].map((K)=>D[K])),Y=Math.max(...M[I].map((K)=>D[K])),j=V;O.forEach((K,q)=>{if(W[K]=I,q%2===0)j-=1,D[K]=j;else Y+=1,D[K]=Y;M[I].push(K)})}let N=Object.keys(W),tt=M.length,et=M.map((E)=>Math.max(...E.map((O)=>this.memberW(O,196)))),ot={};for(let E of N)ot[E]=this.memberSize(E,et[W[E]]);let rt=[...new Set(N.map((E)=>D[E]))].sort((E,O)=>E-O),ft=Object.fromEntries(rt.map((E)=>[E,Math.max(...N.filter((O)=>D[O]===E).map((O)=>ot[O].h))])),gt=[];for(let E=0;E<tt-1;E++){let O=64;for(let I of M[E])for(let V of M[E+1])if(D[I]===D[V])O=Math.max(O,S(I,V)+24);gt[E]=Math.min(O,150)}let Ct=[],Xt=0;for(let E=0;E<tt;E++)Ct[E]=Xt,Xt+=et[E]+(E<tt-1?gt[E]:0);let ke=Xt,ye={};rt.slice(0,-1).forEach((E,O)=>{let I=rt[O+1],V=52;for(let Y of N)for(let j of N)if(D[Y]===E&&D[j]===I&&W[Y]===W[j])V=Math.max(V,S(Y,j)?p.find((K)=>K.a===Y&&K.z===j||K.a===j&&K.z===Y).size.h+22:0);ye[E]=Math.min(V,110)});let ve={},se=f;rt.forEach((E)=>{ve[E]=se,se+=ft[E]+(ye[E]||0)});for(let E of N){let O=et[W[E]];l[E]={x:Ct[W[E]],y:ve[E in D?D[E]:0]+(ft[D[E]]-ot[E].h)/2,w:O,h:ot[E].h},d[E]={kind:"member",size:ot[E]}}let ne=se,oe=s.heap;if(oe.length){let E=N.filter((J)=>p.some((at)=>at.a===J&&oe.includes(at.z)||at.z===J&&oe.includes(at.a))).map((J)=>W[J]),O=E.length?Math.min(...E):0,I=E.length?Math.max(...E):tt-1;if(I===O&&tt>1)if(I<tt-1)I+=1;else O-=1;let V=tt?Ct[O]:0,Y=Math.max(tt?Ct[I]+et[I]-V:0,420),j=Y-120-this.pillW("in memory"),K=oe.map((J)=>{let at=this.shapeOf(J);return{m:J,name:lt(this.labelOf(J),j,this.T.member),role:lt(at&&at.role?at.role:this.items[J].what||"",j,this.T.mrole)}}),q=ne+u-12;for(let J of K){let at=Math.max(70,16+J.name.length*this.T.member.lh+J.role.length*this.T.mrole.lh+16);l[J.m]={x:V,y:q,w:Y,h:at},d[J.m]={kind:"heap",lines:J},q+=at+18}ne=q-18}let R=[...[...s.rest,...s.others].map((E)=>({id:E,w:this.memberW(E,196),h:this.memberSize(E,this.memberW(E,196)).h})),...s.sibs.map((E)=>({id:`sib:${E}`,w:226,h:this.sibSize(E).h}))];if(R.length){let E={...l},O=(j)=>{let K=p.filter((q)=>q.a===j||q.z===j).map((q)=>q.a===j?q.z:q.a).filter((q)=>E[q]).map((q)=>E[q].x+E[q].w/2);return K.length?K.reduce((q,J)=>q+J,0)/K.length:null};R.forEach((j,K)=>{let q=O(j.id);j.want=q==null?j.id.startsWith("sib:")?1/0:K*1000:q}),R.sort((j,K)=>(j.id.startsWith("sib:")?1:0)-(K.id.startsWith("sib:")?1:0)||j.want-K.want);let I=ne+u+10,V=Math.max(...R.map((j)=>j.h)),Y=0;for(let j of R){let K=Number.isFinite(j.want)?j.want-j.w/2:Y,q=Math.max(Y,Math.min(K,Y+40));l[j.id]={x:q,y:I+(V-j.h)/2,w:j.w,h:j.h},d[j.id]=j.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(j.id.slice(4))}:{kind:"member",size:this.memberSize(j.id,j.w)},Y=q+j.w+52}ne=I+V}}let L=Object.values(l),A=Math.max(...L.map((M)=>M.x+M.w),ct(c[0],this.T.title)+40),C=Math.max(...L.map((M)=>M.y+M.h)),B={x:-r,y:0,w:A+r*2,h:C+r},w=[...new Set(p.flatMap((M)=>[M.a,M.z]).filter((M)=>M.startsWith("ghost:")))].map((M)=>M.slice(6)),x=(M)=>{if(this.K[M].kind==="actor")return!0;let D=s.touching.filter((N)=>(this.blockOf[N.from]===M||this.blockOf[N.to]===M)&&N.kind!=="control"),Q=D.filter((N)=>i.has(N.id)).sort((N,tt)=>i.get(N.id)-i.get(tt.id))[0]||D.find((N)=>N.kind==="sync");if(Q)return this.blockOf[Q.from]===M&&s.path.includes(Q.to);return this.G.col[M]<this.G.col[e]},$=(M)=>{let W=p.filter((N)=>N.a===`ghost:${M}`||N.z===`ghost:${M}`).map((N)=>N.a===`ghost:${M}`?N.z:N.a).filter((N)=>l[N]),D=W.filter((N)=>s.path.includes(N)).sort((N,tt)=>s.depth[N]-s.depth[tt]),Q=(x(M)&&D.length?D.slice(0,1):W).map((N)=>l[N].y+l[N].h/2);return Q.length?Q.reduce((N,tt)=>N+tt,0)/Q.length:C/2},T=(M)=>Mt(Math.max(0,...p.filter((W)=>W.size&&W.tier<2&&M.some((D)=>W.a===`ghost:${D}`||W.z===`ghost:${D}`)).map((W)=>W.size.w))+24,64,160),z=w.filter(x),F=w.filter((M)=>!x(M)),H=(M,W)=>{let D=M.map((N)=>({o:N,s:this.ghostSize(N),c:$(N)})).sort((N,tt)=>N.c-tt.c),Q=-1/0;for(let N of D){let tt=Math.max(Q+26,N.c-N.s.h/2);l[`ghost:${N.o}`]={x:W(N.s.w),y:tt,w:N.s.w,h:N.s.h},d[`ghost:${N.o}`]={kind:"ghost",size:N.s,o:N.o},Q=tt+N.s.h}},_=T(z),G=T(F);H(z,(M)=>B.x-_-M),H(F,()=>B.x+B.w+G);let U=Object.values(l),P=Math.min(B.x,...U.map((M)=>M.x))-30,X=Math.min(0,...U.map((M)=>M.y))-26,xt=Math.max(B.x+B.w,...U.map((M)=>M.x+M.w))+30,Lt=Math.max(B.y+B.h,...U.map((M)=>M.y+M.h))+30,kt=xt-P,pt=Lt-X,nt=Math.min(o.w/kt,o.h/pt)*1.25,yt=[o.x+o.w/2,o.y+o.h/2],$t=yt[0]-kt*nt/2-P*nt,vt=yt[1]-pt*nt/2-X*nt,ut=this.el("g",{class:"inside-art",transform:`translate(${$t} ${vt}) scale(${nt})`},t);this.inK=nt,this.inBox={x:$t+P*nt,y:vt+X*nt,w:kt*nt,h:pt*nt};let Ft=s.path[0]&&l[s.path[0]],ee=z.length?l[`ghost:${z[0]}`]:Ft;this.inAnchor={x:$t+(ee?Math.min(ee.x,B.x)-30:P)*nt,y:vt+(Ft?Ft.y+Ft.h/2:pt/2)*nt},this.seed=bt(`inside-${e}`);let Ot=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(B.x,B.y,B.w,B.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),ut);let zt=this.el("g",{class:"in-title"},ut);this.text(zt,B.x+22,40,c,this.T.title,""),this.text(zt,B.x+22,40+(c.length-1)*this.T.title.lh+28,g,this.T.role,"t-ink2");let Et=[{x:B.x+14,y:8,w:Math.max(ct(c[0],this.T.title),...g.map((M)=>ct(M,this.T.role)))+20,h:f-30}];if(Ot){let M=Ot.toUpperCase(),W=ct(M,this.T.lane)+16,D=this.text(ut,B.x+B.w-W-8,24,[M],this.T.lane,"t-caps t-ink3");D.setAttribute("letter-spacing","1.2"),D.classList.add("in-tag"),Et.push({x:B.x+B.w-W-14,y:8,w:W+12,h:24})}let Ht={};for(let[M,W]of Object.entries(l))if(Et.push(it(W,5)),d[M].kind==="member"||d[M].kind==="card"||d[M].kind==="heap")Ht[M]=this.marksOf(M,W),Et.push(...Ht[M].map((D)=>it(D,2)));let Nt=[],Pt=[],Rt=[...new Set(Object.values(l).flatMap((M)=>[M.x,M.x+M.w]))].sort((M,W)=>M-W);for(let M=0;M<Rt.length-1;M++)if(Rt[M+1]-Rt[M]>30&&!Object.values(l).some((W)=>W.x<Rt[M]+1&&W.x+W.w>Rt[M+1]-1))Nt.push((Rt[M]+Rt[M+1])/2);Nt.push(P+14,xt-14);let Tt=[...new Set(Object.values(l).flatMap((M)=>[M.y,M.y+M.h]))].sort((M,W)=>M-W);for(let M=0;M<Tt.length-1;M++)if(Tt[M+1]-Tt[M]>26&&!Object.values(l).some((W)=>W.y<Tt[M]+1&&W.y+W.h>Tt[M+1]-1))Pt.push((Tt[M]+Tt[M+1])/2);Pt.push(Lt-14,f-11,X+14);let Ut=rs(l,Nt,Pt,Et.slice(0,Ot?2:1)),It=[],Qt=[...p].sort((M,W)=>M.tier-W.tier||W.nums.length-M.nums.length||W.strength-M.strength||(M.a.startsWith("ghost:")?1:0)-(W.a.startsWith("ghost:")?1:0)),_t=new Map;for(let M of Qt){let W=Ut(M.a,M.z,It);_t.set(M,W),It.push(W.pts)}cs([..._t.values()]);let de=this.el("g",{},ut),Ae=this.el("g",{},ut),Wt=this.el("g",{},ut),Dt=this.el("g",{},ut);for(let[M,W]of Object.entries(l)){let D=d[M];if(D.kind==="member")this.drawMember(Wt,M,W,D.size,Ht[M]);else if(D.kind==="card")this.drawCard(Wt,{id:M,...W,...D.card},Ht[M]);else if(D.kind==="heap")this.drawHeap(Wt,M,W,D.lines,Ht[M]);else if(D.kind==="sib")this.drawSib(Wt,M.slice(4),W,D.size);else if(D.kind==="ghost")this.drawGhost(de,D.o,W,D.size)}let Zt=Pe(Et),Yt=[..._t.values()].map((M)=>M.pts);for(let M of Qt){let W=_t.get(M),D=M.nums.length>0,Q=M.a.startsWith("ghost:")||M.z.startsWith("ghost:"),N=M.tier===2,tt=this.el("g",{class:`edge${D?" lit":""}${N?" faint":""}`,"data-a":M.a,"data-b":M.z},Ae);this.el("path",{d:this.arrowPath(W.pts),class:"hit"},tt);let et=D?"k-marker":N||M.strength===0?"k-ink3":M.strength===1||Q?"k-ink2":"k-ink";if(this.seed=bt(`edge-${M.a}-${M.z}`),this.drawArrow(tt,W.pts,D?2.6:M.strength===0?1.5:1.9,D?null:M.strength===0?[2,6]:M.strength===1?[9,7]:null,M.strength===2||D?"fill":"open",et,et.replace("k-","fh-")),M.back)this.drawArrow(tt,[...W.pts].reverse().slice(0,2),1.4,null,"open",et,et.replace("k-","fh-"));if(!M.size)continue;let ot=Zt(M.size,W.pts,Yt.filter((ft)=>ft!==W.pts));if(!ot)continue;let rt=this.el("g",{class:`elab${D?" lit":""}${N?" faint":""}`,"data-a":M.a,"data-b":M.z},Dt);if(ot.leader)this.R("k-ink3",this.rc.line(ot.leader[0][0],ot.leader[0][1],ot.leader[1][0],ot.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),rt);this.drawRows(rt,ot.r,M.size,D?"spine":"plain"),this.el("title",{},rt).textContent=M.flows.map((ft)=>ft.label).filter(Boolean).join("; ")}for(let M of this.B.callouts||[]){let W=lt(M.text,170,this.T.note),D=Math.max(...W.map((ft)=>ct(ft,this.T.note)))+24,Q=W.length*this.T.note.lh+18,N=null;if(M.link){let ft=Qt.find((Ct)=>Ct.a===M.link[0]&&Ct.z===M.link[1]||Ct.a===M.link[1]&&Ct.z===M.link[0]),gt=ft&&Zt({w:D,h:Q},_t.get(ft).pts,Yt);if(gt&&gt.leader)this.R("k-ink3",this.rc.line(gt.leader[0][0],gt.leader[0][1],gt.leader[1][0],gt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),Dt);N=gt&&gt.r}else{let ft=l[M.source]||(M.block===e?l[s.path[0]]:null);if(!ft)continue;N=Zt.around({w:D,h:Q},ft,Yt,B)}if(!N)continue;this.drawSticky(Dt,N,W,M.text);let tt=$t+(N.x-30)*nt,et=vt+(N.y-30)*nt,ot=Math.max(this.inBox.x+this.inBox.w,$t+(N.x+N.w+30)*nt),rt=Math.max(this.inBox.y+this.inBox.h,vt+(N.y+N.h+30)*nt);this.inBox={x:Math.min(this.inBox.x,tt),y:Math.min(this.inBox.y,et),w:0,h:0},this.inBox.w=ot-this.inBox.x,this.inBox.h=rt-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,tt)}}sibSize(t){let e=this.K[t],s=lt(e.name,200,this.T.member),n=lt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=bt(`note-${n}`);let o=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:bt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),o),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),o),this.text(o,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),o}contentsCard(t){let e=t.holds.map((a)=>{let i=lt(a.text,340,this.T.hold),l=a.note?lt(a.note,340,this.T.small):[];return{h:a,what:i,sub:l,height:i.length*this.T.hold.lh+l.length*this.T.small.lh+14}}),s=lt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((a,i)=>a+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let o=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),o),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let a=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,a+9,i.h.sealed);this.text(n,e.x+40,a+13,i.what,this.T.hold,"");let l=a+13+(i.what.length-1)*this.T.hold.lh;for(let d of i.sub)l+=this.T.small.lh,this.text(n,e.x+40,l,[d],this.T.small,"t-ink3");a+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((o)=>{if(o.dataset.a===e||o.dataset.b===e)o.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let l=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),l);let d=a.status!=="live",u=a.type==="actor",r=a.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=bt(`member-${e}`),r==="pool")for(let m of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+m,s.y-m,s.w,s.h,this.O({strokeWidth:1.2})),i);let c=this.memberPath(r,s),g=this.O({strokeWidth:2,...d||u?{strokeLineDash:[7,6]}:{}});if(r==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:c},i),this.R(u?"k-ink2":"k-ink",this.rc.path(c,g),i),r==="queue")for(let m of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*m,s.y,s.x+s.w*m,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(r==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(r==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(a.type==="store")this.storeGlyph(a.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(r,i,s.x+32,s.y+38,40,"k-ink2");let f=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,f,n.name,this.T.member,""),f+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,f,n.role,this.T.mrole,"t-ink2");if(d)this.pill(i,s.x+62,s.y+s.h-26,a.status,"warn");this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(m)=>{if(this.dragMoved)return;m.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(m)=>{if(m.key==="Enter")m.preventDefault(),m.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}, inside the process`},t);this.seed=bt(`heap-${e}`);let l=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),l),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(d)=>{if(this.dragMoved)return;d.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(d)=>{if(d.key==="Enter")d.preventDefault(),d.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${o.name}, in the same process`},t);this.seed=bt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),a),this.text(a,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(a,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),o.members.filter((l)=>this.items[l]&&this.items[l].type==="component").slice(0,5).forEach((l,d)=>this.glyph((this.shapeOf(l)||{}).shape||"module",a,s.x+26+d*40,s.y+s.h-22,26,"k-ink3")),a.addEventListener("click",(l)=>{if(this.dragMoved)return;l.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(l)=>{if(l.key==="Enter"||l.key===" ")l.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${o.name}`},t);this.seed=bt(`ghost-${e}`);let i=this.doodle(),l={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),a),i.person(a,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),a),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),a);else if(n.sil==="chip")this.outline("chip",a,{x:s.x,y:s.y,w:s.w,h:s.h-9},l);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,a,s,l);else if(this.outline("key",a,s,{...l,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(a,s.x+14,s.y+s.h/2,0.3);this.text(a,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),a.addEventListener("click",(d)=>{if(this.dragMoved)return;d.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(d)=>{if(d.key==="Enter"||d.key===" ")d.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,o=0,a=!this.o.dialog&&je();if(this.root.classList.toggle("printing",a),this.root.classList.toggle("inline-fit",this.fitInline()&&!a),!this.o.dialog&&!a&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),l=this.sizeOf(e,!1,!1,0);s=Math.min(t/l.w,i/l.h)<0.84;let d=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let u=this.sizeOf("wide",!0,!1,0);if(Math.min(t/u.w,i/u.h)<d)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1,0).w<d}if(!s&&!a&&this.fitInline()&&e==="wide"){let i=this.sizeOf("wide",!1,!1,0);if(t/i.w<0.84){for(let l=Math.max(1,i.cols)-1;l>=1;l--)if(o=l,t/this.sizeOf("wide",!1,!1,l).w>=0.84)break;if(t/this.sizeOf("wide",!1,!1,o).w<0.84)e="tall",o=0}}if(!s&&e==="tall")n=t/this.sizeOf("tall",!1,!1,0).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n,o)!==this.key)this.lay(e,s,n,o);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(a);if(cancelAnimationFrame(this.anim),this.setVB(a?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s,n=0){let o=this.fitInline()?this.frameW(s):0;return`${this.rev}|${t}|${hs}|${e}|${s}|${n}|${o}`}lay(t,e,s,n=0){this.key=this.layoutKey(t,e,s,n),this.st.layout=t,this.st.stack=s,this.st.cols=n,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s,n=0){let o=this.layoutKey(t,e,s,n);if(!this.full[o]){if(o!==this.key)this.lay(t,e,s,n);let a=this.margin(e,s);this.full[o]={w:this.G.ext.w+a*2,h:this.G.ext.h+a*2,cols:this.G.colX.length}}return this.full[o]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let d=this.st.shape&&this.inBox?null:this.extentBox(),u=d?d.w+e*2:this.inBox.w*1.06,r=d?d.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(u)} / ${Math.round(r)}`,this.canvas.style.height="auto";return}let s=this.wideInline()?this.extentBox():this.G.ext,n=s.w+e*2,o=s.h+e*2;this.canvas.style.aspectRatio="";let a=this.canvas.getBoundingClientRect().width,i=this.o.compact?a/n:Math.max(a/n,0.84),l=this.fitInline()&&(this.st.cols>0||this.st.layout==="tall")?1:1.25;this.canvas.style.height=`${Math.ceil(this.o.fill?this.maxH():this.fitInline()?Math.min(o*i,o*l):Math.min(this.maxH(),o*i,o*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,o=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-o/2,w:n,h:o}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,o=n?this.union([this.G.ext,n]):this.G.ext,a={x:o.x-s,y:o.y-s,w:o.w+s*2,h:o.h+s*2},i=Math.min(1.25,t.width/a.w,t.height/a.h);if(i>=0.84)return this.center(a,i);let l=this.st.layout==="tall",d=this.G.thesis,u=d.lines.length?{x:d.x,y:d.y,w:Math.max(...d.lines.map((k)=>ct(k,this.ty.thesis))),h:d.lines.length*this.ty.thesis.lh}:null,r=it(this.union([...Object.values(this.G.box),...this.G.frames.map((k)=>k.rect),...u?[u]:[]]),s),c=t.width/a.w>=0.84?a:r,g=l?Math.min(t.width/c.w,Math.max(0.84,t.height/a.h),1.25):0.84,f=t.width/g,m=t.height/g,p=n&&this.wideInline()&&u?this.union([n,u]):n;if(p&&(p.w+s*2>f||p.h+s*2>m))return this.fitAspect(it(p,s));let h=(k,S,L)=>L<S?(S+L)/2:Mt(k,S,L),b=a.w<=f?a.x+a.w/2-f/2:h(a.x+a.w/2-f/2,r.x+r.w-f,r.x);return{x:l&&!n?b:h(p?p.x+p.w/2-f/2:a.x,a.x,a.x+a.w-f),y:h(p?p.y+p.h/2-m/2:a.y,a.y,a.y+a.h-m),w:f,h:m}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let o=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(o,1.25));let a=18/this.ty.name.size;if(o>=a)return this.center(n,Math.min(o,1.25));let i=Math.min(1,Math.max(a,t.width/n.w,t.height/n.h)),l=t.width/i,d=t.height/i;return{x:n.w>l?n.x:n.x-(l-n.w)/2,y:n.h>d?n.y:n.y-(d-n.h)/2,w:l,h:d}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:o,w:a,h:i}=t;if(a/i>s){let l=a/s;o-=(l-i)/2,i=l}else{let l=i*s;n-=(l-a)/2,a=l}return{x:n,y:o,w:a,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,o=t.w*n,a=t.h*n,i=this.inBox,l=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-l<a*0.75?l:Mt(this.inAnchor.y-a*0.42,l,i.y+i.h*1.03-a),w:o,h:a}}setVB(t){if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let e=this.canvas.getBoundingClientRect().width;if(e)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/e)})`);let s=this.st.shape&&this.inBox?this.inBox:this.G.ext,n={fl:s.x<t.x-4,ft:s.y<t.y-4,fr:s.x+s.w>t.x+t.w+4,fb:s.y+s.h>t.y+t.h+4};for(let[o,a]of Object.entries(n))this.svg.style.setProperty(`--${o}`,a?o==="fl"||o==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(n).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),o=e||520,a=(l)=>l<0.5?4*l*l*l:1-Math.pow(-2*l+2,3)/2,i=(l)=>{let d=Math.min(1,(l-n)/o),u=a(d);if(this.setVB({x:s.x+(t.x-s.x)*u,y:s.y+(t.y-s.y)*u,w:s.w+(t.w-s.w)*u,h:s.h+(t.h-s.h)*u}),d<1)this.anim=requestAnimationFrame(i)};this.anim=requestAnimationFrame(i)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,l)=>{let d=this.canvas.getBoundingClientRect(),u=this.st.vb;return[u.x+(i-d.left)/d.width*u.w,u.y+(l-d.top)/d.height*u.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e)}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let l=this.canvas.getBoundingClientRect(),d=s.vb.w/l.width;if(e.size===1){let[u,r]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],c=i.clientX-u,g=i.clientY-r;if(Math.hypot(c,g)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)cancelAnimationFrame(this.anim),this.setVB({...s.vb,x:s.vb.x-c*d,y:s.vb.y-g*d})}else if(e.size===2&&s.pts.size===2){let[u,r]=[...e.values()],[c,g]=[...s.pts.values()],f=Math.hypot(c[0]-g[0],c[1]-g[1])/Math.max(Math.hypot(u[0]-r[0],u[1]-r[1]),1),m=(c[0]+g[0])/2,p=(c[1]+g[1])/2,h=s.vb.x+(m-l.left)*d,b=s.vb.y+(p-l.top)*d;this.dragMoved=!0,this.setVB({x:h-(h-s.vb.x)*f,y:b-(b-s.vb.y)*f,w:s.vb.w*f,h:s.vb.h*f})}});let o=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e)}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;i.preventDefault(),cancelAnimationFrame(this.anim);let l=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[d,u]=n(i.clientX,i.clientY),r=this.st.vb;this.setVB({x:d-(d-r.x)*l,y:u-(u-r.y)*l,w:r.w*l,h:r.h*l}),this.zoomed(d,u)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let a=(i)=>{let l=this.st.vb,d=l.x+l.w/2,u=l.y+l.h/2;this.animateTo({x:d-l.w*i/2,y:u-l.h*i/2,w:l.w*i,h:l.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let l=i.target.closest("button")&&i.target.closest("button").dataset.z;if(l==="open"){this.o.onOpen(this.view());return}if(l==="close"){this.o.onClose();return}if(!l||!this.st.vb)return;if(l==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else a(l==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([o,a])=>this.openable(o)&&t>=a.x&&t<=a.x+a.w&&e>=a.y&&e<=a.y+a.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G){if(this.wideInline())this.sizeCanvas(je());this.animateTo(this.home())}if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let o=!n&&t.block&&this.K[t.block]?t.block:null;if(o!==this.st.sel)this.st.sel=o,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape){if(this.wideInline())this.sizeCanvas(je());this.animateTo(this.home())}if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((o)=>({id:o.id,label:o.label,tone:this.pathTone(o),title:o.title})),n=(o,a)=>`<button type="button" class="smap-chip${o.tone?` ${o.tone}`:""}" data-s="${dt(o.id||"")}"${a==null?"":` aria-pressed="${a}"`}${o.title?` title="${dt(o.title)}"`:""}>${dt(o.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((o)=>n(o,String((o.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((o)=>n(o)).join("")}`,t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(o.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((o)=>o.addEventListener("click",()=>this.o.onOpen({story:o.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=dt(e?e.here():"Whole system"),o=s.map((a,i)=>`<button type="button" data-up="${i}">${dt(a)}</button>`);if(!this.st.shape)o.push(`<b>${n}</b>`);else{let a=dt(this.K[this.st.shape].name);if(o.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${a}</button>`:`<b>${a}</b>`),this.st.part)o.push(`<b>${dt(this.labelOf(this.st.part))}</b>`)}t.innerHTML=o.join(" › "),t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(a.dataset.up)e.up(Number(a.dataset.up));else if(a.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(u)=>`<ol>${u.map((r,c)=>`<li class="${r.risk?"risk":r.stop?"stop":""}"><span class="n">${c+1}</span>${dt(r.say)}${r.waitsFor?` (waits for step ${r.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let u=this.st.part?this.shapeOf(s):null,r=this.st.part?this.labelOf(s):this.K[s].name,c=this.st.part?u?u.role:"":this.K[s].role,g=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${dt(r)}</b>${c?` · ${dt(c)}`:""}${g?`. ${dt(g)}`:""}`;let f=this.o.nav&&this.o.nav.deeper(s);if(f)n+=` <button type="button" class="smap-deeper" data-down="${dt(s)}">${dt(f)} ›</button>`}else if(t)n=`<b>${dt(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((r)=>r.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let o=this.B.spine.steps,a=!s&&t?t.id:null,i=(u)=>u.label&&u.title&&u.label!==u.title?`${u.label}: ${u.title}`:u.title||u.label,l=this.B.paths.filter((u)=>u.steps.length&&u.id!==a).map((u)=>`<div class="smap-storyline" data-story="${dt(u.id)}">${u.tone?`<span class="smap-story-dot ${dt(u.tone)}"></span>`:""}<b>${dt(i(u))}</b> ${e(u.steps)}</div>`).join("");this.readout.innerHTML=`${n}${o.length?`<div class="smap-pathline"><b>${dt(this.B.spine.title)}</b> ${e(o)}</div>`:""}${l}`;let d=this.readout.querySelector(".smap-deeper");if(d)d.addEventListener("click",()=>this.o.nav.down(d.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await ae(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,o=t?".inside-art":".overview",a=(p)=>[...e.querySelectorAll(p.split(",").map((h)=>`${o} ${h.trim()}`).join(", "))],i=(p,h)=>{let b=p.getBoundingClientRect();return{x:b.x+h,y:b.y+h,w:b.width-2*h,h:b.height-2*h}},l=(p,h)=>p.w>0&&p.h>0&&h.w>0&&h.h>0&&p.x<h.x+h.w&&h.x<p.x+p.w&&p.y<h.y+h.h&&h.y<p.y+p.h,d=(p)=>Number(p.getAttribute("font-size"))*p.getScreenCTM().a,u=(p)=>Math.min(99,...a(p).filter((h)=>h.textContent.trim()).map(d)),r=t?[...a(".part > rect.paper, .part > rect.paper2").map((p)=>[`part "${this.labelOf(p.parentNode.dataset.part)}"`,i(p,1)]),...a(".ghostcard > rect.paper, .sibcard > rect.paper").map((p)=>[p.parentNode.getAttribute("aria-label"),i(p,1)]),...a(".in-title text, .in-tag").map((p)=>["the title",i(p,1)])]:[...a(".block").map((p)=>{let h=p.querySelector("rect.hit").getBoundingClientRect(),b=12*n;return[`block "${this.nameOf(p.dataset.block)}"`,{x:h.x+b,y:h.y+b,w:h.width-2*b,h:h.height-2*b}]}),...a(".thesis text, .lanes text").map((p)=>[`the title "${p.textContent.slice(0,24)}"`,i(p,1)])];for(let p of a(".bd, .bub"))r.push([p.classList.contains("bd")?"a badge":"a question badge",i(p,1)]);let c=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",g=[];for(let p of a(".note"))g.push({el:p,r:i(p,4),say:p.textContent.slice(0,32)});for(let p of a(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!p.textContent.trim())continue;g.push({el:p.closest(c.split(",").map((h)=>`${o} ${h.trim()}`).join(", ")),r:i(p,1),say:p.textContent.slice(0,32)})}let f=[];g.forEach((p,h)=>{for(let[b,k]of r)if(l(p.r,k))f.push(`label "${p.say}" overlaps ${b}`);for(let b=h+1;b<g.length;b++)if(g[b].el!==p.el&&l(p.r,g[b].r))f.push(`labels "${p.say}" and "${g[b].say}" overlap`)});let m=t?{note:u(".note text"),part:u(".part > text"),edge:u(".elab text:not(.t-paper)")}:{note:u(".note text"),step:u(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:u(".block > text")};return{clash:[...new Set(f)],font:m,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((f,m)=>[f,m])),n=(f)=>{for(let m=f;m&&m!==t;m=m.parentNode){let p=getComputedStyle(m);if(p.display==="none"||p.visibility==="hidden"||Number(p.opacity)<0.35)return!1}return!0},o=(f)=>{if(!f.startsWith("rgb"))return 0;let m=f.slice(f.indexOf("(")+1,f.indexOf(")")).split(",").map(Number);return m.length===4?m[3]:1},a=(f)=>{let m=f.getBoundingClientRect();return{x:m.x,y:m.y,w:m.width,h:m.height}},i=(f,m)=>Math.max(0,Math.min(f.x+f.w,m.x+m.w)-Math.max(f.x,m.x))*Math.max(0,Math.min(f.y+f.h,m.y+m.h)-Math.max(f.y,m.y)),l=a(t),d=(f)=>f.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||f.parentNode,u=e.filter((f)=>f.tagName==="text"&&f.textContent.trim()&&n(f)).map((f)=>({t:f,r:a(f),i:s.get(f),u:d(f)})).filter((f)=>f.r.w>1&&i(f.r,l)>0),r=e.filter((f)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(f.tagName)&&n(f)).map((f)=>{let m=getComputedStyle(f);return{e:f,r:a(f),i:s.get(f),fill:m.fill!=="none"&&!m.fill.startsWith("url(")&&o(m.fill)*Number(m.fillOpacity)>=0.6,stroke:m.stroke!=="none"&&o(m.stroke)*Number(m.strokeOpacity)>=0.3&&parseFloat(m.strokeWidth)>0.4}}).filter((f)=>f.fill||f.stroke),c=[];for(let f of u)for(let m of r){if(m.i<=f.i||f.u.contains(m.e))continue;let p=i(f.r,m.r);if(!p)continue;let h=f.t.textContent.slice(0,32);if(m.fill){if(p>6&&p/(f.r.w*f.r.h)>0.04)c.push(`a shape is drawn over "${h}"`);continue}let b=m.e.getScreenCTM().inverse(),k=0;for(let S=f.r.y+2;S<f.r.y+f.r.h-1;S+=2.5)for(let L=f.r.x+1;L<f.r.x+f.r.w-1;L+=2.5)if(m.e.isPointInStroke(new DOMPoint(L,S).matrixTransform(b)))k++;if(k>=3)c.push(`a line is drawn through "${h}"`)}let g=[...t.querySelectorAll(".note")].filter(n).map((f)=>[f.textContent.slice(0,32),a(f)]);for(let f of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(f)||getComputedStyle(f).fill!=="none")continue;let m=f.getTotalLength(),p=f.getScreenCTM();for(let[h,b]of g){let k=0;for(let S=0;S<=m;S+=4){let L=f.getPointAtLength(S).matrixTransform(p);if(L.x>b.x+2&&L.x<b.x+b.w-2&&L.y>b.y+2&&L.y<b.y+b.h-2)k++}if(k>=3)c.push(`an arrow runs under the sticky note "${h}"`)}}return[...new Set(c)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==$n(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),o=n.getTotalLength(),a=[];for(let i=0;i<=o;i+=3)a.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:a}}),e=[];return t.forEach((s,n)=>{for(let o of t.slice(n+1))if(s.pts.filter((i)=>o.pts.some((l)=>Math.hypot(i.x-l.x,i.y-l.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,o.n)} and ${Math.max(s.n,o.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(o)=>o.getClientRects().length&&!o.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((o)=>o.textContent.trim()&&t(o)).map((o)=>[o,it(this.boxOf(o),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((o)=>[o,it(this.boxOf(o.querySelector("rect.hit")),-10)]),n=[];for(let o of this.svg.querySelectorAll(".overview .lead")){if(!t(o))continue;let a=o.parentNode,i=o.querySelector("path"),l=i.getTotalLength(),d=[];for(let c=0;c<=l;c+=2)d.push(i.getPointAtLength(c));let u=a.textContent.trim().slice(0,32),r=(c)=>d.filter((g)=>g.x>c.x&&g.x<c.x+c.w&&g.y>c.y&&g.y<c.y+c.h).length>=2;for(let[c,g]of s)if(r(g))n.push(`the leader to "${u}" runs through block "${this.nameOf(c.dataset.block)}"`);for(let[c,g]of e)if(!a.contains(c)&&!c.closest(".block")&&r(g))n.push(`the leader to "${u}" runs through "${c.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(a)=>a.left<t.left-2||a.right>t.right+2||!e&&(a.top<t.top-2||a.bottom>t.bottom+2);for(let a of this.svg.querySelectorAll(".overview .block"))if(n(a.getBoundingClientRect()))s.push(`block "${this.nameOf(a.dataset.block)}" is off screen when the map opens`);for(let a of this.svg.querySelectorAll(".overview > g > .frame"))if(n(a.getBoundingClientRect()))s.push(`group "${this.F[a.dataset.frame].label}" is off screen when the map opens`);let o=this.svg.querySelector(".overview .thesis");if(o&&n(o.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,l)=>s.push({view:t,rule:i,text:l}),o=!!this.st.shape,a=this.clashes(o);for(let i of a.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,l=o?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[d,u]of Object.entries(l))if(a.font[d]<u)n("font",`${d} text renders at ${a.font[d].toFixed(1)} px, want at least ${u}`)}if(o)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!o)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,o,a)=>{o(),await ae(2),e.push(...this.check(`${t}${n}`,a))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((o)=>o.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await ae(2),e}destroy(){this.gone=!0,We.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function ps(t,e,s){if(Tn(t),s.font!==!1&&s.skin!=="clean")Cn();let n=null,o=null,a=null,i=null,l=null,d=[],u,r=new Promise((b)=>{u=b}),c=(b)=>{if(s.onState)s.onState(b)},g=()=>{if(a&&a.open)a.close()},f=async(b)=>{if(!a)a=document.createElement("dialog"),a.className="smap-dialog",a.addEventListener("cancel",(k)=>{if(k.preventDefault(),!o.escape())g()}),t.append(a);if(a.setAttribute("aria-label",i.thesis),!a.open)a.showModal();if(!o)o=new De(a,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:b,onState:(k)=>{if(n.mode)n.want=k;c(k)},onOpen:()=>{},onClose:g});else o.refresh(),o.show(b);return await o.ready,o},m=(b,k)=>{let S=JSON.stringify(b);if(S===l){if(k)h.show(k);return}if(l=S,d=Fe(b,{derived:s.derived}),d.length){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();n=null,o=null,a=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${d.length===1?"a problem":`${d.length} problems`} to fix</b><ul>${d.map((L)=>`<li>${dt(L)}</li>`).join("")}</ul></div></div>`,u();return}if(i=An(b),!n)t.replaceChildren(),n=new De(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:c,onOpen:(L)=>{f(L)},onClose:g}),n.ready.then(u);else n.setModel(i,k);if(o)o.setModel(i,k)},h={get problems(){return d},ready:r,update:m,show(b){if(a&&a.open)o.show(b);else if(n)n.show(b)},async reset(){if(g(),n)await n.reset()},audit:async(b={})=>{if(await r,d.length)return d.map((L)=>({view:"home",rule:"valid",text:L}));let k=n;k.root.classList.add("still"),await ae(2);let S=k.check("home",{home:!0,fit:!0});if(b.all){if(!k.o.compact)S.push(...await k.walk(""));else{let L=await f({});L.root.classList.add("still"),await L.reset(),S.push(...L.check("dialog home",{home:!0,fit:L.st.layout==="tall"}),...await L.walk("dialog ")),L.root.classList.remove("still"),g()}if(await k.reset(),fe=!0,k.refresh(),await ae(2),k.o.compact)S.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else S.push(...k.check("print",{}));fe=!1,k.refresh(),await ae(2)}return k.root.classList.remove("still"),S},destroy(){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=h,m(e),h}var us=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),fs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),ms=new Set(["memory","disk","bucket","keys","pages"]),gs=new Set(["sync","async","copy","control"]),zn=new Set(["live","planned","retired"]),jn=new Set(["zone","machine","process"]),Re=new Set(["store","log"]),Hn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var qt=(t)=>t.nodes||[];function Ie(t){let e={},s={},n={},o=(i,l,d)=>{for(let u of i)e[u.id]=u,s[u.id]=l,n[u.id]=d,o(qt(u),u.id,d+1)};return o(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let l=[];for(let d=i;d!=null;d=s[d])l.unshift(d);return l}}}function Pn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let r of["name","title"])if(typeof t[r]!=="string"||!t[r].trim())e.push(`"${r}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(r,c)=>{if(typeof r!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(r))e.push(`${c}: id "${r}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[r])e.push(`id "${r}" is used by a ${s[r]} and a ${c}; ids are unique across the doc`);else s[r]=c};for(let r of t.groups||[])n(r.id,"group");let o=(r)=>{for(let c of r){n(c.id,"node");let g=`node "${c.id}"`;if(!c.name)e.push(`${g}: "name" is required`);if(!c.role)e.push(`${g}: "role" is required`);if(!us.has(c.kind))e.push(`${g}: "kind" is "${c.kind}", not one of ${[...us].join(", ")}`);if(c.shape!=null&&!fs.has(c.shape))e.push(`${g}: "shape" is "${c.shape}", not one of ${[...fs].join(", ")}`);if(c.status!=null&&!zn.has(c.status))e.push(`${g}: "status" is "${c.status}", not live, planned or retired`);if(Re.has(c.kind)&&!ms.has(c.medium))e.push(`${g}: a ${c.kind} node needs "medium", one of ${[...ms].join(", ")}`);if(!Re.has(c.kind)){for(let f of["medium","tag","holds"])if(c[f]!=null)e.push(`${g}: only store and log nodes take "${f}"`)}if(c.shape==="store"&&!Re.has(c.kind))e.push(`${g}: the store shape belongs to store and log nodes`);o(qt(c))}};o(t.nodes);for(let r of t.stories||[])n(r.id,"story");let{node:a}=Ie(t),i=Object.fromEntries((t.groups||[]).map((r)=>[r.id,r]));for(let r of t.groups||[]){if(!jn.has(r.kind||"zone"))e.push(`group "${r.id}": "kind" is "${r.kind}", not zone, machine or process`);if((r.kind||"zone")==="process"&&(!i[r.in]||i[r.in].kind!=="machine"))e.push(`group "${r.id}": a process group needs "in" naming a machine group`);if((r.kind||"zone")!=="process"&&r.in!=null)e.push(`group "${r.id}": only a process group takes "in"`)}for(let r of Object.values(a))if(r.group!=null&&!i[r.group])e.push(`node "${r.id}": "group" names "${r.group}", which is not a group`);let l=(r,c)=>{if(!a[c])e.push(`${r} names "${c}", which is not a node`)};(t.edges||[]).forEach((r,c)=>{if(l(`edge ${c+1} "from"`,r.from),l(`edge ${c+1} "to"`,r.to),r.from===r.to)e.push(`edge ${c+1} joins "${r.from}" to itself`);if(r.kind!=null&&!gs.has(r.kind))e.push(`edge ${c+1}: "kind" is "${r.kind}", not one of ${[...gs].join(", ")}`)});let d=(r,c)=>c.forEach((g,f)=>{if(l(`${r} step ${f+1} "from"`,g.from),l(`${r} step ${f+1} "to"`,g.to),!g.say)e.push(`${r} step ${f+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');d("path",t.path.steps||[]),(t.path.steps||[]).forEach((r,c)=>{if(r.waitsFor!=null&&!(Number.isInteger(r.waitsFor)&&r.waitsFor>=1&&r.waitsFor<=c))e.push(`path step ${c+1}: "waitsFor" is ${r.waitsFor}, which is not an earlier step`)})}let u=new Set;for(let r of t.stories||[]){if(!r.label)e.push(`story "${r.id}": "label" is required`);else if(u.has(r.label))e.push(`story label "${r.label}" is used twice`);if(u.add(r.label),r.tone!=null&&!["ok","fail","pending"].includes(r.tone))e.push(`story "${r.id}": "tone" is "${r.tone}", not ok, fail or pending`);d(`story "${r.id}"`,r.steps||[]),(r.steps||[]).forEach((c,g)=>{if(c.mark!=null&&!["risk","stop"].includes(c.mark))e.push(`story "${r.id}" step ${g+1}: "mark" is "${c.mark}", not risk or stop`);if(c.waitsFor!=null)e.push(`story "${r.id}" step ${g+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((r,c)=>{if(r.on==null===(r.edge==null))e.push(`note ${c+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(r.on!=null)l(`note ${c+1} "on"`,r.on);if(r.edge!=null&&!(t.edges||[]).some((g)=>g.from===r.edge.from&&g.to===r.edge.to||g.from===r.edge.to&&g.to===r.edge.from))e.push(`note ${c+1}: no edge joins "${r.edge.from}" and "${r.edge.to}"`)}),t.start&&t.start.node!=null)l('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((r)=>r.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Ne(t,e){let s=Ie(t),n=e==null?t.nodes:qt(s.node[e]),o=e==null?[]:s.chain(e),a={},i={};for(let w of n){a[w.id]=w.id,i[w.id]=w.id;for(let x of qt(w))a[x.id]=x.id,i[x.id]=w.id}let l={},d=(w)=>{if(Object.hasOwn(a,w))return[a[w],!1];let x=s.chain(w);if(o.every((T,z)=>x[z]===T))return[x.length>o.length+1?a[x[o.length+1]]:null,!1];let $=0;while($<x.length&&x[$]===o[$])$+=1;return[$===x.length?null:x[$],!0]},u=(w,x)=>{let[$,T]=d(w),[z,F]=d(x);if($==null||z==null||T&&F)return null;for(let[H,_]of[[$,T],[z,F]])if(_)l[H]=!0,i[H]=H;if(i[$]===i[z]&&$===i[$]!==(z===i[z]))$=$===i[$]?z:$,z=$;return[$,z]},r=[],c=new Set;for(let w of t.edges||[]){let x=u(w.from,w.to);if(!x||x[0]===x[1])continue;let $=w.kind||"sync",T=`${x[0]}|${x[1]}|${$}`;if(c.has(T))continue;c.add(T),r.push({from:x[0],to:x[1],...w.label?{label:w.label}:{},style:$})}let g=(w,x)=>{let $=[],T=[],z=null;return w.forEach((F)=>{let H=u(F.from,F.to);if(!H){z=null,T.push(null);return}let _=i[H[0]]===i[H[1]]?i[H[0]]:null;if(_&&z&&z.box===_){z.n+=1,Object.assign(z.step,{from:_,to:_,say:`${z.say} (and ${z.n-1} more)`}),T.push($.length);return}let G={from:H[0],to:H[1],say:F.say,...x(F)};$.push(G),T.push($.length),z=_?{box:_,step:G,say:F.say,n:1}:null}),{out:$,at:T}},f=t.path&&g(t.path.steps||[],()=>({}));if(f)f.out.forEach((w,x)=>{let $=t.path.steps.find((z,F)=>f.at[F]===x+1&&z.waitsFor!=null),T=$&&f.at[$.waitsFor-1];if(T&&T<=x&&i[w.from]!==i[w.to])w.waitsFor=T});let m=(t.stories||[]).map((w)=>({st:w,w:g(w.steps||[],(x)=>x.mark?{mark:x.mark}:{})})).filter((w)=>w.w.out.length),p=(w)=>{let x=qt(w),$={id:w.id,kind:w.kind,name:w.name,role:w.role};if(w.group&&!l[w.id])$.group=w.group;if(Re.has(w.kind)){if($.medium=w.medium,w.tag)$.tag=w.tag;if(w.holds)$.contents=w.holds}for(let T of["about","critical","status","badges","lane"])if(w[T]!=null)$[T]=w[T];if(x.length)$.parts=x.map(h);return $},h=(w)=>{let x=w.shape||Hn[w.kind],$={id:w.id,shape:x,name:w.name,role:w.role};if(x==="store"){if($.medium=w.medium,w.tag)$.tag=w.tag}for(let T of["about","status","badges"])if(w[T]!=null)$[T]=w[T];return $},b=(w)=>{let x=s.node[w];return{id:w,kind:"external",name:x.name,role:x.role,...x.about?{about:x.about}:{},...x.status?{status:x.status}:{}}},k=[...n.map(p),...Object.keys(l).map(b)],S=new Set(k.map((w)=>w.group).filter(Boolean));for(let w of t.groups||[])if(S.has(w.id)&&w.kind==="process")S.add(w.in);let L=(t.groups||[]).filter((w)=>S.has(w.id)).map((w)=>({id:w.id,label:w.label,kind:w.kind||"zone",...w.in?{in:w.in}:{}})),A=[];for(let w of t.notes||[]){if(w.on!=null){if(a[w.on]===w.on)A.push({on:w.on,text:w.text});continue}let x=u(w.edge.from,w.edge.to);if(x&&x[0]!==x[1]&&r.some(($)=>$.from===x[0]&&$.to===x[1]||$.from===x[1]&&$.to===x[0]))A.push({link:{from:x[0],to:x[1]},text:w.text})}let C=e==null?null:s.node[e],B={title:C?C.claim||`${C.name}: ${C.role}`:t.title,blocks:k};if(L.length)B.groups=L;if(r.length)B.links=r;if(f&&f.out.length)B.path={title:t.path.title,steps:f.out};if(m.length)B.stories=m.map(({st:w,w:x})=>({id:w.id,label:w.label,...w.title?{title:w.title}:{},...w.tone?{tone:w.tone}:{},steps:x.out}));if(A.length)B.notes=A;if(t.lanes)B.lanes=t.lanes;return B}var Wn=String.raw`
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
`,Dn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Fn=()=>`<div class="arch-key" aria-label="Key">${Dn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Nn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),In=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Wn,(s?e:document.head).append(n)};function bs(t,e,s={}){In(t);let n=e,o=null,a=[],i=null,l=s.state||{},d=l.focus??null,u=document.createElement("div");u.className="arch",t.replaceChildren(u);let r=(m)=>{if(s.onState)s.onState({...d!=null?{focus:d}:{},...m})},c=(m,p)=>{d=m,i.update(Ne(n,d),p||{}),r(p||{})},g={trail:()=>d==null?[]:[n.name,...o.chain(d).slice(0,-1).map((m)=>o.node[m].name)],here:()=>d==null?n.name:o.node[d].name,up:(m)=>{let p=o.chain(d),h=m===0?null:p[m-1];c(h,{block:p[m]})},deeper:(m)=>{let p=o.node[m];if(!p)return null;let h=d==null?o.depth[m]===1:o.parent[m]===d,b=d==null?o.depth[m]===2:o.parent[o.parent[m]]===d;if(h&&qt(p).some((k)=>qt(k).length))return`Zoom into ${p.name}`;if(b&&qt(p).length)return`Zoom into ${p.name}`;if(!h&&!b)return`Go to ${p.name}`;return null},down:(m)=>{let p=d==null?o.depth[m]===1:o.parent[m]===d,h=d==null?o.depth[m]===2:o.parent[o.parent[m]]===d;if(p)c(m,{});else if(h)c(o.parent[m],{block:m});else c(o.parent[m],{block:m})}},f=()=>{if(a=Pn(n),a.length){if(i)i.destroy(),i=null;u.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${a.length===1?"a problem":`${a.length} problems`} to fix</b><ul>${a.map((b)=>`<li>${Nn(b)}</li>`).join("")}</ul></div>`;return}if(o=Ie(n),d!=null&&!o.node[d])d=null;let m=Ne(n,d),p=Fe(m,{derived:!0});if(p.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${p.join("; ")}`);if(i){i.update(m);return}u.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Fn()}`;let h={story:l.story,block:l.block,part:l.part};if(!s.state&&n.start){if(n.start.story)h.story=n.start.story;if(n.start.node){let b=o.parent[n.start.node];if(d=b==null?null:o.parent[b],h.block=b==null?n.start.node:b,b!=null)h.part=n.start.node}}i=ps(u.querySelector(".arch-map"),Ne(n,d),{skin:"clean",nav:g,derived:!0,fill:s.fill,compact:s.compact,state:h,onState:r})};return f(),{get problems(){return a},get ready(){return i?i.ready:Promise.resolve()},update(m){n=m,f()},show(m){if(!i)return;let p=m.focus??null;if(p!==d)c(p,m);else i.show(m)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var _n={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Gn=/(^|\.)slack\.com$/i,qn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,ws=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function y(t){return String(t??"").replace(/[&<>"']/g,(e)=>_n[e])}function Bt(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function me(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function wt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function At(t){let e=wt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Vt(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let o=Math.floor(s/60),a=s%60;return a?`${o}h ${a}m`:`${o}h`}function St(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!Gn.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function ie(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(qn.test(e))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function xs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60,a=String(o).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${a}`;return`${n}:${a}`}function Jt(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function st(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function _e(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ks(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let l=_e(i);if(l)n.set(l,i)}let o=new Set,a=t.firstChild;for(let i of Array.from(e.childNodes)){let l=_e(i),d=l?n.get(l)??null:a,r=d!==null&&!o.has(d)&&d.nodeType===i.nodeType&&d.nodeName===i.nodeName&&(Boolean(l)||!_e(d))?d:i.cloneNode(!0);if(r!==a)t.insertBefore(r,a);if(o.add(r),r.nodeType===3){if(r.textContent!==i.textContent)r.textContent=i.textContent}else if(r.nodeType===1){let c=r,g=i,f=c.tagName==="DETAILS",m=c.tagName==="INPUT"||c.tagName==="TEXTAREA";for(let p of Array.from(c.attributes)){if(f&&p.name==="open")continue;if(m&&(p.name==="value"||p.name==="checked"))continue;if(!g.hasAttribute(p.name))c.removeAttribute(p.name)}for(let p of Array.from(g.attributes)){if(f&&p.name==="open")continue;if(m&&(p.name==="value"||p.name==="checked"))continue;if(c.getAttribute(p.name)!==p.value)c.setAttribute(p.name,p.value)}if(!c.hasAttribute("data-preserve")&&!m)ks(c,g)}a=r.nextSibling}for(let i of s)if(!o.has(i))i.remove()}function ys(t,e){let s=document.createElement("template");s.innerHTML=e,ks(t,s.content)}var Vn=`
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
`.trim();var Qn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Te(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function mt(t,e,s=""){let n=St(t);if(!n)return`<span${s?` class="${y(s)}"`:""}>${y(e)}</span>`;return`<button type="button" class="cc-link${s?` ${y(s)}`:""}" data-cc-open="${y(n)}">${y(e)}</button>`}function Z(t){let e=[],s=(o)=>{return e.push(o),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(o,a)=>s(`<code>${y(a)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(o,a,i)=>{let l=a.startsWith("https://")||a.startsWith("#/")?a:`#/item/${encodeURIComponent(a)}`;return s(mt(l,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(o,a,i)=>s(mt(a,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(o,a)=>s(mt(a,Te(a)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(o,a,i)=>s(mt(i,a))).replace(Qn,(o)=>s(mt(o,Te(o))));return n=y(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(o,a)=>e[Number(a)]??"")}function Ss(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function Ge(t,e){let s=t.map((o)=>`<th scope="col">${Z(o)}</th>`).join(""),n=e.map((o)=>{let a=Array.isArray(o)?o:o.cells,i=!Array.isArray(o)&&o.tone?` class="cc-row-tone tone-${y(o.tone)}"`:"",l=a.map((d)=>{if(typeof d==="string")return`<td>${Z(d)}</td>`;return`<td${d.tone?` class="cc-cell-tone tone-${y(d.tone)}"`:""}>${Z(d.text)}</td>`}).join("");return`<tr${i}>${l}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function ht(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let o=e[n];if(!o.trim()){n++;continue}if(o.match(/^\s*```([^\s]*)/)){let d=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))d.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${y(d.join(`
`))}</code></pre>`);continue}let i=o.match(/^(#{1,4})\s+(.+)/);if(i){let d=Math.min(6,i[1].length+2);s.push(`<h${d} class="cc-md-h">${Z(i[2])}</h${d}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(o)){s.push("<hr>"),n++;continue}if(o.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let d=Ss(o),u=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())u.push(Ss(e[n])),n++;s.push(Ge(d,u));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(o)){let d=/^\s*\d+\./.test(o),u=[];while(n<e.length&&(d?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let r=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(c,g)=>g.toLowerCase()==="x"?"✓ ":"○ ");u.push(`<li>${Z(r)}</li>`),n++}s.push(`<${d?"ol":"ul"} class="cc-list">${u.join("")}</${d?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(o)){let d=[];while(n<e.length&&/^\s*>/.test(e[n]))d.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${Z(d.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let l=[o];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))l.push(e[n]),n++;s.push(`<p>${Z(l.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var re=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Ls=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Zn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function te(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),o=n==="json"||n==="jsonc",a="",i=0;for(let d of s.matchAll(Zn)){let u=d.index??0;if(u>i)a+=y(s.slice(i,u));let r=d[0];if(r.startsWith("//")||r.startsWith("#")||r.startsWith("--"))a+=`<span class="tok-com">${y(r)}</span>`;else if(r[0]==='"'||r[0]==="'"||r[0]==="`")a+=`<span class="tok-str">${y(r)}</span>`;else if(/^\d/.test(r))a+=`<span class="tok-num">${y(r)}</span>`;else if(!o&&(Ls.has(r)||Ls.has(r.toUpperCase())&&n==="sql"))a+=`<span class="tok-kw">${y(r)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(r)&&!o)a+=`<span class="tok-type">${y(r)}</span>`;else a+=y(r);i=u+r.length}if(i<s.length)a+=y(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${y(e)}</span></div>`:""}<pre class="cc-code"><code>${a}</code></pre></div>`}function Yn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((c)=>({x:c.x,y:Number(c.y)||0,series:c.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",o=n==="area"?"area":n==="line"?"line":"bar",a=e.encoding??{},i=String(a.x?.field??"x"),l=String(a.y?.field??"y"),d=a.color?.field?String(a.color.field):void 0,r=(e.data?.values??[]).map((c)=>({x:typeof c[i]==="number"?c[i]:String(c[i]??""),y:Number(c[l])||0,series:d?String(c[d]??""):void 0}));return{chartType:o,data:r,xLabel:typeof a.x?.title==="string"?a.x.title:void 0,yLabel:typeof a.y?.title==="string"?a.y.title:void 0}}function Es(t){let{chartType:e,data:s,xLabel:n,yLabel:o}=Yn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let a=Array.from(new Set(s.map((w)=>w.series??"value"))),i=Array.from(new Set(s.map((w)=>String(w.x)))),l=Math.max(1,...s.map((w)=>w.y)),d=Math.pow(10,Math.floor(Math.log10(l)))/2,u=Math.ceil(l/d)*d,r=560,c=240,g=48,f=18,m=a.length>1?30:16,p=n?44:30,h=r-g-f,b=c-m-p,k=[];for(let w=0;w<=4;w++){let x=u*w/4,$=m+b-x/u*b;k.push(`<line x1="${g}" y1="${$}" x2="${r-f}" y2="${$}" stroke="#ecefe9"/><text x="${g-8}" y="${$+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(x)?x:x.toFixed(1)}</text>`)}let S=[],L=[],A=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let w=h/i.length,x=Math.min(w*0.72,64*a.length),$=Math.max(6,x/a.length-2);i.forEach((T,z)=>{let F=g+z*w+w/2;if(z%A===0){let H=T.length>12?`${T.slice(0,11)}…`:T;L.push(`<text x="${F}" y="${c-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(H)}</text>`)}a.forEach((H,_)=>{let G=s.find((Lt)=>String(Lt.x)===T&&(Lt.series??"value")===H);if(!G)return;let U=Math.max(0,G.y)/u*b,P=F-x/2+_*($+2),X=m+b-U,xt=re[_%re.length];S.push(`<rect x="${P}" y="${X}" width="${$}" height="${U}" rx="3" fill="${xt}"><title>${y(`${T}: ${G.y}`)}</title></rect>`)})})}else{let w=(x)=>i.length===1?g+h/2:g+x/(i.length-1)*h;i.forEach((x,$)=>{if($%A===0||$===i.length-1){let T=x.length>12?`${x.slice(0,11)}…`:x;L.push(`<text x="${w($)}" y="${c-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(T)}</text>`)}}),a.forEach((x,$)=>{let T=re[$%re.length],z=i.map((H,_)=>{let G=s.find((U)=>String(U.x)===H&&(U.series??"value")===x);return G?{x:w(_),y:m+b-Math.max(0,G.y)/u*b,cat:H,val:G.y}:null}).filter((H)=>H!==null);if(!z.length)return;let F=z.map((H,_)=>`${_===0?"M":"L"}${H.x},${H.y}`).join(" ");if(e==="area"){let H=m+b,_=`${F} L${z[z.length-1].x},${H} L${z[0].x},${H} Z`;S.push(`<path d="${_}" fill="${T}" fill-opacity="0.14"/>`)}S.push(`<path d="${F}" fill="none" stroke="${T}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let H of z)S.push(`<circle cx="${H.x}" cy="${H.y}" r="3.2" fill="${T}"><title>${y(`${H.cat}: ${H.val}`)}</title></circle>`)})}let C=a.length>1?a.map((w,x)=>`<rect x="${g+x*110}" y="8" width="10" height="10" rx="2" fill="${re[x%re.length]}"/><text x="${g+x*110+14}" y="17" font-size="10.5" fill="#424e46">${y(w)}</text>`).join(""):"",B=(n?`<text x="${g+h/2}" y="${c-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${y(n)}</text>`:"")+(o?`<text x="12" y="${m+b/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${m+b/2})">${y(o)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${r} ${c}" role="img" aria-label="Chart">${C}${k.join("")}<line x1="${g}" y1="${m+b}" x2="${r-f}" y2="${m+b}" stroke="#cfd8d1"/>${S.join("")}${L.join("")}${B}</svg>`}function qe(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?ie(t.poster):null,o=n?"metadata":"auto",a=t.chapters?.length?[...t.chapters].sort((d,u)=>d.at-u.at):[],i=a.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${y(e)}">${a.map((d,u)=>`<button type="button" class="cc-chapter${u===0?" on":""}" data-cc-seek="${y(e)}" data-cc-at="${y(d.at)}" aria-pressed="${u===0?"true":"false"}"><time>${y(xs(d.at))}</time><span>${y(d.label)}</span></button>`).join("")}</nav>`:"",l=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${y(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${o}" src="${y(s)}"${n?` poster="${y(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${y(t.alt)}"`:""} data-key="vid-${y(e)}" data-cc-video="${y(e)}" data-preserve></video></div>${i}${l}</figure>`}function ce(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${y(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${y(s)}" data-cc-zoom-alt="${y(t.alt)}"${t.caption?` data-cc-zoom-caption="${y(t.caption)}"`:""} aria-label="Inspect image: ${y(t.alt)}"><img class="cc-image" src="${y(s)}" alt="${y(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function Rs(t,e){return qe(t,e)}function Ts(t,e){return ce(t,e)}function Bs(t){return`<div class="cc-prose">${ht(t.text)}</div>`}function As(t,e,s){if("beats"in t){if(!t.beats.length)return"";let o=Math.min(Math.max(0,s),t.beats.length-1),a=t.beats[o],i=t.beats.map((u,r)=>`<button type="button" class="cc-step-btn${r===o?" on":r<o?" seen":""}" data-cc-step="${y(e)}" data-index="${r}" aria-current="${r===o?"step":"false"}"><span class="cc-step-n">${r+1}</span><span>${y(u.label)}</span></button>`).join(""),l=o>0?`<button type="button" class="cc-btn ghost" data-cc-step="${y(e)}" data-index="${o-1}">‹ Back</button>`:"<span></span>",d=o<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${y(e)}" data-index="${o+1}">Next: ${y(t.beats[o+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${y(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${ht(a.text)}</div></div><div class="cc-step-foot">${l}${d}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${y(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((o)=>`<blockquote class="cc-quote">${Z(o)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${Z(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${Z(t.matters)}</p></div>${n}</div>`}function Os(t){let e=y(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${y(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${ht(t.text)}</div></div>`}function zs(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${y(t.title||"Risk to weigh")}</strong><div class="cc-prose">${ht(t.text)}</div></div></div>`}function js(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?te(s.code,s.language??""):"",o=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let l=i.match(/^([+-])\s+/);return`<li class="${l?l[1]==="+"?"plus":"minus":""}">${Z(l?i.slice(l[0].length):i)}</li>`}).join("")}</ul>`:"",a=s.consequence?`<p class="cc-compare-text">${Z(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${y(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${a}${n}${o}</article>`}).join("")}</div>`}function Cs(t,e,s,n){let o=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${o}"><span class="cc-eyebrow">${y(e)}</span><div class="cc-prose">${ht(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${o}"><span class="cc-eyebrow">${y(t.label??e)}</span>${ce(t,s)}</div>`}function Hs(t,e="ba"){let s=`<div class="cc-ba">${Cs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${Cs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${Z(t.caption)}</figcaption></figure>`}function Ps(t){return Ge(t.columns,t.rows)}function Ws(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,o)=>{let a=n.label===t.recommended,i=a?'<span class="cc-rec">Recommended</span>':"",l=n.detail?`<span class="cc-opt-detail">${Z(n.detail)}</span>`:"",d=n.cost?`<span class="cc-opt-cost">${Z(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${a?" recommended":""}" data-cc-answer="${y(t.card)}" data-cc-label="${y(n.label)}" data-key-idx="${o+1}"><span class="cc-choice-top"><strong>${y(n.label)}</strong><kbd>${o+1}</kbd></span>${i}${l}${d}</button>`;return`<div class="cc-choice static${a?" recommended":""}"><span class="cc-choice-top"><strong>${y(n.label)}</strong></span>${i}${l}${d}</div>`}).join("")}</div>`}function Ds(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((a)=>{let i=st(a.state),l=a.state==="skipped"||a.state==="stopped"?" inactive":"",d=a.label?`<strong class="cc-status-item-label">${Z(a.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${l}" data-state="${y(a.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${y(a.state)}</span><div class="cc-status-item-body">${d}<span>${Z(a.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=st(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${y(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${y(e)}</strong><span>${Z(t.text??"")}</span></p>`}var Xn=8,Fs=3;function ge(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Ns(t){return t.toLowerCase()==="skipped"}function Is(t){return ge(t)||Ns(t)}function _s(t){return st(t)==="good"||Is(t)}function Jn(t){return wt(t.finished)??wt(t.started)??wt(t.queued)}function be(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ve(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${At(t)}`}function Gs(t,e){let n=2*Math.PI*20,o=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${y(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${o.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function le(t,e,s,n,o,a){let i=st(t.state),l=wt(t.queued),d=wt(t.started),u=wt(t.finished),r=i==="working",c=_s(t.state),g=d??(c?u??l??e:l??e),f=u??(r?n:d??g),m=Math.max(e,Math.min(e+s,g)),p=Math.max(m,Math.min(e+s,f)),h=(m-e)/s*100,b=Math.max(2,(p-m)/s*100),k=Math.max(0,f-g),S=c?d!=null&&u!=null?Vt(Math.max(0,u-d)):"":d!=null?Vt(k):"queued",L="";if(l!=null&&d!=null&&d>l){let P=Math.max(e,l),X=(P-e)/s*100,xt=Math.max(1,(m-P)/s*100);L=`<span class="cc-task-qbar" style="left:${X.toFixed(2)}%;width:${xt.toFixed(2)}%" title="Queued ${y(Vt(d-l))}"></span>`}let A=St(t.href),C=A?`<button type="button" class="cc-link cc-task-title" data-cc-open="${y(A)}">${y(t.title)}</button>`:`<span class="cc-task-title">${y(t.title)}</span>`,B=o?`<span class="cc-task-role">${y(t.role)}</span>`:"",w=t.dollars!=null&&t.dollars>0?me(t.dollars):"",x=[S,w].filter(Boolean).join(" · "),$=x?`<span class="cc-task-mobile-meta">${y(x)}</span>`:"",T='<span class="cc-muted">—</span>';if(t.record){let P=St(t.record.url??t.record.href),X=t.record.kind?`<em class="cc-rec-kind">${y(t.record.kind)}</em>`:"";T=P?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${y(P)}">${X}<span>${y(t.record.title)}</span></button>`:`<span class="cc-task-rec">${X}<span>${y(t.record.title)}</span></span>`}let z=t.reason||t.progress,F=z?`<div class="cc-task-note tone-${i}">${y(z)}</div>`:"",H=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${y(t.id)}"><summary>${Bt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((P)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${y(P.role)}</strong><span>${y(P.reason??P.status)}</span></li>`).join("")}</ul></details>`:"",_=(P)=>a?Ve(P):At(P),G=d!=null?u!=null?a&&be(d)===be(u)?`${Ve(d)}–${At(u)}`:`${_(d)}–${_(u)}`:c?_(d):`${_(d)}–now`:!c&&l!=null?`queued ${_(l)}`:"",U=G&&S?`${G} (${S})`:G||S;return`<div class="cc-task-row" data-key="task-${y(t.id)}" data-state="${y(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${C}
      </div>
      <div class="cc-task-sub">
        ${B}
        <span class="cc-state-pill tone-${i}">${y(t.state)}</span>
        ${$}
      </div>
      ${F}
      ${H}
    </div>
    <div class="cc-task-bar-col"${U?` title="${y(U)}"`:""}>
      <div class="cc-task-track">
        ${L}
        <span class="cc-task-bar tone-${i}${r?" live":""}" style="left:${h.toFixed(2)}%;width:${b.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${y(S)}</span>
    </div>
    <div class="cc-task-cost">${y(w)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${T}</div>
  </div>`}function to(t){let e=t.filter((g)=>st(g.state)==="good").length,s=t.filter((g)=>st(g.state)==="working").length,n=t.filter((g)=>st(g.state)==="todo").length,o=t.filter((g)=>st(g.state)==="warn").length,a=t.filter((g)=>g.state==="blocked").length,i=t.filter((g)=>g.state==="failed").length,l=t.filter((g)=>Ns(g.state)).length,d=t.filter((g)=>ge(g.state)).length,u=t.length-d-l,r=[];if(s)r.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)r.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(o)r.push(`<span class="cc-stat tone-warn"><strong>${o}</strong><small>waiting</small></span>`);if(a)r.push(`<span class="cc-stat tone-bad"><strong>${a}</strong><small>blocked</small></span>`);if(i)r.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(l)r.push(`<span class="cc-stat tone-plain"><strong>${l}</strong><small>skipped</small></span>`);if(d)r.push(`<span class="cc-stat tone-plain"><strong>${d}</strong><small>stopped</small></span>`);let c=t.map((g)=>{let f=st(g.state),m=Is(g.state)?" inactive":"",p=St(g.href),h=p?mt(p,g.title,"cc-link"):`<span class="cc-checklist-title">${Z(g.title)}</span>`,b=g.role?`<span class="cc-role">${y(g.role)}</span>`:"",k=g.detail?`<p class="cc-checklist-detail">${Z(g.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${f}${m}" data-state="${y(g.state)}"><span class="cc-dot tone-${f}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${h}${b}</div>${k}</div><span class="cc-state-pill tone-${f}">${y(g.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${Gs(e,u)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${u}</strong><small>tasks done</small></span>
        ${r.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${c}</ul>
  </div>`}function qs(t,e,s){if(!e.length&&t.tasks?.length)return to(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((x)=>st(x.state)==="good").length,o=e.filter((x)=>st(x.state)==="working").length,a=e.filter((x)=>st(x.state)==="warn").length,i=e.filter((x)=>st(x.state)==="bad").length,l=e.filter((x)=>ge(x.state)).length,d=e.length-l,u=e.reduce((x,$)=>x+($.dollars??0),0),r=[],c=[];for(let x of e){let $=wt(x.queued),T=wt(x.started),z=wt(x.finished);if($!=null)r.push($);if(T!=null)r.push(T);if(z!=null)c.push(z);else if(st(x.state)==="working")c.push(s);else if(T!=null)c.push(T)}let g=r.length?Math.min(...r):s-60000,f=c.length?Math.max(...c):s,m=Math.max(60000,f-g),p=g+m,h=be(g)!==be(p),b=null,k=null,S=[0,0.333,0.666,1].map((x,$)=>{let T=g+m*x,z;if($===3&&o>0&&Math.abs(p-s)<5000)z="now";else if(h){let H=be(T);if(H!==b)b=H,z=Ve(T);else z=At(T)}else z=At(T);let F=z===k?"":z;return k=z,`<span>${y(F)}</span>`}),L=[`<span class="cc-stat"><strong>${y(me(u))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${y(Vt(p-g))}</strong><small>elapsed</small></span>`,o?`<span class="cc-stat tone-working"><strong>${o}</strong><small>working</small></span>`:"",a?`<span class="cc-stat tone-warn"><strong>${a}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",l?`<span class="cc-stat tone-plain"><strong>${l}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),A=Array.from(new Set(e.map((x)=>x.role))),C=(t.groupByRole??!0)&&A.length>1,B=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${S.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,w;if(e.length<=Xn)if(C)w=A.map((x)=>{let $=e.filter((H)=>H.role===x),T=$.filter((H)=>st(H.state)==="good").length,z=$.filter((H)=>!ge(H.state)).length,F=$.map((H)=>le(H,g,m,s,!1,h)).join("");return`<div class="cc-swimlane" data-key="lane-${y(x)}"><div class="cc-swimlane-head"><strong>${y(x)}</strong><span>${T}/${z} done</span></div>${F}</div>`}).join("");else w=e.map((x)=>le(x,g,m,s,!0,h)).join("");else{let x=[],$=[];for(let F of e)if(_s(F.state))$.push(F);else x.push(F);let T="";if(x.length)if(C)T=A.filter((F)=>x.some((H)=>H.role===F)).map((F)=>{let H=e.filter((P)=>P.role===F),_=H.filter((P)=>st(P.state)==="good").length,G=H.filter((P)=>!ge(P.state)).length,U=x.filter((P)=>P.role===F).map((P)=>le(P,g,m,s,!1,h)).join("");return`<div class="cc-swimlane" data-key="lane-${y(F)}"><div class="cc-swimlane-head"><strong>${y(F)}</strong><span>${_}/${G} done</span></div>${U}</div>`}).join("");else T=x.map((F)=>le(F,g,m,s,!0,h)).join("");let z="";if($.length){let F=$.map((P,X)=>({task:P,idx:X,at:Jn(P)})).sort((P,X)=>{if(P.at!=null&&X.at!=null){if(P.at!==X.at)return X.at-P.at}else if(P.at!=null)return-1;else if(X.at!=null)return 1;return P.idx-X.idx}).map((P)=>P.task),H=F.slice(0,Fs).map((P)=>le(P,g,m,s,!0,h)).join(""),_=F.slice(Fs),G=_.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${_.length} more finished</summary><div class="cc-tasks-more-rows">${_.map((P)=>le(P,g,m,s,!0,h)).join("")}</div></details>`:"";z=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${x.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",l?`${l} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${H}${G}</div>`}w=`${T}${z}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${Gs(n,d)}<div class="cc-tasks-stats">${L}</div></div>
    ${B}
    <div class="cc-tasks-body">${w}</div>
  </div>`}function we(t,e,s){let n=`cc-card-${Jt(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function eo(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function so(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function Kt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Vs(t){let e=Kt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function no(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function oo(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Ks(t,e){if(!e.length)return"";let s=[...e].sort((a,i)=>Vs(a.state)-Vs(i.state)),n=s.map((a)=>{let i=Kt(a.state),l=a.url?mt(a.url,a.name):`<span>${y(a.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${l}</span><span class="cc-state-pill tone-${i}">${y(a.state)}</span></li>`}).join(""),o=s.some((a)=>Kt(a.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${y(t)}"${o?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function ao(t,e,s){if(!e)return"";if(typeof e==="string"){let d={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[u,r]=d[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${r}">${y(u)}</span>`),""}if(oo(e)){let d=e.items??[],u=e.total??d.length,r=e.passed??d.filter((p)=>Kt(p.state)==="good"||["skipped","neutral"].includes(p.state.toLowerCase())).length,c=e.failed??d.filter((p)=>Kt(p.state)==="bad").length,g=e.pending??d.filter((p)=>Kt(p.state)==="warn").length,f=c>0||e.state==="fail"?"bad":g>0||e.state==="pending"?"warn":u>0||e.state==="pass"?"good":"plain",m;if(u>0){let p=c>0?` · ${c} failed`:g>0?` · ${g} running`:"";m=`${r}/${u} checks${p}`}else{let p={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};m=e.state&&p[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${f}">${y(m)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${y(e.failing.join(", "))}</span>`);return Ks(t,d)}let n=Object.entries(e);if(!n.length)return"";let o=n.map(([d,u])=>({name:d,state:String(u)})),a=o.filter((d)=>Kt(d.state)==="good"||["skipped","neutral"].includes(d.state.toLowerCase())).length,l=o.some((d)=>Kt(d.state)==="bad")?"bad":a===o.length?"good":"warn";return s.push(`<span class="cc-fact tone-${l}">${a}/${o.length} checks</span>`),Ks(t,o)}function io(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,o]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${y(n)}</span>`);return}if(t.decision){let[n,o]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${y(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${Z(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let o=no(n.state),a=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${o}">${y(n.author)} · ${y(a)}</span>`)}}function Ce(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Us(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Qs(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function ro(t,e){if(!t.media?.length)return"";let s=t.media.filter((a)=>a.kind==="video"),n=t.media.filter((a)=>a.kind==="image"),o=[];if(s.length){let a=s.map((i,l)=>qe(i,`${e}-vid-${l}`)).join("");o.push(`<div class="cc-pr-videos">${a}</div>`)}if(n.length){let a=n.map((i,l)=>ce(i,`${e}-img-${l}`)).join("");o.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${a}</div>`)}if(!o.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${o.join("")}</section>`}function co(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((o,a)=>{let i=`${s}-diag-${a}`,l=o.title?`<span class="cc-eyebrow">${y(o.title)}</span>`:"",d=o.caption?`<figcaption>${Z(o.caption)}</figcaption>`:"";if(o.arch)return e?.archMounts.push({key:i,doc:o.arch}),`<div class="cc-pr-diagram">${l}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${y(i)}" data-preserve data-cc-arch-key="${y(i)}"></div>${d}</figure></div>`;let u=o.format??"mermaid";return e?.visualMounts?.push({key:i,format:u,source:o.source??""}),`<div class="cc-pr-diagram">${l}<figure class="cc-visual" data-cc-visual="${y(u)}" data-cc-visual-key="${y(i)}">${te(o.source??"",u)}${d}</figure></div>`}).join("")}</section>`}var lo=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function ho(t){let e=t.sections;if(!e)return"";let s=[];for(let[o,a]of lo){let i=e[o];if(!i||!i.trim())continue;let l=o==="stored_data"?" highlight-warn":o==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${l}" data-pr-body="${y(o)}"><span class="cc-eyebrow">${y(a)}</span><div class="cc-prose">${ht(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${y(t.id)}"><summary>Full description</summary><div class="cc-prose">${ht(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${ht(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function po(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Qs(e),n=e.items??[],o=n.length?`<ol class="cc-stack-list">${n.map((l,d)=>{let u=l.key??(l.number!=null?`#${l.number}`:""),r=l.url??l.href,c=u?r?mt(r,u):`<strong>${y(u)}</strong>`:"",g=l.title?`<span class="cc-stack-title">${y(l.title)}</span>`:"",f=l.head?`<code class="cc-head">${y(l.head.slice(0,7))}</code>`:"",m=l.status?`<span class="cc-state-pill tone-${st(l.status)}">${y(l.status)}</span>`:"";return`<li class="cc-stack-item${l.current?" current":""}"${l.current?' aria-current="step"':""}><span class="cc-stack-idx">${d+1}</span><span class="cc-stack-main">${c}${g}</span><span class="cc-stack-meta">${f}${m}</span></li>`}).join("")}</ol>`:"",a="";if(e.decides&&n.length){let l=n.filter((d)=>!d.current);if(l.length){let d=l.map((u)=>{let r=u.key??(u.number!=null?`#${u.number}`:u.title??"");return u.head?`${r} at ${u.head.slice(0,7)}`:r}).join(", ");a=`<p class="cc-stack-decides">One tap also decides ${y(d)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${y(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${y(s||"Stack")}</span></div>${i}${o}${a}</section>`}function Zs(t){return`<details class="cc-fold-inline" data-key="ask-${y(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${y(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function uo(t){let e=t.card??t.id,s=t.options.map(eo),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${Z(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${Z(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${ht(t.body)}</div>`:"",o=t.facts?.length?`<div class="cc-facts">${t.facts.map((u)=>`<span class="cc-fact">${y(u.label)}: ${Z(u.value)}</span>`).join("")}</div>`:"",a=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${y(t.answered.label)}</strong>${t.answered.at?` · ${y(At(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),l=`<div class="cc-choices">${s.map((u,r)=>{let c=u.label===t.recommended;return`<button type="button" class="cc-choice${c?" recommended":""}" data-cc-answer="${y(e)}" data-cc-label="${y(u.label)}" data-key-idx="${r+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${y(u.label)}</strong><kbd>${r+1}</kbd></span>${c?'<span class="cc-rec">Recommended</span>':""}${u.detail?`<span class="cc-opt-detail">${Z(u.detail)}</span>`:""}${u.cost?`<span class="cc-opt-cost">${Z(u.cost)}</span>`:""}</button>`}).join("")}</div>`,d=t.href?mt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${y(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${d}</div>
    <h3 class="cc-card-title">${y(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${Z(t.why)}</p>`:""}
    ${n}
    ${o}
    ${l}
    ${a}
    ${Zs(e)}
  </article>`}function fo(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((o)=>Boolean(o&&o.trim().toLowerCase()===s))}function Ys(t,e,s="pr"){let n=t.card??t.id,o=t.options??[],a=t.key??Ce(t.repo,t.number)??t.id,i=t.url??Us(t.repo,t.number)??t.href,l=t.status?`<span class="cc-state-pill tone-${so(t.tone,st(t.status))}">${y(t.status)}</span>`:"",d=Qs(t.stack),u=d?`<span class="cc-pill">${y(d)}</span>`:"",r=[];if(t.branch&&t.base)r.push(`<code class="cc-pr-ref">${y(t.branch)} → ${y(t.base)}</code>`);else if(t.base)r.push(`<code class="cc-pr-ref">→ ${y(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)r.push(`<span class="cc-df-count"><b class="add">+${y(t.additions??0)}</b> <b class="del">−${y(t.deletions??0)}</b></span>`);if(t.head)r.push(`<code class="cc-head">${y(t.head.slice(0,7))}</code>`);let c=[];if(t.author)c.push(`<span class="cc-muted">by ${y(t.author)}</span>`);if(t.labels?.length)for(let X of t.labels)c.push(`<span class="cc-pill">${y(X)}</span>`);let g=c.length?`<div class="cc-pr-meta">${c.join("")}</div>`:"",f=t.headline??t.title,m=t.headline&&t.title&&t.headline!==t.title&&!fo(t,a)?`<p class="cc-card-why">${y(t.title)}</p>`:"",p=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${Z(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${Z(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${Z(t.lead.downstream)}</p></div>`:""}</div>`:"",h=[];if(t.risk)h.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${ht(t.risk)}</div></div>`);if(t.blocker)h.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${ht(t.blocker)}</div></div>`);let b=h.length?`<div class="cc-pr-alerts">${h.join("")}</div>`:"",k=[],S=ao(t.id,t.checks,k);io(t.review,k);let L=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(L!=null)k.push(`<span class="cc-fact">${y(Bt(L,"file"))}</span>`);let A=k.length?`<div class="cc-facts">${k.join("")}</div>`:"",C=ro(t,`${s}-${t.id}`),B=co(t,e,`${s}-${t.id}`),w=ho(t),x=po(t),$=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${y(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((X)=>`<li><code>${y(X)}</code></li>`).join("")}</ul></details>`:"",T=new Set(t.carried??[]),z=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!T.has(t.askedHead)),F=t.answered?.head,H=Boolean(t.answered&&!t.answered.error&&F&&t.head&&F!==t.head&&!T.has(F)),_=z?`<p class="cc-pr-stale">Asked at <code>${y(t.askedHead.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:H?`<p class="cc-pr-stale">Decided at <code>${y(F.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:"",G=Boolean(t.answered&&!t.answered.error&&!H),U=o.length?`<div class="cc-pr-picks">${o.map((X)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(X)?" primary":""}" data-cc-answer="${y(n)}" data-cc-label="${y(X)}"${t.head?` data-cc-head="${y(t.head)}"`:""}${G?" disabled":""}><span>${y(X)}</span></button>`}).join("")}</div>`:"",P=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${y(t.answered.label)}</strong>${F?` · <code>${y(F.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${y(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?mt(i,a):y(a)}</span>${l}${u}</div>
      ${r.length?`<div class="cc-pr-top-right">${r.join("")}</div>`:""}
    </div>
    ${g}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${y(f)}</h3>${m}</div>
    ${p}
    ${b}
    ${A}
    ${S}
    ${C}
    ${B}
    ${w}
    ${x}
    ${$}
    ${_}
    ${t.refused?`<p class="cc-error">${y(t.refused)}</p>`:""}
    ${U}
    ${P}
    ${t.card||o.length?Zs(n):""}
  </article>`}function Ke(t){let e=st(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=St(t.href??`#/item/${encodeURIComponent(t.id)}`),o=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${y(n)}"><span class="cc-dot tone-${e}"></span><span>${Z(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${Z(t.title)}</span></span>`,a=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${y(t.id)}"><summary>${Bt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((l)=>`<li><span class="cc-dot tone-bad"></span><strong>${y(l.role)}</strong><span>${y(l.reason??l.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${y(t.id)}"><summary>Full brief</summary><div class="cc-prose">${ht(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${y(t.id)}">
    <div class="cc-work-row-head">${o}<span class="cc-state-pill tone-${e}">${y(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${y(s)}</p>`:""}
    ${a}
    ${i}
  </div>`}function Xs(t,e,s,n,o,a=null,i){let l=t.items?.length?new Set(t.items):null,d=s.filter((p)=>!l||l.has(p.id)||Boolean(a&&p.card&&l.has(p.card))),u=n.filter((p)=>!l||l.has(p.id)||l.has(p.key??"")||Boolean(a&&p.card&&l.has(p.card))),r=a?d.map((p,h)=>we(a,`${e}:cards:decision:${p.id}:${h}`,{...p,kind:"decision",card:p.card??p.id,blockKind:"cards"})):d.map(uo),c=a?u.map((p,h)=>we(a,`${e}:cards:pr:${p.id}:${h}`,{...p,kind:"pr",card:p.card??p.id,blockKind:"cards"})):u.map((p,h)=>Ys(p,i,`${e}:pr:${h}`)),g=new Set([...s.map((p)=>p.id),...n.map((p)=>p.id)]),f=o.filter((p)=>!g.has(p.id)&&(!l||l.has(p.id))).map(Ke),m=[...r,...c,...f];if(!m.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${m.join("")}</div>`}function Ue(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function mo(t,e){let s=t.change??t.key??Ce(t.repo,t.number),n=e.find((r)=>s!=null&&(r.id===s||r.key===s)||t.repo!=null&&t.number!=null&&r.repo===t.repo&&r.number===t.number);if(!n&&!Ue(t))return null;let o=n?.repo??t.repo,a=n?.number??t.number,i=n?.key??t.key??Ce(o,a)??t.change,l=n?.id??t.id??i??"pr",d=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,u=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:l,key:i,repo:o,number:a,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??l,headline:n?.headline??t.headline,url:n?.url??t.url??Us(o,a),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:d,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:u,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Js(t,e,s,n=null,o){let a=mo(t,s),i=t.change??t.key??Ce(t.repo,t.number)??"change";if(n){let l=a?{...a,kind:"pr",card:a.card??a.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return we(n,`${e}:change:${l.id}`,l)}if(!a)return`<p class="cc-empty">Change ${y(i)} is not in the live rows.</p>`;return Ys(a,o,e)}function tn(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ke).join("")}</div>`}function en(t,e){if(t.steps?.length){let a=new Map(e.map((d)=>[d.id,d])),i=t.steps.map((d)=>{let u=d.items??d.orders??[];if(u.length){let m=u.map((k)=>a.get(k)).filter((k)=>Boolean(k)),p=m.filter((k)=>st(k.status)==="good").length,h=m.length||u.length,b=m.some((k)=>st(k.status)==="bad");return{label:d.label,total:h,done:p,bad:b,pct:h?Math.round(p/h*100):0,sub:`${p} of ${h}`,state:void 0}}if(d.total!=null&&d.total>0){let m=d.done!=null?Math.min(d.done,d.total):d.state&&st(d.state)==="good"?d.total:0,p=d.state?st(d.state)==="bad":!1;return{label:d.label,total:d.total,done:m,bad:p,pct:Math.round(m/d.total*100),sub:d.text??`${m} of ${d.total}`,state:d.state}}let r=d.state??"todo",c=st(r),g=c==="good"?1:0,f=c==="good"||c==="bad"?100:c==="working"?50:0;return{label:d.label,total:1,done:g,bad:c==="bad",pct:f,sub:d.text??r,state:r}}),l=i.findIndex((d)=>d.done<d.total);return`<ol class="cc-progress-steps">${i.map((d,u)=>{let r=d.state?st(d.state):null,c=r==="good"||d.done===d.total&&d.total>0&&!d.bad?"done":d.bad?"bad":r==="working"?"now":r==="warn"?"warn":r==="todo"?"todo":r==="plain"?"muted":!d.state&&u===l?"now":"",g=d.state?` data-state="${y(d.state)}"`:"";return`<li class="${c}"${g}><i style="--done:${d.pct}%"></i><strong>${Z(d.label)}</strong><small>${Z(d.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((a)=>t.items.includes(a.id)):e,n=s.filter((a)=>st(a.status)==="good").length,o=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${o.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ke).join("")}</div>
  </div>`}function sn(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((l,d)=>{let u=l.state?st(l.state):"plain",r=l.state==="skipped"||l.state==="stopped"?" inactive":"",c=l.state?` data-state="${y(l.state)}"`:"",g=l.state?`<span class="cc-state-pill tone-${u}">${y(l.state)}</span>`:"",f=l.text?`<div class="cc-prose">${ht(l.text)}</div>`:"",m=l.image?`<div class="cc-howto-media">${ce(l.image,`${s}-step-${d}`)}</div>`:"";return`<li class="cc-howto-step tone-${u}${r}"${c}><span class="cc-howto-num tone-${u}" aria-hidden="true">${d+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${Z(l.label)}</strong>${g}</div>${f}${m}</div></li>`}).join("")}</ol>`;let o=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let d=(i.items??i.orders??[]).map((f)=>o.get(f)??{id:f,title:f,status:"working"}),u=d.filter((f)=>st(f.status)==="good").length,r=d.length?Math.round(u/d.length*100):0,c=u===d.length&&d.length>0?"good":d.some((f)=>st(f.status)==="bad")?"bad":u>0?"warn":"plain",g=d.map((f)=>{let m=st(f.status),p=f.href??`#/item/${encodeURIComponent(f.id)}`;return`<li>${mt(p,f.title)}<span class="cc-state-pill tone-${m}">${y(f.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${c}"><div class="cc-path-head"><strong>${y(i.label)}</strong><span>${u} of ${d.length} done</span><i style="--done:${r}%"></i></div><ul>${g}</ul></li>`}).join("")}</ol>`}var go={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},bo={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},wo=/^(\d{4})-(\d{2})-(\d{2})$/;function on(t){if(typeof t!=="string")return null;let e=t.trim().match(wo);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function xo(t,e,s){let n=on(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let o=wt(t);if(o==null)return String(t);if(e)return`${new Date(o).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${At(o)}`;return At(o)}function an(t,e){let n=(!e.length&&t.events?.length?t.events.map((u,r)=>({id:`ev-${r}`,at:u.at,kind:u.kind??"",text:u.text,detail:u.detail,tone:u.tone,url:u.url,href:u.href})):e.map((u)=>({id:u.id,at:u.at,kind:u.kind,text:u.text,detail:u.detail,tone:void 0,url:u.url,href:u.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let o=new Set,a=new Set;for(let u of n){let r=on(u.at);if(r!=null){let g=new Date(r);o.add(`${g.getUTCFullYear()}-${g.getUTCMonth()}-${g.getUTCDate()}`),a.add(g.getUTCFullYear());continue}let c=wt(u.at);if(c!=null){let g=new Date(c);o.add(`${g.getFullYear()}-${g.getMonth()}-${g.getDate()}`),a.add(g.getFullYear())}}let i=o.size>1,l=a.size>1;return`<ol class="cc-timeline">${n.map((u,r)=>{let c=u.id??`${u.at}:${u.kind}:${r}`,g=u.kind?go[u.kind]??u.kind:"",f=St(u.href??u.url),m=f?mt(f,u.text):Z(u.text),p=u.tone?` class="tone-${y(u.tone)}"`:"",h=g?`<strong>${y(g)}</strong> `:"",b=u.detail?`<span class="cc-muted">${Z(u.detail)}</span> `:"";return`<li data-key="mom-${y(c)}"${p}><time>${y(xo(u.at,i,l))}</time><p>${h}${b}${m}</p></li>`}).join("")}</ol>`}function Ze(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,o=s.mine?" mine":s.bot?" bot":"",a=s.url?` ${mt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Ze(e.get(s.id)??[],e);return`<div class="cc-df-note${o}"><strong>${y(n)}</strong>${a}<div class="cc-prose">${ht(s.body)}</div>${i}</div>`}).join("")}function ko(t,e,s,n){let o=e.filter((r)=>r.path===t.path&&!r.reply_to),a=new Map;for(let r of o)if(r.line!=null){let c=`${r.side??"RIGHT"}:${r.line}`,g=a.get(c)??[];g.push(r),a.set(c,g)}let i=o.filter((r)=>r.line==null),l=o.some((r)=>r.bot||r.mine),d=bo[t.status??"modified"]??t.status??"",u=(t.hunks??[]).map((r)=>{let c=r.lines.map((g)=>{let f=[...g.new!=null?a.get(`RIGHT:${g.new}`)??[]:[],...g.old!=null?a.get(`LEFT:${g.old}`)??[]:[]],m=g.kind==="add"?"+":g.kind==="del"?"−":" ",p=f.length?`<tr class="cc-df-notes"><td colspan="3">${Ze(f,s)}</td></tr>`:"";return`<tr class="cc-df-${y(g.kind)}"><td class="cc-df-n">${y(g.old??"")}</td><td class="cc-df-n">${y(g.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${m}</span>${y(g.text)}</td></tr>${p}`}).join("");return`<div class="cc-df-hunk">${r.why?`<p class="cc-df-why"><strong>Why:</strong> ${Z(r.why)}</p>`:""}<div class="cc-df-sec">Line ${y(r.new)}${r.section?` · ${y(r.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${c}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${y(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${d?`<em>${y(d)}</em> `:""}${y(t.path)}${t.was?` <small>from ${y(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${y(t.added)}</b> <b class="del">−${y(t.removed)}</b>${o.length?` <span class="cc-pill${l?" warn":""}">${Bt(o.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Ze(i,s)}</div>`:""}
    ${u||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function rn(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let o=n.comments??[],a=new Map;for(let f of o){if(!f.reply_to)continue;let m=a.get(f.reply_to)??[];m.push(f),a.set(f.reply_to,m)}let i=n.files.reduce((f,m)=>f+(Number(m.added)||0),0),l=n.files.reduce((f,m)=>f+(Number(m.removed)||0),0),d=Number(n.more)||0,u=n.files.findIndex((f)=>o.some((m)=>m.path===f.path)),r=u>=0?u:0,c=`<div class="cc-df-head">${n.title?`<strong>${y(n.title)}</strong>`:""}<span>${Bt(n.files.length+d,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${l}</b></span></div>`,g=n.files.map((f,m)=>ko(f,o,a,m===r)).join("");return`<div class="cc-df" data-key="diff-${y(n.id)}">${c}${g}${d?`<p class="cc-muted">${Bt(d,"more file")} not shown.</p>`:""}</div>`}).join("")}var nn=96,Qe=1200,yo={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},vo=["path","file_path","command","pattern","query","url","prompt","title"];function xe(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=nn)return e;return`${e.slice(0,nn-1)}…`}function $o(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function Mo(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function So(t){if(t.description?.trim())return xe(t.description);let e=$o(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return xe(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let d of vo){let u=e[d];if(typeof u==="string"&&u.trim()){n=u.trim();break}}let o=Mo(t.tool),a=yo[o],i=n?xe(n):"";if(a)return i?`${a[0]} ${i}`:a[1];let l=o?`${o[0].toUpperCase()}${o.slice(1)}`:t.tool;return i?`${l}: ${i}`:l}function Lo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return xe(s);return t.reason?xe(t.reason):""}function Eo(t){if(t.length<=Qe)return t;return`${t.slice(0,Qe)}
… (${t.length-Qe} more chars truncated)`}function Ro(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Vt(t)}function To(t){let e=t.at!=null?At(t.at):"",s=t.duration_ms!=null?Ro(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Co(t,e){let s=t.run?e.find((o)=>o.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function cn(t,e,s,n,o){let a=Co(t,e);if(!a)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=st(a.status),l=wt(a.started),d=wt(a.finished),u=i==="working",r=l!=null&&(d!=null||u)?Vt((d??s)-l):null,c=a.role.toLowerCase()==="job",g;if(a.result&&c){let w=Lo(a),x=a.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,$=w&&w.toLowerCase()!==a.status.toLowerCase()?`<span>${y(w)}</span>`:"";g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(a.status)}</strong>${$}</p><details class="cc-fold-inline cc-run-output" data-key="output-${y(a.id)}"><summary>Output <span class="cc-pill">${Bt(x,"line")}</span></summary><pre class="cc-pre"><code>${y(a.result)}</code></pre></details></section>`}else if(a.result)g=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${y(a.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${ht(a.result)}</div></details></section>`;else g=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(a.status)}</strong>${a.progress||a.reason?`<span>${y(a.progress??a.reason)}</span>`:""}</p></section>`;let f=a.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${a.produced.map((w,x)=>{let $=St(w.href),T=St(w.url),z=$??T,F=z?mt(z,w.title):`<strong>${y(w.title)}</strong>`,H=T?Te(T):"",_=T&&($||H&&H!==w.title)?mt(T,H,"cc-subtle-link"):"",G=w.body?`<details class="cc-fold-inline" data-key="prod-${y(a.id)}-${x}"><summary>Read record</summary><div class="cc-prose">${ht(w.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${y(a.id)}-${x}"><div class="cc-produced-head">${w.kind?`<span class="cc-pill">${y(w.kind)}</span>`:""}${F}${_}${w.path?`<code class="cc-path-code">${y(w.path)}</code>`:""}</div>${G}</div>`}).join("")}</div></section>`:"",m=n.get(a.id),p=m&&(m.status==="loaded"||m.steps.length>0)?m.steps:a.steps,h=Boolean(p?.length||m||a.has_steps===!0||a.step_count!=null&&a.step_count>0||o&&a.has_steps!==!1),b="";if(h){let w=m?.status==="loaded"||Boolean(a.steps?.length)?"1":m?.status==="loading"?"loading":"0",x=p?.length??(a.step_count!=null?Number(a.step_count)||0:void 0),$;if(m?.status==="error"&&!m.steps.length)$=`<p class="cc-error">${y(m.error??"Failed to load tool calls.")}</p>`;else if(m?.status==="loading"&&!m.steps.length)$='<p class="cc-muted">Loading tool calls…</p>';else if(p!=null)if(!p.length)$=u?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let z=p.map((_,G)=>{let U=_.ok!==!1,P=So(_),X=To(_),xt=U?"":'<span class="cc-step-status tone-bad">failed</span>',Lt=`<span class="cc-dot tone-${U?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${y(P)}</span>${xt}${X?`<span class="cc-step-meta">${y(X)}</span>`:""}`,kt=`rstep-${y(a.id)}-${y(_.id??String(G))}`;if(_.input||_.output){let pt=_.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${y(_.input)}</code></pre></div>`:"",nt=_.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${y(Eo(_.output))}</code></pre></div>`:"";return`<li data-key="${kt}"><details><summary>${Lt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${y(_.tool)}</code></div>${pt}${nt}</div></details></li>`}return`<li class="cc-step-plain" data-key="${kt}">${Lt}</li>`}).join(""),F=m?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':m?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${y(a.id)}" data-after="${y(m.next)}">Load more calls</button></div>`:"",H=m?.status==="error"?`<p class="cc-error">${y(m.error??"Failed to load more tool calls.")}</p>`:"";$=`<ol class="cc-run-steps">${z}</ol>${F}${H}`}else $='<p class="cc-muted">Open to load tool calls.</p>';let T=x!=null&&(p!=null||x>0)?` <span class="cc-pill">${m?.next!=null?`First ${Bt(x,"call")}`:Bt(x,"call")}</span>`:"";b=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${y(a.id)}" data-cc-steps-run="${y(a.id)}" data-cc-steps-loaded="${w}"${u?' data-cc-steps-live="1"':""}><summary>What it did${T}</summary>${$}</details></section>`}let k=[];if(a.dollars!=null)k.push(["Spend",me(a.dollars)]);if(a.model)k.push(["Model",a.model]);if(r)k.push(["Duration",r]);if(a.host)k.push(["Host",a.host]);if(a.about)k.push(["For",a.about]);let S=a.tokens?Object.entries(a.tokens):[],L=[];if(a.attach)L.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${y(a.attach)}</code></pre></div>`);if(S.length)L.push(`<dl class="cc-facts-grid">${S.map(([w,x])=>`<div class="cc-fact-box"><dt>${y(`${w} tokens`)}</dt><dd>${y(Number(x).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let A=L.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${y(a.id)}"><summary>Details</summary><div class="cc-run-details-body">${L.join("")}</div></details>`:"",C=k.length||A?`<section class="cc-run-section" data-run-section="facts">${k.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${k.map(([w,x])=>`<div class="cc-fact-box"><dt>${y(w)}</dt><dd>${y(x)}</dd></div>`).join("")}</dl>`:""}${A}</section>`:"",B=a.title&&a.title!==t.title?a.title:"";return`<div class="cc-run" data-key="run-${y(a.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${y(a.status)}</span><strong>${y(a.role)}</strong>${B?`<span class="cc-muted">${y(B)}</span>`:""}</div>
    ${g}
    ${f}
    ${b}
    ${C}
  </div>`}function Be(t,e){return t.id??`${t.kind}-${e}-${Jt(t.title??t.kind)}`}function Xe(t,e,s){let n=s?t[s]:void 0,o=e?t[e]:void 0,a=t.all,i={};for(let l of[a,o,n]){if(!l)continue;for(let[d,u]of Object.entries(l))if(u!==void 0)i[d]=u}return i}function Bo(t){return`<section class="cc-glance tone-${y(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${y(t.tone)}" aria-hidden="true"></span><strong>${y(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${Z(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${Z(t.next)}</strong>${t.why?`<span class="cc-glance-why">${Z(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function Ao(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${y(e)}" data-preserve data-cc-arch-key="${y(e)}"></div>`}function Oo(t,e,s){let n=(e.decisions??[]).find((o)=>o.card===s||o.id===s);if(n)return n;for(let o of Object.values(t)){let a=o.decisions?.find((i)=>i.card===s||i.id===s);if(a)return a}return}function zo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((o)=>o.id===e||o.key===e);if(n)return n}return}function jo(t,e,s,n){let o="scope"in t?t.scope:void 0,a=Xe(n.rows,o,t.id);switch(t.kind){case"text":return Bs(t);case"story":return As(t,e,n.storySteps.get(e)??0);case"callout":return Os(t);case"risk":return zs(t);case"compare":return js(t);case"before_after":return Hs(t,e);case"table":return Ps(t);case"options":{if(n.hostedCards){let i=t.card?Oo(n.rows,a,t.card):void 0,l=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return we(n.hostedCards,`${e}:options:${l.id}:${s}`,l)}return Ws(t)}case"status":return Ds(t);case"change":{let i=a.prs??[],l=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),d=n.hostedCards&&l&&!i.some((u)=>u.id===l||u.key===l)?zo(n.rows,l):void 0;return Js(t,`${e}:${s}`,d?[...i,d]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return Rs(t,`${e}:${s}`);case"image":return Ts(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${Ao(n,`${e}:${s}`,t.arch)}${i}</figure>`;let l=t.format??"mermaid";return n.visualMounts?.push({key:e,format:l,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${y(l)}" data-cc-visual-key="${y(e)}">${te(t.source??"",l)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${y(e)}">${Es(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${Z(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${te(t.source,t.language??"")}${i}</figure>`}case"diff":return rn(t,a.diffs??[]);case"tasks":{let i=t.items?.length?(a.tasks??[]).filter((l)=>t.items.includes(l.id)):a.tasks??[];return qs(t,i,n.now)}case"cards":return Xs(t,`${e}:${s}`,a.decisions??[],a.prs??[],a.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return tn(t,a.items??[]);case"progress":return en(t,a.items??[]);case"path":return sn(t,a.items??[],`${e}:${s}`);case"timeline":return an(t,a.moments??[]);case"run":return cn(t,a.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${y(e)}" data-preserve data-cc-custom-key="${y(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${y(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${y(e)}"></iframe></div>`}default:return""}}function Ye(t,e,s,n,o=!1){let a=jo(t,e,s,n),i=y(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${a}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(o)return`<div class="cc-tab-inner cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${a}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${a}</section>`}let l=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,d=t.kind==="change"&&Ue(t),u=!o&&!d&&t.title?`<h2 class="cc-block-title">${y(t.title)}</h2>`:"",r=!o&&l?`<p class="cc-block-intro">${Z(t.text)}</p>`:"",c=`${u}${r}${a}`;if(o)return`<div class="cc-tab-inner" data-key="${y(e)}" data-cc-block="${i}">${c}</div>`;return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${c}</section>`}function Ho(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((o)=>o.b.kind==="change"?o.b.repo:void 0).filter((o)=>Boolean(o)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function ln(t,e){let s=[],n=new Set;for(let o=0;o<t.blocks.length;o++){let a=t.blocks[o],i=Be(a,o);if(a.group){if(n.has(a.group))continue;n.add(a.group);let l=a.group,d=t.blocks.map((f,m)=>({b:f,idx:m,key:Be(f,m)})).filter((f)=>f.b.group===l),u=`grp-${Jt(l)}`,r=Math.min(e.groupTabs.get(u)??0,d.length-1),c=d[r],g=d.map((f,m)=>{let p=Ho(f.b,d);return`<button type="button" role="tab" aria-selected="${m===r}" class="cc-tab${m===r?" on":""}" data-cc-tab="${y(u)}" data-index="${m}">${y(p)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${y(u)}" data-cc-group-key="${y(u)}" data-cc-group-len="${d.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${y(l)}</h2><div class="cc-tablist" role="tablist">${g}</div></div><div class="cc-tabpanel" role="tabpanel">${Ye(c.b,c.key,c.idx,e,!0)}</div></section>`);continue}if(a.fold){let l=a.title||a.kind.replace(/_/g," "),d=a.text&&a.kind!=="text"&&a.kind!=="callout"&&a.kind!=="risk"&&a.kind!=="status"?`<span>${y(a.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${y(i)}"><summary><strong>${y(l)}</strong>${d}</summary><div class="cc-fold-body">${Ye(a,i,o,e,!0)}</div></details>`);continue}s.push(Ye(a,i,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${y(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${Z(t.summary)}</p>`:""}
    </header>
    ${t.glance?Bo(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Po(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let o=0;o<s.length;o++){let a=s[o].id;if(a)n.set(a,o)}for(let o of e){let a=o.id?n.get(o.id):void 0;if(a!=null)s[a]=o;else{if(o.id)n.set(o.id,s.length);s.push(o)}}return s}var dn="[data-cc-arch-key], [data-smap], .smap, dialog.smap-dialog";class Je extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=Ms,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#V(e)),this.#t.addEventListener("input",(e)=>this.#K(e)),this.#t.addEventListener("submit",(e)=>this.#Q(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#G(e),!0),this.addEventListener("keydown",(e)=>this.#Y(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,o]of Object.entries(t))s[n]={...s[n]??{},...o};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},o=ln(this.#s,n);if(ys(this.#h,o),this.#q(),this.#j(),this.#O(),this.#P(t),this.#H(e),this.#F(),this.#b)this.#D(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#H(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let o=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!o)continue;let a=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===o){if(o.dataset.archState=i.ready?"ready":"loading",i.digest!==a)i.digest=a,i.handle.update(n);continue}if(i)i.handle.destroy();o.dataset.archState="loading";let l=bs(o,n,{compact:!1}),d={host:o,handle:l,digest:a,ready:!1};this.#i.set(s,d),l.ready.then(()=>{if(this.#i.get(s)?.handle===l)d.ready=!0,o.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#P(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,o]of this.#d)if(!s.has(n))o.el.remove(),this.#d.delete(n);for(let{slotName:n,card:o}of t){let a=JSON.stringify(o),i=this.#d.get(n);if(i&&i.digest===a&&i.renderer===e)continue;let l=i?.el??document.createElement("div");if(l.className="cc-card-host",l.slot=n,l.dataset.ccCardHost=o.card??o.id,!i)this.appendChild(l);l.replaceChildren(),this.#d.set(n,{el:l,digest:a,renderer:e}),e(o,l)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#O());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),o=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,a=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",o>0)if(o>a*1.45){let i=Math.round(Math.min(o,Math.max(a*1.15,o*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(o)}px`}#O(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#W(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let o=t.querySelector(":scope > figcaption"),a=Array.from(t.childNodes).filter((l)=>l!==o);if(!a.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let l of a)n.appendChild(l);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),o)t.insertBefore(s,o);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#D(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:o}of t){let a=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!a)continue;a.dataset.ccVisualState="loading",Promise.resolve(e(a,n,o)).then(()=>{if(a.isConnected)this.#W(a)}).catch(()=>{}).finally(()=>{if(a.isConnected)a.dataset.ccVisualState="ready"})}}#F(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Be(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let o=Jt(`${s.html??""}
${s.css??""}
${s.code??""}`),a=this.#l.get(e);if(!a||a.iframe!==n||a.digest!==o){let i={iframe:n,block:s,key:e,digest:o,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=$s(e,s)}else if(a.block=s,a.ready)this.#z(a)}}#z(t){let e=t.block.scope??"all",s=Xe(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#z(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let o=Array.isArray(e.picks)?e.picks.filter((a)=>typeof a?.card==="string"&&typeof a?.label==="string"):[];if(o.length)this.#n("cc-answers",{picks:o,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let o=St(e.route);if(o)this.#n("cc-open",{route:o,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let o=e.closest("[data-cc-step]");if(o?.dataset.ccStep&&o.dataset.index!=null){this.#c.set(o.dataset.ccStep,Number(o.dataset.index)),this.#e();return}let a=e.closest("[data-cc-tab]");if(a?.dataset.ccTab&&a.dataset.index!=null){this.#x.set(a.dataset.ccTab,Number(a.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let l=e.closest("[data-cc-seek]");if(l?.dataset.ccSeek&&l.dataset.ccAt!=null){let u=l.dataset.ccSeek,r=Number(l.dataset.ccAt),c=this.#t.querySelector(`video[data-cc-video="${CSS.escape(u)}"]`);if(c&&Number.isFinite(r))c.currentTime=r,this.#L(u,r);return}let d=e.closest("[data-cc-zoom-src]");if(d?.dataset.ccZoomSrc){let u=ie(d.dataset.ccZoomSrc);if(u){let r=d.dataset.ccZoomAlt??"",c=d.dataset.ccZoomCaption||r;this.#_(u,r,c)}return}}#_(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(l)=>{if(l.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let o=document.createElement("figure");o.className="cc-lightbox-figure";let a=document.createElement("img");if(a.className="cc-lightbox-img",a.src=t,a.alt=e,o.append(a),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,o.append(i)}this.#r.replaceChildren(n,o),this.#r.showModal()}#G(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#q(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),o=0;for(let a=0;a<n.length;a++)if(Number(n[a].dataset.ccAt??0)<=e+0.05)o=a;for(let a=0;a<n.length;a++){let i=a===o;n[a].classList.toggle("on",i),n[a].setAttribute("aria-pressed",String(i))}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let o=s.dataset.ccStepsLive==="1";if(o)t.add(n);let a=this.#k.has(n);if(!s.open||!o&&!a)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let o=this.#w;if(!o)return;let a=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:a}),this.#e();Promise.resolve().then(()=>o(t,e)).then((l)=>{if(this.#p.get(t)!==i)return;let d=Array.isArray(l)?{steps:l}:l;this.#a.set(t,{status:"loaded",steps:Po(a,d.steps),next:d.next}),this.#e()}).catch((l)=>{if(this.#p.get(t)!==i)return;let d=l instanceof Error?l.message:String(l);this.#a.set(t,{status:"error",steps:a,error:d}),this.#e()})}#Q(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Z(t){if(this.#t.querySelector("dialog.smap-dialog[open]")||this.querySelector("dialog.smap-dialog[open]"))return!0;for(let s of t){if(s===this)break;if(s instanceof Element&&s.matches(dn))return!0}let e=this.#t.activeElement;if(!e&&document.activeElement&&document.activeElement!==this&&this.contains(document.activeElement))e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return Boolean(e?.closest(dn))}#Y(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;let e=t.composedPath();if(e.some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=Number(s.dataset.ccStoryLen??0),a=this.#c.get(n)??0;if(a<o-1)t.preventDefault(),this.#c.set(n,a+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=this.#c.get(n)??0;if(o>0)t.preventDefault(),this.#c.set(n,o-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,o=Number(s.dataset.ccGroupLen??0);if(o>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+o)%o;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){if(this.#Z(e))return;let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function hn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,Je)}hn();export{hn as defineCcPage,Je as CcPage};
