export const MAX_DIGIT_FOCUS_CHOICES = 9;

export function validateChoices(choices) {
  const problems = [];
  if (!Array.isArray(choices) || choices.length === 0) {
    return ["choices must be a non-empty array"];
  }
  const seen = new Set();
  for (let i = 0; i < choices.length; i++) {
    const c = choices[i];
    if (!c || typeof c !== "object") {
      problems.push(`choice at index ${i} must be an object`);
      continue;
    }
    if (typeof c.id !== "string" || !c.id.trim()) {
      problems.push(`choice at index ${i} needs a non-empty string id`);
    } else if (seen.has(c.id)) {
      problems.push(`duplicate choice id "${c.id}"`);
    } else {
      seen.add(c.id);
    }
    if (typeof c.label !== "string" || !c.label.trim()) {
      problems.push(`choice "${c.id || i}" needs a non-empty string label`);
    }
  }
  return problems;
}

export function allowsDigitFocus(choiceCount) {
  return Number.isInteger(choiceCount) && choiceCount > 0 && choiceCount <= MAX_DIGIT_FOCUS_CHOICES;
}

export function shortcutHintForIndex(choiceCount, index, filter = "") {
  if (filter && filter.trim()) return null;
  if (!allowsDigitFocus(choiceCount)) return null;
  if (!Number.isInteger(index) || index < 0 || index >= choiceCount) return null;
  return String(index + 1);
}

export function filterChoices(choices, query, customFilter) {
  if (!Array.isArray(choices)) return [];
  const q = typeof query === "string" ? query.trim().toLowerCase() : "";
  if (!q) return choices.slice();
  if (typeof customFilter === "function") {
    return choices.filter((choice) => Boolean(customFilter(choice, q)));
  }
  return choices.filter((choice) => (choice.label || "").toLowerCase().includes(q));
}

function normalizeRecordState(recordState) {
  if (!recordState || typeof recordState !== "object") return { status: "idle" };
  const s = recordState.status;
  if (s === "pending" && typeof recordState.id === "string" && typeof recordState.label === "string") {
    return {
      status: "pending",
      id: recordState.id,
      label: recordState.label,
      ...(recordState.detail ? { detail: recordState.detail } : {}),
    };
  }
  if (s === "recorded" && typeof recordState.id === "string" && typeof recordState.label === "string") {
    return {
      status: "recorded",
      id: recordState.id,
      label: recordState.label,
      ...(recordState.detail ? { detail: recordState.detail } : {}),
      canUndo: recordState.canUndo !== false,
      canChange: recordState.canChange !== false,
    };
  }
  if (s === "error" && typeof recordState.message === "string") {
    return {
      status: "error",
      message: recordState.message,
      ...(recordState.id ? { id: recordState.id } : {}),
      ...(recordState.label ? { label: recordState.label } : {}),
      ...(recordState.detail ? { detail: recordState.detail } : {}),
    };
  }
  return { status: "idle" };
}

function findChoiceById(choices, id) {
  if (!id) return null;
  for (let i = 0; i < choices.length; i++) {
    if (choices[i].id === id) return choices[i];
  }
  return null;
}

export function createPickState(config = {}) {
  const choices = Array.isArray(config.choices) ? config.choices.map((c) => ({ ...c })) : [];
  const recordState = normalizeRecordState(config.recordState);
  const filter = typeof config.filter === "string" ? config.filter : "";
  const visible = filterChoices(choices, filter, config.filterFn);

  let focusedId = null;
  if (config.focusedId && findChoiceById(visible, config.focusedId)) {
    focusedId = config.focusedId;
  } else if (recordState.status === "recorded" && findChoiceById(visible, recordState.id)) {
    focusedId = recordState.id;
  } else if (visible.length > 0) {
    focusedId = visible[0].id;
  }

  return {
    choices,
    filter,
    focusedId,
    recordState,
    changing: Boolean(config.openChooserWhenRecorded && recordState.status === "recorded"),
    latchedChoiceId: null,
    ignoredDigits: [],
    digitFocus: config.digitFocus !== false,
    commitOnOptionEnter: Boolean(config.commitOnOptionEnter),
    hasInspect: Boolean(config.hasInspect),
  };
}

export function getVisibleChoices(state, customFilter) {
  return filterChoices(state.choices, state.filter, customFilter);
}

export function getFocusedChoice(state, customFilter) {
  if (!state.focusedId) return null;
  const visible = getVisibleChoices(state, customFilter);
  return findChoiceById(visible, state.focusedId);
}

export function isChooserOpen(state) {
  if (state.recordState.status === "recorded") return state.changing;
  return true;
}

