var dn=String.raw`
  --smap-d-paper: #fbfaf5; --smap-d-ink: #1f2633; --smap-d-line: #e3e0d4;
  --wb-marker: #2453d4; --wb-marker-soft: rgba(36, 83, 212, .12);
  --wb-red: #c9302a; --wb-red-soft: rgba(201, 48, 42, .1);
  --wb-green: #1d8a4b; --wb-green-soft: rgba(29, 138, 75, .12);
  --wb-amber: #a86f12; --wb-amber-soft: rgba(214, 150, 20, .14); --wb-hl: #ffd84d;
  --wb-tint-blue: rgba(36, 83, 212, .18); --wb-tint-green: rgba(29, 138, 75, .2); --wb-tint-amber: rgba(214, 150, 20, .24);
  --wb-tint-red: rgba(201, 48, 42, .16); --wb-tint-grey: rgba(31, 38, 51, .14);
  --wb-sticky: #fff3a8; --wb-sticky-ink: #3b3417;
  --wb-shadow: 0 10px 30px rgba(31, 38, 51, .12), 0 2px 6px rgba(31, 38, 51, .08);`,es=String.raw`
  --smap-d-paper: #1a1d21; --smap-d-ink: #ece8dc; --smap-d-line: #353a42;
  --wb-marker: #86a8ff; --wb-marker-soft: rgba(134, 168, 255, .14);
  --wb-red: #ff7c6e; --wb-red-soft: rgba(255, 124, 110, .12);
  --wb-green: #63d293; --wb-green-soft: rgba(99, 210, 147, .13);
  --wb-amber: #f0b44c; --wb-amber-soft: rgba(240, 180, 76, .14); --wb-hl: #8a7215;
  --wb-tint-blue: rgba(134, 168, 255, .24); --wb-tint-green: rgba(99, 210, 147, .22); --wb-tint-amber: rgba(240, 180, 76, .24);
  --wb-tint-red: rgba(255, 124, 110, .2); --wb-tint-grey: rgba(236, 232, 220, .13);
  --wb-sticky: #4a4220; --wb-sticky-ink: #f6edc4;
  --wb-shadow: 0 10px 30px rgba(0, 0, 0, .45), 0 2px 6px rgba(0, 0, 0, .3);`;var hn=String.raw`
.smap {${dn}
  --wb-paper: var(--smap-paper, var(--smap-d-paper)); --wb-ink: var(--smap-ink, var(--smap-d-ink)); --wb-line: var(--smap-line, var(--smap-d-line));
  --wb-paper-2: color-mix(in srgb, var(--wb-ink) 6%, var(--wb-paper)); --wb-dot: color-mix(in srgb, var(--wb-ink) 16%, var(--wb-paper));
  --wb-ink-2: color-mix(in srgb, var(--wb-ink) 74%, var(--wb-paper)); --wb-ink-3: color-mix(in srgb, var(--wb-ink) 55%, var(--wb-paper));
  --wb-card: color-mix(in srgb, var(--wb-ink) 3%, var(--wb-paper));
  --hand: ${'"Shantell Sans", ui-rounded, system-ui, sans-serif'}; --smap-sans: ${'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'};
  display: grid; grid-template-rows: auto auto auto auto; background: var(--wb-paper); color: var(--wb-ink); font: 14px/1.45 var(--smap-sans); min-width: 0; border-radius: inherit; overflow: hidden;
}
@media screen and (prefers-color-scheme: dark) { :root:not([data-theme="light"]):not([data-print]) .smap {${es} } }
@media screen { :root[data-theme="dark"]:not([data-print]) .smap {${es} } }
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
`,cs={thesis:{size:23,weight:600,lh:29},name:{size:21,weight:700,lh:25},role:{size:17,weight:400,lh:21},step:{size:18,weight:600,lh:22},link:{size:16,weight:500,lh:19},frame:{size:15,weight:600,lh:18},note:{size:19.5,weight:500,lh:24},heap:{size:15,weight:500,lh:18},member:{size:18,weight:700,lh:22},mrole:{size:15.5,weight:400,lh:19},hold:{size:15,weight:500,lh:18},small:{size:15,weight:500,lh:18,sans:!0},badge:{size:13,weight:700,lh:16,sans:!0},tag:{size:12,weight:700,lh:14,sans:!0},lane:{size:13,weight:650,lh:16,sans:!0},disc:{size:13,weight:700,lh:16,sans:!0},title:{size:28,weight:700,lh:32}},pn={...cs,thesis:{size:34,weight:600,lh:40},name:{size:30,weight:700,lh:34},frame:{size:17,weight:600,lh:21},badge:{size:20,weight:700,lh:24,sans:!0}},ls={thesis:{size:20,weight:650,lh:26,sans:!0},name:{size:16.5,weight:650,lh:21,sans:!0},role:{size:14,weight:400,lh:18.5,sans:!0},step:{size:15,weight:600,lh:19.5,sans:!0},link:{size:13.5,weight:500,lh:17,sans:!0},frame:{size:12.5,weight:650,lh:15,sans:!0},note:{size:14.5,weight:500,lh:19.5,sans:!0},heap:{size:13,weight:500,lh:16.5,sans:!0},member:{size:14.5,weight:650,lh:18.5,sans:!0},mrole:{size:13,weight:400,lh:16.5,sans:!0},hold:{size:13,weight:500,lh:16.5,sans:!0},small:{size:13,weight:500,lh:17,sans:!0},badge:{size:12,weight:700,lh:15,sans:!0},tag:{size:11,weight:700,lh:13,sans:!0},lane:{size:11.5,weight:650,lh:14,sans:!0},disc:{size:12,weight:700,lh:15,sans:!0},title:{size:24,weight:700,lh:28,sans:!0}},un={...ls,thesis:{size:28,weight:650,lh:34,sans:!0},name:{size:25,weight:650,lh:30,sans:!0},frame:{size:14.5,weight:650,lh:18,sans:!0},badge:{size:18,weight:700,lh:22,sans:!0}},ss={pad:14,minW:176,maxW:204,phone:165,stack:22,rowGap:40,phoneRowGap:70,gutter:[60,190],phoneGutter:[40,120],frame:16,inset:16,margin:22,lane:28,labelW:116},fn={sketch:{ty:cs,glimpse:pn,ly:ss,least:{note:16,step:14.5,block:14,part:12.5,edge:13,glimpse:17.5},clean:!1},clean:{ty:ls,glimpse:un,ly:{...ss,minW:150,maxW:184,phone:150,rowGap:64,gutter:[48,160],phoneGutter:[34,104],labelW:104},least:{note:12,step:12.4,block:11.5,part:10.5,edge:10.8,glimpse:14},clean:!0}};var mn={main:0,background:1,control:2},ze=["Main path","Background","Control"],gn={sync:{cls:"k-ink",fh:"fh-ink",sw:2.2,dash:null,head:"fill"},async:{cls:"k-ink2",fh:"fh-ink2",sw:1.8,dash:[9,7],head:"open"},copy:{cls:"k-ink",fh:"fh-ink",sw:2,dash:[14,6],head:"double"},control:{cls:"k-ink3",fh:"fh-ink3",sw:1.6,dash:[2,6],head:"open"}},bn={zone:{cls:"k-amber",t:"t-amber",dash:[12,9],sw:1.6},machine:{cls:"k-ink3",t:"t-ink3",dash:[6,7],sw:1.5},process:{cls:"k-ink3",t:"t-ink3",dash:[2,5],sw:1.2}},ns={memory:"chip",disk:"cylinder",bucket:"bucket",keys:"key",pages:"pages"},wn={actor:{t:14,r:14,b:14,l:14,g:46},service:{t:14,r:14,b:26,l:20,g:30},worker:{t:14,r:14,b:14,l:14,g:30},app:{t:32,r:14,b:14,l:14,g:0},chip:{t:12,r:12,b:12,l:14,g:0},cylinder:{t:28,r:12,b:18,l:14,g:0},bucket:{t:30,r:18,b:16,l:18,g:0},key:{t:14,r:14,b:14,l:14,g:36},pages:{t:18,r:22,b:14,l:14,g:0},external:{t:14,r:14,b:14,l:14,g:30},package:{t:24,r:14,b:14,l:14,g:0},page:{t:14,r:26,b:14,l:14,g:0}},os=new Set(["service","worker","app"]),pe=new Set(["store","log"]),xn={ok:"pass",fail:"fail",warn:"warn",info:"wait"},Me={ok:"✓",fail:"✗",warn:"!",info:""},kn={ok:"ok",fail:"fail",pending:"wait"},ht=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),wt=(t)=>{let e=2166136261;for(let s of String(t))e^=s.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},ue=(t)=>Object.fromEntries((t||[]).map((e)=>[e.id,e])),vt=(t,e,s)=>Math.max(e,Math.min(s,t)),at=(t,e)=>({x:t.x-e,y:t.y-e,w:t.w+e*2,h:t.h+e*2}),Se=(t,e)=>Math.max(0,Math.min(t.x+t.w,e.x+e.w)-Math.max(t.x,e.x))*Math.max(0,Math.min(t.y+t.h,e.y+e.h)-Math.max(t.y,e.y)),ae=(t)=>new Promise((e)=>{let s=(n)=>n?requestAnimationFrame(()=>s(n-1)):e();s(t)}),yn=(t)=>String(t).split(/\s+/).filter(Boolean).join(" "),Le=null,Ee=new Map,lt=(t,e)=>{let s=`${e.weight}|${e.size}|${e.sans?1:0}|${t}`;if(!Ee.has(s))Le=Le||document.createElement("canvas").getContext("2d"),Le.font=`${e.weight} ${e.size}px ${e.sans?'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif':'"Shantell Sans", ui-rounded, system-ui, sans-serif'}`,Ee.set(s,Le.measureText(t).width);return Ee.get(s)},vn=(t,e,s)=>{if(lt(t,s)<=e)return[t];let n=[],o="";for(let a of t.split(/(?<=[/_.:-])/))for(let i of lt(a,s)>e?[...a]:[a])if(o&&lt(o+i,s)>e)n.push(o),o=i;else o+=i;if(o)n.push(o);return n},dt=(t,e,s)=>{let n=[],o="";for(let a of String(t).split(/\s+/).filter(Boolean).flatMap((i)=>vn(i,e,s))){let i=o?`${o} ${a}`:a;if(!o||lt(i,s)<=e)o=i;else n.push(o),o=a}if(o)n.push(o);return n},$n=(t,e,s,n=!1)=>{let o=dt(t,e,s),a=e;if(!n&&o.length>2){let r=dt(t,e*1.3,s);if(r.length<o.length)o=r,a=e*1.3}if(o.length<2)return o;let i=Math.min(a,Math.max(30,...String(t).split(/\s+/).filter(Boolean).map((r)=>lt(r,s)))),c=a;while(c-i>2){let r=(i+c)/2;if(dt(t,r,s).length<=o.length)c=r;else i=r}return dt(t,c,s)},ds=0,Pe=new Set,fe=!1,Mn=()=>fe||document.documentElement.hasAttribute("data-print")||matchMedia("print").matches,as=!1,Sn=()=>{if(as)return;as=!0;let t=()=>{for(let e of Pe)e.refresh()};new MutationObserver(t).observe(document.documentElement,{attributeFilter:["data-print"]}),matchMedia("print").addEventListener("change",t),addEventListener("beforeprint",()=>{fe=!0,t()}),addEventListener("afterprint",()=>{fe=!1,t()})},je=null,Ln=()=>{let t=document.querySelector('link[href*="family=Shantell+Sans"]');if(!t||t.sheet)return Promise.resolve();return new Promise((e)=>{t.addEventListener("load",e,{once:!0}),t.addEventListener("error",e,{once:!0})})},En=()=>{if(!je){let t=Ln().then(()=>Promise.all([400,500,600,700].map((e)=>document.fonts.load(`${e} 20px "Shantell Sans"`))));je=Promise.race([t,new Promise((e)=>setTimeout(e,3000))]).catch(()=>{}).then(()=>{Ee.clear(),ds+=1})}return je},Rn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("smap-css"))return;let n=document.createElement("style");n.id="smap-css",n.textContent=hn,(s?e:document.head).append(n)},Tn=()=>{if(document.querySelector('link[href*="family=Shantell+Sans"]'))return;let t=document.createElement("link");t.rel="stylesheet",t.href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@400;500;600;700&display=swap",document.head.append(t)},Cn=()=>{let t=(n,o)=>{let a=document.createElementNS("http://www.w3.org/2000/svg","g"),i=document.createElementNS("http://www.w3.org/2000/svg","path");if(i.setAttribute("d",n),i.setAttribute("fill",o.fill||"none"),i.setAttribute("stroke",o.stroke||"#000"),i.setAttribute("stroke-width",o.strokeWidth??1),i.setAttribute("stroke-linecap","round"),i.setAttribute("stroke-linejoin","round"),o.strokeLineDash)i.setAttribute("stroke-dasharray",o.strokeLineDash.join(" "));return a.append(i),a},e=(n,o)=>`M ${n.map(([a,i])=>`${a} ${i}`).join(" L ")}${o?" Z":""}`,s=(n,o,a,i)=>`M ${n-a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n+a/2} ${o} A ${a/2} ${i/2} 0 1 0 ${n-a/2} ${o} Z`;return{line:(n,o,a,i,c)=>t(`M ${n} ${o} L ${a} ${i}`,c),linearPath:(n,o)=>t(e(n,!1),o),polygon:(n,o)=>t(e(n,!0),o),path:(n,o)=>t(n,o),circle:(n,o,a,i)=>t(s(n,o,a,a),i),ellipse:(n,o,a,i,c)=>t(s(n,o,a,i),c),rectangle:(n,o,a,i,c)=>{let r=Math.max(0,Math.min(8,a/4,i/4));return t(`M ${n+r} ${o} H ${n+a-r} Q ${n+a} ${o} ${n+a} ${o+r} V ${o+i-r} Q ${n+a} ${o+i} ${n+a-r} ${o+i} H ${n+r} Q ${n} ${o+i} ${n} ${o+i-r} V ${o+r} Q ${n} ${o} ${n+r} ${o} Z`,c)}}};function is(t,e,s,n){let o=Object.entries(t),a=n||[],i=(f,p,b,h,g,x)=>{let L=Math.min(f,b),E=Math.max(f,b),B=Math.min(p,h),R=Math.max(p,h);return E>g.x-x&&L<g.x+g.w+x&&R>g.y-x&&B<g.y+g.h+x},c=(f,p,b)=>{for(let h=0;h<f.length-1;h++){let[g,x]=f[h],[L,E]=f[h+1];for(let[B,R]of o){if(B===p&&h===0||B===b&&h===f.length-2)continue;if(i(g,x,L,E,R,7))return!0}}return!1},r=(f)=>f.slice(1).reduce((p,b,h)=>p+Math.abs(b[0]-f[h][0])+Math.abs(b[1]-f[h][1]),0),u=(f,p)=>{let b=0;for(let h=0;h<f.length-1;h++){let[g,x]=f[h],[L,E]=f[h+1];for(let B of p)for(let R=0;R<B.length-1;R++){let[O,y]=B[R],[w,$]=B[R+1],C=x===E;if(C===(y===$)){if(C&&Math.abs(x-y)<6&&Math.min(g,L)<Math.max(O,w)&&Math.min(O,w)<Math.max(g,L))b+=2;if(!C&&Math.abs(g-O)<6&&Math.min(x,E)<Math.max(y,$)&&Math.min(y,$)<Math.max(x,E))b+=2;continue}let[I,j,D]=C?[g,L,x]:[O,w,y],[K,U,H]=C?[O,y,$]:[g,x,E];if(K>Math.min(I,j)&&K<Math.max(I,j)&&D>Math.min(U,H)&&D<Math.max(U,H))b+=1}}return b},d=(f,p)=>{let b=t[f],h=t[p],g=[],x=b.x+b.w/2,L=b.y+b.h/2,E=h.x+h.w/2,B=h.y+h.h/2,R=Math.max(b.y,h.y),O=Math.min(b.y+b.h,h.y+h.h);if(O-R>=22){let H=(R+O)/2;if(b.x+b.w<=h.x)g.push({pts:[[b.x+b.w,H],[h.x,H]],straight:!0});else if(h.x+h.w<=b.x)g.push({pts:[[b.x,H],[h.x+h.w,H]],straight:!0})}let y=Math.max(b.x,h.x),w=Math.min(b.x+b.w,h.x+h.w);if(w-y>=22){let H=(y+w)/2;if(b.y+b.h<=h.y)g.push({pts:[[H,b.y+b.h],[H,h.y]],straight:!0});else if(h.y+h.h<=b.y)g.push({pts:[[H,b.y],[H,h.y+h.h]],straight:!0})}let $=vt(B,b.y+14,b.y+b.h-14),C=vt(L,h.y+14,h.y+h.h-14),A=vt(E,b.x+14,b.x+b.w-14),I=vt(x,h.x+14,h.x+h.w-14),j=(H,Y)=>Y>H.x+H.w?H.x+H.w:H.x,D=(H,Y)=>Y>H.y+H.h?H.y+H.h:H.y,K=(H,Y)=>Y>=H.x+H.w||Y<=H.x,U=(H,Y)=>Y>=H.y+H.h||Y<=H.y;if(U(h,$)&&K(b,I))g.push({pts:[[j(b,I),$],[I,$],[I,D(h,$)]]});if(K(h,A)&&U(b,C))g.push({pts:[[A,D(b,C)],[A,C],[j(h,A),C]]});for(let H of e){if(!K(b,H)||!K(h,H))continue;if(Math.abs($-C)<1)g.push({pts:[[j(b,H),$],[j(h,H),C]],straight:!0,via:!0});else g.push({pts:[[j(b,H),$],[H,$],[H,C],[j(h,H),C]],gut:["v",H]})}for(let H of s){if(!U(b,H)||!U(h,H))continue;if(Math.abs(A-I)<1)continue;g.push({pts:[[A,D(b,H)],[A,H],[I,H],[I,D(h,H)]],gut:["h",H]})}return g},l=(f,p,b)=>{let h=0;for(let g=0;g<f.length-1;g++){let[x,L]=f[g],[E,B]=f[g+1];for(let[R,O]of o){if(R===p&&g===0||R===b&&g===f.length-2)continue;if(i(x,L,E,B,O,7))h+=1}}return h},m=(f,p)=>{let b=t[f],h=t[p],g=b.y+b.h/2,x=h.y+h.h/2,L=b.x+b.w/2,E=h.x+h.w/2,B=($,C)=>C>=$.x+$.w||C<=$.x,R=($,C)=>C>=$.y+$.h||C<=$.y,O=($,C)=>C>$.x+$.w?$.x+$.w:$.x,y=($,C)=>C>$.y+$.h?$.y+$.h:$.y,w=[];for(let $ of s){for(let C of e){if(!B(b,C))continue;for(let A of e){if(!B(h,A))continue;w.push({pts:[[O(b,C),g],[C,g],[C,$],[A,$],[A,x],[O(h,A),x]]})}if(R(h,$))w.push({pts:[[O(b,C),g],[C,g],[C,$],[E,$],[E,y(h,$)]]})}if(R(b,$)){for(let C of e)if(B(h,C))w.push({pts:[[L,y(b,$)],[L,$],[C,$],[C,x],[O(h,C),x]]})}}return w.map(($)=>({...$,pts:$.pts.filter((C,A,I)=>A===0||C[0]!==I[A-1][0]||C[1]!==I[A-1][1])}))};return(f,p,b)=>{let h=null,g=(x)=>r(x.pts)+(x.pts.length-2)*48+u(x.pts,b)*36+a.reduce((L,E)=>L+x.pts.slice(1).filter((B,R)=>i(x.pts[R][0],x.pts[R][1],B[0],B[1],E,2)).length,0)*400;for(let x of[...d(f,p),...m(f,p)]){if(x.via)continue;if(c(x.pts,f,p))continue;let L=g(x);if(!h||L<h.score)h={...x,score:L}}if(h)return h;for(let x of[...d(f,p),...m(f,p)]){if(x.via)continue;let L=l(x.pts,f,p)*2000+g(x);if(!h||L<h.score)h={...x,score:L,loose:!0}}return h}}function rs(t){let e=new Map;t.forEach((s)=>{if(!s||!s.gut)return;let n=1,[o,a]=s.gut,[i,c]=[s.pts[n],s.pts[n+1]],r=o==="v"?Math.min(i[1],c[1]):Math.min(i[0],c[0]),u=o==="v"?Math.max(i[1],c[1]):Math.max(i[0],c[0]),d=`${o}${Math.round(a)}`;if(!e.has(d))e.set(d,[]);e.get(d).push({r:s,kind:o,lo:r,hi:u})});for(let s of e.values()){let n=[];for(let o of s){let a=0;for(let c of[0,10,-10,20,-20,30,-30,40,-40])if(!n.some((r)=>r.off===c&&r.lo<o.hi+14&&o.lo<r.hi+14)){a=c;break}n.push({off:a,lo:o.lo,hi:o.hi});let i=o.kind==="v"?0:1;o.r.pts[1][i]+=a,o.r.pts[2][i]+=a}}}function He(t,e=null){let s=t.map((f)=>({...f})),n=[],o=(f)=>e?Math.max(0,e.x0-f.x)+Math.max(0,f.x+f.w-e.x1):0,a=(f,[[p,b],[h,g]])=>{let x=Math.ceil(Math.hypot(h-p,g-b)/3);for(let L=0;L<=x;L++){let E=p+(h-p)*L/x,B=b+(g-b)*L/x;if(E>f.x&&E<f.x+f.w&&B>f.y&&B<f.y+f.h)return!0}return!1},i=(f)=>s.every((p)=>!(f.x<p.x+p.w&&p.x<f.x+f.w&&f.y<p.y+p.h&&p.y<f.y+f.h))&&!n.some((p)=>a(f,p)),c=(f,p)=>{for(let b=0;b<f.length-1;b++){let[h,g]=f[b],[x,L]=f[b+1];if(Math.max(h,x)>p.x&&Math.min(h,x)<p.x+p.w&&Math.max(g,L)>p.y&&Math.min(g,L)<p.y+p.h)return!0}return!1},r=(f,p,b)=>[[vt(p,f.x,f.x+f.w),vt(b,f.y,f.y+f.h)],[p,b]],u=(f,[p,b],[h,g])=>{let x=(h-p)**2+(g-b)**2,L=x?vt(((f.x+f.w/2-p)*(h-p)+(f.y+f.h/2-b)*(g-b))/x,0.15,0.85):0.5;return r(f,p+(h-p)*L,b+(g-b)*L)},d=([[f,p],[b,h]])=>{let g=Math.ceil(Math.hypot(b-f,h-p)/4);for(let x=1;x<g;x++){let L=f+(b-f)*x/g,E=p+(h-p)*x/g;if(s.some((B)=>L>B.x&&L<B.x+B.w&&E>B.y&&E<B.y+B.h))return!0}return!1},l=(f,p,b,h,g,x,L,E)=>{let B=null;for(let R=30;R<=(x||520);R+=14){let O=null;for(let y=0;y<24;y++){let w=y/24*Math.PI*2,$={x:p+Math.cos(w)*R-f.w/2,y:b+Math.sin(w)*R-f.h/2,w:f.w,h:f.h};if(!i($))continue;let C=h.filter((K)=>c(K,$)).length,A=L?L($):null;if(g&&(g==="clear"&&C||!A))continue;let I=A?h.filter((K)=>K!==E&&c(K,{x:Math.min(A[0][0],A[1][0]),y:Math.min(A[0][1],A[1][1]),w:Math.max(1,Math.abs(A[1][0]-A[0][0])),h:Math.max(1,Math.abs(A[1][1]-A[0][1]))})).length:0,j=o($),D=C*4000+j*8+I*14+R*0.4;if(!O||D<O.score)O={r:$,cost:C,ox:j,lc:I,score:D}}if(O){if(!B||O.score<B.score)B=O;if(!O.cost&&!O.ox&&!O.lc)return O.r}}return B?B.r:null},m=(f,p,b,h)=>{let g=[];for(let j=0;j<p.length-1;j++)g.push([p[j],p[j+1],Math.abs(p[j+1][0]-p[j][0])+Math.abs(p[j+1][1]-p[j][1])]);g.sort((j,D)=>D[2]-j[2]);let x=null;if(g.forEach(([j,D,K],U)=>{if(K<10)return;let H=Math.abs(j[1]-D[1])<Math.abs(j[0]-D[0]),Y=Math.min(90,Math.ceil(K/12)),kt=e&&!H&&K>120?Array.from({length:Y},(ut,rt)=>(rt+0.5)/Y):[0.5,0.38,0.62,0.26,0.74,0.14,0.86],$t=e?[5,13,24,38,52,68]:[5,13,24,38];for(let ut of kt){let rt=j[0]+(D[0]-j[0])*ut,ot=j[1]+(D[1]-j[1])*ut;for(let Bt of $t){let jt=H?[[rt-f.w/2,ot-f.h-Bt],[rt-f.w/2,ot+Bt]]:[[rt+Bt,ot-f.h/2],[rt-f.w-Bt,ot-f.h/2]];for(let[Ht,gt]of jt){let Mt={x:Ht,y:gt,w:f.w,h:f.h};if(!i(Mt))continue;let Vt=b.filter((At)=>c(At,Mt)).length,St=o(Mt),Pt=Math.abs(ut-0.5)*30+Bt*1.1+U*8+Vt*4000+St*8;if(!x||Pt<x.cost)x={r:Mt,cost:Pt,n:Vt,ox:St}}}}}),x&&!x.n&&!x.ox)return s.push(x.r),{r:x.r,leader:null};let[L,E]=g[0]||[p[0],p[p.length-1]],B=(L[0]+E[0])/2,R=(L[1]+E[1])/2,O=h?(j)=>u(j,L,E):(j)=>r(j,B,R),y=(j)=>g.flatMap(([D,K])=>[0.5,0.3,0.7,0.15,0.85].map((U)=>r(j,D[0]+(K[0]-D[0])*U,D[1]+(K[1]-D[1])*U))).find((D)=>!d(D))||null,w=(j)=>{let D=O(j);return d(D)?y(j):D},$=l(f,B,R,b,"clear",e?360:140,w,p);if(x&&!x.n&&(!$||o($)>=x.ox))return s.push(x.r),{r:x.r,leader:null};let C=$||l(f,B,R,b,"clear",520,w,p);if(x&&!C)return s.push(x.r),{r:x.r,leader:null};let A=C||l(f,B,R,b,"tied",520,w,p)||l(f,B,R,b,null,520,null,p);if(!A)return null;let I=w(A);if(s.push(A),I)n.push(I);return{r:A,leader:I}};return m.around=(f,p,b,h)=>{let g=[];for(let R of[12,26,44])g.push([p.x+p.w+R,p.y+p.h-f.h+8],[p.x+p.w+R,p.y-4],[p.x+p.w-f.w+20,p.y+p.h+R],[p.x,p.y+p.h+R],[p.x+p.w-f.w,p.y-f.h-R],[p.x-f.w-R,p.y+p.h-f.h],[p.x-f.w-R,p.y]);let x=(R)=>h?Math.max(0,h.x-R.x)+Math.max(0,R.x+R.w-h.x-h.w)+Math.max(0,h.y-R.y)+Math.max(0,R.y+R.h-h.y-h.h):0,L=(R)=>b.filter((O)=>c(O,R)).length,E=null;if(g.forEach(([R,O],y)=>{let w={x:R,y:O,w:f.w,h:f.h};if(!i(w))return;let $=L(w),C=o(w),A=y+$*4000+x(w)*0.6+C*8;if(!E||A<E.cost)E={r:w,cost:A,n:$,ox:C}}),E&&(E.n||E.ox)){let R=p.x+p.w/2,O=p.y+p.h/2;for(let y of[!1,!0])for(let w=30;w<=260&&(E.n||E.ox&&!y);w+=14)for(let $=0;$<24;$++){let C=$/24*Math.PI*2,A={x:R+Math.cos(C)*w-f.w/2,y:O+Math.sin(C)*w-f.h/2,w:f.w,h:f.h};if(i(A)&&!L(A)&&(!e||!o(A)||y&&E.n)&&(y||!x(A))){E={r:A,n:0,ox:o(A)};break}}}let B=E?E.r:l(f,p.x+p.w/2,p.y+p.h/2,b);if(B)s.push(B);return B},m.add=(f)=>s.push(f),m.free=i,m}var he=(t,e)=>{let s=t.slice(1).map((n,o)=>{let a=t[o],i=Math.abs(n[1]-a[1])<Math.abs(n[0]-a[0]);return{h:i,off:e*(i?Math.sign(n[0]-a[0]):Math.sign(n[1]-a[1]))}});return t.map(([n,o],a)=>{let i=n,c=o;for(let r of a===0?[s[0]]:a===t.length-1?[s[s.length-1]]:[s[a-1],s[a]])if(r.h)c=o+r.off;else i=n-r.off;return[i,c]})};function De(t,e={}){if(!t||typeof t!=="object"||!Array.isArray(t.blocks))return["the map needs a title and a list of blocks"];let s=[],n=t.groups||[],o=t.links||[],a=t.stories||[],i=t.path&&t.path.steps||[],c={},r={},u=(h,g)=>{if(Object.hasOwn(c,h))s.push(`id "${h}" is used twice; ids are unique across groups, blocks, parts and stories`);else c[h]=g};for(let h of n)u(h.id,"group");for(let h of t.blocks){u(h.id,"block"),r[h.id]=h.id;for(let g of h.parts||[])u(g.id,"part"),r[g.id]=h.id}for(let h of a)u(h.id,"story");let d=ue(n);for(let h of n)if((h.kind||"zone")==="process"){if(!h.in)s.push(`group "${h.id}": a process group needs "in" naming the machine group it runs on`);else if(!d[h.in]||d[h.in].kind!=="machine")s.push(`group "${h.id}": "in" names "${h.in}", which is not a machine group`)}else if(h.in)s.push(`group "${h.id}": only a process group takes "in"`);let l=(h,g,x)=>{if(c[x]!=="block"&&c[x]!=="part")s.push(`${h}: "${g}" names "${x}", which is not a block or part`)};for(let h of t.blocks){if(h.group&&c[h.group]!=="group")s.push(`block "${h.id}": "group" names "${h.group}", which is not a group`);let g=pe.has(h.kind);if(g&&!h.medium)s.push(`block "${h.id}": a ${h.kind} block needs a "medium"`);if(!g){for(let x of["medium","tag","contents"])if(h[x]!=null)s.push(`block "${h.id}": only store and log blocks take "${x}"`)}for(let x of h.parts||[]){if(x.shape==="store"&&!x.medium)s.push(`part "${x.id}": a store part needs a "medium"`);if(x.shape!=="store"){for(let L of["medium","tag"])if(x[L]!=null)s.push(`part "${x.id}": only a store part takes "${L}"`)}}}o.forEach((h,g)=>{if(l(`link ${g+1}`,"from",h.from),l(`link ${g+1}`,"to",h.to),h.from===h.to)s.push(`link ${g+1}: joins "${h.from}" to itself`);else if(r[h.from]&&r[h.from]===r[h.to]&&(h.from===r[h.from]||h.to===r[h.to]))s.push(`link ${g+1}: joins block "${r[h.from]}" to one of its own parts`)}),i.forEach((h,g)=>{if(l(`path step ${g+1}`,"from",h.from),l(`path step ${g+1}`,"to",h.to),h.waitsFor!=null&&!(Number.isInteger(h.waitsFor)&&h.waitsFor>=1&&h.waitsFor<=g))s.push(`path step ${g+1}: "waitsFor" is ${h.waitsFor}, which is not an earlier step`);else if(h.waitsFor!=null&&r[h.from]&&r[h.from]===r[h.to])s.push(`path step ${g+1}: "waitsFor" needs an arrow to sit on, but this step stays inside block "${r[h.from]}"`);if(h.mark!=null)s.push(`path step ${g+1}: "mark" belongs only on story steps`)});let m=new Set;for(let h of a){if(m.has(h.label))s.push(`story label "${h.label}" is used twice`);m.add(h.label),(h.steps||[]).forEach((g,x)=>{if(l(`story "${h.id}" step ${x+1}`,"from",g.from),l(`story "${h.id}" step ${x+1}`,"to",g.to),g.waitsFor!=null)s.push(`story "${h.id}" step ${x+1}: "waitsFor" belongs only on the main path`)})}(t.notes||[]).forEach((h,g)=>{if(h.link==null){l(`note ${g+1}`,"on",h.on);return}if(h.on!=null)s.push(`note ${g+1}: give "on" or "link", not both`);if(l(`note ${g+1}`,"link.from",h.link.from),l(`note ${g+1}`,"link.to",h.link.to),!o.some((x)=>x.from===h.link.from&&x.to===h.link.to||x.from===h.link.to&&x.to===h.link.from))s.push(`note ${g+1}: no link joins "${h.link.from}" and "${h.link.to}"`)});let f=t.start||{};if(f.story!=null&&c[f.story]!=="story")s.push(`start: "story" names "${f.story}", which is not a story`);if(f.block!=null){let h=t.blocks.find((g)=>g.id===f.block);if(!h)s.push(`start: "block" names "${f.block}", which is not a block`);else if(!(h.parts||[]).length&&!(h.contents||[]).length)s.push(`start: block "${h.id}" has no parts to open`)}if(e.derived)return s;let p=new Set([...o,...i,...a.flatMap((h)=>h.steps||[])].flatMap((h)=>[h.from,h.to]));for(let h of t.blocks)for(let g of h.parts||[])if(!p.has(g.id))s.push(`part "${g.id}" in block "${h.id}" is in no link or step`);let b=new Set(o.filter((h)=>r[h.from]&&r[h.to]&&r[h.from]!==r[h.to]).map((h)=>`${[r[h.from],r[h.to]].sort().join("|")}|${h.style||"sync"}`));if(b.size>12)s.push(`the links roll up to ${b.size} arrows between blocks; keep it to 12`);return s}function Bn(t){let e={};for(let g of t.blocks){e[g.id]=g.id;for(let x of g.parts||[])e[x.id]=g.id}let s={},n=[],o=t.blocks.map((g,x)=>{let L=pe.has(g.kind),E=g.parts||[],B=[];if(L||!E.length)s[g.id]={id:g.id,label:g.name,type:L?"store":g.kind==="actor"?"actor":"component",status:g.status||"live",what:g.about||"",medium:g.medium,tag:g.tag,holds:g.contents||[],badges:[]},B.push(g.id);for(let R of E)s[R.id]={id:R.id,label:R.name,type:R.shape==="store"?"store":"component",status:R.status||"live",what:R.about||"",medium:R.medium,tag:R.tag,holds:[],badges:R.badges||[]},n.push({part:R.id,shape:R.shape,role:R.role}),B.push(R.id);return{id:g.id,kind:g.kind,name:g.name,role:g.role,what:g.about||"",frame:g.group||null,members:B,medium:g.medium,tag:g.tag,status:g.status||"live",critical:!!g.critical,badges:g.badges||[],lane:g.lane||null,open:E.length>0||(g.contents||[]).length>0,index:x}}),a=ue(t.blocks),i=(g)=>{if(s[g])return g;let x=a[g].parts;return(x.find((L)=>L.shape!=="store")||x[0]).id},c={},r=[];(t.links||[]).forEach((g,x)=>{let L=g.style||"sync",E={id:`l${x}`,src:g.from,dst:g.to,from:i(g.from),to:i(g.to),label:g.label||"",kind:L,mode:L==="sync"||L==="control"?"sync":"async",critical:!1,hidden:!!g.hidden};c[E.id]=E;let B=e[g.from],R=e[g.to];if(B===R)return;let O=`${[B,R].sort().join("|")}|${L}`,y=r.find((w)=>w.key===O);if(!y)y={key:O,from:B,to:R,kind:L,label:"",flows:[],hidden:!0},r.push(y);if(!y.label)y.label=E.label;y.flows.push(E.id),y.hidden=y.hidden&&E.hidden});let u=Object.values(c),d=(g)=>{let x=e[g.from],L=e[g.to],E=u.filter((B)=>B.src===g.from&&B.dst===g.to||B.src===g.to&&B.dst===g.from);if(!E.length&&x!==L){if(E=u.filter((B)=>e[B.src]===x&&e[B.dst]===L),!E.length)E=u.filter((B)=>e[B.src]===L&&e[B.dst]===x)}return{from:x,to:L,at:[g.from,g.to],say:g.say,flows:E.map((B)=>B.id)}},l=t.path||{title:"",steps:[]},m={title:l.title,steps:l.steps.map((g)=>({...d(g),waitsFor:g.waitsFor||null}))};for(let g of m.steps)for(let x of g.flows)c[x].critical=!0;let f=(t.stories||[]).map((g)=>({id:g.id,label:g.label,title:g.title||g.label,tone:g.tone||null,steps:g.steps.map((x)=>({...d(x),stop:x.mark==="stop",risk:x.mark==="risk"}))})),p=(g)=>{let x=new Map;return g.forEach((L,E)=>{for(let B of L.flows)if(!x.has(B))x.set(B,E+1)}),x},b={"":p(m.steps)};for(let g of f)b[g.id]=p(g.steps);let h=t.lanes||{};return{thesis:t.title,frames:(t.groups||[]).map((g)=>({id:g.id,scope:g.kind||"zone",label:g.label,parent:g.in||null})),blocks:o,parts:n,items:s,owner:e,flows:c,links:r.map(({key:g,...x})=>x),spine:m,paths:f,walks:b,callouts:(t.notes||[]).map((g)=>g.link?{block:null,link:[g.link.from,g.link.to],text:g.text,source:null}:{block:e[g.on],text:g.text,source:g.on}),lanes:[h.main||ze[0],h.background||ze[1],h.control||ze[2]],start:t.start||null}}var An=0;class We{constructor(t,e,s){this.o={...s,noCompact:s.compact===!1,compact:!1},this.skin=fn[s.skin||"sketch"],this.T=this.skin.ty,this.L=this.skin.ly,this.ty=this.T,this.id=++An,this.st={layout:null,stack:!1,cols:0,story:null,shape:null,part:null,sel:null,step:null,vb:null,hot:null},this.root=document.createElement("div"),this.root.className=`smap${s.dialog?" dialog":""}${this.skin.clean?" clean":""}`;let n=s.dialog?'<button type="button" data-z="close" aria-label="Close the map">&times;</button>':'<button type="button" data-z="open" aria-label="Open the map full screen"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';this.root.innerHTML=`<div class="smap-bar smap-chrome"><nav class="smap-crumbs" aria-label="Where you are"></nav><nav class="smap-chips" aria-label="Stories"></nav><div class="smap-tools"><button type="button" data-z="fit" aria-label="Zoom out to show all of it">Fit</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>${n}</div></div>
<div class="smap-canvas"><svg class="smap-svg" role="img"></svg></div>
<div class="smap-glimpse smap-chrome"><button type="button" class="smap-open">Open the map</button></div>
<div class="smap-readout" aria-live="polite"></div>`,t.append(this.root),this.svg=this.root.querySelector(".smap-svg"),this.canvas=this.root.querySelector(".smap-canvas"),this.readout=this.root.querySelector(".smap-readout"),this.rc=this.skin.clean?Cn():s.rough.svg(this.svg),this.dragMoved=!1,this.rev=0,this.full={},this.ready=new Promise((o)=>{this.markReady=o}),this.interactions(),Pe.add(this),Sn(),this.ro=new ResizeObserver(()=>{let o=this.canvas.getBoundingClientRect(),a=`${Math.round(o.width)}x${s.dialog?Math.round(o.height):0}`;if(a===this.sized)return;this.sized=a,clearTimeout(this.rz),this.rz=setTimeout(()=>this.refresh(),60)}),this.ro.observe(this.canvas),this.setModel(e,s.state||(e.start?{story:e.start.story,block:e.start.block}:null)),En().then(()=>{if(this.gone)return;this.settled=!0,this.refresh()})}setModel(t,e){let s=this.view();this.M=t,this.rev+=1,this.full={},this.derive(),this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null,this.applyView(e||s),this.key=null,this.refresh()}view(){return{story:this.st.story||void 0,block:this.st.shape||this.st.sel||void 0,part:this.st.part||void 0}}applyView(t){if(!t||!this.K)return;if(t.story&&this.P[t.story])this.st.story=t.story;let e=t.part&&this.items[t.part]&&this.K[this.blockOf[t.part]]&&this.K[this.blockOf[t.part]].open?t.part:null,s=e?this.blockOf[e]:t.block&&this.K[t.block]?t.block:null;if(s&&this.K[s].open)this.st.shape=s,this.st.part=e;else if(s)this.st.sel=s}derive(){let t=this.M;this.B=t,this.K=ue(t.blocks),this.F=ue(t.frames),this.P=ue(t.paths),this.items=t.items,this.blockOf=t.owner,this.flows=t.flows,this.rec=new Set(t.links.map((e,s)=>e.hidden?s:-1).filter((e)=>e>=0))}path(t){return this.P[t]||null}labelOf(t){return this.items[t]?this.items[t].label:this.nameOf(t)}nameOf(t){return this.K[t]?this.K[t].name:t}pathTone(t){return kn[t.tone]||""}openable(t){return!!(this.K[t]&&this.K[t].open)}sil(t){if(pe.has(t.kind))return ns[t.medium]||"pages";if(t.kind==="doc")return"page";if(t.kind==="artifact")return"package";return t.kind}unbuilt(t){return t.status!=="live"}tagOf(t){return pe.has(t.kind)&&t.tag?t.tag:null}inset(t){let e=wn[this.sil(t)];return this.o.compact?{...e,g:0}:e}wantW(t){let e=this.inset(t);return Math.max(lt(t.name,this.ty.name)+e.g,this.o.compact?0:lt(t.role,this.T.role))+e.l+e.r+4}wordW(t){let e=this.inset(t);return Math.max(...t.name.split(/\s+/).map((s)=>lt(s,this.ty.name)))+e.g+e.l+e.r+4}blockText(t,e){let s=this.inset(t),n=e-s.l-s.r,o=dt(t.name,n-s.g,this.ty.name),a=this.o.compact?[]:dt(t.role,this.sil(t)==="actor"?n-s.g:n,this.T.role),i=this.unbuilt(t)||!this.o.compact&&(this.tagOf(t)||t.kind==="log")?26:0,c=this.o.compact?[]:this.stripOf(t),r=this.o.compact?[]:this.heapOf(t).map((d)=>{let l=this.shapeOf(d);return{m:d,lines:dt(l&&l.role?l.role:this.labelOf(d),e-76,this.T.heap)}}),u=r.reduce((d,l)=>d+Math.max(46,l.lines.length*this.T.heap.lh+18)+8,0);return{k:s,name:o,role:a,foot:i,strip:c,heaps:r,h:s.t+o.length*this.ty.name.lh+4+a.length*this.T.role.lh+(c.length?44:0)+(u?u+6:0)+i+s.b}}heapOf(t){return os.has(t.kind)?t.members.filter((e)=>this.items[e].type==="store"&&this.items[e].medium==="memory"):[]}stripOf(t){if(!os.has(t.kind))return[];let e=t.kind==="service"?this.anatomy(t.id):null,s=e?e.path.filter((n,o)=>o===e.path.findIndex((a)=>e.depth[a]===e.depth[n])):t.members.filter((n)=>this.items[n].type==="component"&&this.shapeOf(n));return s.length>=2?s.slice(0,4):[]}spineMap(){let t=this.B.links,e={},s=[],n=[];return this.B.spine.steps.forEach((o,a)=>{if(o.from===o.to){s.push(a);return}let i=this.linkFor(o.from,o.to,!0);if(i>=0){(e[i]=e[i]||[]).push(a);return}let c=this.linkFor(o.to,o.from,!0);if(c>=0){n.push({i:a,link:c});return}s.push(a)}),{on:e,free:s,rails:n}}linkFor(t,e,s){let n=this.B.links,o=(i,c)=>{let r=n.map((u,d)=>u.from===i&&u.to===c?d:-1).filter((u)=>u>=0);return r.find((u)=>n[u].kind==="sync")??r[0]??-1},a=o(t,e);return a>=0||s?a:o(e,t)}rowsOf(t,e,s){let n=!s&&this.st.stack&&this.frameW()>0&&this.frameW()<420,o=n?Math.min(this.L.labelW,92):s||this.L.labelW,a=t.map((i)=>{let c=i.text?$n(i.text,o,e,n):[],r=(c.length?Math.max(...c.map((u)=>lt(u,e))):0)+(i.n!=null?28:0);return{...i,lines:c,w:r,h:Math.max(i.n!=null?22:0,c.length*e.lh)}});return{rows:a,w:Math.max(...a.map((i)=>i.w))+8,h:a.reduce((i,c)=>i+c.h,0)+(a.length-1)*5+6,ty:e}}linkLabel(t){let e=this.SM.on[t]||[];if(e.length)return this.rowsOf(e.map((s)=>({n:s,text:this.B.spine.steps[s].say,tone:"marker"})),this.T.step);return this.B.links[t].label?this.rowsOf([{text:this.B.links[t].label}],this.T.link):null}arrange(){let t=this.B,e=this.st.layout==="tall",s=this.o.compact,n={};t.spine.steps.forEach((v,T)=>{for(let S of[v.from,v.to])if(!Object.hasOwn(n,S))n[S]=T});let o={};t.links.forEach((v,T)=>{for(let S of[v.from,v.to])if(!Object.hasOwn(o,S))o[S]=T});let a=new Set(Object.keys(n)),i=t.spine.steps.length>0,c=(v)=>t.links.filter((T)=>T.from===v||T.to===v).map((T)=>T.from===v?T.to:T.from),r={};for(let v of t.blocks){let T=t.links.filter((S)=>S.from===v.id||S.to===v.id);if(v.lane)r[v.id]=mn[v.lane];else if(a.has(v.id)||T.some((S)=>S.kind==="sync"&&a.has(S.from===v.id?S.to:S.from)))r[v.id]=0;else if(T.length&&T.every((S)=>S.kind==="control")||v.medium==="keys")r[v.id]=2;else r[v.id]=i?1:0}let u=(v)=>{let T=v.frame&&this.F[v.frame];return!T?null:T.scope==="process"?T.parent:T.id},d=[],l=null;for(let v of t.blocks){let T=u(v);if(!T){if(!l)l={id:null,list:[]},d.push(l);l.list.push(v);continue}l=null;let S=d.find((z)=>z.id===T);if(!S)S={id:T,list:[]},d.push(S);S.list.push(v)}let m=(v)=>Math.min(99,...v.map((T)=>n[T.id]??99)),f=!e&&this.st.cols>0?this.st.cols:0,p={},b={},h=0,g=0;for(let v of d){let T=v.id&&this.F[v.id],S=T&&T.scope==="machine"?[...t.frames.filter((G)=>G.scope==="process"&&G.parent===T.id).map((G,Q)=>({list:v.list.filter((_)=>_.frame===G.id),i:Q})).filter((G)=>G.list.length).sort((G,Q)=>m(G.list)-m(Q.list)||G.i-Q.i).map((G)=>G.list),v.list.filter((G)=>G.frame===T.id)].filter((G)=>G.length):[v.list],z=[],N=0;for(let G of S){let Q={},_=new Set;for(let Z of[0,1,2]){let st=0;for(let ct of G.filter((Nt)=>r[Nt.id]===Z)){let Nt=c(ct.id).filter((It)=>Object.hasOwn(Q,It)).map((It)=>Q[It]),Oe=Z===0||!Nt.length?st:Math.min(...Nt),$e=Oe;for(let It=0;It<99;It++){let Je=[Oe+It,Oe-It].find((ts)=>ts>=0&&!_.has(`${Z},${ts}`));if(Je!=null){$e=Je;break}}_.add(`${Z},${$e}`),Q[ct.id]=$e,st=$e+1}}let X=Math.max(...Object.values(Q))+1;z.push({list:G,rel:Q,off:N,width:X}),N+=X}if(f&&v.id&&h>0&&h+N>f)g+=1,h=0;for(let{list:G,rel:Q,off:_}of z)for(let X of G){let Z=h+_+Q[X.id];if(f&&!v.id)b[X.id]=g+Math.floor(Z/f),p[X.id]=Z%f;else b[X.id]=g,p[X.id]=Z}if(f&&!v.id)g+=Math.floor((h+N)/f),h=(h+N)%f;else h+=N}let x={};for(let v of t.blocks)x[v.id]=e?[r[v.id]&&!this.st.stack?1:0,p[v.id]]:[p[v.id],(b[v.id]||0)*3+r[v.id]];let L=(v)=>{let T=[...new Set(t.blocks.map((S)=>x[S.id][v]))].sort((S,z)=>S-z);return Object.fromEntries(T.map((S,z)=>[S,z]))},E=L(0),B=L(1),R={},O={};for(let v of t.blocks)R[v.id]=E[x[v.id][0]],O[v.id]=B[x[v.id][1]];let y=Object.keys(E).length,w=Object.keys(B).length,$=Object.fromEntries(Object.entries(B).map(([v,T])=>[T,Number(v)])),C=Object.fromEntries(Object.entries(E).map(([v,T])=>[T,Number(v)])),A=(v)=>[r[v],n[v]??99,o[v]??99,this.K[v].index],I=(v,T)=>{let S=A(v),z=A(T);for(let N=0;N<S.length;N++)if(S[N]!==z[N])return S[N]-z[N];return 0},j={};for(let v of t.blocks)(j[`${R[v.id]},${O[v.id]}`]=j[`${R[v.id]},${O[v.id]}`]||[]).push(v.id);for(let v of Object.keys(j))j[v].sort(I);let D=Array(y).fill(e?this.L.phone:this.L.minW);for(let v of t.blocks)D[R[v.id]]=Math.max(D[R[v.id]],e?0:Math.min(this.L.maxW,Math.ceil(this.wantW(v))),Math.ceil(this.wordW(v)));let K={},U={};for(let v of t.blocks)K[v.id]=this.blockText(v,D[R[v.id]]),U[v.id]=K[v.id].h;this.SM=this.spineMap();let H=(v,T)=>{let S=null;return t.links.forEach((z,N)=>{if(z.from===v&&z.to===T||z.from===T&&z.to===v){let G=this.linkLabel(N);if(G)S=!S||G.w>S.w?G:S}}),S},Y=(v,T)=>{let S=null;for(let z of this.SM.rails){let N=t.links[z.link];if(N.from===v&&N.to===T||N.from===T&&N.to===v){let G=this.rowsOf([{n:z.i,text:t.spine.steps[z.i].say,tone:"marker"}],this.T.step);S=!S||G.w>S.w?G:S}}return S},[kt,$t]=e?this.L.phoneGutter:this.L.gutter,ut=Array(Math.max(0,y-1)).fill(kt),rt=Array(Math.max(0,w-1)).fill(e?this.L.phoneRowGap:this.L.rowGap),ot={},Bt=(v)=>{let T=v.frame&&this.F[v.frame];return!T?[]:T.parent?[T.id,T.parent]:[T.id]},jt=(v,T)=>{let S=Bt(v),z=Bt(T);return(S.filter((N)=>!z.includes(N)).length+z.filter((N)=>!S.includes(N)).length)*this.L.frame},Ht=(v,T)=>t.links.some((S,z)=>(S.from===v&&S.to===T||S.from===T&&S.to===v)&&[...this.SM.on[z]||[],...this.SM.rails.filter((N)=>N.link===z).map((N)=>N.i)].some((N)=>t.spine.steps[N].waitsFor));if(!s)for(let v of t.blocks)for(let T of t.blocks){if(v.id>=T.id)continue;let S=H(v.id,T.id),z=Y(v.id,T.id);if(!S&&!z)continue;let N=Math.max(S?S.w:0,z?z.w:0),G=Math.max(S?S.h:0,z?z.h:0),Q=jt(v,T)+(Ht(v.id,T.id)?36:0);if(O[v.id]===O[T.id]&&Math.abs(R[v.id]-R[T.id])===1){let _=Math.min(R[v.id],R[T.id]);ut[_]=vt(Math.max(ut[_],N+18+Q),kt,$t+Q)}if(R[v.id]===R[T.id]&&Math.abs(O[v.id]-O[T.id])===1){let _=Math.min(O[v.id],O[T.id]);rt[_]=vt(Math.max(rt[_],G+20+Q),rt[_],130+Q)}if(R[v.id]===R[T.id]&&O[v.id]===O[T.id]){let _=j[`${R[v.id]},${O[v.id]}`],X=_.indexOf(v.id),Z=_.indexOf(T.id);if(Math.abs(X-Z)===1)ot[_[Math.max(X,Z)]]=Math.max(ot[_[Math.max(X,Z)]]||0,G+16)}}if(!s)for(let v of this.SM.free){let T=t.spine.steps[v];if(!T.waitsFor)continue;if(O[T.from]===O[T.to]&&Math.abs(R[T.from]-R[T.to])===1){let S=Math.min(R[T.from],R[T.to]);ut[S]=Math.max(ut[S],(this.waitSize(T.waitsFor,80).w+14)/0.7)}if(R[T.from]===R[T.to]&&Math.abs(O[T.from]-O[T.to])===1){let S=Math.min(O[T.from],O[T.to]);rt[S]=Math.max(rt[S],(e?this.L.phoneRowGap:this.L.rowGap)+60)}}let gt=this.frameW(),Mt=!s&&this.st.stack&&gt>0&&gt<460,Vt=Mt||!s&&this.st.cols>0;if(Mt){let v=Math.max(0,...t.links.map((T,S)=>this.linkLabel(S)?.h||0));if(v)for(let T=0;T<rt.length;T++)rt[T]=Math.max(rt[T],v+24)}let St={};if(Vt)(t.callouts||[]).forEach((v,T)=>{if(v.link||!v.block||R[v.block]==null)return;let S=D[R[v.block]],z=Math.max(96,(gt?Math.min(S,gt-24):S)-24),N=dt(v.text,z,this.T.note),G=Math.max(...N.map((_)=>lt(_,this.T.note)))+24,Q=N.length*this.T.note.lh+18;(St[v.block]=St[v.block]||[]).push({ci:T,c:v,lines:N,w:G,h:Q})});let Pt=(v)=>St[v]?St[v].reduce((T,S)=>T+S.h+10,0):0;for(let v of Object.values(j))for(let T=1;T<v.length;T++){let S=Pt(v[T-1]);if(S)ot[v[T]]=Math.max(ot[v[T]]||0,S+18)}let At=(v,T)=>T===0?0:Math.max(this.L.stack,ot[v]||0),Kt=(v)=>v.reduce((T,S,z)=>T+U[S]+At(S,z),0),ee={};for(let v of Object.values(j)){let T=0;v.forEach((S,z)=>{T+=At(S,z),ee[S]=T,T+=U[S]})}for(let v of Object.values(j)){let T=v[0];if(this.K[T].kind!=="service")continue;let S=c(T).filter((z)=>O[z]===O[T]&&R[z]!==R[T]&&this.K[j[`${R[z]},${O[z]}`][0]].kind!=="service").map((z)=>ee[z]+Math.min(U[z],80));U[T]=Math.max(U[T],...S)}let Dt=Array(w).fill(0),Lt=Array(w).fill(0);for(let[v,T]of Object.entries(j)){let S=Number(v.split(",")[1]),z=Kt(T);Dt[S]=Math.max(Dt[S],z),Lt[S]=Math.max(Lt[S],z+Pt(T[T.length-1]))}let Et=i&&!s&&new Set(Object.values(e?C:$).map((v)=>v%3)).size>1,Ut=this.L.margin+(!e&&Et?this.L.lane:0),Wt=[],Qt=Ut;for(let v=0;v<y;v++)Wt[v]=Qt,Qt+=D[v]+(v<y-1?ut[v]:0);let Ft=Qt,de=Ft-Ut,Ae=gt?Math.min(Math.max(de,300),gt):Math.max(de,300),Ot=s?[]:dt(t.thesis,Ae,this.ty.thesis),zt=this.L.margin,Zt=zt+Ot.length*this.ty.thesis.lh,Yt=Zt+(s?14:e&&Et?64:62),M=[],P=Yt;for(let v=0;v<w;v++)M[v]=P,P+=Lt[v]+(v<w-1?rt[v]:0);let W=P,q={};for(let[v,T]of Object.entries(j)){let[S,z]=v.split(",").map(Number),N=M[z];T.forEach((G,Q)=>{N+=At(G,Q),q[G]={x:Wt[S],y:N,w:D[S],h:U[G]},N+=U[G]})}let F=new Map,J={};for(let[v,T]of Object.entries(St)){let S=q[v];if(!S)continue;let z=S.y+S.h+10;for(let N of T){let G={x:S.x+Math.max(0,(S.w-N.w)/2),y:z,w:N.w,h:N.h},Q=at(G,4);F.set(N.ci,{r:Q,inner:G,lines:N.lines,text:N.c.text}),J[`__note_${N.ci}`]=Q,z+=N.h+10}}let tt=(v,T)=>{let S=v.map((_)=>q[_]),z=Math.min(...S.map((_)=>_.x)),N=Math.min(...S.map((_)=>_.y)),G=Math.max(...S.map((_)=>_.x+_.w)),Q=Math.max(...v.map((_)=>q[_].y+q[_].h+Math.max(this.sil(this.K[_])==="chip"?8:0,Pt(_))));return{x:z-T,y:N-T,w:G-z+T*2,h:Q-N+T*2}},nt=(v)=>{let T=Math.min(...v.map((z)=>z.x)),S=Math.min(...v.map((z)=>z.y));return{x:T,y:S,w:Math.max(...v.map((z)=>z.x+z.w))-T,h:Math.max(...v.map((z)=>z.y+z.h))-S}},it=[],ft={};for(let v of t.frames){if(v.scope==="machine")continue;let T=t.blocks.filter((z)=>z.frame===v.id).map((z)=>z.id);if(!T.length)continue;let S=tt(T,this.L.frame);if(v.scope==="process")ft[v.id]=S;it.push({f:v,rect:S})}for(let v of t.frames.filter((T)=>T.scope==="machine")){let T=t.blocks.filter((z)=>z.frame===v.id).map((z)=>z.id),S=[...T.length?[tt(T,this.L.frame)]:[],...t.frames.filter((z)=>z.parent===v.id&&ft[z.id]).map((z)=>at(ft[z.id],this.L.inset))];if(S.length)it.push({f:v,rect:nt(S)})}it.sort((v,T)=>(v.f.scope==="machine"?0:1)-(T.f.scope==="machine"?0:1));let bt=Ot.length?Math.max(...Ot.map((v)=>lt(v,this.ty.thesis)))+6:0,Rt=[...t.blocks.map((v)=>at(q[v.id],v.critical&&!s?14:2)),...Object.values(J),...t.blocks.map((v)=>this.marksZone(v.id,q[v.id])).filter(Boolean),...bt?[{x:Ut,y:zt,w:bt,h:Zt-zt+8}]:[]],Xt=[...Rt];for(let v of it){let T=lt(v.f.label,this.ty.frame)+10,S=this.ty.frame.lh+2,z=v.rect,N={x:z.x+14,y:z.y-S/2,w:T,h:S},G={x:z.x+14,y:z.y+z.h-S/2,w:T,h:S},Q=v.f.scope==="process"?[G,{...G,x:z.x+z.w-14-T},N]:[N,{...N,x:z.x+z.w-14-T}],_=(st)=>Xt.filter((ct)=>Se(at(st,2),ct)),X=(st)=>!_(st).length,Z=Q.find(X);if(!Z&&v.f.scope!=="process"){let st={...N,y:Math.min(..._(N).map((Nt)=>Nt.y))-S-3},ct=st.y+S/2;if(z.y-ct<=40&&X(st))Z=st,v.rect={...z,y:ct,h:z.h+z.y-ct}}if(!Z&&s){v.label=null;continue}if(!Z)Z=[...Q,G,{...G,x:z.x+z.w-14-T}].map((st)=>[st,Xt.reduce((ct,Nt)=>ct+Se(st,Nt),0)]).sort((st,ct)=>st[1]-ct[1])[0][0];v.label=Z,Xt.push(at(Z,3))}let ke=[];if(Et&&e)for(let v=0;v<y;v++){let T=t.blocks.filter((z)=>R[z.id]===v).map((z)=>r[z.id]),S=C[v]===0?t.lanes[0]:T.every((z)=>z===2)?t.lanes[2]:t.lanes[1];ke.push({text:S,x:Wt[v],y:Yt-40,w:D[v],vertical:!1})}else if(Et)for(let v=0;v<w;v++)ke.push({text:t.lanes[$[v]%3],x:this.L.margin-6,y:M[v],h:Dt[v],vertical:!0});let ye=[...Object.values(q),...Object.values(J),...it.flatMap((v)=>v.label?[v.rect,v.label]:[v.rect]),...Ot.length?[{x:Ut,y:zt,w:Math.max(de,bt),h:Zt-zt}]:[]],ve=nt(ye),se=this.st.stack&&y===1?22:40,ne=[Wt[0]-se,...Wt.slice(0,-1).map((v,T)=>v+D[T]+ut[T]/2),Ft+se],oe=[Yt-26,...M.slice(0,-1).map((v,T)=>v+Lt[T]+rt[T]/2),W+40];return{box:q,text:K,frames:it,lanes:ke,thesis:{x:Ut,y:zt,lines:Ot,w:bt},vg:ne,hg:oe,ext:ve,colX:Wt,colW:D,rowY:M,rowH:Dt,gx:R,gy:O,col:p,fixed:Rt,noteSpots:F,noteObs:J}}route(){let t=this.G,e=this.B,s=is({...t.box,...t.noteObs},t.vg,t.hg,t.frames.map((u)=>u.label).filter(Boolean)),n=e.links.map((u,d)=>d).sort((u,d)=>(this.SM.on[d]?1:0)-(this.SM.on[u]?1:0)||(this.rec.has(u)?1:0)-(this.rec.has(d)?1:0)||(e.links[u].kind==="sync"?0:1)-(e.links[d].kind==="sync"?0:1)||u-d),o=[],a=[],i={};for(let u of n){let d=e.links[u],l=s(d.from,d.to,o),m=[d.from,d.to].sort().join("|"),f=i[m]=(i[m]||0)+1;if(f>1&&l.straight){let p=(f%2===0?1:-1)*Math.ceil((f-1)/2)*10,b=l.pts[0][1]===l.pts[1][1]?1:0;for(let h of l.pts)h[b]+=p}a[u]=l,o.push(l.pts)}rs(a),this.spread(a);let c=[...a.filter(Boolean).map((u)=>u.pts),...this.SM.rails.map((u)=>he([...a[u.link].pts].reverse(),-13))],r=(u)=>c.some((d)=>this.crossesRect(d,at(u,3)));for(let u of t.frames){let d=u.label;if(!d||!r(d))continue;let l=[...t.fixed,...t.frames.filter((b)=>b!==u&&b.label).map((b)=>at(b.label,3))],m=(b)=>!r(b)&&l.every((h)=>!Se(b,h)),p=[...new Set([d.y,u.rect.y-d.h/2,u.rect.y+u.rect.h-d.h/2])].flatMap((b)=>Array.from({length:Math.max(0,Math.floor((u.rect.w-d.w-28)/12)+1)},(h,g)=>({...d,x:u.rect.x+14+g*12,y:b}))).find(m);if(p)Object.assign(d,p)}this.go=s,this.taken=o,this.routes=a}spread(t){let e=new Map,s=this.B;t.forEach((o,a)=>{if(!o||o.loose)return;let i=s.links[a];[[0,i.from],[o.pts.length-1,i.to]].forEach(([c,r])=>{let u=o.pts[c],d=this.G.box[r],l=Math.abs(u[0]-d.x)<1?"l":Math.abs(u[0]-d.x-d.w)<1?"r":Math.abs(u[1]-d.y)<1?"t":"b",m=`${r}:${l}`;if(!e.has(m))e.set(m,[]);e.get(m).push({r:o,pi:c,ax:l==="l"||l==="r"?1:0,bx:d})})});let n=(o,a)=>{if(o.r.straight)for(let i of o.r.pts)i[o.ax]+=a;else{o.r.pts[o.pi][o.ax]+=a;let i=o.pi===0?1:o.pi-1;o.r.pts[i][o.ax]+=a}};for(let o of e.values()){if(o.length<2)continue;o.sort((a,i)=>a.r.pts[a.pi][a.ax]-i.r.pts[i.pi][i.ax]);for(let a=1;a<o.length;a++){let i=o[a-1].r.pts[o[a-1].pi][o[a-1].ax],c=o[a],r=c.r.pts[c.pi][c.ax];if(r-i>=16)continue;let u=c.ax===1?c.bx.y+c.bx.h-8:c.bx.x+c.bx.w-8;n(c,Math.min(i+16,u)-r)}}for(let[o,a]of e){if(!o.endsWith(":t"))continue;let i=a[0].bx,c=this.marksZone(o.slice(0,-2),i);if(!c)continue;let r=c.x-10;for(let u of[...a].sort((d,l)=>l.r.pts[l.pi][0]-d.r.pts[d.pi][0])){let d=u.r.pts[u.pi][0];if(d<=r){r=d-16;continue}if(r<i.x+8)break;n(u,r-d),r-=16}}}obstacles(){let t=this.G,e=Object.values(t.box).map((s)=>at(s,3));for(let s of Object.values(t.noteObs||{}))e.push(at(s,3));for(let s of t.frames)if(s.label)e.push(s.label);if(t.thesis.lines.length)e.push({x:-1e5,y:-1e5,w:200000,h:1e5+t.thesis.y+t.thesis.lines.length*this.ty.thesis.lh+8});for(let s of t.lanes)e.push(s.vertical?{x:s.x-10,y:s.y,w:18,h:s.h}:{x:s.x,y:s.y-12,w:s.w,h:16});for(let s of Object.values(this.marks||{}))e.push(s);for(let s of Object.values(this.checks||{}))e.push(s);return e}crossesRect(t,e){for(let s=0;s<t.length-1;s++){let[n,o]=t[s],[a,i]=t[s+1];if(Math.max(n,a)>e.x&&Math.min(n,a)<e.x+e.w&&Math.max(o,i)>e.y&&Math.min(o,i)<e.y+e.h)return!0}return!1}el(t,e,s){let n=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[o,a]of Object.entries(e||{}))if(a!=null)n.setAttribute(o,a);if(s)s.append(n);return n}R(t,e,s){return e.setAttribute("class",t),s.append(e),e}O(t){return{roughness:1.1,bowing:0.9,strokeWidth:2,seed:this.seed++,...t}}text(t,e,s,n,o,a,i){let c=this.el("text",{x:e,y:s,"font-size":o.size,"font-weight":o.weight,class:`${o.sans?"t-sans ":""}${a||""}`,"text-anchor":i||"start"},t);return n.forEach((r,u)=>{let d=this.el("tspan",{x:e,dy:u===0?0:o.lh},c);d.textContent=r}),c}render(){this.G=this.arrange(),this.route();let t=this.G;if(this.band=this.frameBand(),this.band&&t.thesis.lines.length)t.thesis.x=vt(t.thesis.x,this.band.x0,Math.max(this.band.x0,this.band.x1-t.thesis.w)),t.ext=this.union([...Object.values(t.box),...Object.values(t.noteObs),...t.frames.flatMap((a)=>a.label?[a.rect,a.label]:[a.rect]),{x:t.thesis.x,y:t.thesis.y,w:t.thesis.w,h:t.thesis.lines.length*this.ty.thesis.lh}]);this.svg.replaceChildren(),this.svg.setAttribute("aria-label",this.B.thesis);let e=this.el("defs",{},this.svg),s=`smap-dots-${this.id}`,n=this.el("pattern",{id:s,width:26,height:26,patternUnits:"userSpaceOnUse",class:"dotgrid"},e);this.dots=n,this.el("circle",{cx:2,cy:2,r:1.5},n),this.el("rect",{x:-6000,y:-6000,width:14000,height:14000,fill:`url(#${s})`},this.svg);let o=this.el("g",{class:"overview"},this.svg);this.layers={ov:o,frames:this.el("g",{},o),lanes:this.el("g",{class:"lanes"},o),links:this.el("g",{},o),captions:this.el("g",{},o),spineRing:this.el("g",{class:"spine"},o),pathRing:this.el("g",{},o),blocks:this.el("g",{},o),spine:this.el("g",{class:"spine"},o),labels:this.el("g",{},o),notes:this.el("g",{},o),path:this.el("g",{class:"pathlayer"},o),inside:this.el("g",{class:"inside-layer"},this.svg)},this.drawThesis(),this.drawFrames(),this.drawLanes(),this.blockEls={},this.marks={},this.checks={},this.heapRects={};for(let a of this.B.blocks)this.drawBlock(a);this.drawLinks(),this.drawAck(),t.ext=this.extent(),this.drawPath(),this.drawInside(),this.applyFocus()}extent(){let t=[this.G.ext,...this.o.compact?[]:this.placed];this.routes.forEach((n,o)=>{if(n&&!this.rec.has(o))for(let[a,i]of n.pts)t.push({x:a-6,y:i-6,w:12,h:12})});let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}drawThesis(){let t=this.G.thesis;if(!t.lines.length)return;let e=this.el("g",{class:"thesis"},this.layers.ov);if(this.text(e,t.x,t.y+this.ty.thesis.size,t.lines,this.ty.thesis,""),this.seed=wt(`thesis-${this.B.thesis}`),this.skin.clean)return;let s=Math.max(...t.lines.map((o)=>lt(o,this.ty.thesis))),n=t.y+this.ty.thesis.size+(t.lines.length-1)*this.ty.thesis.lh+9;this.R("k-marker",this.rc.line(t.x-2,n,t.x+s+4,n+1.5,this.O({strokeWidth:2.2,roughness:1.4})),e)}drawFrames(){for(let t of this.G.frames){let e=bn[t.f.scope],s=this.el("g",{class:"frame","data-frame":t.f.id},this.layers.frames);this.seed=wt(`frame-${t.f.id}-${t.rect.x}`);let n=t.rect;this.R(e.cls,this.rc.rectangle(n.x,n.y,n.w,n.h,this.O({strokeWidth:e.sw,roughness:1.4,strokeLineDash:e.dash})),s);let o=t.label;if(o)this.text(this.el("g",{class:"frame","data-frame":t.f.id},this.layers.captions),o.x+5,o.y+4+this.ty.frame.size*0.8,[t.f.label],this.ty.frame,`${e.t} halo`)}}drawLanes(){for(let t of this.G.lanes){let e=t.text.toUpperCase();if(t.vertical){let s=t.y+t.h/2,n=e.split(" "),o=lt(e,this.T.lane)*1.1>t.h&&n.length>1?[n.slice(0,Math.ceil(n.length/2)).join(" "),n.slice(Math.ceil(n.length/2)).join(" ")]:[e],a=this.text(this.layers.lanes,t.x,s,o,this.T.lane,"t-caps t-ink3","middle");a.setAttribute("transform",`rotate(-90 ${t.x} ${s})`),a.setAttribute("letter-spacing","1.2")}else this.text(this.layers.lanes,t.x,t.y,[e],this.T.lane,"t-caps t-ink3").setAttribute("letter-spacing","1.2")}}doodle(){let t=this.rc,e=(l,m,f)=>this.R(l,m,f),s=(l)=>this.O(l);return{gear:(l,m,f,p)=>{e("k-ink2",t.circle(m,f,p*2,s({strokeWidth:1.6})),l),e("k-ink2",t.circle(m,f,p*0.8,s({strokeWidth:1.3})),l);for(let b=0;b<8;b++){let h=b*Math.PI/4;e("k-ink2",t.line(m+Math.cos(h)*p,f+Math.sin(h)*p,m+Math.cos(h)*(p+4),f+Math.sin(h)*(p+4),s({strokeWidth:2,roughness:0.6})),l)}},person:(l,m,f,p,b)=>{let h=b||"k-ink2";e(h,t.circle(m,f,16*p,s({strokeWidth:1.6})),l),e(h,t.line(m,f+8*p,m,f+30*p,s({strokeWidth:1.6})),l),e(h,t.line(m-11*p,f+16*p,m+11*p,f+16*p,s({strokeWidth:1.6})),l),e(h,t.line(m,f+30*p,m-9*p,f+44*p,s({strokeWidth:1.6})),l),e(h,t.line(m,f+30*p,m+9*p,f+44*p,s({strokeWidth:1.6})),l)},key:(l,m,f,p,b)=>{let h=b||"k-ink2";e(h,t.circle(m,f,34*p,s({strokeWidth:1.8})),l),e(h,t.circle(m,f,10*p,s({strokeWidth:1.4})),l),e(h,t.line(m+17*p,f,m+78*p,f,s({strokeWidth:2})),l),e(h,t.line(m+60*p,f,m+60*p,f+13*p,s({strokeWidth:2})),l),e(h,t.line(m+72*p,f,m+72*p,f+10*p,s({strokeWidth:2})),l)},cycle:(l,m,f,p,b,h)=>{let g=b||"k-ink2",x=h||1.8,L=-0.3,E=Math.PI*1.65,B=(C)=>[m+Math.cos(C)*p,f+Math.sin(C)*p],[R,O]=B(-0.3),[y,w]=B(E);e(g,t.path(`M ${R} ${O} A ${p} ${p} 0 1 1 ${y} ${w}`,s({strokeWidth:x})),l);let $=Math.atan2(Math.cos(E),-Math.sin(E));e(g,t.line(y,w,y-Math.cos($-0.5)*7,w-Math.sin($-0.5)*7,s({strokeWidth:x})),l),e(g,t.line(y,w,y-Math.cos($+0.5)*7,w-Math.sin($+0.5)*7,s({strokeWidth:x})),l)},plug:(l,m,f)=>{e("k-ink2",t.rectangle(m-8,f-4,16,12,s({strokeWidth:1.6})),l),e("k-ink2",t.line(m-4,f-4,m-4,f-11,s({strokeWidth:1.8})),l),e("k-ink2",t.line(m+4,f-4,m+4,f-11,s({strokeWidth:1.8})),l),e("k-ink2",t.line(m,f+8,m,f+14,s({strokeWidth:1.6})),l)},shield:(l,m,f)=>e("k-ink2",t.path(`M ${m} ${f-9} L ${m+8} ${f-6} L ${m+7} ${f+3} Q ${m+4} ${f+8} ${m} ${f+10} Q ${m-4} ${f+8} ${m-7} ${f+3} L ${m-8} ${f-6} Z`,s({strokeWidth:1.5})),l),prompt:(l,m,f)=>{e("k-ink2",t.linearPath([[m-7,f-5],[m-1,f],[m-7,f+5]],s({strokeWidth:1.6})),l),e("k-ink2",t.line(m+1,f+6,m+8,f+6,s({strokeWidth:1.6})),l)},sheet:(l,m,f)=>{e("k-ink2",t.polygon([[m-7,f-9],[m+3,f-9],[m+7,f-5],[m+7,f+9],[m-7,f+9]],s({strokeWidth:1.4})),l)}}}glyph(t,e,s,n,o,a){let i=this.rc,c=a||"k-ink2",r=o/44,u=Math.max(1.1,1.7*Math.min(1,r*1.15)),d=(y)=>this.O({strokeWidth:u,roughness:0.7,bowing:0.6,...y}),l=(y)=>s+y*r,m=(y)=>n+y*r,f=(y)=>this.R(c,y,e),p=(y,w,$,C,A)=>f(i.line(l(y),m(w),l($),m(C),d(A))),b=(y,w)=>f(i.linearPath(y.map(([$,C])=>[l($),m(C)]),d(w))),h=(y,w)=>f(i.polygon(y.map(([$,C])=>[l($),m(C)]),d(w))),g=(y,w,$,C)=>f(i.circle(l(y),m(w),$*r,d(C))),x=(y,w,$,C,A)=>f(i.rectangle(l(y),m(w),$*r,C*r,d(A))),L=(y,w,$,C,A)=>f(i.ellipse(l(y),m(w),$*r,C*r,d(A))),E=(y,w)=>f(i.path(y.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,($,C,A)=>`${l(+C)} ${m(+A)}`),d(w))),B=(y,w,$)=>{b([[y-Math.cos($-0.55)*6,w-Math.sin($-0.55)*6],[y,w],[y-Math.cos($+0.55)*6,w-Math.sin($+0.55)*6]])},R=(y,w,$,C)=>{p(y,w,$,C),B($,C,Math.atan2(C-w,$-y))},O={relay:()=>{p(-20,-7,20,-7),p(-20,7,20,7),R(-14,-1,10,-1),R(14,13,-10,13),b([[-20,-15],[-20,15]]),b([[20,-15],[20,15]])},gate:()=>{p(-20,20,20,20),p(0,2,0,20,{strokeWidth:u*1.4}),g(0,-2,9),p(4,-2,22,-2),p(-2,2,-11,17),p(-2,-6,-11,-21),x(-6,16,12,4)},router:()=>{p(-21,0,-6,0),R(-6,0,18,-15),R(-6,0,20,0),R(-6,0,18,15),g(-6,0,5)},guard:()=>{h([[0,-20],[16,-14],[14,4],[0,20],[-14,4],[-16,-14]]),b([[-7,0],[-2,6],[8,-7]],{strokeWidth:u*1.3})},queue:()=>{for(let y of[-13,0,13])p(-21,y+6,8,y+6,{strokeWidth:u*0.7}),x(-19,y-4,7,8),x(-9,y-4,7,8);p(12,-19,12,19,{strokeWidth:u*1.6}),R(13,0,22,0)},pool:()=>{x(-12,-19,30,22),x(-16,-12,30,22),x(-20,-5,30,22),g(-5,6,8),p(-5,1,-5,6),p(-5,6,-1,8)},log:()=>{for(let y=0;y<4;y++)x(-21+y*10,-3,9,12);p(19,-3,19,9,{strokeLineDash:[2,3]}),R(14,-20,14,-7)},recovery:()=>{L(0,-2,16,6),p(-8,-2,-8,8),p(8,-2,8,8),E("M -8,8 Q 0,12 8,8"),E("M 13,-14 A 18 18 0 1 1 -14,-13"),B(-14,-13,-2.3)},handoff:()=>{x(-22,-9,14,18,{strokeLineDash:[4,3]}),x(8,-9,14,18),R(-6,0,6,0),h([[-3,-5],[3,-5],[3,-2],[-3,-2]])},watcher:()=>{E("M -21,0 Q 0,-20 21,0"),E("M -21,0 Q 0,20 21,0"),g(0,0,13),g(0,0,4,{fill:"currentColor",fillStyle:"solid"})},keys:()=>{g(-10,0,18),g(-10,0,6),p(-1,0,21,0),p(15,0,15,7),p(20,0,20,5)},budget:()=>{E("M -19,8 A 19 19 0 0 1 19,8");for(let y of[-160,-125,-90,-55,-20]){let w=y*Math.PI/180;p(Math.cos(w)*15,8+Math.sin(w)*15,Math.cos(w)*19,8+Math.sin(w)*19)}R(0,8,11,-5),p(-21,13,21,13)},timer:()=>{g(0,0,38),p(0,0,0,-12),p(0,0,9,5);for(let[y,w]of[[0,-16],[16,0],[0,16],[-16,0]])p(y*0.85,w*0.85,y,w)},uploader:()=>{E("M -16,-4 Q -20,-16 -8,-16 Q -4,-24 6,-19 Q 18,-20 17,-9 Q 22,-3 14,-2 Z"),R(0,20,0,-6),p(-12,20,12,20)},codec:()=>{E("M -6,-19 Q -14,-19 -12,-9 Q -11,-2 -18,0 Q -11,2 -12,9 Q -14,19 -6,19"),E("M 6,-19 Q 14,-19 12,-9 Q 11,-2 18,0 Q 11,2 12,9 Q 14,19 6,19"),p(-3,-3,3,-3),p(-3,4,3,4)},compactor:()=>{for(let y of[-9,0,9])p(-6,y,6,y,{strokeWidth:u*1.3});R(-21,0,-10,0),R(21,0,10,0),p(-21,-14,-21,14),p(21,-14,21,14)},sweeper:()=>{p(16,-20,-2,4,{strokeWidth:u*1.3}),h([[-2,2],[5,8],[-6,20],[-18,12]]);for(let y of[0.3,0.6])p(-2+7*y,2+6*y,-18+18*y,12+8*y);g(12,16,2.5),g(18,12,2)},cache:()=>{h([[3,-21],[-12,3],[-1,3],[-5,21],[12,-4],[1,-4]])},api:()=>{g(0,0,36),p(-6,-9,-6,4,{strokeWidth:u*1.5}),p(6,-9,6,4,{strokeWidth:u*1.5}),p(0,10,0,16)},ui:()=>{x(-21,-15,42,30),p(-21,-7,21,-7);for(let y=0;y<3;y++)g(-16+y*6,-11,3);x(-15,-2,14,11),p(4,0,15,0),p(4,6,12,6)},tool:()=>{x(-21,-15,42,30),b([[-13,-6],[-5,0],[-13,6]],{strokeWidth:u*1.3}),p(-1,7,11,7,{strokeWidth:u*1.3})},docs:()=>{h([[-14,-20],[6,-20],[15,-11],[15,20],[-14,20]]),b([[6,-20],[6,-11],[15,-11]]);for(let y of[-4,3,10])p(-8,y,9,y,{strokeWidth:u*0.8})},sdk:()=>{h([[-15,-6],[5,-6],[5,16],[-15,16]]),h([[-15,-6],[-6,-16],[14,-16],[5,-6]]),h([[5,-6],[14,-16],[14,6],[5,16]])},module:()=>{g(0,0,22),g(0,0,8);for(let y=0;y<8;y++){let w=y*Math.PI/4;p(Math.cos(w)*11,Math.sin(w)*11,Math.cos(w)*16,Math.sin(w)*16,{strokeWidth:u*1.4})}}};(O[t]||O.module)()}storeGlyph(t,e,s,n,o,a){let i=o/44,c={x:s-20*i,y:n-16*i,w:40*i,h:30*i},r=ns[t]||"pages";if(r==="key"){this.glyph("keys",e,s,n,o,a);return}this.outline(r,e,c,{cls:a||"k-ink2",strokeWidth:Math.max(1.1,1.6*i),roughness:0.7,mini:i})}outline(t,e,s,n){let o=this.rc,a=(h,g)=>this.R(h,g,e),{mini:i,cls:c,...r}=n,u=(h)=>this.O({...r,...h}),{x:d,y:l,w:m,h:f}=s,p=c||"k-ink",b=i||1;if(t==="cylinder"){let h=10*b;a(p,o.ellipse(d+m/2,l+h,m,h*2,u())),a(p,o.line(d,l+h,d,l+f-h,u())),a(p,o.line(d+m,l+h,d+m,l+f-h,u())),a(p,o.path(`M ${d} ${l+f-h} A ${m/2} ${h} 0 0 0 ${d+m} ${l+f-h}`,u()));return}if(t==="bucket"){let h=13*b,g=Math.min(16*b,m*0.08);a(p,o.ellipse(d+m/2,l+h,m,h*2,u())),a(p,o.line(d,l+h,d+g,l+f,u())),a(p,o.line(d+m,l+h,d+m-g,l+f,u())),a(p,o.path(`M ${d+g} ${l+f} Q ${d+m/2} ${l+f+9*b} ${d+m-g} ${l+f}`,u()));return}if(t==="key"||t==="external"){let h=12*b;a(p,o.path(`M ${d+h} ${l} L ${d+m-h} ${l} Q ${d+m} ${l} ${d+m} ${l+h} L ${d+m} ${l+f-h} Q ${d+m} ${l+f} ${d+m-h} ${l+f} L ${d+h} ${l+f} Q ${d} ${l+f} ${d} ${l+f-h} L ${d} ${l+h} Q ${d} ${l} ${d+h} ${l} Z`,u()));return}if(t==="page"){a(p,o.polygon([[d,l],[d+m-18,l],[d+m,l+18],[d+m,l+f],[d,l+f]],u())),a(p,o.polygon([[d+m-18,l],[d+m-18,l+18],[d+m,l+18]],u({strokeWidth:1.4})));return}if(a(p,o.rectangle(d,l,m,f,u())),t==="service")a(p,o.line(d+6,l+4,d+6,l+f-4,u({strokeWidth:1.4})));if(t==="app"){a(p,o.line(d,l+20,d+m,l+20,u({strokeWidth:1.6})));for(let h=0;h<3;h++)a("k-ink2",o.circle(d+13+h*12,l+10,6,u({strokeWidth:1.2})))}if(t==="package")a(p,o.line(d,l+14,d+m,l+14,u({strokeWidth:1.4}))),a("k-ink2",o.line(d+m/2,l,d+m/2,l+14,u({strokeWidth:1.4})));if(t==="pages")a("k-ink3",o.linearPath([[d+6,l],[d+6,l-6],[d+m+6,l-6],[d+m+6,l+f-6],[d+m,l+f-6]],u({strokeWidth:1.3})));if(t==="chip")for(let h=0;h<7;h++){let g=d+(h+0.5)*m/7;a(p,o.line(g,l+f,g,l+f+8*b,u({strokeWidth:1.8*Math.max(b,0.7),roughness:0.5})))}}drawBlock(t){let e=this.G,s=e.box[t.id],n=e.text[t.id],o=n.k,a=this.sil(t),{x:i,y:c,w:r,h:u}=s;this.seed=wt(`block-${t.id}`);let d=!!this.o.compact,l=this.el("g",{class:"block","data-block":t.id,tabindex:d?null:0,role:d?null:"button","aria-label":d?null:this.blockAria(t)},this.layers.blocks);this.el("rect",{class:"hit",x:i-8,y:c-8,width:r+16,height:u+16},l);let m=this.el("g",{class:"ring"},l);this.R("k-hl",this.rc.rectangle(i-7,c-7,r+14,u+14,this.O({strokeWidth:5,roughness:1.8})),m),this.el("rect",{class:"paper",x:i+2,y:c+2,width:r-4,height:u-4,rx:6},l);let f=this.doodle(),p=this.unbuilt(t),b={strokeWidth:2.3,...p?{strokeLineDash:[9,6],roughness:1.5}:{}};if(a==="service"&&!n.strip.length&&!n.heaps.length)this.R("f-blue",this.rc.rectangle(i+9,c+u-15,r-13,11,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:7,hachureAngle:-50,fillWeight:1})),l);if(this.outline(a,l,s,b),l.addEventListener("click",(B)=>{if(this.dragMoved)return;B.stopPropagation(),this.pickShape(t.id)}),l.addEventListener("keydown",(B)=>{if(B.key==="Enter"||B.key===" ")B.preventDefault(),this.pickShape(t.id)}),this.blockEls[t.id]={g:l,box:s},d){if(this.text(l,i+o.l,c+o.t+this.ty.name.size-3,n.name,this.ty.name,""),p)this.pill(l,i+o.l,c+u-o.b-19,t.status,"warn");this.drawBadges(t,l);return}if(a==="actor")f.person(l,i+r-22,c+16,0.62),this.R("k-ink2",this.rc.rectangle(i+r-44,c+22,11,19,this.O({strokeWidth:1.3})),l);if(a==="service")f.gear(l,i+r-21,c+25,7);if(a==="worker")f.cycle(l,i+r-21,c+25,8);if(a==="external")f.plug(l,i+r-21,c+25);if(a==="key")f.key(l,i+r-42,c+28,0.38);if(t.kind==="log")for(let B=0;B<4;B++)this.R("k-ink2",this.rc.rectangle(i+r-o.r-68+B*17,c+u-o.b-15,13,9,this.O({strokeWidth:1.1,roughness:0.7})),l);let h=c+o.t+this.ty.name.size-3;this.text(l,i+o.l,h,n.name,this.ty.name,""),h+=(n.name.length-1)*this.ty.name.lh+6+this.T.role.size,this.text(l,i+o.l,h,n.role,this.T.role,"t-ink2");let g=c+o.t+n.name.length*this.ty.name.lh+4+n.role.length*this.T.role.lh+8;if(n.strip.length)this.drawStrip(l,i+o.l,g,n.strip),g+=44;for(let B of n.heaps){let R=Math.max(46,B.lines.length*this.T.heap.lh+18);this.drawHeapIn(l,B,{x:i+10,y:g,w:r-20,h:R}),g+=R+8}let x=this.tagOf(t),L=c+u-o.b-19,E=i+o.l;if(x)E=this.pill(l,E,L,x,"")+6;if(p)this.pill(l,E,L,t.status,"warn");this.drawBadges(t,l)}blockAria(t){return`${t.name}: ${t.role}${t.badges.length?`. ${t.badges.map((e)=>e.text).join(", ")}`:""}${t.open?". Press Enter to look inside":""}`}drawStrip(t,e,s,n){let o=this.el("g",{class:"strip"},t);n.forEach((a,i)=>{let c=e+16+i*46;if(this.glyph((this.shapeOf(a)||{}).shape||"module",o,c,s+18,30,"k-ink2"),i<n.length-1)this.R("k-ink3",this.rc.line(c+19,s+18,c+27,s+18,this.O({strokeWidth:1.4,roughness:0.4})),o)}),this.el("title",{},o).textContent=n.map((a)=>this.labelOf(a)).join(" → ")}drawHeapIn(t,e,s){this.heapRects[e.m]=s;let n=this.el("g",{class:"heapin","data-part":e.m},t);this.el("title",{},n).textContent=`${this.labelOf(e.m)}: inside the process`,this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},n),this.R("f-green",this.rc.rectangle(s.x+2,s.y+2,s.w-4,s.h-4,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:9,hachureAngle:60,fillWeight:0.7})),n),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.4,roughness:1,strokeLineDash:[7,4]})),n),this.storeGlyph("memory",n,s.x+24,s.y+s.h/2-3,30,"k-ink2"),this.text(n,s.x+50,s.y+9+this.T.heap.size,e.lines,this.T.heap,"t-ink2 halo")}pillW(t){return lt(t.toUpperCase(),this.T.tag)+0.8*t.length+14}pill(t,e,s,n,o){let a=this.pillW(n),i=this.el("g",{class:`pill ${o}`},t);return this.el("rect",{x:e,y:s,width:a,height:17,rx:8.5},i),this.text(i,e+7,s+12.5,[n.toUpperCase()],this.T.tag,`t-caps ${o==="warn"?"t-amber":"t-ink3"}`).setAttribute("letter-spacing","0.8"),e+a}markList(t,e,s,n){let o=n.size+9;return t.map((a)=>{let i=a.tone==="ask",c=i?`? ${a.text}`:Me[a.tone]?`${Me[a.tone]} ${a.text}`:a.text,r=lt(c,n)+16,u=e-r;return e=u-6,i?{d:a,label:c,ask:i,x:u,y:s-3,w:r,h:27,ty:n}:{d:a,label:c,ask:i,x:u,y:s-o/2+7,w:r,h:o,ty:n}})}badgeRects(t,e){let s=this.o.compact?t.badges.filter((n)=>n.tone==="fail"||n.tone==="warn"):t.badges;return this.markList(s,e.x+e.w-12,e.y-9,this.ty.badge)}marksZone(t,e){let s=this.badgeRects(this.K[t],e);if(!s.length)return null;let n=Math.min(...s.map((a)=>a.x)),o=Math.min(...s.map((a)=>a.y));return{x:n-4,y:o-3,w:Math.max(...s.map((a)=>a.x+a.w))-n+8,h:Math.max(...s.map((a)=>a.y+a.h))-o+22}}drawBadges(t,e){for(let s of this.badgeRects(t,this.G.box[t.id]))this.drawMark(e,s,t.name),this.marks[`${t.id}:${s.x}`]=at(s,2)}drawMark(t,e,s){let n=e.ty;if(e.ask){let c=this.el("g",{class:"bub"},t);this.el("title",{},c).textContent=`${e.d.text}: a question about ${s}`,this.bubblePath(c,e.x,e.y,e.w),this.text(c,e.x+e.w/2,e.y+15,[e.label],n,"t-ink2","middle");return}let o={ok:"t-green",fail:"t-red",warn:"t-amber",info:"t-ink3"}[e.d.tone],a=this.el("g",{class:`bd ${xn[e.d.tone]}`},t);this.el("title",{},a).textContent=`${s}: ${e.d.text}`,this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"base"},a),this.el("rect",{x:e.x,y:e.y,width:e.w,height:e.h,rx:e.h/2,class:"face"},a);let i=this.el("text",{x:e.x+e.w/2,y:e.y+e.h/2+n.size*0.36,"text-anchor":"middle","font-size":n.size,"font-weight":n.weight,class:"t-sans"},a);if(Me[e.d.tone]){let c=this.el("tspan",{class:o},i);c.textContent=Me[e.d.tone];let r=this.el("tspan",{class:e.d.tone==="ok"?"t-ink3":o},i);r.textContent=` ${e.d.text}`}else i.setAttribute("class",`t-sans ${o}`),i.textContent=e.label}arrowPath(t,e){let s=e==null?14:e,n=`M ${t[0][0]} ${t[0][1]}`;for(let a=1;a<t.length-1;a++){let[i,c]=t[a-1],[r,u]=t[a],[d,l]=t[a+1],m=Math.hypot(r-i,u-c)||1,f=Math.hypot(d-r,l-u)||1,p=Math.min(s,m/2,f/2);n+=` L ${r-(r-i)/m*p} ${u-(u-c)/m*p} Q ${r} ${u} ${r+(d-r)/f*p} ${u+(l-u)/f*p}`}let o=t[t.length-1];return`${n} L ${o[0]} ${o[1]}`}drawArrow(t,e,s,n,o,a,i){this.R(a,this.rc.path(this.arrowPath(e),this.O({strokeWidth:s,roughness:0.8,bowing:0.6,...n?{strokeLineDash:n}:{}})),t);let[c,r]=e[e.length-2],[u,d]=e[e.length-1],l=Math.atan2(d-r,u-c),m=9+s*1.6,f=(h)=>[u-Math.cos(l)*h,d-Math.sin(l)*h],p=(h,g)=>[u-Math.cos(l)*(h+m)+Math.cos(l+Math.PI/2)*g*m*0.5,d-Math.sin(l)*(h+m)+Math.sin(l+Math.PI/2)*g*m*0.5];if(o==="fill"){let[h,g,x]=[f(0),p(0,1),p(0,-1)];this.el("path",{d:`M ${h[0]} ${h[1]} L ${g[0]} ${g[1]} L ${x[0]} ${x[1]} Z`,class:i},t);return}let b=(h)=>{let g=f(h),x=p(h,1),L=p(h,-1);this.R(a,this.rc.linearPath([x,g,L],this.O({strokeWidth:s,roughness:0.6})),t)};if(b(0),o==="double")b(7)}drawAck(){if(this.o.compact)return;this.seed=wt("ack");for(let t of this.B.blocks){if(!t.critical)continue;let e=this.G.box[t.id],s=this.el("g",{class:"ackring"},this.layers.spineRing);this.R("k-hl",this.rc.rectangle(e.x-9,e.y-9,e.w+18,e.h+18,this.O({strokeWidth:8,roughness:1.3})),s)}this.B.spine.steps.forEach((t,e)=>{if(this.bars[e])this.drawWait(e,t.waitsFor)})}waitBar(t,e){let s=Object.keys(this.SM.on).find((L)=>this.SM.on[L].includes(t)),n=this.railPts[t]||this.loosePts[t]||this.routes[s].pts,[o,a]=n;if(this.band&&n.length>2){let L=-1;for(let E=0;E<n.length-1;E++){let B=Math.hypot(n[E+1][0]-n[E][0],n[E+1][1]-n[E][1]);if(B>L)L=B,o=n[E],a=n[E+1]}}let i=Math.abs(o[1]-a[1])<Math.abs(o[0]-a[0]),c=(L)=>{let E=o[0]+(a[0]-o[0])*L,B=o[1]+(a[1]-o[1])*L;return{cx:E,cy:B,bar:i?{x:E-4,y:B-19,w:8,h:38}:{x:E-19,y:B-4,w:38,h:8}}},r=this.obstacles(),u=(L)=>r.reduce((E,B)=>E+Se(at(L.bar,2),B),0),d=[0.3,0.2,0.42,0.12,0.55,0.65].map(c).filter((L)=>this.place.free(at(L.bar,6))),l=[...this.routes.filter(Boolean).map((L)=>L.pts),...Object.values(this.railPts),...Object.values(this.loosePts)],m=(L)=>!l.some((E)=>this.crossesRect(E,L)),f=[this.waitSize(e,140),this.waitSize(e,80)],p=({cx:L,cy:E,bar:B},R)=>(i?[[B.x+B.w+3,E-R.h-3],[B.x+B.w+3,E+3],[B.x-R.w-3,E-R.h-3],[B.x-R.w-3,E+3],[L-R.w/2,B.y-R.h-2],[L-R.w/2,B.y+B.h+2]]:[[B.x+B.w+4,E-R.h/2],[B.x-R.w-4,E-R.h/2],[L+3,B.y-R.h-2],[L+3,B.y+B.h+2]]).map(([O,y])=>({x:O,y,w:R.w,h:R.h})),b=(L)=>!this.band||L.x>=this.band.x0&&L.x+L.w<=this.band.x1,h=[!0,!1].flatMap((L)=>[!0,!1].flatMap((E)=>d.flatMap((B)=>f.flatMap((R)=>p(B,R).filter((O)=>this.place.free(O)&&(!L||b(O))&&(!E||m(O))).map((O)=>({x:B,r:O,z:R}))))))[0],g=h?h.x:d[0]||[0.3,0.2,0.42,0.12,0.55,0.65].map(c).reduce((L,E)=>u(E)<u(L)?E:L);this.place.add(at(g.bar,3)),this.checks[`bar${t}`]=at(g.bar,3);let x=h?{r:h.r,z:h.z}:{r:this.place.around(f[0],at(g.bar,4),l),z:f[0]};if(h)this.place.add(x.r);if(x.r)this.checks[`lab${t}`]=x.r;return{...g,horiz:i,cap:x}}waitSize(t,e){return this.rowsOf([{text:`waits for step ${t}`}],{size:14,weight:600,lh:17},e)}drawWait(t,e){let{cx:s,cy:n,bar:o,horiz:a,cap:i}=this.bars[t],c=this.el("g",{class:"ack","data-step":t},this.layers.spine);this.el("title",{},c).textContent=`Step ${t+1} waits here until step ${e} is done`,this.el("rect",{class:"paper",x:o.x,y:o.y,width:o.w,height:o.h},c),this.R("k-red",this.rc.rectangle(o.x,o.y,o.w,o.h,this.O({strokeWidth:1.8,roughness:0.6})),c);for(let u=1;u<4;u++){let d=u/4;if(a)this.R("k-red",this.rc.line(o.x,o.y+o.h*d-3,o.x+o.w,o.y+o.h*d+3,this.O({strokeWidth:2.2,roughness:0.4})),c);else this.R("k-red",this.rc.line(o.x+o.w*d-3,o.y,o.x+o.w*d+3,o.y+o.h,this.O({strokeWidth:2.2,roughness:0.4})),c)}if(this.el("circle",{cx:a?s:o.x,cy:a?o.y:n,r:4,class:"disc stop"},c),this.placed.push(at(o,4)),!i.r)return;let r=this.el("g",{class:"ack-lab"},c);this.drawRows(r,i.r,i.z,"plain"),r.querySelectorAll("text").forEach((u)=>u.setAttribute("class","t-red halo")),this.placed.push(i.r)}fitInline(){return!!(this.o.noCompact&&!this.o.dialog&&!this.o.fill)}frameW(t=this.st.stack){if(!this.fitInline())return 0;let e=this.canvas.getBoundingClientRect().width;return e?Math.max(0,Math.floor(e/0.84-this.margin(!1,t)*2)-2):0}frameBand(){let t=this.frameW();if(!t||!this.G?.colX?.length)return null;let e=[...Object.values(this.G.box),...Object.values(this.G.noteObs||{}),...this.G.frames.flatMap((i)=>i.label?[i.rect,i.label]:[i.rect])];this.routes.forEach((i,c)=>{if(i&&!this.rec.has(c))for(let[r,u]of i.pts)e.push({x:r-6,y:u-6,w:12,h:12})});for(let i of this.SM?.rails||[]){let c=this.routes[i.link];if(!c)continue;let r=this.B.spine.steps[i.i]?.waitsFor?24:6;for(let[u,d]of he([...c.pts].reverse(),-13))e.push({x:u-r,y:d-r,w:r*2,h:r*2})}let s=Math.min(...e.map((i)=>i.x)),n=Math.max(...e.map((i)=>i.x+i.w)),o=Math.max(0,t-(n-s)),a=this.st.stack?Math.max(0,Math.min(o,26-(this.G.colX[0]-s))):o/2;return{x0:s-a,x1:n+(o-a)}}stackBand(){if(!this.st.stack||!this.G?.colX?.length)return null;let t=this.G.colX[0]-26,e=this.G.colX[0]+Math.max(this.G.colW[0]+188,344);return{x0:t,x1:e}}drawLinks(){let t=this.B,e=He(this.obstacles(),this.band||this.stackBand());this.place=e,this.placed=[];let s=this.G.frames.map(({rect:r})=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h],[r.x,r.y]]),n=[...this.routes.filter(Boolean).map((r)=>r.pts),...s];this.labEls=[],this.linkEls=[];let o=(r,u,d)=>{let l=e(r,u,d);if(l)this.placed.push(l.r);return l};this.leads=[];let a=(r,u,d)=>{if(!u||!u.leader)return;this.leads.push(u.leader),this.R(`${d||"k-ink3"} lead`,this.rc.line(u.leader[0][0],u.leader[0][1],u.leader[1][0],u.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),r)};this.leader=a,this.railPts={};for(let r of this.SM.rails)this.railPts[r.i]=he([...this.routes[r.link].pts].reverse(),-13);this.loosePts={};for(let r of this.SM.free){let u=t.spine.steps[r];if(u.from!==u.to)this.loosePts[r]=this.loose(u.from,u.to,t.spine.steps).pts}if(n.push(...Object.values(this.railPts),...Object.values(this.loosePts)),this.bars={},!this.o.compact)t.spine.steps.forEach((r,u)=>{if(r.waitsFor)this.bars[u]=this.waitBar(u,r.waitsFor)});let i=t.links.map((r,u)=>u).sort((r,u)=>(this.SM.on[u]?1:0)-(this.SM.on[r]?1:0)||(this.rec.has(r)?1:0)-(this.rec.has(u)?1:0)||r-u);for(let r of i){let u=t.links[r],d=this.routes[r],l=!!this.SM.on[r],m=gn[u.kind];this.seed=wt(`link-${r}-${u.from}-${u.to}`);let f=this.rec.has(r)&&!l?" rec":"",p=this.el("g",{class:`link${f}`,"data-link":r},this.layers.links);this.drawArrow(p,d.pts,l?2.8:m.sw,l?null:m.dash,l?"fill":m.head,l?"k-marker":m.cls,l?"fh-marker":m.fh),this.linkEls[r]=p;let b=this.linkLabel(r);if(!b)continue;let h=o(b,d.pts,n.filter((x)=>x!==d.pts));if(!h)continue;let g=this.el("g",{class:`lab${f}`,"data-link":r},this.layers.labels);if(a(g,h),this.drawRows(g,h.r,b,l?"spine":"plain",l?(x,L)=>this.wireStep(x,L.n,null):null),l&&u.label){let x=this.rowsOf([{text:u.label}],this.T.link),L=this.el("g",{class:"lab plain gone","data-link":r},this.layers.labels);this.drawRows(L,{x:h.r.x+(h.r.w-x.w)/2,y:h.r.y+(h.r.h-x.h)/2,w:x.w,h:x.h},x,"plain"),this.labEls.push({g:L,i:r,plain:!0})}this.labEls.push({g,i:r,spine:l})}let c=this.layers.spine;for(let r of this.SM.rails){let u=this.railPts[r.i];this.seed=wt(`rail-${r.i}`);let d=this.el("g",{class:"step","data-step":r.i},c);this.drawArrow(d,u,1.6,null,"open","k-marker","fh-marker");let l=this.rowsOf([{n:r.i,text:t.spine.steps[r.i].say,tone:"marker"}],this.T.step),m=o(l,u,n);if(m)a(d,m,"k-marker"),this.drawRows(d,m.r,l,"spine");this.wireStep(d,r.i,null)}for(let r of this.SM.free){let u=t.spine.steps[r],d=this.el("g",{class:"step","data-step":r},c);this.seed=wt(`spine-free-${r}`),this.drawLoose(d,u,t.spine.steps,"marker",!1,this.T.step,r,this.el("g",{class:"step","data-step":r},this.layers.spineRing),e,n),this.wireStep(d,r,null)}this.drawCallouts()}wireStep(t,e,s){t.classList.add("step"),t.dataset.step=String(e),t.addEventListener("mouseenter",()=>this.hot(e)),t.addEventListener("mouseleave",()=>this.hot(this.st.step)),t.addEventListener("click",(n)=>{if(this.dragMoved)return;n.stopPropagation(),this.pickStep(e,s?s.id:null)})}loose(t,e,s){if(!s.some((i)=>i.from===e&&i.to===t))return this.go(t,e,this.taken);let[n,o]=[t,e].sort(),a=this.go(n,o,this.taken).pts;return{pts:he(n===t?a:[...a].reverse(),9)}}drawLoose(t,e,s,n,o,a,i,c,r,u=[]){let d=this.rowsOf([{n:i,text:e.say,tone:n}],a),l=this.el("g",{class:"step","data-step":i}),m=n==="red"?"k-red":n==="ink2"?"k-ink2":"k-marker",f=n==="red"?"risk":n==="ink2"?"stop":"spine";if(e.from===e.to){let g=this.G.box[e.from],x=this.heapBox(e),L=c||t;if(x){let R=this.el("g",{class:"hl"},L);this.R("k-hl",this.rc.rectangle(x.x-4,x.y-4,x.w+8,x.h+8,this.O({strokeWidth:8,roughness:1.2})),R),this.R(m,this.rc.rectangle(x.x-3,x.y-3,x.w+6,x.h+6,this.O({strokeWidth:2.4,roughness:1.1})),L);let O=r.around(d,{x:g.x,y:x.y,w:g.w,h:g.y+g.h-x.y},u);if(O){let y=(j,D,K,U)=>D<K?[D,K-3]:j>U?[j,U+3]:Array(2).fill((Math.max(j,K)+Math.min(D,U))/2),[w,$]=y(O.x,O.x+O.w,x.x,x.x+x.w),[C,A]=y(O.y,O.y+O.h,x.y,x.y+x.h),I=[[w,C],[$,A]];this.drawArrow(t,I,2,o?[8,6]:null,"fill",m,m.replace("k-","fh-")),this.drawRows(l,O,d,f),this.placed.push(O)}return t.append(l),l}let E=this.el("g",{class:"hl"},L);this.R("k-hl",this.rc.rectangle(g.x-9,g.y-9,g.w+18,g.h+18,this.O({strokeWidth:9,roughness:1.2})),E),this.R(m,this.rc.rectangle(g.x-6,g.y-6,g.w+12,g.h+12,this.O({strokeWidth:2.4,roughness:1.3,...o?{strokeLineDash:[10,7]}:{}})),L);let B=r.around(d,at(g,8),u);if(B)this.drawRows(l,B,d,f),this.placed.push(B);return t.append(l),l}let p=this.loose(e.from,e.to,s),b=this.el("g",{class:"hl"},t);this.R("k-hl",this.rc.path(this.arrowPath(p.pts),this.O({strokeWidth:12,roughness:0.5})),b),this.drawArrow(this.el("g",{class:"loose"},t),p.pts,2.6,o?[11,8]:null,"fill",m,m.replace("k-","fh-"));let h=r(d,p.pts,[...u,p.pts],u.length>0);if(h)this.leader(l,h,m),this.drawRows(l,h.r,d,f),this.placed.push(h.r);return t.append(l),l}heapBox(t){let e=this.K[t.from],n=this.heapOf(e).find((o)=>t.at.includes(o)||t.flows.some((a)=>this.flows[a]&&(this.flows[a].from===o||this.flows[a].to===o)));return n&&this.heapRects&&this.heapRects[n]?this.heapRects[n]:null}drawRows(t,e,s,n,o){let a=e.y+3;for(let i of s.rows){let c=this.el("g",{},t);this.el("rect",{x:e.x,y:a-2,width:e.w,height:i.h+4,fill:"transparent"},c);let r=e.x+4;if(i.n!=null){let m=i.tone==="red"?" risk":i.tone==="ink2"?" stop":"";this.el("circle",{cx:r+11,cy:a+11,r:11,class:`disc${m}`},c),this.text(c,r+11,a+15.5,[String(i.n+1)],this.T.disc,"t-paper","middle"),r+=28}let u=n==="plain"?"t-ink2":i.tone==="red"?"t-red":i.tone==="ink2"?"t-ink2":"t-marker",d=s.ty.lh,l=i.n!=null&&i.lines.length===1?a+11-d/2:a;if(this.text(c,r,l+s.ty.size-2,i.lines,s.ty,`${u} halo`),o&&i.n!=null)o(c,i);a+=i.h+5}}drawCallouts(){if(this.o.compact)return;let t=[...this.B.paths.map((s)=>s.steps),this.B.spine.steps].flatMap((s)=>s.filter((n)=>n.from!==n.to&&this.linkFor(n.from,n.to)<0).map((n)=>this.loose(n.from,n.to,s).pts)),e=[...this.routes.filter(Boolean).map((s)=>s.pts),...Object.values(this.railPts),...t];(this.B.callouts||[]).forEach((s,n)=>{let o=this.G.noteSpots&&this.G.noteSpots.get(n);if(o){this.placed.push(o.r),this.drawSticky(this.layers.notes,o.inner,o.lines,o.text);return}let a=this.st.stack&&this.band?Math.min(130,Math.max(84,this.band.x1-(this.G.colX[0]+this.G.colW[0])-52)):this.st.stack?130:176,i=dt(s.text,a,this.T.note),c=Math.max(...i.map((l)=>lt(l,this.T.note)))+24,r=i.length*this.T.note.lh+18;if(s.link){let[l,m]=s.link.map((h)=>this.B.owner[h]),f=this.B.links.findIndex((h)=>h.from===l&&h.to===m||h.from===m&&h.to===l),p=f>=0&&this.routes[f];if(!p)return;let b=this.place({w:c+8,h:r+8},p.pts,e);if(!b)return;if(this.placed.push(b.r),b.leader)this.R("k-ink3 lead",this.rc.line(b.leader[0][0],b.leader[0][1],b.leader[1][0],b.leader[1][1],this.O({strokeWidth:1.1,roughness:0.4,strokeLineDash:[3,4]})),this.layers.notes);this.drawSticky(this.layers.notes,at(b.r,-4),i,s.text);return}let u=this.G.box[s.block];if(!u)return;let d=this.place.around({w:c+8,h:r+8},at(u,2),e,this.extent());if(!d)return;this.placed.push(d),this.drawSticky(this.layers.notes,at(d,-4),i,s.text)})}drawPath(){let t=this.layers.path;t.replaceChildren();let e=this.st.story&&this.path(this.st.story);this.layers.spine.classList.toggle("gone",!!e),this.layers.spineRing.classList.toggle("gone",!!e),this.layers.pathRing.replaceChildren();let s=e?new Set(e.steps.flatMap((l)=>l.flows)):null;this.litLinks=e?new Set(this.B.links.map((l,m)=>l.flows.some((f)=>s.has(f))?m:-1).filter((l)=>l>=0)):null;for(let l of this.labEls||[]){let m=e&&e.steps.some((p)=>p.from!==p.to&&this.linkFor(p.from,p.to)===l.i),f=!!e&&!this.litLinks.has(l.i);l.g.classList.toggle("gone",l.plain?!e||m||f:l.spine&&!!e||!!m||f)}if(!e)return;let n=[...this.obstacles(),...this.svg.querySelectorAll(".overview .note")].map((l)=>l instanceof Element?this.boxOf(l):l);for(let l of this.labEls||[])if(!l.g.classList.contains("gone"))n.push(this.boxOf(l.g));let o=He(n,this.band||this.stackBand()),a={};e.steps.forEach((l)=>{if(l.from!==l.to){let m=this.linkFor(l.from,l.to);if(m>=0){let f=this.B.links[m].from===l.from?"f":"r";(a[m]=a[m]||new Set).add(f)}}});let i={};e.steps.forEach((l,m)=>{if(l.from!==l.to){let f=this.linkFor(l.from,l.to);if(f>=0){let p=a[f].size>1?`${f}:${this.B.links[f].from===l.from?"f":"r"}`:String(f);(i[p]=i[p]||[]).push(m)}}});let c=this.routes.filter(Boolean).map((l)=>l.pts),r=e.steps.map((l)=>l.from!==l.to&&this.linkFor(l.from,l.to)<0?this.loose(l.from,l.to,e.steps).pts:null),u=[],d=new Set;e.steps.forEach((l,m)=>{let f=l.risk?"red":l.stop?"ink2":"marker",p=l.from===l.to?-1:this.linkFor(l.from,l.to);this.seed=wt(`path-${e.id}-${m}`);let b=this.el("g",{class:"step","data-step":m},t);if(p<0){let h=this.drawLoose(b,l,e.steps,f,!!l.risk,this.T.step,m,this.el("g",{class:"step","data-step":m},this.layers.pathRing),o,[...c,...r.filter((g,x)=>g&&x!==m)]);if(l.stop){let g=this.boxOf(b);this.octagon(b,g.x-12,g.y+11)}this.wireStep(h,m,e),u.push(h)}else{let h=this.routes[p].pts,g=this.B.links[p].from===l.from,x=a[p].size>1,L=g?h:x?he([...h].reverse(),-11):[...h].reverse(),E=x?`${p}:${g?"f":"r"}`:String(p),B=this.el("g",{class:"hl"},b);this.R("k-hl",this.rc.path(this.arrowPath(L),this.O({strokeWidth:12,roughness:0.5})),B);let R=f==="red"?"k-red":f==="ink2"?"k-ink2":"k-marker";if(this.drawArrow(b,L,2.8,l.risk?[11,8]:null,"fill",R,R.replace("k-","fh-")),l.stop){let O=L.length>2?L[Math.floor(L.length/2)]:[(L[0][0]+L[1][0])/2,(L[0][1]+L[1][1])/2];this.octagon(b,O[0],O[1])}if(!d.has(E)){d.add(E);let O=i[E].map(($)=>{let C=e.steps[$];return{n:$,text:C.say,tone:C.risk?"red":C.stop?"ink2":"marker"}}),y=this.rowsOf(O,this.T.step),w=o(y,L,c,!0);if(w){let $=this.el("g",{class:"step","data-step":m},t);this.leader($,w,"k-marker"),this.drawRows($,w.r,y,"spine",(C,A)=>this.wireStep(C,A.n,e)),u.push($)}}}this.wireStep(b,m,e)}),t.append(...u)}boxOf(t){let e=t.getBBox();return{x:e.x,y:e.y,w:e.width,h:e.height}}octagon(t,e,s){let n=Array.from({length:8},(o,a)=>[e+Math.cos(Math.PI/8+a*Math.PI/4)*10,s+Math.sin(Math.PI/8+a*Math.PI/4)*10]);this.el("path",{d:`M ${n.map((o)=>o.join(" ")).join(" L ")} Z`,class:"paper"},t),this.R("k-ink2",this.rc.polygon(n,this.O({strokeWidth:1.8,roughness:0.6})),t),this.R("k-ink2",this.rc.line(e-5,s,e+5,s,this.O({strokeWidth:2.4,roughness:0.3})),t)}hot(t){this.st.hot=t;let e=this.st.story?[this.layers.path,this.layers.pathRing]:[this.layers.ov];for(let s of e)s.querySelectorAll(".step").forEach((n)=>n.classList.toggle("hot",Number(n.dataset.step)===t))}applyFocus(){if(!this.blockEls)return;let t=this.st.story&&this.path(this.st.story),e=t?new Set(t.steps.flatMap((s)=>[s.from,s.to])):null;for(let[s,n]of Object.entries(this.blockEls))n.g.classList.toggle("dim",!!e&&!e.has(s)),n.g.classList.toggle("sel",s===this.st.sel);(this.linkEls||[]).forEach((s,n)=>s&&s.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(n))));for(let s of this.labEls||[])s.g.classList.toggle("dim",!!t&&!(this.litLinks&&this.litLinks.has(s.i)));for(let s of[...this.linkEls||[],...(this.labEls||[]).map((n)=>n.g)])if(s)s.classList.toggle("lit",!!t&&!!this.litLinks&&this.litLinks.has(Number(s.dataset.link)));this.svg.querySelectorAll(".frame, .lanes, .thesis").forEach((s)=>s.classList.toggle("dim",!!t)),this.svg.querySelectorAll(".part").forEach((s)=>s.classList.toggle("on",s.dataset.part===this.st.part)),this.svg.querySelectorAll(".edge, .elab").forEach((s)=>s.classList.toggle("on",!!this.st.part&&(s.dataset.a===this.st.part||s.dataset.b===this.st.part))),this.svg.querySelector(".inside-art")?.classList.toggle("picked",!!this.st.part),this.root.classList.toggle("focused",!!this.st.shape),this.root.classList.toggle("inside",!!this.st.shape)}anatomy(t){let e=this.K[t],s=e.members.filter((w)=>this.items[w]),n=new Set(s),o=(w)=>this.items[w]&&this.items[w].type==="component",a=e.frame&&this.F[e.frame]?this.F[e.frame]:null,i=a&&a.scope==="process"?this.B.blocks.filter((w)=>w.id!==t&&w.frame===a.id).map((w)=>w.id):[],c=(w)=>{if(n.has(w))return w;let $=this.blockOf[w];if(!$||$===t)return null;return i.includes($)?`sib:${$}`:`ghost:${$}`},r=Object.values(this.flows).filter((w)=>n.has(w.from)||n.has(w.to)),u=this.walkFlows(),d=e.kind==="worker",l=(w)=>w.kind!=="control"&&(d||w.critical||w.mode==="sync"),m=r.filter((w)=>n.has(w.to)&&o(w.to)&&!n.has(w.from)&&c(w.from)&&w.kind!=="control"),f=m.filter((w)=>u.has(w.id)).sort((w,$)=>u.get(w.id)-u.get($.id)),p=m.filter((w)=>w.kind==="sync"),b=[...new Set((f.length?f:p.length?p:m).map((w)=>w.to))],h={},g=(w)=>{h[w]=0;let $=[w];while($.length){let C=$.shift();for(let A of r){if(A.from!==C||!n.has(A.to)||!o(A.to)||Object.hasOwn(h,A.to)||!l(A))continue;h[A.to]=h[C]+1,$.push(A.to)}}};for(let w of b)if(!Object.hasOwn(h,w))g(w);if(!Object.keys(h).length&&s.some(o))g(s.find(o));let x=(w)=>r.some(($)=>u.has($.id)&&($.from===w||$.to===w)),L=Object.keys(h).sort((w,$)=>h[w]-h[$]||(x($)?1:0)-(x(w)?1:0)||s.indexOf(w)-s.indexOf($)),E=new Set(L),B={};for(let w of s){if(!o(w)||E.has(w))continue;let $=r.filter((A)=>A.kind==="control"&&(A.from===w&&E.has(A.to)||A.to===w&&E.has(A.from)));if(!$.length)continue;let C=$.map((A)=>A.from===w?A.to:A.from).sort((A,I)=>h[A]-h[I])[0];B[w]=C}let R=s.filter((w)=>this.items[w].type==="store"&&this.items[w].medium==="memory"),O=s.filter((w)=>o(w)&&!E.has(w)&&!B[w]),y=s.filter((w)=>!o(w)&&!R.includes(w));return{b:e,ids:s,mine:n,node:c,touching:r,path:L,depth:h,guards:B,heap:R,rest:O,others:y,sibs:i}}walkFlows(){return this.B.walks[this.st.story||""]}walkSteps(){return this.st.story?this.path(this.st.story).steps:this.B.spine.steps}memberSize(t,e){let s=this.items[t],n=e-70,o=dt(s.label,n,this.T.member),a=this.shapeOf(t),i=a&&a.role?dt(a.role,n,this.T.mrole):[],c=s.status!=="live",r=a&&a.shape==="guard"?20:0;return{name:o,role:i,h:Math.max(78,14+o.length*this.T.member.lh+(i.length?4+i.length*this.T.mrole.lh:0)+(c?20:0)+14+r)}}memberPath(t,e){let{x:s,y:n,w:o,h:a}=e;if(t==="gate")return`M ${s} ${n} L ${s+o} ${n+a*0.12} L ${s+o} ${n+a*0.88} L ${s} ${n+a} Z`;if(t==="relay")return`M ${s} ${n} H ${s+o-16} L ${s+o} ${n+a/2} L ${s+o-16} ${n+a} H ${s} L ${s+8} ${n+a/2} Z`;if(t==="guard")return`M ${s} ${n} H ${s+o} V ${n+a-24} Q ${s+o} ${n+a-8} ${s+o/2} ${n+a} Q ${s} ${n+a-8} ${s} ${n+a-24} Z`;let i=t==="watcher"?Math.min(a/2,30):t==="recovery"?18:0;if(!i)return`M ${s} ${n} H ${s+o} V ${n+a} H ${s} Z`;return`M ${s+i} ${n} H ${s+o-i} Q ${s+o} ${n} ${s+o} ${n+i} V ${n+a-i} Q ${s+o} ${n+a} ${s+o-i} ${n+a} H ${s+i} Q ${s} ${n+a} ${s} ${n+a-i} V ${n+i} Q ${s} ${n} ${s+i} ${n} Z`}memberW(t,e){return Math.max(e,Math.ceil(Math.max(...this.items[t].label.split(/\s+/).map((s)=>lt(s,this.T.member)))+78))}shapeOf(t){return(this.B.parts||[]).find((e)=>e.part===t)||null}ghostSize(t){let e=this.K[t],s=e.kind==="actor"?"actor":this.sil(e),n=s==="actor"?132:158,[o,a]={actor:[58,12],chip:[13,22],cylinder:[27,18],bucket:[32,16],key:[14,14],pages:[14,14]}[s]||[14,14],i=s==="key"?44:14,c=dt(e.name,n-i-12,this.T.link);return{w:n,h:o+c.length*this.T.link.lh+a,name:c,sil:s,top:o,lead:i}}drawInside(){let t=this.layers.inside;t.replaceChildren(),this.inBox=null;let e=this.st.shape;if(!e||!this.K[e])return;let s=this.anatomy(e),n=s.b,o=this.G.box[e],a=pe.has(n.kind),i=this.walkFlows(),c={},r={},u=60,d=30,l=dt(n.name,520,this.T.title),m=dt(n.role,560,this.T.role),f=l.length*this.T.title.lh+m.length*this.T.role.lh+50,p=new Map;for(let M of s.touching){let P=s.node(M.from),W=s.node(M.to);if(!P||!W||P===W)continue;let q=[P,W].sort().join("|");if(!p.has(q))p.set(q,{a:P,z:W,flows:[],back:!1,nums:[]});let F=p.get(q);if(F.flows.push(M),P!==F.a)F.back=!0}for(let[M,P]of i){let W=this.flows[M];if(!W)continue;let q=s.node(W.from),F=s.node(W.to);if(q&&F&&q!==F){let J=p.get([q,F].sort().join("|"));if(J)J.nums.push([P,W]);continue}if(q&&q===F&&q.startsWith("ghost:")){let J=[...p.values()].filter((tt)=>(tt.a===q||tt.z===q)&&tt.nums.length).sort((tt,nt)=>nt.flows.filter((it)=>it.critical).length-tt.flows.filter((it)=>it.critical).length)[0];if(J)J.nums.push([P,W])}}let b=[...p.values()];for(let M of b){M.nums.sort((q,F)=>q[0]-F[0]),M.strength=Math.max(...M.flows.map((q)=>q.kind==="control"?0:q.mode==="async"?1:2));let P=M.flows.find((q)=>s.node(q.from)===M.a&&i.has(q.id))||M.flows.find((q)=>s.node(q.from)===M.a)||M.flows[0],W=M.flows.map((q)=>q.label).find(Boolean);if(M.size=M.nums.length?this.rowsOf(M.nums.map(([q,F])=>({n:q-1,text:F.label||this.walkSteps()[q-1].say,tone:"marker"})),this.T.link,104):W?this.rowsOf([{text:P.label||W}],this.T.link,104):null,P&&s.node(P.from)!==M.a)[M.a,M.z]=[M.z,M.a]}let h=new Set(s.path),g=(M)=>M.nums.length>0||[M.a,M.z].some((P)=>s.heap.includes(P)||P.startsWith("sib:"))||h.has(M.a)&&h.has(M.z)||s.guards[M.a]===M.z||s.guards[M.z]===M.a||(h.has(M.a)||h.has(M.z))&&s.mine.has(M.a)&&s.mine.has(M.z);for(let M of b)M.tier=g(M)?0:2;let x=(M)=>M.strength*10+M.flows.filter((P)=>P.critical).length;for(let M of new Set(b.flatMap((P)=>[P.a,P.z]))){if(h.has(M)||b.some((W)=>W.tier<2&&(W.a===M||W.z===M)))continue;let P=b.filter((W)=>W.a===M||W.z===M).sort((W,q)=>x(q)-x(W))[0];if(P)P.tier=1}let L=(M,P)=>Math.max(0,...b.filter((W)=>W.size&&W.tier<2&&(W.a===M&&W.z===P||W.a===P&&W.z===M)).map((W)=>W.size.w));if(a){let M=s.ids.filter((tt)=>this.items[tt].type==="store"),P=s.ids.filter((tt)=>this.items[tt].type!=="store"),W=f;for(let tt of M){let nt=this.contentsCard(this.items[tt]);c[tt]={x:0,y:W,w:nt.w,h:nt.h},r[tt]={kind:"card",card:nt},W+=nt.h+u}let q=Math.max(...M.map((tt)=>c[tt].w)),F=Math.max(90,...P.map((tt)=>Math.max(...M.map((nt)=>L(tt,nt)+30)))),J=f;for(let tt of P){let nt=this.memberW(tt,200),it=this.memberSize(tt,nt);c[tt]={x:q+F,y:J,w:nt,h:it.h},r[tt]={kind:"member",size:it},J+=it.h+u}}else{let M=[];for(let S of s.path)(M[s.depth[S]]=M[s.depth[S]]||[]).push(S);let P={},W={};M.forEach((S,z)=>S.forEach((N,G)=>{P[N]=z,W[N]=G}));let q={};for(let[S,z]of Object.entries(s.guards))(q[z]=q[z]||[]).push(S);for(let[S,z]of Object.entries(q)){let N=P[S],G=Math.min(...M[N].map((X)=>W[X])),Q=Math.max(...M[N].map((X)=>W[X])),_=G;z.forEach((X,Z)=>{if(P[X]=N,Z%2===0)_-=1,W[X]=_;else Q+=1,W[X]=Q;M[N].push(X)})}let F=Object.keys(P),J=M.length,tt=M.map((S)=>Math.max(...S.map((z)=>this.memberW(z,196)))),nt={};for(let S of F)nt[S]=this.memberSize(S,tt[P[S]]);let it=[...new Set(F.map((S)=>W[S]))].sort((S,z)=>S-z),ft=Object.fromEntries(it.map((S)=>[S,Math.max(...F.filter((z)=>W[z]===S).map((z)=>nt[z].h))])),bt=[];for(let S=0;S<J-1;S++){let z=64;for(let N of M[S])for(let G of M[S+1])if(W[N]===W[G])z=Math.max(z,L(N,G)+24);bt[S]=Math.min(z,150)}let Rt=[],Xt=0;for(let S=0;S<J;S++)Rt[S]=Xt,Xt+=tt[S]+(S<J-1?bt[S]:0);let ke=Xt,ye={};it.slice(0,-1).forEach((S,z)=>{let N=it[z+1],G=52;for(let Q of F)for(let _ of F)if(W[Q]===S&&W[_]===N&&P[Q]===P[_])G=Math.max(G,L(Q,_)?b.find((X)=>X.a===Q&&X.z===_||X.a===_&&X.z===Q).size.h+22:0);ye[S]=Math.min(G,110)});let ve={},se=f;it.forEach((S)=>{ve[S]=se,se+=ft[S]+(ye[S]||0)});for(let S of F){let z=tt[P[S]];c[S]={x:Rt[P[S]],y:ve[S in W?W[S]:0]+(ft[W[S]]-nt[S].h)/2,w:z,h:nt[S].h},r[S]={kind:"member",size:nt[S]}}let ne=se,oe=s.heap;if(oe.length){let S=F.filter((st)=>b.some((ct)=>ct.a===st&&oe.includes(ct.z)||ct.z===st&&oe.includes(ct.a))).map((st)=>P[st]),z=S.length?Math.min(...S):0,N=S.length?Math.max(...S):J-1;if(N===z&&J>1)if(N<J-1)N+=1;else z-=1;let G=J?Rt[z]:0,Q=Math.max(J?Rt[N]+tt[N]-G:0,420),_=Q-120-this.pillW("in memory"),X=oe.map((st)=>{let ct=this.shapeOf(st);return{m:st,name:dt(this.labelOf(st),_,this.T.member),role:dt(ct&&ct.role?ct.role:this.items[st].what||"",_,this.T.mrole)}}),Z=ne+u-12;for(let st of X){let ct=Math.max(70,16+st.name.length*this.T.member.lh+st.role.length*this.T.mrole.lh+16);c[st.m]={x:G,y:Z,w:Q,h:ct},r[st.m]={kind:"heap",lines:st},Z+=ct+18}ne=Z-18}let T=[...[...s.rest,...s.others].map((S)=>({id:S,w:this.memberW(S,196),h:this.memberSize(S,this.memberW(S,196)).h})),...s.sibs.map((S)=>({id:`sib:${S}`,w:226,h:this.sibSize(S).h}))];if(T.length){let S={...c},z=(_)=>{let X=b.filter((Z)=>Z.a===_||Z.z===_).map((Z)=>Z.a===_?Z.z:Z.a).filter((Z)=>S[Z]).map((Z)=>S[Z].x+S[Z].w/2);return X.length?X.reduce((Z,st)=>Z+st,0)/X.length:null};T.forEach((_,X)=>{let Z=z(_.id);_.want=Z==null?_.id.startsWith("sib:")?1/0:X*1000:Z}),T.sort((_,X)=>(_.id.startsWith("sib:")?1:0)-(X.id.startsWith("sib:")?1:0)||_.want-X.want);let N=ne+u+10,G=Math.max(...T.map((_)=>_.h)),Q=0;for(let _ of T){let X=Number.isFinite(_.want)?_.want-_.w/2:Q,Z=Math.max(Q,Math.min(X,Q+40));c[_.id]={x:Z,y:N+(G-_.h)/2,w:_.w,h:_.h},r[_.id]=_.id.startsWith("sib:")?{kind:"sib",size:this.sibSize(_.id.slice(4))}:{kind:"member",size:this.memberSize(_.id,_.w)},Q=Z+_.w+52}ne=N+G}}let E=Object.values(c),B=Math.max(...E.map((M)=>M.x+M.w),lt(l[0],this.T.title)+40),R=Math.max(...E.map((M)=>M.y+M.h)),O={x:-d,y:0,w:B+d*2,h:R+d},y=[...new Set(b.flatMap((M)=>[M.a,M.z]).filter((M)=>M.startsWith("ghost:")))].map((M)=>M.slice(6)),w=(M)=>{if(this.K[M].kind==="actor")return!0;let W=s.touching.filter((F)=>(this.blockOf[F.from]===M||this.blockOf[F.to]===M)&&F.kind!=="control"),q=W.filter((F)=>i.has(F.id)).sort((F,J)=>i.get(F.id)-i.get(J.id))[0]||W.find((F)=>F.kind==="sync");if(q)return this.blockOf[q.from]===M&&s.path.includes(q.to);return this.G.col[M]<this.G.col[e]},$=(M)=>{let P=b.filter((F)=>F.a===`ghost:${M}`||F.z===`ghost:${M}`).map((F)=>F.a===`ghost:${M}`?F.z:F.a).filter((F)=>c[F]),W=P.filter((F)=>s.path.includes(F)).sort((F,J)=>s.depth[F]-s.depth[J]),q=(w(M)&&W.length?W.slice(0,1):P).map((F)=>c[F].y+c[F].h/2);return q.length?q.reduce((F,J)=>F+J,0)/q.length:R/2},C=(M)=>vt(Math.max(0,...b.filter((P)=>P.size&&P.tier<2&&M.some((W)=>P.a===`ghost:${W}`||P.z===`ghost:${W}`)).map((P)=>P.size.w))+24,64,160),A=y.filter(w),I=y.filter((M)=>!w(M)),j=(M,P)=>{let W=M.map((F)=>({o:F,s:this.ghostSize(F),c:$(F)})).sort((F,J)=>F.c-J.c),q=-1/0;for(let F of W){let J=Math.max(q+26,F.c-F.s.h/2);c[`ghost:${F.o}`]={x:P(F.s.w),y:J,w:F.s.w,h:F.s.h},r[`ghost:${F.o}`]={kind:"ghost",size:F.s,o:F.o},q=J+F.s.h}},D=C(A),K=C(I);j(A,(M)=>O.x-D-M),j(I,()=>O.x+O.w+K);let U=Object.values(c),H=Math.min(O.x,...U.map((M)=>M.x))-30,Y=Math.min(0,...U.map((M)=>M.y))-26,kt=Math.max(O.x+O.w,...U.map((M)=>M.x+M.w))+30,$t=Math.max(O.y+O.h,...U.map((M)=>M.y+M.h))+30,ut=kt-H,rt=$t-Y,ot=Math.min(o.w/ut,o.h/rt)*1.25,Bt=[o.x+o.w/2,o.y+o.h/2],jt=Bt[0]-ut*ot/2-H*ot,Ht=Bt[1]-rt*ot/2-Y*ot,gt=this.el("g",{class:"inside-art",transform:`translate(${jt} ${Ht}) scale(${ot})`},t);this.inK=ot,this.inBox={x:jt+H*ot,y:Ht+Y*ot,w:ut*ot,h:rt*ot};let Mt=s.path[0]&&c[s.path[0]],Vt=A.length?c[`ghost:${A[0]}`]:Mt;this.inAnchor={x:jt+(Vt?Math.min(Vt.x,O.x)-30:H)*ot,y:Ht+(Mt?Mt.y+Mt.h/2:rt/2)*ot},this.seed=wt(`inside-${e}`);let St=n.frame&&this.F[n.frame]&&this.F[n.frame].scope==="process"?this.F[n.frame].label:null;this.R("k-ink3",this.rc.rectangle(O.x,O.y,O.w,O.h,this.O({strokeWidth:1.8,roughness:1.2,strokeLineDash:[7,6]})),gt);let Pt=this.el("g",{class:"in-title"},gt);this.text(Pt,O.x+22,40,l,this.T.title,""),this.text(Pt,O.x+22,40+(l.length-1)*this.T.title.lh+28,m,this.T.role,"t-ink2");let At=[{x:O.x+14,y:8,w:Math.max(lt(l[0],this.T.title),...m.map((M)=>lt(M,this.T.role)))+20,h:f-30}];if(St){let M=St.toUpperCase(),P=lt(M,this.T.lane)+16,W=this.text(gt,O.x+O.w-P-8,24,[M],this.T.lane,"t-caps t-ink3");W.setAttribute("letter-spacing","1.2"),W.classList.add("in-tag"),At.push({x:O.x+O.w-P-14,y:8,w:P+12,h:24})}let Kt={};for(let[M,P]of Object.entries(c))if(At.push(at(P,5)),r[M].kind==="member"||r[M].kind==="card"||r[M].kind==="heap")Kt[M]=this.marksOf(M,P),At.push(...Kt[M].map((W)=>at(W,2)));let ee=[],Dt=[],Lt=[...new Set(Object.values(c).flatMap((M)=>[M.x,M.x+M.w]))].sort((M,P)=>M-P);for(let M=0;M<Lt.length-1;M++)if(Lt[M+1]-Lt[M]>30&&!Object.values(c).some((P)=>P.x<Lt[M]+1&&P.x+P.w>Lt[M+1]-1))ee.push((Lt[M]+Lt[M+1])/2);ee.push(H+14,kt-14);let Et=[...new Set(Object.values(c).flatMap((M)=>[M.y,M.y+M.h]))].sort((M,P)=>M-P);for(let M=0;M<Et.length-1;M++)if(Et[M+1]-Et[M]>26&&!Object.values(c).some((P)=>P.y<Et[M]+1&&P.y+P.h>Et[M+1]-1))Dt.push((Et[M]+Et[M+1])/2);Dt.push($t-14,f-11,Y+14);let Ut=is(c,ee,Dt,At.slice(0,St?2:1)),Wt=[],Qt=[...b].sort((M,P)=>M.tier-P.tier||P.nums.length-M.nums.length||P.strength-M.strength||(M.a.startsWith("ghost:")?1:0)-(P.a.startsWith("ghost:")?1:0)),Ft=new Map;for(let M of Qt){let P=Ut(M.a,M.z,Wt);Ft.set(M,P),Wt.push(P.pts)}rs([...Ft.values()]);let de=this.el("g",{},gt),Ae=this.el("g",{},gt),Ot=this.el("g",{},gt),zt=this.el("g",{},gt);for(let[M,P]of Object.entries(c)){let W=r[M];if(W.kind==="member")this.drawMember(Ot,M,P,W.size,Kt[M]);else if(W.kind==="card")this.drawCard(Ot,{id:M,...P,...W.card},Kt[M]);else if(W.kind==="heap")this.drawHeap(Ot,M,P,W.lines,Kt[M]);else if(W.kind==="sib")this.drawSib(Ot,M.slice(4),P,W.size);else if(W.kind==="ghost")this.drawGhost(de,W.o,P,W.size)}let Zt=He(At),Yt=[...Ft.values()].map((M)=>M.pts);for(let M of Qt){let P=Ft.get(M),W=M.nums.length>0,q=M.a.startsWith("ghost:")||M.z.startsWith("ghost:"),F=M.tier===2,J=this.el("g",{class:`edge${W?" lit":""}${F?" faint":""}`,"data-a":M.a,"data-b":M.z},Ae);this.el("path",{d:this.arrowPath(P.pts),class:"hit"},J);let tt=W?"k-marker":F||M.strength===0?"k-ink3":M.strength===1||q?"k-ink2":"k-ink";if(this.seed=wt(`edge-${M.a}-${M.z}`),this.drawArrow(J,P.pts,W?2.6:M.strength===0?1.5:1.9,W?null:M.strength===0?[2,6]:M.strength===1?[9,7]:null,M.strength===2||W?"fill":"open",tt,tt.replace("k-","fh-")),M.back)this.drawArrow(J,[...P.pts].reverse().slice(0,2),1.4,null,"open",tt,tt.replace("k-","fh-"));if(!M.size)continue;let nt=Zt(M.size,P.pts,Yt.filter((ft)=>ft!==P.pts));if(!nt)continue;let it=this.el("g",{class:`elab${W?" lit":""}${F?" faint":""}`,"data-a":M.a,"data-b":M.z},zt);if(nt.leader)this.R("k-ink3",this.rc.line(nt.leader[0][0],nt.leader[0][1],nt.leader[1][0],nt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),it);this.drawRows(it,nt.r,M.size,W?"spine":"plain"),this.el("title",{},it).textContent=M.flows.map((ft)=>ft.label).filter(Boolean).join("; ")}for(let M of this.B.callouts||[]){let P=dt(M.text,170,this.T.note),W=Math.max(...P.map((ft)=>lt(ft,this.T.note)))+24,q=P.length*this.T.note.lh+18,F=null;if(M.link){let ft=Qt.find((Rt)=>Rt.a===M.link[0]&&Rt.z===M.link[1]||Rt.a===M.link[1]&&Rt.z===M.link[0]),bt=ft&&Zt({w:W,h:q},Ft.get(ft).pts,Yt);if(bt&&bt.leader)this.R("k-ink3",this.rc.line(bt.leader[0][0],bt.leader[0][1],bt.leader[1][0],bt.leader[1][1],this.O({strokeWidth:1,roughness:0.4,strokeLineDash:[3,4]})),zt);F=bt&&bt.r}else{let ft=c[M.source]||(M.block===e?c[s.path[0]]:null);if(!ft)continue;F=Zt.around({w:W,h:q},ft,Yt,O)}if(!F)continue;this.drawSticky(zt,F,P,M.text);let J=jt+(F.x-30)*ot,tt=Ht+(F.y-30)*ot,nt=Math.max(this.inBox.x+this.inBox.w,jt+(F.x+F.w+30)*ot),it=Math.max(this.inBox.y+this.inBox.h,Ht+(F.y+F.h+30)*ot);this.inBox={x:Math.min(this.inBox.x,J),y:Math.min(this.inBox.y,tt),w:0,h:0},this.inBox.w=nt-this.inBox.x,this.inBox.h=it-this.inBox.y,this.inAnchor.x=Math.min(this.inAnchor.x,J)}}sibSize(t){let e=this.K[t],s=dt(e.name,200,this.T.member),n=dt(e.role,200,this.T.mrole);return{name:s,role:n,h:16+s.length*this.T.member.lh+4+n.length*this.T.mrole.lh+44}}marksOf(t,e){return this.markList(this.items[t].badges,e.x+e.w-6,e.y-8,this.T.badge)}drawMarks(t,e,s){for(let n of s)this.drawMark(t,n,this.labelOf(e))}bubblePath(t,e,s,n){this.el("path",{d:`M ${e+6} ${s} H ${e+n-6} Q ${e+n} ${s} ${e+n} ${s+6} V ${s+15} Q ${e+n} ${s+21} ${e+n-6} ${s+21} H ${e+15} L ${e+8} ${s+27} L ${e+9} ${s+21} H ${e+6} Q ${e} ${s+21} ${e} ${s+15} V ${s+6} Q ${e} ${s} ${e+6} ${s} Z`},t)}drawSticky(t,e,s,n){this.seed=wt(`note-${n}`);let o=this.el("g",{class:"note",transform:`rotate(${this.skin.clean?0:wt(n)%3-1} ${e.x+e.w/2} ${e.y+e.h/2})`},t);return this.R("f-sticky",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({stroke:"none",fill:"#000",fillStyle:"solid"})),o),this.R("k-ink3",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1,roughness:0.8})),o),this.text(o,e.x+12,e.y+9+this.T.note.size-1,s,this.T.note,"t-sticky"),o}contentsCard(t){let e=t.holds.map((a)=>{let i=dt(a.text,340,this.T.hold),c=a.note?dt(a.note,340,this.T.small):[];return{h:a,what:i,sub:c,height:i.length*this.T.hold.lh+c.length*this.T.small.lh+14}}),s=dt(t.label,t.tag?300:380,this.T.member),n=22+s.length*this.T.member.lh;return{w:420,h:n+e.reduce((a,i)=>a+i.height,0)+12,rows:e,st:t,head:s,top:n}}drawCard(t,e,s){let n=this.el("g",{class:"part contents","data-part":e.id,role:"button",tabindex:0,"aria-label":e.st.label},t);this.el("rect",{class:"paper",x:e.x,y:e.y,width:e.w,height:e.h,rx:8},n);let o=this.el("g",{class:"sel"},n);if(this.R("k-marker",this.rc.rectangle(e.x-5,e.y-5,e.w+10,e.h+10,this.O({strokeWidth:3,roughness:1.6})),o),this.R("k-ink",this.rc.rectangle(e.x,e.y,e.w,e.h,this.O({strokeWidth:1.8})),n),this.text(n,e.x+14,e.y+28,e.head,this.T.member,""),e.st.tag)this.pill(n,e.x+e.w-14-this.pillW(e.st.tag),e.y+14,e.st.tag,"");let a=e.y+e.top;for(let i of e.rows){if(i.h.sealed!=null)this.lock(n,e.x+22,a+9,i.h.sealed);this.text(n,e.x+40,a+13,i.what,this.T.hold,"");let c=a+13+(i.what.length-1)*this.T.hold.lh;for(let r of i.sub)c+=this.T.small.lh,this.text(n,e.x+40,c,[r],this.T.small,"t-ink3");a+=i.height}this.drawMarks(n,e.id,s||[]),this.hoverEdges(n,e.id),n.addEventListener("click",(i)=>{if(this.dragMoved)return;i.stopPropagation(),this.pickPart(e.id)}),n.addEventListener("keydown",(i)=>{if(i.key==="Enter")i.preventDefault(),i.stopPropagation(),this.pickPart(e.id)})}hoverEdges(t,e){let s=(n)=>{this.svg.querySelector(".inside-art")?.classList.toggle("hovering",n),this.svg.querySelectorAll(".edge, .elab").forEach((o)=>{if(o.dataset.a===e||o.dataset.b===e)o.classList.toggle("hov",n)})};t.addEventListener("mouseenter",()=>s(!0)),t.addEventListener("mouseleave",()=>s(!1))}lock(t,e,s,n){this.R(n?"k-green":"k-red",this.rc.rectangle(e-6,s-2,12,10,this.O({strokeWidth:1.4,roughness:0.5})),t),this.R(n?"k-green":"k-red",this.rc.path(n?`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-6} L ${e+4} ${s-2}`:`M ${e-4} ${s-2} L ${e-4} ${s-6} Q ${e} ${s-11} ${e+4} ${s-7}`,this.O({strokeWidth:1.4,roughness:0.4})),t)}drawMember(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}${this.shapeOf(e)?`: ${this.shapeOf(e).role}`:""}`},t);this.el("rect",{class:"paper box",x:s.x,y:s.y,width:s.w,height:s.h,rx:6},i);let c=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c);let r=a.status!=="live",u=a.type==="actor",d=a.type==="store"?null:(this.shapeOf(e)||{}).shape||"module";if(this.seed=wt(`member-${e}`),d==="pool")for(let p of[10,5])this.R("k-ink3",this.rc.rectangle(s.x+p,s.y-p,s.w,s.h,this.O({strokeWidth:1.2})),i);let l=this.memberPath(d,s),m=this.O({strokeWidth:2,...r||u?{strokeLineDash:[7,6]}:{}});if(d==="handoff")this.el("path",{class:"paper",d:this.memberPath(null,{...s,x:s.x-9,y:s.y+9})},i),this.R("k-ink3",this.rc.path(this.memberPath(null,{...s,x:s.x-9,y:s.y+9}),this.O({strokeWidth:1.4,strokeLineDash:[6,5]})),i);if(this.el("path",{class:"paper",d:l},i),this.R(u?"k-ink2":"k-ink",this.rc.path(l,m),i),d==="queue")for(let p of[0.52,0.66,0.8])this.R("k-ink2",this.rc.line(s.x+s.w*p,s.y,s.x+s.w*p,s.y+9,this.O({strokeWidth:1.6,roughness:0.4})),i);if(d==="recovery")this.R("k-ink2",this.rc.path(`M ${s.x+s.w-30} ${s.y-6} A 16 16 0 1 1 ${s.x+s.w+6} ${s.y+26}`,this.O({strokeWidth:1.6,roughness:0.6})),i);if(d==="handoff")this.drawArrow(i,[[s.x-4,s.y+s.h+4],[s.x+22,s.y+s.h+4]],1.6,null,"fill","k-ink2","fh-ink2");if(a.type==="store")this.storeGlyph(a.medium,i,s.x+32,s.y+38,40,"k-ink2");else this.glyph(d,i,s.x+32,s.y+38,40,"k-ink2");let f=s.y+14+this.T.member.size-2;if(this.text(i,s.x+62,f,n.name,this.T.member,""),f+=(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role.length)this.text(i,s.x+62,f,n.role,this.T.mrole,"t-ink2");if(r)this.pill(i,s.x+62,s.y+s.h-26,a.status,"warn");this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(p)=>{if(this.dragMoved)return;p.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(p)=>{if(p.key==="Enter")p.preventDefault(),p.stopPropagation(),this.pickPart(e)})}drawHeap(t,e,s,n,o){let a=this.items[e],i=this.el("g",{class:"part heap","data-part":e,role:"button",tabindex:0,"aria-label":`${a.label}, inside the process`},t);this.seed=wt(`heap-${e}`);let c=this.el("g",{class:"sel"},i);this.R("k-marker",this.rc.rectangle(s.x-5,s.y-5,s.w+10,s.h+10,this.O({strokeWidth:3,roughness:1.6})),c),this.el("rect",{class:"paper2",x:s.x,y:s.y,width:s.w,height:s.h,rx:10},i),this.R("f-green",this.rc.rectangle(s.x+3,s.y+3,s.w-6,s.h-6,this.O({stroke:"none",fill:"#000",fillStyle:"hachure",hachureGap:11,hachureAngle:60,fillWeight:0.8})),i),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.8,roughness:1.1,strokeLineDash:[10,5]})),i),this.storeGlyph("memory",i,s.x+44,s.y+s.h/2-4,52,"k-ink2"),this.text(i,s.x+96,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(i,s.x+96,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),this.pill(i,s.x+s.w-14-this.pillW("in memory"),s.y+s.h-28,"in memory",""),this.drawMarks(i,e,o||[]),this.hoverEdges(i,e),i.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.pickPart(e)}),i.addEventListener("keydown",(r)=>{if(r.key==="Enter")r.preventDefault(),r.stopPropagation(),this.pickPart(e)})}drawSib(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"sibcard","data-sib":e,role:"button",tabindex:0,"aria-label":`Look inside ${o.name}, in the same process`},t);this.seed=wt(`sib-${e}`),this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.7,strokeLineDash:[8,5]})),a),this.text(a,s.x+14,s.y+14+this.T.member.size-2,n.name,this.T.member,""),this.text(a,s.x+14,s.y+14+this.T.member.size-2+(n.name.length-1)*this.T.member.lh+4+this.T.mrole.lh,n.role,this.T.mrole,"t-ink2"),o.members.filter((c)=>this.items[c]&&this.items[c].type==="component").slice(0,5).forEach((c,r)=>this.glyph((this.shapeOf(c)||{}).shape||"module",a,s.x+26+r*40,s.y+s.h-22,26,"k-ink3")),a.addEventListener("click",(c)=>{if(this.dragMoved)return;c.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(c)=>{if(c.key==="Enter"||c.key===" ")c.preventDefault(),this.goTo(e)})}drawGhost(t,e,s,n){let o=this.K[e],a=this.el("g",{class:"ghostcard",role:"button",tabindex:0,"aria-label":`Look inside ${o.name}`},t);this.seed=wt(`ghost-${e}`);let i=this.doodle(),c={cls:"k-ink2",strokeWidth:1.7,roughness:1};if(this.el("rect",{class:"paper",x:s.x,y:s.y,width:s.w,height:s.h,rx:8},a),n.sil==="actor")this.R("k-ink2",this.rc.rectangle(s.x,s.y,s.w,s.h,this.O({strokeWidth:1.6,strokeLineDash:[7,5]})),a),i.person(a,s.x+s.w/2+18,s.y+10,0.72),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-22,s.y+16,17,28,this.O({strokeWidth:1.4})),a),this.R("k-ink2",this.rc.rectangle(s.x+s.w/2-44,s.y+22,15,22,this.O({strokeWidth:1.3})),a);else if(n.sil==="chip")this.outline("chip",a,{x:s.x,y:s.y,w:s.w,h:s.h-9},c);else if(n.sil==="cylinder"||n.sil==="bucket"||n.sil==="pages")this.outline(n.sil,a,s,c);else if(this.outline("key",a,s,{...c,strokeLineDash:n.sil==="key"?null:[7,5]}),n.sil==="key")i.key(a,s.x+14,s.y+s.h/2,0.3);this.text(a,s.x+n.lead,s.y+n.top+this.T.link.size-3,n.name,this.T.link,"t-ink2"),a.addEventListener("click",(r)=>{if(this.dragMoved)return;r.stopPropagation(),this.goTo(e)}),a.addEventListener("keydown",(r)=>{if(r.key==="Enter"||r.key===" ")r.preventDefault(),this.goTo(e)})}refresh(){if(this.gone||!this.M)return;let t=this.canvas.getBoundingClientRect().width;if(!t)return;let e=t<900?"tall":"wide",s=!1,n=!1,o=0,a=!this.o.dialog&&Mn();if(this.root.classList.toggle("printing",a),this.root.classList.toggle("inline-fit",this.fitInline()&&!a),!this.o.dialog&&!a&&!this.o.fill&&!this.o.noCompact){let i=this.maxH(),c=this.sizeOf(e,!1,!1,0);s=Math.min(t/c.w,i/c.h)<0.84;let r=18/this.skin.glimpse.name.size;if(s&&e==="wide"){let u=this.sizeOf("wide",!0,!1,0);if(Math.min(t/u.w,i/u.h)<r)e="tall"}if(s&&e==="tall")n=t/this.sizeOf("tall",!0,!1,0).w<r}if(!s&&!a&&this.fitInline()&&e==="wide"){let i=this.sizeOf("wide",!1,!1,0);if(t/i.w<0.84){for(let c=Math.max(1,i.cols)-1;c>=1;c--)if(o=c,t/this.sizeOf("wide",!1,!1,c).w>=0.84)break;if(t/this.sizeOf("wide",!1,!1,o).w<0.84)e="tall",o=0}}if(!s&&e==="tall")n=t/this.sizeOf("tall",!1,!1,0).w<0.84;if(s!==!!this.mode){if(s)this.want=this.view(),this.clearView();else if(this.want)this.clearView(),this.applyView(this.want),this.want=null;this.mode=s,this.key=null}if(this.root.classList.toggle("compact",s),this.layoutKey(e,s,n,o)!==this.key)this.lay(e,s,n,o);if(this.renderChips(),this.renderCrumbs(),this.renderReadout(),!this.o.dialog)this.sizeCanvas(a);if(cancelAnimationFrame(this.anim),this.setVB(a?this.st.shape&&this.inBox?this.focusFit():this.fitBox():this.st.shape&&this.inBox?this.focusBox():this.home()),this.settled)this.markReady()}setCompact(t){this.o.compact=t,this.ty=t?this.skin.glimpse:this.skin.ty}layoutKey(t,e,s,n=0){let o=this.fitInline()?this.frameW(s):0;return`${this.rev}|${t}|${ds}|${e}|${s}|${n}|${o}`}lay(t,e,s,n=0){this.key=this.layoutKey(t,e,s,n),this.st.layout=t,this.st.stack=s,this.st.cols=n,this.setCompact(e),this.render()}margin(t=this.o.compact,e=this.st.stack){return t?40:e?16:32}sizeOf(t,e,s,n=0){let o=this.layoutKey(t,e,s,n);if(!this.full[o]){if(o!==this.key)this.lay(t,e,s,n);let a=this.margin(e,s);this.full[o]={w:this.G.ext.w+a*2,h:this.G.ext.h+a*2,cols:this.G.colX.length}}return this.full[o]}maxH(){let t=this.canvas,e=t.style.height;t.style.height="100000px";let s=t.getBoundingClientRect().height;return t.style.height=e,s}extentBox(){let t=this.st.story&&this.path(this.st.story),e=t?this.storyBox(t):null;return e?this.union([this.G.ext,e]):this.G.ext}sizeCanvas(t){let e=this.margin();if(t){let r=this.st.shape&&this.inBox?null:this.extentBox(),u=r?r.w+e*2:this.inBox.w*1.06,d=r?r.h+e*2:this.inBox.h*1.06;this.canvas.style.aspectRatio=`${Math.round(u)} / ${Math.round(d)}`,this.canvas.style.height="auto";return}let s=this.G.ext,n=s.w+e*2,o=s.h+e*2;this.canvas.style.aspectRatio="";let a=this.canvas.getBoundingClientRect().width,i=this.o.compact?a/n:Math.max(a/n,0.84),c=this.fitInline()&&(this.st.cols>0||this.st.layout==="tall")?1:1.25;this.canvas.style.height=`${Math.ceil(this.o.fill?this.maxH():this.fitInline()?Math.min(o*i,o*c):Math.min(this.maxH(),o*i,o*1.25))}px`}center(t,e){let s=this.canvas.getBoundingClientRect(),n=s.width/e,o=s.height/e;return{x:t.x+t.w/2-n/2,y:t.y+t.h/2-o/2,w:n,h:o}}home(){let t=this.canvas.getBoundingClientRect();if(!t.width||!t.height||this.o.compact)return this.fitBox();let e=this.st.story&&this.path(this.st.story),s=this.margin(),n=e?this.storyBox(e):null,o=n?this.union([this.G.ext,n]):this.G.ext,a={x:o.x-s,y:o.y-s,w:o.w+s*2,h:o.h+s*2},i=Math.min(1.25,t.width/a.w,t.height/a.h);if(i>=0.84)return this.center(a,i);let c=this.st.layout==="tall",r=this.G.thesis,u=at(this.union([...Object.values(this.G.box),...this.G.frames.map((h)=>h.rect),...r.lines.length?[{x:r.x,y:r.y,w:Math.max(...r.lines.map((h)=>lt(h,this.ty.thesis))),h:r.lines.length*this.ty.thesis.lh}]:[]]),s),d=t.width/a.w>=0.84?a:u,l=c?Math.min(t.width/d.w,Math.max(0.84,t.height/a.h),1.25):0.84,m=t.width/l,f=t.height/l;if(n&&(n.w+s*2>m||n.h+s*2>f))return this.fitAspect(at(n,s));let p=(h,g,x)=>x<g?(g+x)/2:vt(h,g,x),b=a.w<=m?a.x+a.w/2-m/2:p(a.x+a.w/2-m/2,u.x+u.w-m,u.x);return{x:c&&!n?b:p(n?n.x+n.w/2-m/2:a.x,a.x,a.x+a.w-m),y:p(n?n.y+n.h/2-f/2:a.y,a.y,a.y+a.h-f),w:m,h:f}}union(t){let e=Math.min(...t.map((n)=>n.x)),s=Math.min(...t.map((n)=>n.y));return{x:e,y:s,w:Math.max(...t.map((n)=>n.x+n.w))-e,h:Math.max(...t.map((n)=>n.y+n.h))-s}}storyBox(t){let e=[...new Set(t.steps.flatMap((n)=>[n.from,n.to]))].map((n)=>this.G.box[n]).filter(Boolean),s=this.layers.path.getBBox();if(s.width)e.push({x:s.x,y:s.y,w:s.width,h:s.height});return this.union(e)}fitBox(){let t=this.canvas.getBoundingClientRect(),e=this.margin(),s=this.extentBox(),n={x:s.x-e,y:s.y-e,w:s.w+e*2,h:s.h+e*2};if(!t.width||!t.height)return n;let o=Math.min(t.width/n.w,t.height/n.h);if(!this.o.compact)return this.center(n,Math.min(o,1.25));let a=18/this.ty.name.size;if(o>=a)return this.center(n,Math.min(o,1.25));let i=Math.min(1,Math.max(a,t.width/n.w,t.height/n.h)),c=t.width/i,r=t.height/i;return{x:n.w>c?n.x:n.x-(c-n.w)/2,y:n.h>r?n.y:n.y-(r-n.h)/2,w:c,h:r}}fitAspect(t){let e=this.canvas.getBoundingClientRect();if(!e.width||!e.height)return t;let s=e.width/e.height,{x:n,y:o,w:a,h:i}=t;if(a/i>s){let c=a/s;o-=(c-i)/2,i=c}else{let c=i*s;n-=(c-a)/2,a=c}return{x:n,y:o,w:a,h:i}}focusFit(){let t=this.inBox;return this.fitAspect({x:t.x-t.w*0.03,y:t.y-t.h*0.03,w:t.w*1.06,h:t.h*1.06})}focusBox(){let t=this.focusFit(),e=this.canvas.getBoundingClientRect();if(!e.width)return t;let s=e.width/t.w*this.inK;if(s>=0.84)return t;let n=s/0.84,o=t.w*n,a=t.h*n,i=this.inBox,c=i.y-i.h*0.03;return{x:this.inAnchor.x,y:this.inAnchor.y-c<a*0.75?c:vt(this.inAnchor.y-a*0.42,c,i.y+i.h*1.03-a),w:o,h:a}}setVB(t){if(this.st.vb=t,this.svg.setAttribute("viewBox",`${t.x} ${t.y} ${t.w} ${t.h}`),!this.G)return;let e=this.canvas.getBoundingClientRect().width;if(e)this.dots.setAttribute("patternTransform",`scale(${Math.min(1,0.84*t.w/e)})`);let s=this.st.shape&&this.inBox?this.inBox:this.G.ext,n={fl:s.x<t.x-4,ft:s.y<t.y-4,fr:s.x+s.w>t.x+t.w+4,fb:s.y+s.h>t.y+t.h+4};for(let[o,a]of Object.entries(n))this.svg.style.setProperty(`--${o}`,a?o==="fl"||o==="fr"?"44px":"32px":"0px");this.root.classList.toggle("cut",Object.values(n).some(Boolean))}animateTo(t,e){if(cancelAnimationFrame(this.anim),this.root.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches){this.setVB(t);return}let s={...this.st.vb},n=performance.now(),o=e||520,a=(c)=>c<0.5?4*c*c*c:1-Math.pow(-2*c+2,3)/2,i=(c)=>{let r=Math.min(1,(c-n)/o),u=a(r);if(this.setVB({x:s.x+(t.x-s.x)*u,y:s.y+(t.y-s.y)*u,w:s.w+(t.w-s.w)*u,h:s.h+(t.h-s.h)*u}),r<1)this.anim=requestAnimationFrame(i)};this.anim=requestAnimationFrame(i)}interactions(){let t=this.svg,e=new Map,s=null,n=(i,c)=>{let r=this.canvas.getBoundingClientRect(),u=this.st.vb;return[u.x+(i-r.left)/r.width*u.w,u.y+(c-r.top)/r.height*u.h]};t.addEventListener("pointerdown",(i)=>{if(!this.st.vb||this.o.compact)return;e.set(i.pointerId,[i.clientX,i.clientY]),this.dragMoved=!1,s={vb:{...this.st.vb},pts:new Map(e)}}),t.addEventListener("pointermove",(i)=>{if(!e.has(i.pointerId)||!s)return;e.set(i.pointerId,[i.clientX,i.clientY]);let c=this.canvas.getBoundingClientRect(),r=s.vb.w/c.width;if(e.size===1){let[u,d]=s.pts.get(i.pointerId)||[i.clientX,i.clientY],l=i.clientX-u,m=i.clientY-d;if(Math.hypot(l,m)>5){if(this.dragMoved=!0,t.classList.add("dragging"),!t.hasPointerCapture(i.pointerId))t.setPointerCapture(i.pointerId)}if(this.dragMoved)cancelAnimationFrame(this.anim),this.setVB({...s.vb,x:s.vb.x-l*r,y:s.vb.y-m*r})}else if(e.size===2&&s.pts.size===2){let[u,d]=[...e.values()],[l,m]=[...s.pts.values()],f=Math.hypot(l[0]-m[0],l[1]-m[1])/Math.max(Math.hypot(u[0]-d[0],u[1]-d[1]),1),p=(l[0]+m[0])/2,b=(l[1]+m[1])/2,h=s.vb.x+(p-c.left)*r,g=s.vb.y+(b-c.top)*r;this.dragMoved=!0,this.setVB({x:h-(h-s.vb.x)*f,y:g-(g-s.vb.y)*f,w:s.vb.w*f,h:s.vb.h*f})}});let o=(i)=>{e.delete(i.pointerId),t.classList.remove("dragging"),s=e.size?{vb:{...this.st.vb},pts:new Map(e)}:null,setTimeout(()=>{if(!e.size)this.dragMoved=!1},0)};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("wheel",(i)=>{if(!this.st.vb||this.o.compact||!(this.o.dialog||i.ctrlKey||i.metaKey))return;i.preventDefault(),cancelAnimationFrame(this.anim);let c=Math.exp(i.deltaY*(i.ctrlKey?0.01:0.0016)),[r,u]=n(i.clientX,i.clientY),d=this.st.vb;this.setVB({x:r-(r-d.x)*c,y:u-(u-d.y)*c,w:d.w*c,h:d.h*c}),this.zoomed(r,u)},{passive:!1}),t.addEventListener("click",()=>{if(this.dragMoved)return;if(this.o.compact)this.o.onOpen(this.want||{});else if(this.st.shape)this.unfocus();else if(this.st.sel)this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit()});let a=(i)=>{let c=this.st.vb,r=c.x+c.w/2,u=c.y+c.h/2;this.animateTo({x:r-c.w*i/2,y:u-c.h*i/2,w:c.w*i,h:c.h*i},260)};if(this.root.querySelector(".smap-tools").addEventListener("click",(i)=>{let c=i.target.closest("button")&&i.target.closest("button").dataset.z;if(c==="open"){this.o.onOpen(this.view());return}if(c==="close"){this.o.onClose();return}if(!c||!this.st.vb)return;if(c==="fit")this.animateTo(this.st.shape&&this.inBox?this.focusFit():this.fitBox());else a(c==="in"?0.7:1.4285714285714286)}),!this.o.dialog)this.root.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&this.escape())i.preventDefault(),i.stopPropagation()})}zoomed(t,e){if(!this.G)return;let s=this.fitBox().w/this.st.vb.w;if(!this.st.shape&&s>=2.2){let n=Object.entries(this.G.box).find(([o,a])=>this.openable(o)&&t>=a.x&&t<=a.x+a.w&&e>=a.y&&e<=a.y+a.h);if(n)this.focus(n[0],null),this.emit()}else if(this.st.shape&&this.inBox&&this.st.vb.w>this.focusBox().w*2.4)this.unfocus()}emit(){if(this.o.onState)this.o.onState(this.view())}clearView(){this.st.story=null,this.st.shape=null,this.st.part=null,this.st.sel=null,this.st.step=null}pickShape(t){if(this.o.compact){this.o.onOpen({block:t});return}if(!this.openable(t)){this.st.sel=this.st.sel===t?null:t,this.applyFocus(),this.renderReadout(),this.emit();return}this.focus(t,null),this.emit()}pickPart(t){this.focus(this.blockOf[t],t),this.emit()}goTo(t){if(this.openable(t)){this.focus(t,null),this.emit();return}this.unfocus(),this.st.sel=t,this.applyFocus(),this.renderReadout(),this.emit()}pickStep(t,e){if(this.o.compact){this.o.onOpen({story:e||void 0});return}this.st.step=t,this.hot(t),this.renderReadout()}focus(t,e){let s=this.st.shape;if(this.st.shape=t,this.st.part=e,this.st.sel=null,s!==t&&this.layers)this.drawInside();if(this.applyFocus(),this.renderCrumbs(),this.renderReadout(),s!==t&&this.G&&this.inBox)this.animateTo(this.focusBox());else if(this.G)this.setVB(this.st.vb)}unfocus(){let t=this.st.shape;if(this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs(),this.renderReadout(),this.G)this.animateTo(this.home());if(t)this.emit()}escape(){if(!this.B||this.o.compact)return!1;if(this.st.part)return this.focus(this.st.shape,null),this.emit(),!0;if(this.st.shape)return this.unfocus(),!0;if(this.st.sel)return this.st.sel=null,this.applyFocus(),this.renderReadout(),this.emit(),!0;if(this.st.story)return this.setStory(null),!0;return!1}show(t){if(!this.B||this.o.compact)return;let e=t.story&&this.path(t.story)?t.story:null;if(e!==this.st.story)this.setStory(e,!0);let s=t.part&&this.items[t.part]&&this.openable(this.blockOf[t.part])?t.part:null,n=s?this.blockOf[s]:t.block&&this.openable(t.block)?t.block:null;if(n&&(n!==this.st.shape||s!==this.st.part))this.focus(n,s);else if(!n&&this.st.shape)this.unfocus();let o=!n&&t.block&&this.K[t.block]?t.block:null;if(o!==this.st.sel)this.st.sel=o,this.applyFocus(),this.renderReadout()}setStory(t,e){if(this.st.story=t,this.st.step=null,this.renderChips(),this.layers){if(this.drawPath(),this.st.shape)this.drawInside()}if(this.applyFocus(),this.renderReadout(),this.layers&&!this.st.shape)this.animateTo(this.home());if(!e)this.emit()}renderChips(){let t=this.root.querySelector(".smap-chips"),e=this.root.querySelector(".smap-glimpse"),s=this.B.paths.map((o)=>({id:o.id,label:o.label,tone:this.pathTone(o),title:o.title})),n=(o,a)=>`<button type="button" class="smap-chip${o.tone?` ${o.tone}`:""}" data-s="${ht(o.id||"")}"${a==null?"":` aria-pressed="${a}"`}${o.title?` title="${ht(o.title)}"`:""}>${ht(o.label)}</button>`;t.hidden=!s.length,t.innerHTML=[{id:null,label:"Whole system"},...s].map((o)=>n(o,String((o.id||null)===this.st.story))).join(""),e.innerHTML=`<button type="button" class="smap-open">Open the map</button>${s.map((o)=>n(o)).join("")}`,t.querySelectorAll("button").forEach((o)=>o.addEventListener("click",()=>{if(this.st.shape)this.st.shape=null,this.st.part=null,this.applyFocus(),this.renderCrumbs();this.setStory(o.dataset.s||null)})),e.querySelector(".smap-open").addEventListener("click",()=>this.o.onOpen(this.want||{})),e.querySelectorAll(".smap-chip").forEach((o)=>o.addEventListener("click",()=>this.o.onOpen({story:o.dataset.s})))}renderCrumbs(){let t=this.root.querySelector(".smap-crumbs"),e=this.o.nav,s=e?e.trail():[];if(this.root.classList.toggle("leveled",s.length>0),!this.st.shape&&!s.length){t.replaceChildren();return}let n=ht(e?e.here():"Whole system"),o=s.map((a,i)=>`<button type="button" data-up="${i}">${ht(a)}</button>`);if(!this.st.shape)o.push(`<b>${n}</b>`);else{let a=ht(this.K[this.st.shape].name);if(o.push(`<button type="button" data-c="all">${n}</button>`,this.st.part?`<button type="button" data-c="shape">${a}</button>`:`<b>${a}</b>`),this.st.part)o.push(`<b>${ht(this.labelOf(this.st.part))}</b>`)}t.innerHTML=o.join(" › "),t.querySelectorAll("button").forEach((a)=>a.addEventListener("click",()=>{if(a.dataset.up)e.up(Number(a.dataset.up));else if(a.dataset.c==="all")this.unfocus();else this.focus(this.st.shape,null),this.emit()}))}renderReadout(){let t=this.st.story&&this.path(this.st.story),e=(u)=>`<ol>${u.map((d,l)=>`<li class="${d.risk?"risk":d.stop?"stop":""}"><span class="n">${l+1}</span>${ht(d.say)}${d.waitsFor?` (waits for step ${d.waitsFor})`:""}</li>`).join("")}</ol>`,s=this.st.part||this.st.shape||this.st.sel,n;if(s){let u=this.st.part?this.shapeOf(s):null,d=this.st.part?this.labelOf(s):this.K[s].name,l=this.st.part?u?u.role:"":this.K[s].role,m=this.st.part?this.items[s].what:this.K[s].what;n=`<b>${ht(d)}</b>${l?` · ${ht(l)}`:""}${m?`. ${ht(m)}`:""}`;let f=this.o.nav&&this.o.nav.deeper(s);if(f)n+=` <button type="button" class="smap-deeper" data-down="${ht(s)}">${ht(f)} ›</button>`}else if(t)n=`<b>${ht(t.title)}</b> ${e(t.steps)}`;else n=`<span class="smap-hint"><span class="click">${this.B.blocks.some((d)=>d.open)?"Click a box to look inside":"Click a box to read about it"}</span><span class="pan">Drag to see the rest</span></span>`;let o=this.B.spine.steps,a=!s&&t?t.id:null,i=(u)=>u.label&&u.title&&u.label!==u.title?`${u.label}: ${u.title}`:u.title||u.label,c=this.B.paths.filter((u)=>u.steps.length&&u.id!==a).map((u)=>`<div class="smap-storyline" data-story="${ht(u.id)}">${u.tone?`<span class="smap-story-dot ${ht(u.tone)}"></span>`:""}<b>${ht(i(u))}</b> ${e(u.steps)}</div>`).join("");this.readout.innerHTML=`${n}${o.length?`<div class="smap-pathline"><b>${ht(this.B.spine.title)}</b> ${e(o)}</div>`:""}${c}`;let r=this.readout.querySelector(".smap-deeper");if(r)r.addEventListener("click",()=>this.o.nav.down(r.dataset.down))}async reset(){if(this.clearView(),this.want=null,this.layers)this.drawPath(),this.drawInside(),this.applyFocus();this.refresh(),await ae(2)}clashes(t){let e=this.svg,s=e.viewBox.baseVal,n=e.getBoundingClientRect().width/s.width,o=t?".inside-art":".overview",a=(b)=>[...e.querySelectorAll(b.split(",").map((h)=>`${o} ${h.trim()}`).join(", "))],i=(b,h)=>{let g=b.getBoundingClientRect();return{x:g.x+h,y:g.y+h,w:g.width-2*h,h:g.height-2*h}},c=(b,h)=>b.w>0&&b.h>0&&h.w>0&&h.h>0&&b.x<h.x+h.w&&h.x<b.x+b.w&&b.y<h.y+h.h&&h.y<b.y+b.h,r=(b)=>Number(b.getAttribute("font-size"))*b.getScreenCTM().a,u=(b)=>Math.min(99,...a(b).filter((h)=>h.textContent.trim()).map(r)),d=t?[...a(".part > rect.paper, .part > rect.paper2").map((b)=>[`part "${this.labelOf(b.parentNode.dataset.part)}"`,i(b,1)]),...a(".ghostcard > rect.paper, .sibcard > rect.paper").map((b)=>[b.parentNode.getAttribute("aria-label"),i(b,1)]),...a(".in-title text, .in-tag").map((b)=>["the title",i(b,1)])]:[...a(".block").map((b)=>{let h=b.querySelector("rect.hit").getBoundingClientRect(),g=12*n;return[`block "${this.nameOf(b.dataset.block)}"`,{x:h.x+g,y:h.y+g,w:h.width-2*g,h:h.height-2*g}]}),...a(".thesis text, .lanes text").map((b)=>[`the title "${b.textContent.slice(0,24)}"`,i(b,1)])];for(let b of a(".bd, .bub"))d.push([b.classList.contains("bd")?"a badge":"a question badge",i(b,1)]);let l=t?".elab, .note":".lab:not(.gone), .spine:not(.gone) > .step, .spine:not(.gone) .ack-lab, .pathlayer > .step, .note, .frame",m=[];for(let b of a(".note"))m.push({el:b,r:i(b,4),say:b.textContent.slice(0,32)});for(let b of a(t?".elab text":".lab:not(.gone) text, .spine:not(.gone) > .step text, .spine:not(.gone) .ack-lab text, .pathlayer > .step text, .frame text")){if(!b.textContent.trim())continue;m.push({el:b.closest(l.split(",").map((h)=>`${o} ${h.trim()}`).join(", ")),r:i(b,1),say:b.textContent.slice(0,32)})}let f=[];m.forEach((b,h)=>{for(let[g,x]of d)if(c(b.r,x))f.push(`label "${b.say}" overlaps ${g}`);for(let g=h+1;g<m.length;g++)if(m[g].el!==b.el&&c(b.r,m[g].r))f.push(`labels "${b.say}" and "${m[g].say}" overlap`)});let p=t?{note:u(".note text"),part:u(".part > text"),edge:u(".elab text:not(.t-paper)")}:{note:u(".note text"),step:u(".spine > .step text:not(.t-paper), .lab:not(.gone) .step text:not(.t-paper)"),block:u(".block > text")};return{clash:[...new Set(f)],font:p,scale:n}}covers(){let t=this.svg,e=[...t.querySelectorAll("*")],s=new Map(e.map((f,p)=>[f,p])),n=(f)=>{for(let p=f;p&&p!==t;p=p.parentNode){let b=getComputedStyle(p);if(b.display==="none"||b.visibility==="hidden"||Number(b.opacity)<0.35)return!1}return!0},o=(f)=>{if(!f.startsWith("rgb"))return 0;let p=f.slice(f.indexOf("(")+1,f.indexOf(")")).split(",").map(Number);return p.length===4?p[3]:1},a=(f)=>{let p=f.getBoundingClientRect();return{x:p.x,y:p.y,w:p.width,h:p.height}},i=(f,p)=>Math.max(0,Math.min(f.x+f.w,p.x+p.w)-Math.max(f.x,p.x))*Math.max(0,Math.min(f.y+f.h,p.y+p.h)-Math.max(f.y,p.y)),c=a(t),r=(f)=>f.closest("g.note, g.bd, g.bub, g.part, g.block, g.ghostcard, g.sibcard, g.frame, g.lab, g.ack, g.step, g.elab, g.in-title, g.thesis, g.lanes")||f.parentNode,u=e.filter((f)=>f.tagName==="text"&&f.textContent.trim()&&n(f)).map((f)=>({t:f,r:a(f),i:s.get(f),u:r(f)})).filter((f)=>f.r.w>1&&i(f.r,c)>0),d=e.filter((f)=>["rect","path","circle","ellipse","polygon","line","polyline"].includes(f.tagName)&&n(f)).map((f)=>{let p=getComputedStyle(f);return{e:f,r:a(f),i:s.get(f),fill:p.fill!=="none"&&!p.fill.startsWith("url(")&&o(p.fill)*Number(p.fillOpacity)>=0.6,stroke:p.stroke!=="none"&&o(p.stroke)*Number(p.strokeOpacity)>=0.3&&parseFloat(p.strokeWidth)>0.4}}).filter((f)=>f.fill||f.stroke),l=[];for(let f of u)for(let p of d){if(p.i<=f.i||f.u.contains(p.e))continue;let b=i(f.r,p.r);if(!b)continue;let h=f.t.textContent.slice(0,32);if(p.fill){if(b>6&&b/(f.r.w*f.r.h)>0.04)l.push(`a shape is drawn over "${h}"`);continue}let g=p.e.getScreenCTM().inverse(),x=0;for(let L=f.r.y+2;L<f.r.y+f.r.h-1;L+=2.5)for(let E=f.r.x+1;E<f.r.x+f.r.w-1;E+=2.5)if(p.e.isPointInStroke(new DOMPoint(E,L).matrixTransform(g)))x++;if(x>=3)l.push(`a line is drawn through "${h}"`)}let m=[...t.querySelectorAll(".note")].filter(n).map((f)=>[f.textContent.slice(0,32),a(f)]);for(let f of t.querySelectorAll(".link path, .step path, .edge path")){if(!n(f)||getComputedStyle(f).fill!=="none")continue;let p=f.getTotalLength(),b=f.getScreenCTM();for(let[h,g]of m){let x=0;for(let L=0;L<=p;L+=4){let E=f.getPointAtLength(L).matrixTransform(b);if(E.x>g.x+2&&E.x<g.x+g.w-2&&E.y>g.y+2&&E.y<g.y+g.h-2)x++}if(x>=3)l.push(`an arrow runs under the sticky note "${h}"`)}}return[...new Set(l)]}brokenNames(){return[...this.svg.querySelectorAll(".overview .block")].map((t)=>[t.dataset.block,[...t.querySelector(":scope > text").querySelectorAll("tspan")].map((e)=>e.textContent).join(" ")]).filter(([t,e])=>e!==yn(this.K[t].name)).map(([t,e])=>`block "${this.K[t].name}" is drawn as "${e}", a word broken across lines`)}doubled(){let t=[...this.svg.querySelectorAll(".overview .loose")].filter((s)=>s.getClientRects().length&&!s.closest(".gone")).map((s)=>{let n=s.querySelector("path"),o=n.getTotalLength(),a=[];for(let i=0;i<=o;i+=3)a.push(n.getPointAtLength(i));return{n:Number(s.closest(".step").dataset.step)+1,pts:a}}),e=[];return t.forEach((s,n)=>{for(let o of t.slice(n+1))if(s.pts.filter((i)=>o.pts.some((c)=>Math.hypot(i.x-c.x,i.y-c.y)<5)).length>s.pts.length*0.3)e.push(`steps ${Math.min(s.n,o.n)} and ${Math.max(s.n,o.n)} draw on one line`)}),e}farWaits(){return[...this.svg.querySelectorAll(".overview .ack")].filter((t)=>t.getClientRects().length&&!t.closest(".gone")&&t.querySelector(".ack-lab")).flatMap((t)=>{let e=t.querySelector("rect.paper").getBBox(),s=t.querySelector(".ack-lab").getBBox(),n=Math.hypot(Math.max(0,e.x-s.x-s.width,s.x-e.x-e.width),Math.max(0,e.y-s.y-s.height,s.y-e.y-e.height));return n>16?[`the caption "${t.querySelector(".ack-lab").textContent}" sits ${Math.round(n)} px from its barrier`]:[]})}cutLeads(){let t=(o)=>o.getClientRects().length&&!o.closest(".gone"),e=[...this.svg.querySelectorAll(".overview text")].filter((o)=>o.textContent.trim()&&t(o)).map((o)=>[o,at(this.boxOf(o),-1)]),s=[...this.svg.querySelectorAll(".overview .block")].map((o)=>[o,at(this.boxOf(o.querySelector("rect.hit")),-10)]),n=[];for(let o of this.svg.querySelectorAll(".overview .lead")){if(!t(o))continue;let a=o.parentNode,i=o.querySelector("path"),c=i.getTotalLength(),r=[];for(let l=0;l<=c;l+=2)r.push(i.getPointAtLength(l));let u=a.textContent.trim().slice(0,32),d=(l)=>r.filter((m)=>m.x>l.x&&m.x<l.x+l.w&&m.y>l.y&&m.y<l.y+l.h).length>=2;for(let[l,m]of s)if(d(m))n.push(`the leader to "${u}" runs through block "${this.nameOf(l.dataset.block)}"`);for(let[l,m]of e)if(!a.contains(l)&&!l.closest(".block")&&d(m))n.push(`the leader to "${u}" runs through "${l.textContent.trim().slice(0,32)}"`)}return[...new Set(n)]}orphans(){let t=this.svg.querySelector(".inside-art"),e=new Set([...t.querySelectorAll(".edge")].flatMap((s)=>[s.dataset.a,s.dataset.b]));return[...t.querySelectorAll(".part:not(.contents)")].map((s)=>s.dataset.part).filter((s)=>!e.has(s))}offScreen(){let t=this.canvas.getBoundingClientRect(),e=this.st.layout==="tall",s=[],n=(a)=>a.left<t.left-2||a.right>t.right+2||!e&&(a.top<t.top-2||a.bottom>t.bottom+2);for(let a of this.svg.querySelectorAll(".overview .block"))if(n(a.getBoundingClientRect()))s.push(`block "${this.nameOf(a.dataset.block)}" is off screen when the map opens`);for(let a of this.svg.querySelectorAll(".overview > g > .frame"))if(n(a.getBoundingClientRect()))s.push(`group "${this.F[a.dataset.frame].label}" is off screen when the map opens`);let o=this.svg.querySelector(".overview .thesis");if(o&&n(o.getBoundingClientRect()))s.push(`the title "${this.B.thesis.slice(0,32)}" is cut off when the map opens`);if(this.st.story&&n(this.layers.path.getBoundingClientRect()))s.push(`story "${this.st.story}" is not fully in view when the map opens`);return[...new Set(s)]}check(t,e){let s=[],n=(i,c)=>s.push({view:t,rule:i,text:c}),o=!!this.st.shape,a=this.clashes(o);for(let i of a.clash)n("overlap",i);for(let i of this.covers())n("cover",i);if(e.home){let i=this.skin.least,c=o?{note:i.note,part:i.part,edge:i.edge}:this.o.compact?{block:i.glimpse}:{note:i.note,step:i.step,block:i.block};for(let[r,u]of Object.entries(c))if(a.font[r]<u)n("font",`${r} text renders at ${a.font[r].toFixed(1)} px, want at least ${u}`)}if(o)for(let i of this.orphans())n("orphan",`part "${this.labelOf(i)}" has no arrow to anything inside the view`);else{for(let i of this.brokenNames())n("name",i);for(let i of this.doubled())n("overlap",i);for(let i of this.cutLeads())n("cover",i);for(let i of this.farWaits())n("caption",i)}if(e.fit&&!o)for(let i of this.offScreen())n("fit",i);return s}async walk(t){let e=[],s=async(n,o,a)=>{o(),await ae(2),e.push(...this.check(`${t}${n}`,a))};await s("fit",()=>this.setVB(this.st.shape&&this.inBox?this.focusFit():this.fitBox()),{});for(let n of this.B.paths)await s(`story ${n.id}`,()=>this.show({story:n.id}),{});for(let n of this.B.blocks.filter((o)=>o.open))await s(`block ${n.id}`,()=>this.show({block:n.id}),{home:!0}),await s(`block ${n.id} fit`,()=>this.setVB(this.focusFit()),{});return this.show({}),await ae(2),e}destroy(){this.gone=!0,Pe.delete(this),this.ro.disconnect(),clearTimeout(this.rz),cancelAnimationFrame(this.anim),this.root.remove()}}function hs(t,e,s){if(Rn(t),s.font!==!1&&s.skin!=="clean")Tn();let n=null,o=null,a=null,i=null,c=null,r=[],u,d=new Promise((g)=>{u=g}),l=(g)=>{if(s.onState)s.onState(g)},m=()=>{if(a&&a.open)a.close()},f=async(g)=>{if(!a)a=document.createElement("dialog"),a.className="smap-dialog",a.addEventListener("cancel",(x)=>{if(x.preventDefault(),!o.escape())m()}),t.append(a);if(a.setAttribute("aria-label",i.thesis),!a.open)a.showModal();if(!o)o=new We(a,i,{rough:s.rough,skin:s.skin,nav:s.nav,dialog:!0,state:g,onState:(x)=>{if(n.mode)n.want=x;l(x)},onOpen:()=>{},onClose:m});else o.refresh(),o.show(g);return await o.ready,o},p=(g,x)=>{let L=JSON.stringify(g);if(L===c){if(x)h.show(x);return}if(c=L,r=De(g,{derived:s.derived}),r.length){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();n=null,o=null,a=null,t.innerHTML=`<div class="smap"><div class="smap-problems" role="alert"><b>This system map has ${r.length===1?"a problem":`${r.length} problems`} to fix</b><ul>${r.map((E)=>`<li>${ht(E)}</li>`).join("")}</ul></div></div>`,u();return}if(i=Bn(g),!n)t.replaceChildren(),n=new We(t,i,{rough:s.rough,skin:s.skin,nav:s.nav,fill:s.fill,compact:s.compact,dialog:!1,state:s.state&&Object.values(s.state).some(Boolean)?s.state:null,onState:l,onOpen:(E)=>{f(E)},onClose:m}),n.ready.then(u);else n.setModel(i,x);if(o)o.setModel(i,x)},h={get problems(){return r},ready:d,update:p,show(g){if(a&&a.open)o.show(g);else if(n)n.show(g)},async reset(){if(m(),n)await n.reset()},audit:async(g={})=>{if(await d,r.length)return r.map((E)=>({view:"home",rule:"valid",text:E}));let x=n;x.root.classList.add("still"),await ae(2);let L=x.check("home",{home:!0,fit:!0});if(g.all){if(!x.o.compact)L.push(...await x.walk(""));else{let E=await f({});E.root.classList.add("still"),await E.reset(),L.push(...E.check("dialog home",{home:!0,fit:E.st.layout==="tall"}),...await E.walk("dialog ")),E.root.classList.remove("still"),m()}if(await x.reset(),fe=!0,x.refresh(),await ae(2),x.o.compact)L.push({view:"print",rule:"print",text:"the map prints as its names-only glimpse, without its step labels"});else L.push(...x.check("print",{}));fe=!1,x.refresh(),await ae(2)}return x.root.classList.remove("still"),L},destroy(){if(n)n.destroy();if(o)o.destroy();if(a)a.remove();t.replaceChildren(),delete t.smap,delete t.dataset.smap}};return t.dataset.smap="",t.smap=h,p(e),h}var ps=new Set(["actor","app","service","worker","store","log","external","artifact","doc"]),us=new Set(["api","relay","gate","router","guard","queue","pool","log","recovery","handoff","watcher","keys","budget","timer","uploader","codec","compactor","sweeper","cache","ui","tool","docs","sdk","module","store"]),fs=new Set(["memory","disk","bucket","keys","pages"]),ms=new Set(["sync","async","copy","control"]),On=new Set(["live","planned","retired"]),zn=new Set(["zone","machine","process"]),Re=new Set(["store","log"]),jn={actor:"ui",app:"ui",service:"module",worker:"module",store:"store",log:"log",external:"sdk",artifact:"module",doc:"docs"};var _t=(t)=>t.nodes||[];function Ne(t){let e={},s={},n={},o=(i,c,r)=>{for(let u of i)e[u.id]=u,s[u.id]=c,n[u.id]=r,o(_t(u),u.id,r+1)};return o(t.nodes||[],null,1),{node:e,parent:s,depth:n,chain:(i)=>{let c=[];for(let r=i;r!=null;r=s[r])c.unshift(r);return c}}}function Hn(t){if(!t||typeof t!=="object")return["an architecture doc is a JSON object"];let e=[];if(t.arch!==1)e.push('"arch" must be 1, the format version');for(let d of["name","title"])if(typeof t[d]!=="string"||!t[d].trim())e.push(`"${d}" is required`);if(!Array.isArray(t.nodes)||!t.nodes.length)return e.push('"nodes" needs at least one node'),e;let s={},n=(d,l)=>{if(typeof d!=="string"||!/^[a-z][a-z0-9-]{0,39}$/.test(d))e.push(`${l}: id "${d}" must start with a letter and use only lowercase letters, digits and dashes, 40 at most`);else if(s[d])e.push(`id "${d}" is used by a ${s[d]} and a ${l}; ids are unique across the doc`);else s[d]=l};for(let d of t.groups||[])n(d.id,"group");let o=(d)=>{for(let l of d){n(l.id,"node");let m=`node "${l.id}"`;if(!l.name)e.push(`${m}: "name" is required`);if(!l.role)e.push(`${m}: "role" is required`);if(!ps.has(l.kind))e.push(`${m}: "kind" is "${l.kind}", not one of ${[...ps].join(", ")}`);if(l.shape!=null&&!us.has(l.shape))e.push(`${m}: "shape" is "${l.shape}", not one of ${[...us].join(", ")}`);if(l.status!=null&&!On.has(l.status))e.push(`${m}: "status" is "${l.status}", not live, planned or retired`);if(Re.has(l.kind)&&!fs.has(l.medium))e.push(`${m}: a ${l.kind} node needs "medium", one of ${[...fs].join(", ")}`);if(!Re.has(l.kind)){for(let f of["medium","tag","holds"])if(l[f]!=null)e.push(`${m}: only store and log nodes take "${f}"`)}if(l.shape==="store"&&!Re.has(l.kind))e.push(`${m}: the store shape belongs to store and log nodes`);o(_t(l))}};o(t.nodes);for(let d of t.stories||[])n(d.id,"story");let{node:a}=Ne(t),i=Object.fromEntries((t.groups||[]).map((d)=>[d.id,d]));for(let d of t.groups||[]){if(!zn.has(d.kind||"zone"))e.push(`group "${d.id}": "kind" is "${d.kind}", not zone, machine or process`);if((d.kind||"zone")==="process"&&(!i[d.in]||i[d.in].kind!=="machine"))e.push(`group "${d.id}": a process group needs "in" naming a machine group`);if((d.kind||"zone")!=="process"&&d.in!=null)e.push(`group "${d.id}": only a process group takes "in"`)}for(let d of Object.values(a))if(d.group!=null&&!i[d.group])e.push(`node "${d.id}": "group" names "${d.group}", which is not a group`);let c=(d,l)=>{if(!a[l])e.push(`${d} names "${l}", which is not a node`)};(t.edges||[]).forEach((d,l)=>{if(c(`edge ${l+1} "from"`,d.from),c(`edge ${l+1} "to"`,d.to),d.from===d.to)e.push(`edge ${l+1} joins "${d.from}" to itself`);if(d.kind!=null&&!ms.has(d.kind))e.push(`edge ${l+1}: "kind" is "${d.kind}", not one of ${[...ms].join(", ")}`)});let r=(d,l)=>l.forEach((m,f)=>{if(c(`${d} step ${f+1} "from"`,m.from),c(`${d} step ${f+1} "to"`,m.to),!m.say)e.push(`${d} step ${f+1}: "say" is required`)});if(t.path){if(!t.path.title)e.push('path: "title" is required');r("path",t.path.steps||[]),(t.path.steps||[]).forEach((d,l)=>{if(d.waitsFor!=null&&!(Number.isInteger(d.waitsFor)&&d.waitsFor>=1&&d.waitsFor<=l))e.push(`path step ${l+1}: "waitsFor" is ${d.waitsFor}, which is not an earlier step`)})}let u=new Set;for(let d of t.stories||[]){if(!d.label)e.push(`story "${d.id}": "label" is required`);else if(u.has(d.label))e.push(`story label "${d.label}" is used twice`);if(u.add(d.label),d.tone!=null&&!["ok","fail","pending"].includes(d.tone))e.push(`story "${d.id}": "tone" is "${d.tone}", not ok, fail or pending`);r(`story "${d.id}"`,d.steps||[]),(d.steps||[]).forEach((l,m)=>{if(l.mark!=null&&!["risk","stop"].includes(l.mark))e.push(`story "${d.id}" step ${m+1}: "mark" is "${l.mark}", not risk or stop`);if(l.waitsFor!=null)e.push(`story "${d.id}" step ${m+1}: "waitsFor" belongs only on the path`)})}if((t.notes||[]).forEach((d,l)=>{if(d.on==null===(d.edge==null))e.push(`note ${l+1}: give "on" (a node) or "edge" (its from and to), exactly one`);if(d.on!=null)c(`note ${l+1} "on"`,d.on);if(d.edge!=null&&!(t.edges||[]).some((m)=>m.from===d.edge.from&&m.to===d.edge.to||m.from===d.edge.to&&m.to===d.edge.from))e.push(`note ${l+1}: no edge joins "${d.edge.from}" and "${d.edge.to}"`)}),t.start&&t.start.node!=null)c('start "node"',t.start.node);if(t.start&&t.start.story!=null&&!(t.stories||[]).some((d)=>d.id===t.start.story))e.push(`start "story" names "${t.start.story}", which is not a story`);return e}function Fe(t,e){let s=Ne(t),n=e==null?t.nodes:_t(s.node[e]),o=e==null?[]:s.chain(e),a={},i={};for(let y of n){a[y.id]=y.id,i[y.id]=y.id;for(let w of _t(y))a[w.id]=w.id,i[w.id]=y.id}let c={},r=(y)=>{if(Object.hasOwn(a,y))return[a[y],!1];let w=s.chain(y);if(o.every((C,A)=>w[A]===C))return[w.length>o.length+1?a[w[o.length+1]]:null,!1];let $=0;while($<w.length&&w[$]===o[$])$+=1;return[$===w.length?null:w[$],!0]},u=(y,w)=>{let[$,C]=r(y),[A,I]=r(w);if($==null||A==null||C&&I)return null;for(let[j,D]of[[$,C],[A,I]])if(D)c[j]=!0,i[j]=j;if(i[$]===i[A]&&$===i[$]!==(A===i[A]))$=$===i[$]?A:$,A=$;return[$,A]},d=[],l=new Set;for(let y of t.edges||[]){let w=u(y.from,y.to);if(!w||w[0]===w[1])continue;let $=y.kind||"sync",C=`${w[0]}|${w[1]}|${$}`;if(l.has(C))continue;l.add(C),d.push({from:w[0],to:w[1],...y.label?{label:y.label}:{},style:$})}let m=(y,w)=>{let $=[],C=[],A=null;return y.forEach((I)=>{let j=u(I.from,I.to);if(!j){A=null,C.push(null);return}let D=i[j[0]]===i[j[1]]?i[j[0]]:null;if(D&&A&&A.box===D){A.n+=1,Object.assign(A.step,{from:D,to:D,say:`${A.say} (and ${A.n-1} more)`}),C.push($.length);return}let K={from:j[0],to:j[1],say:I.say,...w(I)};$.push(K),C.push($.length),A=D?{box:D,step:K,say:I.say,n:1}:null}),{out:$,at:C}},f=t.path&&m(t.path.steps||[],()=>({}));if(f)f.out.forEach((y,w)=>{let $=t.path.steps.find((A,I)=>f.at[I]===w+1&&A.waitsFor!=null),C=$&&f.at[$.waitsFor-1];if(C&&C<=w&&i[y.from]!==i[y.to])y.waitsFor=C});let p=(t.stories||[]).map((y)=>({st:y,w:m(y.steps||[],(w)=>w.mark?{mark:w.mark}:{})})).filter((y)=>y.w.out.length),b=(y)=>{let w=_t(y),$={id:y.id,kind:y.kind,name:y.name,role:y.role};if(y.group&&!c[y.id])$.group=y.group;if(Re.has(y.kind)){if($.medium=y.medium,y.tag)$.tag=y.tag;if(y.holds)$.contents=y.holds}for(let C of["about","critical","status","badges","lane"])if(y[C]!=null)$[C]=y[C];if(w.length)$.parts=w.map(h);return $},h=(y)=>{let w=y.shape||jn[y.kind],$={id:y.id,shape:w,name:y.name,role:y.role};if(w==="store"){if($.medium=y.medium,y.tag)$.tag=y.tag}for(let C of["about","status","badges"])if(y[C]!=null)$[C]=y[C];return $},g=(y)=>{let w=s.node[y];return{id:y,kind:"external",name:w.name,role:w.role,...w.about?{about:w.about}:{},...w.status?{status:w.status}:{}}},x=[...n.map(b),...Object.keys(c).map(g)],L=new Set(x.map((y)=>y.group).filter(Boolean));for(let y of t.groups||[])if(L.has(y.id)&&y.kind==="process")L.add(y.in);let E=(t.groups||[]).filter((y)=>L.has(y.id)).map((y)=>({id:y.id,label:y.label,kind:y.kind||"zone",...y.in?{in:y.in}:{}})),B=[];for(let y of t.notes||[]){if(y.on!=null){if(a[y.on]===y.on)B.push({on:y.on,text:y.text});continue}let w=u(y.edge.from,y.edge.to);if(w&&w[0]!==w[1]&&d.some(($)=>$.from===w[0]&&$.to===w[1]||$.from===w[1]&&$.to===w[0]))B.push({link:{from:w[0],to:w[1]},text:y.text})}let R=e==null?null:s.node[e],O={title:R?R.claim||`${R.name}: ${R.role}`:t.title,blocks:x};if(E.length)O.groups=E;if(d.length)O.links=d;if(f&&f.out.length)O.path={title:t.path.title,steps:f.out};if(p.length)O.stories=p.map(({st:y,w})=>({id:y.id,label:y.label,...y.title?{title:y.title}:{},...y.tone?{tone:y.tone}:{},steps:w.out}));if(B.length)O.notes=B;if(t.lanes)O.lanes=t.lanes;return O}var Pn=String.raw`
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
`,Wn=[["sync","Calls and waits","","M2 6 H34"],["async","Hands off","6 4","M2 6 H34"],["copy","Copies data","9 3","M2 6 H34"],["control","Controls or checks","1.5 4","M2 6 H34"]],Dn=()=>`<div class="arch-key" aria-label="Key">${Wn.map(([t,e,s,n])=>`<span data-k="${t}"><svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true"><path d="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"${s?` stroke-dasharray="${s}"`:""}/></svg>${e}</span>`).join("")}<span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#2f5bd8"/><text x="7" y="10.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui">1</text></svg>Main path step</span><span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect x="1" y="1" width="14" height="10" rx="2" fill="#fff4c2" stroke="#e8dca4"/></svg>Note</span></div>`,Fn=(t)=>String(t??"").replace(/[&<>"']/g,(e)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Nn=(t)=>{let e=t.getRootNode(),s=e instanceof ShadowRoot;if((s?e:document).getElementById("arch-css"))return;let n=document.createElement("style");n.id="arch-css",n.textContent=Pn,(s?e:document.head).append(n)};function gs(t,e,s={}){Nn(t);let n=e,o=null,a=[],i=null,c=s.state||{},r=c.focus??null,u=document.createElement("div");u.className="arch",t.replaceChildren(u);let d=(p)=>{if(s.onState)s.onState({...r!=null?{focus:r}:{},...p})},l=(p,b)=>{r=p,i.update(Fe(n,r),b||{}),d(b||{})},m={trail:()=>r==null?[]:[n.name,...o.chain(r).slice(0,-1).map((p)=>o.node[p].name)],here:()=>r==null?n.name:o.node[r].name,up:(p)=>{let b=o.chain(r),h=p===0?null:b[p-1];l(h,{block:b[p]})},deeper:(p)=>{let b=o.node[p];if(!b)return null;let h=r==null?o.depth[p]===1:o.parent[p]===r,g=r==null?o.depth[p]===2:o.parent[o.parent[p]]===r;if(h&&_t(b).some((x)=>_t(x).length))return`Zoom into ${b.name}`;if(g&&_t(b).length)return`Zoom into ${b.name}`;if(!h&&!g)return`Go to ${b.name}`;return null},down:(p)=>{let b=r==null?o.depth[p]===1:o.parent[p]===r,h=r==null?o.depth[p]===2:o.parent[o.parent[p]]===r;if(b)l(p,{});else if(h)l(o.parent[p],{block:p});else l(o.parent[p],{block:p})}},f=()=>{if(a=Hn(n),a.length){if(i)i.destroy(),i=null;u.innerHTML=`<div class="arch-problems" role="alert"><b>This architecture doc has ${a.length===1?"a problem":`${a.length} problems`} to fix</b><ul>${a.map((g)=>`<li>${Fn(g)}</li>`).join("")}</ul></div>`;return}if(o=Ne(n),r!=null&&!o.node[r])r=null;let p=Fe(n,r),b=De(p,{derived:!0});if(b.length)throw Error(`architecture doc "${n.name}" projects to an invalid map: ${b.join("; ")}`);if(i){i.update(p);return}u.innerHTML=`<div class="arch-map"></div>${s.key===!1?"":Dn()}`;let h={story:c.story,block:c.block,part:c.part};if(!s.state&&n.start){if(n.start.story)h.story=n.start.story;if(n.start.node){let g=o.parent[n.start.node];if(r=g==null?null:o.parent[g],h.block=g==null?n.start.node:g,g!=null)h.part=n.start.node}}i=hs(u.querySelector(".arch-map"),Fe(n,r),{skin:"clean",nav:m,derived:!0,fill:s.fill,compact:s.compact,state:h,onState:d})};return f(),{get problems(){return a},get ready(){return i?i.ready:Promise.resolve()},update(p){n=p,f()},show(p){if(!i)return;let b=p.focus??null;if(b!==r)l(b,p);else i.show(p)},destroy(){if(i)i.destroy();t.replaceChildren()}}}var In={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},_n=/(^|\.)slack\.com$/i,Gn=/^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i,bs=/^[a-zA-Z][a-zA-Z0-9+.-]*:/;function k(t){return String(t??"").replace(/[&<>"']/g,(e)=>In[e])}function Tt(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function me(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function xt(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function Ct(t){let e=xt(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}function Gt(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),n=e%60;if(s<60)return n?`${s}m ${n}s`:`${s}m`;let o=Math.floor(s/60),a=s%60;return a?`${o}h ${a}m`:`${o}h`}function yt(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\"'<>]/.test(e)||/\s/.test(e)||e.startsWith("//"))return null;if(e.startsWith("#/"))return e;if(bs.test(e)){try{let s=new URL(e);if(s.protocol==="https:"&&!_n.test(s.hostname))return s.href}catch{return null}return null}if(e.startsWith("./")||e.startsWith("../")||e.startsWith("/")||/^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(e)||/^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(e))return e;return null}function ie(t){if(!t)return null;let e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e)||e.startsWith("//"))return null;if(Gn.test(e))return e;if(bs.test(e)){try{let s=new URL(e);if(s.protocol==="https:"||s.protocol==="http:"||s.protocol==="blob:")return s.href}catch{return null}return null}return e}function ws(t){let e=Math.max(0,Math.floor(t)),s=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60,a=String(o).padStart(2,"0");if(s>0)return`${s}:${String(n).padStart(2,"0")}:${a}`;return`${n}:${a}`}function Jt(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function et(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";if(e==="info")return"info";if(e==="todo"||e==="pending")return"todo";return"plain"}function Ie(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function xs(t,e){let s=Array.from(t.childNodes),n=new Map;for(let i of s){let c=Ie(i);if(c)n.set(c,i)}let o=new Set,a=t.firstChild;for(let i of Array.from(e.childNodes)){let c=Ie(i),r=c?n.get(c)??null:a,d=r!==null&&!o.has(r)&&r.nodeType===i.nodeType&&r.nodeName===i.nodeName&&(Boolean(c)||!Ie(r))?r:i.cloneNode(!0);if(d!==a)t.insertBefore(d,a);if(o.add(d),d.nodeType===3){if(d.textContent!==i.textContent)d.textContent=i.textContent}else if(d.nodeType===1){let l=d,m=i,f=l.tagName==="DETAILS",p=l.tagName==="INPUT"||l.tagName==="TEXTAREA";for(let b of Array.from(l.attributes)){if(f&&b.name==="open")continue;if(p&&(b.name==="value"||b.name==="checked"))continue;if(!m.hasAttribute(b.name))l.removeAttribute(b.name)}for(let b of Array.from(m.attributes)){if(f&&b.name==="open")continue;if(p&&(b.name==="value"||b.name==="checked"))continue;if(l.getAttribute(b.name)!==b.value)l.setAttribute(b.name,b.value)}if(!l.hasAttribute("data-preserve")&&!p)xs(l,m)}a=d.nextSibling}for(let i of s)if(!o.has(i))i.remove()}function ks(t,e){let s=document.createElement("template");s.innerHTML=e,xs(t,s.content)}var qn=`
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
`.trim();function ys(t){return t.replace(/<\/script/gi,"<\\/script")}function Vn(t){return`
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
`.trim()}var Kn="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:";function vs(t,e){let s=`${qn}
${e.css??""}`,n=e.html??'<div id="app" data-kit-component="custom"></div>',o=e.code?`<script>${ys(e.code)}</script>`:"";return`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${Kn}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${s}</style></head><body>${n}<script>${ys(Vn(t))}</script>${o}</body></html>`}var $s=`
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
`.trim();var Un=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function Te(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function mt(t,e,s=""){let n=yt(t);if(!n)return`<span${s?` class="${k(s)}"`:""}>${k(e)}</span>`;return`<button type="button" class="cc-link${s?` ${k(s)}`:""}" data-cc-open="${k(n)}">${k(e)}</button>`}function V(t){let e=[],s=(o)=>{return e.push(o),`\x00${e.length-1}\x00`},n=String(t??"").replace(/`([^`\n]+)`/g,(o,a)=>s(`<code>${k(a)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(o,a,i)=>{let c=a.startsWith("https://")||a.startsWith("#/")?a:`#/item/${encodeURIComponent(a)}`;return s(mt(c,i))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(o,a,i)=>s(mt(a,i))).replace(/<(https?:\/\/[^|>\s]+)>/g,(o,a)=>s(mt(a,Te(a)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(o,a,i)=>s(mt(i,a))).replace(Un,(o)=>s(mt(o,Te(o))));return n=k(n).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),n.replace(/\u0000(\d+)\u0000/g,(o,a)=>e[Number(a)]??"")}function Ms(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function _e(t,e){let s=t.map((o)=>`<th scope="col">${V(o)}</th>`).join(""),n=e.map((o)=>{let a=Array.isArray(o)?o:o.cells,i=!Array.isArray(o)&&o.tone?` class="cc-row-tone tone-${k(o.tone)}"`:"",c=a.map((r)=>{if(typeof r==="string")return`<td>${V(r)}</td>`;return`<td${r.tone?` class="cc-cell-tone tone-${k(r.tone)}"`:""}>${V(r.text)}</td>`}).join("");return`<tr${i}>${c}</tr>`}).join("");return`<div class="cc-scroll-box" data-cc-scroll-box><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${n}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`}function pt(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let n=0;n<e.length;){let o=e[n];if(!o.trim()){n++;continue}if(o.match(/^\s*```([^\s]*)/)){let r=[];n++;while(n<e.length&&!/^\s*```/.test(e[n]))r.push(e[n]),n++;n++,s.push(`<pre class="cc-pre"><code>${k(r.join(`
`))}</code></pre>`);continue}let i=o.match(/^(#{1,4})\s+(.+)/);if(i){let r=Math.min(6,i[1].length+2);s.push(`<h${r} class="cc-md-h">${V(i[2])}</h${r}>`),n++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(o)){s.push("<hr>"),n++;continue}if(o.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")){let r=Ms(o),u=[];n+=2;while(n<e.length&&e[n].includes("|")&&e[n].trim())u.push(Ms(e[n])),n++;s.push(_e(r,u));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(o)){let r=/^\s*\d+\./.test(o),u=[];while(n<e.length&&(r?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[n])){let d=e[n].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(l,m)=>m.toLowerCase()==="x"?"✓ ":"○ ");u.push(`<li>${V(d)}</li>`),n++}s.push(`<${r?"ol":"ul"} class="cc-list">${u.join("")}</${r?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(o)){let r=[];while(n<e.length&&/^\s*>/.test(e[n]))r.push(e[n].replace(/^\s*>\s?/,"")),n++;s.push(`<blockquote class="cc-quote">${V(r.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let c=[o];n++;while(n<e.length&&e[n].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[n])&&!(e[n].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[n+1]??"")))c.push(e[n]),n++;s.push(`<p>${V(c.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var re=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Ss=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),Qn=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function te(t,e=""){let s=String(t??"").replace(/\n+$/,""),n=e.toLowerCase(),o=n==="json"||n==="jsonc",a="",i=0;for(let r of s.matchAll(Qn)){let u=r.index??0;if(u>i)a+=k(s.slice(i,u));let d=r[0];if(d.startsWith("//")||d.startsWith("#")||d.startsWith("--"))a+=`<span class="tok-com">${k(d)}</span>`;else if(d[0]==='"'||d[0]==="'"||d[0]==="`")a+=`<span class="tok-str">${k(d)}</span>`;else if(/^\d/.test(d))a+=`<span class="tok-num">${k(d)}</span>`;else if(!o&&(Ss.has(d)||Ss.has(d.toUpperCase())&&n==="sql"))a+=`<span class="tok-kw">${k(d)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(d)&&!o)a+=`<span class="tok-type">${k(d)}</span>`;else a+=k(d);i=u+d.length}if(i<s.length)a+=k(s.slice(i));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${k(e)}</span></div>`:""}<pre class="cc-code"><code>${a}</code></pre></div>`}function Zn(t){if(t.data)return{chartType:t.chartType??"bar",data:t.data.map((l)=>({x:l.x,y:Number(l.y)||0,series:l.series})),xLabel:t.xLabel,yLabel:t.yLabel};let e=t.spec??{},s=e.mark,n=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",o=n==="area"?"area":n==="line"?"line":"bar",a=e.encoding??{},i=String(a.x?.field??"x"),c=String(a.y?.field??"y"),r=a.color?.field?String(a.color.field):void 0,d=(e.data?.values??[]).map((l)=>({x:typeof l[i]==="number"?l[i]:String(l[i]??""),y:Number(l[c])||0,series:r?String(l[r]??""):void 0}));return{chartType:o,data:d,xLabel:typeof a.x?.title==="string"?a.x.title:void 0,yLabel:typeof a.y?.title==="string"?a.y.title:void 0}}function Ls(t){let{chartType:e,data:s,xLabel:n,yLabel:o}=Zn(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let a=Array.from(new Set(s.map((y)=>y.series??"value"))),i=Array.from(new Set(s.map((y)=>String(y.x)))),c=Math.max(1,...s.map((y)=>y.y)),r=Math.pow(10,Math.floor(Math.log10(c)))/2,u=Math.ceil(c/r)*r,d=560,l=240,m=48,f=18,p=a.length>1?30:16,b=n?44:30,h=d-m-f,g=l-p-b,x=[];for(let y=0;y<=4;y++){let w=u*y/4,$=p+g-w/u*g;x.push(`<line x1="${m}" y1="${$}" x2="${d-f}" y2="${$}" stroke="#ecefe9"/><text x="${m-8}" y="${$+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(w)?w:w.toFixed(1)}</text>`)}let L=[],E=[],B=Math.max(1,Math.ceil(i.length/8));if(e==="bar"){let y=h/i.length,w=Math.min(y*0.72,64*a.length),$=Math.max(6,w/a.length-2);i.forEach((C,A)=>{let I=m+A*y+y/2;if(A%B===0){let j=C.length>12?`${C.slice(0,11)}…`:C;E.push(`<text x="${I}" y="${l-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(j)}</text>`)}a.forEach((j,D)=>{let K=s.find(($t)=>String($t.x)===C&&($t.series??"value")===j);if(!K)return;let U=Math.max(0,K.y)/u*g,H=I-w/2+D*($+2),Y=p+g-U,kt=re[D%re.length];L.push(`<rect x="${H}" y="${Y}" width="${$}" height="${U}" rx="3" fill="${kt}"><title>${k(`${C}: ${K.y}`)}</title></rect>`)})})}else{let y=(w)=>i.length===1?m+h/2:m+w/(i.length-1)*h;i.forEach((w,$)=>{if($%B===0||$===i.length-1){let C=w.length>12?`${w.slice(0,11)}…`:w;E.push(`<text x="${y($)}" y="${l-(n?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${k(C)}</text>`)}}),a.forEach((w,$)=>{let C=re[$%re.length],A=i.map((j,D)=>{let K=s.find((U)=>String(U.x)===j&&(U.series??"value")===w);return K?{x:y(D),y:p+g-Math.max(0,K.y)/u*g,cat:j,val:K.y}:null}).filter((j)=>j!==null);if(!A.length)return;let I=A.map((j,D)=>`${D===0?"M":"L"}${j.x},${j.y}`).join(" ");if(e==="area"){let j=p+g,D=`${I} L${A[A.length-1].x},${j} L${A[0].x},${j} Z`;L.push(`<path d="${D}" fill="${C}" fill-opacity="0.14"/>`)}L.push(`<path d="${I}" fill="none" stroke="${C}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let j of A)L.push(`<circle cx="${j.x}" cy="${j.y}" r="3.2" fill="${C}"><title>${k(`${j.cat}: ${j.val}`)}</title></circle>`)})}let R=a.length>1?a.map((y,w)=>`<rect x="${m+w*110}" y="8" width="10" height="10" rx="2" fill="${re[w%re.length]}"/><text x="${m+w*110+14}" y="17" font-size="10.5" fill="#424e46">${k(y)}</text>`).join(""):"",O=(n?`<text x="${m+h/2}" y="${l-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${k(n)}</text>`:"")+(o?`<text x="12" y="${p+g/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${p+g/2})">${k(o)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${d} ${l}" role="img" aria-label="Chart">${R}${x.join("")}<line x1="${m}" y1="${p+g}" x2="${d-f}" y2="${p+g}" stroke="#cfd8d1"/>${L.join("")}${E.join("")}${O}</svg>`}function Ge(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported video source.</p>';let n=t.poster?ie(t.poster):null,o=n?"metadata":"auto",a=t.chapters?.length?[...t.chapters].sort((r,u)=>r.at-u.at):[],i=a.length?`<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${k(e)}">${a.map((r,u)=>`<button type="button" class="cc-chapter${u===0?" on":""}" data-cc-seek="${k(e)}" data-cc-at="${k(r.at)}" aria-pressed="${u===0?"true":"false"}"><time>${k(ws(r.at))}</time><span>${k(r.label)}</span></button>`).join("")}</nav>`:"",c=t.caption?`<figcaption>${V(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${k(e)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${o}" src="${k(s)}"${n?` poster="${k(n)}"`:' data-cc-auto-poster="1"'}${t.alt?` aria-label="${k(t.alt)}"`:""} data-key="vid-${k(e)}" data-cc-video="${k(e)}" data-preserve></video></div>${i}${c}</figure>`}function ce(t,e){let s=ie(t.src);if(!s)return'<p class="cc-empty">Unsupported image source.</p>';let n=t.caption?`<figcaption>${V(t.caption)}</figcaption>`:"";return`<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${k(e)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${k(s)}" data-cc-zoom-alt="${k(t.alt)}"${t.caption?` data-cc-zoom-caption="${k(t.caption)}"`:""} aria-label="Inspect image: ${k(t.alt)}"><img class="cc-image" src="${k(s)}" alt="${k(t.alt)}" loading="lazy" decoding="async" /></button>${n}</figure>`}function Es(t,e){return Ge(t,e)}function Rs(t,e){return ce(t,e)}function Cs(t){return`<div class="cc-prose">${pt(t.text)}</div>`}function Bs(t,e,s){if("beats"in t){if(!t.beats.length)return"";let o=Math.min(Math.max(0,s),t.beats.length-1),a=t.beats[o],i=t.beats.map((u,d)=>`<button type="button" class="cc-step-btn${d===o?" on":d<o?" seen":""}" data-cc-step="${k(e)}" data-index="${d}" aria-current="${d===o?"step":"false"}"><span class="cc-step-n">${d+1}</span><span>${k(u.label)}</span></button>`).join(""),c=o>0?`<button type="button" class="cc-btn ghost" data-cc-step="${k(e)}" data-index="${o-1}">‹ Back</button>`:"<span></span>",r=o<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${k(e)}" data-index="${o+1}">Next: ${k(t.beats[o+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${k(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${i}</nav><div class="cc-step-body"><div class="cc-prose">${pt(a.text)}</div></div><div class="cc-step-foot">${c}${r}</div></div>`}let n=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${k(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((o)=>`<blockquote class="cc-quote">${V(o)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${V(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${V(t.matters)}</p></div>${n}</div>`}function As(t){let e=k(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${k(t.title)}</strong>`:"";return`<div class="cc-callout tone-${e}">${s}<div class="cc-prose">${pt(t.text)}</div></div>`}function Os(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${k(t.title||"Risk to weigh")}</strong><div class="cc-prose">${pt(t.text)}</div></div></div>`}function zs(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let n=s.code?te(s.code,s.language??""):"",o=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((i)=>{let c=i.match(/^([+-])\s+/);return`<li class="${c?c[1]==="+"?"plus":"minus":""}">${V(c?i.slice(c[0].length):i)}</li>`}).join("")}</ul>`:"",a=s.consequence?`<p class="cc-compare-text">${V(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${k(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${a}${n}${o}</article>`}).join("")}</div>`}function Ts(t,e,s,n){let o=n?" after":"";if(typeof t==="string")return`<div class="cc-ba-side${o}"><span class="cc-eyebrow">${k(e)}</span><div class="cc-prose">${pt(t)}</div></div>`;return`<div class="cc-ba-side cc-ba-media${o}"><span class="cc-eyebrow">${k(t.label??e)}</span>${ce(t,s)}</div>`}function js(t,e="ba"){let s=`<div class="cc-ba">${Ts(t.before,"Before",`${e}-before`,!1)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${Ts(t.after,"After",`${e}-after`,!0)}</div>`;if(!t.caption)return s;return`<figure class="cc-visual">${s}<figcaption>${V(t.caption)}</figcaption></figure>`}function Hs(t){return _e(t.columns,t.rows)}function Ps(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((n,o)=>{let a=n.label===t.recommended,i=a?'<span class="cc-rec">Recommended</span>':"",c=n.detail?`<span class="cc-opt-detail">${V(n.detail)}</span>`:"",r=n.cost?`<span class="cc-opt-cost">${V(n.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${a?" recommended":""}" data-cc-answer="${k(t.card)}" data-cc-label="${k(n.label)}" data-key-idx="${o+1}"><span class="cc-choice-top"><strong>${k(n.label)}</strong><kbd>${o+1}</kbd></span>${i}${c}${r}</button>`;return`<div class="cc-choice static${a?" recommended":""}"><span class="cc-choice-top"><strong>${k(n.label)}</strong></span>${i}${c}${r}</div>`}).join("")}</div>`}function Ws(t){if(t.items?.length)return`<ul class="cc-status-list">${t.items.map((a)=>{let i=et(a.state),c=a.state==="skipped"||a.state==="stopped"?" inactive":"",r=a.label?`<strong class="cc-status-item-label">${V(a.label)}</strong>`:"";return`<li class="cc-status-item tone-${i}${c}" data-state="${k(a.state)}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-state-pill tone-${i}">${k(a.state)}</span><div class="cc-status-item-body">${r}<span>${V(a.text)}</span></div></li>`}).join("")}</ul>`;let e=t.state??"waiting",s=et(e);return`<p class="cc-status-line tone-${s}${e==="skipped"||e==="stopped"?" inactive":""}" data-state="${k(e)}"><span class="cc-dot tone-${s}" aria-hidden="true"></span><strong>${k(e)}</strong><span>${V(t.text??"")}</span></p>`}var Yn=8,Ds=3;function ge(t){let e=t.toLowerCase();return e==="stopped"||e==="cancelled"||e==="canceled"}function Fs(t){return t.toLowerCase()==="skipped"}function Ns(t){return ge(t)||Fs(t)}function Is(t){return et(t)==="good"||Ns(t)}function Xn(t){return xt(t.finished)??xt(t.started)??xt(t.queued)}function be(t){let e=new Date(t);return`${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`}function qe(t){return`${new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, ${Ct(t)}`}function _s(t,e){let n=2*Math.PI*20,o=e>0?t/e*n:0;return`<figure class="cc-ring" role="img" aria-label="${k(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${o.toFixed(1)} ${n.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function le(t,e,s,n,o,a){let i=et(t.state),c=xt(t.queued),r=xt(t.started),u=xt(t.finished),d=i==="working",l=Is(t.state),m=r??(l?u??c??e:c??e),f=u??(d?n:r??m),p=Math.max(e,Math.min(e+s,m)),b=Math.max(p,Math.min(e+s,f)),h=(p-e)/s*100,g=Math.max(2,(b-p)/s*100),x=Math.max(0,f-m),L=l?r!=null&&u!=null?Gt(Math.max(0,u-r)):"":r!=null?Gt(x):"queued",E="";if(c!=null&&r!=null&&r>c){let H=Math.max(e,c),Y=(H-e)/s*100,kt=Math.max(1,(p-H)/s*100);E=`<span class="cc-task-qbar" style="left:${Y.toFixed(2)}%;width:${kt.toFixed(2)}%" title="Queued ${k(Gt(r-c))}"></span>`}let B=yt(t.href),R=B?`<button type="button" class="cc-link cc-task-title" data-cc-open="${k(B)}">${k(t.title)}</button>`:`<span class="cc-task-title">${k(t.title)}</span>`,O=o?`<span class="cc-task-role">${k(t.role)}</span>`:"",y=t.dollars!=null&&t.dollars>0?me(t.dollars):"",w=[L,y].filter(Boolean).join(" · "),$=w?`<span class="cc-task-mobile-meta">${k(w)}</span>`:"",C='<span class="cc-muted">—</span>';if(t.record){let H=yt(t.record.url??t.record.href),Y=t.record.kind?`<em class="cc-rec-kind">${k(t.record.kind)}</em>`:"";C=H?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${k(H)}">${Y}<span>${k(t.record.title)}</span></button>`:`<span class="cc-task-rec">${Y}<span>${k(t.record.title)}</span></span>`}let A=t.reason||t.progress,I=A?`<div class="cc-task-note tone-${i}">${k(A)}</div>`:"",j=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${k(t.id)}"><summary>${Tt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((H)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${k(H.role)}</strong><span>${k(H.reason??H.status)}</span></li>`).join("")}</ul></details>`:"",D=(H)=>a?qe(H):Ct(H),K=r!=null?u!=null?a&&be(r)===be(u)?`${qe(r)}–${Ct(u)}`:`${D(r)}–${D(u)}`:l?D(r):`${D(r)}–now`:!l&&c!=null?`queued ${D(c)}`:"",U=K&&L?`${K} (${L})`:K||L;return`<div class="cc-task-row" data-key="task-${k(t.id)}" data-state="${k(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${i}" aria-hidden="true"></span>
        ${R}
      </div>
      <div class="cc-task-sub">
        ${O}
        <span class="cc-state-pill tone-${i}">${k(t.state)}</span>
        ${$}
      </div>
      ${I}
      ${j}
    </div>
    <div class="cc-task-bar-col"${U?` title="${k(U)}"`:""}>
      <div class="cc-task-track">
        ${E}
        <span class="cc-task-bar tone-${i}${d?" live":""}" style="left:${h.toFixed(2)}%;width:${g.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${k(L)}</span>
    </div>
    <div class="cc-task-cost">${k(y)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${C}</div>
  </div>`}function Jn(t){let e=t.filter((m)=>et(m.state)==="good").length,s=t.filter((m)=>et(m.state)==="working").length,n=t.filter((m)=>et(m.state)==="todo").length,o=t.filter((m)=>et(m.state)==="warn").length,a=t.filter((m)=>m.state==="blocked").length,i=t.filter((m)=>m.state==="failed").length,c=t.filter((m)=>Fs(m.state)).length,r=t.filter((m)=>ge(m.state)).length,u=t.length-r-c,d=[];if(s)d.push(`<span class="cc-stat tone-working"><strong>${s}</strong><small>working</small></span>`);if(n)d.push(`<span class="cc-stat tone-todo"><strong>${n}</strong><small>todo</small></span>`);if(o)d.push(`<span class="cc-stat tone-warn"><strong>${o}</strong><small>waiting</small></span>`);if(a)d.push(`<span class="cc-stat tone-bad"><strong>${a}</strong><small>blocked</small></span>`);if(i)d.push(`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`);if(c)d.push(`<span class="cc-stat tone-plain"><strong>${c}</strong><small>skipped</small></span>`);if(r)d.push(`<span class="cc-stat tone-plain"><strong>${r}</strong><small>stopped</small></span>`);let l=t.map((m)=>{let f=et(m.state),p=Ns(m.state)?" inactive":"",b=yt(m.href),h=b?mt(b,m.title,"cc-link"):`<span class="cc-checklist-title">${V(m.title)}</span>`,g=m.role?`<span class="cc-role">${k(m.role)}</span>`:"",x=m.detail?`<p class="cc-checklist-detail">${V(m.detail)}</p>`:"";return`<li class="cc-checklist-row tone-${f}${p}" data-state="${k(m.state)}"><span class="cc-dot tone-${f}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${h}${g}</div>${x}</div><span class="cc-state-pill tone-${f}">${k(m.state)}</span></li>`}).join("");return`<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${_s(e,u)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${e} / ${u}</strong><small>tasks done</small></span>
        ${d.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${l}</ul>
  </div>`}function Gs(t,e,s){if(!e.length&&t.tasks?.length)return Jn(t.tasks);if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let n=e.filter((w)=>et(w.state)==="good").length,o=e.filter((w)=>et(w.state)==="working").length,a=e.filter((w)=>et(w.state)==="warn").length,i=e.filter((w)=>et(w.state)==="bad").length,c=e.filter((w)=>ge(w.state)).length,r=e.length-c,u=e.reduce((w,$)=>w+($.dollars??0),0),d=[],l=[];for(let w of e){let $=xt(w.queued),C=xt(w.started),A=xt(w.finished);if($!=null)d.push($);if(C!=null)d.push(C);if(A!=null)l.push(A);else if(et(w.state)==="working")l.push(s);else if(C!=null)l.push(C)}let m=d.length?Math.min(...d):s-60000,f=l.length?Math.max(...l):s,p=Math.max(60000,f-m),b=m+p,h=be(m)!==be(b),g=null,x=null,L=[0,0.333,0.666,1].map((w,$)=>{let C=m+p*w,A;if($===3&&o>0&&Math.abs(b-s)<5000)A="now";else if(h){let j=be(C);if(j!==g)g=j,A=qe(C);else A=Ct(C)}else A=Ct(C);let I=A===x?"":A;return x=A,`<span>${k(I)}</span>`}),E=[`<span class="cc-stat"><strong>${k(me(u))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${k(Gt(b-m))}</strong><small>elapsed</small></span>`,o?`<span class="cc-stat tone-working"><strong>${o}</strong><small>working</small></span>`:"",a?`<span class="cc-stat tone-warn"><strong>${a}</strong><small>held</small></span>`:"",i?`<span class="cc-stat tone-bad"><strong>${i}</strong><small>failed</small></span>`:"",c?`<span class="cc-stat tone-plain"><strong>${c}</strong><small>stopped</small></span>`:""].filter(Boolean).join(""),B=Array.from(new Set(e.map((w)=>w.role))),R=(t.groupByRole??!0)&&B.length>1,O=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${L.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,y;if(e.length<=Yn)if(R)y=B.map((w)=>{let $=e.filter((j)=>j.role===w),C=$.filter((j)=>et(j.state)==="good").length,A=$.filter((j)=>!ge(j.state)).length,I=$.map((j)=>le(j,m,p,s,!1,h)).join("");return`<div class="cc-swimlane" data-key="lane-${k(w)}"><div class="cc-swimlane-head"><strong>${k(w)}</strong><span>${C}/${A} done</span></div>${I}</div>`}).join("");else y=e.map((w)=>le(w,m,p,s,!0,h)).join("");else{let w=[],$=[];for(let I of e)if(Is(I.state))$.push(I);else w.push(I);let C="";if(w.length)if(R)C=B.filter((I)=>w.some((j)=>j.role===I)).map((I)=>{let j=e.filter((H)=>H.role===I),D=j.filter((H)=>et(H.state)==="good").length,K=j.filter((H)=>!ge(H.state)).length,U=w.filter((H)=>H.role===I).map((H)=>le(H,m,p,s,!1,h)).join("");return`<div class="cc-swimlane" data-key="lane-${k(I)}"><div class="cc-swimlane-head"><strong>${k(I)}</strong><span>${D}/${K} done</span></div>${U}</div>`}).join("");else C=w.map((I)=>le(I,m,p,s,!0,h)).join("");let A="";if($.length){let I=$.map((H,Y)=>({task:H,idx:Y,at:Xn(H)})).sort((H,Y)=>{if(H.at!=null&&Y.at!=null){if(H.at!==Y.at)return Y.at-H.at}else if(H.at!=null)return-1;else if(Y.at!=null)return 1;return H.idx-Y.idx}).map((H)=>H.task),j=I.slice(0,Ds).map((H)=>le(H,m,p,s,!0,h)).join(""),D=I.slice(Ds),K=D.length?`<details class="cc-tasks-more" data-key="tasks-finished"><summary>${D.length} more finished</summary><div class="cc-tasks-more-rows">${D.map((H)=>le(H,m,p,s,!0,h)).join("")}</div></details>`:"";A=`<div class="cc-tasks-finished" data-key="tasks-finished-section">${w.length?`<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[n?`${n} done`:"",c?`${c} stopped`:""].filter(Boolean).join(" · ")}</span></div>`:""}${j}${K}</div>`}y=`${C}${A}`}return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${_s(n,r)}<div class="cc-tasks-stats">${E}</div></div>
    ${O}
    <div class="cc-tasks-body">${y}</div>
  </div>`}function we(t,e,s){let n=`cc-card-${Jt(e)}`;return t.push({slotName:n,card:s}),`<slot class="cc-card-slot" name="${n}" data-key="${n}"></slot>`}function to(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function eo(t,e="plain"){if(t==="plain"||t==="info"||t==="good"||t==="warn"||t==="bad"||t==="working"||t==="todo")return t;return e}function qt(t){let e=t.toLowerCase();if(["success","pass","passed","green","ok"].includes(e))return"good";if(["failure","fail","failed","error","timed_out","action_required","cancelled","bad"].includes(e))return"bad";if(["pending","queued","in_progress","running","working","waiting","expected"].includes(e))return"warn";return"plain"}function qs(t){let e=qt(t);if(e==="bad")return 0;if(e==="warn")return 1;if(e==="good")return 2;return 3}function so(t){let e=t.toLowerCase();if(["approved","approve"].includes(e))return"good";if(["changes_requested","changes","rejected"].includes(e))return"bad";if(["stale","pending","commented","review_required"].includes(e))return"warn";return"plain"}function no(t){let e=t;return typeof e.total==="number"||typeof e.passed==="number"||typeof e.failed==="number"||typeof e.pending==="number"||typeof e.skipped==="number"||Array.isArray(e.failing)||Array.isArray(e.items)||typeof e.state==="string"&&Object.keys(t).length===1}function Vs(t,e){if(!e.length)return"";let s=[...e].sort((a,i)=>qs(a.state)-qs(i.state)),n=s.map((a)=>{let i=qt(a.state),c=a.url?mt(a.url,a.name):`<span>${k(a.name)}</span>`;return`<li class="cc-pr-check-row"><span class="cc-dot tone-${i}" aria-hidden="true"></span><span class="cc-pr-check-name">${c}</span><span class="cc-state-pill tone-${i}">${k(a.state)}</span></li>`}).join(""),o=s.some((a)=>qt(a.state)==="bad");return`<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${k(t)}"${o?" open":""}><summary>Checks <span class="cc-pill">${e.length}</span></summary><ul class="cc-pr-check-list">${n}</ul></details>`}function oo(t,e,s){if(!e)return"";if(typeof e==="string"){let r={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[u,d]=r[e]??["No CI","plain"];return s.push(`<span class="cc-fact tone-${d}">${k(u)}</span>`),""}if(no(e)){let r=e.items??[],u=e.total??r.length,d=e.passed??r.filter((b)=>qt(b.state)==="good"||["skipped","neutral"].includes(b.state.toLowerCase())).length,l=e.failed??r.filter((b)=>qt(b.state)==="bad").length,m=e.pending??r.filter((b)=>qt(b.state)==="warn").length,f=l>0||e.state==="fail"?"bad":m>0||e.state==="pending"?"warn":u>0||e.state==="pass"?"good":"plain",p;if(u>0){let b=l>0?` · ${l} failed`:m>0?` · ${m} running`:"";p=`${d}/${u} checks${b}`}else{let b={pass:"Tests pass",fail:"Tests fail",pending:"Tests running",none:"No CI"};p=e.state&&b[e.state]||"No CI"}if(s.push(`<span class="cc-fact tone-${f}">${k(p)}</span>`),e.failing?.length)s.push(`<span class="cc-fact tone-bad">Failing: ${k(e.failing.join(", "))}</span>`);return Vs(t,r)}let n=Object.entries(e);if(!n.length)return"";let o=n.map(([r,u])=>({name:r,state:String(u)})),a=o.filter((r)=>qt(r.state)==="good"||["skipped","neutral"].includes(r.state.toLowerCase())).length,c=o.some((r)=>qt(r.state)==="bad")?"bad":a===o.length?"good":"warn";return s.push(`<span class="cc-fact tone-${c}">${a}/${o.length} checks</span>`),Vs(t,o)}function ao(t,e){if(!t)return;let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],pending:["Review pending","warn"],none:["No review yet","plain"]};if(typeof t==="string"){let[n,o]=s[t]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${k(n)}</span>`);return}if(t.decision){let[n,o]=s[t.decision]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${o}">${k(n)}</span>`)}if(t.summary)e.push(`<span class="cc-fact">${V(t.summary)}</span>`);if(t.reviewers?.length)for(let n of t.reviewers){let o=so(n.state),a=n.state.replace(/_/g," ").toLowerCase();e.push(`<span class="cc-fact tone-${o}">${k(n.author)} · ${k(a)}</span>`)}}function Ce(t,e){if(!t||e==null)return;return`${t.includes("/")?t.split("/").pop():t}#${e}`}function Ks(t,e){if(!t||e==null||!t.includes("/"))return;return`https://github.com/${t}/pull/${e}`}function Us(t){if(!t)return"";if(t.position!=null&&t.total!=null)return`Stack ${t.position} of ${t.total}`;if(t.items?.length){let e=t.items.findIndex((s)=>s.current);return e>=0?`Stack ${e+1} of ${t.items.length}`:`Stack of ${t.items.length}`}return t.label??""}function io(t,e){if(!t.media?.length)return"";let s=t.media.filter((a)=>a.kind==="video"),n=t.media.filter((a)=>a.kind==="image"),o=[];if(s.length){let a=s.map((i,c)=>Ge(i,`${e}-vid-${c}`)).join("");o.push(`<div class="cc-pr-videos">${a}</div>`)}if(n.length){let a=n.map((i,c)=>ce(i,`${e}-img-${c}`)).join("");o.push(`<div class="cc-pr-images${n.length>1?" multi":""}">${a}</div>`)}if(!o.length)return"";return`<section class="cc-pr-media" data-pr-section="media">${o.join("")}</section>`}function ro(t,e,s){if(!t.diagrams?.length)return"";return`<section class="cc-pr-diagrams" data-pr-section="diagrams">${t.diagrams.map((o,a)=>{let i=`${s}-diag-${a}`,c=o.title?`<span class="cc-eyebrow">${k(o.title)}</span>`:"",r=o.caption?`<figcaption>${V(o.caption)}</figcaption>`:"";if(o.arch)return e?.archMounts.push({key:i,doc:o.arch}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${k(i)}" data-preserve data-cc-arch-key="${k(i)}"></div>${r}</figure></div>`;let u=o.format??"mermaid";return e?.visualMounts?.push({key:i,format:u,source:o.source??""}),`<div class="cc-pr-diagram">${c}<figure class="cc-visual" data-cc-visual="${k(u)}" data-cc-visual-key="${k(i)}">${te(o.source??"",u)}${r}</figure></div>`}).join("")}</section>`}var co=[["summary","Summary"],["refresher","Refresher"],["stored_data","Stored data"],["surprise","Biggest surprise"],["hate_most","What you'll hate most"],["show_me","Show me"],["plan","Against the plan"],["port","Port"],["staging","Staging"]];function lo(t){let e=t.sections;if(!e)return"";let s=[];for(let[o,a]of co){let i=e[o];if(!i||!i.trim())continue;let c=o==="stored_data"?" highlight-warn":o==="staging"?" highlight-good":"";s.push(`<div class="cc-pr-section${c}" data-pr-body="${k(o)}"><span class="cc-eyebrow">${k(a)}</span><div class="cc-prose">${pt(i)}</div></div>`)}let n=e.body?.trim();if(n)if(s.length)s.push(`<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${k(t.id)}"><summary>Full description</summary><div class="cc-prose">${pt(n)}</div></details>`);else s.push(`<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${pt(n)}</div></div>`);if(!s.length)return"";return`<section class="cc-pr-sections" data-pr-section="body">${s.join("")}</section>`}function ho(t){let e=t.stack;if(!e||!e.items?.length&&!e.label)return"";let s=Us(e),n=e.items??[],o=n.length?`<ol class="cc-stack-list">${n.map((c,r)=>{let u=c.key??(c.number!=null?`#${c.number}`:""),d=c.url??c.href,l=u?d?mt(d,u):`<strong>${k(u)}</strong>`:"",m=c.title?`<span class="cc-stack-title">${k(c.title)}</span>`:"",f=c.head?`<code class="cc-head">${k(c.head.slice(0,7))}</code>`:"",p=c.status?`<span class="cc-state-pill tone-${et(c.status)}">${k(c.status)}</span>`:"";return`<li class="cc-stack-item${c.current?" current":""}"${c.current?' aria-current="step"':""}><span class="cc-stack-idx">${r+1}</span><span class="cc-stack-main">${l}${m}</span><span class="cc-stack-meta">${f}${p}</span></li>`}).join("")}</ol>`:"",a="";if(e.decides&&n.length){let c=n.filter((r)=>!r.current);if(c.length){let r=c.map((u)=>{let d=u.key??(u.number!=null?`#${u.number}`:u.title??"");return u.head?`${d} at ${u.head.slice(0,7)}`:d}).join(", ");a=`<p class="cc-stack-decides">One tap also decides ${k(r)}.</p>`}}let i=e.label&&e.label!==s?`<p class="cc-muted">${k(e.label)}</p>`:"";return`<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${k(s||"Stack")}</span></div>${i}${o}${a}</section>`}function Qs(t){return`<details class="cc-fold-inline" data-key="ask-${k(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${k(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function po(t){let e=t.card??t.id,s=t.options.map(to),n=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${V(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${V(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${pt(t.body)}</div>`:"",o=t.facts?.length?`<div class="cc-facts">${t.facts.map((u)=>`<span class="cc-fact">${k(u.label)}: ${V(u.value)}</span>`).join("")}</div>`:"",a=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${k(t.answered.label)}</strong>${t.answered.at?` · ${k(Ct(t.answered.at))}`:""}</p>`:"",i=Boolean(t.answered&&!t.answered.error),c=`<div class="cc-choices">${s.map((u,d)=>{let l=u.label===t.recommended;return`<button type="button" class="cc-choice${l?" recommended":""}" data-cc-answer="${k(e)}" data-cc-label="${k(u.label)}" data-key-idx="${d+1}"${i?" disabled":""}><span class="cc-choice-top"><strong>${k(u.label)}</strong><kbd>${d+1}</kbd></span>${l?'<span class="cc-rec">Recommended</span>':""}${u.detail?`<span class="cc-opt-detail">${V(u.detail)}</span>`:""}${u.cost?`<span class="cc-opt-cost">${V(u.cost)}</span>`:""}</button>`}).join("")}</div>`,r=t.href?mt(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${k(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${r}</div>
    <h3 class="cc-card-title">${k(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${V(t.why)}</p>`:""}
    ${n}
    ${o}
    ${c}
    ${a}
    ${Qs(e)}
  </article>`}function uo(t,e){let s=t.title.trim().toLowerCase();if(!s)return!0;let n=[e,t.key,t.id];if(t.number!=null){if(n.push(`#${t.number}`,String(t.number)),t.repo)n.push(`${t.repo}#${t.number}`)}return n.some((o)=>Boolean(o&&o.trim().toLowerCase()===s))}function Zs(t,e,s="pr"){let n=t.card??t.id,o=t.options??[],a=t.key??Ce(t.repo,t.number)??t.id,i=t.url??Ks(t.repo,t.number)??t.href,c=t.status?`<span class="cc-state-pill tone-${eo(t.tone,et(t.status))}">${k(t.status)}</span>`:"",r=Us(t.stack),u=r?`<span class="cc-pill">${k(r)}</span>`:"",d=[];if(t.branch&&t.base)d.push(`<code class="cc-pr-ref">${k(t.branch)} → ${k(t.base)}</code>`);else if(t.base)d.push(`<code class="cc-pr-ref">→ ${k(t.base)}</code>`);if(t.additions!=null||t.deletions!=null)d.push(`<span class="cc-df-count"><b class="add">+${k(t.additions??0)}</b> <b class="del">−${k(t.deletions??0)}</b></span>`);if(t.head)d.push(`<code class="cc-head">${k(t.head.slice(0,7))}</code>`);let l=[];if(t.author)l.push(`<span class="cc-muted">by ${k(t.author)}</span>`);if(t.labels?.length)for(let Y of t.labels)l.push(`<span class="cc-pill">${k(Y)}</span>`);let m=l.length?`<div class="cc-pr-meta">${l.join("")}</div>`:"",f=t.headline??t.title,p=t.headline&&t.title&&t.headline!==t.title&&!uo(t,a)?`<p class="cc-card-why">${k(t.title)}</p>`:"",b=t.lead&&(t.lead.why||t.lead.what||t.lead.downstream)?`<div class="cc-story-doc compact" data-pr-section="lead">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${V(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${V(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${V(t.lead.downstream)}</p></div>`:""}</div>`:"",h=[];if(t.risk)h.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${pt(t.risk)}</div></div>`);if(t.blocker)h.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${pt(t.blocker)}</div></div>`);let g=h.length?`<div class="cc-pr-alerts">${h.join("")}</div>`:"",x=[],L=oo(t.id,t.checks,x);ao(t.review,x);let E=t.changedFiles??(typeof t.files==="number"?t.files:Array.isArray(t.files)?t.files.length:void 0);if(E!=null)x.push(`<span class="cc-fact">${k(Tt(E,"file"))}</span>`);let B=x.length?`<div class="cc-facts">${x.join("")}</div>`:"",R=io(t,`${s}-${t.id}`),O=ro(t,e,`${s}-${t.id}`),y=lo(t),w=ho(t),$=Array.isArray(t.files)&&t.files.length?`<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${k(t.id)}"><summary>Changed files <span class="cc-pill">${t.files.length}</span></summary><ul class="cc-pr-files">${t.files.map((Y)=>`<li><code>${k(Y)}</code></li>`).join("")}</ul></details>`:"",C=new Set(t.carried??[]),A=Boolean(t.askedHead&&t.head&&t.askedHead!==t.head&&!C.has(t.askedHead)),I=t.answered?.head,j=Boolean(t.answered&&!t.answered.error&&I&&t.head&&I!==t.head&&!C.has(I)),D=A?`<p class="cc-pr-stale">Asked at <code>${k(t.askedHead.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:j?`<p class="cc-pr-stale">Decided at <code>${k(I.slice(0,7))}</code>; head is now <code>${k(t.head.slice(0,7))}</code>.</p>`:"",K=Boolean(t.answered&&!t.answered.error&&!j),U=o.length?`<div class="cc-pr-picks">${o.map((Y)=>{return`<button type="button" class="cc-btn${/^(approve|merge|land)\b/i.test(Y)?" primary":""}" data-cc-answer="${k(n)}" data-cc-label="${k(Y)}"${t.head?` data-cc-head="${k(t.head)}"`:""}${K?" disabled":""}><span>${k(Y)}</span></button>`}).join("")}</div>`:"",H=t.answered?t.answered.error?`<p class="cc-error">${k(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${k(t.answered.label)}</strong>${I?` · <code>${k(I.slice(0,7))}</code>`:""}</p>`:"";return`<article class="cc-focus-card cc-pr-card" data-key="pr-${k(t.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${i?mt(i,a):k(a)}</span>${c}${u}</div>
      ${d.length?`<div class="cc-pr-top-right">${d.join("")}</div>`:""}
    </div>
    ${m}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${k(f)}</h3>${p}</div>
    ${b}
    ${g}
    ${B}
    ${L}
    ${R}
    ${O}
    ${y}
    ${w}
    ${$}
    ${D}
    ${t.refused?`<p class="cc-error">${k(t.refused)}</p>`:""}
    ${U}
    ${H}
    ${t.card||o.length?Qs(n):""}
  </article>`}function Ve(t){let e=et(t.status),s=t.reason||(e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:""),n=yt(t.href??`#/item/${encodeURIComponent(t.id)}`),o=n?`<button type="button" class="cc-link cc-work-title" data-cc-open="${k(n)}"><span class="cc-dot tone-${e}"></span><span>${V(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${V(t.title)}</span></span>`,a=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${k(t.id)}"><summary>${Tt(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((c)=>`<li><span class="cc-dot tone-bad"></span><strong>${k(c.role)}</strong><span>${k(c.reason??c.status)}</span></li>`).join("")}</ul></details>`:"",i=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${k(t.id)}"><summary>Full brief</summary><div class="cc-prose">${pt(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${k(t.id)}">
    <div class="cc-work-row-head">${o}<span class="cc-state-pill tone-${e}">${k(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${k(s)}</p>`:""}
    ${a}
    ${i}
  </div>`}function Ys(t,e,s,n,o,a=null,i){let c=t.items?.length?new Set(t.items):null,r=s.filter((b)=>!c||c.has(b.id)||Boolean(a&&b.card&&c.has(b.card))),u=n.filter((b)=>!c||c.has(b.id)||c.has(b.key??"")||Boolean(a&&b.card&&c.has(b.card))),d=a?r.map((b,h)=>we(a,`${e}:cards:decision:${b.id}:${h}`,{...b,kind:"decision",card:b.card??b.id,blockKind:"cards"})):r.map(po),l=a?u.map((b,h)=>we(a,`${e}:cards:pr:${b.id}:${h}`,{...b,kind:"pr",card:b.card??b.id,blockKind:"cards"})):u.map((b,h)=>Zs(b,i,`${e}:pr:${h}`)),m=new Set([...s.map((b)=>b.id),...n.map((b)=>b.id)]),f=o.filter((b)=>!m.has(b.id)&&(!c||c.has(b.id))).map(Ve),p=[...d,...l,...f];if(!p.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${p.join("")}</div>`}function Ke(t){return t.key!=null||t.repo!=null||t.number!=null||t.card!=null||t.headline!=null||t.url!=null||t.href!=null||t.author!=null||t.base!=null||t.branch!=null||t.head!=null||t.askedHead!=null||t.carried!=null||t.status!=null||t.tone!=null||t.checks!=null||t.review!=null||t.options!=null||t.answered!=null||t.lead!=null||t.risk!=null||t.blocker!=null||t.sections!=null||t.media!=null||t.diagrams!=null||t.stack!=null||t.files!=null||t.labels!=null||t.additions!=null||t.deletions!=null||t.changedFiles!=null||t.refused!=null||t.since!=null}function fo(t,e){let s=t.change??t.key??Ce(t.repo,t.number),n=e.find((d)=>s!=null&&(d.id===s||d.key===s)||t.repo!=null&&t.number!=null&&d.repo===t.repo&&d.number===t.number);if(!n&&!Ke(t))return null;let o=n?.repo??t.repo,a=n?.number??t.number,i=n?.key??t.key??Ce(o,a)??t.change,c=n?.id??t.id??i??"pr",r=n?.lead||t.lead?{...t.lead,...n?.lead}:void 0,u=n?.sections||t.sections?{...t.sections,...n?.sections}:void 0;return{id:c,key:i,repo:o,number:a,card:n?.card??t.card,title:n?.title??t.title??t.headline??i??c,headline:n?.headline??t.headline,url:n?.url??t.url??Ks(o,a),href:n?.href??t.href,author:n?.author??t.author,base:n?.base??t.base,branch:n?.branch??t.branch,head:n?.head??t.head,askedHead:n?.askedHead??t.askedHead,carried:n?.carried??t.carried,status:n?.status??t.status,tone:n?.tone??t.tone,checks:n?.checks??t.checks,review:n?.review??t.review,options:n?.options??t.options,answered:n?.answered??t.answered,lead:r,risk:n?.risk??t.risk,blocker:n?.blocker??t.blocker,sections:u,media:n?.media??t.media,diagrams:n?.diagrams??t.diagrams,stack:n?.stack??t.stack,files:n?.files??t.files,labels:n?.labels??t.labels,additions:n?.additions??t.additions,deletions:n?.deletions??t.deletions,changedFiles:n?.changedFiles??t.changedFiles,refused:n?.refused??t.refused,since:n?.since??t.since,group:n?.group??t.group}}function Xs(t,e,s,n=null,o){let a=fo(t,s),i=t.change??t.key??Ce(t.repo,t.number)??"change";if(n){let c=a?{...a,kind:"pr",card:a.card??a.id,blockKind:"change"}:{kind:"pr",id:i,key:i,card:i,title:t.title??i,blockKind:"change"};return we(n,`${e}:change:${c.id}`,c)}if(!a)return`<p class="cc-empty">Change ${k(i)} is not in the live rows.</p>`;return Zs(a,o,e)}function Js(t,e){let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(Ve).join("")}</div>`}function tn(t,e){if(t.steps?.length){let a=new Map(e.map((r)=>[r.id,r])),i=t.steps.map((r)=>{let u=r.items??r.orders??[];if(u.length){let p=u.map((x)=>a.get(x)).filter((x)=>Boolean(x)),b=p.filter((x)=>et(x.status)==="good").length,h=p.length||u.length,g=p.some((x)=>et(x.status)==="bad");return{label:r.label,total:h,done:b,bad:g,pct:h?Math.round(b/h*100):0,sub:`${b} of ${h}`,state:void 0}}if(r.total!=null&&r.total>0){let p=r.done!=null?Math.min(r.done,r.total):r.state&&et(r.state)==="good"?r.total:0,b=r.state?et(r.state)==="bad":!1;return{label:r.label,total:r.total,done:p,bad:b,pct:Math.round(p/r.total*100),sub:r.text??`${p} of ${r.total}`,state:r.state}}let d=r.state??"todo",l=et(d),m=l==="good"?1:0,f=l==="good"||l==="bad"?100:l==="working"?50:0;return{label:r.label,total:1,done:m,bad:l==="bad",pct:f,sub:r.text??d,state:d}}),c=i.findIndex((r)=>r.done<r.total);return`<ol class="cc-progress-steps">${i.map((r,u)=>{let d=r.state?et(r.state):null,l=d==="good"||r.done===r.total&&r.total>0&&!r.bad?"done":r.bad?"bad":d==="working"?"now":d==="warn"?"warn":d==="todo"?"todo":d==="plain"?"muted":!r.state&&u===c?"now":"",m=r.state?` data-state="${k(r.state)}"`:"";return`<li class="${l}"${m}><i style="--done:${r.pct}%"></i><strong>${V(r.label)}</strong><small>${V(r.sub)}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((a)=>t.items.includes(a.id)):e,n=s.filter((a)=>et(a.status)==="good").length,o=s.length?n/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${n} of ${s.length} done"><span style="width:${o.toFixed(1)}%"></span></div>
    <p class="cc-muted">${n} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(Ve).join("")}</div>
  </div>`}function en(t,e,s="path"){if(!t.steps.some((i)=>(i.items?.length??0)>0||(i.orders?.length??0)>0))return`<ol class="cc-howto">${t.steps.map((c,r)=>{let u=c.state?et(c.state):"plain",d=c.state==="skipped"||c.state==="stopped"?" inactive":"",l=c.state?` data-state="${k(c.state)}"`:"",m=c.state?`<span class="cc-state-pill tone-${u}">${k(c.state)}</span>`:"",f=c.text?`<div class="cc-prose">${pt(c.text)}</div>`:"",p=c.image?`<div class="cc-howto-media">${ce(c.image,`${s}-step-${r}`)}</div>`:"";return`<li class="cc-howto-step tone-${u}${d}"${l}><span class="cc-howto-num tone-${u}" aria-hidden="true">${r+1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${V(c.label)}</strong>${m}</div>${f}${p}</div></li>`}).join("")}</ol>`;let o=new Map(e.map((i)=>[i.id,i]));return`<ol class="cc-path">${t.steps.map((i)=>{let r=(i.items??i.orders??[]).map((f)=>o.get(f)??{id:f,title:f,status:"working"}),u=r.filter((f)=>et(f.status)==="good").length,d=r.length?Math.round(u/r.length*100):0,l=u===r.length&&r.length>0?"good":r.some((f)=>et(f.status)==="bad")?"bad":u>0?"warn":"plain",m=r.map((f)=>{let p=et(f.status),b=f.href??`#/item/${encodeURIComponent(f.id)}`;return`<li>${mt(b,f.title)}<span class="cc-state-pill tone-${p}">${k(f.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${l}"><div class="cc-path-head"><strong>${k(i.label)}</strong><span>${u} of ${r.length} done</span><i style="--done:${d}%"></i></div><ul>${m}</ul></li>`}).join("")}</ol>`}var mo={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},go={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},bo=/^(\d{4})-(\d{2})-(\d{2})$/;function nn(t){if(typeof t!=="string")return null;let e=t.trim().match(bo);if(!e)return null;return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]))}function wo(t,e,s){let n=nn(t);if(n!=null)return new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{},timeZone:"UTC"});let o=xt(t);if(o==null)return String(t);if(e)return`${new Date(o).toLocaleDateString(void 0,{month:"short",day:"numeric",...s?{year:"numeric"}:{}})}, ${Ct(o)}`;return Ct(o)}function on(t,e){let n=(!e.length&&t.events?.length?t.events.map((u,d)=>({id:`ev-${d}`,at:u.at,kind:u.kind??"",text:u.text,detail:u.detail,tone:u.tone,url:u.url,href:u.href})):e.map((u)=>({id:u.id,at:u.at,kind:u.kind,text:u.text,detail:u.detail,tone:void 0,url:u.url,href:u.href}))).slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';let o=new Set,a=new Set;for(let u of n){let d=nn(u.at);if(d!=null){let m=new Date(d);o.add(`${m.getUTCFullYear()}-${m.getUTCMonth()}-${m.getUTCDate()}`),a.add(m.getUTCFullYear());continue}let l=xt(u.at);if(l!=null){let m=new Date(l);o.add(`${m.getFullYear()}-${m.getMonth()}-${m.getDate()}`),a.add(m.getFullYear())}}let i=o.size>1,c=a.size>1;return`<ol class="cc-timeline">${n.map((u,d)=>{let l=u.id??`${u.at}:${u.kind}:${d}`,m=u.kind?mo[u.kind]??u.kind:"",f=yt(u.href??u.url),p=f?mt(f,u.text):V(u.text),b=u.tone?` class="tone-${k(u.tone)}"`:"",h=m?`<strong>${k(m)}</strong> `:"",g=u.detail?`<span class="cc-muted">${V(u.detail)}</span> `:"";return`<li data-key="mom-${k(l)}"${b}><time>${k(wo(u.at,i,c))}</time><p>${h}${g}${p}</p></li>`}).join("")}</ol>`}function Qe(t,e){return t.map((s)=>{let n=s.mine?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,o=s.mine?" mine":s.bot?" bot":"",a=s.url?` ${mt(s.url,"on GitHub","cc-subtle-link")}`:"",i=Qe(e.get(s.id)??[],e);return`<div class="cc-df-note${o}"><strong>${k(n)}</strong>${a}<div class="cc-prose">${pt(s.body)}</div>${i}</div>`}).join("")}function xo(t,e,s,n){let o=e.filter((d)=>d.path===t.path&&!d.reply_to),a=new Map;for(let d of o)if(d.line!=null){let l=`${d.side??"RIGHT"}:${d.line}`,m=a.get(l)??[];m.push(d),a.set(l,m)}let i=o.filter((d)=>d.line==null),c=o.some((d)=>d.bot||d.mine),r=go[t.status??"modified"]??t.status??"",u=(t.hunks??[]).map((d)=>{let l=d.lines.map((m)=>{let f=[...m.new!=null?a.get(`RIGHT:${m.new}`)??[]:[],...m.old!=null?a.get(`LEFT:${m.old}`)??[]:[]],p=m.kind==="add"?"+":m.kind==="del"?"−":" ",b=f.length?`<tr class="cc-df-notes"><td colspan="3">${Qe(f,s)}</td></tr>`:"";return`<tr class="cc-df-${k(m.kind)}"><td class="cc-df-n">${k(m.old??"")}</td><td class="cc-df-n">${k(m.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${p}</span>${k(m.text)}</td></tr>${b}`}).join("");return`<div class="cc-df-hunk">${d.why?`<p class="cc-df-why"><strong>Why:</strong> ${V(d.why)}</p>`:""}<div class="cc-df-sec">Line ${k(d.new)}${d.section?` · ${k(d.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${l}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${k(t.path)}"${n?" open":""}>
    <summary>
      <span class="cc-df-path">${r?`<em>${k(r)}</em> `:""}${k(t.path)}${t.was?` <small>from ${k(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${k(t.added)}</b> <b class="del">−${k(t.removed)}</b>${o.length?` <span class="cc-pill${c?" warn":""}">${Tt(o.length,"comment")}</span>`:""}</span>
    </summary>
    ${i.length?`<div class="cc-df-stale">${Qe(i,s)}</div>`:""}
    ${u||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function an(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e;if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((n)=>{let o=n.comments??[],a=new Map;for(let f of o){if(!f.reply_to)continue;let p=a.get(f.reply_to)??[];p.push(f),a.set(f.reply_to,p)}let i=n.files.reduce((f,p)=>f+(Number(p.added)||0),0),c=n.files.reduce((f,p)=>f+(Number(p.removed)||0),0),r=Number(n.more)||0,u=n.files.findIndex((f)=>o.some((p)=>p.path===f.path)),d=u>=0?u:0,l=`<div class="cc-df-head">${n.title?`<strong>${k(n.title)}</strong>`:""}<span>${Tt(n.files.length+r,"file")} changed</span><span class="cc-df-count"><b class="add">+${i}</b> <b class="del">−${c}</b></span></div>`,m=n.files.map((f,p)=>xo(f,o,a,p===d)).join("");return`<div class="cc-df" data-key="diff-${k(n.id)}">${l}${m}${r?`<p class="cc-muted">${Tt(r,"more file")} not shown.</p>`:""}</div>`}).join("")}var sn=96,Ue=1200,ko={read:["Read","Read file"],"read file":["Read","Read file"],"code read":["Read","Read file"],"file read":["Read","Read file"],view:["Read","Read file"],edit:["Edited","Edited file"],"edit file":["Edited","Edited file"],"str replace":["Edited","Edited file"],"code edit":["Edited","Edited file"],"code replace":["Edited","Edited file"],patch:["Edited","Edited file"],"apply patch":["Edited","Edited file"],"multi edit":["Edited","Edited file"],write:["Wrote","Wrote file"],"write file":["Wrote","Wrote file"],"create file":["Wrote","Wrote file"],delete:["Deleted","Deleted file"],"delete file":["Deleted","Deleted file"],remove:["Deleted","Deleted file"],shell:["Ran","Ran command"],bash:["Ran","Ran command"],exec:["Ran","Ran command"],execute:["Ran","Ran command"],run:["Ran","Ran command"],"run command":["Ran","Ran command"],terminal:["Ran","Ran command"],grep:["Searched","Searched code"],search:["Searched","Searched code"],"code grep":["Searched","Searched code"],"code search":["Searched","Searched code"],"text search":["Searched","Searched code"],"search files":["Searched","Searched code"],glob:["Listed","Listed files"],find:["Listed","Listed files"],"find files":["Listed","Listed files"],"repo find":["Listed","Listed files"],"list files":["Listed","Listed files"],"web search":["Searched the web for","Searched the web"],"web fetch":["Fetched","Fetched page"],"web read":["Fetched","Fetched page"],fetch:["Fetched","Fetched page"],agent:["Delegated","Delegated task"],task:["Delegated","Delegated task"],"todo write":["Updated tasks","Updated tasks"],"task create":["Created task","Created task"],"task update":["Updated task","Updated task"]},yo=["path","file_path","command","pattern","query","url","prompt","title"];function xe(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=sn)return e;return`${e.slice(0,sn-1)}…`}function vo(t){if(!t||!t.trimStart().startsWith("{"))return null;try{let e=JSON.parse(t);return e&&typeof e==="object"&&!Array.isArray(e)?e:null}catch{return null}}function $o(t){return t.replace(/^mcp__[^_]+(?:_[^_]+)*__/,"").replace(/^ccx[_-]/i,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[._/-]+/g," ").replace(/\s+/g," ").trim().toLowerCase()}function Mo(t){if(t.description?.trim())return xe(t.description);let e=vo(t.input),s=typeof e?.description==="string"?e.description.trim():"";if(s)return xe(s);let n=t.arg?.trim()??"";if(n&&/^[\[{]/.test(n))n="";if(!n&&e)for(let r of yo){let u=e[r];if(typeof u==="string"&&u.trim()){n=u.trim();break}}let o=$o(t.tool),a=ko[o],i=n?xe(n):"";if(a)return i?`${a[0]} ${i}`:a[1];let c=o?`${o[0].toUpperCase()}${o.slice(1)}`:t.tool;return i?`${c}: ${i}`:c}function So(t){let e=(t.result??"").replace(/\r/g,"").split(`
`).map((n)=>n.replace(/^[=\-\s]+|[=\-\s]+$/g,"").trim()).filter(Boolean),s=e[e.length-1];if(s)return xe(s);return t.reason?xe(t.reason):""}function Lo(t){if(t.length<=Ue)return t;return`${t.slice(0,Ue)}
… (${t.length-Ue} more chars truncated)`}function Eo(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return Gt(t)}function Ro(t){let e=t.at!=null?Ct(t.at):"",s=t.duration_ms!=null?Eo(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function To(t,e){let s=t.run?e.find((o)=>o.id===t.run):e[0],n=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!n)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function rn(t,e,s,n,o){let a=To(t,e);if(!a)return'<p class="cc-empty">Run details are not in the live rows.</p>';let i=et(a.status),c=xt(a.started),r=xt(a.finished),u=i==="working",d=c!=null&&(r!=null||u)?Gt((r??s)-c):null,l=a.role.toLowerCase()==="job",m;if(a.result&&l){let y=So(a),w=a.result.replace(/\r/g,"").replace(/\n$/,"").split(`
`).length,$=y&&y.toLowerCase()!==a.status.toLowerCase()?`<span>${k(y)}</span>`:"";m=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(a.status)}</strong>${$}</p><details class="cc-fold-inline cc-run-output" data-key="output-${k(a.id)}"><summary>Output <span class="cc-pill">${Tt(w,"line")}</span></summary><pre class="cc-pre"><code>${k(a.result)}</code></pre></details></section>`}else if(a.result)m=`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${k(a.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${pt(a.result)}</div></details></section>`;else m=`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${i}"><span class="cc-dot tone-${i}" aria-hidden="true"></span><strong>${k(a.status)}</strong>${a.progress||a.reason?`<span>${k(a.progress??a.reason)}</span>`:""}</p></section>`;let f=a.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${a.produced.map((y,w)=>{let $=yt(y.href),C=yt(y.url),A=$??C,I=A?mt(A,y.title):`<strong>${k(y.title)}</strong>`,j=C?Te(C):"",D=C&&($||j&&j!==y.title)?mt(C,j,"cc-subtle-link"):"",K=y.body?`<details class="cc-fold-inline" data-key="prod-${k(a.id)}-${w}"><summary>Read record</summary><div class="cc-prose">${pt(y.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${k(a.id)}-${w}"><div class="cc-produced-head">${y.kind?`<span class="cc-pill">${k(y.kind)}</span>`:""}${I}${D}${y.path?`<code class="cc-path-code">${k(y.path)}</code>`:""}</div>${K}</div>`}).join("")}</div></section>`:"",p=n.get(a.id),b=p&&(p.status==="loaded"||p.steps.length>0)?p.steps:a.steps,h=Boolean(b?.length||p||a.has_steps===!0||a.step_count!=null&&a.step_count>0||o&&a.has_steps!==!1),g="";if(h){let y=p?.status==="loaded"||Boolean(a.steps?.length)?"1":p?.status==="loading"?"loading":"0",w=b?.length??(a.step_count!=null?Number(a.step_count)||0:void 0),$;if(p?.status==="error"&&!p.steps.length)$=`<p class="cc-error">${k(p.error??"Failed to load tool calls.")}</p>`;else if(p?.status==="loading"&&!p.steps.length)$='<p class="cc-muted">Loading tool calls…</p>';else if(b!=null)if(!b.length)$=u?'<p class="cc-muted">No tool calls yet.</p>':'<p class="cc-muted">No tool calls recorded.</p>';else{let A=b.map((D,K)=>{let U=D.ok!==!1,H=Mo(D),Y=Ro(D),kt=U?"":'<span class="cc-step-status tone-bad">failed</span>',$t=`<span class="cc-dot tone-${U?"good":"bad"}" aria-hidden="true"></span><span class="cc-step-text">${k(H)}</span>${kt}${Y?`<span class="cc-step-meta">${k(Y)}</span>`:""}`,ut=`rstep-${k(a.id)}-${k(D.id??String(K))}`;if(D.input||D.output){let rt=D.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${k(D.input)}</code></pre></div>`:"",ot=D.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${k(Lo(D.output))}</code></pre></div>`:"";return`<li data-key="${ut}"><details><summary>${$t}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${k(D.tool)}</code></div>${rt}${ot}</div></details></li>`}return`<li class="cc-step-plain" data-key="${ut}">${$t}</li>`}).join(""),I=p?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':p?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${k(a.id)}" data-after="${k(p.next)}">Load more calls</button></div>`:"",j=p?.status==="error"?`<p class="cc-error">${k(p.error??"Failed to load more tool calls.")}</p>`:"";$=`<ol class="cc-run-steps">${A}</ol>${I}${j}`}else $='<p class="cc-muted">Open to load tool calls.</p>';let C=w!=null&&(b!=null||w>0)?` <span class="cc-pill">${p?.next!=null?`First ${Tt(w,"call")}`:Tt(w,"call")}</span>`:"";g=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${k(a.id)}" data-cc-steps-run="${k(a.id)}" data-cc-steps-loaded="${y}"${u?' data-cc-steps-live="1"':""}><summary>What it did${C}</summary>${$}</details></section>`}let x=[];if(a.dollars!=null)x.push(["Spend",me(a.dollars)]);if(a.model)x.push(["Model",a.model]);if(d)x.push(["Duration",d]);if(a.host)x.push(["Host",a.host]);if(a.about)x.push(["For",a.about]);let L=a.tokens?Object.entries(a.tokens):[],E=[];if(a.attach)E.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${k(a.attach)}</code></pre></div>`);if(L.length)E.push(`<dl class="cc-facts-grid">${L.map(([y,w])=>`<div class="cc-fact-box"><dt>${k(`${y} tokens`)}</dt><dd>${k(Number(w).toLocaleString("en-US"))}</dd></div>`).join("")}</dl>`);let B=E.length?`<details class="cc-fold-inline cc-run-details" data-key="details-${k(a.id)}"><summary>Details</summary><div class="cc-run-details-body">${E.join("")}</div></details>`:"",R=x.length||B?`<section class="cc-run-section" data-run-section="facts">${x.length?`<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${x.map(([y,w])=>`<div class="cc-fact-box"><dt>${k(y)}</dt><dd>${k(w)}</dd></div>`).join("")}</dl>`:""}${B}</section>`:"",O=a.title&&a.title!==t.title?a.title:"";return`<div class="cc-run" data-key="run-${k(a.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${i}">${k(a.status)}</span><strong>${k(a.role)}</strong>${O?`<span class="cc-muted">${k(O)}</span>`:""}</div>
    ${m}
    ${f}
    ${g}
    ${R}
  </div>`}function Be(t,e){return t.id??`${t.kind}-${e}-${Jt(t.title??t.kind)}`}function Ye(t,e,s){let n=s?t[s]:void 0,o=e?t[e]:void 0,a=t.all,i={};for(let c of[a,o,n]){if(!c)continue;for(let[r,u]of Object.entries(c))if(u!==void 0)i[r]=u}return i}function Co(t){return`<section class="cc-glance tone-${k(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${k(t.tone)}" aria-hidden="true"></span><strong>${k(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${V(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${V(t.next)}</strong>${t.why?`<span class="cc-glance-why">${V(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function Bo(t,e,s){return t.archMounts.push({key:e,doc:s}),`<div class="cc-arch-host" data-key="arch-host-${k(e)}" data-preserve data-cc-arch-key="${k(e)}"></div>`}function Ao(t,e,s){let n=(e.decisions??[]).find((o)=>o.card===s||o.id===s);if(n)return n;for(let o of Object.values(t)){let a=o.decisions?.find((i)=>i.card===s||i.id===s);if(a)return a}return}function Oo(t,e){for(let s of Object.values(t)){let n=s.prs?.find((o)=>o.id===e||o.key===e);if(n)return n}return}function zo(t,e,s,n){let o="scope"in t?t.scope:void 0,a=Ye(n.rows,o,t.id);switch(t.kind){case"text":return Cs(t);case"story":return Bs(t,e,n.storySteps.get(e)??0);case"callout":return As(t);case"risk":return Os(t);case"compare":return zs(t);case"before_after":return js(t,e);case"table":return Hs(t);case"options":{if(n.hostedCards){let i=t.card?Ao(n.rows,a,t.card):void 0,c=i?{...i,kind:"decision",card:i.card??t.card??i.id,title:i.title||t.title||"",why:i.why??t.text,options:i.options.length?i.options:t.options,recommended:i.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return we(n.hostedCards,`${e}:options:${c.id}:${s}`,c)}return Ps(t)}case"status":return Ws(t);case"change":{let i=a.prs??[],c=t.change??t.key??(t.repo&&t.number!=null?`${t.repo.split("/").pop()}#${t.number}`:void 0),r=n.hostedCards&&c&&!i.some((u)=>u.id===c||u.key===c)?Oo(n.rows,c):void 0;return Xs(t,`${e}:${s}`,r?[...i,r]:i,n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts})}case"video":return Es(t,`${e}:${s}`);case"image":return Rs(t,`${e}:${s}`);case"diagram":{let i=t.caption?`<figcaption>${V(t.caption)}</figcaption>`:"";if(t.arch)return`<figure class="cc-visual">${Bo(n,`${e}:${s}`,t.arch)}${i}</figure>`;let c=t.format??"mermaid";return n.visualMounts?.push({key:e,format:c,source:t.source??""}),`<figure class="cc-visual" data-cc-visual="${k(c)}" data-cc-visual-key="${k(e)}">${te(t.source??"",c)}${i}</figure>`}case"chart":{let i=t.caption?`<figcaption>${V(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${k(e)}">${Ls(t)}${i}</figure>`}case"code":{let i=t.caption?`<figcaption>${V(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${te(t.source,t.language??"")}${i}</figure>`}case"diff":return an(t,a.diffs??[]);case"tasks":{let i=t.items?.length?(a.tasks??[]).filter((c)=>t.items.includes(c.id)):a.tasks??[];return Gs(t,i,n.now)}case"cards":return Ys(t,`${e}:${s}`,a.decisions??[],a.prs??[],a.items??[],n.hostedCards,{archMounts:n.archMounts,visualMounts:n.visualMounts});case"live":return Js(t,a.items??[]);case"progress":return tn(t,a.items??[]);case"path":return en(t,a.items??[],`${e}:${s}`);case"timeline":return on(t,a.moments??[]);case"run":return rn(t,a.runs??[],n.now,n.runSteps,n.hasStepsLoader);case"custom":{let i=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${k(e)}" data-preserve data-cc-custom-key="${k(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${k(t.title||"Custom interactive view")}" style="height:${i}px" data-cc-frame="${k(e)}"></iframe></div>`}default:return""}}function Ze(t,e,s,n,o=!1){let a=zo(t,e,s,n),i=k(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${a}</section>`;if(n.hostedCards&&(t.kind==="options"||t.kind==="change"||t.kind==="cards")){if(o)return`<div class="cc-tab-inner cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${a}</div>`;return`<section class="cc-block kind-${i} cc-hosted-card" data-key="${k(e)}" data-cc-block="${i}">${a}</section>`}let c=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,r=t.kind==="change"&&Ke(t),u=!o&&!r&&t.title?`<h2 class="cc-block-title">${k(t.title)}</h2>`:"",d=!o&&c?`<p class="cc-block-intro">${V(t.text)}</p>`:"",l=`${u}${d}${a}`;if(o)return`<div class="cc-tab-inner" data-key="${k(e)}" data-cc-block="${i}">${l}</div>`;return`<section class="cc-block kind-${i}" data-key="${k(e)}" data-cc-block="${i}">${l}</section>`}function jo(t,e){if(t.tab)return t.tab;if(t.kind==="change"&&(t.number!=null||t.key)){let s=e.every((n)=>n.b.kind==="change");if(!t.title||s||t.title.length>28){let n=new Set(e.map((o)=>o.b.kind==="change"?o.b.repo:void 0).filter((o)=>Boolean(o)));if(t.number!=null){if(n.size>1&&t.repo)return`${t.repo.includes("/")?t.repo.split("/").pop():t.repo}#${t.number}`;return`#${t.number}`}if(t.key)return t.key}}return t.title||t.kind.replace(/_/g," ")}function cn(t,e){let s=[],n=new Set;for(let o=0;o<t.blocks.length;o++){let a=t.blocks[o],i=Be(a,o);if(a.group){if(n.has(a.group))continue;n.add(a.group);let c=a.group,r=t.blocks.map((f,p)=>({b:f,idx:p,key:Be(f,p)})).filter((f)=>f.b.group===c),u=`grp-${Jt(c)}`,d=Math.min(e.groupTabs.get(u)??0,r.length-1),l=r[d],m=r.map((f,p)=>{let b=jo(f.b,r);return`<button type="button" role="tab" aria-selected="${p===d}" class="cc-tab${p===d?" on":""}" data-cc-tab="${k(u)}" data-index="${p}">${k(b)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${k(u)}" data-cc-group-key="${k(u)}" data-cc-group-len="${r.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${k(c)}</h2><div class="cc-tablist" role="tablist">${m}</div></div><div class="cc-tabpanel" role="tabpanel">${Ze(l.b,l.key,l.idx,e,!0)}</div></section>`);continue}if(a.fold){let c=a.title||a.kind.replace(/_/g," "),r=a.text&&a.kind!=="text"&&a.kind!=="callout"&&a.kind!=="risk"&&a.kind!=="status"?`<span>${k(a.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${k(i)}"><summary><strong>${k(c)}</strong>${r}</summary><div class="cc-fold-body">${Ze(a,i,o,e,!0)}</div></details>`);continue}s.push(Ze(a,i,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${k(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${V(t.summary)}</p>`:""}
    </header>
    ${t.glance?Co(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}function Ho(t,e){if(!t.length)return[...e];if(!e.length)return t;let s=[...t],n=new Map;for(let o=0;o<s.length;o++){let a=s[o].id;if(a)n.set(a,o)}for(let o of e){let a=o.id?n.get(o.id):void 0;if(a!=null)s[a]=o;else{if(o.id)n.set(o.id,s.length);s.push(o)}}return s}class Xe extends HTMLElement{#t;#h;#r=null;#s=null;#o={};#m=null;#g=null;#b=null;#w=null;#c=new Map;#x=new Map;#i=new Map;#a=new Map;#p=new Map;#k=new Set;#l=new Map;#d=new Map;#v=new Map;#u=null;#E=new WeakSet;#R=new WeakSet;#$;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=$s,this.#h=document.createElement("div"),this.#h.className="cc-mount",this.#t.append(t,this.#h),this.#t.addEventListener("click",(e)=>this.#I(e)),this.#t.addEventListener("change",(e)=>this.#V(e)),this.#t.addEventListener("input",(e)=>this.#K(e)),this.#t.addEventListener("submit",(e)=>this.#Q(e)),this.#t.addEventListener("toggle",(e)=>this.#U(e),!0),this.#t.addEventListener("timeupdate",(e)=>this.#G(e),!0),this.addEventListener("keydown",(e)=>this.#Z(e)),this.#$=(e)=>this.#N(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#e()}connectedCallback(){if(window.addEventListener("message",this.#$),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#$),this.#C(),this.#u?.disconnect(),this.#u=null}get doc(){return this.#s}set doc(t){this.#s=t,this.#e(),this.#y()}get rows(){return this.#o}set rows(t){this.#o={...t},this.#e(),this.#y()}get now(){return this.#m}set now(t){if(this.#m=t,this.#s)this.#e()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#M(),this.#s)this.#e()}get visualRenderer(){return this.#b}set visualRenderer(t){if(this.#b=t,this.#s)this.#e()}get loadSteps(){return this.#w}set loadSteps(t){if(this.#w=t,this.#a.clear(),this.#p.clear(),this.#s)this.#e(),this.#y()}updateRows(t,e){if(typeof t==="string")this.#o={...this.#o,[t]:{...this.#o[t]??{},...e??{}}};else{let s={...this.#o};for(let[n,o]of Object.entries(t))s[n]={...s[n]??{},...o};this.#o=s}this.#e(),this.#y()}completeResponse(t,e){let s=this.#v.get(t);if(!s)return;if(e.done||e.error)this.#v.delete(t);this.#l.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#C(),this.#M(),this.#k.clear(),this.#h.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e=[],s=[],n={rows:this.#o,now:this.#m??Date.now(),storySteps:this.#c,groupTabs:this.#x,archMounts:e,visualMounts:s,runSteps:this.#a,hasStepsLoader:this.#w!==null,hostedCards:t,headless:this.hasAttribute("headless")},o=cn(this.#s,n);if(ks(this.#h,o),this.#q(),this.#j(),this.#O(),this.#P(t),this.#H(e),this.#F(),this.#b)this.#D(s);this.dataset.ccState="ready"}#T(t){if(t.getAttribute("poster")||!t.videoWidth||!t.videoHeight)return;let e=document.createElement("canvas");e.width=t.videoWidth,e.height=t.videoHeight;let s=e.getContext("2d");if(!s)return;try{s.drawImage(t,0,0,e.width,e.height);let n=e.toDataURL("image/jpeg",0.85);if(n.startsWith("data:image/"))t.setAttribute("poster",n)}catch{}delete t.dataset.ccAutoPoster}#j(){for(let t of this.#t.querySelectorAll("video[data-cc-auto-poster]")){if(t.getAttribute("poster")){delete t.dataset.ccAutoPoster;continue}let e=()=>{if(t.readyState>=2&&!t.seeking)this.#T(t)};if(t.readyState>=2&&!t.seeking){this.#T(t);continue}if(this.#R.has(t))continue;this.#R.add(t),t.addEventListener("loadeddata",e,{once:!0}),t.addEventListener("seeked",e,{once:!0}),t.addEventListener("error",()=>{delete t.dataset.ccAutoPoster},{once:!0})}}#C(){for(let t of this.#i.values())t.handle.destroy();this.#i.clear()}#H(t){let e=new Set(t.map((s)=>s.key));for(let[s,n]of this.#i)if(!e.has(s))n.handle.destroy(),this.#i.delete(s);for(let{key:s,doc:n}of t){let o=this.#t.querySelector(`[data-cc-arch-key="${CSS.escape(s)}"]`);if(!o)continue;let a=JSON.stringify(n),i=this.#i.get(s);if(i&&i.host===o){if(o.dataset.archState=i.ready?"ready":"loading",i.digest!==a)i.digest=a,i.handle.update(n);continue}if(i)i.handle.destroy();o.dataset.archState="loading";let c=gs(o,n,{compact:!1}),r={host:o,handle:c,digest:a,ready:!1};this.#i.set(s,r),c.ready.then(()=>{if(this.#i.get(s)?.handle===c)r.ready=!0,o.dataset.archState="ready"})}}#M(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#P(t){let e=this.#g;if(!e||!t){this.#M();return}let s=new Set(t.map((n)=>n.slotName));for(let[n,o]of this.#d)if(!s.has(n))o.el.remove(),this.#d.delete(n);for(let{slotName:n,card:o}of t){let a=JSON.stringify(o),i=this.#d.get(n);if(i&&i.digest===a&&i.renderer===e)continue;let c=i?.el??document.createElement("div");if(c.className="cc-card-host",c.slot=n,c.dataset.ccCardHost=o.card??o.id,!i)this.appendChild(c);c.replaceChildren(),this.#d.set(n,{el:c,digest:a,renderer:e}),e(o,c)}}#S(t,e){let s=e.scrollWidth-e.clientWidth;if(s<=3){delete t.dataset.scrollLeft,delete t.dataset.scrollRight;return}if(e.scrollLeft>3)t.dataset.scrollLeft="1";else delete t.dataset.scrollLeft;if(e.scrollLeft<s-3)t.dataset.scrollRight="1";else delete t.dataset.scrollRight}#B(t,e){if(!this.#E.has(e)){if(this.#E.add(e),e.addEventListener("scroll",()=>this.#S(t,e),{passive:!0}),typeof ResizeObserver<"u"){if(!this.#u)this.#u=new ResizeObserver(()=>this.#O());this.#u.observe(e)}}this.#S(t,e)}#A(t,e){if(e.clientWidth===0)return;let s=t.viewBox?.baseVal?.width||0,n=Number.parseFloat(t.getAttribute("width")??""),o=s>0?s:Number.isFinite(n)&&n>0?n:t.getBoundingClientRect().width,a=Math.max(240,e.clientWidth-24);if(t.style.display="block",t.style.height="auto",o>0)if(o>a*1.45){let i=Math.round(Math.min(o,Math.max(a*1.15,o*0.78)));t.style.width=`${i}px`,t.style.maxWidth="none"}else t.style.width="100%",t.style.maxWidth=`${Math.round(o)}px`}#O(){for(let t of this.#t.querySelectorAll("[data-cc-scroll-box]")){let e=t.querySelector("[data-cc-scroll-track]");if(!e)continue;if(e.classList.contains("cc-visual-stage")){let s=e.querySelector("svg");if(s)this.#A(s,e)}this.#B(t,e)}}#W(t){let e=t.querySelector("svg");if(!e||e.closest(".cc-arch-host")||e.classList.contains("cc-svg-chart"))return;let s=t.querySelector("[data-cc-scroll-box]"),n=s?.querySelector("[data-cc-scroll-track]")??null;if(!s||!n){let o=t.querySelector(":scope > figcaption"),a=Array.from(t.childNodes).filter((c)=>c!==o);if(!a.length)return;s=document.createElement("div"),s.className="cc-scroll-box",s.dataset.ccScrollBox="",n=document.createElement("div"),n.className="cc-scroll-track cc-visual-stage",n.dataset.ccScrollTrack="",n.tabIndex=0;for(let c of a)n.appendChild(c);let i=document.createElement("span");if(i.className="cc-scroll-hint",i.setAttribute("aria-hidden","true"),i.textContent="Scroll →",s.append(n,i),o)t.insertBefore(s,o);else t.appendChild(s)}this.#A(e,n),this.#B(s,n),requestAnimationFrame(()=>{if(s&&n)this.#S(s,n)})}#D(t){let e=this.#b;if(!e)return;for(let{key:s,format:n,source:o}of t){let a=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(!a)continue;a.dataset.ccVisualState="loading",Promise.resolve(e(a,n,o)).then(()=>{if(a.isConnected)this.#W(a)}).catch(()=>{}).finally(()=>{if(a.isConnected)a.dataset.ccVisualState="ready"})}}#F(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(Be(s,e),s)}for(let[e]of this.#l)if(!t.has(e))this.#l.delete(e);for(let[e,s]of t){let n=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!n)continue;let o=Jt(`${s.html??""}
${s.css??""}
${s.code??""}`),a=this.#l.get(e);if(!a||a.iframe!==n||a.digest!==o){let i={iframe:n,block:s,key:e,digest:o,ready:!1};this.#l.set(e,i),n.dataset.kitState="loading",n.srcdoc=vs(e,s)}else if(a.block=s,a.ready)this.#z(a)}}#z(t){let e=t.block.scope??"all",s=Ye(this.#o,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#m??Date.now()},"*")}#N(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",n=this.#l.get(s);if(!n||t.source!==n.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":n.ready=!0,this.#z(n);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")n.iframe.dataset.kitState=e.state;if(typeof e.error==="string")n.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")n.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let o=Number(n.block.height)||80;n.iframe.style.height=`${Math.max(o,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")n.iframe.dataset.kitError=n.iframe.dataset.kitError?`${n.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":{let o=Array.isArray(e.picks)?e.picks.filter((a)=>typeof a?.card==="string"&&typeof a?.label==="string"):[];if(o.length)this.#n("cc-answers",{picks:o,fromCustom:!0});break}case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:typeof e.about==="string"?e.about:void 0,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let o=yt(e.route);if(o)this.#n("cc-open",{route:o,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#v.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#I(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let n=e.closest("[data-cc-answer]");if(n&&!n.disabled&&n.dataset.ccAnswer&&n.dataset.ccLabel){this.#n("cc-answer",{card:n.dataset.ccAnswer,label:n.dataset.ccLabel,...n.dataset.ccHead?{head:n.dataset.ccHead}:{}});return}let o=e.closest("[data-cc-step]");if(o?.dataset.ccStep&&o.dataset.index!=null){this.#c.set(o.dataset.ccStep,Number(o.dataset.index)),this.#e();return}let a=e.closest("[data-cc-tab]");if(a?.dataset.ccTab&&a.dataset.index!=null){this.#x.set(a.dataset.ccTab,Number(a.dataset.index)),this.#e();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#f(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let c=e.closest("[data-cc-seek]");if(c?.dataset.ccSeek&&c.dataset.ccAt!=null){let u=c.dataset.ccSeek,d=Number(c.dataset.ccAt),l=this.#t.querySelector(`video[data-cc-video="${CSS.escape(u)}"]`);if(l&&Number.isFinite(d))l.currentTime=d,this.#L(u,d);return}let r=e.closest("[data-cc-zoom-src]");if(r?.dataset.ccZoomSrc){let u=ie(r.dataset.ccZoomSrc);if(u){let d=r.dataset.ccZoomAlt??"",l=r.dataset.ccZoomCaption||d;this.#_(u,d,l)}return}}#_(t,e,s){if(!this.#r){let i=document.createElement("dialog");i.className="cc-lightbox",i.addEventListener("click",(c)=>{if(c.target===i)i.close()}),i.addEventListener("close",()=>{i.replaceChildren()}),this.#r=i,this.#t.append(i)}let n=document.createElement("button");n.type="button",n.className="cc-lightbox-close",n.setAttribute("aria-label","Close image"),n.textContent="×",n.addEventListener("click",()=>this.#r?.close());let o=document.createElement("figure");o.className="cc-lightbox-figure";let a=document.createElement("img");if(a.className="cc-lightbox-img",a.src=t,a.alt=e,o.append(a),s){let i=document.createElement("figcaption");i.className="cc-lightbox-caption",i.textContent=s,o.append(i)}this.#r.replaceChildren(n,o),this.#r.showModal()}#G(t){let e=t.target;if(!(e instanceof HTMLVideoElement))return;let s=e.dataset.ccVideo;if(!s)return;this.#L(s,e.currentTime)}#q(){for(let t of Array.from(this.#t.querySelectorAll("video[data-cc-video]"))){let e=t.dataset.ccVideo;if(e)this.#L(e,t.currentTime)}}#L(t,e){let s=this.#t.querySelector(`[data-cc-chapters="${CSS.escape(t)}"]`);if(!s)return;let n=Array.from(s.querySelectorAll("[data-cc-seek]")),o=0;for(let a=0;a<n.length;a++)if(Number(n[a].dataset.ccAt??0)<=e+0.05)o=a;for(let a=0;a<n.length;a++){let i=a===o;n[a].classList.toggle("on",i),n[a].setAttribute("aria-pressed",String(i))}}#V(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#K(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#U(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(!e.open||!s)return;if(e.dataset.ccStepsLoaded==="0")this.#f(s);else if(e.dataset.ccStepsLive==="1"){let n=this.#a.get(s);if(n&&n.status!=="loading"&&!n.refreshing&&n.next==null)this.#f(s,n.steps.length,!0)}}#y(){if(!this.#s){this.#k.clear();return}let t=new Set,e=this.#t.querySelectorAll("details[data-cc-steps-run]");for(let s of e){let n=s.dataset.ccStepsRun;if(!n)continue;let o=s.dataset.ccStepsLive==="1";if(o)t.add(n);let a=this.#k.has(n);if(!s.open||!o&&!a)continue;let i=this.#a.get(n);if(i){if(i.status==="loading"||i.refreshing||i.next!=null)continue;this.#f(n,i.steps.length,!0)}else if(s.dataset.ccStepsLoaded==="0")this.#f(n)}this.#k=t}#f(t,e,s=!1){let n=this.#a.get(t);if(s){if(n?.status==="loading"||n?.refreshing)return}else if(e==null&&n&&(n.status==="loading"||n.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let o=this.#w;if(!o)return;let a=e!=null&&n?n.steps:[],i=(this.#p.get(t)??0)+1;if(this.#p.set(t,i),s&&n)this.#a.set(t,{...n,refreshing:!0});else this.#a.set(t,{status:"loading",steps:a}),this.#e();Promise.resolve().then(()=>o(t,e)).then((c)=>{if(this.#p.get(t)!==i)return;let r=Array.isArray(c)?{steps:c}:c;this.#a.set(t,{status:"loaded",steps:Ho(a,r.steps),next:r.next}),this.#e()}).catch((c)=>{if(this.#p.get(t)!==i)return;let r=c instanceof Error?c.message:String(c);this.#a.set(t,{status:"error",steps:a,error:r}),this.#e()})}#Q(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),n=s?.value.trim()??"";if(!n)return;if(this.#n("cc-ask",{text:n,about:e.dataset.ccAsk}),s)s.value=""}#Z(t){if(this.#r?.open)return;if(t.metaKey||t.ctrlKey||t.altKey)return;if(t.composedPath().some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=Number(s.dataset.ccStoryLen??0),a=this.#c.get(n)??0;if(a<o-1)t.preventDefault(),this.#c.set(n,a+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let n=s.dataset.ccStoryKey,o=this.#c.get(n)??0;if(o>0)t.preventDefault(),this.#c.set(n,o-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let n=s.dataset.ccGroupKey,o=Number(s.dataset.ccGroupLen??0);if(o>1){t.preventDefault();let i=((this.#x.get(n)??0)+(t.key==="]"?1:-1)+o)%o;this.#x.set(n,i),this.#e()}}return}if(/^[1-9]$/.test(t.key)){let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function ln(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,Xe)}ln();export{ln as defineCcPage,Xe as CcPage};
