var ie={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},de=/(^|\.)slack\.com$/i;function r(t){return String(t??"").replace(/[&<>"']/g,(e)=>ie[e])}function X(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function Z(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function G(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function V(t){let e=G(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit",timeZone:"America/Los_Angeles"})}function J(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),a=e%60;if(s<60)return a?`${s}m ${a}s`:`${s}m`;let n=Math.floor(s/60),c=s%60;return c?`${n}h ${c}m`:`${n}h`}function Y(t){if(!t)return null;if(t.startsWith("#/"))return t;try{let e=new URL(t);if(e.protocol==="https:"&&!de.test(e.hostname))return e.href}catch{return null}return null}function et(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function z(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";return"plain"}function rt(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function yt(t,e){let s=Array.from(t.childNodes),a=new Map;for(let o of s){let i=rt(o);if(i)a.set(i,o)}let n=new Set,c=t.firstChild;for(let o of Array.from(e.childNodes)){let i=rt(o),d=i?a.get(i)??null:c,l=d!==null&&!n.has(d)&&d.nodeType===o.nodeType&&d.nodeName===o.nodeName&&(Boolean(i)||!rt(d))?d:o.cloneNode(!0);if(l!==c)t.insertBefore(l,c);if(n.add(l),l.nodeType===3){if(l.textContent!==o.textContent)l.textContent=o.textContent}else if(l.nodeType===1){let u=l,m=o,f=u.tagName==="DETAILS",x=u.tagName==="INPUT"||u.tagName==="TEXTAREA";for(let w of Array.from(u.attributes)){if(f&&w.name==="open")continue;if(x&&(w.name==="value"||w.name==="checked"))continue;if(!m.hasAttribute(w.name))u.removeAttribute(w.name)}for(let w of Array.from(m.attributes)){if(f&&w.name==="open")continue;if(x&&(w.name==="value"||w.name==="checked"))continue;if(u.getAttribute(w.name)!==w.value)u.setAttribute(w.name,w.value)}if(!u.hasAttribute("data-preserve")&&!x)yt(u,m)}c=l.nextSibling}for(let o of s)if(!n.has(o))o.remove()}function vt(t,e){let s=document.createElement("template");s.innerHTML=e,yt(t,s.content)}var le=`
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
`.trim();function $t(t){return t.replace(/<\/script/gi,"<\\/script")}function pe(t){return`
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
    return Number.isNaN(ms) ? "" : new Date(ms).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Los_Angeles" });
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

  const measureHeight = () => Math.ceil(Math.max(document.body.scrollHeight, document.documentElement.scrollHeight));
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
`.trim()}function kt(t,e){let s=`${le}
${e.css??""}`,a=e.html??'<div id="app" data-kit-component="custom"></div>',n=e.code?`<script>${$t(e.code)}</script>`:"";return`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${s}</style></head><body>${a}<script>${$t(pe(t))}</script>${n}</body></html>`}var St=`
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
.cc-block.kind-callout, .cc-block.kind-risk {
  padding: 0;
  border: 0;
  background: none;
  box-shadow: none;
}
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
.cc-note { margin-top: 10px; }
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

.cc-pill, .cc-state-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 550;
  background: var(--cc-panel);
  color: var(--cc-ink-2);
  white-space: nowrap;
}
.cc-state-pill.tone-good, .cc-pill.good { background: var(--cc-good-soft); color: var(--cc-good); }
.cc-state-pill.tone-warn, .cc-pill.warn { background: var(--cc-warn-soft); color: var(--cc-warn); }
.cc-state-pill.tone-bad, .cc-pill.bad { background: var(--cc-bad-soft); color: var(--cc-bad); }
.cc-state-pill.tone-working { background: var(--cc-working-soft); color: var(--cc-working); }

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
.cc-glance.tone-good { border-left-color: var(--cc-good); }
.cc-glance.tone-warn { border-left-color: var(--cc-warn); }
.cc-glance.tone-bad { border-left-color: var(--cc-bad); }
.cc-glance-status { display: flex; align-items: center; gap: 10px; font-size: 16px; line-height: 1.3; }
.cc-glance-dl { display: grid; gap: 8px; min-width: 0; }
.cc-glance-dl dt { font-size: 10px; font-weight: 650; letter-spacing: 0.08em; text-transform: uppercase; color: var(--cc-muted); }
.cc-glance-dl dd { margin-top: 2px; font-size: 13.5px; color: var(--cc-ink-2); }
.cc-glance-dl .next dd strong { color: var(--cc-ink); }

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
  padding: 13px 16px;
  border-radius: 12px;
  border: 1px solid var(--cc-line);
  background: var(--cc-paper);
  font-size: 13.5px;
}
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
.cc-risk p { margin-top: 4px; font-size: 13px; color: var(--cc-ink-2); }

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
.cc-ba-arrow { align-self: center; font-size: 18px; color: var(--cc-accent); font-weight: 600; }

.cc-table-scroll { overflow-x: auto; max-width: 100%; border: 1px solid var(--cc-line); border-radius: 10px; }
.cc-table-scroll table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.cc-table-scroll th, .cc-table-scroll td { padding: 8px 12px; text-align: left; border-bottom: 1px solid var(--cc-line); vertical-align: top; }
.cc-table-scroll thead th { background: var(--cc-panel); font-weight: 600; color: var(--cc-ink); white-space: nowrap; }
.cc-table-scroll tbody tr:last-child td { border-bottom: 0; }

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
.cc-status-line strong { text-transform: capitalize; }

.cc-visual { display: grid; gap: 8px; min-width: 0; max-width: 100%; }
.cc-visual figcaption { color: var(--cc-muted); font-size: 12px; }
.cc-svg-graph, .cc-svg-chart { width: 100%; max-width: 100%; height: auto; border: 1px solid var(--cc-line); border-radius: 10px; background: #fcfdfc; }
.cc-arch-wrap { display: grid; gap: 8px; }
.cc-arch-node { cursor: pointer; }
.cc-arch-node:hover rect { stroke-width: 2.2; }
.cc-arch-readout {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--cc-panel);
  font-size: 12.5px;
}
.cc-arch-readout.muted { color: var(--cc-muted); }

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
.cc-stat.tone-warn strong { color: var(--cc-warn); }
.cc-stat.tone-bad strong { color: var(--cc-bad); }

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
.cc-axis-ticks { display: flex; justify-content: space-between; font-variant-numeric: tabular-nums; text-transform: none; letter-spacing: 0; font-weight: 500; }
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
.cc-fact.tone-good { background: var(--cc-good-soft); color: var(--cc-good); }
.cc-fact.tone-warn { background: var(--cc-warn-soft); color: var(--cc-warn); }
.cc-fact.tone-bad { background: var(--cc-bad-soft); color: var(--cc-bad); }
.cc-pr-picks { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.cc-approve-note { margin-left: 4px; }
.cc-head { font-size: 11px; }

.cc-waits { display: grid; gap: 12px; }
.cc-waits-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; }
.cc-counter { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-variant-numeric: tabular-nums; color: var(--cc-muted); }
.cc-icon-btn { display: inline-grid; place-items: center; width: 28px; height: 28px; border: 1px solid var(--cc-line); border-radius: 7px; background: var(--cc-paper); }
.cc-waits-list { list-style: none; padding: 0; display: grid; gap: 4px; }
.cc-waits-list button { display: flex; align-items: center; gap: 8px; width: 100%; text-align: left; padding: 7px 10px; border-radius: 7px; font-size: 12.5px; }
.cc-waits-list li.on button { background: var(--cc-accent-soft); color: var(--cc-accent); font-weight: 600; }

.cc-approve-list { list-style: none; padding: 0; display: grid; gap: 8px; }
.cc-approve-row { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border: 1px solid var(--cc-line); border-radius: 10px; }
.cc-approve-row.moving { background: var(--cc-panel); border-style: dashed; }
.cc-approve-row label { display: flex; flex: 1; align-items: flex-start; gap: 10px; min-width: 0; cursor: pointer; }
.cc-approve-row input { margin-top: 3px; accent-color: var(--cc-accent); flex-shrink: 0; }
.cc-moving-mark { color: var(--cc-muted); width: 14px; text-align: center; flex-shrink: 0; }
.cc-approve-info { display: grid; gap: 2px; min-width: 0; }
.cc-approve-info strong { font-size: 13px; }
.cc-approve-info small { display: flex; align-items: flex-start; gap: 6px; color: var(--cc-muted); font-size: 11.5px; }
.cc-approve-info small .cc-dot { margin-top: 5px; }
.cc-approve-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 12px; }
.cc-approve-actions small { color: var(--cc-muted); font-size: 12px; }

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
.cc-progress-steps li.now strong { color: var(--cc-accent); }
.cc-progress-steps li.bad i { background: linear-gradient(90deg, var(--cc-good) var(--done), var(--cc-bad) var(--done)); }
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

