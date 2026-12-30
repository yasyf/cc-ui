import type {
  AnswerPick,
  ArchDoc,
  CardRenderer,
  CcPageEventDetail,
  ChartBlock,
  CompletionChunk,
  CustomBlock,
  PageDoc,
  RowsMap,
  RunStep,
  RunStepsLoader,
  ScopeRows,
  VisualRenderer,
} from "./types.ts";
import { mount as mountArch, type ArchHandle } from "./arch-map.js";
import { hashKey, patch, safeHref, safeMediaSrc } from "./lib/dom.ts";
import { buildCustomSrcdoc } from "./lib/custom.ts";
import { STYLES } from "./lib/styles.ts";
import { renderChartSvg, renderFlowVisual } from "./lib/visuals.ts";
import {
  blockKeyOf,
  renderPageHtml,
  resolveRows,
  type ArchMountSlot,
  type ChartMountSlot,
  type HostedCardSlot,
  type LoadedRunSteps,
  type RenderState,
  type VisualMountSlot,
} from "./blocks/index.ts";

interface ArchMountEntry {
  host: HTMLElement;
  handle: ArchHandle;
  doc: ArchDoc;
  digest: string;
  ready: boolean;
}

interface PendingArchOp {
  host: HTMLElement;
  doc: ArchDoc;
  digest: string;
}

