const VALID_TONES = new Set(["plain", "info", "good", "warn", "bad"]);

const DEFAULT_COPY = {
  differencesHeading: "Narrow by deciding difference",
  allValuesLabel: "All",
  filterPlaceholder: "Filter by name",
  filterLabel: "Filter options by label",
  resetLabel: "Reset",
  recommendedBadge: "Recommended",
  pinnedBadge: "Pinned",
  comparingBadge: "Comparing",
  alternativesHeading: "Alternatives",
  excludedHeading: "Outside current filter",
  sameOptionNotice: "Viewing the pinned recommendation. Choose any alternative to compare side by side.",
  pinnedExcludedNotice: "Pinned recommendation falls outside the current filter",
  showAllConsequencesLabel: "All consequences",
  showDifferencesOnlyLabel: "Differences only",
  differsBadge: "Differs",
  sameBadge: "Same",
  prevLabel: "Prev",
  nextLabel: "Next",
  emptyMatchMessage: "No options match the current combination.",
  ruledOutBadge: "Ruled out",
  consequencesHeading: "Consequences side by side",
};

const ESC_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ESC_MAP[c]);
}

function normalizeCell(raw) {
  if (raw == null) {
    return { text: "—", detail: "", tone: "plain", mark: "", diffKey: "" };
  }
  if (typeof raw === "string") {
    const text = raw;
    return { text, detail: "", tone: "plain", mark: "", diffKey: text.trim().toLowerCase() };
  }
  const text = String(raw.text ?? "—");
  const detail = raw.detail != null ? String(raw.detail) : "";
  const tone = VALID_TONES.has(raw.tone) ? raw.tone : "plain";
  const mark = raw.mark != null ? String(raw.mark) : "";
  const diffKey = (raw.diffKey != null ? String(raw.diffKey) : text).trim().toLowerCase();
  return { text, detail, tone, mark, diffKey };
}

function matchesTrait(option, diffId, value) {
  const raw = option.traits?.[diffId];
  if (Array.isArray(raw)) return raw.includes(value);
  return raw === value;
}

function matchesQuery(option, normalizedQuery) {
  if (!normalizedQuery) return true;
  const hay = `${option.label ?? ""} ${option.summary ?? ""} ${option.note ?? ""}`.toLowerCase();
  return hay.includes(normalizedQuery);
}

function whenSatisfied(diff, selected) {
  if (!diff.when) return true;
  for (const [depId, expected] of Object.entries(diff.when)) {
    if (selected[depId] !== expected) return false;
  }
  return true;
}

function descendantsOf(differences, rootId) {
  const blocked = new Set([rootId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const diff of differences) {
      if (blocked.has(diff.id) || !diff.when) continue;
      if (Object.keys(diff.when).some((dep) => blocked.has(dep))) {
        blocked.add(diff.id);
        grew = true;
      }
    }
  }
  return blocked;
}

export function validate(spec) {
  if (!spec || typeof spec !== "object") return ["compare spec must be an object"];
  const problems = [];

  if (!Array.isArray(spec.options) || spec.options.length < 2) {
    problems.push("options must contain at least 2 options");
  }
  if (!Array.isArray(spec.differences)) {
    problems.push("differences must be an array");
  }
  if (!Array.isArray(spec.consequences) || spec.consequences.length === 0) {
    problems.push("consequences must contain at least 1 consequence definition");
  }

  const optionIds = new Set();
  if (Array.isArray(spec.options)) {
    for (let i = 0; i < spec.options.length; i++) {
      const opt = spec.options[i];
      if (!opt || typeof opt !== "object") {
        problems.push(`options[${i}] must be an object`);
        continue;
      }
      if (typeof opt.id !== "string" || !opt.id.trim()) {
        problems.push(`options[${i}].id must be a non-empty string`);
      } else if (optionIds.has(opt.id)) {
        problems.push(`duplicate option id "${opt.id}"`);
      } else {
        optionIds.add(opt.id);
      }
      if (typeof opt.label !== "string" || !opt.label.trim()) {
        problems.push(`option "${opt.id ?? i}" requires a non-empty label`);
      }
    }
  }

  if (typeof spec.recommendedId !== "string" || !optionIds.has(spec.recommendedId)) {
    problems.push(`recommendedId "${String(spec.recommendedId ?? "")}" does not match any option`);
  }
  if (spec.initialCompareId != null && !optionIds.has(spec.initialCompareId)) {
    problems.push(`initialCompareId "${String(spec.initialCompareId)}" does not match any option`);
  }

  const diffMap = new Map();
  if (Array.isArray(spec.differences)) {
    for (let i = 0; i < spec.differences.length; i++) {
      const diff = spec.differences[i];
      if (!diff || typeof diff !== "object") {
        problems.push(`differences[${i}] must be an object`);
        continue;
      }
      if (typeof diff.id !== "string" || !diff.id.trim()) {
        problems.push(`differences[${i}].id must be a non-empty string`);
      } else if (diffMap.has(diff.id)) {
        problems.push(`duplicate difference id "${diff.id}"`);
      } else {
        const valSet = new Set();
        if (!Array.isArray(diff.values) || diff.values.length === 0) {
          problems.push(`difference "${diff.id}" must declare at least 1 value`);
        } else {
          for (const val of diff.values) {
            if (!val || typeof val.value !== "string" || !val.value.trim()) {
              problems.push(`difference "${diff.id}" has a value missing a non-empty "value"`);
            } else if (valSet.has(val.value)) {
              problems.push(`difference "${diff.id}" has duplicate value "${val.value}"`);
            } else {
              valSet.add(val.value);
            }
          }
        }
        diffMap.set(diff.id, valSet);
      }
    }
    for (const diff of spec.differences) {
      if (!diff || typeof diff !== "object" || !diff.when) continue;
      for (const [depId, depVal] of Object.entries(diff.when)) {
        const vals = diffMap.get(depId);
        if (!vals) {
          problems.push(`difference "${diff.id}".when references unknown difference "${depId}"`);
        } else if (depId === diff.id) {
          problems.push(`difference "${diff.id}".when cannot reference itself`);
        } else if (!vals.has(depVal)) {
          problems.push(`difference "${diff.id}".when references unknown value "${depVal}" on "${depId}"`);
        }
      }
    }
  }

  const consequenceIds = new Set();
  if (Array.isArray(spec.consequences)) {
    for (let i = 0; i < spec.consequences.length; i++) {
      const c = spec.consequences[i];
      if (!c || typeof c !== "object" || typeof c.id !== "string" || !c.id.trim()) {
        problems.push(`consequences[${i}].id must be a non-empty string`);
      } else if (consequenceIds.has(c.id)) {
        problems.push(`duplicate consequence id "${c.id}"`);
      } else {
        consequenceIds.add(c.id);
      }
      if (!c || typeof c.label !== "string" || !c.label.trim()) {
        problems.push(`consequences[${i}].label must be a non-empty string`);
      }
    }
  }

  return problems;
}