.cc-stack { list-style: none; padding: 0; display: grid; }
.cc-stack li { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; align-items: center; gap: 10px; padding: 10px 0; }
.cc-stack li + li { border-top: 1px dashed var(--cc-line); }
.cc-stack-n { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 7px; background: var(--cc-panel); font-size: 11px; font-weight: 650; }
.cc-stack li.tone-good .cc-stack-n { background: var(--cc-good); color: #fff; }
.cc-stack li.tone-warn .cc-stack-n { background: var(--cc-warn-soft); color: var(--cc-warn); }
.cc-stack li.tone-bad .cc-stack-n { background: var(--cc-bad); color: #fff; }
.cc-stack-info { display: grid; min-width: 0; }
.cc-stack-info strong { font-size: 13px; }
.cc-stack-info small { color: var(--cc-muted); font-size: 11.5px; }

.cc-staging-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; }
.cc-stage-tile { display: grid; gap: 4px; padding: 12px 14px; border: 1px solid var(--cc-line); border-top: 3px solid #9aa49d; border-radius: 10px; font-size: 12px; }
.cc-stage-tile.tone-good { border-top-color: var(--cc-good); }
.cc-stage-tile.tone-warn { border-top-color: var(--cc-warn); }
.cc-stage-tile.tone-bad { border-top-color: var(--cc-bad); }
.cc-stage-tile strong { font-size: 12.5px; }
.cc-stage-tile small { color: var(--cc-muted); font-size: 11px; }

.cc-timeline { list-style: none; padding: 0 0 0 14px; border-left: 2px solid var(--cc-line); display: grid; gap: 12px; }
.cc-timeline li { position: relative; padding-left: 12px; display: grid; gap: 2px; }
.cc-timeline li::before { content: ""; position: absolute; left: -20px; top: 5px; width: 9px; height: 9px; border-radius: 50%; background: var(--cc-paper); box-shadow: inset 0 0 0 2px var(--cc-accent); }
.cc-timeline time { font-size: 11px; color: var(--cc-muted); font-variant-numeric: tabular-nums; }
.cc-timeline p { font-size: 13px; color: var(--cc-ink-2); }

.cc-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 10px; }
.cc-metric-tile { position: relative; overflow: hidden; display: grid; gap: 4px; padding: 14px; border: 1px solid var(--cc-line); border-radius: 11px; background: var(--cc-panel); }
.cc-metric-tile strong { font-size: 24px; line-height: 1.1; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.cc-metric-tile strong small { font-size: 14px; color: var(--cc-muted); font-weight: 500; }
.cc-metric-tile span { font-size: 12px; color: var(--cc-ink-2); }
.cc-metric-tile.warn { background: var(--cc-warn-soft); border-color: transparent; }
.cc-metric-tile.warn strong { color: var(--cc-warn); }
.cc-metric-tile.good { background: var(--cc-good-soft); border-color: transparent; }
.cc-metric-tile.good strong { color: var(--cc-good); }
.cc-metric-done i { position: absolute; left: 0; bottom: 0; height: 4px; width: var(--done); background: var(--cc-good); }
.cc-spark svg { width: 100%; height: 34px; }
.cc-spark polyline { fill: none; stroke: var(--cc-accent); stroke-width: 2; vector-effect: non-scaling-stroke; }

.cc-cost { display: grid; gap: 16px; }
.cc-facts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; }
.cc-fact-box { min-width: 0; padding: 11px 13px; border: 1px solid var(--cc-line); border-radius: 10px; background: var(--cc-panel); overflow-wrap: anywhere; }
.cc-fact-box dt { font-size: 11px; color: var(--cc-muted); }
.cc-fact-box dd { margin-top: 2px; font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; }
.cc-cost-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 14px; }
.cc-cost-col { display: grid; align-content: start; gap: 6px; padding: 12px; border: 1px solid var(--cc-line); border-radius: 10px; }
.cc-cost-row { display: flex; justify-content: space-between; gap: 10px; font-size: 12.5px; font-variant-numeric: tabular-nums; }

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
.cc-df-note.his { border-left-color: var(--cc-accent); }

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
.cc-step-tool { font-weight: 600; background: #e8ede7; flex-shrink: 0; }
.cc-step-arg { color: var(--cc-ink-2); flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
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
  .cc-compare-grid { grid-template-columns: minmax(0, 1fr); }
  .cc-path { grid-template-columns: minmax(0, 1fr); }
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
  .cc-btn, .cc-choice, .cc-tab, .cc-step-btn, .cc-icon-btn { min-height: 44px; }
  .cc-icon-btn { width: 44px; }
  .cc-run-steps summary, .cc-step-plain { flex-wrap: wrap; }
  .cc-step-arg { flex-basis: 100%; order: 3; }
  .cc-step-meta { margin-left: auto; }
  .cc-step-io { padding-left: 8px; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
`.trim();var ue=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function nt(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function q(t,e,s=""){let a=Y(t);if(!a)return`<span${s?` class="${r(s)}"`:""}>${r(e)}</span>`;return`<button type="button" class="cc-link${s?` ${r(s)}`:""}" data-cc-open="${r(a)}">${r(e)}</button>`}function $(t){let e=[],s=(n)=>{return e.push(n),`\x00${e.length-1}\x00`},a=String(t??"").replace(/`([^`\n]+)`/g,(n,c)=>s(`<code>${r(c)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(n,c,o)=>{let i=c.startsWith("https://")||c.startsWith("#/")?c:`#/item/${encodeURIComponent(c)}`;return s(q(i,o))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(n,c,o)=>s(q(c,o))).replace(/<(https?:\/\/[^|>\s]+)>/g,(n,c)=>s(q(c,nt(c)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(n,c,o)=>s(q(o,c))).replace(ue,(n)=>s(q(n,nt(n))));return a=r(a).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),a.replace(/\u0000(\d+)\u0000/g,(n,c)=>e[Number(c)]??"")}function Mt(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function ot(t,e){let s=t.map((n)=>`<th scope="col">${$(n)}</th>`).join(""),a=e.map((n)=>`<tr>${n.map((c)=>`<td>${$(c)}</td>`).join("")}</tr>`).join("");return`<div class="cc-table-scroll" tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${a}</tbody></table></div>`}function F(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let a=0;a<e.length;){let n=e[a];if(!n.trim()){a++;continue}if(n.match(/^\s*```([^\s]*)/)){let d=[];a++;while(a<e.length&&!/^\s*```/.test(e[a]))d.push(e[a]),a++;a++,s.push(`<pre class="cc-pre"><code>${r(d.join(`
`))}</code></pre>`);continue}let o=n.match(/^(#{1,4})\s+(.+)/);if(o){let d=Math.min(6,o[1].length+2);s.push(`<h${d} class="cc-md-h">${$(o[2])}</h${d}>`),a++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(n)){s.push("<hr>"),a++;continue}if(n.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[a+1]??"")){let d=Mt(n),p=[];a+=2;while(a<e.length&&e[a].includes("|")&&e[a].trim())p.push(Mt(e[a])),a++;s.push(ot(d,p));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(n)){let d=/^\s*\d+\./.test(n),p=[];while(a<e.length&&(d?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[a])){let l=e[a].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(u,m)=>m.toLowerCase()==="x"?"✓ ":"○ ");p.push(`<li>${$(l)}</li>`),a++}s.push(`<${d?"ol":"ul"} class="cc-list">${p.join("")}</${d?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(n)){let d=[];while(a<e.length&&/^\s*>/.test(e[a]))d.push(e[a].replace(/^\s*>\s?/,"")),a++;s.push(`<blockquote class="cc-quote">${$(d.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let i=[n];a++;while(a<e.length&&e[a].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[a])&&!(e[a].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[a+1]??"")))i.push(e[a]),a++;s.push(`<p>${$(i.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var Q=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Rt=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),ge=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function tt(t,e=""){let s=t.replace(/\n+$/,""),a=e.toLowerCase(),n=a==="json"||a==="jsonc",c=s.replace(ge,(i)=>{if(i.startsWith("//")||i.startsWith("#")||i.startsWith("--"))return`<span class="tok-com">${r(i)}</span>`;if(i[0]==='"'||i[0]==="'"||i[0]==="`")return`<span class="tok-str">${r(i)}</span>`;if(/^\d/.test(i))return`<span class="tok-num">${r(i)}</span>`;if(!n&&(Rt.has(i)||Rt.has(i.toUpperCase())&&a==="sql"))return`<span class="tok-kw">${r(i)}</span>`;if(/^[A-Z][A-Za-z0-9_]*$/.test(i)&&!n)return`<span class="tok-type">${r(i)}</span>`;return r(i)});return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${r(e)}</span></div>`:""}<pre class="cc-code"><code>${c}</code></pre></div>`}function Lt(t,e){let s=t.split(/\s+/).filter(Boolean),a=[],n="";for(let c of s)if(!n)n=c.length>e?`${c.slice(0,e-1)}…`:c;else if(n.length+1+c.length<=e)n=`${n} ${c}`;else if(a.push(n),n=c.length>e?`${c.slice(0,e-1)}…`:c,a.length===2)break;if(n&&a.length<2)a.push(n);return a.length?a:[""]}function dt(t,e,s=[],a="LR",n=!1){if(!t.length)return'<div class="cc-empty">No nodes to draw.</div>';let c=new Map;for(let g of t)c.set(g.id,g);let o=e.filter((g)=>c.has(g.from)&&c.has(g.to)),i=new Map,d=new Map;for(let g of t)i.set(g.id,[]),d.set(g.id,0);for(let g of o){if(g.from===g.to)continue;i.get(g.from).push(g.to),d.set(g.to,(d.get(g.to)??0)+1)}let p=new Map,l=[];for(let g of t)if((d.get(g.id)??0)===0)p.set(g.id,0),l.push(g.id);if(!l.length)p.set(t[0].id,0),l.push(t[0].id);let u=new Set;while(l.length){let g=l.shift();if(u.has(g))continue;u.add(g);let h=p.get(g)??0;for(let y of i.get(g)??[]){let k=Math.min(t.length,Math.max(p.get(y)??0,h+1));if(p.set(y,k),d.set(y,(d.get(y)??1)-1),(d.get(y)??0)<=0&&!u.has(y))l.push(y)}}for(let g of t)if(!p.has(g.id))p.set(g.id,0);let m=new Map;for(let g of t){let h=p.get(g.id)??0,y=m.get(h)??[];y.push(g),m.set(h,y)}let f=Array.from(m.keys()).sort((g,h)=>g-h);for(let g of f)m.get(g).sort((h,y)=>(h.group??"").localeCompare(y.group??""));let x=192,w=76,M=a==="LR"?72:34,v=a==="LR"?28:60,j=34,C=Math.max(...f.map((g)=>m.get(g).length)),b=new Map,L=0,E=0;if(a==="LR"){let g=C*w+Math.max(0,C-1)*v;L=j*2+f.length*x+Math.max(0,f.length-1)*M,E=j*2+g+(s.length?26:0),f.forEach((h,y)=>{let k=m.get(h),H=k.length*w+Math.max(0,k.length-1)*v,T=j+(s.length?18:0)+(g-H)/2,R=j+y*(x+M);k.forEach((D,O)=>{b.set(D.id,{x:R,y:T+O*(w+v),w:x,h:w})})})}else{let g=C*x+Math.max(0,C-1)*M;L=j*2+g,E=j*2+f.length*w+Math.max(0,f.length-1)*v+(s.length?26:0),f.forEach((h,y)=>{let k=m.get(h),H=k.length*x+Math.max(0,k.length-1)*M,T=j+(g-H)/2,R=j+(s.length?18:0)+y*(w+v);k.forEach((D,O)=>{b.set(D.id,{x:T+O*(x+M),y:R,w:x,h:w})})})}let N=[];for(let g of s){let h=t.filter((R)=>R.group===g.id).map((R)=>b.get(R.id)).filter(Boolean);if(!h.length)continue;let y=Math.min(...h.map((R)=>R.x))-14,k=Math.min(...h.map((R)=>R.y))-24,H=Math.max(...h.map((R)=>R.x+R.w))+14,T=Math.max(...h.map((R)=>R.y+R.h))+14;N.push(`<g class="cc-svg-group"><rect x="${y}" y="${k}" width="${H-y}" height="${T-k}" rx="12" fill="#f3f5f1" stroke="#cfd8d1" stroke-dasharray="5 4"/><text x="${y+10}" y="${k+15}" font-size="10" font-weight="600" fill="#66706a">${r((g.kind?`${g.kind} · `:"")+g.name)}</text></g>`)}let S=[];for(let g of o){let h=b.get(g.from),y=b.get(g.to),k=g.kind==="copy"?"#2a78d6":g.kind==="control"?"#a66a1d":"#6c7a72",H=g.kind==="async"?' stroke-dasharray="5 4"':g.kind==="control"?' stroke-dasharray="2 3"':"",T,R,D;if(a==="LR"){let _=y.x>=h.x,P=_?h.x+h.w:h.x,U=h.y+h.h/2,K=_?y.x:y.x+y.w,I=y.y+y.h/2,W=Math.max(28,Math.abs(K-P)*0.45),ct=_?P+W:P-W,at=_?K-W:K+W;T=`M${P},${U} C${ct},${U} ${at},${I} ${K},${I}`,R=(P+K)/2,D=(U+I)/2-6}else{let _=y.y>=h.y,P=h.x+h.w/2,U=_?h.y+h.h:h.y,K=y.x+y.w/2,I=_?y.y:y.y+y.h,W=Math.max(24,Math.abs(I-U)*0.45),ct=_?U+W:U-W,at=_?I-W:I+W;T=`M${P},${U} C${P},${ct} ${K},${at} ${K},${I}`,R=(P+K)/2,D=(U+I)/2-4}let O=g.kind==="copy"?"url(#cc-arr-blue)":g.kind==="control"?"url(#cc-arr-warn)":"url(#cc-arr)";if(S.push(`<path d="${T}" fill="none" stroke="${k}" stroke-width="1.6"${H} marker-end="${O}"/>`),g.label){let _=Math.min(132,g.label.length*6.2+12);S.push(`<rect x="${R-_/2}" y="${D-10}" width="${_}" height="16" rx="4" fill="#ffffff" stroke="#e5e9e5"/><text x="${R}" y="${D+1}" text-anchor="middle" font-size="10" fill="#424e46">${r(g.label.length>20?`${g.label.slice(0,19)}…`:g.label)}</text>`)}}let B={good:{fill:"#ffffff",stroke:"#266b5c",badge:"#eaf3ee"},warn:{fill:"#fffdf9",stroke:"#c48428",badge:"#fcf4e6"},bad:{fill:"#fffafa",stroke:"#b23f2c",badge:"#fdf0ec"},store:{fill:"#f7fafc",stroke:"#2a78d6",badge:"#e8f1fb"},plain:{fill:"#ffffff",stroke:"#cfd8d1",badge:"#f0f3ef"}},A=[];for(let g of t){let h=b.get(g.id),y=B[g.tone??"plain"]??B.plain,k=g.shape==="round"?28:g.shape==="store"?14:10,H=Lt(g.label,22),T=g.sub?Lt(g.sub,27):[],R=n?` class="cc-arch-node" data-arch-node="${r(g.id)}" tabindex="0" role="button"`:"",D=g.badge?Math.min(82,g.badge.length*5.6+12):0,O=g.badge?`<rect x="${h.x+h.w-D-8}" y="${h.y+7}" width="${D}" height="15" rx="4" fill="${y.badge}"/><text x="${h.x+h.w-D/2-8}" y="${h.y+18}" text-anchor="middle" font-size="9" font-weight="600" fill="#424e46">${r(g.badge)}</text>`:"",_=g.badge?h.y+31:h.y+(T.length?26:41),P=H.map((I,W)=>`<tspan x="${h.x+12}" dy="${W===0?0:14}">${r(I)}</tspan>`).join(""),U=_+H.length*14+3,K=T.length?`<text x="${h.x+12}" y="${U}" font-size="10.5" fill="#66706a">${T.map((I,W)=>`<tspan x="${h.x+12}" dy="${W===0?0:13}">${r(I)}</tspan>`).join("")}</text>`:"";A.push(`<g${R}><rect x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" rx="${k}" fill="${y.fill}" stroke="${y.stroke}" stroke-width="1.5"/>${O}<text x="${h.x+12}" y="${_}" font-size="12" font-weight="600" fill="#1d2420">${P}</text>${K}</g>`)}return`<svg class="cc-svg-graph" viewBox="0 0 ${Math.ceil(L)} ${Math.ceil(E)}" role="img" aria-label="Diagram"><defs><marker id="cc-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#6c7a72"/></marker><marker id="cc-arr-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#2a78d6"/></marker><marker id="cc-arr-warn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#a66a1d"/></marker></defs>${N.join("")}${S.join("")}${A.join("")}</svg>`}function Bt(t,e){let s=[];for(let a of t)if(s.push({...a,group:a.group??e}),a.nodes?.length)s.push(...Bt(a.nodes,a.group??e));return s}function lt(t,e){let s=Bt(t.nodes??[]),a=s.map((d)=>({id:d.id,label:d.name,sub:d.role,badge:d.status&&d.status!=="live"?d.status:d.medium?`${d.kind}·${d.medium}`:d.kind,tone:d.status==="retired"?"bad":d.status==="planned"?"warn":d.kind==="store"||d.kind==="log"?"store":"good",group:d.group,shape:d.kind==="actor"?"round":d.kind==="store"||d.kind==="log"?"store":"rect"})),n=(t.edges??[]).map((d)=>({from:d.from,to:d.to,label:d.label,kind:d.kind})),c=dt(a,n,t.groups??[],"LR",!0),o=e?s.find((d)=>d.id===e):null,i=o?`<div class="cc-arch-readout"><strong>${r(o.name)}</strong><span class="cc-pill">${r(o.kind)}</span><span>${r(o.role)}</span></div>`:'<div class="cc-arch-readout muted">Click any node to inspect its role and connections.</div>';return`<div class="cc-arch-wrap">${c}${i}</div>`}function fe(t){let e=[],s=new Map,a=(x,w)=>{if(!e.includes(x))e.push(x);if(w)s.set(x,w)},n=[];for(let x of t.slice(1)){let w=x.trim();if(!w||w.startsWith("%%"))continue;let M=w.match(/^(?:participant|actor)\s+([A-Za-z0-9_-]+)(?:\s+as\s+(.+))?$/i);if(M){a(M[1],M[2]?.trim());continue}let v=w.match(/^([A-Za-z0-9_-]+)\s*(--?>>?|-x|--x)\s*([A-Za-z0-9_-]+)\s*:\s*(.*)$/);if(v)a(v[1]),a(v[3]),n.push({from:v[1],to:v[3],text:v[4].trim(),dashed:v[2].startsWith("--")})}if(!e.length)return'<div class="cc-empty">Empty sequence diagram.</div>';let c=160,o=32,i=44,d=46,p=o*2+e.length*c,l=i+34+n.length*d+30,u=(x)=>o+e.indexOf(x)*c+c/2,m=e.map((x)=>{let w=u(x),M=s.get(x)??x;return`<rect x="${w-62}" y="14" width="124" height="32" rx="8" fill="#ffffff" stroke="#266b5c" stroke-width="1.5"/><text x="${w}" y="34" text-anchor="middle" font-size="12" font-weight="600" fill="#1d2420">${r(M)}</text><line x1="${w}" y1="46" x2="${w}" y2="${l-14}" stroke="#cfd8d1" stroke-dasharray="4 4"/>`}).join(""),f=n.map((x,w)=>{let M=i+34+w*d,v=u(x.from),j=u(x.to),C=x.dashed?' stroke-dasharray="5 4"':"",b=(v+j)/2;return`<line x1="${v}" y1="${M}" x2="${j}" y2="${M}" stroke="#424e46" stroke-width="1.5"${C} marker-end="url(#cc-seq-arr)"/><text x="${b}" y="${M-7}" text-anchor="middle" font-size="11" fill="#1d2420">${r(x.text)}</text>`}).join("");return`<svg class="cc-svg-graph" viewBox="0 0 ${p} ${l}" role="img" aria-label="Sequence diagram"><defs><marker id="cc-seq-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#424e46"/></marker></defs>${m}${f}</svg>`}function it(t){let e=t.trim(),s=[[/^([A-Za-z0-9_-]+)\(\((.+)\)\)$/,"round"],[/^([A-Za-z0-9_-]+)\[\[(.+)\]\]$/,"rect"],[/^([A-Za-z0-9_-]+)\[\((.+)\)\]$/,"store"],[/^([A-Za-z0-9_-]+)\((.+)\)$/,"round"],[/^([A-Za-z0-9_-]+)\{(.+)\}$/,"diamond"],[/^([A-Za-z0-9_-]+)\[(.+)\]$/,"rect"]];for(let[a,n]of s){let c=e.match(a);if(c)return{id:c[1],label:c[2].replace(/^["']|["']$/g,""),shape:n}}return{id:e.replace(/[^A-Za-z0-9_-]/g,"")}}function Et(t){let e=t.replace(/\r/g,"").split(`
`).map((p)=>p.trim()).filter((p)=>p&&!p.startsWith("%%"));if(!e.length)return'<div class="cc-empty">Empty diagram.</div>';if(/^sequenceDiagram\b/i.test(e[0]))return fe(e);let s=e[0].match(/^(?:flowchart|graph)\s+(LR|RL|TB|TD)\b/i),a=s&&(s[1].toUpperCase()==="TB"||s[1].toUpperCase()==="TD")?"TB":"LR",n=new Map,c=[],o=[],i,d=(p)=>{if(!p.id)return;let l=n.get(p.id);if(!l)n.set(p.id,{id:p.id,label:p.label??p.id,shape:p.shape??"rect",tone:"good",group:i});else if(p.label){if(l.label=p.label,p.shape)l.shape=p.shape}};for(let p of e.slice(s?1:0)){let l=p.match(/^subgraph\s+([A-Za-z0-9_-]+)?\s*(?:\[(.+)\]|(.+))?$/i);if(l){let x=l[1]||`g${o.length}`,w=(l[2]||l[3]||x).replace(/^["']|["']$/g,"").trim();o.push({id:x,name:w}),i=x;continue}if(/^end$/i.test(p)){i=void 0;continue}if(/^(?:style|classDef|class|linkStyle|click)\b/i.test(p))continue;let u=/^(.+?)\s*(-->\|([^|]+)\||-\.->\|([^|]+)\||==>\|([^|]+)\||--\s+([^->]+?)\s+-->|-->|-\.->|==>)\s*(.+)$/,m=p.match(u);if(m){let x=it(m[1]),w=it(m[7]);d(x),d(w);let M=m[2],v=(m[3]??m[4]??m[5]??m[6]??"").trim()||void 0;c.push({from:x.id,to:w.id,label:v,kind:M.startsWith("-.")?"async":M.startsWith("==")?"control":"sync"});continue}let f=it(p);if(f.id&&f.label)d(f)}return dt(Array.from(n.values()),c,o,a)}function Tt(t){let e=new Map,s=[],a=/rankdir\s*=\s*["']?LR/i.test(t)?"LR":"TB",n=(c,o)=>{let i=c.replace(/^["']|["']$/g,""),d=e.get(i);if(!d)e.set(i,{id:i,label:o??i,tone:"good"});else if(o)d.label=o};for(let c of t.split(/[;\n]/)){let o=c.trim();if(!o||/^(?:di)?graph\b|^\{|^\}|^rankdir|^node\s*\[|^edge\s*\[|^graph\s*\[/i.test(o))continue;let i=o.match(/^("[^"]+"|[A-Za-z0-9_.-]+)\s*(?:->|--)\s*("[^"]+"|[A-Za-z0-9_.-]+)(?:\s*\[([^\]]*)\])?/);if(i){n(i[1]),n(i[2]);let p=i[3]?.match(/label\s*=\s*"([^"]+)"/)?.[1];s.push({from:i[1].replace(/^["']|["']$/g,""),to:i[2].replace(/^["']|["']$/g,""),label:p,kind:"sync"});continue}let d=o.match(/^("[^"]+"|[A-Za-z0-9_.-]+)\s*\[([^\]]*)\]/);if(d){let p=d[2].match(/label\s*=\s*"([^"]+)"/)?.[1];n(d[1],p)}}return dt(Array.from(e.values()),s,[],a)}function me(t){if("data"in t&&Array.isArray(t.data)){let u=t;return{chartType:u.chartType??"bar",data:u.data??[],xLabel:u.xLabel,yLabel:u.yLabel}}let e="spec"in t&&t.spec?t.spec:t,s=e.mark,a=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",n=a==="area"?"area":a==="line"?"line":"bar",c=e.encoding??{},o=String(c.x?.field??"x"),i=String(c.y?.field??"y"),d=c.color?.field?String(c.color.field):void 0,l=(e.data?.values??[]).map((u)=>({x:typeof u[o]==="number"?u[o]:String(u[o]??""),y:Number(u[i]??0),series:d?String(u[d]??""):void 0}));return{chartType:n,data:l,xLabel:typeof c.x?.title==="string"?c.x.title:void 0,yLabel:typeof c.y?.title==="string"?c.y.title:void 0}}function pt(t){let{chartType:e,data:s,xLabel:a,yLabel:n}=me(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let c=Array.from(new Set(s.map((S)=>S.series??"value"))),o=Array.from(new Set(s.map((S)=>String(S.x)))),i=Math.max(1,...s.map((S)=>S.y)),d=Math.pow(10,Math.floor(Math.log10(i)))/2,p=Math.ceil(i/d)*d,l=560,u=240,m=48,f=18,x=c.length>1?30:16,w=a?44:30,M=l-m-f,v=u-x-w,j=[];for(let S=0;S<=4;S++){let B=p*S/4,A=x+v-B/p*v;j.push(`<line x1="${m}" y1="${A}" x2="${l-f}" y2="${A}" stroke="#ecefe9"/><text x="${m-8}" y="${A+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(B)?B:B.toFixed(1)}</text>`)}let C=[],b=[],L=Math.max(1,Math.ceil(o.length/8));if(e==="bar"){let S=M/o.length,B=Math.min(S*0.72,64*c.length),A=Math.max(6,B/c.length-2);o.forEach((g,h)=>{let y=m+h*S+S/2;if(h%L===0){let k=g.length>12?`${g.slice(0,11)}…`:g;b.push(`<text x="${y}" y="${u-(a?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${r(k)}</text>`)}c.forEach((k,H)=>{let T=s.find((P)=>String(P.x)===g&&(P.series??"value")===k);if(!T)return;let R=Math.max(0,T.y)/p*v,D=y-B/2+H*(A+2),O=x+v-R,_=Q[H%Q.length];C.push(`<rect x="${D}" y="${O}" width="${A}" height="${R}" rx="3" fill="${_}"><title>${r(`${g}: ${T.y}`)}</title></rect>`)})})}else{let S=(B)=>o.length===1?m+M/2:m+B/(o.length-1)*M;o.forEach((B,A)=>{if(A%L===0||A===o.length-1){let g=B.length>12?`${B.slice(0,11)}…`:B;b.push(`<text x="${S(A)}" y="${u-(a?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${r(g)}</text>`)}}),c.forEach((B,A)=>{let g=Q[A%Q.length],h=o.map((k,H)=>{let T=s.find((R)=>String(R.x)===k&&(R.series??"value")===B);return T?{x:S(H),y:x+v-Math.max(0,T.y)/p*v,cat:k,val:T.y}:null}).filter((k)=>k!==null);if(!h.length)return;let y=h.map((k,H)=>`${H===0?"M":"L"}${k.x},${k.y}`).join(" ");if(e==="area"){let k=x+v,H=`${y} L${h[h.length-1].x},${k} L${h[0].x},${k} Z`;C.push(`<path d="${H}" fill="${g}" fill-opacity="0.14"/>`)}C.push(`<path d="${y}" fill="none" stroke="${g}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let k of h)C.push(`<circle cx="${k.x}" cy="${k.y}" r="3.2" fill="${g}"><title>${r(`${k.cat}: ${k.val}`)}</title></circle>`)})}let E=c.length>1?c.map((S,B)=>`<rect x="${m+B*110}" y="8" width="10" height="10" rx="2" fill="${Q[B%Q.length]}"/><text x="${m+B*110+14}" y="17" font-size="10.5" fill="#424e46">${r(S)}</text>`).join(""):"",N=(a?`<text x="${m+M/2}" y="${u-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${r(a)}</text>`:"")+(n?`<text x="12" y="${x+v/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${x+v/2})">${r(n)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${l} ${u}" role="img" aria-label="Chart">${E}${j.join("")}<line x1="${m}" y1="${x+v}" x2="${l-f}" y2="${x+v}" stroke="#cfd8d1"/>${C.join("")}${b.join("")}${N}</svg>`}function At(t){return`<div class="cc-compare-grid">${JSON.parse(t).options.map((a)=>{let n=a.code?tt(a.code,a.language??""):"",c=a.points?.length?`<ul class="cc-compare-pts">${a.points.map((o)=>{let i=o.match(/^([+-])\s+/);return`<li class="${i?i[1]==="+"?"plus":"minus":""}">${r(i?o.slice(i[0].length):o)}</li>`}).join("")}</ul>`:"";return`<section class="cc-compare-card${a.recommended?" recommended":""}"><header><strong>${r(a.name)}</strong>${a.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${n}${c}</section>`}).join("")}</div>`}function zt(t){return`<div class="cc-prose">${F(t.text)}</div>`}function Ct(t,e,s){if("beats"in t){if(!t.beats.length)return"";let n=Math.min(Math.max(0,s),t.beats.length-1),c=t.beats[n],o=t.beats.map((p,l)=>`<button type="button" class="cc-step-btn${l===n?" on":l<n?" seen":""}" data-cc-step="${r(e)}" data-index="${l}" aria-current="${l===n?"step":"false"}"><span class="cc-step-n">${l+1}</span><span>${r(p.label)}</span></button>`).join(""),i=n>0?`<button type="button" class="cc-btn ghost" data-cc-step="${r(e)}" data-index="${n-1}">‹ Back</button>`:"<span></span>",d=n<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${r(e)}" data-index="${n+1}">Next: ${r(t.beats[n+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${r(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${o}</nav><div class="cc-step-body"><div class="cc-prose">${F(c.text)}</div></div><div class="cc-step-foot">${i}${d}</div></div>`}let a=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${r(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((n)=>`<blockquote class="cc-quote">${$(n)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${$(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${$(t.matters)}</p></div>${a}</div>`}function Nt(t){let e=t.tone??"plain",s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${r(t.title)}.</strong> `:"";return`<div class="cc-callout tone-${r(e)}">${s}${$(t.text)}</div>`}function jt(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div><strong>${r(t.title||"Risk to weigh")}</strong><p>${$(t.text)}</p></div></div>`}function Ht(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let a=s.code?tt(s.code,s.language??""):"",n=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((o)=>{let i=o.match(/^([+-])\s+/);return`<li class="${i?i[1]==="+"?"plus":"minus":""}">${$(i?o.slice(i[0].length):o)}</li>`}).join("")}</ul>`:"",c=s.consequence?`<p class="cc-compare-text">${$(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${r(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${c}${a}${n}</article>`}).join("")}</div>`}function _t(t){return`<div class="cc-ba"><div class="cc-ba-side"><span class="cc-eyebrow">Before</span><div class="cc-prose">${F(t.before)}</div></div><span class="cc-ba-arrow" aria-hidden="true">→</span><div class="cc-ba-side after"><span class="cc-eyebrow">After</span><div class="cc-prose">${F(t.after)}</div></div></div>`}function Dt(t){return ot(t.columns,t.rows)}function qt(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((a,n)=>{let c=a.label===t.recommended,o=c?'<span class="cc-rec">Recommended</span>':"",i=a.detail?`<span class="cc-opt-detail">${$(a.detail)}</span>`:"",d=a.cost?`<span class="cc-opt-cost">${$(a.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${c?" recommended":""}" data-cc-answer="${r(t.card)}" data-cc-label="${r(a.label)}" data-key-idx="${n+1}"><span class="cc-choice-top"><strong>${r(a.label)}</strong><kbd>${n+1}</kbd></span>${o}${i}${d}</button>`;return`<div class="cc-choice static${c?" recommended":""}"><span class="cc-choice-top"><strong>${r(a.label)}</strong></span>${o}${i}${d}</div>`}).join("")}</div>`}function Pt(t){let e=z(t.state);return`<p class="cc-status-line tone-${e}"><span class="cc-dot tone-${e}" aria-hidden="true"></span><strong>${r(t.state)}</strong><span>${$(t.text)}</span></p>`}function he(t,e){let a=2*Math.PI*20,n=e>0?t/e*a:0;return`<figure class="cc-ring" role="img" aria-label="${r(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${n.toFixed(1)} ${a.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function It(t,e,s,a,n){let c=z(t.state),o=G(t.queued),i=G(t.started),d=G(t.finished),p=t.state.toLowerCase()==="working"||t.state.toLowerCase()==="running",l=i??o??e,u=d??(p?a:i??l),m=Math.max(e,Math.min(e+s,l)),f=Math.max(m,Math.min(e+s,u)),x=(m-e)/s*100,w=Math.max(2,(f-m)/s*100),M=Math.max(0,u-l),v=i!=null?J(M):"queued",j="";if(o!=null&&i!=null&&i>o){let h=Math.max(e,o),y=(h-e)/s*100,k=Math.max(1,(m-h)/s*100);j=`<span class="cc-task-qbar" style="left:${y.toFixed(2)}%;width:${k.toFixed(2)}%" title="Queued ${r(J(i-o))}"></span>`}let C=Y(t.href),b=C?`<button type="button" class="cc-link cc-task-title" data-cc-open="${r(C)}">${r(t.title)}</button>`:`<span class="cc-task-title">${r(t.title)}</span>`,L=n?`<span class="cc-task-role">${r(t.role)}</span>`:"",E=t.dollars!=null?Z(t.dollars):"—",N='<span class="cc-muted">—</span>';if(t.record){let h=Y(t.record.url??t.record.href),y=t.record.kind?`<em class="cc-rec-kind">${r(t.record.kind)}</em>`:"";N=h?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${r(h)}">${y}<span>${r(t.record.title)}</span></button>`:`<span class="cc-task-rec">${y}<span>${r(t.record.title)}</span></span>`}let S=t.reason||t.progress,B=S?`<div class="cc-task-note tone-${c}">${r(S)}</div>`:"",A=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${r(t.id)}"><summary>${X(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((h)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${r(h.role)}</strong><span>${r(h.reason??h.status)}</span></li>`).join("")}</ul></details>`:"",g=i!=null?`${V(i)}–${d!=null?V(d):"now"}`:o!=null?`queued ${V(o)}`:"";return`<div class="cc-task-row" data-key="task-${r(t.id)}" data-state="${r(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${c}" aria-hidden="true"></span>
        ${b}
      </div>
      <div class="cc-task-sub">
        ${L}
        <span class="cc-state-pill tone-${c}">${r(t.state)}</span>
        <span class="cc-task-mobile-meta">${r(v)} · ${r(E)}</span>
      </div>
      ${B}
      ${A}
    </div>
    <div class="cc-task-bar-col" title="${r(`${g} (${v})`)}">
      <div class="cc-task-track">
        ${j}
        <span class="cc-task-bar tone-${c}${p?" live":""}" style="left:${x.toFixed(2)}%;width:${w.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${r(v)}</span>
    </div>
    <div class="cc-task-cost">${r(E)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${N}</div>
  </div>`}function Wt(t,e,s){if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let a=e.filter((b)=>z(b.state)==="good").length,n=e.filter((b)=>z(b.state)==="working").length,c=e.filter((b)=>z(b.state)==="warn").length,o=e.filter((b)=>z(b.state)==="bad").length,i=e.reduce((b,L)=>b+(L.dollars??0),0),d=[],p=[];for(let b of e){let L=G(b.queued),E=G(b.started),N=G(b.finished);if(L!=null)d.push(L);if(E!=null)d.push(E);if(N!=null)p.push(N);else if(z(b.state)==="working")p.push(s);else if(E!=null)p.push(E)}let l=d.length?Math.min(...d):s-60000,u=p.length?Math.max(...p):s,m=Math.max(60000,u-l),f=l+m,x=[0,0.333,0.666,1].map((b,L)=>{let E=l+m*b,N=L===3&&n>0&&Math.abs(f-s)<5000?"now":V(E);return`<span>${r(N)}</span>`}),w=[`<span class="cc-stat"><strong>${r(Z(i))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${r(J(f-l))}</strong><small>elapsed</small></span>`,n?`<span class="cc-stat tone-working"><strong>${n}</strong><small>working</small></span>`:"",c?`<span class="cc-stat tone-warn"><strong>${c}</strong><small>held</small></span>`:"",o?`<span class="cc-stat tone-bad"><strong>${o}</strong><small>failed</small></span>`:""].filter(Boolean).join(""),M=Array.from(new Set(e.map((b)=>b.role))),v=(t.groupByRole??!0)&&M.length>1,j=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${x.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,C;if(v)C=M.map((b)=>{let L=e.filter((S)=>S.role===b),E=L.filter((S)=>z(S.state)==="good").length,N=L.map((S)=>It(S,l,m,s,!1)).join("");return`<div class="cc-swimlane" data-key="lane-${r(b)}"><div class="cc-swimlane-head"><strong>${r(b)}</strong><span>${E}/${L.length} done</span></div>${N}</div>`}).join("");else C=e.map((b)=>It(b,l,m,s,!0)).join("");return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${he(a,e.length)}<div class="cc-tasks-stats">${w}</div></div>
    ${j}
    <div class="cc-tasks-body">${C}</div>
  </div>`}function xe(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function be(t){let e=[];if(typeof t.checks==="string"){let s={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[a,n]=s[t.checks]??["No CI","plain"];e.push(`<span class="cc-fact tone-${n}">${r(a)}</span>`)}else if(t.checks&&typeof t.checks==="object"){let s=Object.values(t.checks),a=s.filter((c)=>["success","passed","green","skipped","neutral"].includes(c)).length,n=a===s.length?"good":s.some((c)=>c==="failure"||c==="failed")?"bad":"warn";e.push(`<span class="cc-fact tone-${n}">${a}/${s.length} checks</span>`)}if(t.review){let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],none:["No review yet","plain"]},[a,n]=s[t.review]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${n}">${r(a)}</span>`)}if(t.staging_status||t.staging){let s=t.staging_status??t.staging,a=t.staging_tone??(/passed/i.test(s)?"good":/fail/i.test(s)?"bad":"warn");e.push(`<span class="cc-fact tone-${a}">${r(s)}</span>`)}return e.length?`<div class="cc-facts">${e.join("")}</div>`:""}function Ft(t){return`<details class="cc-fold-inline" data-key="ask-${r(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${r(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function Ot(t){let e=t.card??t.id,s=t.options.map(xe),a=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${$(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${$(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${F(t.body)}</div>`:"",n=t.facts?.length?`<div class="cc-facts">${t.facts.map((p)=>`<span class="cc-fact">${r(p.label)}: ${$(p.value)}</span>`).join("")}</div>`:"",c=t.answered?t.answered.error?`<p class="cc-error">${r(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${r(t.answered.label)}</strong>${t.answered.at?` · ${r(V(t.answered.at))}`:""}</p>`:"",o=Boolean(t.answered&&!t.answered.error),i=`<div class="cc-choices">${s.map((p,l)=>{let u=p.label===t.recommended;return`<button type="button" class="cc-choice${u?" recommended":""}" data-cc-answer="${r(e)}" data-cc-label="${r(p.label)}" data-key-idx="${l+1}"${o?" disabled":""}><span class="cc-choice-top"><strong>${r(p.label)}</strong><kbd>${l+1}</kbd></span>${u?'<span class="cc-rec">Recommended</span>':""}${p.detail?`<span class="cc-opt-detail">${$(p.detail)}</span>`:""}${p.cost?`<span class="cc-opt-cost">${$(p.cost)}</span>`:""}</button>`}).join("")}</div>`,d=t.href?q(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${r(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${d}</div>
    <h3 class="cc-card-title">${r(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${$(t.why)}</p>`:""}
    ${a}
    ${n}
    ${i}
    ${c}
    ${Ft(e)}
  </article>`}function ut(t){let e=t.card??t.id,s=t.options??["Approve","Hold"],a=t.lead?`<div class="cc-story-doc compact">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${$(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${$(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${$(t.lead.downstream)}</p></div>`:""}</div>`:"",n=Boolean(t.answered&&!t.answered.error),c=`<div class="cc-pr-picks">${s.map((p)=>{let l=p==="Approve",u=p==="Approve"?"<kbd>a</kbd>":p==="Hold"?"<kbd>h</kbd>":"";return`<button type="button" class="cc-btn${l?" primary":""}" data-cc-answer="${r(e)}" data-cc-label="${r(p)}"${t.head?` data-cc-head="${r(t.head)}"`:""}${n?" disabled":""}>${u}<span>${r(p)}</span></button>`}).join("")}${t.approve_plain?`<span class="cc-muted cc-approve-note">${r(t.approve_plain)}</span>`:""}</div>`,o=t.answered?t.answered.error?`<p class="cc-error">${r(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${r(t.answered.label)}</strong></p>`:"",i=t.key??t.id,d=t.url??t.href;return`<article class="cc-focus-card" data-key="pr-${r(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">Pull request · ${d?q(d,i):r(i)}</span>${t.head?`<code class="cc-head">${r(t.head.slice(0,7))}</code>`:""}</div>
    <h3 class="cc-card-title">${r(t.headline??t.title)}</h3>
    ${a}
    ${be(t)}
    ${t.refused?`<p class="cc-error">${r(t.refused)}</p>`:""}
    ${c}
    ${o}
    ${Ft(e)}
  </article>`}function gt(t){let e=z(t.status),s=e==="bad"||e==="warn"?t.reason:e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:"",a=Y(t.href??`#/item/${encodeURIComponent(t.id)}`),n=a?`<button type="button" class="cc-link cc-work-title" data-cc-open="${r(a)}"><span class="cc-dot tone-${e}"></span><span>${$(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${$(t.title)}</span></span>`,c=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${r(t.id)}"><summary>${X(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((i)=>`<li><span class="cc-dot tone-bad"></span><strong>${r(i.role)}</strong><span>${r(i.reason??i.status)}</span></li>`).join("")}</ul></details>`:"",o=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${r(t.id)}"><summary>Full brief</summary><div class="cc-prose">${F(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${r(t.id)}">
    <div class="cc-work-row-head">${n}<span class="cc-state-pill tone-${e}">${r(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${r(s)}</p>`:""}
    ${c}
    ${o}
  </div>`}function Ut(t,e,s,a,n){let c=t.questions?.length?s.filter((f)=>t.questions.includes(f.id)||t.questions.includes(f.card??"")):s,o=t.prs?.length?a.filter((f)=>t.prs.includes(f.id)||t.prs.includes(f.key??"")):a.filter((f)=>f.waiting!==!1),i=[...c.map((f)=>({kind:"decision",data:f})),...o.map((f)=>({kind:"pr",data:f}))];if(!i.length)return'<p class="cc-empty">✓ Nothing here waits on you now.</p>';let d=Math.min(Math.max(0,n),i.length-1),p=i[d],l=`<div class="cc-waits-head" data-cc-waits-key="${r(e)}" data-cc-waits-len="${i.length}">
    <div class="cc-counter">
      <span>${d+1} of ${i.length}</span>
      <button type="button" class="cc-icon-btn" data-cc-wait="${r(e)}" data-index="${d-1}" aria-label="Previous card"${d===0?" disabled":""}>‹</button>
      <button type="button" class="cc-icon-btn" data-cc-wait="${r(e)}" data-index="${d+1}" aria-label="Next card"${d===i.length-1?" disabled":""}>›</button>
    </div>
    <button type="button" class="cc-link cc-subtle-link" data-cc-open="#/queue/all">Open ${i.length===1?"it":`these ${i.length}`} in queue ›</button>
  </div>`,u=i.length>1?`<details class="cc-fold-inline" data-key="wlist-${r(e)}"><summary>Every item waiting (${i.length})</summary><ol class="cc-waits-list">${i.map((f,x)=>`<li class="${x===d?"on":""}"><button type="button" data-cc-wait="${r(e)}" data-index="${x}"><span class="cc-pill">${f.kind==="decision"?"Decision":"PR"}</span><span>${r(f.data.title)}</span></button></li>`).join("")}</ol></details>`:"",m=p.kind==="decision"?Ot(p.data):ut(p.data);return`<div class="cc-waits">${l}${u}${m}</div>`}function Kt(t,e,s,a){let n=((t.prs?.length)?s.filter((u)=>t.prs.includes(u.id)||t.prs.includes(u.key??"")):s).filter((u)=>!u.answered||u.answered.error);if(!n.length)return'<p class="cc-empty">✓ Nothing here waits on your Approve now.</p>';let c=n.filter((u)=>u.waiting!==!1&&u.checks!=="fail"),o=a??new Set(c.map((u)=>u.card??u.id)),i=n.map((u)=>{let m=u.card??u.id,f=u.waiting!==!1,x=u.tone??z(u.status??(u.ready?"done":"working")),w=f&&o.has(m),M=u.href??u.url??`#/item/${encodeURIComponent(u.id)}`;return`<li class="cc-approve-row${f?"":" moving"}" data-key="ap-${r(m)}">
        <label>
          ${f?`<input type="checkbox" data-cc-pick="${r(e)}" data-cc-card="${r(m)}" data-cc-label="Approve"${w?" checked":""}>`:'<span class="cc-moving-mark" title="Needs nothing from you">↻</span>'}
          <span class="cc-approve-info">
            <strong>${r(u.headline??u.title)}</strong>
            <small><span class="cc-dot tone-${x}"></span><span>${r(u.status??(u.ready?"Ready to land":"In flight"))} · ${r(f?u.approve_plain??"Approve queues for merge":"Needs nothing from you")}</span></small>
          </span>
        </label>
        ${q(M,"Review","cc-subtle-link")}
      </li>`}).join(""),d=n.filter((u)=>u.waiting!==!1&&o.has(u.card??u.id)).length,p=n.filter((u)=>u.waiting!==!1).length,l=d===p&&d>1?`Approve all ${d}`:`Approve ${d}`;return`<div class="cc-approve" data-cc-approve-block="${r(e)}">
    <ul class="cc-approve-list">${i}</ul>
    <div class="cc-approve-actions">
      <button type="button" class="cc-btn primary" data-cc-batch="${r(e)}"${d?"":" disabled"}>${r(l)}</button>
      <small>Each approval sends through the host with Undo, as the queue sends it.</small>
    </div>
  </div>`}function Zt(t,e,s,a){let n=t.items?.length?new Set(t.items):null,c=e.filter((l)=>!n||n.has(l.id)).map(Ot),o=s.filter((l)=>!n||n.has(l.id)||n.has(l.key??"")).map(ut),i=new Set([...e.map((l)=>l.id),...s.map((l)=>l.id)]),d=a.filter((l)=>!i.has(l.id)&&(!n||n.has(l.id))).map(gt),p=[...c,...o,...d];if(!p.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${p.join("")}</div>`}function Gt(t,e){let s=e.find((a)=>a.id===t.change||a.key===t.change);if(!s)return`<p class="cc-empty">Change ${r(t.change)} is not in the live rows.</p>`;return ut(s)}function Yt(t,e){let s=t.items?.length?e.filter((a)=>t.items.includes(a.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(gt).join("")}</div>`}function Vt(t,e){if(t.steps?.length){let c=new Map(e.map((d)=>[d.id,d])),o=t.steps.map((d)=>{let p=d.items??d.orders??[],l=p.map((f)=>c.get(f)).filter((f)=>Boolean(f)),u=l.filter((f)=>z(f.status)==="good").length,m=l.some((f)=>z(f.status)==="bad");return{label:d.label,total:l.length||p.length,done:u,bad:m}}),i=o.findIndex((d)=>d.done<d.total);return`<ol class="cc-progress-steps">${o.map((d,p)=>{let l=d.total?Math.round(d.done/d.total*100):0;return`<li class="${d.done===d.total&&d.total>0?"done":d.bad?"bad":p===i?"now":""}"><i style="--done:${l}%"></i><strong>${r(d.label)}</strong><small>${d.done} of ${d.total}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((c)=>t.items.includes(c.id)):e,a=s.filter((c)=>z(c.status)==="good").length,n=s.length?a/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${a} of ${s.length} done"><span style="width:${n.toFixed(1)}%"></span></div>
    <p class="cc-muted">${a} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(gt).join("")}</div>
  </div>`}function Xt(t,e){let s=new Map(e.map((n)=>[n.id,n]));return`<ol class="cc-path">${t.steps.map((n)=>{let o=(n.items??n.orders??[]).map((u)=>s.get(u)??{id:u,title:u,status:"working"}),i=o.filter((u)=>z(u.status)==="good").length,d=o.length?Math.round(i/o.length*100):0,p=i===o.length&&o.length>0?"good":o.some((u)=>z(u.status)==="bad")?"bad":i>0?"warn":"plain",l=o.map((u)=>{let m=z(u.status),f=u.href??`#/item/${encodeURIComponent(u.id)}`;return`<li>${q(f,u.title)}<span class="cc-state-pill tone-${m}">${r(u.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${p}"><div class="cc-path-head"><strong>${r(n.label)}</strong><span>${i} of ${o.length} done</span><i style="--done:${d}%"></i></div><ul>${l}</ul></li>`}).join("")}</ol>`}function Jt(t,e){let s=t.prs?.length?e.filter((n)=>t.prs.includes(n.id)||t.prs.includes(n.key??"")):e;if(!s.length)return'<p class="cc-empty">No pull requests in this stack.</p>';return`<ol class="cc-stack">${s.map((n,c)=>{let o=n.tone??z(n.status??(n.ready?"good":"working")),i=n.href??n.url??`#/item/${encodeURIComponent(n.id)}`;return`<li class="tone-${o}" data-key="st-${r(n.id)}"><span class="cc-stack-n">${c+1}</span><div class="cc-stack-info"><strong>${r(n.headline??n.title)}</strong><small>${r(n.status??(n.ready?"Ready to land":"In progress"))}</small></div>${q(i,"Review","cc-subtle-link")}</li>`}).join("")}</ol><p class="cc-muted cc-note">Bottom first: each change lands only after the one below it.</p>`}function Qt(t,e){let s=t.prs?.length?e.filter((o)=>t.prs.includes(o.id)||t.prs.includes(o.key??"")):e;if(!s.length)return'<p class="cc-empty">No staging status available.</p>';let a=(o)=>{let i=o.staging_status??o.staging??o.status??"Unknown",d=o.staging_tone??o.tone??z(i),p=o.staging_proof?q(o.staging_proof,"Staging proof ↗","cc-subtle-link"):"";return`<div class="cc-stage-tile tone-${d}" data-key="stg-${r(o.id)}"><strong>${r(i)}</strong><span>${r(o.headline??o.title)}</span>${o.staging&&o.staging!==i?`<small>${r(o.staging)}</small>`:""}${p}</div>`},n=s.slice(0,8),c=s.slice(8);return`<div class="cc-staging-grid">${n.map(a).join("")}</div>${c.length?`<details class="cc-fold-inline"><summary>${c.length} more</summary><div class="cc-staging-grid">${c.map(a).join("")}</div></details>`:""}`}var we={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},ye={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},ve={incident:"Incident",priority:"Priority",other:"Other",meta:"System improvements"};function ee(t,e){let s=e.slice(0,t.limit??12);if(!s.length)return'<p class="cc-empty">No recent activity in this scope.</p>';return`<ol class="cc-timeline">${s.map((n,c)=>{let o=n.id??`${n.at}:${n.kind}:${c}`,i=we[n.kind]??n.kind,d=Y(n.href??n.url),p=d?q(d,n.text):$(n.text);return`<li data-key="mom-${r(o)}"><time>${r(V(n.at))}</time><p><strong>${r(i)}</strong>${n.detail?` <span class="cc-muted">${r(n.detail)}</span>`:""} ${p}</p></li>`}).join("")}</ol>`}function se(t){if(!t)return'<p class="cc-empty">No metrics in this scope yet.</p>';let e=t.landed_14d??[],s=e.reduce((o,i)=>o+i,0),a=Math.max(1,...e),n=e.length>1?e.map((o,i)=>`${(i*(140/(e.length-1))).toFixed(1)},${(34-o/a*30).toFixed(1)}`).join(" "):"0,34 140,34",c=t.total>0?Math.round(t.done/t.total*100):0;return`<div class="cc-metrics">
    <div class="cc-metric-tile cc-spark">
      <svg viewBox="0 0 140 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="${n}"/></svg>
      <span>${s} landed in 14 days</span>
    </div>
    <div class="cc-metric-tile${t.decisions?" warn":""}"><strong>${t.decisions}</strong><span>decisions waiting</span></div>
    <div class="cc-metric-tile${t.approvals?" warn":""}"><strong>${t.approvals}</strong><span>PRs awaiting approval</span></div>
    <div class="cc-metric-tile${t.ready?" good":""}"><strong>${t.ready}</strong><span>ready to land</span></div>
    <div class="cc-metric-tile cc-metric-done"><strong>${t.done}<small>/${t.total}</small></strong><span>done</span><i style="--done:${c}%"></i></div>
  </div>`}function ne(t){if(!t)return'<p class="cc-empty">No spend data in this scope yet.</p>';let s=[["Spent today",Z(t.dollars)],["Upkeep share",t.meta_share==null?"—":`${Math.round(t.meta_share*100)}%`],["Per merged PR",t.per_merged_change==null?"—":Z(t.per_merged_change)],["Per answered ask",t.per_answered_ask==null?"—":Z(t.per_answered_ask)]].map(([c,o])=>`<div class="cc-fact-box"><dt>${r(c)}</dt><dd>${r(o)}</dd></div>`).join(""),a=(c,o)=>{let i=Object.entries(o??{}).filter(([,p])=>p>0).sort(([,p],[,l])=>l-p),d=i.length?i.map(([p,l])=>`<div class="cc-cost-row"><span>${r(p)}</span><strong>${r(Z(l))}</strong></div>`).join(""):'<p class="cc-muted">None yet.</p>';return`<section class="cc-cost-col"><span class="cc-eyebrow">${r(c)}</span>${d}</section>`},n=Object.entries(t.ceilings??{}).map(([c,[o,i]])=>`<div class="cc-cost-row"><span>${r(ve[c]??c)}</span><strong>${r(Z(o))} of ${r(Z(i))}</strong></div>`).join("");return`<div class="cc-cost">
    <dl class="cc-facts-grid">${s}</dl>
    <div class="cc-cost-grid">
      ${a("By workstream",t.by?.lane)}
      ${a("By role",t.by?.role)}
      ${a("By model",t.by?.model)}
      ${n?`<section class="cc-cost-col"><span class="cc-eyebrow">Ceilings today</span>${n}</section>`:""}
    </div>
  </div>`}function mt(t,e){return t.map((s)=>{let a=s.his?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,n=s.his?" his":s.bot?" bot":"",c=s.url?` ${q(s.url,"on GitHub","cc-subtle-link")}`:"",o=mt(e.get(s.id)??[],e);return`<div class="cc-df-note${n}"><strong>${r(a)}</strong>${c}<div class="cc-prose">${F(s.body)}</div>${o}</div>`}).join("")}function $e(t,e,s,a){let n=e.filter((l)=>l.path===t.path&&!l.reply_to),c=new Map;for(let l of n)if(l.line!=null){let u=`${l.side??"RIGHT"}:${l.line}`,m=c.get(u)??[];m.push(l),c.set(u,m)}let o=n.filter((l)=>l.line==null),i=n.some((l)=>l.bot||l.his),d=ye[t.status??"modified"]??t.status??"",p=(t.hunks??[]).map((l)=>{let u=l.lines.map((m)=>{let f=[...m.new!=null?c.get(`RIGHT:${m.new}`)??[]:[],...m.old!=null?c.get(`LEFT:${m.old}`)??[]:[]],x=m.kind==="add"?"+":m.kind==="del"?"−":" ",w=f.length?`<tr class="cc-df-notes"><td colspan="3">${mt(f,s)}</td></tr>`:"";return`<tr class="cc-df-${m.kind}"><td class="cc-df-n">${m.old??""}</td><td class="cc-df-n">${m.new??""}</td><td class="cc-df-t"><span aria-hidden="true">${x}</span>${r(m.text)}</td></tr>${w}`}).join("");return`<div class="cc-df-hunk">${l.why?`<p class="cc-df-why"><strong>Why:</strong> ${$(l.why)}</p>`:""}<div class="cc-df-sec">Line ${l.new}${l.section?` · ${r(l.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${u}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${r(t.path)}"${a?" open":""}>
    <summary>
      <span class="cc-df-path">${d?`<em>${r(d)}</em> `:""}${r(t.path)}${t.was?` <small>from ${r(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${t.added}</b> <b class="del">−${t.removed}</b>${n.length?` <span class="cc-pill${i?" warn":""}">${X(n.length,"comment")}</span>`:""}</span>
    </summary>
    ${o.length?`<div class="cc-df-stale">${mt(o,s)}</div>`:""}
    ${p||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function ce(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e.slice(0,3);if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((a)=>{let n=a.comments??[],c=new Map;for(let m of n){if(!m.reply_to)continue;let f=c.get(m.reply_to)??[];f.push(m),c.set(m.reply_to,f)}let o=a.files.reduce((m,f)=>m+f.added,0),i=a.files.reduce((m,f)=>m+f.removed,0),d=a.files.findIndex((m)=>n.some((f)=>f.path===m.path)),p=d>=0?d:0,l=`<div class="cc-df-head">${a.title?`<strong>${r(a.title)}</strong>`:""}<span>${X(a.files.length+(a.more??0),"file")} changed</span><span class="cc-df-count"><b class="add">+${o}</b> <b class="del">−${i}</b></span></div>`,u=a.files.map((m,f)=>$e(m,n,c,f===p)).join("");return`<div class="cc-df" data-key="diff-${r(a.id)}">${l}${u}${a.more?`<p class="cc-muted">${X(a.more,"more file")} not shown.</p>`:""}</div>`}).join("")}var te=96,ft=1200;function ke(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=te)return e;return`${e.slice(0,te-1)}…`}function Se(t){if(t.length<=ft)return t;return`${t.slice(0,ft)}
… (${t.length-ft} more chars truncated)`}function Me(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return J(t)}function Re(t){let e=t.at!=null?V(t.at):"",s=t.duration_ms!=null?Me(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Le(t,e){let s=t.run?e.find((n)=>n.id===t.run):e[0],a=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!a)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function ae(t,e,s,a,n){let c=Le(t,e);if(!c)return'<p class="cc-empty">Run details are not in the live rows.</p>';let o=z(c.status),i=G(c.started),d=G(c.finished),p=o==="working",l=i!=null&&(d!=null||p)?J((d??s)-i):null,u=c.result?`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${r(c.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${F(c.result)}</div></details></section>`:`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${o}"><span class="cc-dot tone-${o}"></span><strong>${r(c.status)}</strong>${c.progress||c.reason?`<span>${r(c.progress??c.reason)}</span>`:""}</p></section>`,m=c.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${c.produced.map((b,L)=>{let E=Y(b.href),N=Y(b.url),S=E??N,B=S?q(S,b.title):`<strong>${r(b.title)}</strong>`,A=N?nt(N):"",g=N&&(E||A&&A!==b.title)?q(N,A,"cc-subtle-link"):"",h=b.body?`<details class="cc-fold-inline" data-key="prod-${r(c.id)}-${L}"><summary>Read record</summary><div class="cc-prose">${F(b.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${r(c.id)}-${L}"><div class="cc-produced-head">${b.kind?`<span class="cc-pill">${r(b.kind)}</span>`:""}${B}${g}${b.path?`<code class="cc-path-code">${r(b.path)}</code>`:""}</div>${h}</div>`}).join("")}</div></section>`:"",f=a.get(c.id),x=f&&(f.status==="loaded"||f.steps.length>0)?f.steps:c.steps,w=Boolean(x?.length||f||c.has_steps===!0||c.step_count!=null&&c.step_count>0||n&&c.has_steps!==!1),M="";if(w){let b=f?.status==="loaded"||Boolean(c.steps?.length)?"1":f?.status==="loading"?"loading":"0",L=x?.length??c.step_count,E;if(f?.status==="error"&&!f.steps.length)E=`<p class="cc-error">${r(f.error??"Failed to load tool calls.")}</p>`;else if(f?.status==="loading"&&!f.steps.length)E='<p class="cc-muted">Loading tool calls…</p>';else if(x!=null)if(!x.length)E='<p class="cc-muted">No tool calls recorded.</p>';else{let S=x.map((g,h)=>{let y=g.ok!==!1,k=y?"ok":"error",H=ke(g.arg??""),T=Re(g),R=`<span class="cc-dot tone-${y?"good":"bad"}" aria-hidden="true"></span><code class="cc-step-tool">${r(g.tool)}</code><span class="cc-step-arg">${r(H)}</span><span class="cc-step-status tone-${y?"good":"bad"}">${k}</span>${T?`<span class="cc-step-meta">${r(T)}</span>`:""}`,D=`rstep-${r(c.id)}-${r(g.id??String(h))}`;if(g.input||g.output){let O=g.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${r(g.input)}</code></pre></div>`:"",_=g.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${r(Se(g.output))}</code></pre></div>`:"";return`<li data-key="${D}"><details><summary>${R}</summary><div class="cc-step-io">${O}${_}</div></details></li>`}return`<li class="cc-step-plain" data-key="${D}">${R}</li>`}).join(""),B=f?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':f?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${r(c.id)}" data-after="${f.next}">Load more calls</button></div>`:"",A=f?.status==="error"?`<p class="cc-error">${r(f.error??"Failed to load more tool calls.")}</p>`:"";E=`<ol class="cc-run-steps">${S}</ol>${B}${A}`}else E='<p class="cc-muted">Open to load tool calls.</p>';let N=L!=null&&(x!=null||L>0)?` <span class="cc-pill">${X(L,"call")}</span>`:"";M=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${r(c.id)}" data-cc-steps-run="${r(c.id)}" data-cc-steps-loaded="${b}"><summary>What it did${N}</summary>${E}</details></section>`}let v=[];if(c.dollars!=null)v.push(["Spend",Z(c.dollars)]);if(c.model)v.push(["Model",c.model]);if(l)v.push(["Duration",l]);if(c.host)v.push(["Host",c.host]);if(c.about)v.push(["For",c.about]);if(c.attach)v.push(["Attach",c.attach]);if(c.tokens)for(let[b,L]of Object.entries(c.tokens))v.push([`${b} tokens`,Number(L).toLocaleString("en-US")]);let j=v.length?`<section class="cc-run-section" data-run-section="facts"><span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${v.map(([b,L])=>`<div class="cc-fact-box"><dt>${r(b)}</dt><dd>${r(L)}</dd></div>`).join("")}</dl></section>`:"",C=c.title&&c.title!==t.title?c.title:"";return`<div class="cc-run" data-key="run-${r(c.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${o}">${r(c.status)}</span><strong>${r(c.role)}</strong>${C?`<span class="cc-muted">${r(C)}</span>`:""}</div>
    ${u}
    ${m}
    ${M}
    ${j}
  </div>`}function st(t,e){return t.id??`${t.kind}-${e}-${et(t.title??t.kind)}`}function bt(t,e,s){let a=s?t[s]:void 0,n=e?t[e]:void 0,c=t.all,o={};for(let i of[c,n,a]){if(!i)continue;if(i.tasks)o.tasks=i.tasks;if(i.decisions)o.decisions=i.decisions;if(i.prs)o.prs=i.prs;if(i.items)o.items=i.items;if(i.moments)o.moments=i.moments;if(i.metrics)o.metrics=i.metrics;if(i.cost)o.cost=i.cost;if(i.diffs)o.diffs=i.diffs;if(i.runs)o.runs=i.runs;if(i.at!=null)o.at=i.at}return o}function Be(t){return`<section class="cc-glance tone-${r(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${r(t.tone)}" aria-hidden="true"></span><strong>${r(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${$(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${$(t.next)}</strong>${t.why?` <span>${$(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function ht(t,e,s,a){let[n,c=""]=t.split(":");switch(n){case"arch":return lt(JSON.parse(e),a);case"mermaid":return Et(e);case"dot":return Tt(e);case"chart":return pt(JSON.parse(e));case"compare":return At(e);case"code":return tt(e,c);default:return`<p class="cc-error">Unknown visual kind: ${r(t)} (${r(s)})</p>`}}function Ee(t,e,s){let a="scope"in t?t.scope:void 0,n=bt(s.rows,a,t.id);switch(t.kind){case"text":return zt(t);case"story":return Ct(t,e,s.storySteps.get(e)??0);case"callout":return Nt(t);case"risk":return jt(t);case"compare":return Ht(t);case"before_after":return _t(t);case"table":return Dt(t);case"options":return qt(t);case"status":return Pt(t);case"change":return Gt(t,n.prs??[]);case"visual":{let c=t.caption?`<figcaption>${$(t.caption)}</figcaption>`:"",o=ht(t.visual,t.source,e,s.archSelected.get(e));return`<figure class="cc-visual" data-cc-visual="${r(t.visual)}" data-cc-visual-key="${r(e)}">${o}${c}</figure>`}case"diagram":{let c=t.caption?`<figcaption>${$(t.caption)}</figcaption>`:"",o;if(t.arch)o=lt(t.arch,s.archSelected.get(e));else{let i=t.diagram??t.source??"",d=t.format??(i.trim().startsWith("{")?"arch":i.trim().startsWith("digraph")||i.trim().startsWith("graph {")?"dot":"mermaid");o=ht(d,i,e,s.archSelected.get(e))}return`<figure class="cc-visual" data-cc-visual-key="${r(e)}">${o}${c}</figure>`}case"graph":{let c=t.format??(t.source.trim().startsWith("digraph")||t.source.trim().startsWith("graph {")?"dot":"mermaid"),o=t.caption?`<figcaption>${$(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="${r(c)}" data-cc-visual-key="${r(e)}">${ht(c,t.source,e)}${o}</figure>`}case"chart":{let c=t.caption?`<figcaption>${$(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${r(e)}">${pt(t)}${c}</figure>`}case"code":{let c=t.caption?`<figcaption>${$(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${tt(t.source,t.language??"")}${c}</figure>`}case"diff":return ce(t,n.diffs??[]);case"tasks":{let c=t.items?.length?(n.tasks??[]).filter((o)=>t.items.includes(o.id)):n.tasks??[];return Wt(t,c,s.now)}case"waits":return Ut(t,e,n.decisions??[],n.prs??[],s.waitsIndex.get(e)??0);case"approve":return Kt(t,e,n.prs??[],s.approvePicks.get(e));case"cards":return Zt(t,n.decisions??[],n.prs??[],n.items??[]);case"live":return Yt(t,n.items??[]);case"progress":return Vt(t,n.items??[]);case"stack":return Jt(t,n.prs??[]);case"staging":return Qt(t,n.prs??[]);case"path":return Xt(t,n.items??[]);case"timeline":return ee(t,n.moments??[]);case"metrics":return se(n.metrics);case"cost":return ne(n.cost);case"run":return ae(t,n.runs??[],s.now,s.runSteps,s.hasStepsLoader);case"custom":{let c=t.height??260;return`<div class="cc-custom-host" data-key="custom-host-${r(e)}" data-preserve data-cc-custom-key="${r(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${r(t.title||"Custom interactive view")}" style="height:${c}px" data-cc-frame="${r(e)}"></iframe></div>`}}}function xt(t,e,s,a=!1){let n=Ee(t,e,s);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${t.kind}" data-key="${r(e)}" data-cc-block="${t.kind}">${n}</section>`;let c=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,o=!a&&t.title?`<h2 class="cc-block-title">${r(t.title)}</h2>`:"",i=!a&&c?`<p class="cc-block-intro">${$(t.text)}</p>`:"",d=`${o}${i}${n}`;if(a)return`<div class="cc-tab-inner" data-key="${r(e)}" data-cc-block="${t.kind}">${d}</div>`;return`<section class="cc-block kind-${t.kind}" data-key="${r(e)}" data-cc-block="${t.kind}">${d}</section>`}function re(t,e){let s=[],a=new Set;for(let n=0;n<t.blocks.length;n++){let c=t.blocks[n],o=st(c,n);if(c.group){if(a.has(c.group))continue;a.add(c.group);let i=c.group,d=t.blocks.map((f,x)=>({b:f,key:st(f,x)})).filter((f)=>f.b.group===i),p=`grp-${et(i)}`,l=Math.min(e.groupTabs.get(p)??0,d.length-1),u=d[l],m=d.map((f,x)=>{let w=f.b.title||f.b.kind.replace(/_/g," ");return`<button type="button" role="tab" aria-selected="${x===l}" class="cc-tab${x===l?" on":""}" data-cc-tab="${r(p)}" data-index="${x}">${r(w)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${r(p)}" data-cc-group-key="${r(p)}" data-cc-group-len="${d.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${r(i)}</h2><div class="cc-tablist" role="tablist">${m}</div></div><div class="cc-tabpanel" role="tabpanel">${xt(u.b,u.key,e,!0)}</div></section>`);continue}if(c.fold){let i=c.title||c.kind.replace(/_/g," "),d=c.text&&c.kind!=="text"&&c.kind!=="callout"&&c.kind!=="risk"&&c.kind!=="status"?`<span>${r(c.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${r(o)}"><summary><strong>${r(i)}</strong>${d}</summary><div class="cc-fold-body">${xt(c,o,e,!0)}</div></details>`);continue}s.push(xt(c,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      <h1 class="cc-page-title">${r(t.title)}</h1>
      ${t.summary?`<p class="cc-page-summary">${$(t.summary)}</p>`:""}
    </header>
    ${t.glance?Be(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}class wt extends HTMLElement{#t;#d;#s=null;#c={};#p=null;#u=null;#g=null;#a=new Map;#f=new Map;#r=new Map;#x=new Map;#b=new Map;#o=new Map;#l=new Map;#i=new Map;#m=new Map;#h;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=St,this.#d=document.createElement("div"),this.#d.className="cc-mount",this.#t.append(t,this.#d),this.#t.addEventListener("click",(e)=>this.#S(e)),this.#t.addEventListener("change",(e)=>this.#M(e)),this.#t.addEventListener("input",(e)=>this.#R(e)),this.#t.addEventListener("submit",(e)=>this.#B(e)),this.#t.addEventListener("toggle",(e)=>this.#L(e),!0),this.addEventListener("keydown",(e)=>this.#E(e)),this.#h=(e)=>this.#k(e)}connectedCallback(){if(window.addEventListener("message",this.#h),this.#s)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#h)}get doc(){return this.#s}set doc(t){this.#s=t,this.#e()}get rows(){return this.#c}set rows(t){this.#c={...t},this.#e()}get now(){return this.#p}set now(t){if(this.#p=t,this.#s)this.#e()}get visualRenderer(){return this.#u}set visualRenderer(t){if(this.#u=t,this.#s)this.#e()}get loadSteps(){return this.#g}set loadSteps(t){if(this.#g=t,this.#o.clear(),this.#l.clear(),this.#s)this.#e()}updateRows(t,e){if(typeof t==="string")this.#c={...this.#c,[t]:{...this.#c[t]??{},...e??{}}};else{let s={...this.#c};for(let[a,n]of Object.entries(t))s[a]={...s[a]??{},...n};this.#c=s}this.#e()}completeResponse(t,e){let s=this.#m.get(t);if(!s)return;if(e.done||e.error)this.#m.delete(t);this.#i.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#s){this.#d.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t={rows:this.#c,now:this.#p??Date.now(),storySteps:this.#a,groupTabs:this.#f,waitsIndex:this.#r,approvePicks:this.#x,archSelected:this.#b,runSteps:this.#o,hasStepsLoader:this.#g!==null},e=re(this.#s,t);if(vt(this.#d,e),this.#$(),this.#u)this.#v();this.dataset.ccState="ready"}#v(){let t=this.#u;if(!t||!this.#s)return;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind!=="visual")continue;let a=st(s,e),n=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(a)}"]`);if(n)t(n,s.visual,s.source)}}#$(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(st(s,e),s)}for(let[e]of this.#i)if(!t.has(e))this.#i.delete(e);for(let[e,s]of t){let a=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!a)continue;let n=et(`${s.html??""}
${s.css??""}
${s.code??""}`),c=this.#i.get(e);if(!c||c.iframe!==a||c.digest!==n){let o={iframe:a,block:s,key:e,digest:n,ready:!1};this.#i.set(e,o),a.dataset.kitState="loading",a.srcdoc=kt(e,s)}else if(c.block=s,c.ready)this.#w(c)}}#w(t){let e=t.block.scope??"all",s=bt(this.#c,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#p??Date.now()},"*")}#k(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",a=this.#i.get(s);if(!a||t.source!==a.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":a.ready=!0,this.#w(a);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let n=a.block.height??80;a.iframe.style.height=`${Math.max(n,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")a.iframe.dataset.kitState=e.state;if(typeof e.error==="string")a.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")a.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let n=a.block.height??80;a.iframe.style.height=`${Math.max(n,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")a.iframe.dataset.kitError=a.iframe.dataset.kitError?`${a.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":if(Array.isArray(e.picks)&&e.picks.length)this.#n("cc-answers",{picks:e.picks,fromCustom:!0});break;case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:e.about,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string")this.#n("cc-open",{route:e.route,fromCustom:!0});break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#m.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#S(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let a=e.closest("[data-cc-answer]");if(a&&!a.disabled&&a.dataset.ccAnswer&&a.dataset.ccLabel){this.#n("cc-answer",{card:a.dataset.ccAnswer,label:a.dataset.ccLabel,...a.dataset.ccHead?{head:a.dataset.ccHead}:{}});return}let n=e.closest("[data-cc-batch]");if(n&&!n.disabled&&n.dataset.ccBatch){let l=n.dataset.ccBatch,m=Array.from(this.#t.querySelectorAll(`input[data-cc-pick="${CSS.escape(l)}"]:checked:not(:disabled)`)).map((f)=>({card:f.dataset.ccCard??"",label:f.dataset.ccLabel??"Approve"})).filter((f)=>f.card);if(m.length)this.#n("cc-answers",{picks:m});return}let c=e.closest("[data-cc-step]");if(c?.dataset.ccStep&&c.dataset.index!=null){this.#a.set(c.dataset.ccStep,Number(c.dataset.index)),this.#e();return}let o=e.closest("[data-cc-tab]");if(o?.dataset.ccTab&&o.dataset.index!=null){this.#f.set(o.dataset.ccTab,Number(o.dataset.index)),this.#e();return}let i=e.closest("[data-cc-wait]");if(i&&!i.disabled&&i.dataset.ccWait&&i.dataset.index!=null){this.#r.set(i.dataset.ccWait,Number(i.dataset.index)),this.#e();return}let d=e.closest("[data-cc-more-steps]");if(d?.dataset.ccMoreSteps&&d.dataset.after!=null){this.#y(d.dataset.ccMoreSteps,Number(d.dataset.after));return}let p=e.closest("[data-arch-node]");if(p){let l=p.closest("[data-cc-visual-key]"),u=p.getAttribute("data-arch-node");if(l?.dataset.ccVisualKey&&u)this.#b.set(l.dataset.ccVisualKey,u),this.#e()}}#M(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e instanceof HTMLInputElement&&e.dataset.ccPick){let s=e.dataset.ccPick,a=Array.from(this.#t.querySelectorAll(`input[data-cc-pick="${CSS.escape(s)}"]`)),n=new Set;for(let o of a)if(o.checked&&o.dataset.ccCard)n.add(o.dataset.ccCard);this.#x.set(s,n);let c=this.#t.querySelector(`button[data-cc-batch="${CSS.escape(s)}"]`);if(c)c.disabled=n.size===0,c.textContent=n.size===a.length&&n.size>1?`Approve all ${n.size}`:`Approve ${n.size}`;return}if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#R(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||e.dataset.ccPick||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#L(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(e.open&&s&&e.dataset.ccStepsLoaded==="0")this.#y(s)}#y(t,e){let s=this.#o.get(t);if(e==null&&s&&(s.status==="loading"||s.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let a=this.#g;if(!a)return;let n=e!=null&&s?s.steps:[],c=(this.#l.get(t)??0)+1;this.#l.set(t,c),this.#o.set(t,{status:"loading",steps:n}),this.#e(),Promise.resolve().then(()=>a(t,e)).then((o)=>{if(this.#l.get(t)!==c)return;let i=Array.isArray(o)?{steps:o}:o;this.#o.set(t,{status:"loaded",steps:[...n,...i.steps],next:i.next}),this.#e()}).catch((o)=>{if(this.#l.get(t)!==c)return;let i=o instanceof Error?o.message:String(o);this.#o.set(t,{status:"error",steps:n,error:i}),this.#e()})}#B(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),a=s?.value.trim()??"";if(!a)return;if(this.#n("cc-ask",{text:a,about:e.dataset.ccAsk}),s)s.value=""}#E(t){if(t.metaKey||t.ctrlKey||t.altKey)return;if(t.composedPath().some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#t.querySelector("[data-cc-waits-key]");if(s?.dataset.ccWaitsKey){let n=s.dataset.ccWaitsKey,c=Number(s.dataset.ccWaitsLen??0),o=this.#r.get(n)??0;if(o<c-1)t.preventDefault(),this.#r.set(n,o+1),this.#e();return}let a=this.#t.querySelector("[data-cc-story-key]");if(a?.dataset.ccStoryKey){let n=a.dataset.ccStoryKey,c=Number(a.dataset.ccStoryLen??0),o=this.#a.get(n)??0;if(o<c-1)t.preventDefault(),this.#a.set(n,o+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#t.querySelector("[data-cc-waits-key]");if(s?.dataset.ccWaitsKey){let n=s.dataset.ccWaitsKey,c=this.#r.get(n)??0;if(c>0)t.preventDefault(),this.#r.set(n,c-1),this.#e();return}let a=this.#t.querySelector("[data-cc-story-key]");if(a?.dataset.ccStoryKey){let n=a.dataset.ccStoryKey,c=this.#a.get(n)??0;if(c>0)t.preventDefault(),this.#a.set(n,c-1),this.#e()}return}if(t.key==="["||t.key==="]"){let s=this.#t.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let a=s.dataset.ccGroupKey,n=Number(s.dataset.ccGroupLen??0);if(n>1){t.preventDefault();let o=((this.#f.get(a)??0)+(t.key==="]"?1:-1)+n)%n;this.#f.set(a,o),this.#e()}}return}if(/^[1-9]$/.test(t.key)){let s=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click();return}if(t.key==="a"||t.key==="h"){let s=t.key==="a"?"Approve":"Hold",a=this.#t.querySelector(`button[data-cc-answer][data-cc-label="${s}"]:not(:disabled)`);if(a)t.preventDefault(),a.click()}}}function oe(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,wt)}oe();export{oe as defineCcPage,wt as CcPage};