export function canActivateVisibleChoice(state, choice) {
  if (!choice) return false;
  if (state.recordState.status === "pending") return false;
  if (state.recordState.status === "recorded" && !state.changing) return false;
  if (state.recordState.status === "recorded" && state.recordState.id === choice.id) return false;
  if (state.latchedChoiceId === choice.id) return false;
  return true;
}

export function canActivatePick(state, customFilter, choiceId) {
  if (state.recordState.status === "pending") return false;
  if (state.recordState.status === "recorded" && !state.changing) return false;
  const target =
    choiceId !== undefined && choiceId !== null
      ? findChoiceById(getVisibleChoices(state, customFilter), choiceId)
      : getFocusedChoice(state, customFilter);
  return canActivateVisibleChoice(state, target);
}

export function reducePick(state, action, customFilter) {
  if (!action || typeof action !== "object") return { state };

  if (action.type === "setChoices") {
    const choices = Array.isArray(action.choices) ? action.choices.map((c) => ({ ...c })) : [];
    const visible = filterChoices(choices, state.filter, customFilter);
    let focusedId = null;
    if (action.focusedId && findChoiceById(visible, action.focusedId)) {
      focusedId = action.focusedId;
    } else if (state.focusedId && findChoiceById(visible, state.focusedId)) {
      focusedId = state.focusedId;
    } else if (visible.length > 0) {
      focusedId = visible[0].id;
    }
    return {
      state: {
        ...state,
        choices,
        focusedId,
        latchedChoiceId: null,
        ignoredDigits: [],
      },
    };
  }

  if (action.type === "setRecordState") {
    const recordState = normalizeRecordState(action.recordState);
    const visible = filterChoices(state.choices, state.filter, customFilter);
    let focusedId = state.focusedId;
    if (recordState.status === "recorded" && findChoiceById(visible, recordState.id)) {
      focusedId = recordState.id;
    } else if (focusedId && !findChoiceById(visible, focusedId)) {
      focusedId = visible.length > 0 ? visible[0].id : null;
    }
    const changing =
      recordState.status === "recorded"
        ? Boolean(action.keepChooserOpen && state.changing)
        : false;
    return {
      state: {
        ...state,
        recordState,
        focusedId,
        changing,
        latchedChoiceId: null,
      },
    };
  }

  if (action.type === "focus") {
    const visible = getVisibleChoices(state, customFilter);
    const target = findChoiceById(visible, action.id);
    if (!target) return { state };
    const changed = state.focusedId !== target.id;
    const nextState = {
      ...state,
      focusedId: target.id,
      ignoredDigits: [],
      latchedChoiceId: changed ? null : state.latchedChoiceId,
    };
    return changed ? { state: nextState, effect: { type: "focus", choice: target } } : { state: nextState };
  }

  if (action.type === "moveFocus") {
    if (!isChooserOpen(state)) return { state };
    const visible = getVisibleChoices(state, customFilter);
    if (visible.length === 0) return { state };
    const curIdx = visible.findIndex((c) => c.id === state.focusedId);
    let nextIdx = 0;
    if (action.to === "first") {
      nextIdx = 0;
    } else if (action.to === "last") {
      nextIdx = visible.length - 1;
    } else {
      const delta = Number(action.delta || 0);
      if (curIdx < 0) {
        nextIdx = delta >= 0 ? 0 : visible.length - 1;
      } else {
        nextIdx = (curIdx + delta + visible.length) % visible.length;
      }
    }
    const target = visible[nextIdx];
    const changed = state.focusedId !== target.id;
    const nextState = {
      ...state,
      focusedId: target.id,
      ignoredDigits: [],
      latchedChoiceId: changed ? null : state.latchedChoiceId,
    };
    return changed ? { state: nextState, effect: { type: "focus", choice: target } } : { state: nextState };
  }

  if (action.type === "filter") {
    const query = typeof action.query === "string" ? action.query : "";
    const visible = filterChoices(state.choices, query, customFilter);
    let focusedId = state.focusedId;
    if (!focusedId || !findChoiceById(visible, focusedId)) {
      focusedId = visible.length > 0 ? visible[0].id : null;
    }
    const changed = focusedId !== state.focusedId;
    const nextState = {
      ...state,
      filter: query,
      focusedId,
      ignoredDigits: [],
      latchedChoiceId: changed ? null : state.latchedChoiceId,
    };
    const focused = focusedId ? findChoiceById(visible, focusedId) : null;
    return changed && focused ? { state: nextState, effect: { type: "focus", choice: focused } } : { state: nextState };
  }

  if (action.type === "clearIgnoredDigits") {
    if (state.ignoredDigits.length === 0) return { state };
    return { state: { ...state, ignoredDigits: [] } };
  }

  if (action.type === "activate") {
    const choiceId = action.id !== undefined ? (typeof action.id === "string" ? action.id : "") : undefined;
    if (!canActivatePick(state, customFilter, choiceId)) return { state };
    const target =
      choiceId !== undefined
        ? findChoiceById(getVisibleChoices(state, customFilter), choiceId)
        : getFocusedChoice(state, customFilter);
    if (!target) return { state };
    return {
      state: {
        ...state,
        focusedId: target.id,
        latchedChoiceId: target.id,
        ignoredDigits: [],
      },
      effect: {
        type: "pick",
        choice: { id: target.id, label: target.label },
      },
    };
  }

  if (action.type === "undo") {
    if (state.recordState.status !== "recorded" || !state.recordState.canUndo) return { state };
    return {
      state: { ...state, ignoredDigits: [] },
      effect: {
        type: "undo",
        recorded: { id: state.recordState.id, label: state.recordState.label },
      },
    };
  }

  if (action.type === "change") {
    if (state.recordState.status !== "recorded" || !state.recordState.canChange) return { state };
    const nextState = {
      ...state,
      changing: true,
      latchedChoiceId: null,
      ignoredDigits: [],
    };
    return {
      state: nextState,
      effect: {
        type: "change",
        recorded: { id: state.recordState.id, label: state.recordState.label },
      },
    };
  }

  if (action.type === "cancelChange") {
    if (state.recordState.status !== "recorded" || !state.changing) return { state };
    return {
      state: {
        ...state,
        changing: false,
        filter: "",
        focusedId: findChoiceById(state.choices, state.recordState.id) ? state.recordState.id : state.focusedId,
        latchedChoiceId: null,
        ignoredDigits: [],
      },
    };
  }

  if (action.type === "key") {
    if (action.ctrlKey || action.metaKey || action.altKey) return { state };
    const key = action.key;

    if (action.inInput) {
      if (key === "Escape") {
        if (state.filter) return reducePick(state, { type: "filter", query: "" }, customFilter);
        return { state };
      }
      if (key === "ArrowDown" && isChooserOpen(state)) {
        const visible = getVisibleChoices(state, customFilter);
        if (visible.length > 0) {
          return {
            state: { ...state, focusedId: visible[0].id, ignoredDigits: [] },
            effect: { type: "focus", choice: visible[0], moveDomFocus: true },
          };
        }
      }
      return { state };
    }

    if (/^[0-9]$/.test(key)) {
      const canDigitFocus =
        state.digitFocus &&
        allowsDigitFocus(state.choices.length) &&
        !state.filter.trim() &&
        isChooserOpen(state) &&
        state.recordState.status !== "pending";

      if (canDigitFocus) {
        const idx = Number(key) - 1;
        if (idx >= 0 && idx < state.choices.length) {
          return reducePick(state, { type: "focus", id: state.choices[idx].id }, customFilter);
        }
        return { state };
      }

      if (!allowsDigitFocus(state.choices.length)) {
        const ignoredDigits = [...state.ignoredDigits.slice(-2), key];
        return { state: { ...state, ignoredDigits } };
      }
      return { state };
    }

    if (key === "Escape") {
      if (state.filter) return reducePick(state, { type: "filter", query: "" }, customFilter);
      if (state.ignoredDigits.length > 0) return reducePick(state, { type: "clearIgnoredDigits" }, customFilter);
      if (state.recordState.status === "recorded" && state.changing) {
        return reducePick(state, { type: "cancelChange" }, customFilter);
      }
      return { state };
    }

    if (state.recordState.status === "recorded" && !state.changing) {
      if (key === "u" && state.recordState.canUndo) return reducePick(state, { type: "undo" }, customFilter);
      if (key === "c" && state.recordState.canChange) return reducePick(state, { type: "change" }, customFilter);
      return { state };
    }

    if (state.recordState.status === "pending") return { state };

    if (key === "ArrowDown" || key === "ArrowRight") {
      return reducePick(state, { type: "moveFocus", delta: 1 }, customFilter);
    }
    if (key === "ArrowUp" || key === "ArrowLeft") {
      return reducePick(state, { type: "moveFocus", delta: -1 }, customFilter);
    }
    if (key === "Home") {
      return reducePick(state, { type: "moveFocus", to: "first" }, customFilter);
    }
    if (key === "End") {
      return reducePick(state, { type: "moveFocus", to: "last" }, customFilter);
    }

    if (key === "Enter") {
      if (action.repeat) return { state };
      if (action.source === "pick-button") {
        return reducePick(state, { type: "activate" }, customFilter);
      }
      if (action.source === "option") {
        if (state.hasInspect) {
          const target = getFocusedChoice(state, customFilter);
          return target ? { state, effect: { type: "inspect", choice: target } } : { state };
        }
        if (state.commitOnOptionEnter && state.ignoredDigits.length === 0) {
          return reducePick(state, { type: "activate" }, customFilter);
        }
      }
      return { state };
    }

    return { state };
  }

  return { state };
}