function pruneSelections(spec, rawSelected, rawOrder) {
  const diffById = new Map(spec.differences.map((d) => [d.id, d]));
  const selected = {};
  for (const [id, val] of Object.entries(rawSelected || {})) {
    const diff = diffById.get(id);
    if (!diff || typeof val !== "string") continue;
    if (diff.values.some((v) => v.value === val)) {
      selected[id] = val;
    }
  }

  let changed = true;
  while (changed) {
    changed = false;
    for (const id of Object.keys(selected)) {
      const diff = diffById.get(id);
      if (!diff || !whenSatisfied(diff, selected)) {
        delete selected[id];
        changed = true;
      }
    }
  }

  const order = [];
  for (const id of rawOrder || []) {
    if (id in selected && !order.includes(id)) order.push(id);
  }
  for (const diff of spec.differences) {
    if (diff.id in selected && !order.includes(diff.id)) order.push(diff.id);
  }

  return { selected, order };
}

export function getActiveDifferences(spec, selected = {}) {
  const clean = pruneSelections(spec, selected, []).selected;
  return spec.differences.filter((diff) => whenSatisfied(diff, clean));
}

function defaultCompareId(spec, matched) {
  const nonPinnedMatched = matched.find((o) => o.id !== spec.recommendedId);
  if (
    spec.initialCompareId &&
    spec.initialCompareId !== spec.recommendedId &&
    matched.some((o) => o.id === spec.initialCompareId)
  ) {
    return spec.initialCompareId;
  }
  if (nonPinnedMatched) return nonPinnedMatched.id;
  if (matched.length > 0) return matched[0].id;
  if (spec.initialCompareId && spec.options.some((o) => o.id === spec.initialCompareId)) {
    return spec.initialCompareId;
  }
  const firstAlt = spec.options.find((o) => o.id !== spec.recommendedId);
  return firstAlt ? firstAlt.id : spec.recommendedId;
}

export function createState(spec, initial = {}) {
  const { selected, order } = pruneSelections(spec, initial.selected, initial.order);
  const query = typeof initial.query === "string" ? initial.query : "";
  const baseState = {
    selected,
    order,
    query,
    comparedId: null,
    differencesOnly: Boolean(initial.differencesOnly),
    showExcluded: Boolean(initial.showExcluded),
  };
  const nar = narrow(spec, baseState);
  const optionIds = new Set(spec.options.map((o) => o.id));
  const comparedId =
    initial.comparedId && optionIds.has(initial.comparedId)
      ? initial.comparedId
      : defaultCompareId(spec, nar.matched);

  return { ...baseState, comparedId };
}

export function narrow(spec, state) {
  const { selected, order } = pruneSelections(spec, state?.selected, state?.order);
  const normalizedQuery = String(state?.query ?? "").trim().toLowerCase();
  const activeDefs = spec.differences.filter((d) => whenSatisfied(d, selected));

  const matched = [];
  const excluded = [];

  for (const option of spec.options) {
    const failedDifferences = [];
    for (const diff of activeDefs) {
      const want = selected[diff.id];
      if (want != null && !matchesTrait(option, diff.id, want)) {
        failedDifferences.push(diff.id);
      }
    }
    const failedQuery = !matchesQuery(option, normalizedQuery);
    if (failedDifferences.length === 0 && !failedQuery) {
      matched.push(option);
    } else {
      excluded.push({ option, failedDifferences, failedQuery });
    }
  }

  const activeDifferences = activeDefs.map((diff) => {
    const skip = descendantsOf(spec.differences, diff.id);
    const basePool = spec.options.filter((option) => {
      if (!matchesQuery(option, normalizedQuery)) return false;
      for (const other of activeDefs) {
        if (skip.has(other.id)) continue;
        const want = selected[other.id];
        if (want != null && !matchesTrait(option, other.id, want)) return false;
      }
      return true;
    });
    const valueCounts = {};
    for (const v of diff.values) {
      valueCounts[v.value] = basePool.filter((o) => matchesTrait(o, diff.id, v.value)).length;
    }
    return {
      ...diff,
      selectedValue: selected[diff.id] ?? null,
      allCount: basePool.length,
      valueCounts,
    };
  });

  const pinnedExcludedEntry = excluded.find((e) => e.option.id === spec.recommendedId) ?? null;
  const hasActiveFilters = order.length > 0 || normalizedQuery.length > 0;

  return {
    activeDifferences,
    selected,
    order,
    query: normalizedQuery,
    matched,
    excluded,
    pinnedMatched: pinnedExcludedEntry === null,
    pinnedExclusion: pinnedExcludedEntry
      ? {
          failedDifferences: pinnedExcludedEntry.failedDifferences,
          failedQuery: pinnedExcludedEntry.failedQuery,
        }
      : null,
    hasActiveFilters,
  };
}

export function resolveComparison(spec, state) {
  const nar = narrow(spec, state);
  const byId = new Map(spec.options.map((o) => [o.id, o]));
  const pinned = byId.get(spec.recommendedId) ?? spec.options[0];
  const compared =
    (state?.comparedId ? byId.get(state.comparedId) : null) ??
    byId.get(defaultCompareId(spec, nar.matched)) ??
    pinned;

  const sameAsPinned = compared.id === pinned.id;
  const matchedIds = new Set(nar.matched.map((o) => o.id));
  const comparedIsExcluded = !matchedIds.has(compared.id);

  const rows = spec.consequences.map((def) => {
    const pinnedCell = normalizeCell(pinned.consequences?.[def.id]);
    const comparedCell = normalizeCell(compared.consequences?.[def.id]);
    const differs = !sameAsPinned && pinnedCell.diffKey !== comparedCell.diffKey;
    return {
      id: def.id,
      label: def.label,
      hint: def.hint ?? "",
      pinned: pinnedCell,
      compared: comparedCell,
      differs,
    };
  });

  const partCount = rows.reduce((acc, row) => acc + (row.differs ? 1 : 0), 0);
  const firstParting = rows.find((row) => row.differs) ?? null;
  const differencesOnly = Boolean(state?.differencesOnly);
  const visibleRows =
    differencesOnly && !sameAsPinned && partCount > 0 ? rows.filter((row) => row.differs) : rows;

  return {
    narrow: nar,
    pinned,
    compared,
    sameAsPinned,
    comparedIsExcluded,
    rows,
    visibleRows,
    partCount,
    totalRows: rows.length,
    firstParting,
  };
}

function autoTrackCompared(spec, nextState) {
  const nar = narrow(spec, nextState);
  if (nar.matched.length === 0) return nextState;
  const matchedIds = new Set(nar.matched.map((o) => o.id));
  if (
    nextState.comparedId &&
    matchedIds.has(nextState.comparedId) &&
    (nextState.comparedId !== spec.recommendedId || nar.matched.length === 1)
  ) {
    return nextState;
  }
  const firstAlt = nar.matched.find((o) => o.id !== spec.recommendedId);
  return {
    ...nextState,
    comparedId: firstAlt ? firstAlt.id : nar.matched[0].id,
  };
}

