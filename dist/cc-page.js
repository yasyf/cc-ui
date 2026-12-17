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
`,ls={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:13,weight:700,lh:16,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},fn={...ls,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ds={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:13,weight:650,lh:16,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:13,weight:700,lh:16,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},mn={...ds,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},ns={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},gn={sketch:{ty:ls,glimpse:fn,ly:ns,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ds,glimpse:mn,ly:{...ns,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var bn={main:0,background:1,control:2},ze=["Main path","Background","Control"],wn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},xn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},os={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},kn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},as=new Set(["service","worker","app"]),pe=new Set(["store","log"]),yn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},Me={ok:"✓",fail:"✗",warn:"!",info:""},vn={ok:"ok",fail:"fail",pending:"wait"},ht=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),wt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},ue=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),yt=(t,e,s)=>Math.max(e,Math.min(s,t)),ct=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),Se=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),ae=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),$n=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),Le=null,Ee=new Map,lt=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Ee.has(s))Le=Le||document.createElement("canvas").getContext("2d"),Le.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Ee.set(s,Le.measureText(t).width);return Ee.get(s)},Mn=(t,e,s)=>{if(lt(t,s)<=e)return[t];let n=[],o="";for(let a of t.split(/(?<=[/_.:-])/))for(let i of lt(a,s)>e?[...a]:[a])if(o&&lt(o+i,s)>e)n.push(o),o=i;else o+=i;if(o)n.push(o);return n},dt=(t,e,s)=>{let n=[],o="";for(let a of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>Mn(i,e,s))){let i=o?`${o} ${a}`:a;if(!o||lt(i,s)<=e)o=i;else n.push(o),o=a}if(o)n.push(o);return n},Sn=(t,e,s,n=!1)=>{let o=dt(t,e,s),a=e;if(!n&&o.length>2){let r=dt(t,e*1.3,s);if(r.length<o.length)o=r,a=e*1.3}if(o.length<2)return o;let i=Math.min(a,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((r)=>lt(r,s)))),c=a;while(c-i>2){let r=(i+c)/2;if(dt(t,r,s).length<=o.length)c=r;else i=r}return dt(t,c,s)},hs=0,Pe=new Set,fe=!1,je=()=>fe||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,is=!1,Ln=()=>{if(is)return;is=!0;let t=()=>{for(let e of Pe)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{fe=!0,t()}),addEventListener("afterprint",()=>{fe=!1,t()})},We=null,En=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},Rn=()=>{if(!We){let t=En().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));We=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Ee.clear(),hs+=1})}return We},Tn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=un,(s?e:document.head).append(n)},Cn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Bn=()=>{let t=(n,o)=>{let a=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",o.fill||"none"),i.setAttribute("stroke",o.stroke||"#000"),i.setAttribute("stroke-width",o.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),o.strokeLineDash)i.setAttribute("stroke-dasharray",o.strokeLineDash.join(" "));return a.append(i),a},e=(n,o)=>`M ${n.map(([a,i])=>`${a} ${i}`).join(" L ")}${o?" Z":""}`,s=(n,o,a,i)=>`M ${n-a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n+a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n-a/2} ${o} Z`;return{line:(n,o,a,i,c)=>t(`M ${n} ${o} L ${a} ${i}`,c),linearPath:(n,o)=>t(e(n,!1),o),polygon:(n,o)=>t(e(n,!0),o),path:(n,o)=>t(n,o),circle:(n,o,a,i)=>t(s(n,o,a,a),i),ellipse:(n,o,a,i,c)=>t(s(n,o,a,i),c),rectangle:(n,o,a,i,c)=>{let r=Math.max(0,Math.min(8,a/4,i/4));return t(`M ${n+r} ${o} H ${n+a-r} Q ${n+a} ${o} ${n+a} ${o+r} V ${o+i-r} Q ${n+a} ${o+i} ${n+a-r} ${o+i} H ${n+r} Q ${n} ${o+i} ${n} ${o+i-r} V ${o+r} Q ${n} ${o} ${n+r} ${o} Z`,c)}}};function rs(t,e,s,n){let o=Object.entries(t),a=n||[],i=(l,d,g,h,b,x)=>{let L=Math.min(l,g),E=Math.max(l,g),B=Math.min(d,h),T=Math.max(d,h);return E>b.x-x&&L<b.x+b.w+x&&T>b.y-x&&B<b.y+b.h+x},c=(l,d,g)=>{for(let h=0;h<l.length-1;h++){let[b,x]=l[h],[L,E]=l[h+1];for(let[B,T]of o){if(B===d&&h===0||B===g&&h===l.length-2)continue;if(i(b,x,L,E,T,7))return!0}}return!1},r=(l)=>l.slice(1).reduce((d,g,h)=>d+Math.abs(g[0]-l[h][0])+Math.abs(g[1]-l[h][1]),0),f=(l,d)=>{let g=0;for(let h=0;h<l.length-1;h++){let[b,x]=l[h],[L,E]=l[h+1];for(let B of d)for(let T=0;T<B.length-1;T++){let[z,k]=B[T],[w,$]=B[T+1],R=x===E;if(R===(k===$)){if(R&&Math.abs(x-k)<6&&Math.min(b,L)<Math.max(z,w)&&Math.min(z,w)<Math.max(b,L))g+=2;if(!R&&Math.abs(b-z)<6&&Math.min(x,E)<Math.max(k,$)&&Math.min(k,$)<Math.max(x,E))g+=2;continue}let[I,j,P]=R?[b,L,x]:[z,w,k],[Q,Y,W]=R?[z,k,$]:[b,x,E];if(Q>Math.min(I,j)&&Q<Math.max(I,j)&&P>Math.min(Y,W)&&P<Math.max(Y,W))g+=1}}return g},u=(l,d)=>{let g=t[l],h=t[d],b=[],x=g.x+g.w/2,L=g.y+g.h/2,E=h.x+h.w/2,B=h.y+h.h/2,T=Math.max(g.y,h.y),z=Math.min(g.y+g.h,h.y+h.h);if(z-T>=22){let W=(T+z)/2;if(g.x+g.w<=h.x)b.push({pts:[[g.x+g.w,W],[h.x,W]],straight:!0});else if(h.x+h.w<=g.x)b.push({pts:[[g.x,W],[h.x+h.w,W]],straight:!0})}let k=Math.max(g.x,h.x),w=Math.min(g.x+g.w,h.x+h.w);if(w-k>=22){let W=(k+w)/2;if(g.y+g.h<=h.y)b.push({pts:[[W,g.y+g.h],[W,h.y]],straight:!0});else if(h.y+h.h<=g.y)b.push({pts:[[W,g.y],[W,h.y+h.h]],straight:!0})}let $=yt(B,g.y+14,g.y+g.h-14),R=yt(L,h.y+14,h.y+h.h-14),A=yt(E,g.x+14,g.x+g.w-14),I=yt(x,h.x+14,h.x+h.w-14),j=(W,X)=>X>W.x+W.w?W.x+W.w:W.x,P=(W,X)=>X>W.y+W.h?W.y+W.h:W.y,Q=(W,X)=>X>=W.x+W.w||X<=W.x,Y=(W,X)=>X>=W.y+W.h||X<=W.y;if(Y(h,$)&&Q(g,I))b.push({pts:[[j(g,I),$],[I,$],[I,P(h,$)]]});if(Q(h,A)&&Y(g,R))b.push({pts:[[A,P(g,R)],[A,R],[j(h,A),R]]});for(let W of e){if(!Q(g,W)||!Q(h,W))continue;if(Math.abs($-R)<1)b.push({pts:[[j(g,W),$],[j(h,W),R]],straight:!0,via:!0});else b.push({pts:[[j(g,W),$],[W,$],[W,R],[j(h,W),R]],gut:["v",W]})}for(let W of s){if(!Y(g,W)||!Y(h,W))continue;if(Math.abs(A-I)<1)continue;b.push({pts:[[A,P(g,W)],[A,W],[I,W],[I,P(h,W)]],gut:["h",W]})}return b},m=(l,d,g)=>{let h=0;for(let b=0;b<l.length-1;b++){let[x,L]=l[b],[E,B]=l[b+1];for(let[T,z]of o){if(T===d&&b===0||T===g&&b===l.length-2)continue;if(i(x,L,E,B,z,7))h+=1}}return h},p=(l,d)=>{let g=t[l],h=t[d],b=g.y+g.h/2,x=h.y+h.h/2,L=g.x+g.w/2,E=h.x+h.w/2,B=($,R)=>R>=$.x+$.w||R<=$.x,T=($,R)=>R>=$.y+$.h||R<=$.y,z=($,R)=>R>$.x+$.w?$.x+$.w:$.x,k=($,R)=>R>$.y+$.h?$.y+$.h:$.y,w=[];for(let $ of s){for(let R of e){if(!B(g,R))continue;for(let A of e){if(!B(h,A))continue;w.push({pts:[[z(g,R),b],[R,b],[R,$],[A,$],[A,x],[z(h,A),x]]})}if(T(h,$))w.push({pts:[[z(g,R),b],[R,b],[R,$],[E,$],[E,k(h,$)]]})}if(T(g,$)){for(let R of e)if(B(h,R))w.push({pts:[[L,k(g,$)],[L,$],[R,$],[R,x],[z(h,R),x]]})}}return w.map(($)=>({...$,pts:$.pts.filter((R,A,I)=>A===0||R[0]!==I[A-1][0]||R[1]!==I[A-1][1])}))};return(l,d,g,h=null,b=200)=>{let x=null,L=(E)=>r(E.pts)+(E.pts.length-2)*48+f(E.pts,g)*36+a.reduce((B,T)=>B+E.pts.slice(1).filter((z,k)=>i(E.pts[k][0],E.pts[k][1],z[0],z[1],T,2)).length,0)*400+(h!=null&&E.gut?.[0]==="v"&&Math.abs(E.gut[1]-h)>1?b:0);for(let E of[...u(l,d),...p(l,d)]){if(E.via)continue;if(c(E.pts,l,d))continue;let B=L(E);if(!x||B<x.score)x={...E,score:B}}if(x)return x;for(let E of[...u(l,d),...p(l,d)]){if(E.via)continue;let B=m(E.pts,l,d)*2000+L(E);if(!x||B<x.score)x={...E,score:B,loose:!0}}return x}}function cs(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[o,a]=s.gut,[i,c]=[s.pts[n],s.pts[n+1]],r=o==="v"?Math.min(i[1],c[1]):Math.min(i[0],c[0]),f=o==="v"?Math.max(i[1],c[1]):Math.max(i[0],c[0]),u=`${o}${Math.round(a)}`;if(!e.has(u))e.set(u,[]);e.get(u).push({r:s,kind:o,lo:r,hi:f})});for(let s of e.values()){let n=[];for(let o of s){let a=0;for(let c of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((r)=>r.off===c&&r.lo<o.hi+14&&o.lo<r.hi+14)){a=c;break}n.push({off:a,lo:o.lo,hi:o.hi});let i=o.kind==="v"?0:1;o.r.pts[1][i]+=a,o.r.pts[2][i]+=a}}}function He(t,e=null){let s=t.map((l)=>({...l})),n=[],o=(l)=>e?Math.max(0,e.x0-l.x)+Math.max(0,l.x+l.w-e.x1):0,a=(l,[[d,g],[h,b]])=>{let x=Math.ceil(Math.hypot(h-d,b-g)/3);for(let L=0;L<=x;L++){let E=d+(h-d)*L/x,B=g+(b-g)*L/x;if(E>l.x&&E<l.x+l.w&&B>l.y&&B<l.y+l.h)return!0}return!1},i=(l)=>s.every((d)=>!(l.x<d.x+d.w&&d.x<l.x+l.w&&l.y<d.y+d.h&&d.y<l.y+l.h))&&!n.some((d)=>a(l,d)),c=(l,d)=>{for(let g=0;g<l.length-1;g++){let[h,b]=l[g],[x,L]=l[g+1];if(Math.max(h,x)>d.x&&Math.min(h,x)<d.x+d.w&&Math.max(b,L)>d.y&&Math.min(b,L)<d.y+d.h)return!0}return!1},r=(l,d,g)=>[[yt(d,l.x,l.x+l.w),yt(g,l.y,l.y+l.h)],[d,g]],f=(l,[d,g],[h,b])=>{let x=(h-d)**2+(b-g)**2,L=x?yt(((l.x+l.w/2-d)*(h-d)+(l.y+l.h/2-g)*(b-g))/x,0.15,0.85):0.5;return r(l,d+(h-d)*L,g+(b-g)*L)},u=([[l,d],[g,h]])=>{let b=Math.ceil(Math.hypot(g-l,h-d)/4);for(let x=1;x<b;x++){let L=l+(g-l)*x/b,E=d+(h-d)*x/b;if(s.some((B)=>L>B.x&&L<B.x+B.w&&E>B.y&&E<B.y+B.h))return!0}return!1},m=(l,d,g,h,b,x,L,E)=>{let B=null;for(let T=30;T<=(x||520);T+=14){let z=null;for(let k=0;k<24;k++){let w=k/24*Math.PI*2,$={x:d+Math.cos(w)*T-l.w/2,y:g+Math.sin(w)*T-l.h/2,w:l.w,h:l.h};if(!i($))continue;let R=h.filter((Q)=>c(Q,$)).length,A=L?L($):null;if(b&&(b==="clear"&&R||!A))continue;let I=A?h.filter((Q)=>Q!==E&&c(Q,{x:Math.min(A[0][0],A[1][0]),y:Math.min(A[0][1],A[1][1]),w:Math.max(1,Math.abs(A[1][0]-A[0][0])),h:Math.max(1,Math.abs(A[1][1]-A[0][1]))})).length:0,j=o($),P=R*4000+(j>0?1e4+j*20:0)+I*14+T*0.4;if(!z||P<z.score)z={r:$,cost:R,ox:j,lc:I,score:P}}if(z){if(!B||z.score<B.score)B=z;if(!z.cost&&!z.ox&&!z.lc)return z.r}}return B?B.r:null},p=(l,d,g,h)=>{let b=[];for(let j=0;j<d.length-1;j++)b.push([d[j],d[j+1],Math.abs(d[j+1][0]-d[j][0])+Math.abs(d[j+1][1]-d[j][1])]);b.sort((j,P)=>P[2]-j[2]);let x=null;if(b.forEach(([j,P,Q],Y)=>{if(Q<10)return;let W=Math.abs(j[1]-P[1])<Math.abs(j[0]-P[0]),X=Math.min(90,Math.ceil(Q/12)),kt=e&&!W&&Q>60?Array.from({length:X},(ut,at)=>(at+0.5)/X):[0.5,0.38,0.62,0.26,0.74,0.14,0.86],Mt=e?[5,11,18,26,36,48,62]:[5,13,24,38];for(let ut of kt){let at=j[0]+(P[0]-j[0])*ut,nt=j[1]+(P[1]-j[1])*ut,Nt=e?yt(at-l.w/2,e.x0,Math.max(e.x0,e.x1-l.w)):at-l.w/2;for(let $t of Mt){let Wt=W?[[Nt,nt-l.h-$t],[Nt,nt+$t]]:[[at+$t,nt-l.h/2],[at-l.w-$t,nt-l.h/2]];for(let[gt,Ht]of Wt){let Pt={x:gt,y:Ht,w:l.w,h:l.h};if(!i(Pt))continue;let St=g.filter((Dt)=>c(Dt,Pt)).length,Ot=o(Pt),Lt=Math.abs(ut-0.5)*30+$t*1.1+Y*8+St*4000+(Ot>0?1e4+Ot*20:0);if(!x||Lt<x.cost)x={r:Pt,cost:Lt,n:St,ox:Ot}}}}}),x&&!x.n&&!x.ox)return s.push(x.r),{r:x.r,leader:null};let[L,E]=b[0]||[d[0],d[d.length-1]],B=(L[0]+E[0])/2,T=(L[1]+E[1])/2,z=h?(j)=>f(j,L,E):(j)=>r(j,B,T),k=(j)=>b.flatMap(([P,Q])=>[0.5,0.3,0.7,0.15,0.85].map((Y)=>r(j,P[0]+(Q[0]-P[0])*Y,P[1]+(Q[1]-P[1])*Y))).find((P)=>!u(P))||null,w=(j)=>{let P=z(j);return u(P)?k(j):P},$=m(l,B,T,g,"clear",e?360:140,w,d);if(x&&!x.n&&(!$||o($)>=x.ox))return s.push(x.r),{r:x.r,leader:null};let R=$&&!o($)?$:m(l,B,T,g,"clear",520,w,d);if(x&&!x.ox&&(!R||o(R)>0))return s.push(x.r),{r:x.r,leader:null};if(x&&!R)return s.push(x.r),{r:x.r,leader:null};let A=(R&&!o(R)?R:null)||m(l,B,T,g,"tied",520,w,d)||R||m(l,B,T,g,null,520,null,d);if(!A)return null;let I=w(A);if(s.push(A),I)n.push(I);return{r:A,leader:I}};return p.around=(l,d,g,h)=>{let b=[];for(let T of[12,26,44])b.push([d.x+d.w+T,d.y+d.h-l.h+8],[d.x+d.w+T,d.y-4],[d.x+d.w-l.w+20,d.y+d.h+T],[d.x,d.y+d.h+T],[d.x+d.w-l.w,d.y-l.h-T],[d.x-l.w-T,d.y+d.h-l.h],[d.x-l.w-T,d.y]);let x=(T)=>h?Math.max(0,h.x-T.x)+Math.max(0,T.x+T.w-h.x-h.w)+Math.max(0,h.y-T.y)+Math.max(0,T.y+T.h-h.y-h.h):0,L=(T)=>g.filter((z)=>c(z,T)).length,E=null;if(b.forEach(([T,z],k)=>{let w={x:T,y:z,w:l.w,h:l.h};if(!i(w))return;let $=L(w),R=o(w),A=k+$*4000+x(w)*0.6+(R>0?1e4+R*20:0);if(!E||A<E.cost)E={r:w,cost:A,n:$,ox:R}}),E&&(E.n||E.ox)){let T=d.x+d.w/2,z=d.y+d.h/2;for(let k of[!1,!0])for(let w=30;w<=260&&(E.n||E.ox&&!k);w+=14)for(let $=0;$<24;$++){let R=$/24*Math.PI*2,A={x:T+Math.cos(R)*w-l.w/2,y:z+Math.sin(R)*w-l.h/2,w:l.w,h:l.h};if(i(A)&&!L(A)&&(!e||!o(A)||k&&E.n)&&(k||!x(A))){E={r:A,n:0,ox:o(A)};break}}}let B=E?E.r:m(l,d.x+d.w/2,d.y+d.h/2,g);if(B)s.push(B);return B},p.add=(l)=>s.push(l),p.free=i,p}var he=(t,e)=>{let s=t.slice(1).map((n,o)=>{let a=t[o],i=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]);return{h:i,off:e*(i?Math.sign(n[0]-a[0]):Math.sign(n[1]-a[1]))}});return t.map(([n,o],a)=>{let i=n,c=o;for(let r of a===0?[s[0]]:a===t.length-1?[s[s.length-1]]:[s[a-1],s[a]])if(r.h)c=o+r.off;else i=n-r.off;return[i,c]})};function Fe(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],o=t.links||[],a=t.stories||[],i=t.path&&t.path.steps||[],c={},r={},f=(h,b)=>{if(Object.hasOwn(c,h))s.push(`id "${h}" is used twice; ids are unique across groups, blocks, parts and stories`);else c[h]=b};for(let h of n)f(h.id,"group");for(let h of t.blocks){f(h.id,"block"),r[h.id]=h.id;for(let b of h.parts||[])f(b.id,"part"),r[b.id]=h.id}for(let h of a)f(h.id,"story");let u=ue(n);for(let h of n)if((h.kind||"zone")==="process"){if(!h.in)s.push(`group "${h.id}": a process group needs "in" naming the machine group it runs on`);else if(!u[h.in]||u[h.in].kind!=="machine")s.push(`group "${h.id}": "in" names "${h.in}", which is not a machine group`)}else if(h.in)s.push(`group "${h.id}": only a process group takes "in"`);let m=(h,b,x)=>{if(c[x]!=="block"&&c[x]!=="part")s.push(`${h}: "${b}" names "${x}", which is not a block or part`)};for(let h of t.blocks){if(h.group&&c[h.group]!=="group")s.push(`block "${h.id}": "group" names "${h.group}", which is not a group`);let b=pe.has(h.kind);if(b&&!h.medium)s.push(`block "${h.id}": a ${h.kind} block needs a "medium"`);if(!b){for(let x of["medium","tag","contents"])if(h[x]!=null)s.push(`block "${h.id}": only store and log blocks take "${x}"`)}for(let x of h.parts||[]){if(x.shape==="store"&&!x.medium)s.push(`part "${x.id}": a store part needs a "medium"`);if(x.shape!=="store"){for(let L of["medium","tag"])if(x[L]!=null)s.push(`part "${x.id}": only a store part takes "${L}"`)}}}o.forEach((h,b)=>{if(m(`link ${b+1}`,"from",h.from),m(`link ${b+1}`,"to",h.to),h.from===h.to)s.push(`link ${b+1}: joins "${h.from}" to itself`);else if(r[h.from]&&r[h.from]===r[h.to]&&(h.from===r[h.from]||h.to===r[h.to]))s.push(`link ${b+1}: joins block "${r[h.from]}" to one of its own parts`)}),i.forEach((h,b)=>{if(m(`path step ${b+1}`,"from",h.from),m(`path step ${b+1}`,"to",h.to),h.waitsFor!=null&&!(Number.isInteger(h.waitsFor)&&h.waitsFor>=1&&h.waitsFor<=b))s.push(`path step ${b+1}: "waitsFor" is ${h.waitsFor}, which is not an earlier step`);else if(h.waitsFor!=null&&r[h.from]&&r[h.from]===r[h.to])s.push(`path step ${b+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${r[h.from]}"`);if(h.mark!=null)s.push(`path step ${b+1}: "mark" belongs only on story steps`)});let p=new Set;for(let h of a){if(p.has(h.label))s.push(`story label "${h.label}" is used twice`);p.add(h.label),(h.steps||[]).forEach((b,x)=>{if(m(`story "${h.id}" step ${x+1}`,"from",b.from),m(`story "${h.id}" step ${x+1}`,"to",b.to),b.waitsFor!=null)s.push(`story "${h.id}" step ${x+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((h,b)=>{if(h.link==null){m(`note ${b+1}`,"on",h.on);return}if(h.on!=null)s.push(`note ${b+1}: give "on" or "link", not both`);if(m(`note ${b+1}`,"link.from",h.link.from),m(`note ${b+1}`,"link.to",h.link.to),!o.some((x)=>x.from===h.link.from&&x.to===h.link.to||x.from===h.link.to&&x.to===h.link.from))s.push(`note ${b+1}: no link joins "${h.link.from}" and "${h.link.to}"`)});let l=t.start||{};if(l.story!=null&&c[l.story]!=="story")s.push(`start: "story" names "${l.story}", which is not a story`);if(l.block!=null){let h=t.blocks.find((b)=>b.id===l.block);if(!h)s.push(`start: "block" names "${l.block}", which is not a block`);else if(!(h.parts||[]).length&&!(h.contents||[]).length)s.push(`start: block "${h.id}" has no parts to open`)}if(e.derived)return s;let d=new Set([...o,...i,...a.flatMap((h)=>h.steps||[])].flatMap((h)=>[h.from,h.to]));for(let h of t.blocks)for(let b of h.parts||[])if(!d.has(b.id))s.push(`part "${b.id}" in block "${h.id}" is in no link or step`);let g=new Set(o.filter((h)=>r[h.from]&&r[h.to]&&r[h.from]!==r[h.to]).map((h)=>`${[r[h.from],r[h.to]].sort().join("|")}|${h.style||"sync"}`));if(g.size>12)s.push(`the links roll up to ${g.size} arrows between blocks; keep it to 12`);return s}function An(t){let e={};for(let b of t.blocks){e[b.id]=b.id;for(let x of b.parts||[])e[x.id]=b.id}let s={},n=[],o=t.blocks.map((b,x)=>{let L=pe.has(b.kind),E=b.parts||[],B=[];if(L||!E.length)s[b.id]={id:b.id,label:b.name,type:L?"store":b.kind==="actor"?"actor":"component",status:b.status||"live",what:b.about||"",medium:b.medium,tag:b.tag,holds:b.contents||[],badges:[]},B.push(b.id);for(let T of E)s[T.id]={id:T.id,label:T.name,type:T.shape==="store"?"store":"component",status:T.status||"live",what:T.about||"",medium:T.medium,tag:T.tag,holds:[],badges:T.badges||[]},n.push({part:T.id,shape:T.shape,role:T.role}),B.push(T.id);return{id:b.id,kind:b.kind,name:b.name,role:b.role,what:b.about||"",frame:b.group||null,members:B,medium:b.medium,tag:b.tag,status:b.status||"live",critical:!!b.critical,badges:b.badges||[],lane:b.lane||null,open:E.length>0||(b.contents||[]).length>0,index:x}}),a=ue(t.blocks),i=(b)=>{if(s[b])return b;let x=a[b].parts;return(x.find((L)=>L.shape!=="store")||x[0]).id},c={},r=[];(t.links||[]).forEach((b,x)=>{let L=b.style||"sync",E={id:`l${x}`,src:b.from,dst:b.to,from:i(b.from),to:i(b.to),label:b.label||"",kind:L,mode:L==="sync"||L==="control"?"sync":"async",critical:!1,hidden:!!b.hidden};c[E.id]=E;let B=e[b.from],T=e[b.to];if(B===T)return;let z=`${[B,T].sort().join("|")}|${L}`,k=r.find((w)=>w.key===z);if(!k)k={key:z,from:B,to:T,kind:L,label:"",flows:[],hidden:!0},r.push(k);if(!k.label)k.label=E.label;k.flows.push(E.id),k.hidden=k.hidden&&E.hidden});let f=Object.values(c),u=(b)=>{let x=e[b.from],L=e[b.to],E=f.filter((B)=>B.src===b.from&&B.dst===b.to||B.src===b.to&&B.dst===b.from);if(!E.length&&x!==L){if(E=f.filter((B)=>e[B.src]===x&&e[B.dst]===L),!E.length)E=f.filter((B)=>e[B.src]===L&&e[B.dst]===x)}return{from:x,to:L,at:[b.from,b.to],say:b.say,flows:E.map((B)=>B.id)}},m=t.path||{title:"",steps:[]},p={title:m.title,steps:m.steps.map((b)=>({...u(b),waitsFor:b.waitsFor||null}))};for(let b of p.steps)for(let x of b.flows)c[x].critical=!0;let l=(t.stories||[]).map((b)=>({id:b.id,label:b.label,title:b.title||b.label,tone:b.tone||null,steps:b.steps.map((x)=>({...u(x),stop:x.mark==="stop",risk:x.mark==="risk"}))})),d=(b)=>{let x=new Map;return b.forEach((L,E)=>{for(let B of L.flows)if(!x.has(B))x.set(B,E+1)}),x},g={"":d(p.steps)};for(let b of l)g[b.id]=d(b.steps);let h=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((b)=>({id:b.id,scope:b.kind||"zone",label:b.label,parent:b.in||null})),blocks:o,parts:n,items:s,owner:e,flows:c,links:r.map(({key:b,...x})=>x),spine:p,paths:l,walks:g,callouts:(t.notes||[]).map((b)=>b.link?{block:null,link:[b.link.from,b.link.to],text:b.text,source:null}:{block:e[b.on],text:b.text,source:b.on}),lanes:[h.main||ze[0],h.background||ze[1],h.control||ze[2]],start:t.start||null}}var On=0;class De{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=gn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++On,this.st={layout:null,stack:!1,cols:0,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Bn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((o)=>{this.markReady=o}),this.interactions(),Pe.add(this),Ln(),this.ro=new ResizeObserver(()=>{let o=this.canvas.getBoundingClientRect(),a=`${Math.round(o.width)}x${s.dialog?Math.round(o.height):0}`;if(a===this.sized)return;this.sized=a,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),Rn().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=ue(t.blocks),this.F=ue(t.frames),this.P=ue(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return vn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(pe.has(t.kind))return os[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return pe.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=kn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(lt(t.name,this.ty.name)+e.g,this.o.compact?0:lt(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>lt(s,this.ty.name)))+e.g+e.l+e.r+4}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,o=dt(t.name,n-s.g,this.ty.name),a=this.o.compact?[]:dt(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.unbuilt(t)||!this.o.compact&&(this.tagOf(t)||t.kind==="log")?26:0,c=this.o.compact?[]:this.stripOf(t),r=this.o.compact?[]:this.heapOf(t).map((u)=>{let m=this.shapeOf(u);return{m:u,lines:dt(m&&m.role?m.role:this.labelOf(u),e-76,this.T.heap)}}),f=r.reduce((u,m)=>u+Math.max(46,m.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:o,role:a,foot:i,strip:c,heaps:r,h:s.t+o.length*this.ty.name.lh+4+a.length*this.T.role.lh+(c.length?44:0)+(f?f+6:0)+i+s.b}}heapOf(t){return as.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!as.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,o)=>o===e.path.findIndex((a)=>e.depth[a]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((o,a)=>{if(o.from===o.to){s.push(a);return}let i=this.linkFor(o.from,o.to,!0);if(i>=0){(e[i]=e[i]||[]).push(a);return}let c=this.linkFor(o.to,o.from,!0);if(c>=0){n.push({i:a,link:c});return}s.push(a)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,o=(i,c)=>{let r=n.map((f,u)=>f.from===i&&f.to===c?u:-1).filter((f)=>f>=0);return r.find((f)=>n[f].kind==="sync")??r[0]??-1},a=o(t,e);return a>=0||s?a:o(e,t)}rowsOf(t,e,s,n=!1){let o=this.frameW(),a=n||!s&&this.st.stack&&o>0&&o<460,i=s||(a?Math.min(this.L.labelW,92):this.L.labelW),c=t.map((r)=>{let f=r.text?Sn(r.text,i,e,a):[],u=(f.length?Math.max(...f.map((m)=>lt(m,e))):0)+(r.n!=null?28:0);return{...r,lines:f,w:u,h:Math.max(r.n!=null?22:0,f.length*e.lh)}});return{rows:c,w:Math.max(...c.map((r)=>r.w))+8,h:c.reduce((r,f)=>r+f.h,0)+(c.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((v,C)=>{for(let S of[v.from,v.to])if(!Object.hasOwn(n,S))n[S]=C});let o={};t.links.forEach((v,C)=>{for(let S of[v.from,v.to])if(!Object.hasOwn(o,S))o[S]=C});let a=new Set(Object.keys(n)),i=t.spine.steps.length>0,c=(v)=>t.links.filter((C)=>C.from===v||C.to===v).map((C)=>C.from===v?C.to:C.from),r={};for(let v of t.blocks){let C=t.links.filter((S)=>S.from===v.id||S.to===v.id);if(v.lane)r[v.id]=bn[v.lane];else if(a.has(v.id)||C.some((S)=>S.kind==="sync"&&a.has(S.from===v.id?S.to:S.from)))r[v.id]=0;else if(C.length&&C.every((S)=>S.kind==="control")||v.medium==="keys")r[v.id]=2;else r[v.id]=i?1:0}let f=(v)=>{let C=v.frame&&this.F[v.frame];return!C?null:C.scope==="process"?C.parent:C.id},u=[],m=null;for(let v of t.blocks){let C=f(v);if(!C){if(!m)m={id:null,list:[]},u.push(m);m.list.push(v);continue}m=null;let S=u.find((O)=>O.id===C);if(!S)S={id:C,list:[]},u.push(S);S.list.push(v)}let p=(v)=>Math.min(99,...v.map((C)=>n[C.id]??99)),l=!e&&this.st.cols>0?this.st.cols:0,d={},g={},h=0,b=0;for(let v of u){let C=v.id&&this.F[v.id],S=C&&C.scope==="machine"?[...t.frames.filter((F)=>F.scope==="process"&&F.parent===C.id).map((F,K)=>({list:v.list.filter((N)=>N.frame===F.id),i:K})).filter((F)=>F.list.length).sort((F,K)=>p(F.list)-p(K.list)||F.i-K.i).map((F)=>F.list),v.list.filter((F)=>F.frame===C.id)].filter((F)=>F.length):[v.list],O=[],G=0;for(let F of S){let K={},N=new Set;for(let V of[0,1,2]){let tt=0;for(let it of F.filter((Ct)=>r[Ct.id]===V)){let Ct=c(it.id).filter((Gt)=>Object.hasOwn(K,Gt)).map((Gt)=>K[Gt]),Oe=V===0||!Ct.length?tt:Math.min(...Ct),$e=Oe;for(let Gt=0;Gt<99;Gt++){let ts=[Oe+Gt,Oe-Gt].find((es)=>es>=0&&!N.has(`${V},${es}`));if(ts!=null){$e=ts;break}}N.add(`${V},${$e}`),K[it.id]=$e,tt=$e+1}}let Z=Math.max(...Object.values(K))+1;O.push({list:F,rel:K,off:G,width:Z}),G+=Z}if(l&&v.id&&h>0&&h+G>l)b+=1,h=0;for(let{list:F,rel:K,off:N}of O)for(let Z of F){let V=h+N+K[Z.id];if(l&&!v.id)g[Z.id]=b+Math.floor(V/l),d[Z.id]=V%l;else g[Z.id]=b,d[Z.id]=V}if(l&&!v.id)b+=Math.floor((h+G)/l),h=(h+G)%l;else h+=G}let x={};for(let v of t.blocks)x[v.id]=e?[r[v.id]&&!this.st.stack?1:0,d[v.id]]:[d[v.id],(g[v.id]||0)*3+r[v.id]];let L=(v)=>{let C=[...new Set(t.blocks.map((S)=>x[S.id][v]))].sort((S,O)=>S-O);return Object.fromEntries(C.map((S,O)=>[S,O]))},E=L(0),B=L(1),T={},z={};for(let v of t.blocks)T[v.id]=E[x[v.id][0]],z[v.id]=B[x[v.id][1]];let k=Object.keys(E).length,w=Object.keys(B).length,$=Object.fromEntries(Object.entries(B).map(([v,C])=>[C,Number(v)])),R=Object.fromEntries(Object.entries(E).map(([v,C])=>[C,Number(v)])),A=(v)=>[r[v],n[v]??99,o[v]??99,this.K[v].index],I=(v,C)=>{let S=A(v),O=A(C);for(let G=0;G<S.length;G++)if(S[G]!==O[G])return S[G]-O[G];return 0},j={};for(let v of t.blocks)(j[`${T[v.id]},${z[v.id]}`]=j[`${T[v.id]},${z[v.id]}`]||[]).push(v.id);for(let v of Object.keys(j))j[v].sort(I);let P=Array(k).fill(e?this.L.phone:this.L.minW);for(let v of t.blocks)P[T[v.id]]=Math.max(P[T[v.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(v))),Math.ceil(this.wordW(v)));let Q={},Y={};for(let v of t.blocks)Q[v.id]=this.blockText(v,P[T[v.id]]),Y[v.id]=Q[v.id].h;this.SM=this.spineMap();let W=(v,C)=>{let S=null;return t.links.forEach((O,G)=>{if(O.from===v&&O.to===C||O.from===C&&O.to===v){let F=this.linkLabel(G);if(F)S=!S||F.w>S.w?F:S}}),S},X=(v,C)=>{let S=null;for(let O of this.SM.rails){let G=t.links[O.link];if(G.from===v&&G.to===C||G.from===C&&G.to===v){let F=this.rowsOf([{n:O.i,text:t.spine.steps[O.i].say,tone:"marker"}],this.T.step);S=!S||F.w>S.w?F:S}}return S},[kt,Mt]=e?this.L.phoneGutter:this.L.gutter,ut=Array(Math.max(0,k-1)).fill(kt),at=Array(Math.max(0,w-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),nt={},Nt=(v)=>{let C=v.frame&&this.F[v.frame];return!C?[]:C.parent?[C.id,C.parent]:[C.id]},$t=(v,C)=>{let S=Nt(v),O=Nt(C);return(S.filter((G)=>!O.includes(G)).length+O.filter((G)=>!S.includes(G)).length)*this.L.frame},Wt=(v,C)=>t.links.some((S,O)=>(S.from===v&&S.to===C||S.from===C&&S.to===v)&&[...this.SM.on[O]||[],...this.SM.rails.filter((G)=>G.link===O).map((G)=>G.i)].some((G)=>t.spine.steps[G].waitsFor));if(!s)for(let v of t.blocks)for(let C of t.blocks){if(v.id>=C.id)continue;let S=W(v.id,C.id),O=X(v.id,C.id);if(!S&&!O)continue;let G=Math.max(S?S.w:0,O?O.w:0),F=Math.max(S?S.h:0,O?O.h:0),K=$t(v,C)+(Wt(v.id,C.id)?36:0);if(z[v.id]===z[C.id]&&Math.abs(T[v.id]-T[C.id])===1){let N=Math.min(T[v.id],T[C.id]);ut[N]=yt(Math.max(ut[N],G+18+K),kt,Mt+K)}if(T[v.id]===T[C.id]&&Math.abs(z[v.id]-z[C.id])===1){let N=Math.min(z[v.id],z[C.id]);at[N]=yt(Math.max(at[N],F+20+K),at[N],130+K)}if(T[v.id]===T[C.id]&&z[v.id]===z[C.id]){let N=j[`${T[v.id]},${z[v.id]}`],Z=N.indexOf(v.id),V=N.indexOf(C.id);if(Math.abs(Z-V)===1)nt[N[Math.max(Z,V)]]=Math.max(nt[N[Math.max(Z,V)]]||0,F+16)}}if(!s)for(let v of this.SM.free){let C=t.spine.steps[v];if(!C.waitsFor)continue;if(z[C.from]===z[C.to]&&Math.abs(T[C.from]-T[C.to])===1){let S=Math.min(T[C.from],T[C.to]);ut[S]=Math.max(ut[S],(this.waitSize(C.waitsFor,80).w+14)/0.7)}if(T[C.from]===T[C.to]&&Math.abs(z[C.from]-z[C.to])===1){let S=Math.min(z[C.from],z[C.to]);at[S]=Math.max(at[S],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let gt=this.frameW(),Ht=!s&&this.st.stack&&gt>0&&gt<460,Pt=Ht||!s&&this.st.cols>0;if(Ht){let v=Math.max(0,...t.links.map((S,O)=>this.linkLabel(O)?.h||0));if(v)for(let S=0;S<at.length;S++)at[S]=Math.max(at[S],v+24);let C=Math.min(this.L.labelW,Math.max(68,gt-P[0]-88));for(let S of t.paths){let O={},G={};S.steps.forEach((F)=>{if(F.from===F.to)return;let K=this.linkFor(F.from,F.to);if(K>=0)(O[K]=O[K]||new Set).add(t.links[K].from===F.from?"f":"r")}),S.steps.forEach((F,K)=>{if(F.from===F.to)return;let N=this.linkFor(F.from,F.to),Z=N>=0?O[N].size>1?`${N}:${t.links[N].from===F.from?"f":"r"}`:String(N):`loose:${K}`;(G[Z]=G[Z]||{from:F.from,to:F.to,rows:[]}).rows.push({n:K,text:F.say,tone:F.risk?"red":F.stop?"ink2":"marker"})});for(let F of Object.values(G)){let K=this.rowsOf(F.rows,this.T.step,C,!0).h,N=z[F.from],Z=z[F.to];if(N==null||Z==null)continue;if(N===Z){let V=j[`${T[F.from]},${N}`],tt=V.indexOf(F.from),it=V.indexOf(F.to);if(Math.abs(tt-it)===1){let Ct=V[Math.max(tt,it)];nt[Ct]=Math.max(nt[Ct]||0,K+24+(this.K[Ct].badges.length?14:0))}}else if(Math.abs(N-Z)===1){let V=Math.min(N,Z),tt=N<Z?F.to:F.from;at[V]=Math.max(at[V],K+28+(this.K[tt].badges.length?14:0))}else{let V=Math.min(N,Z);at[V]=Math.max(at[V],Math.min(K+24,120))}}}}let St={};if(Pt)(t.callouts||[]).forEach((v,C)=>{if(v.link||!v.block||T[v.block]==null)return;let S=P[T[v.block]],O=Math.max(96,(gt?Math.min(S,gt-24):S)-24),G=dt(v.text,O,this.T.note),F=Math.max(...G.map((N)=>lt(N,this.T.note)))+24,K=G.length*this.T.note.lh+18;(St[v.block]=St[v.block]||[]).push({ci:C,c:v,lines:G,w:F,h:K})});let Ot=(v)=>St[v]?St[v].reduce((C,S)=>C+S.h+10,0):0;for(let v of Object.values(j))for(let C=1;C<v.length;C++){let S=Ot(v[C-1]);if(S)nt[v[C]]=S+(nt[v[C]]?Math.max(18,nt[v[C]]+(this.K[v[C]].badges.length?14:0)):18)}let Lt=(v,C)=>C===0?0:Math.max(this.L.stack,nt[v]||0),Dt=(v)=>v.reduce((C,S,O)=>C+Y[S]+Lt(S,O),0),ee={};for(let v of Object.values(j)){let C=0;v.forEach((S,O)=>{C+=Lt(S,O),ee[S]=C,C+=Y[S]})}for(let v of Object.values(j)){let C=v[0];if(this.K[C].kind!=="service")continue;let S=c(C).filter((O)=>z[O]===z[C]&&T[O]!==T[C]&&this.K[j[`${T[O]},${z[O]}`][0]].kind!=="service").map((O)=>ee[O]+Math.min(Y[O],80));Y[C]=Math.max(Y[C],...S)}let It=Array(w).fill(0),Et=Array(w).fill(0);for(let[v,C]of Object.entries(j)){let S=Number(v.split(",")[1]),O=Dt(C);It[S]=Math.max(It[S],O),Et[S]=Math.max(Et[S],O+Ot(C[C.length-1]))}let Rt=i&&!s&&new Set(Object.values(e?R:$).map((v)=>v%3)).size>1,Ut=this.L.margin+(!e&&Rt?this.L.lane:0),Ft=[],Qt=Ut;for(let v=0;v<k;v++)Ft[v]=Qt,Qt+=P[v]+(v<k-1?ut[v]:0);let _t=Qt,de=_t-Ut,Ae=gt?Math.min(Math.max(de,300),gt):Math.max(de,300),zt=s?[]:dt(t.thesis,Ae,this.ty.thesis),jt=this.L.margin,Zt=jt+zt.length*this.ty.thesis.lh,Yt=Zt+(s?14:e&&Rt?64:62),M=[],H=Yt;for(let v=0;v<w;v++)M[v]=H,H+=Et[v]+(v<w-1?at[v]:0);let D=H,q={};for(let[v,C]of Object.entries(j)){let[S,O]=v.split(",").map(Number),G=M[O];C.forEach((F,K)=>{G+=Lt(F,K),q[F]={x:Ft[S],y:G,w:P[S],h:Y[F]},G+=Y[F]})}let _=new Map,J={};for(let[v,C]of Object.entries(St)){let S=q[v];if(!S)continue;let O=S.y+S.h+10;for(let G of C){let F={x:S.x+Math.max(0,(S.w-G.w)/2),y:O,w:G.w,h:G.h},K=ct(F,4);_.set(G.ci,{r:K,inner:F,lines:G.lines,text:G.c.text}),J[`__note_${G.ci}`]=K,O+=G.h+10}}let et=(v,C)=>{let S=v.map((N)=>q[N]),O=Math.min(...S.map((N)=>N.x)),G=Math.min(...S.map((N)=>N.y)),F=Math.max(...S.map((N)=>N.x+N.w)),K=Math.max(...v.map((N)=>q[N].y+q[N].h+Math.max(this.sil(this.K[N])==="chip"?8:0,Ot(N))));return{x:O-C,y:G-C,w:F-O+C*2,h:K-G+C*2}},ot=(v)=>{let C=Math.min(...v.map((O)=>O.x)),S=Math.min(...v.map((O)=>O.y));return{x:C,y:S,w:Math.max(...v.map((O)=>O.x+O.w))-C,h:Math.max(...v.map((O)=>O.y+O.h))-S}},rt=[],ft={};for(let v of t.frames){if(v.scope==="machine")continue;let C=t.blocks.filter((O)=>O.frame===v.id).map((O)=>O.id);if(!C.length)continue;let S=et(C,this.L.frame);if(v.scope==="process")ft[v.id]=S;rt.push({f:v,rect:S})}for(let v of t.frames.filter((C)=>C.scope==="machine")){let C=t.blocks.filter((O)=>O.frame===v.id).map((O)=>O.id),S=[...C.length?[et(C,this.L.frame)]:[],...t.frames.filter((O)=>O.parent===v.id&&ft[O.id]).map((O)=>ct(ft[O.id],this.L.inset))];if(S.length)rt.push({f:v,rect:ot(S)})}rt.sort((v,C)=>(v.f.scope==="machine"?0:1)-(C.f.scope==="machine"?0:1));let bt=zt.length?Math.max(...zt.map((v)=>lt(v,this.ty.thesis)))+6:0,Tt=[...t.blocks.map((v)=>ct(q[v.id],v.critical&&!s?14:2)),...Object.values(J),...t.blocks.map((v)=>this.marksZone(v.id,q[v.id])).filter(Boolean),...bt?[{x:Ut,y:jt,w:bt,h:Zt-jt+8}]:[]],Xt=[...Tt];for(let v of rt){let C=lt(v.f.label,this.ty.frame)+10,S=this.ty.frame.lh+2,O=v.rect,G={x:O.x+14,y:O.y-S/2,w:C,h:S},F={x:O.x+14,y:O.y+O.h-S/2,w:C,h:S},K=v.f.scope==="process"?[F,{...F,x:O.x+O.w-14-C},G]:[G,{...G,x:O.x+O.w-14-C}],N=(tt)=>Xt.filter((it)=>Se(ct(tt,2),it)),Z=(tt)=>!N(tt).length,V=K.find(Z);if(!V&&v.f.scope!=="process"){let tt={...G,y:Math.min(...N(G).map((Ct)=>Ct.y))-S-3},it=tt.y+S/2;if(O.y-it<=40&&Z(tt))V=tt,v.rect={...O,y:it,h:O.h+O.y-it}}if(!V&&s){v.label=null;continue}if(!V)V=[...K,F,{...F,x:O.x+O.w-14-C}].map((tt)=>[tt,Xt.reduce((it,Ct)=>it+Se(tt,Ct),0)]).sort((tt,it)=>tt[1]-it[1])[0][0];v.label=V,Xt.push(ct(V,3))}let ke=[];if(Rt&&e)for(let v=0;v<k;v++){let C=t.blocks.filter((O)=>T[O.id]===v).map((O)=>r[O.id]),S=R[v]===0?t.lanes[0]:C.every((O)=>O===2)?t.lanes[2]:t.lanes[1];ke.push({text:S,x:Ft[v],y:Yt-40,w:P[v],vertical:!1})}else if(Rt)for(let v=0;v<w;v++)ke.push({text:t.lanes[$[v]%3],x:this.L.margin-6,y:M[v],h:It[v],vertical:!0});let ye=[...Object.values(q),...Object.values(J),...rt.flatMap((v)=>v.label?[v.rect,v.label]:[v.rect]),...zt.length?[{x:Ut,y:jt,w:Math.max(de,bt),h:Zt-jt}]:[]],ve=ot(ye),se=this.st.stack&&k===1?22:40,ne=[Ft[0]-se,...Ft.slice(0,-1).map((v,C)=>v+P[C]+ut[C]/2),_t+se],oe=[Yt-26,...M.slice(0,-1).map((v,C)=>v+Et[C]+at[C]/2),D+40];return{box:q,text:Q,frames:rt,lanes:ke,thesis:{x:Ut,y:jt,lines:zt,w:bt},vg:ne,hg:oe,ext:ve,colX:Ft,colW:P,rowY:M,rowH:It,gx:T,gy:z,col:d,fixed:Tt,noteSpots:_,noteObs:J}}route(){let t=this.G,e=this.B,s=rs({...t.box,...t.noteObs},t.vg,t.hg,t.frames.map((p)=>p.label).filter(Boolean)),n=this.st.stack&&t.colX.length===1?t.vg[t.vg.length-1]:null,o=n==null?null:new Set((e.callouts||[]).filter((p)=>p.link).map((p)=>{let[l,d]=p.link.map((g)=>e.owner[g]);return e.links.findIndex((g)=>g.from===l&&g.to===d||g.from===d&&g.to===l)}).filter((p)=>p>=0)),a=n==null?null:new Set(e.paths.flatMap((p)=>p.steps.filter((l)=>l.from!==l.to).map((l)=>this.linkFor(l.from,l.to))).filter((p)=>p>=0)),i=e.links.map((p,l)=>l).sort((p,l)=>(this.SM.on[l]?1:0)-(this.SM.on[p]?1:0)||(this.rec.has(p)?1:0)-(this.rec.has(l)?1:0)||(e.links[p].kind==="sync"?0:1)-(e.links[l].kind==="sync"?0:1)||p-l),c=[],r=[],f={};for(let p of i){let l=e.links[p],d=!this.SM.on[p]&&(o?.has(p)||a?.has(p))?n:null,g=s(l.from,l.to,c,d,o?.has(p)?200:40),h=[l.from,l.to].sort().join("|"),b=f[h]=(f[h]||0)+1;if(b>1&&g.straight){let x=(b%2===0?1:-1)*Math.ceil((b-1)/2)*10,L=g.pts[0][1]===g.pts[1][1]?1:0;for(let E of g.pts)E[L]+=x}r[p]=g,c.push(g.pts)}cs(r),this.spread(r);let u=[...r.filter(Boolean).map((p)=>p.pts),...this.SM.rails.map((p)=>he([...r[p.link].pts].reverse(),-13))],m=(p)=>u.some((l)=>this.crossesRect(l,ct(p,3)));for(let p of t.frames){let l=p.label;if(!l||!m(l))continue;let d=[...t.fixed,...t.frames.filter((x)=>x!==p&&x.label).map((x)=>ct(x.label,3))],g=(x)=>!m(x)&&d.every((L)=>!Se(x,L)),b=[...new Set([l.y,p.rect.y-l.h/2,p.rect.y+p.rect.h-l.h/2])].flatMap((x)=>Array.from({length:Math.max(0,Math.floor((p.rect.w-l.w-28)/12)+1)},(L,E)=>({...l,x:p.rect.x+14+E*12,y:x}))).find(g);if(b)Object.assign(l,b)}this.go=s,this.taken=c,this.routes=r}spread(t){let e=new Map,s=this.B;t.forEach((o,a)=>{if(!o||o.loose)return;let i=s.links[a];[[0,i.from],[o.pts.length-1,i.to]].forEach(([c,r])=>{let f=o.pts[c],u=this.G.box[r],m=Math.abs(f[0]-u.x)<1?"l":Math.abs(f[0]-u.x-u.w)<1?"r":Math.abs(f[1]-u.y)<1?"t":"b",p=`${r}:${m}`;if(!e.has(p))e.set(p,[]);e.get(p).push({r:o,pi:c,ax:m==="l"||m==="r"?1:0,bx:u})})});let n=(o,a)=>{if(o.r.straight)for(let i of o.r.pts)i[o.ax]+=a;else{o.r.pts[o.pi][o.ax]+=a;let i=o.pi===0?1:o.pi-1;o.r.pts[i][o.ax]+=a}};for(let o of e.values()){if(o.length<2)continue;o.sort((a,i)=>a.r.pts[a.pi][a.ax]-i.r.pts[i.pi][i.ax]);for(let a=1;a<o.length;a++){let i=o[a-1].r.pts[o[a-1].pi][o[a-1].ax],c=o[a],r=c.r.pts[c.pi][c.ax];if(r-i>=16)continue;let f=c.ax===1?c.bx.y+c.bx.h-8:c.bx.x+c.bx.w-8;n(c,Math.min(i+16,f)-r)}}for(let[o,a]of e){if(!o.endsWith(":t"))continue;let i=a[0].bx,c=this.marksZone(o.slice(0,-2),i);if(!c)continue;let r=c.x-10;for(let f of[...a].sort((u,m)=>m.r.pts[m.pi][0]-u.r.pts[u.pi][0])){let u=f.r.pts[f.pi][0];if(u<=r){r=u-16;continue}if(r<i.x+8)break;n(f,r-u),r-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>ct(s,3));for(let s of Object.values(t.noteObs||{}))e.push(ct(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,o]=t[s],[a,i]=t[s+1];if(Math.max(n,a)>e.x&&Math.min(n,a)<e.x+e.w&&Math.max(o,i)>e.y&&Math.min(o,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[o,a]of Object.entries(e||{}))if(a!=null)n.setAttribute(o,a);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,o,a,i){let c=this.el("text",{x:e,y:s,"font-size":o.size,"font-weight":o.weight,class:`${o.sans?"t-sans ":""}${a||""}`,"text-anchor":i||"start"},t);return n.forEach((r,f)=>{let u=this.el("tspan",{x:e,dy:f===0?0:o.lh},c);u.textContent=r}),c}render(){this.G=this.arrange(),this.route();let t=this.G;if(this.band=this.frameBand(),this.band&&t.thesis.lines.length)t.thesis.x=yt(t.thesis.x,this.band.x0,Math.max(this.band.x0,this.band.x1-t.thesis.w)),t.ext=this.union([...Object.values(t.box),...Object.values(t.noteObs),...t.frames.flatMap((a)=>a.label?[a.rect,a.label]:[a.rect]),{x:t.thesis.x,y:t.thesis.y,w:t.thesis.w,h:t.thesis.lines.length*this.ty.thesis.lh}]);this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let o=this.el("g",{class:"overview"},this.svg);this.layers={ov:o,frames:this.el("g",{},o),lanes:this.el("g",{class:"lanes"},o),links:this.el("g",{},o),captions:this.el("g",{},o),spineRing:this.el("g",{class:"spine"},o),pathRing:this.el("g",{},o),blocks:this.el("g",{},o),spine:this.el("g",{class:"spine"},o),labels:this.el("g",{},o),notes:this.el("g",{},o),path:this.el("g",{class:"pathlayer"},o),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let a of this.B.blocks)this.drawBlock(a);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,o)=>{if(n&&!this.rec.has(o))for(let[a,i]of n.pts)t.push({x:a-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=wt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((o)=>lt(o,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=xn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=wt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let o=t.label;if(o)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),o.x+5,o.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),o=lt(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],a=this.text(this.layers.lanes,t.x,s,o,this.T.lane,"t-caps t-ink3","middle");a.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),a.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(m,p,l)=>this.R(m,p,l),s=(m)=>this.O(m);return{gear:(m,p,l,d)=>{e("k-ink2",t.circle(p,l,d*2,s({strokeWidth:1.6})),m),e("k-ink2",t.circle(p,l,d*0.8,s({strokeWidth:1.3})),m);for(let g=0;g<8;g++){let h=g*Math.PI/4;e("k-ink2",t.line(p+Math.cos(h)*d,l+Math.sin(h)*d,p+Math.cos(h)*(d+4),l+Math.sin(h)*(d+4),s({strokeWidth:2,roughness:0.6})),m)}},person:(m,p,l,d,g)=>{let h=g||"k-ink2";e(h,t.circle(p,l,16*d,s({strokeWidth:1.6})),m),e(h,t.line(p,l+8*d,p,l+30*d,s({strokeWidth:1.6})),m),e(h,t.line(p-11*d,l+16*d,p+11*d,l+16*d,s({strokeWidth:1.6})),m),e(h,t.line(p,l+30*d,p-9*d,l+44*d,s({strokeWidth:1.6})),m),e(h,t.line(p,l+30*d,p+9*d,l+44*d,s({strokeWidth:1.6})),m)},key:(m,p,l,d,g)=>{let h=g||"k-ink2";e(h,t.circle(p,l,34*d,s({strokeWidth:1.8})),m),e(h,t.circle(p,l,10*d,s({strokeWidth:1.4})),m),e(h,t.line(p+17*d,l,p+78*d,l,s({strokeWidth:2})),m),e(h,t.line(p+60*d,l,p+60*d,l+13*d,s({strokeWidth:2})),m),e(h,t.line(p+72*d,l,p+72*d,l+10*d,s({strokeWidth:2})),m)},cycle:(m,p,l,d,g,h)=>{let b=g||"k-ink2",x=h||1.8,L=-0.3,E=Math.PI*1.65,B=(R)=>[p+Math.cos(R)*d,l+Math.sin(R)*d],[T,z]=B(-0.3),[k,w]=B(E);e(b,t.path(`M ${T} ${z} A ${d} ${d} 0 1 1 ${k} ${w}`,s({strokeWidth:x})),m);let $=Math.atan2(Math.cos(E),-Math.sin(E));e(b,t.line(k,w,k-Math.cos($-0.5)*7,w-Math.sin($-0.5)*7,s({strokeWidth:x})),m),e(b,t.line(k,w,k-Math.cos($+0.5)*7,w-Math.sin($+0.5)*7,s({strokeWidth:x})),m)},plug:(m,p,l)=>{e("k-ink2",t.rectangle(p-8,l-4,16,12,s({strokeWidth:1.6})),m),e("k-ink2",t.line(p-4,l-4,p-4,l-11,s({strokeWidth:1.8})),m),e("k-ink2",t.line(p+4,l-4,p+4,l-11,s({strokeWidth:1.8})),m),e("k-ink2",t.line(p,l+8,p,l+14,s({strokeWidth:1.6})),m)},shield:(m,p,l)=>e("k-ink2",t.path(`M ${p} ${l-9} L ${p+8} ${l-6} L ${p+7} ${l+3} Q ${p+4} ${l+8} ${p} ${l+10} Q ${p-4} ${l+8} ${p-7} ${l+3} L ${p-8} ${l-6} Z`,s({strokeWidth:1.5})),m),prompt:(m,p,l)=>{e("k-ink2",t.linearPath([[p-7,l-5],[p-1,l],[p-7,l+5]],s({strokeWidth:1.6})),m),e("k-ink2",t.line(p+1,l+6,p+8,l+6,s({strokeWidth:1.6})),m)},sheet:(m,p,l)=>{e("k-ink2",t.polygon([[p-7,l-9],[p+3,l-9],[p+7,l-5],[p+7,l+9],[p-7,l+9]],s({strokeWidth:1.4})),m)}}}glyph(t,e,s,n,o,a){let i=this.rc,c=a||"k-ink2",r=o/44,f=Math.max(1.1,1.7*Math.min(1,r*1.15)),u=(k)=>this.O({strokeWidth:f,roughness:0.7,bowing:0.6,...k}),m=(k)=>s+k*r,p=(k)=>n+k*r,l=(k)=>this.R(c,k,e),d=(k,w,$,R,A)=>l(i.line(m(k),p(w),m($),p(R),u(A))),g=(k,w)=>l(i.linearPath(k.map(([$,R])=>[m($),p(R)]),u(w))),h=(k,w)=>l(i.polygon(k.map(([$,R])=>[m($),p(R)]),u(w))),b=(k,w,$,R)=>l(i.circle(m(k),p(w),$*r,u(R))),x=(k,w,$,R,A)=>l(i.rectangle(m(k),p(w),$*r,R*r,u(A))),L=(k,w,$,R,A)=>l(i.ellipse(m(k),p(w),$*r,R*r,u(A))),E=(k,w)=>l(i.path(k.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,($,R,A)=>`${m(+R)} ${p(+A)}`),u(w))),B=(k,w,$)=>{g([[k-Math.cos($-0.55)*6,w-Math.sin($-0.55)*6],[k,w],[k-Math.cos($+0.55)*6,w-Math.sin($+0.55)*6]])},T=(k,w,$,R)=>{d(k,w,$,R),B($,R,Math.atan2(R-w,$-k))},z={relay:()=>{d(-20,-7,20,-7),d(-20,7,20,7),T(-14,-1,10,-1),T(14,13,-10,13),g([[-20,-15],[-20,15]]),g([[20,-15],[20,15]])},gate:()=>{d(-20,20,20,20),d(0,2,0,20,{strokeWidth:f*1.4}),b(0,-2,9),d(4,-2,22,-2),d(-2,2,-11,17),d(-2,-6,-11,-21),x(-6,16,12,4)},router:()=>{d(-21,0,-6,0),T(-6,0,18,-15),T(-6,0,20,0),T(-6,0,18,15),b(-6,0,5)},guard:()=>{h([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),g([[-7,0],[-2,6],[8,-7]],{strokeWidth:f*1.3})},queue:()=>{for(let k of[-13,0,13])d(-21,k+6,8,k+6,{strokeWidth:f*0.7}),x(-19,k-4,7,8),x(-9,k-4,7,8);d(12,-19,12,19,{strokeWidth:f*1.6}),T(13,0,22,0)},pool:()=>{x(-12,-19,30,22),x(-16,-12,30,22),x(-20,-5,30,22),b(-5,6,8),d(-5,1,-5,6),d(-5,6,-1,8)},log:()=>{for(let k=0;k<4;k++)x(-21+k*10,-3,9,12);d(19,-3,19,9,{strokeLineDash:[2,3]}),T(14,-20,14,-7)},recovery:()=>{L(0,-2,16,6),d(-8,-2,-8,8),d(8,-2,8,8),E("M -8,8 Q 0,12 8,8"),E("M 13,-14 A 18 18 0 1 1 -14,-13"),B(-14,-13,-2.3)},handoff:()=>{x(-22,-9,14,18,{strokeLineDash:[4,3]}),x(8,-9,14,18),T(-6,0,6,0),h([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{E("M -21,0 Q 0,-20 21,0"),E("M -21,0 Q 0,20 21,0"),b(0,0,13),b(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{b(-10,0,18),b(-10,0,6),d(-1,0,21,0),d(15,0,15,7),d(20,0,20,5)},budget:()=>{E("M -19,8 A 19 19 0 0 1 19,8");for(let k of[-160,-125,-90,-55,-20]){let w=k*Math.PI/180;d(Math.cos(w)*15,8+Math.sin(w)*15,Math.cos(w)*19,8+Math.sin(w)*19)}T(0,8,11,-5),d(-21,13,21,13)},timer:()=>{b(0,0,38),d(0,0,0,-12),d(0,0,9,5);for(let[k,w]of[[0,-16],[16,0],[0,16],[-16,0]])d(k*0.85,w*0.85,k,w)},uploader:()=>{E("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),T(0,20,0,-6),d(-12,20,12,20)},codec:()=>{E("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),E("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),d(-3,-3,3,-3),d(-3,4,3,4)},compactor:()=>{for(let k of[-9,0,9])d(-6,k,6,k,{strokeWidth:f*1.3});T(-21,0,-10,0),T(21,0,10,0),d(-21,-14,-21,14),d(21,-14,21,14)},sweeper:()=>{d(16,-20,-2,4,{strokeWidth:f*1.3}),h([[-2,2],[5,8],[-6,20],[-18,12]]);for(let k of[0.3,0.6])d(-2+7*k,2+6*k,-18+18*k,12+8*k);b(12,16,2.5),b(18,12,2)},cache:()=>{h([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{b(0,0,36),d(-6,-9,-6,4,{strokeWidth:f*1.5}),d(6,-9,6,4,{strokeWidth:f*1.5}),d(0,10,0,16)},ui:()=>{x(-21,-15,42,30),d(-21,-7,21,-7);for(let k=0;k<3;k++)b(-16+k*6,-11,3);x(-15,-2,14,11),d(4,0,15,0),d(4,6,12,6)},tool:()=>{x(-21,-15,42,30),g([[-13,-6],[-5,0],[-13,6]],{strokeWidth:f*1.3}),d(-1,7,11,7,{strokeWidth:f*1.3})},docs:()=>{h([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),g([[6,-20],[6,-11],[15,-11]]);for(let k of[-4,3,10])d(-8,k,9,k,{strokeWidth:f*0.8})},sdk:()=>{h([[-15,-6],[5,-6],[5,16],[-15,16]]),h([[-15,-6],[-6,-16],[14,-16],[5,-6]]),h([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{b(0,0,22),b(0,0,8);for(let k=0;k<8;k++){let w=k*Math.PI/4;d(Math.cos(w)*11,Math.sin(w)*11,Math.cos(w)*16,Math.sin(w)*16,{strokeWidth:f*1.4})}}};(z[t]||z.module)()}storeGlyph(t,e,s,n,o,a){let i=o/44,c={x:s-20*i,y:n-16*i,w:40*i,h:30*i},r=os[t]||"pages";if(r==="key"){this.glyph("keys",e,s,n,o,a);return}this.outline(r,e,c,{cls:a||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let o=this.rc,a=(h,b)=>this.R(h,b,e),{mini:i,cls:c,...r}=n,f=(h)=>this.O({...r,...h}),{x:u,y:m,w:p,h:l}=s,d=c||"k-ink",g=i||1;if(t==="cylinder"){let h=10*g;a(d,o.ellipse(u+p/2,m+h,p,h*2,f())),a(d,o.line(u,m+h,u,m+l-h,f())),a(d,o.line(u+p,m+h,u+p,m+l-h,f())),a(d,o.path(`M ${u} ${m+l-h} A ${p/2} ${h} 0 0 0 ${u+p} ${m+l-h}`,f()));return}if(t==="bucket"){let h=13*g,b=Math.min(16*g,p*0.08);a(d,o.ellipse(u+p/2,m+h,p,h*2,f())),a(d,o.line(u,m+h,u+b,m+l,f())),a(d,o.line(u+p,m+h,u+p-b,m+l,f())),a(d,o.path(`M ${u+b} ${m+l} Q ${u+p/2} ${m+l+9*g} ${u+p-b} ${m+l}`,f()));return}if(t==="key"||t==="external"){let h=12*g;a(d,o.path(`M ${u+h} ${m} L ${u+p-h} ${m} Q ${u+p} ${m} ${u+p} ${m+h} L ${u+p} ${m+l-h} Q ${u+p} ${m+l} ${u+p-h} ${m+l} L ${u+h} ${m+l} Q ${u} ${m+l} ${u} ${m+l-h} L ${u} ${m+h} Q ${u} ${m} ${u+h} ${m} Z`,f()));return}if(t==="page"){a(d,o.polygon([[u,m],[u+p-18,m],[u+p,m+18],[u+p,m+l],[u,m+l]],f())),a(d,o.polygon([[u+p-18,m],[u+p-18,m+18],[u+p,m+18]],f({strokeWidth:1.4})));return}if(a(d,o.rectangle(u,m,p,l,f())),t==="service")a(d,o.line(u+6,m+4,u+6,m+l-4,f({strokeWidth:1.4})));if(t==="app"){a(d,o.line(u,m+20,u+p,m+20,f({strokeWidth:1.6})));for(let h=0;h<3;h++)a("k-ink2",o.circle(u+13+h*12,m+10,6,f({strokeWidth:1.2})))}if(t==="package")a(d,o.line(u,m+14,u+p,m+14,f({strokeWidth:1.4}))),a("k-ink2",o.line(u+p/2,m,u+p/2,m+14,f({strokeWidth:1.4})));if(t==="pages")a("k-ink3",o.linearPath([[u+6,m],[u+6,m-6],[u+p+6,m-6],[u+p+6,m+l-6],[u+p,m+l-6]],f({strokeWidth:1.3})));if(t==="chip")for(let h=0;h<7;h++){let b=u+(h+0.5)*p/7;a(d,o.line(b,m+l,b,m+l+8*g,f({strokeWidth:1.8*Math.max(g,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],o=n.k,a=this.sil(t),{x:i,y:c,w:r,h:f}=s;this.seed=wt(`block-${t.id}`);let u=!!this.o.compact,m=this.el("g",{class:"block","data-block":t.id,tabindex:u?null:0,role:u?null:"button","aria-label":u?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:c-8,width:r+16,height:f+16},m);let p=this.el("g",{class:"ring"},m);this.R("k-hl",this.rc.rectangle(i-7,c-7,r+14,f+14,this.O({strokeWidth:5,roughness:1.8})),p),this.el("rect",{class:"paper",x:i+2,y:c+2,width:r-4,height:f-4,rx:6},m);let l=this.doodle(),d=this.unbuilt(t),g={strokeWidth:2.3,...d?{strokeLineDash:[9,6],roughness:1.5}:{}};if(a==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,c+f-15,r-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),m);if(this.outline(a,m,s,g),m.addEventListener("click",(B)=>{if(this.dragMoved)return;B.stopPropagation(),this.pickShape(t.id)}),m.addEventListener("keydown",(B)=>{if(B.key==="Enter"||B.key===" ")B.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:m,box:s},u){if(this.text(m,i+o.l,c+o.t+this.ty.name.size-3,n.name,this.ty.name,""),d)this.pill(m,i+o.l,c+f-o.b-19,t.status,"warn");this.drawBadges(t,m);return}if(a==="actor")l.person(m,i+r-22,c+16,0.62),this.R("k-ink2",this.rc.rectangle(i+r-44,c+22,11,19,this.O({strokeWidth:1.3})),m);if(a==="service")l.gear(m,i+r-21,c+25,7);if(a==="worker")l.cycle(m,i+r-21,c+25,8);if(a==="external")l.plug(m,i+r-21,c+25);if(a==="key")l.key(m,i+r-42,c+28,0.38);if(t.kind==="log")for(let B=0;B<4;B++)this.R("k-ink2",this.rc.rectangle(i+r-o.r-68+B*17,c+f-o.b-15,13,9,this.O({strokeWidth:1.1,roughness:0.7})),m);let h=c+o.t+this.ty.name.size-3;this.text(m,i+o.l,h,n.name,this.ty.name,""),h+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(m,i+o.l,h,n.role,this.T.role,"t-ink2");let b=c+o.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(m,i+o.l,b,n.strip),b+=44;for(let B of n.heaps){let T=Math.max(46,B.lines.length*this.T.heap.lh+18);this.drawHeapIn(m,B,{x:i+10,y:b,w:r-20,h:T}),b+=T+8}let x=this.tagOf(t),L=c+f-o.b-19,E=i+o.l;if(x)E=this.pill(m,E,L,x,"")+6;if(d)this.pill(m,E,L,t.status,"warn");this.drawBadges(t,m)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let o=this.el("g",{class:"strip"},t);n.forEach((a,i)=>{let c=e+16+i*46;if(this.glyph((this.shapeOf(a)||{}).shape||"module",o,c,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(c+19,s+18,c+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),o)}),this.el("title",{},o).textContent=n.map((a)=>this.labelOf(a)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return lt(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,o){let a=this.pillW(n),i=this.el("g",{class:`pill ${o}`},t);return this.el("rect",{x:e,y:s,width:a,height:19,rx:9.5},i),this.text(i,e+7,s+14,[n.toUpperCase()],this.T.tag,`t-caps ${o==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+a}markList(t,e,s,n){let o=n.size+9;return t.map((a)=>{let i=a.tone==="ask",c=i?`? ${a.text}`:Me[a.tone]?`${Me[a.tone]} ${a.text}`:a.text,r=lt(c,n)+16,f=e-r;return e=f-6,i?{d:a,label:c,ask:i,x:f,y:s-3,w:r,h:27,ty:n}:{d:a,label:c,ask:i,x:f,y:s-o/2+7,w:r,h:o,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((a)=>a.x)),o=Math.min(...s.map((a)=>a.y));return{x:n-4,y:o-3,w:Math.max(...s.map((a)=>a.x+a.w))-n+8,h:Math.max(...s.map((a)=>a.y+a.h))-o+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=ct(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let c=this.el("g",{class:"bub"},t);this.el("title",{},c).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(c,e.x,e.y,e.w),this.text(c,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let o={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],a=this.el("g",{class:`bd ${yn[e.d.tone]}`},t);this.el("title",{},a).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},a),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},a);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},a);if(Me[e.d.tone]){let c=this.el("tspan",{class:o},i);c.textContent=Me[e.d.tone];let r=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":o},i);r.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${o}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let a=1;a<t.length-1;a++){let[i,c]=t[a-1],[r,f]=t[a],[u,m]=t[a+1],p=Math.hypot(r-i,f-c)||1,l=Math.hypot(u-r,m-f)||1,d=Math.min(s,p/2,l/2);n+=` L ${r-(r-i)/p*d} ${f-(f-c)/p*d} Q ${r} ${f} ${r+(u-r)/l*d} ${f+(m-f)/l*d}`}let o=t[t.length-1];return`${n} L ${o[0]} ${o[1]}`}drawArrow(t,e,s,n,o,a,i){this.R(a,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[c,r]=e[e.length-2],[f,u]=e[e.length-1],m=Math.atan2(u-r,f-c),p=9+s*1.6,l=(h)=>[f-Math.cos(m)*h,u-Math.sin(m)*h],d=(h,b)=>[f-Math.cos(m)*(h+p)+Math.cos(m+Math.PI/2)*b*p*0.5,u-Math.sin(m)*(h+p)+Math.sin(m+Math.PI/2)*b*p*0.5];if(o==="fill"){let[h,b,x]=[l(0),d(0,1),d(0,-1)];this.el("path",{d:`M ${h[0]} ${h[1]} L ${b[0]} ${b[1]} L ${x[0]} ${x[1]} Z`,class:i},t);return}let g=(h)=>{let b=l(h),x=d(h,1),L=d(h,-1);this.R(a,this.rc.linearPath([x,b,L],this.O({strokeWidth:s,roughness:0.6})),t)};if(g(0),o==="double")g(7)}drawAck(){if(this.o.compact)return;this.seed=wt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((L)=>this.SM.on[L].includes(t)),n=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,[o,a]=n;if(this.band&&n.length>2){let L=-1;for(let E=0;E<n.length-1;E++){let B=Math.hypot(n[E+1][0]-n[E][0],n[E+1][1]-n[E][1]);if(B>L)L=B,o=n[E],a=n[E+1]}}let i=Math.abs(o[1]-a[1])<Math.abs(o[0]-a[0]),c=(L)=>{let E=o[0]+(a[0]-o[0])*L,B=o[1]+(a[1]-o[1])*L;return{cx:E,cy:B,bar:i?{x:E-4,y:B-19,w:8,h:38}:{x:E-19,y:B-4,w:38,h:8}}},r=this.obstacles(),f=(L)=>r.reduce((E,B)=>E+Se(ct(L.bar,2),B),0),u=[0.3,0.2,0.42,0.12,0.55,0.65].map(c).filter((L)=>this.place.free(ct(L.bar,6))),m=[...this.routes.filter(Boolean).map((L)=>L.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],p=(L)=>!m.some((E)=>this.crossesRect(E,L)),l=[this.waitSize(e,140),this.waitSize(e,80)],d=({cx:L,cy:E,bar:B},T)=>(i?[[B.x+B.w+3,E-T.h-3],[B.x+B.w+3,E+3],[B.x-T.w-3,E-T.h-3],[B.x-T.w-3,E+3],[L-T.w/2,B.y-T.h-2],[L-T.w/2,B.y+B.h+2]]:[[B.x+B.w+4,E-T.h/2],[B.x-T.w-4,E-T.h/2],[L+3,B.y-T.h-2],[L+3,B.y+B.h+2]]).map(([z,k])=>({x:z,y:k,w:T.w,h:T.h})),g=(L)=>!this.band||L.x>=this.band.x0&&L.x+L.w<=this.band.x1,h=[!0,!1].flatMap((L)=>[!0,!1].flatMap((E)=>u.flatMap((B)=>l.flatMap((T)=>d(B,T).filter((z)=>this.place.free(z)&&(!L||g(z))&&(!E||p(z))).map((z)=>({x:B,r:z,z:T}))))))[0],b=h?h.x:u[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(c).reduce((L,E)=>f(E)<f(L)?E:L);this.place.add(ct(b.bar,3)),this.checks[`bar${t}`]=ct(b.bar,3);let x=h?{r:h.r,z:h.z}:{r:this.place.around(l[0],ct(b.bar,4),m),z:l[0]};if(h)this.place.add(x.r);if(x.r)this.checks[`lab${t}`]=x.r;return{...b,horiz:i,cap:x}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:o,horiz:a,cap:i}=this.bars[t],c=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},c).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:o.x,y:o.y,width:o.w,height:o.h},c),this.R("k-red",this.rc.rectangle(o.x,o.y,o.w,o.h,this.O({strokeWidth:1.8,roughness:0.6})),c);for(let f=1;f<4;f++){let u=f/4;if(a)this.R("k-red",this.rc.line(o.x,o.y+o.h*u-3,o.x+o.w,o.y+o.h*u+3,this.O({strokeWidth:2.2,roughness:0.4})),c);else this.R("k-red",this.rc.line(o.x+o.w*u-3,o.y,o.x+o.w*u+3,o.y+o.h,this.O({strokeWidth:2.2,roughness:0.4})),c)}if(this.el("circle",{cx:a?s:o.x,cy:a?o.y:n,r:4,class:"disc stop"},c),this.placed.push(ct(o,4)),!i.r)return;let r=this.el("g",{class:"ack-lab"},c);this.drawRows(r,i.r,i.z,"plain"),r.querySelectorAll("text").forEach((f)=>f.setAttribute("class","t-red halo")),this.placed.push(i.r)}fitInline(){return!!(this.o.noCompact&&!this.o.dialog&&!this.o.fill)}frameW(t=this.st.stack){if(!this.fitInline()&&!(this.o.dialog&&t))return 0;let e=this.canvas.getBoundingClientRect().width;return e?Math.max(0,Math.floor(e/0.84-this.margin(!1,t)*2)-2):0}stepLabelW(t,e=[]){if(!this.st.stack||!this.band||!this.G?.colX?.length)return 0;let{x0:s,x1:n}=this.band,o=this.G.colX[0],a=o+this.G.colW[0],i=36;if(!t||t.length<2){let m=n-(a+12)-i;return Math.min(this.L.labelW,m>=68?Math.floor(m):Math.max(68,Math.floor(n-s-i-8)))}let c=[t[0],t[1],-1];for(let m=0;m<t.length-1;m++){let p=Math.abs(t[m+1][0]-t[m][0])+Math.abs(t[m+1][1]-t[m][1]);if(p>c[2])c=[t[m],t[m+1],p]}let[r,f]=c;if(Math.abs(r[0]-f[0])<1&&r[0]>a){let m=Math.min(r[1],f[1]),p=Math.max(r[1],f[1]),l=r[0];for(let g of e)for(let h=0;h<g.length-1;h++)if(Math.abs(g[h][0]-g[h+1][0])<1&&g[h][0]>l&&Math.min(g[h][1],g[h+1][1])<p&&Math.max(g[h][1],g[h+1][1])>m)l=g[h][0];let d=n-(l+12)-i;if(d>=68)return Math.min(this.L.labelW,Math.floor(d));return Math.min(this.L.labelW,Math.max(68,Math.floor(r[0]-6-s-i)))}let u=Math.abs(r[0]-f[0])<1?r[0]<o?n-(r[0]+6):Math.max(n-(r[0]+6),r[0]-6-s):n-s-8;return Math.min(this.L.labelW,Math.max(68,Math.floor(u-i)))}frameBand(){let t=this.frameW();if(!t||!this.G?.colX?.length)return null;let e=[...Object.values(this.G.box),...Object.values(this.G.noteObs||{}),...this.G.frames.flatMap((i)=>i.label?[i.rect,i.label]:[i.rect])];this.routes.forEach((i,c)=>{if(i&&!this.rec.has(c))for(let[r,f]of i.pts)e.push({x:r-6,y:f-6,w:12,h:12})});for(let i of this.SM?.rails||[]){let c=this.routes[i.link];if(!c)continue;let r=this.B.spine.steps[i.i]?.waitsFor?24:6;for(let[f,u]of he([...c.pts].reverse(),-13))e.push({x:f-r,y:u-r,w:r*2,h:r*2})}let s=Math.min(...e.map((i)=>i.x)),n=Math.max(...e.map((i)=>i.x+i.w)),o=Math.max(0,t-(n-s)),a=this.st.stack?Math.max(0,Math.min(o,26-(this.G.colX[0]-s))):o/2;return{x0:s-a,x1:n+(o-a)}}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}drawLinks(){let t=this.B,e=He(this.obstacles(),this.band||this.stackBand());this.place=e,this.placed=[];let s=this.G.frames.map(({rect:r})=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h],[r.x,r.y]]),n=[...this.routes.filter(Boolean).map((r)=>r.pts),...s];this.labEls=[],this.linkEls=[];let o=(r,f,u)=>{let m=e(r,f,u);if(m)this.placed.push(m.r);return m};this.leads=[];let a=(r,f,u)=>{if(!f||!f.leader)return;this.leads.push(f.leader),this.R(`${u||"k-ink3"} lead`,this.rc.line(f.leader[0][0],f.leader[0][1],f.leader[1][0],f.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),r)};this.leader=a,this.railPts={};for(let r of this.SM.rails)this.railPts[r.i]=he([...this.routes[r.link].pts].reverse(),-13);this.loosePts={};for(let r of this.SM.free){let f=t.spine.steps[r];if(f.from!==f.to)this.loosePts[r]=this.loose(f.from,f.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((r,f)=>{if(r.waitsFor)this.bars[f]=this.waitBar(f,r.waitsFor)});let i=t.links.map((r,f)=>f).sort((r,f)=>(this.SM.on[f]?1:0)-(this.SM.on[r]?1:0)||(this.rec.has(r)?1:0)-(this.rec.has(f)?1:0)||r-f);for(let r of i){let f=t.links[r],u=this.routes[r],m=!!this.SM.on[r],p=wn[f.kind];this.seed=wt(`link-${r}-${f.from}-${f.to}`);let l=this.rec.has(r)&&!m?" rec":"",d=this.el("g",{class:`link${l}`,"data-link":r},this.layers.links);this.drawArrow(d,u.pts,m?2.8:p.sw,m?null:p.dash,m?"fill":p.head,m?"k-marker":p.cls,m?"fh-marker":p.fh),this.linkEls[r]=d;let g=this.linkLabel(r);if(!g)continue;let h=o(g,u.pts,n.filter((x)=>x!==u.pts));if(!h)continue;let b=this.el("g",{class:`lab${l}`,"data-link":r},this.layers.labels);if(a(b,h),this.drawRows(b,h.r,g,m?"spine":"plain",m?(x,L)=>this.wireStep(x,L.n,null):null),m&&f.label){let x=this.rowsOf([{text:f.label}],this.T.link),L=this.el("g",{class:"lab plain gone","data-link":r},this.layers.labels);this.drawRows(L,{x:h.r.x+(h.r.w-x.w)/2,y:h.r.y+(h.r.h-x.h)/2,w:x.w,h:x.h},x,"plain"),this.labEls.push({g:L,i:r,plain:!0})}this.labEls.push({g:b,i:r,spine:m})}let c=this.layers.spine;for(let r of this.SM.rails){let f=this.railPts[r.i];this.seed=wt(`rail-${r.i}`);let u=this.el("g",{class:"step","data-step":r.i},c);this.drawArrow(u,f,1.6,null,"open","k-marker","fh-marker");let m=this.rowsOf([{n:r.i,text:t.spine.steps[r.i].say,tone:"marker"}],this.T.step),p=o(m,f,n);if(p)a(u,p,"k-marker"),this.drawRows(u,p.r,m,"spine");this.wireStep(u,r.i,null)}for(let r of this.SM.free){let f=t.spine.steps[r],u=this.el("g",{class:"step","data-step":r},c);this.seed=wt(`spine-free-${r}`),this.drawLoose(u,f,t.spine.steps,"marker",!1,this.T.step,r,this.el("g",{class:"step","data-step":r},this.layers.spineRing),e,n),this.wireStep(u,r,null)}this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,o]=[t,e].sort(),a=this.go(n,o,this.taken).pts;return{pts:he(n===t?a:[...a].reverse(),9)}}drawLoose(t,e,s,n,o,a,i,c,r,f=[]){let u=e.from===e.to?null:this.loose(e.from,e.to,s),m=this.stepLabelW(u?u.pts:null,f),p=this.rowsOf([{n:i,text:e.say,tone:n}],a,m||void 0,!!m),l=this.el("g",{class:"step","data-step":i}),d=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",g=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let x=this.G.box[e.from],L=this.heapBox(e),E=c||t;if(L){let z=this.el("g",{class:"hl"},E);this.R("k-hl",this.rc.rectangle(L.x-4,L.y-4,L.w+8,L.h+8,this.O({strokeWidth:8,roughness:1.2})),z),this.R(d,this.rc.rectangle(L.x-3,L.y-3,L.w+6,L.h+6,this.O({strokeWidth:2.4,roughness:1.1})),E);let k=r.around(p,{x:x.x,y:L.y,w:x.w,h:x.y+x.h-L.y},f);if(k){let w=(P,Q,Y,W)=>Q<Y?[Q,Y-3]:P>W?[P,W+3]:Array(2).fill((Math.max(P,Y)+Math.min(Q,W))/2),[$,R]=w(k.x,k.x+k.w,L.x,L.x+L.w),[A,I]=w(k.y,k.y+k.h,L.y,L.y+L.h),j=[[$,A],[R,I]];this.drawArrow(t,j,2,o?[8,6]:null,"fill",d,d.replace("k-","fh-")),this.drawRows(l,k,p,g),this.placed.push(k)}return t.append(l),l}let B=this.el("g",{class:"hl"},E);this.R("k-hl",this.rc.rectangle(x.x-9,x.y-9,x.w+18,x.h+18,this.O({strokeWidth:9,roughness:1.2})),B),this.R(d,this.rc.rectangle(x.x-6,x.y-6,x.w+12,x.h+12,this.O({strokeWidth:2.4,roughness:1.3,...o?{strokeLineDash:[10,7]}:{}})),E);let T=r.around(p,ct(x,8),f);if(T)this.drawRows(l,T,p,g),this.placed.push(T);return t.append(l),l}let h=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(u.pts),this.O({strokeWidth:12,roughness:0.5})),h),this.drawArrow(this.el("g",{class:"loose"},t),u.pts,2.6,o?[11,8]:null,"fill",d,d.replace("k-","fh-"));let b=r(p,u.pts,[...f,u.pts],f.length>0);if(b)this.leader(l,b,d),this.drawRows(l,b.r,p,g),this.placed.push(b.r);return t.append(l),l}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((o)=>t.at.includes(o)||t.flows.some((a)=>this.flows[a]&&(this.flows[a].from===o||this.flows[a].to===o)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,o){let a=e.y+3;for(let i of s.rows){let c=this.el("g",{},t);this.el("rect",{x:e.x,y:a-2,width:e.w,height:i.h+4,fill:"transparent"},c);let r=e.x+4;if(i.n!=null){let p=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:r+11,cy:a+11,r:11,class:`disc${p}`},c),this.text(c,r+11,a+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),r+=28}let f=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",u=s.ty.lh,m=i.n!=null&&i.lines.length===1?a+11-u/2:a;if(this.text(c,r,m+s.ty.size-2,i.lines,s.ty,`${f} halo`),o&&i.n!=null)o(c,i);a+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s,n)=>{let o=this.G.noteSpots&&this.G.noteSpots.get(n);if(o){this.placed.push(o.r),this.drawSticky(this.layers.notes,o.inner,o.lines,o.text);return}let a=this.st.stack&&this.band?Math.min(130,Math.max(84,this.band.x1-(this.G.colX[0]+this.G.colW[0])-52)):this.st.stack?130:176,i=dt(s.text,a,this.T.note),c=Math.max(...i.map((m)=>lt(m,this.T.note)))+24,r=i.length*this.T.note.lh+18;if(s.link){let[m,p]=s.link.map((h)=>this.B.owner[h]),l=this.B.links.findIndex((h)=>h.from===m&&h.to===p||h.from===p&&h.to===m),d=l>=0&&this.routes[l];if(!d)return;let g=this.place({w:c+8,h:r+8},d.pts,e);if(!g)return;if(this.placed.push(g.r),g.leader)this.R("k-ink3 lead",this.rc.line(g.leader[0][0],g.leader[0][1],g.leader[1][0],g.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,ct(g.r,-4),i,s.text);return}let f=this.G.box[s.block];if(!f)return;let u=this.place.around({w:c+8,h:r+8},ct(f,2),e,this.extent());if(!u)return;this.placed.push(u),this.drawSticky(this.layers.notes,ct(u,-4),i,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((p)=>p.flows)):null;this.litLinks=e?new Set(this.B.links.map((p,l)=>p.flows.some((d)=>s.has(d))?l:-1).filter((p)=>p>=0)):null;for(let p of this.labEls||[]){let l=e&&e.steps.some((g)=>g.from!==g.to&&this.linkFor(g.from,g.to)===p.i),d=!!e&&!this.litLinks.has(p.i);p.g.classList.toggle("gone",p.plain?!e||l||d:p.spine&&!!e||!!l||d)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((p)=>p instanceof Element?this.boxOf(p):p);for(let p of this.labEls||[])if(!p.g.classList.contains("gone"))n.push(this.boxOf(p.g));let o=He(n,this.band||this.stackBand()),a={};e.steps.forEach((p)=>{if(p.from!==p.to){let l=this.linkFor(p.from,p.to);if(l>=0){let d=this.B.links[l].from===p.from?"f":"r";(a[l]=a[l]||new Set).add(d)}}});let i={};e.steps.forEach((p,l)=>{if(p.from!==p.to){let d=this.linkFor(p.from,p.to);if(d>=0){let g=a[d].size>1?`${d}:${this.B.links[d].from===p.from?"f":"r"}`:String(d);(i[g]=i[g]||[]).push(l)}}});let c=e.steps.map((p)=>{if(p.from===p.to)return null;let l=this.linkFor(p.from,p.to);if(l<0)return null;let d=this.routes[l].pts;return this.B.links[l].from===p.from?d:a[l].size>1?he([...d].reverse(),-11):[...d].reverse()}),r=e.steps.map((p)=>p.from!==p.to&&this.linkFor(p.from,p.to)<0?this.loose(p.from,p.to,e.steps).pts:null),f=this.st.stack&&this.band?[...this.routes.filter((p,l)=>p&&this.litLinks.has(l)).map((p)=>p.pts),...c.filter(Boolean)]:this.routes.filter(Boolean).map((p)=>p.pts),u=[],m=new Set;e.steps.forEach((p,l)=>{let d=p.risk?"red":p.stop?"ink2":"marker",g=p.from===p.to?-1:this.linkFor(p.from,p.to);this.seed=wt(`path-${e.id}-${l}`);let h=this.el("g",{class:"step","data-step":l},t);if(g<0){let b=this.drawLoose(h,p,e.steps,d,!!p.risk,this.T.step,l,this.el("g",{class:"step","data-step":l},this.layers.pathRing),o,[...f,...r.filter((x,L)=>x&&L!==l)]);if(p.stop){let x=this.boxOf(h);this.octagon(h,x.x-12,x.y+11)}this.wireStep(b,l,e),u.push(b)}else{let b=this.B.links[g].from===p.from,x=a[g].size>1,L=c[l],E=x?`${g}:${b?"f":"r"}`:String(g),B=this.el("g",{class:"hl"},h);this.R("k-hl",this.rc.path(this.arrowPath(L),this.O({strokeWidth:12,roughness:0.5})),B);let T=d==="red"?"k-red":d==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(h,L,2.8,p.risk?[11,8]:null,"fill",T,T.replace("k-","fh-")),p.stop){let z=L.length>2?L[Math.floor(L.length/2)]:[(L[0][0]+L[1][0])/2,(L[0][1]+L[1][1])/2];this.octagon(h,z[0],z[1])}if(!m.has(E)){m.add(E);let z=i[E].map((A)=>{let I=e.steps[A];return{n:A,text:I.say,tone:I.risk?"red":I.stop?"ink2":"marker"}}),k=[...f,...r.filter(Boolean)],w=this.stepLabelW(L,k),$=this.rowsOf(z,this.T.step,w||void 0,!!w),R=o($,L,k,!0);if(R){let A=this.el("g",{class:"step","data-step":l},t);this.leader(A,R,"k-marker"),this.drawRows(A,R.r,$,"spine",(I,j)=>this.wireStep(I,j.n,e)),u.push(A)}}}this.wireStep(h,l,e)}),t.append(...u)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(o,a)=>[e+Math.cos(Math.PI/8+a*Math.PI/4)*10,s+Math.sin(Math.PI/8+a*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((o)=>o.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((w)=>this.items[w]),n=new Set(s),o=(w)=>this.items[w]&&this.items[w].type==="component",a=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=a&&a.scope==="process"?this.B.blocks.filter((w)=>w.id!==t&&w.frame===a.id).map((w)=>w.id):[],c=(w)=>{if(n.has(w))return w;let $=this.blockOf[w];if(!$||$===t)return null;return i.includes($)?`sib:${$}`:`ghost:${$}`},r=Object.values(this.flows).filter((w)=>n.has(w.from)||n.has(w.to)),f=this.walkFlows(),u=e.kind==="worker",m=(w)=>w.kind!=="control"&&(u||w.critical||w.mode==="sync"),p=r.filter((w)=>n.has(w.to)&&o(w.to)&&!n.has(w.from)&&c(w.from)&&w.kind!=="control"),l=p.filter((w)=>f.has(w.id)).sort((w,$)=>f.get(w.id)-f.get($.id)),d=p.filter((w)=>w.kind==="sync"),g=[...new Set((l.length?l:d.length?d:p).map((w)=>w.to))],h={},b=(w)=>{h[w]=0;let $=[w];while($.length){let R=$.shift();for(let A of r){if(A.from!==R||!n.has(A.to)||!o(A.to)||Object.hasOwn(h,A.to)||!m(A))continue;h[A.to]=h[R]+1,$.push(A.to)}}};for(let w of g)if(!Object.hasOwn(h,w))b(w);if(!Object.keys(h).length&&s.some(o))b(s.find(o));let x=(w)=>r.some(($)=>f.has($.id)&&($.from===w||$.to===w)),L=Object.keys(h).sort((w,$)=>h[w]-h[$]||(x($)?1:0)-(x(w)?1:0)||s.indexOf(w)-s.indexOf($)),E=new Set(L),B={};for(let w of s){if(!o(w)||E.has(w))continue;let $=r.filter((A)=>A.kind==="control"&&(A.from===w&&E.has(A.to)||A.to===w&&E.has(A.from)));if(!$.length)continue;let R=$.map((A)=>A.from===w?A.to:A.from).sort((A,I)=>h[A]-h[I])[0];B[w]=R}let T=s.filter((w)=>this.items[w].type==="store"&&this.items[w].medium==="memory"),z=s.filter((w)=>o(w)&&!E.has(w)&&!B[w]),k=s.filter((w)=>!o(w)&&!T.includes(w));return{b:e,ids:s,mine:n,node:c,touching:r,path:L,depth:h,guards:B,heap:T,rest:z,others:k,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,o=dt(s.label,n,this.T.member),a=this.shapeOf(t),i=a&&a.role?dt(a.role,n,this.T.mrole):[],c=s.status!=="live",r=a&&a.shape==="guard"?20:0;return{name:o,role:i,h:Math.max(78,14+o.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(c?20:0)+14+r)}}memberPath(t,e){let{x:s,y:n,w:o,h:a}=e;if(t==="gate")return`M ${s} ${n} L ${s+o} ${n+a*0.12} L ${s+o} ${n+a*0.88} L ${s} ${n+a} Z`;if(t==="relay")return`M ${s} ${n} H ${s+o-16} L ${s+o} ${n+a/2} L ${s+o-16} ${n+a} H ${s} L ${s+8} ${n+a/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+o} V ${n+a-24} Q ${s+o} ${n+a-8} ${s+o/2} ${n+a} Q ${s} ${n+a-8} ${s} ${n+a-24} Z`;let i=t==="watcher"?Math.min(a/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+o} V ${n+a} H ${s} Z`;return`M ${s+i} ${n} H ${s+o-i} Q ${s+o} ${n} ${s+o} ${n+i} V ${n+a-i} Q ${s+o} ${n+a} ${s+o-i} ${n+a} H ${s+i} Q ${s} ${n+a} ${s} ${n+a-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>lt(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[o,a]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,c=dt(e.name,n-i-12,this.T.link);return{w:n,h:o+c.length*this.T.link.lh+a,name:c,sil:s,top:o,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,o=this.G.box[e],a=pe.has(n.kind),i=this.walkFlows(),c={},r={},f=60,u=30,m=dt(n.name,520,this.T.title),p=dt(n.role,560,this.T.role),l=m.length*this.T.title.lh+p.length*this.T.role.lh+50,d=new Map;for(let M of s.touching){let H=s.node(M.from),D=s.node(M.to);if(!H||!D||H===D)continue;let q=[H,D].sort().join("|");if(!d.has(q))d.set(q,{a:H,z:D,flows:[],back:!1,nums:[]});let _=d.get(q);if(_.flows.push(M),H!==_.a)_.back=!0}for(let[M,H]of i){let D=this.flows[M];if(!D)continue;let q=s.node(D.from),_=s.node(D.to);if(q&&_&&q!==_){let J=d.get([q,_].sort().join("|"));if(J)J.nums.push([H,D]);continue}if(q&&q===_&&q.startsWith("ghost:")){let J=[...d.values()].filter((et)=>(et.a===q||et.z===q)&&et.nums.length).sort((et,ot)=>ot.flows.filter((rt)=>rt.critical).length-et.flows.filter((rt)=>rt.critical).length)[0];if(J)J.nums.push([H,D])}}let g=[...d.values()];for(let M of g){M.nums.sort((q,_)=>q[0]-_[0]),M.strength=Math.max(...M.flows.map((q)=>q.kind==="control"?0:q.mode==="async"?1:2));let H=M.flows.find((q)=>s.node(q.from)===M.a&&i.has(q.id))||M.flows.find((q)=>s.node(q.from)===M.a)||M.flows[0],D=M.flows.map((q)=>q.label).find(Boolean);if(M.size=M.nums.length?this.rowsOf(M.nums.map(([q,_])=>({n:q-1,text:_.label||this.walkSteps()[q-1].say,tone:"marker"})),this.T.link,104):D?this.rowsOf([{text:H.label||D}],this.T.link,104):null,H&&s.node(H.from)!==M.a)[M.a,M.z]=[M.z,M.a]}let h=new Set(s.path),b=(M)=>M.nums.length>0||[M.a,M.z].some((H)=>s.heap.includes(H)||H.startsWith("sib:"))||h.has(M.a)&&h.has(M.z)||s.guards[M.a]===M.z||s.guards[M.z]===M.a||(h.has(M.a)||h.has(M.z))&&s.mine.has(M.a)&&s.mine.has(M.z);for(let M of g)M.tier=b(M)?0:2;let x=(M)=>M.strength*10+M.flows.filter((H)=>H.critical).length;for(let M of new Set(g.flatMap((H)=>[H.a,H.z]))){if(h.has(M)||g.some((D)=>D.tier<2&&(D.a===M||D.z===M)))continue;let H=g.filter((D)=>D.a===M||D.z===M).sort((D,q)=>x(q)-x(D))[0];if(H)H.tier=1}let L=(M,H)=>Math.max(0,...g.filter((D)=>D.size&&D.tier<2&&(D.a===M&&D.z===H||D.a===H&&D.z===M)).map((D)=>D.size.w));if(a){let M=s.ids.filter((et)=>this.items[et].type==="store"),H=s.ids.filter((et)=>this.items[et].type!=="store"),D=l;for(let et of M){let ot=this.contentsCard(this.items[et]);c[et]={x:0,y:D,w:ot.w,h:ot.h},r[et]={kind:"card",card:ot},D+=ot.h+f}let q=Math.max(...M.map((et)=>c[et].w)),_=Math.max(90,...H.map((et)=>Math.max(...M.map((ot)=>L(et,ot)+30)))),J=l;for(let et of H){let ot=this.memberW(et,200),rt=this.memberSize(et,ot);c[et]={x:q+_,y:J,w:ot,h:rt.h},r[et]={kind:"member",size:rt},J+=rt.h+f}}else{let M=[];for(let S of s.path)(M[s.depth[S]]=M[s.depth[S]]||[]).push(S);let H={},D={};M.forEach((S,O)=>S.forEach((G,F)=>{H[G]=O,D[G]=F}));let q={};for(let[S,O]of Object.entries(s.guards))(q[O]=q[O]||[]).push(S);for(let[S,O]of Object.entries(q)){let G=H[S],F=Math.min(...M[G].map((Z)=>D[Z])),K=Math.max(...M[G].map((Z)=>D[Z])),N=F;O.forEach((Z,V)=>{if(H[Z]=G,V%2===0)N-=1,D[Z]=N;else K+=1,D[Z]=K;M[G].push(Z)})}let _=Object.keys(H),J=M.length,et=M.map((S)=>Math.max(...S.map((O)=>this.memberW(O,196)))),ot={};for(let S of _)ot[S]=this.memberSize(S,et[H[S]]);let rt=[...new Set(_.map((S)=>D[S]))].sort((S,O)=>S-O),ft=Object.fromEntries(rt.map((S)=>[S,Math.max(..._.filter((O)=>D[O]===S).map((O)=>ot[O].h))])),bt=[];for(let S=0;S<J-1;S++){let O=64;for(let G of M[S])for(let F of M[S+1])if(D[G]===D[F])O=Math.max(O,L(G,F)+24);bt[S]=Math.min(O,150)}let Tt=[],Xt=0;for(let S=0;S<J;S++)Tt[S]=Xt,Xt+=et[S]+(S<J-1?bt[S]:0);let ke=Xt,ye={};rt.slice(0,-1).forEach((S,O)=>{let G=rt[O+1],F=52;for(let K of _)for(let N of _)if(D[K]===S&&D[N]===G&&H[K]===H[N])F=Math.max(F,L(K,N)?g.find((Z)=>Z.a===K&&Z.z===N||Z.a===N&&Z.z===K).size.h+22:0);ye[S]=Math.min(F,110)});let ve={},se=l;rt.forEach((S)=>{ve[S]=se,se+=ft[S]+(ye[S]||0)});for(let S of _){let O=et[H[S]];c[S]={x:Tt[H[S]],y:ve[S in D?D[S]:0]+(ft[D[S]]-ot[S].h)/2,w:O,h:ot[S].h},r[S]={kind:"member",size:ot[S]}}let ne=se,oe=s.heap;if(oe.length){let S=_.filter((tt)=>g.some((it)=>it.a===tt&&oe.includes(it.z)||it.z===tt&&oe.includes(it.a))).map((tt)=>H[tt]),O=S.length?Math.min(...S):0,G=S.length?Math.max(...S):J-1;if(G===O&&J>1)if(G<J-1)G+=1;else O-=1;let F=J?Tt[O]:0,K=Math.max(J?Tt[G]+et[G]-F:0,420),N=K-120-this.pillW("in memory"),Z=oe.map((tt)=>{let it=this.shapeOf(tt);return{m:tt,name:dt(this.labelOf(tt),N,this.T.member),role:dt(it&&it.role?it.role:this.items[tt].what||"",N,this.T.mrole)}}),V=ne+f-12;for(let tt of Z){let it=Math.max(70,16+tt.name.length*this.T.member.lh+tt.role.length*this.T.mrole.lh+16);c[tt.m]={x:F,y:V,w:K,h:it},r[tt.m]={kind:"heap",lines:tt},V+=it+18}ne=V-18}let C=[...[...s.rest,...s.others].map((S)=>({id:S,w:this.memberW(S,196),h:this.memberSize(S,this.memberW(S,196)).h})),...s.sibs.map((S)=>({id:`sib:${S}`,w:226,h:this.sibSize(S).h}))];if(C.length){let S={...c},O=(N)=>{let Z=g.filter((V)=>V.a===N||V.z===N).map((V)=>V.a===N?V.z:V.a).filter((V)=>S[V]).map((V)=>S[V].x+S[V].w/2);return Z.length?Z.reduce((V,tt)=>V+tt,0)/Z.length:null};C.forEach((N,Z)=>{let V=O(N.id);N.want=V==null?N.id.startsWith("sib:")?1/0:Z*1000:V}),C.sort((N,Z)=>(N.id.startsWith("sib:")?1:0)-(Z.id.startsWith("sib:")?1:0)||N.want-Z.want);let G=ne+f+10,F=Math.max(...C.map((N)=>N.h)),K=0;for(let N of C){let Z=Number.isFinite(N.want)?N.want-N.w/2:K,V=Math.max(K,Math.min(Z,K+40));c[N.id]={x:V,y:G+(F-N.h)/2,w:N.w,h:N.h},r[N.id]=N.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(N.id.slice(4))}:{kind:"member",size:this.memberSize(N.id,N.w)},K=V+N.w+52}ne=G+F}}let E=Object.values(c),B=Math.max(...E.map((M)=>M.x+M.w),lt(m[0],this.T.title)+40),T=Math.max(...E.map((M)=>M.y+M.h)),z={x:-u,y:0,w:B+u*2,h:T+u},k=[...new Set(g.flatMap((M)=>[M.a,M.z]).filter((M)=>M.startsWith("ghost:")))].map((M)=>M.slice(6)),w=(M)=>{if(this.K[M].kind==="actor")return!0;let D=s.touching.filter((_)=>(this.blockOf[_.from]===M||this.blockOf[_.to]===M)&&_.kind!=="control"),q=D.filter((_)=>i.has(_.id)).sort((_,J)=>i.get(_.id)-i.get(J.id))[0]||D.find((_)=>_.kind==="sync");if(q)return this.blockOf[q.from]===M&&s.path.includes(q.to);return this.G.col[M]<this.G.col[e]},$=(M)=>{let H=g.filter((_)=>_.a===`ghost:${M}`||_.z===`ghost:${M}`).map((_)=>_.a===`ghost:${M}`?_.z:_.a).filter((_)=>c[_]),D=H.filter((_)=>s.path.includes(_)).sort((_,J)=>s.depth[_]-s.depth[J]),q=(w(M)&&D.length?D.slice(0,1):H).map((_)=>c[_].y+c[_].h/2);return q.length?q.reduce((_,J)=>_+J,0)/q.length:T/2},R=(M)=>yt(Math.max(0,...g.filter((H)=>H.size&&H.tier<2&&M.some((D)=>H.a===`ghost:${D}`||H.z===`ghost:${D}`)).map((H)=>H.size.w))+24,64,160),A=k.filter(w),I=k.filter((M)=>!w(M)),j=(M,H)=>{let D=M.map((_)=>({o:_,s:this.ghostSize(_),c:$(_)})).sort((_,J)=>_.c-J.c),q=-1/0;for(let _ of D){let J=Math.max(q+26,_.c-_.s.h/2);c[`ghost:${_.o}`]={x:H(_.s.w),y:J,w:_.s.w,h:_.s.h},r[`ghost:${_.o}`]={kind:"ghost",size:_.s,o:_.o},q=J+_.s.h}},P=R(A),Q=R(I);j(A,(M)=>z.x-P-M),j(I,()=>z.x+z.w+Q);let Y=Object.values(c),W=Math.min(z.x,...Y.map((M)=>M.x))-30,X=Math.min(0,...Y.map((M)=>M.y))-26,kt=Math.max(z.x+z.w,...Y.map((M)=>M.x+M.w))+30,Mt=Math.max(z.y+z.h,...Y.map((M)=>M.y+M.h))+30,ut=kt-W,at=Mt-X,nt=Math.min(o.w/ut,o.h/at)*1.25,Nt=[o.x+o.w/2,o.y+o.h/2],$t=Nt[0]-ut*nt/2-W*nt,Wt=Nt[1]-at*nt/2-X*nt,gt=this.el("g",{class:"inside-art",transform:`translate(${$t} ${Wt}) scale(${nt})`},t);this.inK=nt,this.inBox={x:$t+W*nt,y:Wt+X*nt,w:ut*nt,h:at*nt};let Ht=s.path[0]&&c[s.path[0]],Pt=A.length?c[`ghost:${A[0]}`]:Ht;this.inAnchor={x:$t+(Pt?Math.min(Pt.x,z.x)-30:W)*nt,y:Wt+(Ht?Ht.y+Ht.h/2:at/2)*nt},this.seed=wt(`inside-${e}`);let St=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(z.x,z.y,z.w,z.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),gt);let Ot=this.el("g",{class:"in-title"},gt);this.text(Ot,z.x+22,40,m,this.T.title,""),this.text(Ot,z.x+22,40+(m.length-1)*this.T.title.lh+28,p,this.T.role,"t-ink2");let Lt=[{x:z.x+14,y:8,w:Math.max(lt(m[0],this.T.title),...p.map((M)=>lt(M,this.T.role)))+20,h:l-30}];if(St){let M=St.toUpperCase(),H=lt(M,this.T.lane)+16,D=this.text(gt,z.x+z.w-H-8,24,[M],this.T.lane,"t-caps t-ink3");D.setAttribute("letter-spacing","1.2"),D.classList.add("in-tag"),Lt.push({x:z.x+z.w-H-14,y:8,w:H+12,h:24})}let Dt={};for(let[M,H]of Object.entries(c))if(Lt.push(ct(H,5)),r[M].kind==="member"||r[M].kind==="card"||r[M].kind==="heap")Dt[M]=this.marksOf(M,H),Lt.push(...Dt[M].map((D)=>ct(D,2)));let ee=[],It=[],Et=[...new Set(Object.values(c).flatMap((M)=>[M.x,M.x+M.w]))].sort((M,H)=>M-H);for(let M=0;M<Et.length-1;M++)if(Et[M+1]-Et[M]>30&&!Object.values(c).some((H)=>H.x<Et[M]+1&&H.x+H.w>Et[M+1]-1))ee.push((Et[M]+Et[M+1])/2);ee.push(W+14,kt-14);let Rt=[...new Set(Object.values(c).flatMap((M)=>[M.y,M.y+M.h]))].sort((M,H)=>M-H);for(let M=0;M<Rt.length-1;M++)if(Rt[M+1]-Rt[M]>26&&!Object.values(c).some((H)=>H.y<Rt[M]+1&&H.y+H.h>Rt[M+1]-1))It.push((Rt[M]+Rt[M+1])/2);It.push(Mt-14,l-11,X+14);let Ut=rs(c,ee,It,Lt.slice(0,St?2:1)),Ft=[],Qt=[...g].sort((M,H)=>M.tier-H.tier||H.nums.length-M.nums.length||H.strength-M.strength||(M.a.startsWith("ghost:")?1:0)-(H.a.startsWith("ghost:")?1:0)),_t=new Map;for(let M of Qt){let H=Ut(M.a,M.z,Ft);_t.set(M,H),Ft.push(H.pts)}cs([..._t.values()]);let de=this.el("g",{},gt),Ae=this.el("g",{},gt),zt=this.el("g",{},gt),jt=this.el("g",{},gt);for(let[M,H]of Object.entries(c)){let D=r[M];if(D.kind==="member")this.drawMember(zt,M,H,D.size,Dt[M]);else if(D.kind==="card")this.drawCard(zt,{id:M,...H,...D.card},Dt[M]);else if(D.kind==="heap")this.drawHeap(zt,M,H,D.lines,Dt[M]);else if(D.kind==="sib")this.drawSib(zt,M.slice(4),H,D.size);else if(D.kind==="ghost")this.drawGhost(de,D.o,H,D.size)}let Zt=He(Lt),Yt=[..._t.values()].map((M)=>M.pts);for(let M of Qt){let H=_t.get(M),D=M.nums.length>0,q=M.a.startsWith("ghost:")||M.z.startsWith("ghost:"),_=M.tier===2,J=this.el("g",{class:`edge${D?" lit":""}${_?" faint":""}`,"data-a":M.a,"data-b":M.z},Ae);this.el("path",{d:this.arrowPath(H.pts),class:"hit"},J);let et=D?"k-marker":_||M.strength===0?"k-ink3":M.strength===1||q?"k-ink2":"k-ink";if(this.seed=wt(`edge-${M.a}-${M.z}`),this.drawArrow(J,H.pts,D?2.6:M.strength===0?1.5:1.9,D?null:M.strength===0?[2,6]:M.strength===1?[9,7]:null,M.strength===2||D?"fill":"open",et,et.replace("k-","fh-")),M.back)this.drawArrow(J,[...H.pts].reverse().slice(0,2),1.4,null,"open",et,et.replace("k-","fh-"));if(!M.size)continue;let ot=Zt(M.size,H.pts,Yt.filter((ft)=>ft!==H.pts));if(!ot)continue;let rt=this.el("g",{class:`elab${D?" lit":""}${_?" faint":""}`,"data-a":M.a,"data-b":M.z},jt);if(ot.leader)this.R("k-ink3",this.rc.line(ot.leader[0][0],ot.leader[0][1],ot.leader[1][0],ot.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),rt);this.drawRows(rt,ot.r,M.size,D?"spine":"plain"),this.el("title",{},rt).textContent=M.flows.map((ft)=>ft.label).filter(Boolean).join("; ")}for(let M of this.B.callouts||[]){let H=dt(M.text,170,this.T.note),D=Math.max(...H.map((ft)=>lt(ft,this.T.note)))+24,q=H.length*this.T.note.lh+18,_=null;if(M.link){let ft=Qt.find((Tt)=>Tt.a===M.link[0]&&Tt.z===M.link[1]||Tt.a===M.link[1]&&Tt.z===M.link[0]),bt=ft&&Zt({w:D,h:q},_t.get(ft).pts,Yt);if(bt&&bt.leader)this.R("k-ink3",this.rc.line(bt.leader[0][0],bt.leader[0][1],bt.leader[1][0],bt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),jt);_=bt&&bt.r}else{let ft=c[M.source]||(M.block===e?c[s.path[0]]:null);if(!ft)continue;_=Zt.around({w:D,h:q},ft,Yt,z)}if(!_)continue;this.drawSticky(jt,_,H,M.text);let J=$t+(_.x-30)*nt,et=Wt+(_.y-30)*nt,ot=Math.max(this.inBox.x+this.inBox.w,$t+(_.x+_.w+30)*nt),rt=Math.max(this.inBox.y+this.inBox.h,Wt+(_.y+_.h+30)*nt);this.inBox={x:Math.min(this.inBox.x,J),y:Math.min(this.inBox.y,et),w:0,h:0},this.inBox.w=ot-this.inBox.x,this.inBox.h=rt-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,J)}}sibSize(t){let e=this.K[t],s=dt(e.name,200,this.T.member),n=dt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=wt(`note-${n}`);let o=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:wt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),o),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),o),this.text(o,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),o}contentsCard(t){let e=t.holds.map((a)=>{let i=dt(a.text,340,this.T.hold),c=a.note?dt(a.note,340,this.T.small):[];return{h:a,what:i,sub:c,height:i.length*this.T.hold.lh+c.length*this.T.small.lh+14}}),s=dt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((a,i)=>a+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let o=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),o),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let a=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,a+9,i.h.sealed);this.text(n,e.x+40,a+13,i.what,this.T.hold,"");let c=a+13+(i.what.length-1)*this.T.hold.lh;for(let r of i.sub)c+=this.T.small.lh,this.text(n,e.x+40,c,[r],this.T.small,"t-ink3");a+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((o)=>{if(o.dataset.a===e||o.dataset.b===e)o.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let c=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c);let r=a.status!=="live",f=a.type==="actor",u=a.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=wt(`member-${e}`),u==="pool")for(let d of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+d,s.y-d,s.w,s.h,this.O({strokeWidth:1.2})),i);let m=this.memberPath(u,s),p=this.O({strokeWidth:2,...r||f?{strokeLineDash:[7,6]}:{}});if(u==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:m},i),this.R(f?"k-ink2":"k-ink",this.rc.path(m,p),i),u==="queue")for(let d of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*d,s.y,s.x+s.w*d,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(u==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(u==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(a.type==="store")this.storeGlyph(a.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(u,i,s.x+32,s.y+38,40,"k-ink2");let l=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,l,n.name,this.T.member,""),l+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,l,n.role,this.T.mrole,"t-ink2");if(r)this.pill(i,s.x+62,s.y+s.h-26,a.status,"warn");this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(d)=>{if(this.dragMoved)return;d.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(d)=>{if(d.key==="Enter")d.preventDefault(),d.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}, inside the process`},t);this.seed=wt(`heap-${e}`);let c=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(r)=>{if(r.key==="Enter")r.preventDefault(),r.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${o.name}, in the same process`},t);this.seed=wt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),a),this.text(a,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(a,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),o.members.filter((c)=>this.items[c]&&this.items[c].type==="component").slice(0,5).forEach((c,r)=>this.glyph((this.shapeOf(c)||{}).shape||"module",a,s.x+26+r*40,s.y+s.h-22,26,"k-ink3")),a.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(c)=>{if(c.key==="Enter"||c.key===" ")c.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${o.name}`},t);this.seed=wt(`ghost-${e}`);let i=this.doodle(),c={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),a),i.person(a,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),a),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),a);else if(n.sil==="chip")this.outline("chip",a,{x:s.x,y:s.y,w:s.w,h:s.h-9},c);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,a,s,c);else if(this.outline("key",a,s,{...c,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(a,s.x+14,s.y+s.h/2,0.3);this.text(a,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),a.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(r)=>{if(r.key==="Enter"||r.key===" ")r.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,o=0,a=!this.o.dialog&&je();if(this.root.classList.toggle("printing",a),this.root.classList.toggle("inline-fit",this.fitInline()&&!a),!this.o.dialog&&!a&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),c=this.sizeOf(e,!1,!1,0);s=Math.min(t/c.w,i/c.h)<0.84;let r=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let f=this.sizeOf("wide",!0,!1,0);if(Math.min(t/f.w,i/f.h)<r)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1,0).w<r}if(!s&&!a&&this.fitInline()&&e==="wide"){let i=this.sizeOf("wide",!1,!1,0);if(t/i.w<0.84){for(let c=Math.max(1,i.cols)-1;c>=1;c--)if(o=c,t/this.sizeOf("wide",!1,!1,c).w>=0.84)break;if(t/this.sizeOf("wide",!1,!1,o).w<0.84)e="tall",o=0}}if(!s&&e==="tall")n=this.B.paths.length>0&&t<480||t/this.sizeOf("tall",!1,!1,0).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n,o)!==this.key)this.lay(e,s,n,o);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(a);if(cancelAnimationFrame(this.anim),this.setVB(a?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s,n=0){let o=this.frameW(s);return`${this.rev}|${t}|${hs}|${e}|${s}|${n}|${o}`}lay(t,e,s,n=0){this.key=this.layoutKey(t,e,s,n),this.st.layout=t,this.st.stack=s,this.st.cols=n,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s,n=0){let o=this.layoutKey(t,e,s,n);if(!this.full[o]){if(o!==this.key)this.lay(t,e,s,n);let a=this.margin(e,s);this.full[o]={w:this.G.ext.w+a*2,h:this.G.ext.h+a*2,cols:this.G.colX.length}}return this.full[o]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let r=this.st.shape&&this.inBox?null:this.extentBox(),f=r?r.w+e*2:this.inBox.w*1.06,u=r?r.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(f)} / ${Math.round(u)}`,this.canvas.style.height="auto";return}let s=this.extentBox(),n=s.w+e*2,o=s.h+e*2;this.canvas.style.aspectRatio="";let a=this.canvas.getBoundingClientRect().width,i=this.o.compact?a/n:Math.max(a/n,0.84),c=this.fitInline()&&(this.st.cols>0||this.st.layout==="tall")?1:1.25;this.canvas.style.height=`${Math.ceil(this.o.fill?this.maxH():this.fitInline()?Math.min(o*i,o*c):Math.min(this.maxH(),o*i,o*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,o=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-o/2,w:n,h:o}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,o=n?this.union([this.G.ext,n]):this.G.ext,a={x:o.x-s,y:o.y-s,w:o.w+s*2,h:o.h+s*2},i=Math.min(1.25,t.width/a.w,t.height/a.h);if(i>=0.84)return this.center(a,i);let c=this.st.layout==="tall",r=this.G.thesis,f=ct(this.union([...Object.values(this.G.box),...this.G.frames.map((b)=>b.rect),...r.lines.length?[{x:r.x,y:r.y,w:Math.max(...r.lines.map((b)=>lt(b,this.ty.thesis))),h:r.lines.length*this.ty.thesis.lh}]:[]]),s),u=t.width/a.w>=0.84?a:f,m=c?Math.max(0.84,Math.min(t.width/u.w,Math.max(0.84,t.height/a.h),1.25)):0.84;if(n&&(n.w+s*2>t.width/m||n.h+s*2>t.height/m))m=Math.max(0.84,Math.min(m,t.width/(n.w+s*2),t.height/(n.h+s*2)));let p=t.width/m,l=t.height/m,d=(b,x,L)=>L<x?(x+L)/2:yt(b,x,L),g=a.w<=p?a.x+a.w/2-p/2:d(a.x+a.w/2-p/2,f.x+f.w-p,f.x),h=n&&n.h+s*2>l?n.y-s:n?n.y+n.h/2-l/2:a.y;return{x:c&&!n?g:d(n?n.x+n.w/2-p/2:a.x,a.x,a.x+a.w-p),y:d(h,a.y,a.y+a.h-l),w:p,h:l}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let o=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(o,1.25));let a=18/this.ty.name.size;if(o>=a)return this.center(n,Math.min(o,1.25));let i=Math.min(1,Math.max(a,t.width/n.w,t.height/n.h)),c=t.width/i,r=t.height/i;return{x:n.w>c?n.x:n.x-(c-n.w)/2,y:n.h>r?n.y:n.y-(r-n.h)/2,w:c,h:r}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:o,w:a,h:i}=t;if(a/i>s){let c=a/s;o-=(c-i)/2,i=c}else{let c=i*s;n-=(c-a)/2,a=c}return{x:n,y:o,w:a,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,o=t.w*n,a=t.h*n,i=this.inBox,c=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-c<a*0.75?c:yt(this.inAnchor.y-a*0.42,c,i.y+i.h*1.03-a),w:o,h:a}}setVB(t){if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let e=this.canvas.getBoundingClientRect().width;if(e)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/e)})`);let s=this.st.shape&&this.inBox?this.inBox:this.G.ext,n={fl:s.x<t.x-4,ft:s.y<t.y-4,fr:s.x+s.w>t.x+t.w+4,fb:s.y+s.h>t.y+t.h+4};for(let[o,a]of Object.entries(n))this.svg.style.setProperty(`--${o}`,a?o==="fl"||o==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(n).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),o=e||520,a=(c)=>c<0.5?4*c*c*c:1-Math.pow(-2*c+2,3)/2,i=(c)=>{let r=Math.min(1,(c-n)/o),f=a(r);if(this.setVB({x:s.x+(t.x-s.x)*f,y:s.y+(t.y-s.y)*f,w:s.w+(t.w-s.w)*f,h:s.h+(t.h-s.h)*f}),r<1)this.anim=requestAnimationFrame(i)};this.anim=requestAnimationFrame(i)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,c)=>{let r=this.canvas.getBoundingClientRect(),f=this.st.vb;return[f.x+(i-r.left)/r.width*f.w,f.y+(c-r.top)/r.height*f.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e)}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let c=this.canvas.getBoundingClientRect(),r=s.vb.w/c.width;if(e.size===1){let[f,u]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],m=i.clientX-f,p=i.clientY-u;if(Math.hypot(m,p)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)cancelAnimationFrame(this.anim),this.setVB({...s.vb,x:s.vb.x-m*r,y:s.vb.y-p*r})}else if(e.size===2&&s.pts.size===2){let[f,u]=[...e.values()],[m,p]=[...s.pts.values()],l=Math.hypot(m[0]-p[0],m[1]-p[1])/Math.max(Math.hypot(f[0]-u[0],f[1]-u[1]),1),d=(m[0]+p[0])/2,g=(m[1]+p[1])/2,h=s.vb.x+(d-c.left)*r,b=s.vb.y+(g-c.top)*r;this.dragMoved=!0,this.setVB({x:h-(h-s.vb.x)*l,y:b-(b-s.vb.y)*l,w:s.vb.w*l,h:s.vb.h*l})}});let o=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e)}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;i.preventDefault(),cancelAnimationFrame(this.anim);let c=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[r,f]=n(i.clientX,i.clientY),u=this.st.vb;this.setVB({x:r-(r-u.x)*c,y:f-(f-u.y)*c,w:u.w*c,h:u.h*c}),this.zoomed(r,f)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let a=(i)=>{let c=this.st.vb,r=c.x+c.w/2,f=c.y+c.h/2;this.animateTo({x:r-c.w*i/2,y:f-c.h*i/2,w:c.w*i,h:c.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let c=i.target.closest("button")&&i.target.closest("button").dataset.z;if(c==="open"){this.o.onOpen(this.view());return}if(c==="close"){this.o.onClose();return}if(!c||!this.st.vb)return;if(c==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else a(c==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([o,a])=>this.openable(o)&&t>=a.x&&t<=a.x+a.w&&e>=a.y&&e<=a.y+a.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G)this.animateTo(this.home());if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let o=!n&&t.block&&this.K[t.block]?t.block:null;if(o!==this.st.sel)this.st.sel=o,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside();if(!this.o.dialog&&(this.fitInline()||je()))this.sizeCanvas(je())}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape)this.animateTo(this.home());if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((o)=>({id:o.id,label:o.label,tone:this.pathTone(o),title:o.title})),n=(o,a)=>`<button type="button" class="smap-chip${o.tone?` ${o.tone}`:""}" data-s="${ht(o.id||"")}"${a==null?"":` aria-pressed="${a}"`}${o.title?` title="${ht(o.title)}"`:""}>${ht(o.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((o)=>n(o,String((o.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((o)=>n(o)).join("")}`,t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(o.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((o)=>o.addEventListener("click",()=>this.o.onOpen({story:o.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=ht(e?e.here():"Whole system"),o=s.map((a,i)=>`<button type="button" data-up="${i}">${ht(a)}</button>`);if(!this.st.shape)o.push(`<b>${n}</b>`);else{let a=ht(this.K[this.st.shape].name);if(o.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${a}</button>`:`<b>${a}</b>`),this.st.part)o.push(`<b>${ht(this.labelOf(this.st.part))}</b>`)}t.innerHTML=o.join(" › "),t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(a.dataset.up)e.up(Number(a.dataset.up));else if(a.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(f)=>`<ol>${f.map((u,m)=>`<li class="${u.risk?"risk":u.stop?"stop":""}"><span class="n">${m+1}</span>${ht(u.say)}${u.waitsFor?` (waits for step ${u.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let f=this.st.part?this.shapeOf(s):null,u=this.st.part?this.labelOf(s):this.K[s].name,m=this.st.part?f?f.role:"":this.K[s].role,p=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${ht(u)}</b>${m?` · ${ht(m)}`:""}${p?`. ${ht(p)}`:""}`;let l=this.o.nav&&this.o.nav.deeper(s);if(l)n+=` <button type="button" class="smap-deeper" data-down="${ht(s)}">${ht(l)} ›</button>`}else if(t)n=`<b>${ht(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((u)=>u.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let o=this.B.spine.steps,a=!s&&t?t.id:null,i=(f)=>f.label&&f.title&&f.label!==f.title?`${f.label}: ${f.title}`:f.title||f.label,c=this.B.paths.filter((f)=>f.steps.length&&f.id!==a).map((f)=>`<div class="smap-storyline" data-story="${ht(f.id)}">${f.tone?`<span class="smap-story-dot ${ht(f.tone)}"></span>`:""}<b>${ht(i(f))}</b> ${e(f.steps)}</div>`).join("");this.readout.innerHTML=`${n}${o.length?`<div class="smap-pathline"><b>${ht(this.B.spine.title)}</b> ${e(o)}</div>`:""}${c}`;let r=this.readout.querySelector(".smap-deeper");if(r)r.addEventListener("click",()=>this.o.nav.down(r.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await ae(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,o=t?".inside-art":".overview",a=(g)=>[...e.querySelectorAll(g.split(",").map((h)=>`${o} ${h.trim()}`).join(", "))],i=(g,h)=>{let b=g.getBoundingClientRect();return{x:b.x+h,y:b.y+h,w:b.width-2*h,h:b.height-2*h}},c=(g,h)=>g.w>0&&g.h>0&&h.w>0&&h.h>0&&g.x<h.x+h.w&&h.x<g.x+g.w&&g.y<h.y+h.h&&h.y<g.y+g.h,r=(g)=>Number(g.getAttribute("font-size"))*g.getScreenCTM().a,f=(g)=>Math.min(99,...a(g).filter((h)=>h.textContent.trim()).map(r)),u=t?[...a(".part > rect.paper, .part > rect.paper2").map((g)=>[`part "${this.labelOf(g.parentNode.dataset.part)}"`,i(g,1)]),...a(".ghostcard > rect.paper, .sibcard > rect.paper").map((g)=>[g.parentNode.getAttribute("aria-label"),i(g,1)]),...a(".in-title text, .in-tag").map((g)=>["the title",i(g,1)])]:[...a(".block").map((g)=>{let h=g.querySelector("rect.hit").getBoundingClientRect(),b=12*n;return[`block "${this.nameOf(g.dataset.block)}"`,{x:h.x+b,y:h.y+b,w:h.width-2*b,h:h.height-2*b}]}),...a(".thesis text, .lanes text").map((g)=>[`the title "${g.textContent.slice(0,24)}"`,i(g,1)])];for(let g of a(".bd, .bub"))u.push([g.classList.contains("bd")?"a badge":"a question badge",i(g,1)]);let m=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",p=[];for(let g of a(".note"))p.push({el:g,r:i(g,4),say:g.textContent.slice(0,32)});for(let g of a(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!g.textContent.trim())continue;p.push({el:g.closest(m.split(",").map((h)=>`${o} ${h.trim()}`).join(", ")),r:i(g,1),say:g.textContent.slice(0,32)})}let l=[];p.forEach((g,h)=>{for(let[b,x]of u)if(c(g.r,x))l.push(`label "${g.say}" overlaps ${b}`);for(let b=h+1;b<p.length;b++)if(p[b].el!==g.el&&c(g.r,p[b].r))l.push(`labels "${g.say}" and "${p[b].say}" overlap`)});let d=t?{note:f(".note text"),part:f(".part > text"),edge:f(".elab text:not(.t-paper)")}:{note:f(".note text"),step:f(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:f(".block > text")};return{clash:[...new Set(l)],font:d,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((l,d)=>[l,d])),n=(l)=>{for(let d=l;d&&d!==t;d=d.parentNode){let g=getComputedStyle(d);if(g.display==="none"||g.visibility==="hidden"||Number(g.opacity)<0.35)return!1}return!0},o=(l)=>{if(!l.startsWith("rgb"))return 0;let d=l.slice(l.indexOf("(")+1,l.indexOf(")")).split(",").map(Number);return d.length===4?d[3]:1},a=(l)=>{let d=l.getBoundingClientRect();return{x:d.x,y:d.y,w:d.width,h:d.height}},i=(l,d)=>Math.max(0,Math.min(l.x+l.w,d.x+d.w)-Math.max(l.x,d.x))*Math.max(0,Math.min(l.y+l.h,d.y+d.h)-Math.max(l.y,d.y)),c=a(t),r=(l)=>l.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||l.parentNode,f=e.filter((l)=>l.tagName==="text"&&l.textContent.trim()&&n(l)).map((l)=>({t:l,r:a(l),i:s.get(l),u:r(l)})).filter((l)=>l.r.w>1&&i(l.r,c)>0),u=e.filter((l)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(l.tagName)&&n(l)).map((l)=>{let d=getComputedStyle(l);return{e:l,r:a(l),i:s.get(l),fill:d.fill!=="none"&&!d.fill.startsWith("url(")&&o(d.fill)*Number(d.fillOpacity)>=0.6,stroke:d.stroke!=="none"&&o(d.stroke)*Number(d.strokeOpacity)>=0.3&&parseFloat(d.strokeWidth)>0.4}}).filter((l)=>l.fill||l.stroke),m=[];for(let l of f)for(let d of u){if(d.i<=l.i||l.u.contains(d.e))continue;let g=i(l.r,d.r);if(!g)continue;let h=l.t.textContent.slice(0,32);if(d.fill){if(g>6&&g/(l.r.w*l.r.h)>0.04)m.push(`a shape is drawn over "${h}"`);continue}let b=d.e.getScreenCTM().inverse(),x=0;for(let L=l.r.y+2;L<l.r.y+l.r.h-1;L+=2.5)for(let E=l.r.x+1;E<l.r.x+l.r.w-1;E+=2.5)if(d.e.isPointInStroke(new DOMPoint(E,L).matrixTransform(b)))x++;if(x>=3)m.push(`a line is drawn through "${h}"`)}let p=[...t.querySelectorAll(".note")].filter(n).map((l)=>[l.textContent.slice(0,32),a(l)]);for(let l of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(l)||getComputedStyle(l).fill!=="none")continue;let d=l.getTotalLength(),g=l.getScreenCTM();for(let[h,b]of p){let x=0;for(let L=0;L<=d;L+=4){let E=l.getPointAtLength(L).matrixTransform(g);if(E.x>b.x+2&&E.x<b.x+b.w-2&&E.y>b.y+2&&E.y<b.y+b.h-2)x++}if(x>=3)m.push(`an arrow runs under the sticky note "${h}"`)}}return[...new Set(m)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==$n(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),o=n.getTotalLength(),a=[];for(let i=0;i<=o;i+=3)a.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:a}}),e=[];return t.forEach((s,n)=>{for(let o of t.slice(n+1))if(s.pts.filter((i)=>o.pts.some((c)=>Math.hypot(i.x-c.x,i.y-c.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,o.n)} and ${Math.max(s.n,o.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(o)=>o.getClientRects().length&&!o.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((o)=>o.textContent.trim()&&t(o)).map((o)=>[o,ct(this.boxOf(o),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((o)=>[o,ct(this.boxOf(o.querySelector("rect.hit")),-10)]),n=[];for(let o of this.svg.querySelectorAll(".overview .lead")){if(!t(o))continue;let a=o.parentNode,i=o.querySelector("path"),c=i.getTotalLength(),r=[];for(let m=0;m<=c;m+=2)r.push(i.getPointAtLength(m));let f=a.textContent.trim().slice(0,32),u=(m)=>r.filter((p)=>p.x>m.x&&p.x<m.x+m.w&&p.y>m.y&&p.y<m.y+m.h).length>=2;for(let[m,p]of s)if(u(p))n.push(`the leader to "${f}" runs through block "${this.nameOf(m.dataset.block)}"`);for(let[m,p]of e)if(!a.contains(m)&&!m.closest(".block")&&u(p))n.push(`the leader to "${f}" runs through "${m.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(a)=>a.left<t.left-2||a.right>t.right+2||!e&&(a.top<t.top-2||a.bottom>t.bottom+2);for(let a of this.svg.querySelectorAll(".overview .block"))if(n(a.getBoundingClientRect()))s.push(`block "${this.nameOf(a.dataset.block)}" is off screen when the map opens`);for(let a of this.svg.querySelectorAll(".overview > g > .frame"))if(n(a.getBoundingClientRect()))s.push(`group "${this.F[a.dataset.frame].label}" is off screen when the map opens`);let o=this.svg.querySelector(".overview .thesis");if(o&&n(o.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,c)=>s.push({view:t,rule:i,text:c}),o=!!this.st.shape,a=this.clashes(o);for(let i of a.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,c=o?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[r,f]of Object.entries(c))if(a.font[r]<f)n("font",`${r} text renders at ${a.font[r].toFixed(1)} px, want at least ${f}`)}if(o)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!o)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,o,a)=>{o(),await ae(2),e.push(...this.check(`${t}${n}`,a))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((o)=>o.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await ae(2),e}destroy(){this.gone=!0,Pe.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function ps(t,e,s){if(Tn(t),s.font!==!1&&s.skin!=="clean")Cn();let n=null,o=null,a=null,i=null,c=null,r=[],f,u=new Promise((b)=>{f=b}),m=(b)=>{if(s.onState)s.onState(b)},p=()=>{if(a&&a.open)a.close()},l=async(b)=>{if(!a)a=document.createElement("dialog"),a.className="smap-dialog",a.addEventListener("cancel",(x)=>{if(x.preventDefault(),!o.escape())p()}),t.append(a);if(a.setAttribute("aria-label",i.thesis),!a.open)a.showModal();if(!o)o=new De(a,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:b,onState:(x)=>{if(n.mode)n.want=x;m(x)},onOpen:()=>{},onClose:p});else o.refresh(),o.show(b);return await o.ready,o},d=(b,x)=>{let L=JSON.stringify(b);if(L===c){if(x)h.show(x);return}if(c=L,r=Fe(b,{derived:s.derived}),r.length){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();n=null,o=null,a=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${r.length===1?"a problem":`${r.length} problems`} to fix</b><ul>${r.map((E)=>`<li>${ht(E)}</li>`).join("")}</ul></div></div>`,f();return}if(i=An(b),!n)t.replaceChildren(),n=new De(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:m,onOpen:(E)=>{l(E)},onClose:p}),n.ready.then(f);else n.setModel(i,x);if(o)o.setModel(i,x)},h={get problems(){return r},ready:u,update:d,show(b){if(a&&a.open)o.show(b);else if(n)n.show(b)},async reset(){if(p(),n)await n.reset()},audit:async(b={})=>{if(await u,r.length)return r.map((E)=>({view:"home",rule:"valid",text:E}));let x=n;x.root.classList.add("still"),await ae(2);let L=x.check("home",{home:!0,fit:!0});if(b.all){if(!x.o.compact)L.push(...await x.walk(""));else{let E=await l({});E.root.classList.add("still"),await E.reset(),L.push(...E.check("dialog home",{home:!0,fit:E.st.layout==="tall"}),...await E.walk("dialog ")),E.root.classList.remove("still"),p()}if(await x.reset(),fe=!0,x.refresh(),await ae(2),x.o.compact)L.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else L.push(...x.check("print",{}));fe=!1,x.refresh(),await ae(2)}return x.root.classList.remove("still"),L},destroy(){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=h,d(e),h}var us=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),fs=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),ms=new Set(["memory","disk","bucket","keys","pages"]),gs=new Set(["sync","async","copy","control"]),zn=new Set(["live","planned","retired"]),jn=new Set(["zone","machine","process"]),Re=new Set(["store","log"]),Wn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var qt=(t)=>t.nodes||[];function Ie(t){let e={},s={},n={},o=(i,c,r)=>{for(let f of i)e[f.id]=f,s[f.id]=c,n[f.id]=r,o(qt(f),f.id,r+1)};return o(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let c=[];for(let r=i;r!=null;r=s[r])c.unshift(r);return c}}}function Hn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let u of["name","title"])if(typeof t[u]!=="string"||!t[u].trim())e.push(`"${u}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(u,m)=>{if(typeof u!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(u))e.push(`${m}: id "${u}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[u])e.push(`id "${u}" is used by a ${s[u]} and a ${m}; ids are unique across the doc`);else s[u]=m};for(let u of t.groups||[])n(u.id,"group");let o=(u)=>{for(let m of u){n(m.id,"node");let p=`node "${m.id}"`;if(!m.name)e.push(`${p}: "name" is required`);if(!m.role)e.push(`${p}: "role" is required`);if(!us.has(m.kind))e.push(`${p}: "kind" is "${m.kind}", not one of ${[...us].join(", ")}`);if(m.shape!=null&&!fs.has(m.shape))e.push(`${p}: "shape" is "${m.shape}", not one of ${[...fs].join(", ")}`);if(m.status!=null&&!zn.has(m.status))e.push(`${p}: "status" is "${m.status}", not live, planned or retired`);if(Re.has(m.kind)&&!ms.has(m.medium))e.push(`${p}: a ${m.kind} node needs "medium", one of ${[...ms].join(", ")}`);if(!Re.has(m.kind)){for(let l of["medium","tag","holds"])if(m[l]!=null)e.push(`${p}: only store and log nodes take "${l}"`)}if(m.shape==="store"&&!Re.has(m.kind))e.push(`${p}: the store shape belongs to store and log nodes`);o(qt(m))}};o(t.nodes);for(let u of t.stories||[])n(u.id,"story");let{node:a}=Ie(t),i=Object.fromEntries((t.groups||[]).map((u)=>[u.id,u]));for(let u of t.groups||[]){if(!jn.has(u.kind||"zone"))e.push(`group "${u.id}": "kind" is "${u.kind}", not zone, machine or process`);if((u.kind||"zone")==="process"&&(!i[u.in]||i[u.in].kind!=="machine"))e.push(`group "${u.id}": a process group needs "in" naming a machine group`);if((u.kind||"zone")!=="process"&&u.in!=null)e.push(`group "${u.id}": only a process group takes "in"`)}for(let u of Object.values(a))if(u.group!=null&&!i[u.group])e.push(`node "${u.id}": "group" names "${u.group}", which is not a group`);let c=(u,m)=>{if(!a[m])e.push(`${u} names "${m}", which is not a node`)};(t.edges||[]).forEach((u,m)=>{if(c(`edge ${m+1} "from"`,u.from),c(`edge ${m+1} "to"`,u.to),u.from===u.to)e.push(`edge ${m+1} joins "${u.from}" to itself`);if(u.kind!=null&&!gs.has(u.kind))e.push(`edge ${m+1}: "kind" is "${u.kind}", not one of ${[...gs].join(", ")}`)});let r=(u,m)=>m.forEach((p,l)=>{if(c(`${u} step ${l+1} "from"`,p.from),c(`${u} step ${l+1} "to"`,p.to),!p.say)e.push(`${u} step ${l+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');r("path",t.path.steps||[]),(t.path.steps||[]).forEach((u,m)=>{if(u.waitsFor!=null&&!(Number.isInteger(u.waitsFor)&&u.waitsFor>=1&&u.waitsFor<=m))e.push(`path step ${m+1}: "waitsFor" is ${u.waitsFor}, which is not an earlier step`)})}let f=new Set;for(let u of t.stories||[]){if(!u.label)e.push(`story "${u.id}": "label" is required`);else if(f.has(u.label))e.push(`story label "${u.label}" is used twice`);if(f.add(u.label),u.tone!=null&&!["ok","fail","pending"].includes(u.tone))e.push(`story "${u.id}": "tone" is "${u.tone}", not ok, fail or pending`);r(`story "${u.id}"`,u.steps||[]),(u.steps||[]).forEach((m,p)=>{if(m.mark!=null&&!["risk","stop"].includes(m.mark))e.push(`story "${u.id}" step ${p+1}: "mark" is "${m.mark}", not risk or stop`);if(m.waitsFor!=null)e.push(`story "${u.id}" step ${p+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((u,m)=>{if(u.on==null===(u.edge==null))e.push(`note ${m+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(u.on!=null)c(`note ${m+1} "on"`,u.on);if(u.edge!=null&&!(t.edges||[]).some((p)=>p.from===u.edge.from&&p.to===u.edge.to||p.from===u.edge.to&&p.to===u.edge.from))e.push(`note ${m+1}: no edge joins "${u.edge.from}" and "${u.edge.to}"`)}),t.start&&t.start.node!=null)c('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((u)=>u.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Ne(t,e){let s=Ie(t),n=e==null?t.nodes:qt(s.node[e]),o=e==null?[]:s.chain(e),a={},i={};for(let k of n){a[k.id]=k.id,i[k.id]=k.id;for(let w of qt(k))a[w.id]=w.id,i[w.id]=k.id}let c={},r=(k)=>{if(Object.hasOwn(a,k))return[a[k],!1];let w=s.chain(k);if(o.every((R,A)=>w[A]===R))return[w.length>o.length+1?a[w[o.length+1]]:null,!1];let $=0;while($<w.length&&w[$]===o[$])$+=1;return[$===w.length?null:w[$],!0]},f=(k,w)=>{let[$,R]=r(k),[A,I]=r(w);if($==null||A==null||R&&I)return null;for(let[j,P]of[[$,R],[A,I]])if(P)c[j]=!0,i[j]=j;if(i[$]===i[A]&&$===i[$]!==(A===i[A]))$=$===i[$]?A:$,A=$;return[$,A]},u=[],m=new Set;for(let k of t.edges||[]){let w=f(k.from,k.to);if(!w||w[0]===w[1])continue;let $=k.kind||"sync",R=`${w[0]}|${w[1]}|${$}`;if(m.has(R))continue;m.add(R),u.push({from:w[0],to:w[1],...k.label?{label:k.label}:{},style:$})}let p=(k,w)=>{let $=[],R=[],A=null;return k.forEach((I)=>{let j=f(I.from,I.to);if(!j){A=null,R.push(null);return}let P=i[j[0]]===i[j[1]]?i[j[0]]:null;if(P&&A&&A.box===P){A.n+=1,Object.assign(A.step,{from:P,to:P,say:`${A.say} (and ${A.n-1} more)`}),R.push($.length);return}let Q={from:j[0],to:j[1],say:I.say,...w(I)};$.push(Q),R.push($.length),A=P?{box:P,step:Q,say:I.say,n:1}:null}),{out:$,at:R}},l=t.path&&p(t.path.steps||[],()=>({}));if(l)l.out.forEach((k,w)=>{let $=t.path.steps.find((A,I)=>l.at[I]===w+1&&A.waitsFor!=null),R=$&&l.at[$.waitsFor-1];if(R&&R<=w&&i[k.from]!==i[k.to])k.waitsFor=R});let d=(t.stories||[]).map((k)=>({st:k,w:p(k.steps||[],(w)=>w.mark?{mark:w.mark}:{})})).filter((k)=>k.w.out.length),g=(k)=>{let w=qt(k),$={id:k.id,kind:k.kind,name:k.name,role:k.role};if(k.group&&!c[k.id])$.group=k.group;if(Re.has(k.kind)){if($.medium=k.medium,k.tag)$.tag=k.tag;if(k.holds)$.contents=k.holds}for(let R of["about","critical","status","badges","lane"])if(k[R]!=null)$[R]=k[R];if(w.length)$.parts=w.map(h);return $},h=(k)=>{let w=k.shape||Wn[k.kind],$={id:k.id,shape:w,name:k.name,role:k.role};if(w==="store"){if($.medium=k.medium,k.tag)$.tag=k.tag}for(let R of["about","status","badges"])if(k[R]!=null)$[R]=k[R];return $},b=(k)=>{let w=s.node[k];return{id:k,kind:"external",name:w.name,role:w.role,...w.about?{about:w.about}:{},...w.status?{status:w.status}:{}}},x=[...n.map(g),...Object.keys(c).map(b)],L=new Set(x.map((k)=>k.group).filter(Boolean));for(let k of t.groups||[])if(L.has(k.id)&&k.kind==="process")L.add(k.in);let E=(t.groups||[]).filter((k)=>L.has(k.id)).map((k)=>({id:k.id,label:k.label,kind:k.kind||"zone",...k.in?{in:k.in}:{}})),B=[];for(let k of t.notes||[]){if(k.on!=null){if(a[k.on]===k.on)B.push({on:k.on,text:k.text});continue}let w=f(k.edge.from,k.edge.to);if(w&&w[0]!==w[1]&&u.some(($)=>$.from===w[0]&&$.to===w[1]||$.from===w[1]&&$.to===w[0]))B.push({link:{from:w[0],to:w[1]},text:k.text})}let T=e==null?null:s.node[e],z={title:T?T.claim||`${T.name}: ${T.role}`:t.title,blocks:x};if(E.length)z.groups=E;if(u.length)z.links=u;if(l&&l.out.length)z.path={title:t.path.title,steps:l.out};if(d.length)z.stories=d.map(({st:k,w})=>({id:k.id,label:k.label,...k.title?{title:k.title}:{},...k.tone?{tone:k.tone}:{},steps:w.out}));if(B.length)z.notes=B;if(t.lanes)z.lanes=t.lanes;return z}var Pn=String.raw`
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
`,Dn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Fn=()=>`<div class="arch-key" aria-label="Key">${Dn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Nn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),In=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Pn,(s?e:document.head).append(n)};function bs(t,e,s={}){In(t);let n=e,o=null,a=[],i=null,c=s.state||{},r=c.focus??null,f=document.createElement("div");f.className="arch",t.replaceChildren(f);let u=(d)=>{if(s.onState)s.onState({...r!=null?{focus:r}:{},...d})},m=(d,g)=>{r=d,i.update(Ne(n,r),g||{}),u(g||{})},p={trail:()=>r==null?[]:[n.name,...o.chain(r).slice(0,-1).map((d)=>o.node[d].name)],here:()=>r==null?n.name:o.node[r].name,up:(d)=>{let g=o.chain(r),h=d===0?null:g[d-1];m(h,{block:g[d]})},deeper:(d)=>{let g=o.node[d];if(!g)return null;let h=r==null?o.depth[d]===1:o.parent[d]===r,b=r==null?o.depth[d]===2:o.parent[o.parent[d]]===r;if(h&&qt(g).some((x)=>qt(x).length))return`Zoom into ${g.name}`;if(b&&qt(g).length)return`Zoom into ${g.name}`;if(!h&&!b)return`Go to ${g.name}`;return null},down:(d)=>{let g=r==null?o.depth[d]===1:o.parent[d]===r,h=r==null?o.depth[d]===2:o.parent[o.parent[d]]===r;if(g)m(d,{});else if(h)m(o.parent[d],{block:d});else m(o.parent[d],{block:d})}},l=()=>{if(a=Hn(n),a.length){if(i)i.destroy(),i=null;f.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${a.length===1?"a problem":`${a.length} problems`} to fix</b><ul>${a.map((b)=>`<li>${Nn(b)}</li>`).join("")}</ul></div>`;return}if(o=Ie(n),r!=null&&!o.node[r])r=null;let d=Ne(n,r),g=Fe(d,{derived:!0});if(g.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${g.join("; ")}`);if(i){i.update(d);return}f.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Fn()}`;let h={story:c.story,block:c.block,part:c.part};if(!s.state&&n.start){if(n.start.story)h.story=n.start.story;if(n.start.node){let b=o.parent[n.start.node];if(r=b==null?null:o.parent[b],h.block=b==null?n.start.node:b,b!=null)h.part=n.start.node}}i=ps(f.querySelector(".arch-map"),Ne(n,r),{skin:"clean",nav:p,derived:!0,fill:s.fill,compact:s.compact,state:h,onState:u})};return l(),{get problems(){return a},get ready(){return i?i.ready:Promise.resolve()},update(d){n=d,l()},show(d){if(!i)return;let g=d.focus??null;if(g!==r)m(g,d);else i.show(d)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var _n={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Gn=/(^|\.)slack\.com$/i,qn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,ws=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function y(t){return String(t??"").replace(/[&<>"']/g,(e)=>_n[e])}function Bt(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function me(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function xt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function At(t){let e=xt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Kt(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let o=Math.floor(s/60),a=s%60;return a?`${o}h ${a}m`:`${o}h`}function vt(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!Gn.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function ie(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(qn.test(e))return e;if(ws.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function xs(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60,a=String(o).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${a}`;return`${n}:${a}`}function Jt(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function st(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function _e(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function ks(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let c=_e(i);if(c)n.set(c,i)}let o=new Set,a=t.firstChild;for(let i of Array.from(e.childNodes)){let c=_e(i),r=c?n.get(c)??null:a,u=r!==null&&!o.has(r)&&r.nodeType===i.nodeType&&r.nodeName===i.nodeName&&(Boolean(c)||!_e(r))?r:i.cloneNode(!0);if(u!==a)t.insertBefore(u,a);if(o.add(u),u.nodeType===3){if(u.textContent!==i.textContent)u.textContent=i.textContent}else if(u.nodeType===1){let m=u,p=i,l=m.tagName==="DETAILS",d=m.tagName==="INPUT"||m.tagName==="TEXTAREA";for(let g of Array.from(m.attributes)){if(l&&g.name==="open")continue;if(d&&(g.name==="value"||g.name==="checked"))continue;if(!p.hasAttribute(g.name))m.removeAttribute(g.name)}for(let g of Array.from(p.attributes)){if(l&&g.name==="open")continue;if(d&&(g.name==="value"||g.name==="checked"))continue;if(m.getAttribute(g.name)!==g.value)m.setAttribute(g.name,g.value)}if(!m.hasAttribute("data-preserve")&&!d)ks(m,p)}a=u.nextSibling}for(let i of s)if(!o.has(i))i.remove()}function ys(t,e){let s=document.createElement("template");s.innerHTML=e,ks(t,s.content)}var Kn=`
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
`.trim();var Qn=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Te(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function mt(t,e,s=""){let n=vt(t);if(!n)return`<span${s?` class="${y(s)}"`:""}>${y(e)}</span>`;return`<button type="button" class="cc-link${s?` ${y(s)}`:""}" data-cc-open="${y(n)}">${y(e)}</button>`}function U(t){let e=[],s=(o)=>{return e.push(o),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(o,a)=>s(`<code>${y(a)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(o,a,i)=>{let c=a.startsWith("https://")||a.startsWith("#/")?a:`#/item/${encodeURIComponent(a)}`;return s(mt(c,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(o,a,i)=>s(mt(a,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(o,a)=>s(mt(a,Te(a)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(o,a,i)=>s(mt(i,a))).replace(Qn,(o)=>s(mt(o,Te(o))));return n=y(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(o,a)=>e[Number(a)]??"")}function Ss(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function Ge(t,e){let s=t.map((o)=>`<th scope="col">${U(o)}</th>`).join(""),n=e.map((o)=>{let a=Array.isArray(o)?o:o.cells,i=!Array.isArray(o)&&o.tone?` class="cc-row-tone tone-${y(o.tone)}"`:"",c=a.map((r)=>{if(typeof r==="string")return`<td>${U(r)}</td>`;return`<td${r.tone?` class="cc-cell-tone tone-${y(r.tone)}"`:""}>${U(r.text)}</td>`}).join("");return`<tr${i}>${c}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function pt(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let o=e[n];if(!o.trim()){n++;continue}if(o.match(/^\s*```([^\s]*)/)){let r=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))r.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${y(r.join(`
`))}</code></pre>`);continue}let i=o.match(/^(#{1,4})\s+(.+)/);if(i){let r=Math.min(6,i[1].length+2);s.push(`<h${r} class="cc-md-h">${U(i[2])}</h${r}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(o)){s.push("<hr>"),n++;continue}if(o.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let r=Ss(o),f=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())f.push(Ss(e[n])),n++;s.push(Ge(r,f));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(o)){let r=/^\s*\d+\./.test(o),f=[];while(n<e.length&&(r?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let u=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(m,p)=>p.toLowerCase()==="x"?"✓ ":"○ ");f.push(`<li>${U(u)}</li>`),n++}s.push(`<${r?"ol":"ul"} class="cc-list">${f.join("")}</${r?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(o)){let r=[];while(n<e.length&&/^\s*>/.test(e[n]))r.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${U(r.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let c=[o];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))c.push(e[n]),n++;s.push(`<p>${U(c.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var re=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Ls=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Zn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function te(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),o=n==="json"||n==="jsonc",a="",i=0;for(let r of s.matchAll(Zn)){let f=r.index??0;if(f>i)a+=y(s.slice(i,f));let u=r[0];if(u.startsWith("//")||u.startsWith("#")||u.startsWith("--"))a+=`<span class="tok-com">${y(u)}</span>`;else if(u[0]==='"'||u[0]==="'"||u[0]==="`")a+=`<span class="tok-str">${y(u)}</span>`;else if(/^\d/.test(u))a+=`<span class="tok-num">${y(u)}</span>`;else if(!o&&(Ls.has(u)||Ls.has(u.toUpperCase())&&n==="sql"))a+=`<span class="tok-kw">${y(u)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(u)&&!o)a+=`<span class="tok-type">${y(u)}</span>`;else a+=y(u);i=f+u.length}if(i<s.length)a+=y(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${y(e)}</span></div>`:""}<pre class="cc-code"><code>${a}</code></pre></div>`}function Yn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((m)=>({x:m.x,y:Number(m.y)||0,series:m.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",o=n==="area"?"area":n==="line"?"line":"bar",a=e.encoding??{},i=String(a.x?.field??"x"),c=String(a.y?.field??"y"),r=a.color?.field?String(a.color.field):void 0,u=(e.data?.values??[]).map((m)=>({x:typeof m[i]==="number"?m[i]:String(m[i]??""),y:Number(m[c])||0,series:r?String(m[r]??""):void 0}));return{chartType:o,data:u,xLabel:typeof a.x?.title==="string"?a.x.title:void 0,yLabel:typeof a.y?.title==="string"?a.y.title:void 0}}function Es(t){let{chartType:e,data:s,xLabel:n,yLabel:o}=Yn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let a=Array.from(new Set(s.map((k)=>k.series??"value"))),i=Array.from(new Set(s.map((k)=>String(k.x)))),c=Math.max(1,...s.map((k)=>k.y)),r=Math.pow(10,Math.floor(Math.log10(c)))/2,f=Math.ceil(c/r)*r,u=560,m=240,p=48,l=18,d=a.length>1?30:16,g=n?44:30,h=u-p-l,b=m-d-g,x=[];for(let k=0;k<=4;k++){let w=f*k/4,$=d+b-w/f*b;x.push(`<line x1="${p}" y1="${$}" x2="${u-l}" y2="${$}" stroke="#ecefe9"/><text x="${p-8}" y="${$+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(w)?w:w.toFixed(1)}</text>`)}let L=[],E=[],B=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let k=h/i.length,w=Math.min(k*0.72,64*a.length),$=Math.max(6,w/a.length-2);i.forEach((R,A)=>{let I=p+A*k+k/2;if(A%B===0){let j=R.length>12?`${R.slice(0,11)}…`:R;E.push(`<text x="${I}" y="${m-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(j)}</text>`)}a.forEach((j,P)=>{let Q=s.find((Mt)=>String(Mt.x)===R&&(Mt.series??"value")===j);if(!Q)return;let Y=Math.max(0,Q.y)/f*b,W=I-w/2+P*($+2),X=d+b-Y,kt=re[P%re.length];L.push(`<rect x="${W}" y="${X}" width="${$}" height="${Y}" rx="3" fill="${kt}"><title>${y(`${R}: ${Q.y}`)}</title></rect>`)})})}else{let k=(w)=>i.length===1?p+h/2:p+w/(i.length-1)*h;i.forEach((w,$)=>{if($%B===0||$===i.length-1){let R=w.length>12?`${w.slice(0,11)}…`:w;E.push(`<text x="${k($)}" y="${m-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${y(R)}</text>`)}}),a.forEach((w,$)=>{let R=re[$%re.length],A=i.map((j,P)=>{let Q=s.find((Y)=>String(Y.x)===j&&(Y.series??"value")===w);return Q?{x:k(P),y:d+b-Math.max(0,Q.y)/f*b,cat:j,val:Q.y}:null}).filter((j)=>j!==null);if(!A.length)return;let I=A.map((j,P)=>`${P===0?"M":"L"}${j.x},${j.y}`).join(" ");if(e==="area"){let j=d+b,P=`${I} L${A[A.length-1].x},${j} L${A[0].x},${j} Z`;L.push(`<path d="${P}" fill="${R}" fill-opacity="0.14"/>`)}L.push(`<path d="${I}" fill="none" stroke="${R}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let j of A)L.push(`<circle cx="${j.x}" cy="${j.y}" r="3.2" fill="${R}"><title>${y(`${j.cat}: ${j.val}`)}</title></circle>`)})}let T=a.length>1?a.map((k,w)=>`<rect x="${p+w*110}" y="8" width="10" height="10" rx="2" fill="${re[w%re.length]}"/><text x="${p+w*110+14}" y="17" font-size="10.5" fill="#424e46">${y(k)}</text>`).join(""):"",z=(n?`<text x="${p+h/2}" y="${m-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${y(n)}</text>`:"")+(o?`<text x="12" y="${d+b/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${d+b/2})">${y(o)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${u} ${m}" role="img" aria-label="Chart">${T}${x.join("")}<line x1="${p}" y1="${d+b}" x2="${u-l}" y2="${d+b}" stroke="#cfd8d1"/>${L.join("")}${E.join("")}${z}</svg>`}function qe(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?ie(t.poster):null,o=n?"metadata":"auto",a=t.chapters?.length?[...t.chapters].sort((r,f)=>r.at-f.at):[],i=a.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${y(e)}">${a.map((r,f)=>`<button type="button" class="cc-chapter${f===0?" on":""}" data-cc-seek="${y(e)}" data-cc-at="${y(r.at)}" aria-pressed="${f===0?"true":"false"}"><time>${y(xs(r.at))}</time><span>${y(r.label)}</span></button>`).join("")}</nav>`:"",c=t.caption?`<figcaption>${U(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${y(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${o}" src="${y(s)}"${n?` poster="${y(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${y(t.alt)}"`:""} data-key="vid-${y(e)}" data-cc-video="${y(e)}" data-preserve></video></div>${i}${c}</figure>`}function ce(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${U(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${y(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${y(s)}" data-cc-zoom-alt="${y(t.alt)}"${t.caption?` data-cc-zoom-caption="${y(t.caption)}"`:""} aria-label="Inspect image: ${y(t.alt)}"><img class="cc-image" src="${y(s)}" alt="${y(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function Rs(t,e){return qe(t,e)}function Ts(t,e){return ce(t,e)}function Bs(t){return`<div class="cc-prose">${pt(t.text)}</div>`}function As(t,e,s){if("beats"in t){if(!t.beats.length)return"";let o=Math.min(Math.max(0,s),t.beats.length-1),a=t.beats[o],i=t.beats.map((f,u)=>`<button type="button" class="cc-step-btn${u===o?" on":u<o?" seen":""}" data-cc-step="${y(e)}" data-index="${u}" aria-current="${u===o?"step":"false"}"><span class="cc-step-n">${u+1}</span><span>${y(f.label)}</span></button>`).join(""),c=o>0?`<button type="button" class="cc-btn ghost" data-cc-step="${y(e)}" data-index="${o-1}">‹ Back</button>`:"<span></span>",r=o<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${y(e)}" data-index="${o+1}">Next: ${y(t.beats[o+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${y(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${pt(a.text)}</div></div><div class="cc-step-foot">${c}${r}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${y(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((o)=>`<blockquote class="cc-quote">${U(o)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${U(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${U(t.matters)}</p></div>${n}</div>`}function Os(t){let e=y(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${y(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${pt(t.text)}</div></div>`}function zs(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${y(t.title||"Risk to weigh")}</strong><div class="cc-prose">${pt(t.text)}</div></div></div>`}function js(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?te(s.code,s.language??""):"",o=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let c=i.match(/^([+-])\s+/);return`<li class="${c?c[1]==="+"?"plus":"minus":""}">${U(c?i.slice(c[0].length):i)}</li>`}).join("")}</ul>`:"",a=s.consequence?`<p class="cc-compare-text">${U(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${y(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${a}${n}${o}</article>`}).join("")}</div>`}function Cs(t,e,s,n){let o=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${o}"><span class="cc-eyebrow">${y(e)}</span><div class="cc-prose">${pt(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${o}"><span class="cc-eyebrow">${y(t.label??e)}</span>${ce(t,s)}</div>`}function Ws(t,e="ba"){let s=`<div class="cc-ba">${Cs(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${Cs(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${U(t.caption)}</figcaption></figure>`}function Hs(t){return Ge(t.columns,t.rows)}function Ps(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,o)=>{let a=n.label===t.recommended,i=a?'<span class="cc-rec">Recommended</span>':"",c=n.detail?`<span class="cc-opt-detail">${U(n.detail)}</span>`:"",r=n.cost?`<span class="cc-opt-cost">${U(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${a?" recommended":""}" data-cc-answer="${y(t.card)}" data-cc-label="${y(n.label)}" data-key-idx="${o+1}"><span class="cc-choice-top"><strong>${y(n.label)}</strong><kbd>${o+1}</kbd></span>${i}${c}${r}</button>`;return`<div class="cc-choice static${a?" recommended":""}"><span class="cc-choice-top"><strong>${y(n.label)}</strong></span>${i}${c}${r}</div>`}).join("")}</div>`}function Ds(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((a)=>{let i=st(a.state),c=a.state==="skipped"||a.state==="stopped"?" inactive":"",r=a.label?`<strong class="cc-status-item-label">${U(a.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${c}" data-state="${y(a.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${y(a.state)}</span><div class="cc-status-item-body">${r}<span>${U(a.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=st(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${y(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${y(e)}</strong><span>${U(t.text??"")}</span></p>`}var Xn=8,Fs=3;function ge(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Ns(t){return t.toLowerCase()==="skipped"}function Is(t){return ge(t)||Ns(t)}function _s(t){return st(t)==="good"||Is(t)}function Jn(t){return xt(t.finished)??xt(t.started)??xt(t.queued)}function be(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function Ke(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${At(t)}`}function Gs(t,e){let n=2*Math.PI*20,o=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${y(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${o.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function le(t,e,s,n,o,a){let i=st(t.state),c=xt(t.queued),r=xt(t.started),f=xt(t.finished),u=i==="working",m=_s(t.state),p=r??(m?f??c??e:c??e),l=f??(u?n:r??p),d=Math.max(e,Math.min(e+s,p)),g=Math.max(d,Math.min(e+s,l)),h=(d-e)/s*100,b=Math.max(2,(g-d)/s*100),x=Math.max(0,l-p),L=m?r!=null&&f!=null?Kt(Math.max(0,f-r)):"":r!=null?Kt(x):"queued",E="";if(c!=null&&r!=null&&r>c){let W=Math.max(e,c),X=(W-e)/s*100,kt=Math.max(1,(d-W)/s*100);E=`<span class="cc-task-qbar" style="left:${X.toFixed(2)}%;width:${kt.toFixed(2)}%" title="Queued ${y(Kt(r-c))}"></span>`}let B=vt(t.href),T=B?`<button type="button" class="cc-link cc-task-title" data-cc-open="${y(B)}">${y(t.title)}</button>`:`<span class="cc-task-title">${y(t.title)}</span>`,z=o?`<span class="cc-task-role">${y(t.role)}</span>`:"",k=t.dollars!=null&&t.dollars>0?me(t.dollars):"",w=[L,k].filter(Boolean).join(" · "),$=w?`<span class="cc-task-mobile-meta">${y(w)}</span>`:"",R='<span class="cc-muted">—</span>';if(t.record){let W=vt(t.record.url??t.record.href),X=t.record.kind?`<em class="cc-rec-kind">${y(t.record.kind)}</em>`:"";R=W?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${y(W)}">${X}<span>${y(t.record.title)}</span></button>`:`<span class="cc-task-rec">${X}<span>${y(t.record.title)}</span></span>`}let A=t.reason||t.progress,I=A?`<div class="cc-task-note tone-${i}">${y(A)}</div>`:"",j=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${y(t.id)}"><summary>${Bt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((W)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${y(W.role)}</strong><span>${y(W.reason??W.status)}</span></li>`).join("")}</ul></details>`:"",P=(W)=>a?Ke(W):At(W),Q=r!=null?f!=null?a&&be(r)===be(f)?`${Ke(r)}–${At(f)}`:`${P(r)}–${P(f)}`:m?P(r):`${P(r)}–now`:!m&&c!=null?`queued ${P(c)}`:"",Y=Q&&L?`${Q} (${L})`:Q||L;return`<div class="cc-task-row" data-key="task-${y(t.id)}" data-state="${y(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${T}
      </div>
      <div class="cc-task-sub">
        ${z}
        <span class="cc-state-pill tone-${i}">${y(t.state)}</span>
        ${$}
      </div>
      ${I}
      ${j}
    </div>
    <div class="cc-task-bar-col"${Y?` title="${y(Y)}"`:""}>
      <div class="cc-task-track">
        ${E}
        <span class="cc-task-bar tone-${i}${u?" live":""}" style="left:${h.toFixed(2)}%;width:${b.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${y(L)}</span>
    </div>
    <div class="cc-task-cost">${y(k)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${R}</div>
  </div>`}function to(t){let e=t.filter((p)=>st(p.state)==="good").length,s=t.filter((p)=>st(p.state)==="working").length,n=t.filter((p)=>st(p.state)==="todo").length,o=t.filter((p)=>st(p.state)==="warn").length,a=t.filter((p)=>p.state==="blocked").length,i=t.filter((p)=>p.state==="failed").length,c=t.filter((p)=>Ns(p.state)).length,r=t.filter((p)=>ge(p.state)).length,f=t.length-r-c,u=[];if(s)u.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)u.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(o)u.push(`<span class="cc-stat tone-warn"><strong>${o}</strong><small>waiting</small></span>`);if(a)u.push(`<span class="cc-stat tone-bad"><strong>${a}</strong><small>blocked</small></span>`);if(i)u.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(c)u.push(`<span class="cc-stat tone-plain"><strong>${c}</strong><small>skipped</small></span>`);if(r)u.push(`<span class="cc-stat tone-plain"><strong>${r}</strong><small>stopped</small></span>`);let m=t.map((p)=>{let l=st(p.state),d=Is(p.state)?" inactive":"",g=vt(p.href),h=g?mt(g,p.title,"cc-link"):`<span class="cc-checklist-title">${U(p.title)}</span>`,b=p.role?`<span class="cc-role">${y(p.role)}</span>`:"",x=p.detail?`<p class="cc-checklist-detail">${U(p.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${l}${d}" data-state="${y(p.state)}"><span class="cc-dot tone-${l}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${h}${b}</div>${x}</div><span class="cc-state-pill tone-${l}">${y(p.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${Gs(e,f)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${f}</strong><small>tasks done</small></span>
        ${u.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${m}</ul>
  </div>`}function qs(t,e,s){if(!e.length&&t.tasks?.length)return to(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((w)=>st(w.state)==="good").length,o=e.filter((w)=>st(w.state)==="working").length,a=e.filter((w)=>st(w.state)==="warn").length,i=e.filter((w)=>st(w.state)==="bad").length,c=e.filter((w)=>ge(w.state)).length,r=e.length-c,f=e.reduce((w,$)=>w+($.dollars??0),0),u=[],m=[];for(let w of e){let $=xt(w.queued),R=xt(w.started),A=xt(w.finished);if($!=null)u.push($);if(R!=null)u.push(R);if(A!=null)m.push(A);else if(st(w.state)==="working")m.push(s);else if(R!=null)m.push(R)}let p=u.length?Math.min(...u):s-60000,l=m.length?Math.max(...m):s,d=Math.max(60000,l-p),g=p+d,h=be(p)!==be(g),b=null,x=null,L=[0,0.333,0.666,1].map((w,$)=>{let R=p+d*w,A;if($===3&&o>0&&Math.abs(g-s)<5000)A="now";else if(h){let j=be(R);if(j!==b)b=j,A=Ke(R);else A=At(R)}else A=At(R);let I=A===x?"":A;return x=A,`<span>${y(I)}</span>`}),E=[`<span class="cc-stat"><strong>${y(me(f))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${y(Kt(g-p))}</strong><small>elapsed</small></span>`,o?`<span class="cc-stat tone-working"><strong>${o}</strong><small>working</small></span>`:"",a?`<span class="cc-stat tone-warn"><strong>${a}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",c?`<span class="cc-stat tone-plain"><strong>${c}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),B=Array.from(new Set(e.map((w)=>w.role))),T=(t.groupByRole??!0)&&B.length>1,z=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${L.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,k;if(e.length<=Xn)if(T)k=B.map((w)=>{let $=e.filter((j)=>j.role===w),R=$.filter((j)=>st(j.state)==="good").length,A=$.filter((j)=>!ge(j.state)).length,I=$.map((j)=>le(j,p,d,s,!1,h)).join("");return`<div class="cc-swimlane" data-key="lane-${y(w)}"><div class="cc-swimlane-head"><strong>${y(w)}</strong><span>${R}/${A} done</span></div>${I}</div>`}).join("");else k=e.map((w)=>le(w,p,d,s,!0,h)).join("");else{let w=[],$=[];for(let I of e)if(_s(I.state))$.push(I);else w.push(I);let R="";if(w.length)if(T)R=B.filter((I)=>w.some((j)=>j.role===I)).map((I)=>{let j=e.filter((W)=>W.role===I),P=j.filter((W)=>st(W.state)==="good").length,Q=j.filter((W)=>!ge(W.state)).length,Y=w.filter((W)=>W.role===I).map((W)=>le(W,p,d,s,!1,h)).join("");return`<div class="cc-swimlane" data-key="lane-${y(I)}"><div class="cc-swimlane-head"><strong>${y(I)}</strong><span>${P}/${Q} done</span></div>${Y}</div>`}).join("");else R=w.map((I)=>le(I,p,d,s,!0,h)).join("");let A="";if($.length){let I=$.map((W,X)=>({task:W,idx:X,at:Jn(W)})).sort((W,X)=>{if(W.at!=null&&X.at!=null){if(W.at!==X.at)return X.at-W.at}else if(W.at!=null)return-1;else if(X.at!=null)return 1;return W.idx-X.idx}).map((W)=>W.task),j=I.slice(0,Fs).map((W)=>le(W,p,d,s,!0,h)).join(""),P=I.slice(Fs),Q=P.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${P.length} more finished</summary><div class="cc-tasks-more-rows">${P.map((W)=>le(W,p,d,s,!0,h)).join("")}</div></details>`:"";A=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${w.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",c?`${c} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${j}${Q}</div>`}k=`${R}${A}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${Gs(n,r)}<div class="cc-tasks-stats">${E}</div></div>
    ${z}
    <div class="cc-tasks-body">${k}</div>
  </div>`}function we(t,e,s){let n=`cc-card-${Jt(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function eo(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function so(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function Vt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function Ks(t){let e=Vt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function no(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function oo(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Vs(t,e){if(!e.length)return"";let s=[...e].sort((a,i)=>Ks(a.state)-Ks(i.state)),n=s.map((a)=>{let i=Vt(a.state),c=a.url?mt(a.url,a.name):`<span>${y(a.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${c}</span><span class="cc-state-pill tone-${i}">${y(a.state)}</span></li>`}).join(""),o=s.some((a)=>Vt(a.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${y(t)}"${o?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function ao(t,e,s){if(!e)return"";if(typeof e==="string"){let r={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[f,u]=r[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${u}">${y(f)}</span>`),""}if(oo(e)){let r=e.items??[],f=e.total??r.length,u=e.passed??r.filter((g)=>Vt(g.state)==="good"||["skipped","neutral"].includes(g.state.toLowerCase())).length,m=e.failed??r.filter((g)=>Vt(g.state)==="bad").length,p=e.pending??r.filter((g)=>Vt(g.state)==="warn").length,l=m>0||e.state==="fail"?"bad":p>0||e.state==="pending"?"warn":f>0||e.state==="pass"?"good":"plain",d;if(f>0){let g=m>0?` · ${m} failed`:p>0?` · ${p} running`:"";d=`${u}/${f} checks${g}`}else{let g={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};d=e.state&&g[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${l}">${y(d)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${y(e.failing.join(", "))}</span>`);return Vs(t,r)}let n=Object.entries(e);if(!n.length)return"";let o=n.map(([r,f])=>({name:r,state:String(f)})),a=o.filter((r)=>Vt(r.state)==="good"||["skipped","neutral"].includes(r.state.toLowerCase())).length,c=o.some((r)=>Vt(r.state)==="bad")?"bad":a===o.length?"good":"warn";return s.push(`<span class="cc-fact tone-${c}">${a}/${o.length} checks</span>`),Vs(t,o)}function io(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,o]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${y(n)}</span>`);return}if(t.decision){let[n,o]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${y(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${U(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let o=no(n.state),a=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${o}">${y(n.author)} · ${y(a)}</span>`)}}function Ce(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Us(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Qs(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function ro(t,e){if(!t.media?.length)return"";let s=t.media.filter((a)=>a.kind==="video"),n=t.media.filter((a)=>a.kind==="image"),o=[];if(s.length){let a=s.map((i,c)=>qe(i,`${e}-vid-${c}`)).join("");o.push(`<div class="cc-pr-videos">${a}</div>`)}if(n.length){let a=n.map((i,c)=>ce(i,`${e}-img-${c}`)).join("");o.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${a}</div>`)}if(!o.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${o.join("")}</section>`}function co(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((o,a)=>{let i=`${s}-diag-${a}`,c=o.title?`<span class="cc-eyebrow">${y(o.title)}</span>`:"",r=o.caption?`<figcaption>${U(o.caption)}</figcaption>`:"";if(o.arch)return e?.archMounts.push({key:i,doc:o.arch}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${y(i)}" data-preserve data-cc-arch-key="${y(i)}"></div>${r}</figure></div>`;let f=o.format??"mermaid";return e?.visualMounts?.push({key:i,format:f,source:o.source??""}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual" data-cc-visual="${y(f)}" data-cc-visual-key="${y(i)}">${te(o.source??"",f)}${r}</figure></div>`}).join("")}</section>`}var lo=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function ho(t){let e=t.sections;if(!e)return"";let s=[];for(let[o,a]of lo){let i=e[o];if(!i||!i.trim())continue;let c=o==="stored_data"?" highlight-warn":o==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${c}" data-pr-body="${y(o)}"><span class="cc-eyebrow">${y(a)}</span><div class="cc-prose">${pt(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${y(t.id)}"><summary>Full description</summary><div class="cc-prose">${pt(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${pt(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function po(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Qs(e),n=e.items??[],o=n.length?`<ol class="cc-stack-list">${n.map((c,r)=>{let f=c.key??(c.number!=null?`#${c.number}`:""),u=c.url??c.href,m=f?u?mt(u,f):`<strong>${y(f)}</strong>`:"",p=c.title?`<span class="cc-stack-title">${y(c.title)}</span>`:"",l=c.head?`<code class="cc-head">${y(c.head.slice(0,7))}</code>`:"",d=c.status?`<span class="cc-state-pill tone-${st(c.status)}">${y(c.status)}</span>`:"";return`<li class="cc-stack-item${c.current?" current":""}"${c.current?' aria-current="step"':""}><span class="cc-stack-idx">${r+1}</span><span class="cc-stack-main">${m}${p}</span><span class="cc-stack-meta">${l}${d}</span></li>`}).join("")}</ol>`:"",a="";if(e.decides&&n.length){let c=n.filter((r)=>!r.current);if(c.length){let r=c.map((f)=>{let u=f.key??(f.number!=null?`#${f.number}`:f.title??"");return f.head?`${u} at ${f.head.slice(0,7)}`:u}).join(", ");a=`<p class="cc-stack-decides">One tap also decides ${y(r)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${y(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${y(s||"Stack")}</span></div>${i}${o}${a}</section>`}function Zs(t){return`<details class="cc-fold-inline" data-key="ask-${y(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${y(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function uo(t){let e=t.card??t.id,s=t.options.map(eo),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${U(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${U(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${pt(t.body)}</div>`:"",o=t.facts?.length?`<div class="cc-facts">${t.facts.map((f)=>`<span class="cc-fact">${y(f.label)}: ${U(f.value)}</span>`).join("")}</div>`:"",a=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${y(t.answered.label)}</strong>${t.answered.at?` · ${y(At(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),c=`<div class="cc-choices">${s.map((f,u)=>{let m=f.label===t.recommended;return`<button type="button" class="cc-choice${m?" recommended":""}" data-cc-answer="${y(e)}" data-cc-label="${y(f.label)}" data-key-idx="${u+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${y(f.label)}</strong><kbd>${u+1}</kbd></span>${m?'<span class="cc-rec">Recommended</span>':""}${f.detail?`<span class="cc-opt-detail">${U(f.detail)}</span>`:""}${f.cost?`<span class="cc-opt-cost">${U(f.cost)}</span>`:""}</button>`}).join("")}</div>`,r=t.href?mt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${y(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${r}</div>
    <h3 class="cc-card-title">${y(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${U(t.why)}</p>`:""}
    ${n}
    ${o}
    ${c}
    ${a}
    ${Zs(e)}
  </article>`}function fo(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((o)=>Boolean(o&&o.trim().toLowerCase()===s))}function Ys(t,e,s="pr"){let n=t.card??t.id,o=t.options??[],a=t.key??Ce(t.repo,t.number)??t.id,i=t.url??Us(t.repo,t.number)??t.href,c=t.status?`<span class="cc-state-pill tone-${so(t.tone,st(t.status))}">${y(t.status)}</span>`:"",r=Qs(t.stack),f=r?`<span class="cc-pill">${y(r)}</span>`:"",u=[];if(t.branch&&t.base)u.push(`<code class="cc-pr-ref">${y(t.branch)} → ${y(t.base)}</code>`);else if(t.base)u.push(`<code class="cc-pr-ref">→ ${y(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)u.push(`<span class="cc-df-count"><b class="add">+${y(t.additions??0)}</b> <b class="del">−${y(t.deletions??0)}</b></span>`);if(t.head)u.push(`<code class="cc-head">${y(t.head.slice(0,7))}</code>`);let m=[];if(t.author)m.push(`<span class="cc-muted">by ${y(t.author)}</span>`);if(t.labels?.length)for(let X of t.labels)m.push(`<span class="cc-pill">${y(X)}</span>`);let p=m.length?`<div class="cc-pr-meta">${m.join("")}</div>`:"",l=t.headline??t.title,d=t.headline&&t.title&&t.headline!==t.title&&!fo(t,a)?`<p class="cc-card-why">${y(t.title)}</p>`:"",g=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${U(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${U(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${U(t.lead.downstream)}</p></div>`:""}</div>`:"",h=[];if(t.risk)h.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${pt(t.risk)}</div></div>`);if(t.blocker)h.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${pt(t.blocker)}</div></div>`);let b=h.length?`<div class="cc-pr-alerts">${h.join("")}</div>`:"",x=[],L=ao(t.id,t.checks,x);io(t.review,x);let E=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(E!=null)x.push(`<span class="cc-fact">${y(Bt(E,"file"))}</span>`);let B=x.length?`<div class="cc-facts">${x.join("")}</div>`:"",T=ro(t,`${s}-${t.id}`),z=co(t,e,`${s}-${t.id}`),k=ho(t),w=po(t),$=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${y(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((X)=>`<li><code>${y(X)}</code></li>`).join("")}</ul></details>`:"",R=new Set(t.carried??[]),A=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!R.has(t.askedHead)),I=t.answered?.head,j=Boolean(t.answered&&!t.answered.error&&I&&t.head&&I!==t.head&&!R.has(I)),P=A?`<p class="cc-pr-stale">Asked at <code>${y(t.askedHead.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:j?`<p class="cc-pr-stale">Decided at <code>${y(I.slice(0,7))}</code>; head is now <code>${y(t.head.slice(0,7))}</code>.</p>`:"",Q=Boolean(t.answered&&!t.answered.error&&!j),Y=o.length?`<div class="cc-pr-picks">${o.map((X)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(X)?" primary":""}" data-cc-answer="${y(n)}" data-cc-label="${y(X)}"${t.head?` data-cc-head="${y(t.head)}"`:""}${Q?" disabled":""}><span>${y(X)}</span></button>`}).join("")}</div>`:"",W=t.answered?t.answered.error?`<p class="cc-error">${y(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${y(t.answered.label)}</strong>${I?` · <code>${y(I.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${y(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?mt(i,a):y(a)}</span>${c}${f}</div>
      ${u.length?`<div class="cc-pr-top-right">${u.join("")}</div>`:""}
    </div>
    ${p}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${y(l)}</h3>${d}</div>
    ${g}
    ${b}
    ${B}
    ${L}
    ${T}
    ${z}
    ${k}
    ${w}
    ${$}
    ${P}
    ${t.refused?`<p class="cc-error">${y(t.refused)}</p>`:""}
    ${Y}
    ${W}
    ${t.card||o.length?Zs(n):""}
  </article>`}function Ve(t){let e=st(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=vt(t.href??`#/item/${encodeURIComponent(t.id)}`),o=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${y(n)}"><span class="cc-dot tone-${e}"></span><span>${U(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${U(t.title)}</span></span>`,a=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${y(t.id)}"><summary>${Bt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((c)=>`<li><span class="cc-dot tone-bad"></span><strong>${y(c.role)}</strong><span>${y(c.reason??c.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${y(t.id)}"><summary>Full brief</summary><div class="cc-prose">${pt(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${y(t.id)}">
    <div class="cc-work-row-head">${o}<span class="cc-state-pill tone-${e}">${y(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${y(s)}</p>`:""}
    ${a}
    ${i}
  </div>`}function Xs(t,e,s,n,o,a=null,i){let c=t.items?.length?new Set(t.items):null,r=s.filter((g)=>!c||c.has(g.id)||Boolean(a&&g.card&&c.has(g.card))),f=n.filter((g)=>!c||c.has(g.id)||c.has(g.key??"")||Boolean(a&&g.card&&c.has(g.card))),u=a?r.map((g,h)=>we(a,`${e}:cards:decision:${g.id}:${h}`,{...g,kind:"decision",card:g.card??g.id,blockKind:"cards"})):r.map(uo),m=a?f.map((g,h)=>we(a,`${e}:cards:pr:${g.id}:${h}`,{...g,kind:"pr",card:g.card??g.id,blockKind:"cards"})):f.map((g,h)=>Ys(g,i,`${e}:pr:${h}`)),p=new Set([...s.map((g)=>g.id),...n.map((g)=>g.id)]),l=o.filter((g)=>!p.has(g.id)&&(!c||c.has(g.id))).map(Ve),d=[...u,...m,...l];if(!d.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${d.join("")}</div>`}function Ue(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function mo(t,e){let s=t.change??t.key??Ce(t.repo,t.number),n=e.find((u)=>s!=null&&(u.id===s||u.key===s)||t.repo!=null&&t.number!=null&&u.repo===t.repo&&u.number===t.number);if(!n&&!Ue(t))return null;let o=n?.repo??t.repo,a=n?.number??t.number,i=n?.key??t.key??Ce(o,a)??t.change,c=n?.id??t.id??i??"pr",r=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,f=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:c,key:i,repo:o,number:a,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??c,headline:n?.headline??t.headline,url:n?.url??t.url??Us(o,a),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:r,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:f,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Js(t,e,s,n=null,o){let a=mo(t,s),i=t.change??t.key??Ce(t.repo,t.number)??"change";if(n){let c=a?{...a,kind:"pr",card:a.card??a.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return we(n,`${e}:change:${c.id}`,c)}if(!a)return`<p class="cc-empty">Change ${y(i)} is not in the live rows.</p>`;return Ys(a,o,e)}function tn(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ve).join("")}</div>`}function en(t,e){if(t.steps?.length){let a=new Map(e.map((r)=>[r.id,r])),i=t.steps.map((r)=>{let f=r.items??r.orders??[];if(f.length){let d=f.map((x)=>a.get(x)).filter((x)=>Boolean(x)),g=d.filter((x)=>st(x.status)==="good").length,h=d.length||f.length,b=d.some((x)=>st(x.status)==="bad");return{label:r.label,total:h,done:g,bad:b,pct:h?Math.round(g/h*100):0,sub:`${g} of ${h}`,state:void 0}}if(r.total!=null&&r.total>0){let d=r.done!=null?Math.min(r.done,r.total):r.state&&st(r.state)==="good"?r.total:0,g=r.state?st(r.state)==="bad":!1;return{label:r.label,total:r.total,done:d,bad:g,pct:Math.round(d/r.total*100),sub:r.text??`${d} of ${r.total}`,state:r.state}}let u=r.state??"todo",m=st(u),p=m==="good"?1:0,l=m==="good"||m==="bad"?100:m==="working"?50:0;return{label:r.label,total:1,done:p,bad:m==="bad",pct:l,sub:r.text??u,state:u}}),c=i.findIndex((r)=>r.done<r.total);return`<ol class="cc-progress-steps">${i.map((r,f)=>{let u=r.state?st(r.state):null,m=u==="good"||r.done===r.total&&r.total>0&&!r.bad?"done":r.bad?"bad":u==="working"?"now":u==="warn"?"warn":u==="todo"?"todo":u==="plain"?"muted":!r.state&&f===c?"now":"",p=r.state?` data-state="${y(r.state)}"`:"";return`<li class="${m}"${p}><i style="--done:${r.pct}%"></i><strong>${U(r.label)}</strong><small>${U(r.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((a)=>t.items.includes(a.id)):e,n=s.filter((a)=>st(a.status)==="good").length,o=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${o.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ve).join("")}</div>
  </div>`}function sn(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((c,r)=>{let f=c.state?st(c.state):"plain",u=c.state==="skipped"||c.state==="stopped"?" inactive":"",m=c.state?` data-state="${y(c.state)}"`:"",p=c.state?`<span class="cc-state-pill tone-${f}">${y(c.state)}</span>`:"",l=c.text?`<div class="cc-prose">${pt(c.text)}</div>`:"",d=c.image?`<div class="cc-howto-media">${ce(c.image,`${s}-step-${r}`)}</div>`:"";return`<li class="cc-howto-step tone-${f}${u}"${m}><span class="cc-howto-num tone-${f}" aria-hidden="true">${r+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${U(c.label)}</strong>${p}</div>${l}${d}</div></li>`}).join("")}</ol>`;let o=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let r=(i.items??i.orders??[]).map((l)=>o.get(l)??{id:l,title:l,status:"working"}),f=r.filter((l)=>st(l.status)==="good").length,u=r.length?Math.round(f/r.length*100):0,m=f===r.length&&r.length>0?"good":r.some((l)=>st(l.status)==="bad")?"bad":f>0?"warn":"plain",p=r.map((l)=>{let d=st(l.status),g=l.href??`#/item/${encodeURIComponent(l.id)}`;return`<li>${mt(g,l.title)}<span class="cc-state-pill tone-${d}">${y(l.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${m}"><div class="cc-path-head"><strong>${y(i.label)}</strong><span>${f} of ${r.length} done</span><i style="--done:${u}%"></i></div><ul>${p}</ul></li>`}).join("")}</ol>`}var go={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},bo={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},wo=/^(\d{4})-(\d{2})-(\d{2})$/;function on(t){if(typeof t!=="string")return null;let e=t.trim().match(wo);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function xo(t,e,s){let n=on(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let o=xt(t);if(o==null)return String(t);if(e)return`${new Date(o).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${At(o)}`;return At(o)}function an(t,e){let n=(!e.length&&t.events?.length?t.events.map((f,u)=>({id:`ev-${u}`,at:f.at,kind:f.kind??"",text:f.text,detail:f.detail,tone:f.tone,url:f.url,href:f.href})):e.map((f)=>({id:f.id,at:f.at,kind:f.kind,text:f.text,detail:f.detail,tone:void 0,url:f.url,href:f.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let o=new Set,a=new Set;for(let f of n){let u=on(f.at);if(u!=null){let p=new Date(u);o.add(`${p.getUTCFullYear()}-${p.getUTCMonth()}-${p.getUTCDate()}`),a.add(p.getUTCFullYear());continue}let m=xt(f.at);if(m!=null){let p=new Date(m);o.add(`${p.getFullYear()}-${p.getMonth()}-${p.getDate()}`),a.add(p.getFullYear())}}let i=o.size>1,c=a.size>1;return`<ol class="cc-timeline">${n.map((f,u)=>{let m=f.id??`${f.at}:${f.kind}:${u}`,p=f.kind?go[f.kind]??f.kind:"",l=vt(f.href??f.url),d=l?mt(l,f.text):U(f.text),g=f.tone?` class="tone-${y(f.tone)}"`:"",h=p?`<strong>${y(p)}</strong> `:"",b=f.detail?`<span class="cc-muted">${U(f.detail)}</span> `:"";return`<li data-key="mom-${y(m)}"${g}><time>${y(xo(f.at,i,c))}</time><p>${h}${b}${d}</p></li>`}).join("")}</ol>`}function Ze(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,o=s.mine?" mine":s.bot?" bot":"",a=s.url?` ${mt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Ze(e.get(s.id)??[],e);return`<div class="cc-df-note${o}"><strong>${y(n)}</strong>${a}<div class="cc-prose">${pt(s.body)}</div>${i}</div>`}).join("")}function ko(t,e,s,n){let o=e.filter((u)=>u.path===t.path&&!u.reply_to),a=new Map;for(let u of o)if(u.line!=null){let m=`${u.side??"RIGHT"}:${u.line}`,p=a.get(m)??[];p.push(u),a.set(m,p)}let i=o.filter((u)=>u.line==null),c=o.some((u)=>u.bot||u.mine),r=bo[t.status??"modified"]??t.status??"",f=(t.hunks??[]).map((u)=>{let m=u.lines.map((p)=>{let l=[...p.new!=null?a.get(`RIGHT:${p.new}`)??[]:[],...p.old!=null?a.get(`LEFT:${p.old}`)??[]:[]],d=p.kind==="add"?"+":p.kind==="del"?"−":" ",g=l.length?`<tr class="cc-df-notes"><td colspan="3">${Ze(l,s)}</td></tr>`:"";return`<tr class="cc-df-${y(p.kind)}"><td class="cc-df-n">${y(p.old??"")}</td><td class="cc-df-n">${y(p.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${d}</span>${y(p.text)}</td></tr>${g}`}).join("");return`<div class="cc-df-hunk">${u.why?`<p class="cc-df-why"><strong>Why:</strong> ${U(u.why)}</p>`:""}<div class="cc-df-sec">Line ${y(u.new)}${u.section?` · ${y(u.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${m}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${y(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${r?`<em>${y(r)}</em> `:""}${y(t.path)}${t.was?` <small>from ${y(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${y(t.added)}</b> <b class="del">−${y(t.removed)}</b>${o.length?` <span class="cc-pill${c?" warn":""}">${Bt(o.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Ze(i,s)}</div>`:""}
    ${f||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function rn(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let o=n.comments??[],a=new Map;for(let l of o){if(!l.reply_to)continue;let d=a.get(l.reply_to)??[];d.push(l),a.set(l.reply_to,d)}let i=n.files.reduce((l,d)=>l+(Number(d.added)||0),0),c=n.files.reduce((l,d)=>l+(Number(d.removed)||0),0),r=Number(n.more)||0,f=n.files.findIndex((l)=>o.some((d)=>d.path===l.path)),u=f>=0?f:0,m=`<div class="cc-df-head">${n.title?`<strong>${y(n.title)}</strong>`:""}<span>${Bt(n.files.length+r,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${c}</b></span></div>`,p=n.files.map((l,d)=>ko(l,o,a,d===u)).join("");return`<div class="cc-df" data-key="diff-${y(n.id)}">${m}${p}${r?`<p class="cc-muted">${Bt(r,"more file")} not shown.</p>`:""}</div>`}).join("")}var nn=96,Qe=1200,yo={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},vo=["path","file_path","command","pattern","query","url","prompt","title"];function xe(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=nn)return e;return`${e.slice(0,nn-1)}…`}function $o(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function Mo(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function So(t){if(t.description?.trim())return xe(t.description);let e=$o(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return xe(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let r of vo){let f=e[r];if(typeof f==="string"&&f.trim()){n=f.trim();break}}let o=Mo(t.tool),a=yo[o],i=n?xe(n):"";if(a)return i?`${a[0]} ${i}`:a[1];let c=o?`${o[0].toUpperCase()}${o.slice(1)}`:t.tool;return i?`${c}: ${i}`:c}function Lo(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return xe(s);return t.reason?xe(t.reason):""}function Eo(t){if(t.length<=Qe)return t;return`${t.slice(0,Qe)}
… (${t.length-Qe} more chars truncated)`}function Ro(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Kt(t)}function To(t){let e=t.at!=null?At(t.at):"",s=t.duration_ms!=null?Ro(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Co(t,e){let s=t.run?e.find((o)=>o.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function cn(t,e,s,n,o){let a=Co(t,e);if(!a)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=st(a.status),c=xt(a.started),r=xt(a.finished),f=i==="working",u=c!=null&&(r!=null||f)?Kt((r??s)-c):null,m=a.role.toLowerCase()==="job",p;if(a.result&&m){let k=Lo(a),w=a.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,$=k&&k.toLowerCase()!==a.status.toLowerCase()?`<span>${y(k)}</span>`:"";p=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(a.status)}</strong>${$}</p><details class="cc-fold-inline cc-run-output" data-key="output-${y(a.id)}"><summary>Output <span class="cc-pill">${Bt(w,"line")}</span></summary><pre class="cc-pre"><code>${y(a.result)}</code></pre></details></section>`}else if(a.result)p=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${y(a.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${pt(a.result)}</div></details></section>`;else p=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${y(a.status)}</strong>${a.progress||a.reason?`<span>${y(a.progress??a.reason)}</span>`:""}</p></section>`;let l=a.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${a.produced.map((k,w)=>{let $=vt(k.href),R=vt(k.url),A=$??R,I=A?mt(A,k.title):`<strong>${y(k.title)}</strong>`,j=R?Te(R):"",P=R&&($||j&&j!==k.title)?mt(R,j,"cc-subtle-link"):"",Q=k.body?`<details class="cc-fold-inline" data-key="prod-${y(a.id)}-${w}"><summary>Read record</summary><div class="cc-prose">${pt(k.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${y(a.id)}-${w}"><div class="cc-produced-head">${k.kind?`<span class="cc-pill">${y(k.kind)}</span>`:""}${I}${P}${k.path?`<code class="cc-path-code">${y(k.path)}</code>`:""}</div>${Q}</div>`}).join("")}</div></section>`:"",d=n.get(a.id),g=d&&(d.status==="loaded"||d.steps.length>0)?d.steps:a.steps,h=Boolean(g?.length||d||a.has_steps===!0||a.step_count!=null&&a.step_count>0||o&&a.has_steps!==!1),b="";if(h){let k=d?.status==="loaded"||Boolean(a.steps?.length)?"1":d?.status==="loading"?"loading":"0",w=g?.length??(a.step_count!=null?Number(a.step_count)||0:void 0),$;if(d?.status==="error"&&!d.steps.length)$=`<p class="cc-error">${y(d.error??"Failed to load tool calls.")}</p>`;else if(d?.status==="loading"&&!d.steps.length)$='<p class="cc-muted">Loading tool calls…</p>';else if(g!=null)if(!g.length)$=f?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let A=g.map((P,Q)=>{let Y=P.ok!==!1,W=So(P),X=To(P),kt=Y?"":'<span class="cc-step-status tone-bad">failed</span>',Mt=`<span class="cc-dot tone-${Y?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${y(W)}</span>${kt}${X?`<span class="cc-step-meta">${y(X)}</span>`:""}`,ut=`rstep-${y(a.id)}-${y(P.id??String(Q))}`;if(P.input||P.output){let at=P.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${y(P.input)}</code></pre></div>`:"",nt=P.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${y(Eo(P.output))}</code></pre></div>`:"";return`<li data-key="${ut}"><details><summary>${Mt}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${y(P.tool)}</code></div>${at}${nt}</div></details></li>`}return`<li class="cc-step-plain" data-key="${ut}">${Mt}</li>`}).join(""),I=d?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':d?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${y(a.id)}" data-after="${y(d.next)}">Load more calls</button></div>`:"",j=d?.status==="error"?`<p class="cc-error">${y(d.error??"Failed to load more tool calls.")}</p>`:"";$=`<ol class="cc-run-steps">${A}</ol>${I}${j}`}else $='<p class="cc-muted">Open to load tool calls.</p>';let R=w!=null&&(g!=null||w>0)?` <span class="cc-pill">${d?.next!=null?`First ${Bt(w,"call")}`:Bt(w,"call")}</span>`:"";b=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${y(a.id)}" data-cc-steps-run="${y(a.id)}" data-cc-steps-loaded="${k}"${f?' data-cc-steps-live="1"':""}><summary>What it did${R}</summary>${$}</details></section>`}let x=[];if(a.dollars!=null)x.push(["Spend",me(a.dollars)]);if(a.model)x.push(["Model",a.model]);if(u)x.push(["Duration",u]);if(a.host)x.push(["Host",a.host]);if(a.about)x.push(["For",a.about]);let L=a.tokens?Object.entries(a.tokens):[],E=[];if(a.attach)E.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${y(a.attach)}</code></pre></div>`);if(L.length)E.push(`<dl class="cc-facts-grid">${L.map(([k,w])=>`<div class="cc-fact-box"><dt>${y(`${k} tokens`)}</dt><dd>${y(Number(w).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let B=E.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${y(a.id)}"><summary>Details</summary><div class="cc-run-details-body">${E.join("")}</div></details>`:"",T=x.length||B?`<section class="cc-run-section" data-run-section="facts">${x.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${x.map(([k,w])=>`<div class="cc-fact-box"><dt>${y(k)}</dt><dd>${y(w)}</dd></div>`).join("")}</dl>`:""}${B}</section>`:"",z=a.title&&a.title!==t.title?a.title:"";return`<div class="cc-run" data-key="run-${y(a.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${y(a.status)}</span><strong>${y(a.role)}</strong>${z?`<span class="cc-muted">${y(z)}</span>`:""}</div>
    ${p}
    ${l}
    ${b}
    ${T}
  </div>`}function Be(t,e){return t.id??`${t.kind}-${e}-${Jt(t.title??t.kind)}`}function Xe(t,e,s){let n=s?t[s]:void 0,o=e?t[e]:void 0,a=t.all,i={};for(let c of[a,o,n]){if(!c)continue;for(let[r,f]of Object.entries(c))if(f!==void 0)i[r]=f}return i}function Bo(t){return`<section class="cc-glance tone-${y(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${y(t.tone)}" aria-hidden="true"></span><strong>${y(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${U(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${U(t.next)}</strong>${t.why?`<span class="cc-glance-why">${U(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function Ao(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${y(e)}" data-preserve data-cc-arch-key="${y(e)}"></div>`}function Oo(t,e,s){let n=(e.decisions??[]).find((o)=>o.card===s||o.id===s);if(n)return n;for(let o of Object.values(t)){let a=o.decisions?.find((i)=>i.card===s||i.id===s);if(a)return a}return}function zo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((o)=>o.id===e||o.key===e);if(n)return n}return}function jo(t,e,s,n){let o="scope"in t?t.scope:void 0,a=Xe(n.rows,o,t.id);switch(t.kind){case"text":return Bs(t);case"story":return As(t,e,n.storySteps.get(e)??0);case"callout":return Os(t);case"risk":return zs(t);case"compare":return js(t);case"before_after":return Ws(t,e);case"table":return Hs(t);case"options":{if(n.hostedCards){let i=t.card?Oo(n.rows,a,t.card):void 0,c=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return we(n.hostedCards,`${e}:options:${c.id}:${s}`,c)}return Ps(t)}case"status":return Ds(t);case"change":{let i=a.prs??[],c=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),r=n.hostedCards&&c&&!i.some((f)=>f.id===c||f.key===c)?zo(n.rows,c):void 0;return Js(t,`${e}:${s}`,r?[...i,r]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return Rs(t,`${e}:${s}`);case"image":return Ts(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${U(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${Ao(n,`${e}:${s}`,t.arch)}${i}</figure>`;let c=t.format??"mermaid";return n.visualMounts?.push({key:e,format:c,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${y(c)}" data-cc-visual-key="${y(e)}">${te(t.source??"",c)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${U(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${y(e)}">${Es(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${U(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${te(t.source,t.language??"")}${i}</figure>`}case"diff":return rn(t,a.diffs??[]);case"tasks":{let i=t.items?.length?(a.tasks??[]).filter((c)=>t.items.includes(c.id)):a.tasks??[];return qs(t,i,n.now)}case"cards":return Xs(t,`${e}:${s}`,a.decisions??[],a.prs??[],a.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return tn(t,a.items??[]);case"progress":return en(t,a.items??[]);case"path":return sn(t,a.items??[],`${e}:${s}`);case"timeline":return an(t,a.moments??[]);case"run":return cn(t,a.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${y(e)}" data-preserve data-cc-custom-key="${y(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${y(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${y(e)}"></iframe></div>`}default:return""}}function Ye(t,e,s,n,o=!1){let a=jo(t,e,s,n),i=y(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${a}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(o)return`<div class="cc-tab-inner cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${a}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${y(e)}" data-cc-block="${i}">${a}</section>`}let c=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,r=t.kind==="change"&&Ue(t),f=!o&&!r&&t.title?`<h2 class="cc-block-title">${y(t.title)}</h2>`:"",u=!o&&c?`<p class="cc-block-intro">${U(t.text)}</p>`:"",m=`${f}${u}${a}`;if(o)return`<div class="cc-tab-inner" data-key="${y(e)}" data-cc-block="${i}">${m}</div>`;return`<section class="cc-block kind-${i}" data-key="${y(e)}" data-cc-block="${i}">${m}</section>`}function Wo(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((o)=>o.b.kind==="change"?o.b.repo:void 0).filter((o)=>Boolean(o)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function ln(t,e){let s=[],n=new Set;for(let o=0;o<t.blocks.length;o++){let a=t.blocks[o],i=Be(a,o);if(a.group){if(n.has(a.group))continue;n.add(a.group);let c=a.group,r=t.blocks.map((l,d)=>({b:l,idx:d,key:Be(l,d)})).filter((l)=>l.b.group===c),f=`grp-${Jt(c)}`,u=Math.min(e.groupTabs.get(f)??0,r.length-1),m=r[u],p=r.map((l,d)=>{let g=Wo(l.b,r);return`<button type="button" role="tab" aria-selected="${d===u}" class="cc-tab${d===u?" on":""}" data-cc-tab="${y(f)}" data-index="${d}">${y(g)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${y(f)}" data-cc-group-key="${y(f)}" data-cc-group-len="${r.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${y(c)}</h2><div class="cc-tablist" role="tablist">${p}</div></div><div class="cc-tabpanel" role="tabpanel">${Ye(m.b,m.key,m.idx,e,!0)}</div></section>`);continue}if(a.fold){let c=a.title||a.kind.replace(/_/g," "),r=a.text&&a.kind!=="text"&&a.kind!=="callout"&&a.kind!=="risk"&&a.kind!=="status"?`<span>${y(a.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${y(i)}"><summary><strong>${y(c)}</strong>${r}</summary><div class="cc-fold-body">${Ye(a,i,o,e,!0)}</div></details>`);continue}s.push(Ye(a,i,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${y(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${U(t.summary)}</p>`:""}
    </header>
    ${t.glance?Bo(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Ho(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let o=0;o<s.length;o++){let a=s[o].id;if(a)n.set(a,o)}for(let o of e){let a=o.id?n.get(o.id):void 0;if(a!=null)s[a]=o;else{if(o.id)n.set(o.id,s.length);s.push(o)}}return s}var dn="[data-cc-arch-key], [data-smap], .smap, dialog.smap-dialog";class Je extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=Ms,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#K(e)),this.#t.addEventListener("input",(e)=>this.#V(e)),this.#t.addEventListener("submit",(e)=>this.#Q(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#G(e),!0),this.addEventListener("keydown",(e)=>this.#Y(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,o]of Object.entries(t))s[n]={...s[n]??{},...o};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},o=ln(this.#s,n);if(ys(this.#h,o),this.#q(),this.#j(),this.#O(),this.#H(t),this.#W(e),this.#F(),this.#b)this.#D(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#W(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let o=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!o)continue;let a=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===o){if(o.dataset.archState=i.ready?"ready":"loading",i.digest!==a)i.digest=a,i.handle.update(n);continue}if(i)i.handle.destroy();o.dataset.archState="loading";let c=bs(o,n,{compact:!1}),r={host:o,handle:c,digest:a,ready:!1};this.#i.set(s,r),c.ready.then(()=>{if(this.#i.get(s)?.handle===c)r.ready=!0,o.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#H(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,o]of this.#d)if(!s.has(n))o.el.remove(),this.#d.delete(n);for(let{slotName:n,card:o}of t){let a=JSON.stringify(o),i=this.#d.get(n);if(i&&i.digest===a&&i.renderer===e)continue;let c=i?.el??document.createElement("div");if(c.className="cc-card-host",c.slot=n,c.dataset.ccCardHost=o.card??o.id,!i)this.appendChild(c);c.replaceChildren(),this.#d.set(n,{el:c,digest:a,renderer:e}),e(o,c)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#O());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),o=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,a=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",o>0)if(o>a*1.45){let i=Math.round(Math.min(o,Math.max(a*1.15,o*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(o)}px`}#O(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#P(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let o=t.querySelector(":scope > figcaption"),a=Array.from(t.childNodes).filter((c)=>c!==o);if(!a.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let c of a)n.appendChild(c);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),o)t.insertBefore(s,o);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#D(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:o}of t){let a=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!a)continue;a.dataset.ccVisualState="loading",Promise.resolve(e(a,n,o)).then(()=>{if(a.isConnected)this.#P(a)}).catch(()=>{}).finally(()=>{if(a.isConnected)a.dataset.ccVisualState="ready"})}}#F(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Be(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let o=Jt(`${s.html??""}
${s.css??""}
${s.code??""}`),a=this.#l.get(e);if(!a||a.iframe!==n||a.digest!==o){let i={iframe:n,block:s,key:e,digest:o,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=$s(e,s)}else if(a.block=s,a.ready)this.#z(a)}}#z(t){let e=t.block.scope??"all",s=Xe(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#z(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let o=Array.isArray(e.picks)?e.picks.filter((a)=>typeof a?.card==="string"&&typeof a?.label==="string"):[];if(o.length)this.#n("cc-answers",{picks:o,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let o=vt(e.route);if(o)this.#n("cc-open",{route:o,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let o=e.closest("[data-cc-step]");if(o?.dataset.ccStep&&o.dataset.index!=null){this.#c.set(o.dataset.ccStep,Number(o.dataset.index)),this.#e();return}let a=e.closest("[data-cc-tab]");if(a?.dataset.ccTab&&a.dataset.index!=null){this.#x.set(a.dataset.ccTab,Number(a.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let c=e.closest("[data-cc-seek]");if(c?.dataset.ccSeek&&c.dataset.ccAt!=null){let f=c.dataset.ccSeek,u=Number(c.dataset.ccAt),m=this.#t.querySelector(`video[data-cc-video="${CSS.escape(f)}"]`);if(m&&Number.isFinite(u))m.currentTime=u,this.#L(f,u);return}let r=e.closest("[data-cc-zoom-src]");if(r?.dataset.ccZoomSrc){let f=ie(r.dataset.ccZoomSrc);if(f){let u=r.dataset.ccZoomAlt??"",m=r.dataset.ccZoomCaption||u;this.#_(f,u,m)}return}}#_(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(c)=>{if(c.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let o=document.createElement("figure");o.className="cc-lightbox-figure";let a=document.createElement("img");if(a.className="cc-lightbox-img",a.src=t,a.alt=e,o.append(a),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,o.append(i)}this.#r.replaceChildren(n,o),this.#r.showModal()}#G(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#q(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),o=0;for(let a=0;a<n.length;a++)if(Number(n[a].dataset.ccAt??0)<=e+0.05)o=a;for(let a=0;a<n.length;a++){let i=a===o;n[a].classList.toggle("on",i),n[a].setAttribute("aria-pressed",String(i))}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let o=s.dataset.ccStepsLive==="1";if(o)t.add(n);let a=this.#k.has(n);if(!s.open||!o&&!a)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let o=this.#w;if(!o)return;let a=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:a}),this.#e();Promise.resolve().then(()=>o(t,e)).then((c)=>{if(this.#p.get(t)!==i)return;let r=Array.isArray(c)?{steps:c}:c;this.#a.set(t,{status:"loaded",steps:Ho(a,r.steps),next:r.next}),this.#e()}).catch((c)=>{if(this.#p.get(t)!==i)return;let r=c instanceof Error?c.message:String(c);this.#a.set(t,{status:"error",steps:a,error:r}),this.#e()})}#Q(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Z(t){if(this.#t.querySelector("dialog.smap-dialog[open]")||this.querySelector("dialog.smap-dialog[open]"))return!0;for(let s of t){if(s===this)break;if(s instanceof Element&&s.matches(dn))return!0}let e=this.#t.activeElement;if(!e&&document.activeElement&&document.activeElement!==this&&this.contains(document.activeElement))e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return Boolean(e?.closest(dn))}#Y(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;let e=t.composedPath();if(e.some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=Number(s.dataset.ccStoryLen??0),a=this.#c.get(n)??0;if(a<o-1)t.preventDefault(),this.#c.set(n,a+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=this.#c.get(n)??0;if(o>0)t.preventDefault(),this.#c.set(n,o-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,o=Number(s.dataset.ccGroupLen??0);if(o>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+o)%o;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){if(this.#Z(e))return;let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function hn(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,Je)}hn();export{hn as defineCcPage,Je as CcPage};
