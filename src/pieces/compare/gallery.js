import { mount } from "./compare.js";
import { GALLERY_CASES } from "./gallery-data.js";

const switcherEl = document.getElementById("case-switcher");
const stageEl = document.getElementById("piece-stage");
const readoutEl = document.getElementById("host-readout");
const descEl = document.getElementById("case-blurb");

let activeCaseId = readCaseFromHash();
let handle = null;
let answerEvents = 0;

function readCaseFromHash() {
  const params = new URLSearchParams(location.hash.replace(/^#/, ""));
  const id = params.get("case");
  return GALLERY_CASES.some((c) => c.id === id) ? id : GALLERY_CASES[0].id;
}

function writeCaseHash(id) {
  const next = `#case=${encodeURIComponent(id)}`;
  if (location.hash !== next) {
    try {
      history.replaceState(null, "", next);
    } catch {}
  }
}

function renderPhaseBar(phases, slot) {
  const wrap = document.createElement("div");
  wrap.className = "vis-phases";
  wrap.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;width:100%;margin-top:4px;";
  const palette = {
    good: { bg: "#e4f4eb", bd: "#9ecfb2", fg: "#184e36" },
    warn: { bg: "#fcf4e6", bd: "#e5c384", fg: "#6e4511" },
    bad: { bg: "#fdf0ec", bd: "#e8b3a8", fg: "#7c281b" },
    info: { bg: "#ecf4fc", bd: "#b2d0ee", fg: "#1d4e89" },
    accent: { bg: "#266b5c", bd: "#266b5c", fg: "#ffffff" },
  };
  for (const phase of phases) {
    const c = palette[phase.tone] || palette.info;
    const seg = document.createElement("div");
    seg.style.cssText = `flex:${phase.pct} 1 92px;min-width:0;padding:4px 7px;border-radius:6px;border:1px solid ${c.bd};background:${c.bg};color:${c.fg};font-size:11px;font-weight:600;line-height:1.28;overflow-wrap:break-word;`;
    seg.textContent = phase.label;
    wrap.append(seg);
  }
  slot.replaceChildren(wrap);
}

function renderSpendRange(entry, slot) {
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:grid;gap:4px;margin-top:4px;";
  const track = document.createElement("div");
  track.style.cssText =
    "position:relative;height:14px;border-radius:999px;background:#e9ede7;border:1px solid #d5ddd4;overflow:hidden;";
  const qPct = Math.round((entry.quiet / entry.cap) * 100);
  const bPct = Math.round((entry.burst / entry.cap) * 100);
  const burstBar = document.createElement("span");
  burstBar.style.cssText = `position:absolute;left:0;top:0;bottom:0;width:${bPct}%;background:#e8c788;`;
  const quietBar = document.createElement("span");
  quietBar.style.cssText = `position:absolute;left:0;top:0;bottom:0;width:${qPct}%;background:#266b5c;`;
  track.append(burstBar, quietBar);
  const cap = document.createElement("div");
  cap.style.cssText =
    "display:flex;justify-content:space-between;gap:6px;font-size:11px;color:#556058;font-variant-numeric:tabular-nums;";
  cap.innerHTML = `<span>Quiet $${entry.quiet.toLocaleString()}</span><span>Burst $${entry.burst.toLocaleString()}</span>`;
  wrap.append(track, cap);
  slot.replaceChildren(wrap);
}

function updateReadout(result) {
  if (!result || !readoutEl) return;
  readoutEl.innerHTML = "";
  const items = [
    ["Pinned", `${result.pinned.label} (${result.pinned.id})`],
    ["Comparing", `${result.compared.label} (${result.compared.id})`],
    ["Matched", `${result.narrow.matched.length} of ${result.narrow.matched.length + result.narrow.excluded.length}`],
    ["Parting", result.sameAsPinned ? "Same option" : `${result.partCount} of ${result.totalRows} consequences`],
    ["Answer events", `${answerEvents} (none — comparison only)`],
  ];
  for (const [k, v] of items) {
    const chip = document.createElement("span");
    chip.className = "readout-item";
    const strong = document.createElement("strong");
    strong.textContent = `${k}: `;
    chip.append(strong, document.createTextNode(v));
    readoutEl.append(chip);
  }
}

function renderSwitcher() {
  switcherEl.replaceChildren();
  for (const item of GALLERY_CASES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "case-tab";
    btn.dataset.caseId = item.id;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(item.id === activeCaseId));

    const name = document.createElement("span");
    name.className = "case-tab-title";
    name.textContent = item.tabLabel;

    const kind = document.createElement("span");
    kind.className = "case-tab-kind";
    kind.textContent = item.kindBadge;

    btn.append(name, kind);
    btn.addEventListener("click", () => selectCase(item.id));
    switcherEl.append(btn);
  }
}

function selectCase(id) {
  const item = GALLERY_CASES.find((c) => c.id === id) ?? GALLERY_CASES[0];
  activeCaseId = item.id;
  writeCaseHash(item.id);
  renderSwitcher();

  if (descEl) descEl.textContent = item.blurb;

  handle?.destroy();
  stageEl.dataset.activeCase = item.id;

  const renderVisual =
    item.visualKind === "phases"
      ? (opt, slot) => {
          const phases = item.visuals[opt.id];
          if (phases) renderPhaseBar(phases, slot);
        }
      : item.visualKind === "spend"
        ? (opt, slot) => {
            const entry = item.visuals[opt.id];
            if (entry) renderSpendRange(entry, slot);
          }
        : undefined;

  handle = mount(stageEl, item.spec, {
    globalKeys: true,
    renderVisual,
    onCompare: (result) => updateReadout(result),
  });
  updateReadout(handle.getResult());
}

stageEl.addEventListener("cc-answer", () => {
  answerEvents += 1;
  updateReadout(handle?.getResult());
});

switcherEl.addEventListener("keydown", (ev) => {
  if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
  const idx = GALLERY_CASES.findIndex((c) => c.id === activeCaseId);
  const delta = ev.key === "ArrowRight" ? 1 : -1;
  const next = GALLERY_CASES[(idx + delta + GALLERY_CASES.length) % GALLERY_CASES.length];
  ev.preventDefault();
  selectCase(next.id);
  switcherEl.querySelector(`[data-case-id="${next.id}"]`)?.focus();
});

window.addEventListener("hashchange", () => {
  const nextId = readCaseFromHash();
  if (nextId !== activeCaseId) selectCase(nextId);
});

selectCase(activeCaseId);
document.documentElement.dataset.compareGalleryState = "ready";