export function reduceState(spec, state, action) {
  const current = createState(spec, state);
  switch (action.type) {
    case "select-difference": {
      const nextSelected = { ...current.selected };
      const nextOrder = current.order.filter((id) => id !== action.id);
      if (action.value == null || nextSelected[action.id] === action.value) {
        delete nextSelected[action.id];
      } else {
        nextSelected[action.id] = action.value;
        nextOrder.push(action.id);
      }
      const pruned = pruneSelections(spec, nextSelected, nextOrder);
      return autoTrackCompared(spec, { ...current, ...pruned });
    }
    case "clear-difference": {
      if (!(action.id in current.selected)) return current;
      const nextSelected = { ...current.selected };
      delete nextSelected[action.id];
      const nextOrder = current.order.filter((id) => id !== action.id);
      const pruned = pruneSelections(spec, nextSelected, nextOrder);
      return autoTrackCompared(spec, { ...current, ...pruned });
    }
    case "pop-difference": {
      if (current.order.length === 0) return current;
      const lastId = current.order[current.order.length - 1];
      const nextSelected = { ...current.selected };
      delete nextSelected[lastId];
      const nextOrder = current.order.slice(0, -1);
      const pruned = pruneSelections(spec, nextSelected, nextOrder);
      return autoTrackCompared(spec, { ...current, ...pruned });
    }
    case "set-query": {
      const query = String(action.query ?? "");
      if (query === current.query) return current;
      return autoTrackCompared(spec, { ...current, query });
    }
    case "compare": {
      if (!spec.options.some((o) => o.id === action.optionId)) return current;
      return { ...current, comparedId: action.optionId };
    }
    case "step": {
      const delta = action.delta < 0 ? -1 : 1;
      const nar = narrow(spec, current);
      const matchedAlts = nar.matched.filter((o) => o.id !== spec.recommendedId);
      const allAlts = spec.options.filter((o) => o.id !== spec.recommendedId);
      const comparedIsMatchedAlt = matchedAlts.some((o) => o.id === current.comparedId);
      const ring =
        matchedAlts.length > 0 && (comparedIsMatchedAlt || current.comparedId === spec.recommendedId)
          ? matchedAlts
          : allAlts;
      if (ring.length === 0) return current;
      const idx = ring.findIndex((o) => o.id === current.comparedId);
      const nextIdx =
        idx < 0
          ? delta > 0
            ? 0
            : ring.length - 1
          : (idx + delta + ring.length) % ring.length;
      return { ...current, comparedId: ring[nextIdx].id };
    }
    case "toggle-differences-only":
      return { ...current, differencesOnly: !current.differencesOnly };
    case "toggle-excluded":
      return { ...current, showExcluded: !current.showExcluded };
    case "reset":
      return createState(spec, {
        selected: {},
        order: [],
        query: "",
        differencesOnly: current.differencesOnly,
        showExcluded: false,
      });
    default:
      return current;
  }
}