function yieldToInput(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

interface CustomFrameEntry {
  iframe: HTMLIFrameElement;
  block: CustomBlock;
  key: string;
  digest: string;
  ready: boolean;
}

interface CardHostEntry {
  el: HTMLDivElement;
  digest: string;
  renderer: CardRenderer;
}

interface TableStackState {
  stacked: boolean;
  boxWidth: number;
  viewportWidth: number;
  overflowWidth: number;
  phone: boolean;
  content: string;
  justStacked: boolean;
}

function mergeRunSteps(prior: RunStep[], incoming: RunStep[]): RunStep[] {
  if (!prior.length) return [...incoming];
  if (!incoming.length) return prior;
  const merged = [...prior];
  const indexById = new Map<string, number>();
  for (let i = 0; i < merged.length; i++) {
    const id = merged[i]!.id;
    if (id) indexById.set(id, i);
  }
  for (const step of incoming) {
    const existingIdx = step.id ? indexById.get(step.id) : undefined;
    if (existingIdx != null) {
      merged[existingIdx] = step;
    } else {
      if (step.id) indexById.set(step.id, merged.length);
      merged.push(step);
    }
  }
  return merged;
}

const MAP_SCOPE = "[data-cc-arch-key], [data-smap], .smap, dialog.smap-dialog";

export class CcPage extends HTMLElement {
  #root: ShadowRoot;
  #mount: HTMLDivElement;
  #lightbox: HTMLDialogElement | null = null;
  #lightboxReturnFocus: HTMLElement | null = null;
  #lightboxCleanup: (() => void) | null = null;
  #lightboxSvgSeq = 0;
  #doc: PageDoc | null = null;
  #rows: RowsMap = {};
  #now: number | null = null;
  #cardRenderer: CardRenderer | null = null;
  #visualRenderer: VisualRenderer | null = null;
  #visualRenderSeq = 0;
  #loadSteps: RunStepsLoader | null = null;
  #storySteps = new Map<string, number>();
  #groupTabs = new Map<string, number>();
  #archMounts = new Map<string, ArchMountEntry>();
  #pendingArchOps = new Map<string, PendingArchOp>();
  #archSyncSeq = 0;
  #archFlushActive = false;
  #runSteps = new Map<string, LoadedRunSteps>();
  #stepLoadTokens = new Map<string, number>();
  #liveRuns = new Set<string>();
  #frames = new Map<string, CustomFrameEntry>();
  #cardHosts = new Map<string, CardHostEntry>();
  #chartBlocks = new Map<string, ChartBlock>();
  #pendingModels = new Map<string, string>();
  #scrollObserver: ResizeObserver | null = null;
  #observedResizeEls = new WeakSet<HTMLElement>();
  #boundTracks = new WeakSet<HTMLElement>();
  #tableStates = new WeakMap<HTMLElement, TableStackState>();
  #tableSyncRaf = 0;
  #phoneMq: MediaQueryList | null = null;
  #onPhoneChange: (() => void) | null = null;
  #boundAutoPosters = new WeakSet<HTMLVideoElement>();
  #onMessage: (event: MessageEvent) => void;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = STYLES;
    this.#mount = document.createElement("div");
    this.#mount.className = "cc-mount";
    this.#root.append(style, this.#mount);

    this.#root.addEventListener("click", (e) => this.#handleClick(e));
    this.#root.addEventListener("change", (e) => this.#handleChange(e));
    this.#root.addEventListener("input", (e) => this.#handleInput(e));
    this.#root.addEventListener("submit", (e) => this.#handleSubmit(e));
    this.#root.addEventListener("toggle", (e) => this.#handleToggle(e), true);
    this.#root.addEventListener("timeupdate", (e) => this.#handleTimeUpdate(e), true);
    this.addEventListener("keydown", (e) => this.#handleKeydown(e));

    this.#onMessage = (event: MessageEvent) => this.#handleMessage(event);
  }

  static observedAttributes = ["headless"];

  attributeChangedCallback(): void {
    if (this.#doc) this.#render();
  }

  connectedCallback(): void {
    window.addEventListener("message", this.#onMessage);
    if (typeof window.matchMedia === "function") {
      this.#phoneMq = window.matchMedia("(max-width: 640px)");
      this.#onPhoneChange = () => this.#syncTableBoxes(false);
      this.#phoneMq.addEventListener("change", this.#onPhoneChange);
    }
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (this.isConnected) this.#syncTableBoxes(true);
      });
    }
    if (this.#doc) this.#render();
  }

  disconnectedCallback(): void {
    window.removeEventListener("message", this.#onMessage);
    if (this.#phoneMq && this.#onPhoneChange) {
      this.#phoneMq.removeEventListener("change", this.#onPhoneChange);
    }
    this.#phoneMq = null;
    this.#onPhoneChange = null;
    if (this.#tableSyncRaf) {
      cancelAnimationFrame(this.#tableSyncRaf);
      this.#tableSyncRaf = 0;
    }
    this.#visualRenderSeq += 1;
    this.#clearArchMounts();
    this.#clearLightboxCleanup();
    this.#scrollObserver?.disconnect();
    this.#scrollObserver = null;
    this.#observedResizeEls = new WeakSet<HTMLElement>();
  }

  get doc(): PageDoc | null {
    return this.#doc;
  }

  set doc(value: PageDoc | null) {
    this.#doc = value;
    this.#render();
    this.#refreshLiveSteps();
  }

  get rows(): RowsMap {
    return this.#rows;
  }

  set rows(value: RowsMap) {
    this.#rows = { ...value };
    this.#render();
    this.#refreshLiveSteps();
  }

  get now(): number | null {
    return this.#now;
  }

  set now(value: number | null) {
    this.#now = value;
    if (this.#doc) this.#render();
  }

  get cardRenderer(): CardRenderer | null {
    return this.#cardRenderer;
  }

  set cardRenderer(fn: CardRenderer | null) {
    this.#cardRenderer = fn;
    this.#clearCardHosts();
    if (this.#doc) this.#render();
  }

  get visualRenderer(): VisualRenderer | null {
    return this.#visualRenderer;
  }

  set visualRenderer(fn: VisualRenderer | null) {
    this.#visualRenderer = fn;
    if (this.#doc) this.#render();
  }

  get loadSteps(): RunStepsLoader | null {
    return this.#loadSteps;
  }

  set loadSteps(fn: RunStepsLoader | null) {
    this.#loadSteps = fn;
    this.#runSteps.clear();
    this.#stepLoadTokens.clear();
    if (this.#doc) {
      this.#render();
      this.#refreshLiveSteps();
    }
  }

  updateRows(scopeOrMap: string | RowsMap, patchRows?: ScopeRows): void {
    if (typeof scopeOrMap === "string") {
      this.#rows = {
        ...this.#rows,
        [scopeOrMap]: { ...(this.#rows[scopeOrMap] ?? {}), ...(patchRows ?? {}) },
      };
    } else {
      const next: RowsMap = { ...this.#rows };
      for (const [scope, data] of Object.entries(scopeOrMap)) {
        next[scope] = { ...(next[scope] ?? {}), ...data };
      }
      this.#rows = next;
    }
    this.#render();
    this.#refreshLiveSteps();
  }

  completeResponse(requestId: string, chunk: CompletionChunk): void {
    const frameId = this.#pendingModels.get(requestId);
    if (!frameId) return;
    if (chunk.done || chunk.error) this.#pendingModels.delete(requestId);
    const entry = this.#frames.get(frameId);
    entry?.iframe.contentWindow?.postMessage(
      { type: "cc-ui:completion", requestId, delta: chunk.delta, done: chunk.done, error: chunk.error },
      "*",
    );
  }

  #emit<K extends keyof CcPageEventDetail>(name: K, detail: CcPageEventDetail[K]): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  #render(): void {
    if (!this.#doc) {
      this.#visualRenderSeq += 1;
      this.#clearArchMounts();
      this.#clearCardHosts();
      this.#chartBlocks.clear();
      this.#liveRuns.clear();
      this.#mount.replaceChildren();
      this.dataset.ccState = "empty";
      return;
    }
    this.dataset.ccState = "drawing";
    const hostedCards: HostedCardSlot[] | null = this.#cardRenderer ? [] : null;
    const archMounts: ArchMountSlot[] = [];
    const visualMounts: VisualMountSlot[] = [];
    const chartMounts: ChartMountSlot[] = [];
    const state: RenderState = {
      rows: this.#rows,
      now: this.#now ?? Date.now(),
      storySteps: this.#storySteps,
      groupTabs: this.#groupTabs,
      archMounts,
      visualMounts,
      chartMounts,
      runSteps: this.#runSteps,
      hasStepsLoader: this.#loadSteps !== null,
      hostedCards,
      headless: this.hasAttribute("headless"),
    };
    const html = renderPageHtml(this.#doc, state);
    patch(this.#mount, html);
    this.#syncVideoChapters();
    this.#syncVideoPosters();
    this.#syncScrollBoxes();
    this.#chartBlocks.clear();
    for (const slot of chartMounts) this.#chartBlocks.set(slot.key, slot.block);
    this.#syncCharts();
    this.#syncCardHosts(hostedCards);
    this.#syncArchMounts(archMounts);
    this.#syncCustomFrames();
    this.#applyVisualRenderer(visualMounts);
    this.dataset.ccState = "ready";
  }

  #captureVideoPoster(video: HTMLVideoElement): void {
    if (video.getAttribute("poster") || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    try {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      if (dataUrl.startsWith("data:image/")) {
        video.setAttribute("poster", dataUrl);
      }
    } catch {}
    delete video.dataset.ccAutoPoster;
  }

  #syncVideoPosters(): void {
    for (const video of this.#root.querySelectorAll<HTMLVideoElement>("video[data-cc-auto-poster]")) {
      if (video.getAttribute("poster")) {
        delete video.dataset.ccAutoPoster;
        continue;
      }
      const tryCapture = () => {
        if (video.readyState >= 2 && !video.seeking) this.#captureVideoPoster(video);
      };
      if (video.readyState >= 2 && !video.seeking) {
        this.#captureVideoPoster(video);
        continue;
      }
      if (this.#boundAutoPosters.has(video)) continue;
      this.#boundAutoPosters.add(video);
      video.addEventListener("loadeddata", tryCapture, { once: true });
      video.addEventListener("seeked", tryCapture, { once: true });
      video.addEventListener(
        "error",
        () => {
          delete video.dataset.ccAutoPoster;
        },
        { once: true },
      );
    }
  }

  #clearArchMounts(): void {
    this.#archSyncSeq += 1;
    this.#pendingArchOps.clear();
    this.#archFlushActive = false;
    for (const entry of this.#archMounts.values()) entry.handle.destroy();
    this.#archMounts.clear();
  }

  #syncArchMounts(slots: ArchMountSlot[]): void {
    const active = new Set(slots.map((s) => s.key));
    for (const key of this.#pendingArchOps.keys()) {
      if (!active.has(key)) this.#pendingArchOps.delete(key);
    }
    for (const [key, entry] of this.#archMounts) {
      if (!active.has(key)) {
        entry.handle.destroy();
        this.#archMounts.delete(key);
      }
    }
    for (const { key, doc } of slots) {
      const host = this.#root.querySelector<HTMLElement>(`[data-cc-arch-key="${CSS.escape(key)}"]`);
      if (!host) continue;
      const existing = this.#archMounts.get(key);
      if (existing && existing.host === host) {
        if (existing.doc === doc) {
          this.#pendingArchOps.delete(key);
          host.dataset.archState = existing.ready ? "ready" : "loading";
          continue;
        }
        const digest = JSON.stringify(doc);
        if (existing.digest === digest) {
          existing.doc = doc;
          this.#pendingArchOps.delete(key);
          host.dataset.archState = existing.ready ? "ready" : "loading";
          continue;
        }
        existing.ready = false;
        host.dataset.archState = "loading";
        this.#pendingArchOps.set(key, { host, doc, digest });
        continue;
      }
      if (existing) {
        existing.handle.destroy();
        this.#archMounts.delete(key);
      }
      const pending = this.#pendingArchOps.get(key);
      if (pending && pending.host === host && pending.doc === doc) {
        host.dataset.archState = "loading";
        continue;
      }
      const digest = JSON.stringify(doc);
      host.dataset.archState = "loading";
      this.#pendingArchOps.set(key, { host, doc, digest });
    }
    if (this.#pendingArchOps.size > 0 && this.isConnected) {
      this.#scheduleArchFlush();
    }
  }

  #scheduleArchFlush(): void {
    if (this.#archFlushActive) return;
    this.#archFlushActive = true;
    const seq = this.#archSyncSeq;
    void this.#flushArchMounts(seq);
  }

  async #flushArchMounts(seq: number): Promise<void> {
    try {
      while (this.#pendingArchOps.size > 0) {
        await yieldToInput();
        if (seq !== this.#archSyncSeq || !this.isConnected) return;
        const next = this.#pendingArchOps.entries().next();
        if (next.done) break;
        const [key, op] = next.value;
        this.#pendingArchOps.delete(key);
        if (!op.host.isConnected || !this.#root.contains(op.host)) continue;
        const existing = this.#archMounts.get(key);
        if (existing && existing.host === op.host) {
          if (existing.digest === op.digest) {
            existing.doc = op.doc;
            op.host.dataset.archState = existing.ready ? "ready" : "loading";
            continue;
          }
          existing.doc = op.doc;
          existing.digest = op.digest;
          existing.ready = false;
          op.host.dataset.archState = "loading";
          existing.handle.update(op.doc);
          const handle = existing.handle;
          void handle.ready.then(() => {
            if (
              seq === this.#archSyncSeq &&
              this.#archMounts.get(key)?.handle === handle &&
              !this.#pendingArchOps.has(key)
            ) {
              existing.ready = true;
              op.host.dataset.archState = "ready";
            }
          });
          continue;
        }
        if (existing) existing.handle.destroy();
        op.host.dataset.archState = "loading";
        const handle = mountArch(op.host, op.doc, { compact: false });
        const entry: ArchMountEntry = { host: op.host, handle, doc: op.doc, digest: op.digest, ready: false };
        this.#archMounts.set(key, entry);
        void handle.ready.then(() => {
          if (
            seq === this.#archSyncSeq &&
            this.#archMounts.get(key)?.handle === handle &&
            !this.#pendingArchOps.has(key)
          ) {
            entry.ready = true;
            op.host.dataset.archState = "ready";
          }
        });
      }
    } finally {
      if (seq === this.#archSyncSeq) this.#archFlushActive = false;
      if (seq === this.#archSyncSeq && this.#pendingArchOps.size > 0 && this.isConnected) {
        this.#scheduleArchFlush();
      }
    }
  }

  #clearCardHosts(): void {
    for (const entry of this.#cardHosts.values()) entry.el.remove();
    this.#cardHosts.clear();
  }

  #syncCardHosts(slots: HostedCardSlot[] | null): void {
    const renderer = this.#cardRenderer;
    if (!renderer || !slots) {
      this.#clearCardHosts();
      return;
    }
    const active = new Set(slots.map((s) => s.slotName));
    for (const [slotName, entry] of this.#cardHosts) {
      if (!active.has(slotName)) {
        entry.el.remove();
        this.#cardHosts.delete(slotName);
      }
    }
    for (const { slotName, card } of slots) {
      const digest = JSON.stringify(card);
      const existing = this.#cardHosts.get(slotName);
      if (existing && existing.digest === digest && existing.renderer === renderer) continue;
      const el = existing?.el ?? document.createElement("div");
      el.className = "cc-card-host";
      el.slot = slotName;
      el.dataset.ccCardHost = card.card ?? card.id;
      if (!existing) this.appendChild(el);
      el.replaceChildren();
      this.#cardHosts.set(slotName, { el, digest, renderer });
      renderer(card, el);
    }
  }

  #updateScrollBox(box: HTMLElement, track: HTMLElement): void {
    const maxScrollX = track.scrollWidth - track.clientWidth;
    const canLeft = maxScrollX > 3 && track.scrollLeft > 3;
    const canRight = maxScrollX > 3 && track.scrollLeft < maxScrollX - 3;
    if (canLeft) box.dataset.scrollLeft = "1";
    else delete box.dataset.scrollLeft;
    if (canRight) box.dataset.scrollRight = "1";
    else delete box.dataset.scrollRight;

    const twoAxis = box.dataset.ccScrollAxes === "both";
    if (!twoAxis) {
      delete box.dataset.scrollUp;
      delete box.dataset.scrollDown;
      delete box.dataset.scrollOverflow;
      return;
    }

    const maxScrollY = track.scrollHeight - track.clientHeight;
    const canUp = maxScrollY > 3 && track.scrollTop > 3;
    const canDown = maxScrollY > 3 && track.scrollTop < maxScrollY - 3;
    if (canUp) box.dataset.scrollUp = "1";
    else delete box.dataset.scrollUp;
    if (canDown) box.dataset.scrollDown = "1";
    else delete box.dataset.scrollDown;

    const dirs: string[] = [];
    if (canLeft) dirs.push("←");
    if (canRight) dirs.push("→");
    if (canUp) dirs.push("↑");
    if (canDown) dirs.push("↓");
    if (dirs.length) box.dataset.scrollOverflow = "1";
    else delete box.dataset.scrollOverflow;
    const hint = box.querySelector<HTMLElement>(":scope > .cc-scroll-hint");
    if (hint) hint.textContent = dirs.length ? `Scroll ${dirs.join(" ")}` : "";
  }

  #ensureResizeObserver(): ResizeObserver | null {
    if (typeof ResizeObserver === "undefined") return null;
    if (!this.#scrollObserver) {
      this.#scrollObserver = new ResizeObserver(() => {
        this.#syncScrollBoxes(false);
        this.#scheduleTableSync();
        this.#syncCharts();
      });
    }
    return this.#scrollObserver;
  }

  #observeResize(el: HTMLElement): void {
    if (this.#observedResizeEls.has(el)) return;
    const observer = this.#ensureResizeObserver();
    if (!observer) return;
    this.#observedResizeEls.add(el);
    observer.observe(el);
  }

  #isPhoneViewport(): boolean {
    if (this.#phoneMq) return this.#phoneMq.matches;
    return typeof window !== "undefined" && window.innerWidth <= 640;
  }

  #scheduleTableSync(): void {
    if (this.#tableSyncRaf || !this.isConnected) return;
    this.#tableSyncRaf = requestAnimationFrame(() => {
      this.#tableSyncRaf = 0;
      if (!this.isConnected) return;
      this.#syncTableBoxes(false);
    });
  }

  #applyTableSemantics(table: HTMLTableElement, tableIdx: number, stacked: boolean): void {
    const thead = table.querySelector<HTMLTableSectionElement>(":scope > thead");
    const tbody = table.querySelector<HTMLTableSectionElement>(":scope > tbody");
    const headRow = thead?.querySelector<HTMLTableRowElement>(":scope > tr");
    const ths = headRow ? Array.from(headRow.querySelectorAll<HTMLTableCellElement>(":scope > th")) : [];
    const bodyRows = tbody ? Array.from(tbody.querySelectorAll<HTMLTableRowElement>(":scope > tr")) : [];

    if (!stacked) {
      table.removeAttribute("role");
      thead?.removeAttribute("role");
      tbody?.removeAttribute("role");
      headRow?.removeAttribute("role");
      for (const th of ths) {
        th.removeAttribute("role");
        if (th.dataset.ccAutoId === "1") {
          th.removeAttribute("id");
          delete th.dataset.ccAutoId;
        }
      }
      for (const tr of bodyRows) {
        tr.removeAttribute("role");
        for (const child of Array.from(tr.children)) {
          if (child.tagName !== "TD" && child.tagName !== "TH") continue;
          const cell = child as HTMLElement;
          cell.removeAttribute("role");
          cell.removeAttribute("headers");
          delete cell.dataset.ccLabel;
        }
      }
      return;
    }

    table.setAttribute("role", "table");
    thead?.setAttribute("role", "rowgroup");
    tbody?.setAttribute("role", "rowgroup");
    headRow?.setAttribute("role", "row");

    const colIds: string[] = [];
    const labels: string[] = [];
    for (let c = 0; c < ths.length; c++) {
      const th = ths[c]!;
      th.setAttribute("role", "columnheader");
      let id = th.id;
      if (!id) {
        id = `cc-tbl-${tableIdx}-c${c}`;
        th.id = id;
        th.dataset.ccAutoId = "1";
      }
      colIds.push(id);
      labels.push((th.textContent ?? "").replace(/\s+/g, " ").trim());
    }

    for (const tr of bodyRows) {
      tr.setAttribute("role", "row");
      const cells = Array.from(tr.children).filter(
        (el): el is HTMLTableCellElement => el.tagName === "TD" || el.tagName === "TH",
      );
      for (let c = 0; c < cells.length; c++) {
        const cell = cells[c]!;
        cell.setAttribute("role", c === 0 ? "rowheader" : "cell");
        const colId = colIds[c];
        if (colId) cell.setAttribute("headers", colId);
        else cell.removeAttribute("headers");
        if (c > 0 && labels[c]) cell.dataset.ccLabel = labels[c]!;
        else delete cell.dataset.ccLabel;
      }
    }
  }

  #syncTableBox(box: HTMLElement, track: HTMLElement, tableIdx: number, force: boolean): void {
    const table = track.querySelector<HTMLTableElement>(":scope > table");
    if (!table) return;
    this.#observeResize(box);
    this.#observeResize(table);

    const phone = this.#isPhoneViewport();
    const boxWidth = box.clientWidth;
    const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 0;
    const content = table.textContent ?? "";
    const prev = this.#tableStates.get(box);
    const currentlyStacked = box.dataset.tableStacked === "1";

    if (!phone) {
      if (currentlyStacked || prev?.stacked || force) {
        delete box.dataset.tableStacked;
        this.#applyTableSemantics(table, tableIdx, false);
      }
      this.#tableStates.set(box, {
        stacked: false,
        boxWidth,
        viewportWidth,
        overflowWidth: 0,
        phone: false,
        content,
        justStacked: false,
      });
      return;
    }

    if (boxWidth <= 0) {
      if (currentlyStacked) {
        delete box.dataset.tableStacked;
        this.#applyTableSemantics(table, tableIdx, false);
      }
      this.#tableStates.set(box, {
        stacked: false,
        boxWidth: 0,
        viewportWidth,
        overflowWidth: 0,
        phone: true,
        content,
        justStacked: false,
      });
      return;
    }

    const headCells = table.querySelectorAll(":scope > thead > tr > th").length;
    const bodyRows = table.querySelectorAll(":scope > tbody > tr").length;
    if (headCells < 2 || bodyRows === 0) {
      if (currentlyStacked || prev?.stacked || force) {
        delete box.dataset.tableStacked;
        this.#applyTableSemantics(table, tableIdx, false);
      }
      this.#tableStates.set(box, {
        stacked: false,
        boxWidth,
        viewportWidth,
        overflowWidth: 0,
        phone: true,
        content,
        justStacked: false,
      });
      return;
    }

    if (
      !force &&
      prev &&
      prev.phone === true &&
      prev.stacked === currentlyStacked &&
      prev.boxWidth === boxWidth &&
      prev.content === content
    ) {
      if (prev.justStacked) prev.justStacked = false;
      return;
    }

    if (!force && prev && prev.stacked && currentlyStacked && prev.content === content) {
      const stillNarrow = prev.overflowWidth > 0 && boxWidth < prev.overflowWidth - 1;
      const scrollbarNudge =
        prev.justStacked &&
        prev.viewportWidth === viewportWidth &&
        boxWidth > prev.boxWidth &&
        boxWidth - prev.boxWidth <= 20;
      if (stillNarrow || scrollbarNudge) {
        this.#tableStates.set(box, {
          ...prev,
          boxWidth,
          viewportWidth,
          justStacked: false,
        });
        return;
      }
    }

    if (currentlyStacked) delete box.dataset.tableStacked;
    const availWidth = track.clientWidth;
    const neededWidth = track.scrollWidth;
    const shouldStack = availWidth > 0 && neededWidth > availWidth + 1;

    if (shouldStack) {
      box.dataset.tableStacked = "1";
      track.scrollLeft = 0;
    } else {
      delete box.dataset.tableStacked;
    }
    this.#applyTableSemantics(table, tableIdx, shouldStack);
    this.#tableStates.set(box, {
      stacked: shouldStack,
      boxWidth: box.clientWidth,
      viewportWidth,
      overflowWidth: shouldStack ? neededWidth : 0,
      phone: true,
      content,
      justStacked: shouldStack && !prev?.stacked,
    });
  }

  #syncTableBoxes(force = false): void {
    let tableIdx = 0;
    for (const box of this.#root.querySelectorAll<HTMLElement>("[data-cc-table-box]")) {
      const track = box.querySelector<HTMLElement>("[data-cc-scroll-track]");
      if (!track) continue;
      this.#syncTableBox(box, track, tableIdx++, force);
      this.#updateScrollBox(box, track);
    }
  }

  #bindScrollBox(box: HTMLElement, track: HTMLElement): void {
    if (!this.#boundTracks.has(track)) {
      this.#boundTracks.add(track);
      track.addEventListener("scroll", () => this.#updateScrollBox(box, track), { passive: true });
    }
    this.#observeResize(track);
    this.#updateScrollBox(box, track);
  }

  #syncCharts(): void {
    for (const fig of this.#root.querySelectorAll<HTMLElement>('figure[data-cc-visual="chart"]')) {
      this.#syncChartSvg(fig);
    }
  }

  #syncChartSvg(fig: HTMLElement): void {
    this.#observeResize(fig);
    let svg = fig.querySelector<SVGSVGElement>("svg.cc-svg-chart");
    if (!svg) return;
    const key = fig.dataset.ccVisualKey;
    const block = key ? this.#chartBlocks.get(key) : undefined;
    const hostW = fig.clientWidth;
    if (block && hostW > 0) {
      const targetW = hostW < 550 ? Math.max(220, Math.round(hostW - 2)) : 560;
      const curW = Math.round(svg.viewBox?.baseVal?.width ?? 0);
      if (curW !== targetW) {
        const tmp = document.createElement("div");
        tmp.innerHTML = renderChartSvg(block, targetW === 560 ? undefined : { width: targetW });
        const next = tmp.querySelector<SVGSVGElement>("svg.cc-svg-chart");
        if (next) {
          svg.replaceWith(next);
          svg = next;
        }
      }
    }
    this.#wrapVisualTrigger(fig, svg);
  }

  #sizeVisualSvg(svg: SVGSVGElement, track: HTMLElement): void {
    if (track.clientWidth === 0) return;
    const vbWidth = svg.viewBox?.baseVal?.width || 0;
    const attrWidth = Number.parseFloat(svg.getAttribute("width") ?? "");
    const naturalWidth = vbWidth > 0 ? vbWidth : Number.isFinite(attrWidth) && attrWidth > 0 ? attrWidth : svg.getBoundingClientRect().width;
    const hostWidth = Math.max(240, track.clientWidth - 24);
    const trigger = svg.closest<HTMLButtonElement>(".cc-visual-trigger");
    svg.style.display = "block";
    svg.style.height = "auto";
    if (naturalWidth > 0) {
      if (naturalWidth > hostWidth * 1.45) {
        const readableWidth = Math.round(Math.min(naturalWidth, Math.max(hostWidth * 1.15, naturalWidth * 0.78)));
        svg.style.width = `${readableWidth}px`;
        svg.style.maxWidth = "none";
        if (trigger) {
          trigger.style.width = `${readableWidth}px`;
          trigger.style.maxWidth = "none";
        }
      } else {
        svg.style.width = "100%";
        svg.style.maxWidth = `${Math.round(naturalWidth)}px`;
        if (trigger) {
          trigger.style.width = "100%";
          trigger.style.maxWidth = "100%";
        }
      }
    }
  }

  #visualCaptionText(fig: HTMLElement): string {
    return fig.querySelector<HTMLElement>(":scope > figcaption")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
  }

  #visualAuthoredName(fig: HTMLElement, svg: SVGSVGElement): string {
    const aria = svg.getAttribute("aria-label")?.replace(/\s+/g, " ").trim() ?? "";
    if (aria && !/^(?:chart|(?:mermaid|dot)\s+diagram)$/i.test(aria)) return aria;
    const cap = this.#visualCaptionText(fig);
    if (cap) return cap;
    const heading =
      fig.closest<HTMLElement>("[data-cc-block]")?.querySelector<HTMLElement>(":scope > .cc-block-title")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    if (heading) return heading;
    const eyebrow =
      fig.closest<HTMLElement>(".cc-pr-diagram")?.querySelector<HTMLElement>(":scope > .cc-eyebrow")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    if (eyebrow) return eyebrow;
    return aria;
  }

  #visualZoomLabel(fig: HTMLElement, svg: SVGSVGElement): string {
    const kind = fig.dataset.ccVisual === "chart" ? "chart" : "diagram";
    const name = this.#visualAuthoredName(fig, svg);
    if (!name || /^(?:chart|(?:mermaid|dot)\s+diagram)$/i.test(name)) {
      return `Inspect ${name || kind}`;
    }
    return `Inspect ${kind}: ${name}`;
  }

  #wrapVisualTrigger(fig: HTMLElement, svg: SVGSVGElement): void {
    const label = this.#visualZoomLabel(fig, svg);
    const existing = svg.parentElement?.matches("button.cc-image-trigger[data-cc-zoom-visual]")
      ? (svg.parentElement as HTMLButtonElement)
      : null;
    if (existing) {
      existing.setAttribute("aria-label", label);
      return;
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cc-image-trigger cc-visual-trigger";
    btn.dataset.ccZoomVisual = "";
    btn.setAttribute("aria-label", label);
    svg.before(btn);
    btn.appendChild(svg);
  }

  #syncScrollBoxes(syncTables = true): void {
    let tableIdx = 0;
    for (const box of this.#root.querySelectorAll<HTMLElement>("[data-cc-scroll-box]")) {
      const track = box.querySelector<HTMLElement>("[data-cc-scroll-track]");
      if (!track) continue;
      if (track.classList.contains("cc-visual-stage")) {
        const svg = track.querySelector<SVGSVGElement>("svg");
        if (svg) this.#sizeVisualSvg(svg, track);
      } else if (box.hasAttribute("data-cc-table-box")) {
        if (syncTables) this.#syncTableBox(box, track, tableIdx, true);
        tableIdx += 1;
      }
      this.#bindScrollBox(box, track);
    }
  }

  #enhanceVisual(fig: HTMLElement): void {
    const svg = fig.querySelector<SVGSVGElement>("svg");
    if (!svg || svg.closest(".cc-arch-host")) return;
    if (svg.classList.contains("cc-svg-chart")) {
      this.#wrapVisualTrigger(fig, svg);
      return;
    }
    let box = fig.querySelector<HTMLElement>("[data-cc-scroll-box]");
    let track = box?.querySelector<HTMLElement>("[data-cc-scroll-track]") ?? null;
    if (!box || !track) {
      const caption = fig.querySelector<HTMLElement>(":scope > figcaption");
      const content = Array.from(fig.childNodes).filter((n) => n !== caption);
      if (!content.length) return;
      box = document.createElement("div");
      box.className = "cc-scroll-box";
      box.dataset.ccScrollBox = "";
      track = document.createElement("div");
      track.className = "cc-scroll-track cc-visual-stage";
      track.dataset.ccScrollTrack = "";
      track.tabIndex = 0;
      for (const node of content) track.appendChild(node);
      const hint = document.createElement("span");
      hint.className = "cc-scroll-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.textContent = "Scroll →";
      box.append(track, hint);
      if (caption) fig.insertBefore(box, caption);
      else fig.appendChild(box);
    }
    this.#wrapVisualTrigger(fig, svg);
    this.#sizeVisualSvg(svg, track);
    this.#bindScrollBox(box, track);
    requestAnimationFrame(() => {
      if (box && track && svg.isConnected) {
        this.#sizeVisualSvg(svg, track);
        this.#updateScrollBox(box, track);
      }
    });
  }

  #applyVisualRenderer(slots: VisualMountSlot[]): void {
    const seq = ++this.#visualRenderSeq;
    if (!slots.length) return;
    const hostRenderer = this.#visualRenderer;
    for (const { key, format, source, title } of slots) {
      const fig = this.#root.querySelector<HTMLElement>(`[data-cc-visual-key="${CSS.escape(key)}"]`);
      if (!fig) continue;
      const finish = (handled: boolean) => {
        if (!fig.isConnected || this.#visualRenderSeq !== seq) return;
        if (!handled) renderFlowVisual(fig, format, source, title);
        this.#enhanceVisual(fig);
        fig.dataset.ccVisualState = "ready";
      };
      if (!hostRenderer) {
        finish(false);
        continue;
      }
      fig.dataset.ccVisualState = "loading";
      let result: Promise<boolean> | boolean;
      try {
        result = hostRenderer(fig, format, source);
      } catch {
        finish(false);
        continue;
      }
      if (result && typeof (result as Promise<boolean>).then === "function") {
        void (result as Promise<boolean>)
          .then((handled) => finish(Boolean(handled)))
          .catch(() => finish(false));
      } else {
        finish(Boolean(result));
      }
    }
  }

  #syncCustomFrames(): void {
    if (!this.#doc) return;
    const customBlocks = new Map<string, CustomBlock>();
    for (let i = 0; i < this.#doc.blocks.length; i++) {
      const b = this.#doc.blocks[i]!;
      if (b.kind === "custom") customBlocks.set(blockKeyOf(b, i), b);
    }

    for (const [key] of this.#frames) {
      if (!customBlocks.has(key)) this.#frames.delete(key);
    }

    for (const [key, block] of customBlocks) {
      const iframe = this.#root.querySelector<HTMLIFrameElement>(`iframe[data-cc-frame="${CSS.escape(key)}"]`);
      if (!iframe) continue;
      const digest = hashKey(`${block.html ?? ""}\n${block.css ?? ""}\n${block.code ?? ""}`);
      const existing = this.#frames.get(key);
      if (!existing || existing.iframe !== iframe || existing.digest !== digest) {
        const entry: CustomFrameEntry = { iframe, block, key, digest, ready: false };
        this.#frames.set(key, entry);
        iframe.dataset.kitState = "loading";
        iframe.srcdoc = buildCustomSrcdoc(key, block);
      } else {
        existing.block = block;
        if (existing.ready) this.#pushRowsToFrame(existing);
      }
    }
  }

  #pushRowsToFrame(entry: CustomFrameEntry): void {
    const scope = entry.block.scope ?? "all";
    const rows = resolveRows(this.#rows, entry.block.scope, entry.block.id);
    entry.iframe.contentWindow?.postMessage(
      { type: "cc-ui:rows", scope, rows, now: this.#now ?? Date.now() },
      "*",
    );
  }

  #handleMessage(event: MessageEvent): void {
    if (!event.data || typeof event.data !== "object") return;
    const msg = event.data as Record<string, unknown>;
    const frameId = typeof msg.id === "string" ? msg.id : "";
    const entry = this.#frames.get(frameId);
    if (!entry || event.source !== entry.iframe.contentWindow) return;

    switch (msg.type) {
      case "cc-ui:ready":
        entry.ready = true;
        this.#pushRowsToFrame(entry);
        break;
      case "cc-ui:height":
        if (typeof msg.height === "number" && msg.height > 0) {
          const minH = Number(entry.block.height) || 80;
          entry.iframe.style.height = `${Math.max(minH, Math.min(2400, Math.ceil(msg.height)))}px`;
        }
        break;
      case "cc-ui:state":
        if (typeof msg.state === "string") entry.iframe.dataset.kitState = msg.state;
        if (typeof msg.error === "string") entry.iframe.dataset.kitError = msg.error;
        if (typeof msg.overflow === "boolean") entry.iframe.dataset.kitOverflow = String(msg.overflow);
        if (typeof msg.height === "number" && msg.height > 0) {
          const minH = Number(entry.block.height) || 80;
          entry.iframe.style.height = `${Math.max(minH, Math.min(2400, Math.ceil(msg.height)))}px`;
        }
        break;
      case "cc-ui:error":
        if (typeof msg.message === "string") {
          entry.iframe.dataset.kitError = entry.iframe.dataset.kitError
            ? `${entry.iframe.dataset.kitError}; ${msg.message}`
            : msg.message;
        }
        break;
      case "cc-ui:answer":
        if (typeof msg.card === "string" && typeof msg.label === "string") {
          this.#emit("cc-answer", { card: msg.card, label: msg.label, fromCustom: true });
        }
        break;
      case "cc-ui:answers": {
        const picks = Array.isArray(msg.picks)
          ? msg.picks.filter((p): p is AnswerPick => typeof p?.card === "string" && typeof p?.label === "string")
          : [];
        if (picks.length) this.#emit("cc-answers", { picks, fromCustom: true });
        break;
      }
      case "cc-ui:ask":
        if (typeof msg.text === "string" && msg.text.trim()) {
          this.#emit("cc-ask", { text: msg.text, about: typeof msg.about === "string" ? msg.about : undefined, fromCustom: true });
        }
        break;
      case "cc-ui:open":
        if (typeof msg.route === "string") {
          const safe = safeHref(msg.route);
          if (safe) this.#emit("cc-open", { route: safe, fromCustom: true });
        }
        break;
      case "cc-ui:model":
        if (typeof msg.requestId === "string" && Array.isArray(msg.messages)) {
          this.#pendingModels.set(msg.requestId, frameId);
          this.#emit("cc-model", { id: msg.requestId, messages: msg.messages, fromCustom: true });
        }
        break;
    }
  }

  #handleClick(event: Event): void {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const openEl = target.closest<HTMLElement>("[data-cc-open]");
    if (openEl?.dataset.ccOpen) {
      event.preventDefault();
      this.#emit("cc-open", { route: openEl.dataset.ccOpen });
      return;
    }

    const answerBtn = target.closest<HTMLButtonElement>("[data-cc-answer]");
    if (answerBtn && !answerBtn.disabled && answerBtn.dataset.ccAnswer && answerBtn.dataset.ccLabel) {
      this.#emit("cc-answer", {
        card: answerBtn.dataset.ccAnswer,
        label: answerBtn.dataset.ccLabel,
        ...(answerBtn.dataset.ccHead ? { head: answerBtn.dataset.ccHead } : {}),
      });
      return;
    }

    const stepBtn = target.closest<HTMLButtonElement>("[data-cc-step]");
    if (stepBtn?.dataset.ccStep && stepBtn.dataset.index != null) {
      this.#storySteps.set(stepBtn.dataset.ccStep, Number(stepBtn.dataset.index));
      this.#render();
      return;
    }

    const tabBtn = target.closest<HTMLButtonElement>("[data-cc-tab]");
    if (tabBtn?.dataset.ccTab && tabBtn.dataset.index != null) {
      this.#groupTabs.set(tabBtn.dataset.ccTab, Number(tabBtn.dataset.index));
      this.#render();
      return;
    }

    const moreStepsBtn = target.closest<HTMLButtonElement>("[data-cc-more-steps]");
    if (moreStepsBtn?.dataset.ccMoreSteps && moreStepsBtn.dataset.after != null) {
      this.#requestRunSteps(moreStepsBtn.dataset.ccMoreSteps, Number(moreStepsBtn.dataset.after));
      return;
    }

    const seekBtn = target.closest<HTMLButtonElement>("[data-cc-seek]");
    if (seekBtn?.dataset.ccSeek && seekBtn.dataset.ccAt != null) {
      const key = seekBtn.dataset.ccSeek;
      const at = Number(seekBtn.dataset.ccAt);
      const video = this.#root.querySelector<HTMLVideoElement>(`video[data-cc-video="${CSS.escape(key)}"]`);
      if (video && Number.isFinite(at)) {
        video.currentTime = at;
        this.#syncActiveChapter(key, at);
      }
      return;
    }

    const zoomBtn = target.closest<HTMLButtonElement>("[data-cc-zoom-src]");
    if (zoomBtn?.dataset.ccZoomSrc) {
      const src = safeMediaSrc(zoomBtn.dataset.ccZoomSrc);
      if (src) {
        const alt = zoomBtn.dataset.ccZoomAlt ?? "";
        const caption = zoomBtn.dataset.ccZoomCaption || alt;
        this.#openLightbox(src, alt, caption, zoomBtn);
      }
      return;
    }

    const zoomVisualBtn = target.closest<HTMLButtonElement>("[data-cc-zoom-visual]");
    if (zoomVisualBtn) {
      const fig = zoomVisualBtn.closest<HTMLElement>("figure[data-cc-visual]");
      const svg = zoomVisualBtn.querySelector<SVGSVGElement>("svg");
      if (fig && svg) this.#openVisualLightbox(fig, svg, zoomVisualBtn);
      return;
    }
  }

  #clearLightboxCleanup(): void {
    this.#lightboxCleanup?.();
    this.#lightboxCleanup = null;
  }

  #ensureLightbox(): HTMLDialogElement {
    if (!this.#lightbox) {
      const dialog = document.createElement("dialog");
      dialog.className = "cc-lightbox";
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) dialog.close();
      });
      dialog.addEventListener("close", () => {
        if (dialog.open) return;
        this.#clearLightboxCleanup();
        dialog.replaceChildren();
        const returnTo = this.#lightboxReturnFocus;
        this.#lightboxReturnFocus = null;
        if (returnTo?.isConnected) returnTo.focus({ preventScroll: true });
      });
      this.#lightbox = dialog;
      this.#root.append(dialog);
    }
    return this.#lightbox;
  }

  #prefixSvgIds(svg: SVGSVGElement, prefix: string): void {
    const idMap = new Map<string, string>();
    for (const el of svg.querySelectorAll("[id]")) {
      const oldId = el.getAttribute("id");
      if (!oldId) continue;
      const nextId = `${prefix}${oldId}`;
      idMap.set(oldId, nextId);
      el.setAttribute("id", nextId);
    }
    if (!idMap.size) return;
    const urlRe = /url\(#([^)]+)\)/g;
    for (const el of svg.querySelectorAll("*")) {
      for (const attr of Array.from(el.attributes)) {
        if (attr.value.includes("url(#")) {
          const next = attr.value.replace(urlRe, (m, id: string) => {
            const mapped = idMap.get(id);
            return mapped ? `url(#${mapped})` : m;
          });
          if (next !== attr.value) el.setAttribute(attr.name, next);
        } else if ((attr.name === "href" || attr.name === "xlink:href") && attr.value.startsWith("#")) {
          const mapped = idMap.get(attr.value.slice(1));
          if (mapped) el.setAttribute(attr.name, `#${mapped}`);
        }
      }
    }
  }

  #openLightbox(src: string, alt: string, caption: string, trigger?: HTMLElement): void {
    const dialog = this.#ensureLightbox();
    this.#clearLightboxCleanup();
    this.#lightboxReturnFocus = trigger ?? null;
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "cc-lightbox-close";
    closeBtn.setAttribute("aria-label", "Close image");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", () => dialog.close());
    const fig = document.createElement("figure");
    fig.className = "cc-lightbox-figure";
    const img = document.createElement("img");
    img.className = "cc-lightbox-img";
    img.src = src;
    img.alt = alt;
    fig.append(img);
    if (caption) {
      const cap = document.createElement("figcaption");
      cap.className = "cc-lightbox-caption";
      cap.textContent = caption;
      fig.append(cap);
    }
    dialog.replaceChildren(closeBtn, fig);
    if (!dialog.open) dialog.showModal();
  }

  #openVisualLightbox(hostFig: HTMLElement, svg: SVGSVGElement, trigger?: HTMLElement): void {
    const dialog = this.#ensureLightbox();
    this.#clearLightboxCleanup();
    this.#lightboxReturnFocus = trigger ?? null;
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "cc-lightbox-close";
    closeBtn.setAttribute("aria-label", "Close enlarged view");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", () => dialog.close());

    const clone = svg.cloneNode(true) as SVGSVGElement;
    this.#prefixSvgIds(clone, `cc-lb-${++this.#lightboxSvgSeq}-`);
    const vb = svg.viewBox?.baseVal;
    const attrW = Number.parseFloat(svg.getAttribute("width") ?? "");
    const attrH = Number.parseFloat(svg.getAttribute("height") ?? "");
    const rect = svg.getBoundingClientRect();
    const natW = vb && vb.width > 0 ? vb.width : Number.isFinite(attrW) && attrW > 0 ? attrW : rect.width;
    const natH = vb && vb.height > 0 ? vb.height : Number.isFinite(attrH) && attrH > 0 ? attrH : rect.height;
    if ((!vb || vb.width <= 0 || vb.height <= 0) && natW > 0 && natH > 0) {
      clone.setAttribute("viewBox", `0 0 ${natW} ${natH}`);
    }
    const availW = Math.max(240, Math.min(window.innerWidth * 0.94, 1240) - 56);
    const availH = Math.max(200, window.innerHeight * 0.92 - 124);
    const isChart = hostFig.dataset.ccVisual === "chart";
    const inlineW = rect.width > 0 ? rect.width : natW;
    clone.style.display = "block";
    clone.style.margin = "0 auto";
    if (natW > 0 && natH > 0) {
      let targetW: number;
      if (window.innerWidth <= 640) {
        targetW = Math.round(Math.min(natW * 2, Math.max(isChart ? 560 : 0, natW * 1.5, inlineW * 1.5)));
      } else {
        targetW =
          natW > availW
            ? Math.round(isChart ? natW : Math.max(natW, inlineW * 1.35))
            : Math.round(natW * Math.max(1, Math.min(2, availW / natW, natH <= availH ? availH / natH : 2)));
      }
      const targetH = Math.max(1, Math.round((targetW * natH) / natW));
      clone.style.width = `${targetW}px`;
      clone.style.height = `${targetH}px`;
      clone.style.maxWidth = "none";
      clone.style.maxHeight = "none";
    } else {
      clone.style.width = "100%";
      clone.style.height = "auto";
      clone.style.maxWidth = "100%";
      clone.style.maxHeight = "none";
    }

    const box = document.createElement("div");
    box.className = "cc-scroll-box cc-lightbox-scroll";
    box.dataset.ccScrollBox = "";
    box.dataset.ccScrollAxes = "both";

    const stage = document.createElement("div");
    stage.className = "cc-lightbox-stage cc-scroll-track";
    stage.dataset.ccScrollTrack = "";
    stage.tabIndex = 0;
    stage.append(clone);

    const hint = document.createElement("span");
    hint.className = "cc-scroll-hint";
    hint.dataset.ccLightboxScrollCue = "";
    hint.setAttribute("aria-hidden", "true");
    box.append(stage, hint);

    const fig = document.createElement("figure");
    fig.className = "cc-lightbox-figure";
    fig.append(box);

    const capText = this.#visualCaptionText(hostFig);
    const authored = this.#visualAuthoredName(hostFig, svg);
    const caption = capText || (!/^(?:chart|(?:mermaid|dot)\s+diagram)$/i.test(authored) ? authored : "");
    if (caption) {
      const cap = document.createElement("figcaption");
      cap.className = "cc-lightbox-caption";
      cap.textContent = caption;
      fig.append(cap);
    }
    dialog.replaceChildren(closeBtn, fig);
    if (!dialog.open) dialog.showModal();
    this.#bindScrollBox(box, stage);
    const onResize = () => this.#updateScrollBox(box, stage);
    window.addEventListener("resize", onResize, { passive: true });
    const rafId = requestAnimationFrame(() => {
      if (stage.isConnected) this.#updateScrollBox(box, stage);
    });
    this.#lightboxCleanup = () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      this.#scrollObserver?.unobserve(stage);
    };
  }

  #handleTimeUpdate(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLVideoElement)) return;
    const key = target.dataset.ccVideo;
    if (!key) return;
    this.#syncActiveChapter(key, target.currentTime);
  }

  #syncVideoChapters(): void {
    for (const video of Array.from(this.#root.querySelectorAll<HTMLVideoElement>("video[data-cc-video]"))) {
      const key = video.dataset.ccVideo;
      if (key) this.#syncActiveChapter(key, video.currentTime);
    }
  }

  #syncActiveChapter(key: string, currentTime: number): void {
    const nav = this.#root.querySelector<HTMLElement>(`[data-cc-chapters="${CSS.escape(key)}"]`);
    if (!nav) return;
    const buttons = Array.from(nav.querySelectorAll<HTMLButtonElement>("[data-cc-seek]"));
    let activeIdx = 0;
    for (let i = 0; i < buttons.length; i++) {
      const at = Number(buttons[i]!.dataset.ccAt ?? 0);
      if (at <= currentTime + 0.05) activeIdx = i;
    }
    for (let i = 0; i < buttons.length; i++) {
      const on = i === activeIdx;
      buttons[i]!.classList.toggle("on", on);
      buttons[i]!.setAttribute("aria-pressed", String(on));
    }
  }

  #handleChange(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) return;

    if (target.name) {
      const block = target.closest<HTMLElement>("[data-cc-block]");
      this.#emit("cc-input", { name: target.name, value: target.value, blockId: block?.dataset.key });
    }
  }

  #handleInput(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) || !target.name) {
      return;
    }
    const block = target.closest<HTMLElement>("[data-cc-block]");
    this.#emit("cc-input", { name: target.name, value: target.value, blockId: block?.dataset.key });
  }

  #handleToggle(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLDetailsElement)) return;
    const runId = target.dataset.ccStepsRun;
    if (!target.open || !runId) return;
    if (target.dataset.ccStepsLoaded === "0") {
      this.#requestRunSteps(runId);
    } else if (target.dataset.ccStepsLive === "1") {
      const existing = this.#runSteps.get(runId);
      if (existing && existing.status !== "loading" && !existing.refreshing && existing.next == null) {
        this.#requestRunSteps(runId, existing.steps.length, true);
      }
    }
  }

  #refreshLiveSteps(): void {
    if (!this.#doc) {
      this.#liveRuns.clear();
      return;
    }
    const nextLive = new Set<string>();
    const folds = this.#root.querySelectorAll<HTMLDetailsElement>("details[data-cc-steps-run]");
    for (const fold of folds) {
      const runId = fold.dataset.ccStepsRun;
      if (!runId) continue;
      const isLive = fold.dataset.ccStepsLive === "1";
      if (isLive) nextLive.add(runId);
      const wasLive = this.#liveRuns.has(runId);
      if (!fold.open || (!isLive && !wasLive)) continue;
      const existing = this.#runSteps.get(runId);
      if (existing) {
        if (existing.status === "loading" || existing.refreshing || existing.next != null) continue;
        this.#requestRunSteps(runId, existing.steps.length, true);
      } else if (fold.dataset.ccStepsLoaded === "0") {
        this.#requestRunSteps(runId);
      }
    }
    this.#liveRuns = nextLive;
  }

  #requestRunSteps(runId: string, after?: number, refresh = false): void {
    const existing = this.#runSteps.get(runId);
    if (refresh) {
      if (existing?.status === "loading" || existing?.refreshing) return;
    } else if (after == null && existing && (existing.status === "loading" || existing.status === "loaded")) {
      return;
    }
    this.#emit("cc-load-steps", after == null ? { runId } : { runId, after });
    const loader = this.#loadSteps;
    if (!loader) return;
    const priorSteps = after != null && existing ? existing.steps : [];
    const token = (this.#stepLoadTokens.get(runId) ?? 0) + 1;
    this.#stepLoadTokens.set(runId, token);
    if (refresh && existing) {
      this.#runSteps.set(runId, { ...existing, refreshing: true });
    } else {
      this.#runSteps.set(runId, { status: "loading", steps: priorSteps });
      this.#render();
    }
    void Promise.resolve()
      .then(() => loader(runId, after))
      .then((res) => {
        if (this.#stepLoadTokens.get(runId) !== token) return;
        const page = Array.isArray(res) ? { steps: res } : res;
        this.#runSteps.set(runId, {
          status: "loaded",
          steps: mergeRunSteps(priorSteps, page.steps),
          next: page.next,
        });
        this.#render();
      })
      .catch((err: unknown) => {
        if (this.#stepLoadTokens.get(runId) !== token) return;
        const message = err instanceof Error ? err.message : String(err);
        this.#runSteps.set(runId, { status: "error", steps: priorSteps, error: message });
        this.#render();
      });
  }

  #handleSubmit(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLFormElement)) return;
    event.preventDefault();
    const input = target.querySelector<HTMLInputElement | HTMLTextAreaElement>("textarea, input[type='text']");
    const text = input?.value.trim() ?? "";
    if (!text) return;
    this.#emit("cc-ask", { text, about: target.dataset.ccAsk });
    if (input) input.value = "";
  }

  #mapOwnsDigit(path: EventTarget[]): boolean {
    if (this.#root.querySelector("dialog.smap-dialog[open]") || this.querySelector("dialog.smap-dialog[open]")) {
      return true;
    }
    for (const n of path) {
      if (n === this) break;
      if (n instanceof Element && n.matches(MAP_SCOPE)) return true;
    }
    let active: Element | null = this.#root.activeElement;
    if (!active && document.activeElement && document.activeElement !== this && this.contains(document.activeElement)) {
      active = document.activeElement;
    }
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    return Boolean(active?.closest(MAP_SCOPE));
  }

  #handleKeydown(event: KeyboardEvent): void {
    if (this.#lightbox?.open) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const path = event.composedPath();
    if (path.some((n) => n instanceof HTMLInputElement || n instanceof HTMLTextAreaElement || n instanceof HTMLSelectElement)) {
      return;
    }

    if (event.key === "j" || event.key === "ArrowRight") {
      const story = this.#root.querySelector<HTMLElement>("[data-cc-story-key]");
      if (story?.dataset.ccStoryKey) {
        const key = story.dataset.ccStoryKey;
        const len = Number(story.dataset.ccStoryLen ?? 0);
        const cur = this.#storySteps.get(key) ?? 0;
        if (cur < len - 1) {
          event.preventDefault();
          this.#storySteps.set(key, cur + 1);
          this.#render();
        }
      }
      return;
    }

    if (event.key === "k" || event.key === "ArrowLeft") {
      const story = this.#root.querySelector<HTMLElement>("[data-cc-story-key]");
      if (story?.dataset.ccStoryKey) {
        const key = story.dataset.ccStoryKey;
        const cur = this.#storySteps.get(key) ?? 0;
        if (cur > 0) {
          event.preventDefault();
          this.#storySteps.set(key, cur - 1);
          this.#render();
        }
      }
      return;
    }

    if (event.key === "[" || event.key === "]") {
      const grp = this.#root.querySelector<HTMLElement>("[data-cc-group-key]");
      if (grp?.dataset.ccGroupKey) {
        const key = grp.dataset.ccGroupKey;
        const len = Number(grp.dataset.ccGroupLen ?? 0);
        if (len > 1) {
          event.preventDefault();
          const cur = this.#groupTabs.get(key) ?? 0;
          const next = (cur + (event.key === "]" ? 1 : -1) + len) % len;
          this.#groupTabs.set(key, next);
          this.#render();
        }
      }
      return;
    }

    if (/^[1-9]$/.test(event.key)) {
      if (this.#mapOwnsDigit(path)) return;
      const btn = this.#root.querySelector<HTMLButtonElement>(`button[data-key-idx="${event.key}"]:not(:disabled)`);
      if (btn) {
        event.preventDefault();
        btn.click();
      }
    }
  }
}

export function defineCcPage(tag = "cc-page"): void {
  if (typeof customElements !== "undefined" && !customElements.get(tag)) {
    customElements.define(tag, CcPage);
  }
}

defineCcPage();