export const STYLES = `
:host {
  --cc-bg: #f7f8f6; --cc-paper: #ffffff; --cc-panel: #f3f5f1;
  --cc-ink: #1d2420; --cc-ink-2: #424e46; --cc-muted: #66706a; --cc-line: #dfe4de;
  --cc-accent: #266b5c; --cc-accent-soft: #eaf3ee;
  --cc-good: #246b4d; --cc-good-soft: #e9f5ee;
  --cc-warn: #a66a1d; --cc-warn-soft: #fcf4e6;
  --cc-bad: #b23f2c; --cc-bad-soft: #fdf0ec;
  --cc-info: #2a78d6; --cc-info-soft: #ecf4fc;
  --cc-radius: 14px;
  --cc-font: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
  --cc-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  display: block; max-width: 100%; overflow-x: clip; color: var(--cc-ink);
  font: 14px/1.5 var(--cc-font); -webkit-font-smoothing: antialiased;
}
*, *::before, *::after { box-sizing: border-box; }
h2, h3, h4, p, ul, ol { margin: 0; }
button, input { font: inherit; color: inherit; }
button { border: 0; background: none; padding: 0; cursor: pointer; touch-action: manipulation; }
button:disabled { opacity: 0.45; cursor: default; }
:focus-visible { outline: 2.5px solid var(--cc-accent); outline-offset: 2px; border-radius: 6px; }

.cmp { display: grid; gap: 14px; min-width: 0; max-width: 100%; }
.cmp-head { display: grid; gap: 4px; min-width: 0; }
.cmp-title { font-size: clamp(18px, 2vw, 22px); font-weight: 650; line-height: 1.25; letter-spacing: -0.015em; overflow-wrap: break-word; }
.cmp-subtitle { color: var(--cc-ink-2); font-size: 13.5px; max-width: 74ch; overflow-wrap: break-word; }
.cmp-panel { background: var(--cc-paper); border: 1px solid var(--cc-line); border-radius: var(--cc-radius); padding: 14px 16px; min-width: 0; max-width: 100%; box-shadow: 0 1px 3px rgba(20, 36, 28, 0.03); }

.cmp-narrow { display: grid; gap: 12px; }
.cmp-narrow-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; min-width: 0; }
.cmp-eyebrow { font-size: 11px; font-weight: 650; letter-spacing: 0.06em; text-transform: uppercase; color: var(--cc-muted); }
.cmp-status { font-size: 12.5px; color: var(--cc-ink-2); font-variant-numeric: tabular-nums; }
.cmp-status strong { color: var(--cc-ink); }
.cmp-diff-list { display: grid; gap: 10px; min-width: 0; }
.cmp-diff { display: grid; gap: 6px; min-width: 0; }
.cmp-diff-prompt { font-size: 13px; font-weight: 600; color: var(--cc-ink); overflow-wrap: break-word; }
.cmp-chips { display: flex; flex-wrap: wrap; gap: 6px; min-width: 0; }
.cmp-chip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 11px; min-height: 36px; max-width: 100%; border: 1px solid var(--cc-line); border-radius: 999px; background: var(--cc-panel); color: var(--cc-ink-2); font-size: 12.5px; font-weight: 550; text-align: left; overflow-wrap: break-word; transition: border-color 120ms, background-color 120ms, color 120ms; }
.cmp-chip:hover { border-color: var(--cc-accent); color: var(--cc-ink); }
.cmp-chip[aria-pressed="true"] { background: var(--cc-accent); border-color: var(--cc-accent); color: #ffffff; font-weight: 600; }
.cmp-chip.zero:not([aria-pressed="true"]) { opacity: 0.62; }
.cmp-chip-count { display: inline-flex; align-items: center; justify-content: center; min-width: 20px; padding: 1px 6px; border-radius: 999px; background: rgba(29, 36, 32, 0.08); font-size: 11px; font-variant-numeric: tabular-nums; flex-shrink: 0; }
.cmp-chip[aria-pressed="true"] .cmp-chip-count { background: rgba(255, 255, 255, 0.22); color: #ffffff; }
.cmp-chip-hint { font-size: 11.5px; font-weight: 450; color: var(--cc-muted); }
.cmp-chip[aria-pressed="true"] .cmp-chip-hint { color: rgba(255, 255, 255, 0.85); }

.cmp-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; padding-top: 4px; border-top: 1px solid var(--cc-line); }
.cmp-search-wrap { display: flex; align-items: center; gap: 6px; flex: 1 1 200px; max-width: 320px; min-width: 0; padding: 0 10px; min-height: 36px; border: 1px solid var(--cc-line); border-radius: 9px; background: var(--cc-bg); }
.cmp-search-wrap:focus-within { border-color: var(--cc-accent); background: var(--cc-paper); }
.cmp-search-slash { font: 600 12px/1 var(--cc-mono); color: var(--cc-muted); flex-shrink: 0; }
.cmp-search { width: 100%; min-width: 0; border: 0; background: transparent; padding: 6px 0; font-size: 13px; outline: none; }
.cmp-crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-width: 0; }
.cmp-crumb { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; min-height: 32px; border: 1px solid #c3d9ca; border-radius: 999px; background: var(--cc-accent-soft); color: var(--cc-accent); font-size: 12px; font-weight: 600; max-width: 100%; overflow-wrap: break-word; }
.cmp-crumb:hover { background: #dcece3; }
.cmp-reset { padding: 5px 10px; min-height: 32px; border: 1px solid var(--cc-line); border-radius: 8px; background: var(--cc-paper); color: var(--cc-ink-2); font-size: 12px; font-weight: 600; }
.cmp-reset:hover { border-color: var(--cc-ink-2); color: var(--cc-ink); }

.cmp-mobile-bar { display: none; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 12px; border-radius: 10px; background: var(--cc-accent-soft); border: 1px solid #c2dccb; font-size: 12.5px; color: var(--cc-ink); min-width: 0; }
.cmp-mobile-bar-text { min-width: 0; overflow-wrap: break-word; }

.cmp-work { display: grid; grid-template-columns: minmax(240px, 292px) minmax(0, 1fr); gap: 14px; align-items: start; min-width: 0; }
.cmp-rail { display: grid; gap: 10px; min-width: 0; }
.cmp-rail-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.cmp-opt-list { display: grid; gap: 6px; min-width: 0; }
.cmp-opt { display: grid; gap: 3px; width: 100%; min-width: 0; padding: 9px 11px; min-height: 44px; border: 1px solid var(--cc-line); border-radius: 10px; background: var(--cc-paper); text-align: left; transition: border-color 120ms, background-color 120ms; }
.cmp-opt:hover { border-color: #9fb4a7; background: #fafcf9; }
.cmp-opt.pinned { border-color: #9ec5ae; background: var(--cc-accent-soft); }
.cmp-opt.active { border-color: var(--cc-accent); box-shadow: inset 3px 0 0 var(--cc-accent); background: #f4faf6; }
.cmp-opt.ruled-out { background: #fafaf8; border-style: dashed; }
.cmp-opt.ruled-out .cmp-opt-label { color: var(--cc-ink-2); }
.cmp-opt.excluded-item { opacity: 0.78; }
.cmp-opt-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 6px; min-width: 0; }
.cmp-opt-label { font-size: 13px; font-weight: 600; color: var(--cc-ink); overflow-wrap: break-word; }
.cmp-opt-note { font-size: 12px; color: var(--cc-muted); line-height: 1.38; overflow-wrap: break-word; }

.cmp-badge { display: inline-flex; align-items: center; padding: 1px 7px; border-radius: 999px; font-size: 11px; font-weight: 600; line-height: 1.4; background: var(--cc-panel); color: var(--cc-ink-2); white-space: nowrap; flex-shrink: 0; }
.cmp-badge.rec { background: #d4ebde; color: var(--cc-accent); }
.cmp-badge.pin { background: var(--cc-accent); color: #ffffff; }
.cmp-badge.cmp-tag { background: var(--cc-info-soft); color: var(--cc-info); }
.cmp-badge.warn { background: var(--cc-warn-soft); color: var(--cc-warn); }
.cmp-badge.bad { background: var(--cc-bad-soft); color: var(--cc-bad); }
.cmp-badge.good { background: var(--cc-good-soft); color: var(--cc-good); }

.cmp-empty-box { display: grid; gap: 8px; padding: 12px; border: 1px solid #ebd3a7; border-radius: 10px; background: var(--cc-warn-soft); color: #6e4511; font-size: 12.5px; }
.cmp-excluded-box { border-top: 1px solid var(--cc-line); padding-top: 8px; display: grid; gap: 8px; min-width: 0; }
.cmp-excluded-toggle { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-height: 36px; padding: 5px 8px; border-radius: 8px; background: var(--cc-panel); color: var(--cc-ink-2); font-size: 12px; font-weight: 600; text-align: left; }
.cmp-excluded-toggle:hover { color: var(--cc-ink); }

.cmp-stage { display: grid; gap: 12px; min-width: 0; }
.cmp-stage-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; }
.cmp-stage-nav { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.cmp-btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; padding: 6px 11px; min-height: 36px; border: 1px solid var(--cc-line); border-radius: 8px; background: var(--cc-paper); color: var(--cc-ink); font-size: 12.5px; font-weight: 600; white-space: nowrap; flex-shrink: 0; }
.cmp-btn:hover:not(:disabled) { border-color: var(--cc-accent); background: var(--cc-panel); }
.cmp-btn[aria-pressed="true"] { border-color: var(--cc-accent); background: var(--cc-accent-soft); color: var(--cc-accent); }
.cmp-notice { padding: 9px 12px; border-radius: 9px; border: 1px solid #ebd3a7; background: var(--cc-warn-soft); color: #6e4511; font-size: 12.5px; overflow-wrap: break-word; }
.cmp-notice.info { border-color: #b8d4f0; background: var(--cc-info-soft); color: #1d4e89; }

.cmp-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; min-width: 0; }
.cmp-side { display: grid; align-content: start; gap: 6px; padding: 12px 13px; border: 1px solid var(--cc-line); border-radius: 11px; background: #fcfdfc; min-width: 0; }
.cmp-side.pinned { border-color: #9dc5ae; background: var(--cc-accent-soft); }
.cmp-side.compared { border-color: #b7c9e2; background: #f9fbfe; }
.cmp-side-tags { display: flex; flex-wrap: wrap; gap: 5px; }
.cmp-side-title { font-size: 15px; font-weight: 650; line-height: 1.3; color: var(--cc-ink); overflow-wrap: break-word; }
.cmp-side-summary { font-size: 12.5px; color: var(--cc-ink-2); line-height: 1.45; overflow-wrap: break-word; }
.cmp-side-reason { font-size: 12px; color: var(--cc-warn); line-height: 1.4; overflow-wrap: break-word; }
.cmp-visual-slot { margin-top: 4px; min-width: 0; max-width: 100%; overflow: hidden; }

.cmp-parting-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 11px; border-radius: 9px; background: var(--cc-panel); border: 1px solid var(--cc-line); font-size: 12.5px; min-width: 0; }
.cmp-parting-summary { color: var(--cc-ink-2); overflow-wrap: break-word; }
.cmp-parting-summary strong { color: var(--cc-ink); }
.cmp-seg { display: inline-flex; border: 1px solid var(--cc-line); border-radius: 8px; background: var(--cc-paper); overflow: hidden; max-width: 100%; }
.cmp-seg button { padding: 5px 10px; min-height: 32px; font-size: 12px; font-weight: 600; color: var(--cc-ink-2); }
.cmp-seg button + button { border-left: 1px solid var(--cc-line); }
.cmp-seg button[aria-pressed="true"] { background: var(--cc-accent); color: #ffffff; }

.cmp-rows { display: grid; gap: 6px; min-width: 0; }
.cmp-row-head { display: grid; grid-template-columns: minmax(135px, 180px) minmax(0, 1fr) minmax(0, 1fr); gap: 10px; padding: 4px 10px; font-size: 11px; font-weight: 650; letter-spacing: 0.05em; text-transform: uppercase; color: var(--cc-muted); }
.cmp-row { display: grid; grid-template-columns: minmax(135px, 180px) minmax(0, 1fr) minmax(0, 1fr); gap: 10px; align-items: stretch; padding: 10px; border: 1px solid var(--cc-line); border-radius: 10px; background: var(--cc-paper); min-width: 0; }
.cmp-row.differs { border-left: 3.5px solid var(--cc-accent); background: #fcfefd; }
.cmp-row.same { background: #fafbf9; }
.cmp-row-meta { display: grid; align-content: start; gap: 4px; min-width: 0; }
.cmp-row-label-wrap { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
.cmp-row-label { font-size: 13px; font-weight: 650; color: var(--cc-ink); overflow-wrap: break-word; }
.cmp-row-hint { font-size: 11.5px; color: var(--cc-muted); line-height: 1.35; overflow-wrap: break-word; }

.cmp-cell { display: grid; align-content: start; gap: 3px; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--cc-line); background: var(--cc-bg); min-width: 0; }
.cmp-cell.tone-good { background: var(--cc-good-soft); border-color: #c3e2cf; }
.cmp-cell.tone-warn { background: var(--cc-warn-soft); border-color: #ebd3a7; }
.cmp-cell.tone-bad { background: var(--cc-bad-soft); border-color: #ecc0b6; }
.cmp-cell.tone-info { background: var(--cc-info-soft); border-color: #bdd6f1; }
.cmp-cell-text { font-size: 13px; font-weight: 550; color: var(--cc-ink); line-height: 1.4; overflow-wrap: break-word; }
.cmp-cell.tone-good .cmp-cell-text { color: #194d36; }
.cmp-cell.tone-warn .cmp-cell-text { color: #6e4511; }
.cmp-cell.tone-bad .cmp-cell-text { color: #7c281b; }
.cmp-cell.tone-info .cmp-cell-text { color: #1d4e89; }
.cmp-cell-detail { font-size: 12px; color: var(--cc-ink-2); line-height: 1.38; overflow-wrap: break-word; }
.cmp-cell-mark { font-size: 11px; font-family: var(--cc-mono); color: var(--cc-muted); overflow-wrap: break-word; }
.cmp-cell-col-tag { display: none; font-size: 11px; font-weight: 650; color: var(--cc-muted); overflow-wrap: break-word; }

.cmp-problems { padding: 12px 14px; border: 1px solid #ecc0b6; border-radius: 10px; background: var(--cc-bad-soft); color: var(--cc-bad); font-size: 13px; }
.cmp-problems ul { margin-top: 6px; padding-left: 18px; }

@media (max-width: 859px) {
  .cmp-work { grid-template-columns: minmax(0, 1fr); }
  .cmp-mobile-bar { display: flex; }
}
@media (max-width: 640px) {
  .cmp-panel { padding: 12px; }
  .cmp-pair { gap: 8px; }
  .cmp-side { padding: 10px; }
  .cmp-side-title { font-size: 13.5px; }
  .cmp-row-head { display: none; }
  .cmp-row { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 7px; padding: 9px; }
  .cmp-row-meta { grid-column: 1 / -1; }
  .cmp-cell { padding: 7px 8px; }
  .cmp-cell-col-tag { display: block; }
  .cmp-cell-text { font-size: 12.5px; }
  .cmp-cell-detail { font-size: 11.5px; }
  .cmp-chip, .cmp-btn, .cmp-reset, .cmp-crumb, .cmp-excluded-toggle, .cmp-seg button { min-height: 44px; }
  .cmp-search-wrap { max-width: none; min-height: 44px; }
}
@media (pointer: coarse) {
  .cmp-chip, .cmp-btn, .cmp-reset, .cmp-crumb, .cmp-excluded-toggle, .cmp-seg button, .cmp-opt { min-height: 44px; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
`.trim();

function copyOf(spec) {
  return { ...DEFAULT_COPY, ...(spec.copy ?? {}) };
}

function renderCellHtml(cell, colLabel) {
  const detail = cell.detail ? `<span class="cmp-cell-detail">${esc(cell.detail)}</span>` : "";
  const mark = cell.mark ? `<span class="cmp-cell-mark">${esc(cell.mark)}</span>` : "";
  return `<div class="cmp-cell tone-${esc(cell.tone)}"><span class="cmp-cell-col-tag">${esc(colLabel)}</span><span class="cmp-cell-text">${esc(cell.text)}</span>${detail}${mark}</div>`;
}

function renderOptionRowHtml(option, opts) {
  const { isPinned, isCompared, isExcluded, copy } = opts;
  const classes = ["cmp-opt"];
  if (isPinned) classes.push("pinned");
  if (isCompared) classes.push("active");
  if (option.ruledOut) classes.push("ruled-out");
  if (isExcluded) classes.push("excluded-item");

  const badges = [];
  if (isPinned) badges.push(`<span class="cmp-badge rec">${esc(copy.recommendedBadge)}</span>`);
  if (isCompared && !isPinned) badges.push(`<span class="cmp-badge cmp-tag">${esc(copy.comparingBadge)}</span>`);
  if (option.ruledOut) {
    badges.push(`<span class="cmp-badge warn">${esc(option.badge || copy.ruledOutBadge)}</span>`);
  } else if (option.badge) {
    badges.push(`<span class="cmp-badge">${esc(option.badge)}</span>`);
  }

  const note = option.note || option.summary || "";
  const noteHtml = note ? `<span class="cmp-opt-note">${esc(note)}</span>` : "";
  return `<button type="button" class="${classes.join(" ")}" data-compare-option="${esc(option.id)}" aria-current="${isCompared ? "true" : "false"}"><span class="cmp-opt-top"><span class="cmp-opt-label">${esc(option.label)}</span>${badges.join("")}</span>${noteHtml}</button>`;
}

function renderHtml(spec, state, result) {
  const copy = copyOf(spec);
  const { narrow: nar, pinned, compared, sameAsPinned, comparedIsExcluded, visibleRows, partCount, totalRows } = result;
  const diffLabelById = new Map(spec.differences.map((d) => [d.id, d.label]));
  const diffValueLabel = (diffId, val) => {
    const d = spec.differences.find((item) => item.id === diffId);
    return d?.values.find((v) => v.value === val)?.label ?? val;
  };

  const headHtml =
    spec.title || spec.subtitle
      ? `<header class="cmp-head">${spec.title ? `<h2 class="cmp-title">${esc(spec.title)}</h2>` : ""}${spec.subtitle ? `<p class="cmp-subtitle">${esc(spec.subtitle)}</p>` : ""}</header>`
      : "";

  const diffsHtml = nar.activeDifferences
    .map((diff) => {
      const allPressed = diff.selectedValue === null;
      const allChip = `<button type="button" class="cmp-chip" data-diff-id="${esc(diff.id)}" data-diff-val="" aria-pressed="${allPressed ? "true" : "false"}"><span>${esc(copy.allValuesLabel)}</span><span class="cmp-chip-count">${diff.allCount}</span></button>`;
      const valueChips = diff.values
        .map((v) => {
          const count = diff.valueCounts[v.value] ?? 0;
          const pressed = diff.selectedValue === v.value;
          const hint = v.hint ? `<span class="cmp-chip-hint">${esc(v.hint)}</span>` : "";
          return `<button type="button" class="cmp-chip${count === 0 ? " zero" : ""}" data-diff-id="${esc(diff.id)}" data-diff-val="${esc(v.value)}" aria-pressed="${pressed ? "true" : "false"}"><span>${esc(v.label)}</span>${hint}<span class="cmp-chip-count">${count}</span></button>`;
        })
        .join("");
      const prompt = diff.prompt || diff.label;
      return `<div class="cmp-diff" data-diff-group="${esc(diff.id)}"><p class="cmp-diff-prompt">${esc(prompt)}</p><div class="cmp-chips" role="group" aria-label="${esc(diff.label)}">${allChip}${valueChips}</div></div>`;
    })
    .join("");

  const crumbsHtml = nar.order
    .map((diffId) => {
      const val = nar.selected[diffId];
      const lbl = `${diffLabelById.get(diffId) ?? diffId}: ${diffValueLabel(diffId, val)}`;
      return `<button type="button" class="cmp-crumb" data-clear-diff="${esc(diffId)}" aria-label="Remove filter ${esc(lbl)}">${esc(lbl)} <span aria-hidden="true">×</span></button>`;
    })
    .join("");

  const searchHtml =
    spec.searchable !== false
      ? `<label class="cmp-search-wrap"><span class="cmp-search-slash" aria-hidden="true">/</span><input type="search" class="cmp-search" data-compare-search value="${esc(state.query)}" placeholder="${esc(copy.filterPlaceholder)}" aria-label="${esc(copy.filterLabel)}" autocomplete="off" spellcheck="false"></label>`
      : "";

  const resetHtml = nar.hasActiveFilters
    ? `<button type="button" class="cmp-reset" data-compare-action="reset">${esc(copy.resetLabel)}</button>`
    : "";

  const toolbarHtml =
    searchHtml || crumbsHtml || resetHtml
      ? `<div class="cmp-toolbar">${searchHtml}${crumbsHtml ? `<div class="cmp-crumbs">${crumbsHtml}</div>` : ""}${resetHtml}</div>`
      : "";

  const statusText = `${nar.matched.length} of ${spec.options.length} match · ${
    sameAsPinned ? copy.pinnedBadge : `${partCount} of ${totalRows} differ`
  }`;

  const mobileBarHtml = `<div class="cmp-mobile-bar"><span class="cmp-mobile-bar-text"><strong>${esc(pinned.label)}</strong> vs <strong>${esc(compared.label)}</strong> · ${sameAsPinned ? esc(copy.sameBadge) : `${partCount}/${totalRows} ${esc(copy.differsBadge.toLowerCase())}`}</span><button type="button" class="cmp-btn" data-compare-action="jump-stage">Compare ↓</button></div>`;

  const pinnedRowHtml = renderOptionRowHtml(pinned, {
    isPinned: true,
    isCompared: sameAsPinned,
    isExcluded: !nar.pinnedMatched,
    copy,
  });

  const matchedAlts = nar.matched.filter((o) => o.id !== pinned.id);
  const excludedAlts = nar.excluded.filter((e) => e.option.id !== pinned.id);

  let altsHtml = "";
  if (nar.matched.length === 0) {
    altsHtml = `<div class="cmp-empty-box" role="status"><p>${esc(copy.emptyMatchMessage)}</p><div><button type="button" class="cmp-reset" data-compare-action="reset">${esc(copy.resetLabel)}</button></div></div>`;
  } else if (matchedAlts.length > 0) {
    altsHtml = `<div class="cmp-opt-list" role="group" aria-label="${esc(copy.alternativesHeading)}">${matchedAlts
      .map((opt) =>
        renderOptionRowHtml(opt, {
          isPinned: false,
          isCompared: compared.id === opt.id,
          isExcluded: false,
          copy,
        }),
      )
      .join("")}</div>`;
  }

  const excludedHtml =
    excludedAlts.length > 0
      ? `<div class="cmp-excluded-box"><button type="button" class="cmp-excluded-toggle" data-compare-action="toggle-excluded" aria-expanded="${state.showExcluded ? "true" : "false"}"><span>${esc(copy.excludedHeading)} (${excludedAlts.length})</span><span aria-hidden="true">${state.showExcluded ? "▾" : "▸"}</span></button>${
          state.showExcluded
            ? `<div class="cmp-opt-list">${excludedAlts
                .map(({ option }) =>
                  renderOptionRowHtml(option, {
                    isPinned: false,
                    isCompared: compared.id === option.id,
                    isExcluded: true,
                    copy,
                  }),
                )
                .join("")}</div>`
            : ""
        }</div>`
      : "";

  const notices = [];
  if (!nar.pinnedMatched && nar.pinnedExclusion) {
    const why = nar.pinnedExclusion.failedDifferences
      .map((id) => diffLabelById.get(id) ?? id)
      .concat(nar.pinnedExclusion.failedQuery ? [`"${state.query.trim()}"`] : [])
      .join(", ");
    notices.push(
      `<p class="cmp-notice" role="status">${esc(copy.pinnedExcludedNotice)}${why ? ` (${esc(why)})` : ""}.</p>`,
    );
  }
  if (sameAsPinned) {
    notices.push(`<p class="cmp-notice info" role="status">${esc(copy.sameOptionNotice)}</p>`);
  } else if (comparedIsExcluded) {
    notices.push(
      `<p class="cmp-notice info" role="status">${esc(compared.label)} is outside the active filter — still shown side by side with the pinned recommendation.</p>`,
    );
  }

  const pinnedSideHtml = `<article class="cmp-side pinned" data-side="pinned" data-option-id="${esc(pinned.id)}">
    <div class="cmp-side-tags"><span class="cmp-badge pin">${esc(copy.pinnedBadge)}</span><span class="cmp-badge rec">${esc(copy.recommendedBadge)}</span></div>
    <h3 class="cmp-side-title">${esc(pinned.label)}</h3>
    ${pinned.summary ? `<p class="cmp-side-summary">${esc(pinned.summary)}</p>` : ""}
    <div class="cmp-visual-slot" data-visual-slot="pinned"></div>
  </article>`;

  const comparedBadges = [`<span class="cmp-badge cmp-tag">${esc(copy.comparingBadge)}</span>`];
  if (compared.ruledOut) {
    comparedBadges.push(`<span class="cmp-badge warn">${esc(compared.badge || copy.ruledOutBadge)}</span>`);
  } else if (compared.badge) {
    comparedBadges.push(`<span class="cmp-badge">${esc(compared.badge)}</span>`);
  }

  const comparedSideHtml = `<article class="cmp-side compared" data-side="compared" data-option-id="${esc(compared.id)}">
    <div class="cmp-side-tags">${comparedBadges.join("")}</div>
    <h3 class="cmp-side-title">${esc(compared.label)}</h3>
    ${compared.summary ? `<p class="cmp-side-summary">${esc(compared.summary)}</p>` : ""}
    ${compared.ruledOutReason ? `<p class="cmp-side-reason">${esc(compared.ruledOutReason)}</p>` : ""}
    <div class="cmp-visual-slot" data-visual-slot="compared"></div>
  </article>`;

  const partingText = sameAsPinned
    ? `<strong>${esc(pinned.label)}</strong> · ${totalRows} consequences`
    : partCount === 0
      ? `<strong>No differences</strong> across ${totalRows} consequences`
      : `<strong>${partCount} of ${totalRows} consequences differ</strong>${result.firstParting ? ` · first split: ${esc(result.firstParting.label)}` : ""}`;

  const diffToggleHtml =
    !sameAsPinned && partCount > 0 && partCount < totalRows
      ? `<div class="cmp-seg" role="group" aria-label="Consequence rows filter">
          <button type="button" data-compare-action="set-diff-only" data-val="0" aria-pressed="${!state.differencesOnly ? "true" : "false"}">${esc(copy.showAllConsequencesLabel)} (${totalRows})</button>
          <button type="button" data-compare-action="set-diff-only" data-val="1" aria-pressed="${state.differencesOnly ? "true" : "false"}">${esc(copy.showDifferencesOnlyLabel)} (${partCount})</button>
        </div>`
      : "";

  const rowsHtml = visibleRows
    .map((row) => {
      const badge = sameAsPinned
        ? ""
        : row.differs
          ? `<span class="cmp-badge good">${esc(copy.differsBadge)}</span>`
          : `<span class="cmp-badge">${esc(copy.sameBadge)}</span>`;
      const hint = row.hint ? `<span class="cmp-row-hint">${esc(row.hint)}</span>` : "";
      return `<div class="cmp-row${row.differs ? " differs" : " same"}" data-consequence-id="${esc(row.id)}" data-differs="${row.differs ? "true" : "false"}">
        <div class="cmp-row-meta"><div class="cmp-row-label-wrap"><span class="cmp-row-label">${esc(row.label)}</span>${badge}</div>${hint}</div>
        ${renderCellHtml(row.pinned, pinned.label)}
        ${renderCellHtml(row.compared, compared.label)}
      </div>`;
    })
    .join("");

  return `<section class="cmp" data-compare-root data-pinned-id="${esc(pinned.id)}" data-compared-id="${esc(compared.id)}">
    ${headHtml}
    <div class="cmp-panel cmp-narrow">
      <div class="cmp-narrow-top">
        <span class="cmp-eyebrow">${esc(copy.differencesHeading)}</span>
        <span class="cmp-status" role="status" aria-live="polite">${esc(statusText)}</span>
      </div>
      ${diffsHtml ? `<div class="cmp-diff-list">${diffsHtml}</div>` : ""}
      ${toolbarHtml}
    </div>
    ${mobileBarHtml}
    <div class="cmp-work">
      <aside class="cmp-panel cmp-rail" aria-label="${esc(copy.alternativesHeading)}">
        <div class="cmp-rail-head">
          <span class="cmp-eyebrow">${esc(copy.pinnedBadge)}</span>
        </div>
        ${pinnedRowHtml}
        <div class="cmp-rail-head">
          <span class="cmp-eyebrow">${esc(copy.alternativesHeading)} (${matchedAlts.length})</span>
        </div>
        ${altsHtml}
        ${excludedHtml}
      </aside>
      <div class="cmp-panel cmp-stage" data-compare-stage>
        <div class="cmp-stage-bar">
          <span class="cmp-eyebrow">${esc(copy.consequencesHeading)}</span>
          <div class="cmp-stage-nav">
            <button type="button" class="cmp-btn" data-compare-action="step-prev" aria-label="${esc(copy.prevLabel)} alternative">← ${esc(copy.prevLabel)}</button>
            <button type="button" class="cmp-btn" data-compare-action="step-next" aria-label="${esc(copy.nextLabel)} alternative">${esc(copy.nextLabel)} →</button>
          </div>
        </div>
        ${notices.join("")}
        <div class="cmp-pair">${pinnedSideHtml}${comparedSideHtml}</div>
        <div class="cmp-parting-bar">
          <span class="cmp-parting-summary">${partingText}</span>
          ${diffToggleHtml}
        </div>
        <div class="cmp-rows">
          <div class="cmp-row-head" aria-hidden="true"><span></span><span>${esc(pinned.label)}</span><span>${esc(compared.label)}</span></div>
          ${rowsHtml}
        </div>
      </div>
    </div>
  </section>`;
}

export function mount(host, initialSpec, opts = {}) {
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = STYLES;
  const container = document.createElement("div");
  container.className = "cmp-host";
  shadow.replaceChildren(style, container);

  let spec = initialSpec;
  let problems = validate(spec);
  let state = problems.length === 0 ? createState(spec, opts.state) : null;
  let lastResult = null;
  let destroyed = false;

  const renderVisual = typeof opts.renderVisual === "function" ? opts.renderVisual : null;
  const onCompare = typeof opts.onCompare === "function" ? opts.onCompare : null;
  const onStateChange = typeof opts.onStateChange === "function" ? opts.onStateChange : null;
  const globalKeys = Boolean(opts.globalKeys);

  function render(focusTarget = null, notify = false) {
    if (destroyed) return;
    if (problems.length > 0) {
      container.innerHTML = `<div class="cmp-problems"><strong>Invalid comparison spec</strong><ul>${problems
        .map((p) => `<li>${esc(p)}</li>`)
        .join("")}</ul></div>`;
      lastResult = null;
      return;
    }

    const activeEl = shadow.activeElement;
    const preserveSearch = activeEl?.hasAttribute?.("data-compare-search");
    const selStart = preserveSearch && "selectionStart" in activeEl ? activeEl.selectionStart : null;
    const selEnd = preserveSearch && "selectionEnd" in activeEl ? activeEl.selectionEnd : null;

    const result = resolveComparison(spec, state);
    lastResult = result;
    container.innerHTML = renderHtml(spec, state, result);

    if (renderVisual) {
      const pinSlot = container.querySelector('[data-visual-slot="pinned"]');
      const cmpSlot = container.querySelector('[data-visual-slot="compared"]');
      if (pinSlot) renderVisual(result.pinned, pinSlot, "pinned");
      if (cmpSlot) renderVisual(result.compared, cmpSlot, "compared");
    }

    if (preserveSearch) {
      const input = container.querySelector("[data-compare-search]");
      if (input) {
        input.focus();
        if (selStart != null && "setSelectionRange" in input) {
          try {
            input.setSelectionRange(selStart, selEnd);
          } catch {}
        }
      }
    } else if (focusTarget) {
      const el = container.querySelector(focusTarget);
      if (el && typeof el.focus === "function") el.focus();
    }

    if (notify) {
      onStateChange?.(getStateSnapshot());
      onCompare?.(result);
    }
  }

  function getStateSnapshot() {
    if (!state) {
      return {
        selected: {},
        order: [],
        query: "",
        comparedId: null,
        differencesOnly: false,
        showExcluded: false,
      };
    }
    return {
      ...state,
      selected: { ...state.selected },
      order: [...state.order],
    };
  }

  function dispatch(action, focusTarget = null) {
    if (problems.length > 0 || !state) return;
    const next = reduceState(spec, state, action);
    if (next === state) return;
    state = next;
    render(focusTarget, true);
  }

  function handleClick(ev) {
    const target = ev.target;
    if (!(target instanceof Element)) return;

    const diffBtn = target.closest("[data-diff-id]");
    if (diffBtn) {
      const id = diffBtn.getAttribute("data-diff-id");
      const rawVal = diffBtn.getAttribute("data-diff-val");
      dispatch(
        { type: "select-difference", id, value: rawVal ? rawVal : null },
        `[data-diff-id="${CSS.escape(id)}"][data-diff-val="${CSS.escape(rawVal ?? "")}"]`,
      );
      return;
    }

    const clearDiffBtn = target.closest("[data-clear-diff]");
    if (clearDiffBtn) {
      dispatch({ type: "clear-difference", id: clearDiffBtn.getAttribute("data-clear-diff") });
      return;
    }

    const optBtn = target.closest("[data-compare-option]");
    if (optBtn) {
      const optId = optBtn.getAttribute("data-compare-option");
      dispatch({ type: "compare", optionId: optId }, `[data-compare-option="${CSS.escape(optId)}"]`);
      return;
    }

    const actBtn = target.closest("[data-compare-action]");
    if (actBtn) {
      const act = actBtn.getAttribute("data-compare-action");
      if (act === "reset") {
        dispatch({ type: "reset" });
      } else if (act === "step-prev") {
        dispatch({ type: "step", delta: -1 }, '[data-compare-action="step-prev"]');
      } else if (act === "step-next") {
        dispatch({ type: "step", delta: 1 }, '[data-compare-action="step-next"]');
      } else if (act === "toggle-excluded") {
        dispatch({ type: "toggle-excluded" }, '[data-compare-action="toggle-excluded"]');
      } else if (act === "set-diff-only") {
        const want = actBtn.getAttribute("data-val") === "1";
        if (state && state.differencesOnly !== want) {
          dispatch({ type: "toggle-differences-only" });
        }
      } else if (act === "jump-stage") {
        const stage = container.querySelector("[data-compare-stage]");
        stage?.scrollIntoView?.({ behavior: "smooth", block: "start" });
      }
    }
  }

  function handleInput(ev) {
    const target = ev.target;
    if (!(target instanceof HTMLInputElement) || !target.hasAttribute("data-compare-search")) return;
    dispatch({ type: "set-query", query: target.value });
  }

  function handleKeydown(ev) {
    if (problems.length > 0 || !state) return;
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;

    const path = typeof ev.composedPath === "function" ? ev.composedPath() : [ev.target];
    const inTextField = path.some(
      (n) => n instanceof HTMLInputElement || n instanceof HTMLTextAreaElement || n instanceof HTMLSelectElement,
    );
    const inSearch = path.some((n) => n instanceof HTMLInputElement && n.hasAttribute("data-compare-search"));

    if (inSearch) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        if (state.query) {
          dispatch({ type: "set-query", query: "" });
        } else {
          shadow.activeElement?.blur?.();
        }
      } else if (ev.key === "ArrowDown") {
        const firstOpt = container.querySelector("[data-compare-option]");
        if (firstOpt) {
          ev.preventDefault();
          const optId = firstOpt.getAttribute("data-compare-option");
          dispatch({ type: "compare", optionId: optId }, `[data-compare-option="${CSS.escape(optId)}"]`);
        }
      }
      return;
    }

    if (inTextField) return;

    // Never bind bare digit keys 0-9: multi-choice comparisons must not jump or pick option 1.
    if (/^[0-9]$/.test(ev.key)) return;

    if (ev.key === "/") {
      const search = container.querySelector("[data-compare-search]");
      if (search) {
        ev.preventDefault();
        search.focus();
      }
      return;
    }

    if (ev.key === "Escape") {
      if (state.query) {
        ev.preventDefault();
        dispatch({ type: "set-query", query: "" });
      } else if (state.order.length > 0) {
        ev.preventDefault();
        dispatch({ type: "reset" });
      }
      return;
    }

    if (ev.key === "Backspace" && state.order.length > 0) {
      ev.preventDefault();
      dispatch({ type: "pop-difference" });
      return;
    }

    if (ev.key === "d") {
      ev.preventDefault();
      dispatch({ type: "toggle-differences-only" });
      return;
    }

    if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
      const chip = shadow.activeElement?.closest?.("[data-diff-id]");
      const group = chip?.closest?.(".cmp-chips");
      if (chip && group) {
        const chips = Array.from(group.querySelectorAll("[data-diff-id]"));
        const idx = chips.indexOf(chip);
        if (idx >= 0) {
          ev.preventDefault();
          const delta = ev.key === "ArrowRight" ? 1 : -1;
          chips[(idx + delta + chips.length) % chips.length]?.focus();
        }
      }
      return;
    }

    if (ev.key === "ArrowDown") {
      ev.preventDefault();
      const next = reduceState(spec, state, { type: "step", delta: 1 });
      if (next !== state) {
        state = next;
        render(`[data-compare-option="${CSS.escape(state.comparedId)}"]`, true);
      }
      return;
    }

    if (ev.key === "ArrowUp") {
      ev.preventDefault();
      const next = reduceState(spec, state, { type: "step", delta: -1 });
      if (next !== state) {
        state = next;
        render(`[data-compare-option="${CSS.escape(state.comparedId)}"]`, true);
      }
    }
  }

  shadow.addEventListener("click", handleClick);
  shadow.addEventListener("input", handleInput);
  const keyTarget = globalKeys ? document : host;
  keyTarget.addEventListener("keydown", handleKeydown);

  render(null, false);

  return {
    get problems() {
      return [...problems];
    },
    getState: getStateSnapshot,
    getResult() {
      return lastResult;
    },
    setState(patch) {
      if (problems.length > 0 || !state) return;
      state = createState(spec, { ...state, ...patch });
      render(null, true);
    },
    update(nextSpec) {
      spec = nextSpec;
      problems = validate(spec);
      state = problems.length === 0 ? createState(spec, state ?? opts.state) : null;
      render(null, false);
    },
    destroy() {
      destroyed = true;
      shadow.removeEventListener("click", handleClick);
      shadow.removeEventListener("input", handleInput);
      keyTarget.removeEventListener("keydown", handleKeydown);
      shadow.replaceChildren();
    },
  };
}
