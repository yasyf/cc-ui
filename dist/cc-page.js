var de={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},le=/(^|\.)slack\.com$/i;function r(t){return String(t??"").replace(/[&<>"']/g,(e)=>de[e])}function X(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function G(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function Y(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function V(t){let e=Y(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit",timeZone:"America/Los_Angeles"})}function J(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),a=e%60;if(s<60)return a?`${s}m ${a}s`:`${s}m`;let c=Math.floor(s/60),n=s%60;return n?`${c}h ${n}m`:`${c}h`}function F(t){if(!t)return null;if(t.startsWith("#/"))return t;try{let e=new URL(t);if(e.protocol==="https:"&&!le.test(e.hostname))return e.href}catch{return null}return null}function Q(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function A(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";return"plain"}function ot(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function $t(t,e){let s=Array.from(t.childNodes),a=new Map;for(let o of s){let d=ot(o);if(d)a.set(d,o)}let c=new Set,n=t.firstChild;for(let o of Array.from(e.childNodes)){let d=ot(o),i=d?a.get(d)??null:n,l=i!==null&&!c.has(i)&&i.nodeType===o.nodeType&&i.nodeName===o.nodeName&&(Boolean(d)||!ot(i))?i:o.cloneNode(!0);if(l!==n)t.insertBefore(l,n);if(c.add(l),l.nodeType===3){if(l.textContent!==o.textContent)l.textContent=o.textContent}else if(l.nodeType===1){let u=l,h=o,m=u.tagName==="DETAILS",g=u.tagName==="INPUT"||u.tagName==="TEXTAREA";for(let b of Array.from(u.attributes)){if(m&&b.name==="open")continue;if(g&&(b.name==="value"||b.name==="checked"))continue;if(!h.hasAttribute(b.name))u.removeAttribute(b.name)}for(let b of Array.from(h.attributes)){if(m&&b.name==="open")continue;if(g&&(b.name==="value"||b.name==="checked"))continue;if(u.getAttribute(b.name)!==b.value)u.setAttribute(b.name,b.value)}if(!u.hasAttribute("data-preserve")&&!g)$t(u,h)}n=l.nextSibling}for(let o of s)if(!c.has(o))o.remove()}function vt(t,e){let s=document.createElement("template");s.innerHTML=e,$t(t,s.content)}var pe=`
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
`.trim();function kt(t){return t.replace(/<\/script/gi,"<\\/script")}function ue(t){return`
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
`.trim()}var ge="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:";function St(t,e){let s=`${pe}
${e.css??""}`,a=e.html??'<div id="app" data-kit-component="custom"></div>',c=e.code?`<script>${kt(e.code)}</script>`:"";return`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${ge}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${s}</style></head><body>${a}<script>${kt(ue(t))}</script>${c}</body></html>`}var Mt=`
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
.cc-block.kind-callout, .cc-block.kind-risk, .cc-block.cc-hosted-card {
  padding: 0;
  border: 0;
  background: none;
  box-shadow: none;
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
`.trim();var fe=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function ct(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function P(t,e,s=""){let a=F(t);if(!a)return`<span${s?` class="${r(s)}"`:""}>${r(e)}</span>`;return`<button type="button" class="cc-link${s?` ${r(s)}`:""}" data-cc-open="${r(a)}">${r(e)}</button>`}function v(t){let e=[],s=(c)=>{return e.push(c),`\x00${e.length-1}\x00`},a=String(t??"").replace(/`([^`\n]+)`/g,(c,n)=>s(`<code>${r(n)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(c,n,o)=>{let d=n.startsWith("https://")||n.startsWith("#/")?n:`#/item/${encodeURIComponent(n)}`;return s(P(d,o))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(c,n,o)=>s(P(n,o))).replace(/<(https?:\/\/[^|>\s]+)>/g,(c,n)=>s(P(n,ct(n)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(c,n,o)=>s(P(o,n))).replace(fe,(c)=>s(P(c,ct(c))));return a=r(a).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),a.replace(/\u0000(\d+)\u0000/g,(c,n)=>e[Number(n)]??"")}function Rt(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function it(t,e){let s=t.map((c)=>`<th scope="col">${v(c)}</th>`).join(""),a=e.map((c)=>`<tr>${c.map((n)=>`<td>${v(n)}</td>`).join("")}</tr>`).join("");return`<div class="cc-table-scroll" tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${a}</tbody></table></div>`}function O(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let a=0;a<e.length;){let c=e[a];if(!c.trim()){a++;continue}if(c.match(/^\s*```([^\s]*)/)){let i=[];a++;while(a<e.length&&!/^\s*```/.test(e[a]))i.push(e[a]),a++;a++,s.push(`<pre class="cc-pre"><code>${r(i.join(`
`))}</code></pre>`);continue}let o=c.match(/^(#{1,4})\s+(.+)/);if(o){let i=Math.min(6,o[1].length+2);s.push(`<h${i} class="cc-md-h">${v(o[2])}</h${i}>`),a++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(c)){s.push("<hr>"),a++;continue}if(c.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[a+1]??"")){let i=Rt(c),p=[];a+=2;while(a<e.length&&e[a].includes("|")&&e[a].trim())p.push(Rt(e[a])),a++;s.push(it(i,p));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(c)){let i=/^\s*\d+\./.test(c),p=[];while(a<e.length&&(i?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[a])){let l=e[a].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(u,h)=>h.toLowerCase()==="x"?"✓ ":"○ ");p.push(`<li>${v(l)}</li>`),a++}s.push(`<${i?"ol":"ul"} class="cc-list">${p.join("")}</${i?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(c)){let i=[];while(a<e.length&&/^\s*>/.test(e[a]))i.push(e[a].replace(/^\s*>\s?/,"")),a++;s.push(`<blockquote class="cc-quote">${v(i.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let d=[c];a++;while(a<e.length&&e[a].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[a])&&!(e[a].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[a+1]??"")))d.push(e[a]),a++;s.push(`<p>${v(d.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var tt=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Lt=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),me=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function et(t,e=""){let s=String(t??"").replace(/\n+$/,""),a=e.toLowerCase(),c=a==="json"||a==="jsonc",n="",o=0;for(let i of s.matchAll(me)){let p=i.index??0;if(p>o)n+=r(s.slice(o,p));let l=i[0];if(l.startsWith("//")||l.startsWith("#")||l.startsWith("--"))n+=`<span class="tok-com">${r(l)}</span>`;else if(l[0]==='"'||l[0]==="'"||l[0]==="`")n+=`<span class="tok-str">${r(l)}</span>`;else if(/^\d/.test(l))n+=`<span class="tok-num">${r(l)}</span>`;else if(!c&&(Lt.has(l)||Lt.has(l.toUpperCase())&&a==="sql"))n+=`<span class="tok-kw">${r(l)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(l)&&!c)n+=`<span class="tok-type">${r(l)}</span>`;else n+=r(l);o=p+l.length}if(o<s.length)n+=r(s.slice(o));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${r(e)}</span></div>`:""}<pre class="cc-code"><code>${n}</code></pre></div>`}function Ct(t,e){let s=t.split(/\s+/).filter(Boolean),a=[],c="";for(let n of s)if(!c)c=n.length>e?`${n.slice(0,e-1)}…`:n;else if(c.length+1+n.length<=e)c=`${c} ${n}`;else if(a.push(c),c=n.length>e?`${n.slice(0,e-1)}…`:n,a.length===2)break;if(c&&a.length<2)a.push(c);return a.length?a:[""]}function lt(t,e,s=[],a="LR",c=!1){if(!t.length)return'<div class="cc-empty">No nodes to draw.</div>';let n=new Map;for(let f of t)n.set(f.id,f);let o=e.filter((f)=>n.has(f.from)&&n.has(f.to)),d=new Map,i=new Map;for(let f of t)d.set(f.id,[]),i.set(f.id,0);for(let f of o){if(f.from===f.to)continue;d.get(f.from).push(f.to),i.set(f.to,(i.get(f.to)??0)+1)}let p=new Map,l=[];for(let f of t)if((i.get(f.id)??0)===0)p.set(f.id,0),l.push(f.id);if(!l.length)p.set(t[0].id,0),l.push(t[0].id);let u=new Set;while(l.length){let f=l.shift();if(u.has(f))continue;u.add(f);let x=p.get(f)??0;for(let y of d.get(f)??[]){let k=Math.min(t.length,Math.max(p.get(y)??0,x+1));if(p.set(y,k),i.set(y,(i.get(y)??1)-1),(i.get(y)??0)<=0&&!u.has(y))l.push(y)}}for(let f of t)if(!p.has(f.id))p.set(f.id,0);let h=new Map;for(let f of t){let x=p.get(f.id)??0,y=h.get(x)??[];y.push(f),h.set(x,y)}let m=Array.from(h.keys()).sort((f,x)=>f-x);for(let f of m)h.get(f).sort((x,y)=>(x.group??"").localeCompare(y.group??""));let g=192,b=76,M=a==="LR"?72:34,$=a==="LR"?28:60,N=34,z=Math.max(...m.map((f)=>h.get(f).length)),w=new Map,L=0,E=0;if(a==="LR"){let f=z*b+Math.max(0,z-1)*$;L=N*2+m.length*g+Math.max(0,m.length-1)*M,E=N*2+f+(s.length?26:0),m.forEach((x,y)=>{let k=h.get(x),j=k.length*b+Math.max(0,k.length-1)*$,B=N+(s.length?18:0)+(f-j)/2,R=N+y*(g+M);k.forEach((_,U)=>{w.set(_.id,{x:R,y:B+U*(b+$),w:g,h:b})})})}else{let f=z*g+Math.max(0,z-1)*M;L=N*2+f,E=N*2+m.length*b+Math.max(0,m.length-1)*$+(s.length?26:0),m.forEach((x,y)=>{let k=h.get(x),j=k.length*g+Math.max(0,k.length-1)*M,B=N+(f-j)/2,R=N+(s.length?18:0)+y*(b+$);k.forEach((_,U)=>{w.set(_.id,{x:B+U*(g+M),y:R,w:g,h:b})})})}let H=[];for(let f of s){let x=t.filter((R)=>R.group===f.id).map((R)=>w.get(R.id)).filter(Boolean);if(!x.length)continue;let y=Math.min(...x.map((R)=>R.x))-14,k=Math.min(...x.map((R)=>R.y))-24,j=Math.max(...x.map((R)=>R.x+R.w))+14,B=Math.max(...x.map((R)=>R.y+R.h))+14;H.push(`<g class="cc-svg-group"><rect x="${y}" y="${k}" width="${j-y}" height="${B-k}" rx="12" fill="#f3f5f1" stroke="#cfd8d1" stroke-dasharray="5 4"/><text x="${y+10}" y="${k+15}" font-size="10" font-weight="600" fill="#66706a">${r((f.kind?`${f.kind} · `:"")+f.name)}</text></g>`)}let S=[];for(let f of o){let x=w.get(f.from),y=w.get(f.to),k=f.kind==="copy"?"#2a78d6":f.kind==="control"?"#a66a1d":"#6c7a72",j=f.kind==="async"?' stroke-dasharray="5 4"':f.kind==="control"?' stroke-dasharray="2 3"':"",B,R,_;if(a==="LR"){let D=y.x>=x.x,q=D?x.x+x.w:x.x,K=x.y+x.h/2,Z=D?y.x:y.x+y.w,I=y.y+y.h/2,W=Math.max(28,Math.abs(Z-q)*0.45),at=D?q+W:q-W,rt=D?Z-W:Z+W;B=`M${q},${K} C${at},${K} ${rt},${I} ${Z},${I}`,R=(q+Z)/2,_=(K+I)/2-6}else{let D=y.y>=x.y,q=x.x+x.w/2,K=D?x.y+x.h:x.y,Z=y.x+y.w/2,I=D?y.y:y.y+y.h,W=Math.max(24,Math.abs(I-K)*0.45),at=D?K+W:K-W,rt=D?I-W:I+W;B=`M${q},${K} C${q},${at} ${Z},${rt} ${Z},${I}`,R=(q+Z)/2,_=(K+I)/2-4}let U=f.kind==="copy"?"url(#cc-arr-blue)":f.kind==="control"?"url(#cc-arr-warn)":"url(#cc-arr)";if(S.push(`<path d="${B}" fill="none" stroke="${k}" stroke-width="1.6"${j} marker-end="${U}"/>`),f.label){let D=Math.min(132,f.label.length*6.2+12);S.push(`<rect x="${R-D/2}" y="${_-10}" width="${D}" height="16" rx="4" fill="#ffffff" stroke="#e5e9e5"/><text x="${R}" y="${_+1}" text-anchor="middle" font-size="10" fill="#424e46">${r(f.label.length>20?`${f.label.slice(0,19)}…`:f.label)}</text>`)}}let C={good:{fill:"#ffffff",stroke:"#266b5c",badge:"#eaf3ee"},warn:{fill:"#fffdf9",stroke:"#c48428",badge:"#fcf4e6"},bad:{fill:"#fffafa",stroke:"#b23f2c",badge:"#fdf0ec"},store:{fill:"#f7fafc",stroke:"#2a78d6",badge:"#e8f1fb"},plain:{fill:"#ffffff",stroke:"#cfd8d1",badge:"#f0f3ef"}},T=[];for(let f of t){let x=w.get(f.id),y=C[f.tone??"plain"]??C.plain,k=f.shape==="round"?28:f.shape==="store"?14:10,j=Ct(f.label,22),B=f.sub?Ct(f.sub,27):[],R=c?` class="cc-arch-node" data-arch-node="${r(f.id)}" tabindex="0" role="button"`:"",_=f.badge?Math.min(82,f.badge.length*5.6+12):0,U=f.badge?`<rect x="${x.x+x.w-_-8}" y="${x.y+7}" width="${_}" height="15" rx="4" fill="${y.badge}"/><text x="${x.x+x.w-_/2-8}" y="${x.y+18}" text-anchor="middle" font-size="9" font-weight="600" fill="#424e46">${r(f.badge)}</text>`:"",D=f.badge?x.y+31:x.y+(B.length?26:41),q=j.map((I,W)=>`<tspan x="${x.x+12}" dy="${W===0?0:14}">${r(I)}</tspan>`).join(""),K=D+j.length*14+3,Z=B.length?`<text x="${x.x+12}" y="${K}" font-size="10.5" fill="#66706a">${B.map((I,W)=>`<tspan x="${x.x+12}" dy="${W===0?0:13}">${r(I)}</tspan>`).join("")}</text>`:"";T.push(`<g${R}><rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" rx="${k}" fill="${y.fill}" stroke="${y.stroke}" stroke-width="1.5"/>${U}<text x="${x.x+12}" y="${D}" font-size="12" font-weight="600" fill="#1d2420">${q}</text>${Z}</g>`)}return`<svg class="cc-svg-graph" viewBox="0 0 ${Math.ceil(L)} ${Math.ceil(E)}" role="img" aria-label="Diagram"><defs><marker id="cc-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#6c7a72"/></marker><marker id="cc-arr-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#2a78d6"/></marker><marker id="cc-arr-warn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#a66a1d"/></marker></defs>${H.join("")}${S.join("")}${T.join("")}</svg>`}function Et(t,e){let s=[];for(let a of t)if(s.push({...a,group:a.group??e}),a.nodes?.length)s.push(...Et(a.nodes,a.group??e));return s}function pt(t,e){let s=Et(t.nodes??[]),a=s.map((i)=>({id:i.id,label:i.name,sub:i.role,badge:i.status&&i.status!=="live"?i.status:i.medium?`${i.kind}·${i.medium}`:i.kind,tone:i.status==="retired"?"bad":i.status==="planned"?"warn":i.kind==="store"||i.kind==="log"?"store":"good",group:i.group,shape:i.kind==="actor"?"round":i.kind==="store"||i.kind==="log"?"store":"rect"})),c=(t.edges??[]).map((i)=>({from:i.from,to:i.to,label:i.label,kind:i.kind})),n=lt(a,c,t.groups??[],"LR",!0),o=e?s.find((i)=>i.id===e):null,d=o?`<div class="cc-arch-readout"><strong>${r(o.name)}</strong><span class="cc-pill">${r(o.kind)}</span><span>${r(o.role)}</span></div>`:'<div class="cc-arch-readout muted">Click any node to inspect its role and connections.</div>';return`<div class="cc-arch-wrap">${n}${d}</div>`}function he(t){let e=[],s=new Map,a=(g,b)=>{if(!e.includes(g))e.push(g);if(b)s.set(g,b)},c=[];for(let g of t.slice(1)){let b=g.trim();if(!b||b.startsWith("%%"))continue;let M=b.match(/^(?:participant|actor)\s+([A-Za-z0-9_-]+)(?:\s+as\s+(.+))?$/i);if(M){a(M[1],M[2]?.trim());continue}let $=b.match(/^([A-Za-z0-9_-]+)\s*(--?>>?|-x|--x)\s*([A-Za-z0-9_-]+)\s*:\s*(.*)$/);if($)a($[1]),a($[3]),c.push({from:$[1],to:$[3],text:$[4].trim(),dashed:$[2].startsWith("--")})}if(!e.length)return'<div class="cc-empty">Empty sequence diagram.</div>';let n=160,o=32,d=44,i=46,p=o*2+e.length*n,l=d+34+c.length*i+30,u=(g)=>o+e.indexOf(g)*n+n/2,h=e.map((g)=>{let b=u(g),M=s.get(g)??g;return`<rect x="${b-62}" y="14" width="124" height="32" rx="8" fill="#ffffff" stroke="#266b5c" stroke-width="1.5"/><text x="${b}" y="34" text-anchor="middle" font-size="12" font-weight="600" fill="#1d2420">${r(M)}</text><line x1="${b}" y1="46" x2="${b}" y2="${l-14}" stroke="#cfd8d1" stroke-dasharray="4 4"/>`}).join(""),m=c.map((g,b)=>{let M=d+34+b*i,$=u(g.from),N=u(g.to),z=g.dashed?' stroke-dasharray="5 4"':"",w=($+N)/2;return`<line x1="${$}" y1="${M}" x2="${N}" y2="${M}" stroke="#424e46" stroke-width="1.5"${z} marker-end="url(#cc-seq-arr)"/><text x="${w}" y="${M-7}" text-anchor="middle" font-size="11" fill="#1d2420">${r(g.text)}</text>`}).join("");return`<svg class="cc-svg-graph" viewBox="0 0 ${p} ${l}" role="img" aria-label="Sequence diagram"><defs><marker id="cc-seq-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#424e46"/></marker></defs>${h}${m}</svg>`}function dt(t){let e=t.trim(),s=[[/^([A-Za-z0-9_-]+)\(\((.+)\)\)$/,"round"],[/^([A-Za-z0-9_-]+)\[\[(.+)\]\]$/,"rect"],[/^([A-Za-z0-9_-]+)\[\((.+)\)\]$/,"store"],[/^([A-Za-z0-9_-]+)\((.+)\)$/,"round"],[/^([A-Za-z0-9_-]+)\{(.+)\}$/,"diamond"],[/^([A-Za-z0-9_-]+)\[(.+)\]$/,"rect"]];for(let[a,c]of s){let n=e.match(a);if(n)return{id:n[1],label:n[2].replace(/^["']|["']$/g,""),shape:c}}return{id:e.replace(/[^A-Za-z0-9_-]/g,"")}}function Bt(t){let e=t.replace(/\r/g,"").split(`
`).map((p)=>p.trim()).filter((p)=>p&&!p.startsWith("%%"));if(!e.length)return'<div class="cc-empty">Empty diagram.</div>';if(/^sequenceDiagram\b/i.test(e[0]))return he(e);let s=e[0].match(/^(?:flowchart|graph)\s+(LR|RL|TB|TD)\b/i),a=s&&(s[1].toUpperCase()==="TB"||s[1].toUpperCase()==="TD")?"TB":"LR",c=new Map,n=[],o=[],d,i=(p)=>{if(!p.id)return;let l=c.get(p.id);if(!l)c.set(p.id,{id:p.id,label:p.label??p.id,shape:p.shape??"rect",tone:"good",group:d});else if(p.label){if(l.label=p.label,p.shape)l.shape=p.shape}};for(let p of e.slice(s?1:0)){let l=p.match(/^subgraph\s+([A-Za-z0-9_-]+)?\s*(?:\[(.+)\]|(.+))?$/i);if(l){let g=l[1]||`g${o.length}`,b=(l[2]||l[3]||g).replace(/^["']|["']$/g,"").trim();o.push({id:g,name:b}),d=g;continue}if(/^end$/i.test(p)){d=void 0;continue}if(/^(?:style|classDef|class|linkStyle|click)\b/i.test(p))continue;let u=/^(.+?)\s*(-->\|([^|]+)\||-\.->\|([^|]+)\||==>\|([^|]+)\||--\s+([^->]+?)\s+-->|-->|-\.->|==>)\s*(.+)$/,h=p.match(u);if(h){let g=dt(h[1]),b=dt(h[7]);i(g),i(b);let M=h[2],$=(h[3]??h[4]??h[5]??h[6]??"").trim()||void 0;n.push({from:g.id,to:b.id,label:$,kind:M.startsWith("-.")?"async":M.startsWith("==")?"control":"sync"});continue}let m=dt(p);if(m.id&&m.label)i(m)}return lt(Array.from(c.values()),n,o,a)}function Tt(t){let e=new Map,s=[],a=/rankdir\s*=\s*["']?LR/i.test(t)?"LR":"TB",c=(n,o)=>{let d=n.replace(/^["']|["']$/g,""),i=e.get(d);if(!i)e.set(d,{id:d,label:o??d,tone:"good"});else if(o)i.label=o};for(let n of t.split(/[;\n]/)){let o=n.trim();if(!o||/^(?:di)?graph\b|^\{|^\}|^rankdir|^node\s*\[|^edge\s*\[|^graph\s*\[/i.test(o))continue;let d=o.match(/^("[^"]+"|[A-Za-z0-9_.-]+)\s*(?:->|--)\s*("[^"]+"|[A-Za-z0-9_.-]+)(?:\s*\[([^\]]*)\])?/);if(d){c(d[1]),c(d[2]);let p=d[3]?.match(/label\s*=\s*"([^"]+)"/)?.[1];s.push({from:d[1].replace(/^["']|["']$/g,""),to:d[2].replace(/^["']|["']$/g,""),label:p,kind:"sync"});continue}let i=o.match(/^("[^"]+"|[A-Za-z0-9_.-]+)\s*\[([^\]]*)\]/);if(i){let p=i[2].match(/label\s*=\s*"([^"]+)"/)?.[1];c(i[1],p)}}return lt(Array.from(e.values()),s,[],a)}function xe(t){if("data"in t&&Array.isArray(t.data)){let u=t;return{chartType:u.chartType??"bar",data:(u.data??[]).map((h)=>({x:h.x,y:Number(h.y)||0,series:h.series})),xLabel:u.xLabel,yLabel:u.yLabel}}let e="spec"in t&&t.spec?t.spec:t,s=e.mark,a=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",c=a==="area"?"area":a==="line"?"line":"bar",n=e.encoding??{},o=String(n.x?.field??"x"),d=String(n.y?.field??"y"),i=n.color?.field?String(n.color.field):void 0,l=(e.data?.values??[]).map((u)=>({x:typeof u[o]==="number"?u[o]:String(u[o]??""),y:Number(u[d])||0,series:i?String(u[i]??""):void 0}));return{chartType:c,data:l,xLabel:typeof n.x?.title==="string"?n.x.title:void 0,yLabel:typeof n.y?.title==="string"?n.y.title:void 0}}function ut(t){let{chartType:e,data:s,xLabel:a,yLabel:c}=xe(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let n=Array.from(new Set(s.map((S)=>S.series??"value"))),o=Array.from(new Set(s.map((S)=>String(S.x)))),d=Math.max(1,...s.map((S)=>S.y)),i=Math.pow(10,Math.floor(Math.log10(d)))/2,p=Math.ceil(d/i)*i,l=560,u=240,h=48,m=18,g=n.length>1?30:16,b=a?44:30,M=l-h-m,$=u-g-b,N=[];for(let S=0;S<=4;S++){let C=p*S/4,T=g+$-C/p*$;N.push(`<line x1="${h}" y1="${T}" x2="${l-m}" y2="${T}" stroke="#ecefe9"/><text x="${h-8}" y="${T+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(C)?C:C.toFixed(1)}</text>`)}let z=[],w=[],L=Math.max(1,Math.ceil(o.length/8));if(e==="bar"){let S=M/o.length,C=Math.min(S*0.72,64*n.length),T=Math.max(6,C/n.length-2);o.forEach((f,x)=>{let y=h+x*S+S/2;if(x%L===0){let k=f.length>12?`${f.slice(0,11)}…`:f;w.push(`<text x="${y}" y="${u-(a?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${r(k)}</text>`)}n.forEach((k,j)=>{let B=s.find((q)=>String(q.x)===f&&(q.series??"value")===k);if(!B)return;let R=Math.max(0,B.y)/p*$,_=y-C/2+j*(T+2),U=g+$-R,D=tt[j%tt.length];z.push(`<rect x="${_}" y="${U}" width="${T}" height="${R}" rx="3" fill="${D}"><title>${r(`${f}: ${B.y}`)}</title></rect>`)})})}else{let S=(C)=>o.length===1?h+M/2:h+C/(o.length-1)*M;o.forEach((C,T)=>{if(T%L===0||T===o.length-1){let f=C.length>12?`${C.slice(0,11)}…`:C;w.push(`<text x="${S(T)}" y="${u-(a?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${r(f)}</text>`)}}),n.forEach((C,T)=>{let f=tt[T%tt.length],x=o.map((k,j)=>{let B=s.find((R)=>String(R.x)===k&&(R.series??"value")===C);return B?{x:S(j),y:g+$-Math.max(0,B.y)/p*$,cat:k,val:B.y}:null}).filter((k)=>k!==null);if(!x.length)return;let y=x.map((k,j)=>`${j===0?"M":"L"}${k.x},${k.y}`).join(" ");if(e==="area"){let k=g+$,j=`${y} L${x[x.length-1].x},${k} L${x[0].x},${k} Z`;z.push(`<path d="${j}" fill="${f}" fill-opacity="0.14"/>`)}z.push(`<path d="${y}" fill="none" stroke="${f}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let k of x)z.push(`<circle cx="${k.x}" cy="${k.y}" r="3.2" fill="${f}"><title>${r(`${k.cat}: ${k.val}`)}</title></circle>`)})}let E=n.length>1?n.map((S,C)=>`<rect x="${h+C*110}" y="8" width="10" height="10" rx="2" fill="${tt[C%tt.length]}"/><text x="${h+C*110+14}" y="17" font-size="10.5" fill="#424e46">${r(S)}</text>`).join(""):"",H=(a?`<text x="${h+M/2}" y="${u-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${r(a)}</text>`:"")+(c?`<text x="12" y="${g+$/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${g+$/2})">${r(c)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${l} ${u}" role="img" aria-label="Chart">${E}${N.join("")}<line x1="${h}" y1="${g+$}" x2="${l-m}" y2="${g+$}" stroke="#cfd8d1"/>${z.join("")}${w.join("")}${H}</svg>`}function At(t){return`<div class="cc-compare-grid">${JSON.parse(t).options.map((a)=>{let c=a.code?et(a.code,a.language??""):"",n=a.points?.length?`<ul class="cc-compare-pts">${a.points.map((o)=>{let d=o.match(/^([+-])\s+/);return`<li class="${d?d[1]==="+"?"plus":"minus":""}">${r(d?o.slice(d[0].length):o)}</li>`}).join("")}</ul>`:"";return`<section class="cc-compare-card${a.recommended?" recommended":""}"><header><strong>${r(a.name)}</strong>${a.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${c}${n}</section>`}).join("")}</div>`}function zt(t){return`<div class="cc-prose">${O(t.text)}</div>`}function Ht(t,e,s){if("beats"in t){if(!t.beats.length)return"";let c=Math.min(Math.max(0,s),t.beats.length-1),n=t.beats[c],o=t.beats.map((p,l)=>`<button type="button" class="cc-step-btn${l===c?" on":l<c?" seen":""}" data-cc-step="${r(e)}" data-index="${l}" aria-current="${l===c?"step":"false"}"><span class="cc-step-n">${l+1}</span><span>${r(p.label)}</span></button>`).join(""),d=c>0?`<button type="button" class="cc-btn ghost" data-cc-step="${r(e)}" data-index="${c-1}">‹ Back</button>`:"<span></span>",i=c<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${r(e)}" data-index="${c+1}">Next: ${r(t.beats[c+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${r(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${o}</nav><div class="cc-step-body"><div class="cc-prose">${O(n.text)}</div></div><div class="cc-step-foot">${d}${i}</div></div>`}let a=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${r(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((c)=>`<blockquote class="cc-quote">${v(c)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${v(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${v(t.matters)}</p></div>${a}</div>`}function Nt(t){let e=r(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${r(t.title)}.</strong> `:"";return`<div class="cc-callout tone-${e}">${s}${v(t.text)}</div>`}function jt(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div><strong>${r(t.title||"Risk to weigh")}</strong><p>${v(t.text)}</p></div></div>`}function Dt(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let a=s.code?et(s.code,s.language??""):"",c=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((o)=>{let d=o.match(/^([+-])\s+/);return`<li class="${d?d[1]==="+"?"plus":"minus":""}">${v(d?o.slice(d[0].length):o)}</li>`}).join("")}</ul>`:"",n=s.consequence?`<p class="cc-compare-text">${v(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${r(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${n}${a}${c}</article>`}).join("")}</div>`}function _t(t){return`<div class="cc-ba"><div class="cc-ba-side"><span class="cc-eyebrow">Before</span><div class="cc-prose">${O(t.before)}</div></div><span class="cc-ba-arrow" aria-hidden="true">→</span><div class="cc-ba-side after"><span class="cc-eyebrow">After</span><div class="cc-prose">${O(t.after)}</div></div></div>`}function Pt(t){return it(t.columns,t.rows)}function qt(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((a,c)=>{let n=a.label===t.recommended,o=n?'<span class="cc-rec">Recommended</span>':"",d=a.detail?`<span class="cc-opt-detail">${v(a.detail)}</span>`:"",i=a.cost?`<span class="cc-opt-cost">${v(a.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${n?" recommended":""}" data-cc-answer="${r(t.card)}" data-cc-label="${r(a.label)}" data-key-idx="${c+1}"><span class="cc-choice-top"><strong>${r(a.label)}</strong><kbd>${c+1}</kbd></span>${o}${d}${i}</button>`;return`<div class="cc-choice static${n?" recommended":""}"><span class="cc-choice-top"><strong>${r(a.label)}</strong></span>${o}${d}${i}</div>`}).join("")}</div>`}function It(t){let e=A(t.state);return`<p class="cc-status-line tone-${e}"><span class="cc-dot tone-${e}" aria-hidden="true"></span><strong>${r(t.state)}</strong><span>${v(t.text)}</span></p>`}function be(t,e){let a=2*Math.PI*20,c=e>0?t/e*a:0;return`<figure class="cc-ring" role="img" aria-label="${r(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${c.toFixed(1)} ${a.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function Wt(t,e,s,a,c){let n=A(t.state),o=Y(t.queued),d=Y(t.started),i=Y(t.finished),p=t.state.toLowerCase()==="working"||t.state.toLowerCase()==="running",l=d??o??e,u=i??(p?a:d??l),h=Math.max(e,Math.min(e+s,l)),m=Math.max(h,Math.min(e+s,u)),g=(h-e)/s*100,b=Math.max(2,(m-h)/s*100),M=Math.max(0,u-l),$=d!=null?J(M):"queued",N="";if(o!=null&&d!=null&&d>o){let x=Math.max(e,o),y=(x-e)/s*100,k=Math.max(1,(h-x)/s*100);N=`<span class="cc-task-qbar" style="left:${y.toFixed(2)}%;width:${k.toFixed(2)}%" title="Queued ${r(J(d-o))}"></span>`}let z=F(t.href),w=z?`<button type="button" class="cc-link cc-task-title" data-cc-open="${r(z)}">${r(t.title)}</button>`:`<span class="cc-task-title">${r(t.title)}</span>`,L=c?`<span class="cc-task-role">${r(t.role)}</span>`:"",E=t.dollars!=null?G(t.dollars):"—",H='<span class="cc-muted">—</span>';if(t.record){let x=F(t.record.url??t.record.href),y=t.record.kind?`<em class="cc-rec-kind">${r(t.record.kind)}</em>`:"";H=x?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${r(x)}">${y}<span>${r(t.record.title)}</span></button>`:`<span class="cc-task-rec">${y}<span>${r(t.record.title)}</span></span>`}let S=t.reason||t.progress,C=S?`<div class="cc-task-note tone-${n}">${r(S)}</div>`:"",T=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${r(t.id)}"><summary>${X(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((x)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${r(x.role)}</strong><span>${r(x.reason??x.status)}</span></li>`).join("")}</ul></details>`:"",f=d!=null?`${V(d)}–${i!=null?V(i):"now"}`:o!=null?`queued ${V(o)}`:"";return`<div class="cc-task-row" data-key="task-${r(t.id)}" data-state="${r(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${n}" aria-hidden="true"></span>
        ${w}
      </div>
      <div class="cc-task-sub">
        ${L}
        <span class="cc-state-pill tone-${n}">${r(t.state)}</span>
        <span class="cc-task-mobile-meta">${r($)} · ${r(E)}</span>
      </div>
      ${C}
      ${T}
    </div>
    <div class="cc-task-bar-col" title="${r(`${f} (${$})`)}">
      <div class="cc-task-track">
        ${N}
        <span class="cc-task-bar tone-${n}${p?" live":""}" style="left:${g.toFixed(2)}%;width:${b.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${r($)}</span>
    </div>
    <div class="cc-task-cost">${r(E)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${H}</div>
  </div>`}function Ft(t,e,s){if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let a=e.filter((w)=>A(w.state)==="good").length,c=e.filter((w)=>A(w.state)==="working").length,n=e.filter((w)=>A(w.state)==="warn").length,o=e.filter((w)=>A(w.state)==="bad").length,d=e.reduce((w,L)=>w+(L.dollars??0),0),i=[],p=[];for(let w of e){let L=Y(w.queued),E=Y(w.started),H=Y(w.finished);if(L!=null)i.push(L);if(E!=null)i.push(E);if(H!=null)p.push(H);else if(A(w.state)==="working")p.push(s);else if(E!=null)p.push(E)}let l=i.length?Math.min(...i):s-60000,u=p.length?Math.max(...p):s,h=Math.max(60000,u-l),m=l+h,g=[0,0.333,0.666,1].map((w,L)=>{let E=l+h*w,H=L===3&&c>0&&Math.abs(m-s)<5000?"now":V(E);return`<span>${r(H)}</span>`}),b=[`<span class="cc-stat"><strong>${r(G(d))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${r(J(m-l))}</strong><small>elapsed</small></span>`,c?`<span class="cc-stat tone-working"><strong>${c}</strong><small>working</small></span>`:"",n?`<span class="cc-stat tone-warn"><strong>${n}</strong><small>held</small></span>`:"",o?`<span class="cc-stat tone-bad"><strong>${o}</strong><small>failed</small></span>`:""].filter(Boolean).join(""),M=Array.from(new Set(e.map((w)=>w.role))),$=(t.groupByRole??!0)&&M.length>1,N=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${g.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,z;if($)z=M.map((w)=>{let L=e.filter((S)=>S.role===w),E=L.filter((S)=>A(S.state)==="good").length,H=L.map((S)=>Wt(S,l,h,s,!1)).join("");return`<div class="cc-swimlane" data-key="lane-${r(w)}"><div class="cc-swimlane-head"><strong>${r(w)}</strong><span>${E}/${L.length} done</span></div>${H}</div>`}).join("");else z=e.map((w)=>Wt(w,l,h,s,!0)).join("");return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${be(a,e.length)}<div class="cc-tasks-stats">${b}</div></div>
    ${N}
    <div class="cc-tasks-body">${z}</div>
  </div>`}function st(t,e,s){let a=`cc-card-${Q(e)}`;return t.push({slotName:a,card:s}),`<slot class="cc-card-slot" name="${a}" data-key="${a}"></slot>`}function we(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function ye(t){let e=[];if(typeof t.checks==="string"){let s={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[a,c]=s[t.checks]??["No CI","plain"];e.push(`<span class="cc-fact tone-${c}">${r(a)}</span>`)}else if(t.checks&&typeof t.checks==="object"){let s=Object.values(t.checks),a=s.filter((n)=>["success","passed","green","skipped","neutral"].includes(n)).length,c=a===s.length?"good":s.some((n)=>n==="failure"||n==="failed")?"bad":"warn";e.push(`<span class="cc-fact tone-${c}">${a}/${s.length} checks</span>`)}if(t.review){let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],none:["No review yet","plain"]},[a,c]=s[t.review]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${c}">${r(a)}</span>`)}if(t.staging_status||t.staging){let s=t.staging_status??t.staging,a=t.staging_tone??(/passed/i.test(s)?"good":/fail/i.test(s)?"bad":"warn");e.push(`<span class="cc-fact tone-${r(a)}">${r(s)}</span>`)}return e.length?`<div class="cc-facts">${e.join("")}</div>`:""}function Ot(t){return`<details class="cc-fold-inline" data-key="ask-${r(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${r(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function Ut(t){let e=t.card??t.id,s=t.options.map(we),a=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${v(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${v(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${O(t.body)}</div>`:"",c=t.facts?.length?`<div class="cc-facts">${t.facts.map((p)=>`<span class="cc-fact">${r(p.label)}: ${v(p.value)}</span>`).join("")}</div>`:"",n=t.answered?t.answered.error?`<p class="cc-error">${r(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${r(t.answered.label)}</strong>${t.answered.at?` · ${r(V(t.answered.at))}`:""}</p>`:"",o=Boolean(t.answered&&!t.answered.error),d=`<div class="cc-choices">${s.map((p,l)=>{let u=p.label===t.recommended;return`<button type="button" class="cc-choice${u?" recommended":""}" data-cc-answer="${r(e)}" data-cc-label="${r(p.label)}" data-key-idx="${l+1}"${o?" disabled":""}><span class="cc-choice-top"><strong>${r(p.label)}</strong><kbd>${l+1}</kbd></span>${u?'<span class="cc-rec">Recommended</span>':""}${p.detail?`<span class="cc-opt-detail">${v(p.detail)}</span>`:""}${p.cost?`<span class="cc-opt-cost">${v(p.cost)}</span>`:""}</button>`}).join("")}</div>`,i=t.href?P(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${r(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${i}</div>
    <h3 class="cc-card-title">${r(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${v(t.why)}</p>`:""}
    ${a}
    ${c}
    ${d}
    ${n}
    ${Ot(e)}
  </article>`}function gt(t){let e=t.card??t.id,s=t.options??["Approve","Hold"],a=t.lead?`<div class="cc-story-doc compact">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${v(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${v(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${v(t.lead.downstream)}</p></div>`:""}</div>`:"",c=Boolean(t.answered&&!t.answered.error),n=`<div class="cc-pr-picks">${s.map((p)=>{let l=p==="Approve",u=p==="Approve"?"<kbd>a</kbd>":p==="Hold"?"<kbd>h</kbd>":"";return`<button type="button" class="cc-btn${l?" primary":""}" data-cc-answer="${r(e)}" data-cc-label="${r(p)}"${t.head?` data-cc-head="${r(t.head)}"`:""}${c?" disabled":""}>${u}<span>${r(p)}</span></button>`}).join("")}${t.approve_plain?`<span class="cc-muted cc-approve-note">${r(t.approve_plain)}</span>`:""}</div>`,o=t.answered?t.answered.error?`<p class="cc-error">${r(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${r(t.answered.label)}</strong></p>`:"",d=t.key??t.id,i=t.url??t.href;return`<article class="cc-focus-card" data-key="pr-${r(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">Pull request · ${i?P(i,d):r(d)}</span>${t.head?`<code class="cc-head">${r(t.head.slice(0,7))}</code>`:""}</div>
    <h3 class="cc-card-title">${r(t.headline??t.title)}</h3>
    ${a}
    ${ye(t)}
    ${t.refused?`<p class="cc-error">${r(t.refused)}</p>`:""}
    ${n}
    ${o}
    ${Ot(e)}
  </article>`}function ft(t){let e=A(t.status),s=e==="bad"||e==="warn"?t.reason:e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:"",a=F(t.href??`#/item/${encodeURIComponent(t.id)}`),c=a?`<button type="button" class="cc-link cc-work-title" data-cc-open="${r(a)}"><span class="cc-dot tone-${e}"></span><span>${v(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${v(t.title)}</span></span>`,n=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${r(t.id)}"><summary>${X(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((d)=>`<li><span class="cc-dot tone-bad"></span><strong>${r(d.role)}</strong><span>${r(d.reason??d.status)}</span></li>`).join("")}</ul></details>`:"",o=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${r(t.id)}"><summary>Full brief</summary><div class="cc-prose">${O(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${r(t.id)}">
    <div class="cc-work-row-head">${c}<span class="cc-state-pill tone-${e}">${r(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${r(s)}</p>`:""}
    ${n}
    ${o}
  </div>`}function Kt(t,e,s,a,c,n=null){let o=t.questions?.length?s.filter((g)=>t.questions.includes(g.id)||t.questions.includes(g.card??"")):s,d=t.prs?.length?a.filter((g)=>t.prs.includes(g.id)||t.prs.includes(g.key??"")):a.filter((g)=>g.waiting!==!1),i=[...o.map((g)=>({kind:"decision",data:g})),...d.map((g)=>({kind:"pr",data:g}))];if(!i.length)return'<p class="cc-empty">✓ Nothing here waits on you now.</p>';let p=Math.min(Math.max(0,c),i.length-1),l=i[p],u=`<div class="cc-waits-head" data-cc-waits-key="${r(e)}" data-cc-waits-len="${i.length}">
    <div class="cc-counter">
      <span>${p+1} of ${i.length}</span>
      <button type="button" class="cc-icon-btn" data-cc-wait="${r(e)}" data-index="${p-1}" aria-label="Previous card"${p===0?" disabled":""}>‹</button>
      <button type="button" class="cc-icon-btn" data-cc-wait="${r(e)}" data-index="${p+1}" aria-label="Next card"${p===i.length-1?" disabled":""}>›</button>
    </div>
    <button type="button" class="cc-link cc-subtle-link" data-cc-open="#/queue/all">Open ${i.length===1?"it":`these ${i.length}`} in queue ›</button>
  </div>`,h=i.length>1?`<details class="cc-fold-inline" data-key="wlist-${r(e)}"><summary>Every item waiting (${i.length})</summary><ol class="cc-waits-list">${i.map((g,b)=>`<li class="${b===p?"on":""}"><button type="button" data-cc-wait="${r(e)}" data-index="${b}"><span class="cc-pill">${g.kind==="decision"?"Decision":"PR"}</span><span>${r(g.data.title)}</span></button></li>`).join("")}</ol></details>`:"",m=n?st(n,`${e}:waits:${l.kind}:${l.data.id}`,l.kind==="decision"?{...l.data,kind:"decision",card:l.data.card??l.data.id,blockKind:"waits"}:{...l.data,kind:"pr",card:l.data.card??l.data.id,blockKind:"waits"}):l.kind==="decision"?Ut(l.data):gt(l.data);return`<div class="cc-waits">${u}${h}${m}</div>`}function Zt(t,e,s,a){let c=((t.prs?.length)?s.filter((u)=>t.prs.includes(u.id)||t.prs.includes(u.key??"")):s).filter((u)=>!u.answered||u.answered.error);if(!c.length)return'<p class="cc-empty">✓ Nothing here waits on your Approve now.</p>';let n=c.filter((u)=>u.waiting!==!1&&u.checks!=="fail"),o=a??new Set(n.map((u)=>u.card??u.id)),d=c.map((u)=>{let h=u.card??u.id,m=u.waiting!==!1,g=u.tone??A(u.status??(u.ready?"done":"working")),b=m&&o.has(h),M=u.href??u.url??`#/item/${encodeURIComponent(u.id)}`;return`<li class="cc-approve-row${m?"":" moving"}" data-key="ap-${r(h)}">
        <label>
          ${m?`<input type="checkbox" data-cc-pick="${r(e)}" data-cc-card="${r(h)}" data-cc-label="Approve"${b?" checked":""}>`:'<span class="cc-moving-mark" title="Needs nothing from you">↻</span>'}
          <span class="cc-approve-info">
            <strong>${r(u.headline??u.title)}</strong>
            <small><span class="cc-dot tone-${r(g)}"></span><span>${r(u.status??(u.ready?"Ready to land":"In flight"))} · ${r(m?u.approve_plain??"Approve queues for merge":"Needs nothing from you")}</span></small>
          </span>
        </label>
        ${P(M,"Review","cc-subtle-link")}
      </li>`}).join(""),i=c.filter((u)=>u.waiting!==!1&&o.has(u.card??u.id)).length,p=c.filter((u)=>u.waiting!==!1).length,l=i===p&&i>1?`Approve all ${i}`:`Approve ${i}`;return`<div class="cc-approve" data-cc-approve-block="${r(e)}">
    <ul class="cc-approve-list">${d}</ul>
    <div class="cc-approve-actions">
      <button type="button" class="cc-btn primary" data-cc-batch="${r(e)}"${i?"":" disabled"}>${r(l)}</button>
      <small>Each approval sends through the host with Undo, as the queue sends it.</small>
    </div>
  </div>`}function Gt(t,e,s,a,c,n=null){let o=t.items?.length?new Set(t.items):null,d=s.filter((g)=>!o||o.has(g.id)||o.has(g.card??"")),i=a.filter((g)=>!o||o.has(g.id)||o.has(g.key??"")||o.has(g.card??"")),p=n?d.map((g,b)=>st(n,`${e}:cards:decision:${g.id}:${b}`,{...g,kind:"decision",card:g.card??g.id,blockKind:"cards"})):d.map(Ut),l=n?i.map((g,b)=>st(n,`${e}:cards:pr:${g.id}:${b}`,{...g,kind:"pr",card:g.card??g.id,blockKind:"cards"})):i.map(gt),u=new Set([...s.map((g)=>g.id),...a.map((g)=>g.id)]),h=c.filter((g)=>!u.has(g.id)&&(!o||o.has(g.id))).map(ft),m=[...p,...l,...h];if(!m.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${m.join("")}</div>`}function Yt(t,e,s,a=null){let c=s.find((n)=>n.id===t.change||n.key===t.change);if(a){let n=c?{...c,kind:"pr",card:c.card??c.id,blockKind:"change"}:{kind:"pr",id:t.change,key:t.change,card:t.change,title:t.title??t.change,blockKind:"change"};return st(a,`${e}:change:${n.id}`,n)}if(!c)return`<p class="cc-empty">Change ${r(t.change)} is not in the live rows.</p>`;return gt(c)}function Vt(t,e){let s=t.items?.length?e.filter((a)=>t.items.includes(a.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(ft).join("")}</div>`}function Xt(t,e){if(t.steps?.length){let n=new Map(e.map((i)=>[i.id,i])),o=t.steps.map((i)=>{let p=i.items??i.orders??[],l=p.map((m)=>n.get(m)).filter((m)=>Boolean(m)),u=l.filter((m)=>A(m.status)==="good").length,h=l.some((m)=>A(m.status)==="bad");return{label:i.label,total:l.length||p.length,done:u,bad:h}}),d=o.findIndex((i)=>i.done<i.total);return`<ol class="cc-progress-steps">${o.map((i,p)=>{let l=i.total?Math.round(i.done/i.total*100):0;return`<li class="${i.done===i.total&&i.total>0?"done":i.bad?"bad":p===d?"now":""}"><i style="--done:${l}%"></i><strong>${r(i.label)}</strong><small>${i.done} of ${i.total}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e,a=s.filter((n)=>A(n.status)==="good").length,c=s.length?a/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${a} of ${s.length} done"><span style="width:${c.toFixed(1)}%"></span></div>
    <p class="cc-muted">${a} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(ft).join("")}</div>
  </div>`}function Jt(t,e){let s=new Map(e.map((c)=>[c.id,c]));return`<ol class="cc-path">${t.steps.map((c)=>{let o=(c.items??c.orders??[]).map((u)=>s.get(u)??{id:u,title:u,status:"working"}),d=o.filter((u)=>A(u.status)==="good").length,i=o.length?Math.round(d/o.length*100):0,p=d===o.length&&o.length>0?"good":o.some((u)=>A(u.status)==="bad")?"bad":d>0?"warn":"plain",l=o.map((u)=>{let h=A(u.status),m=u.href??`#/item/${encodeURIComponent(u.id)}`;return`<li>${P(m,u.title)}<span class="cc-state-pill tone-${h}">${r(u.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${p}"><div class="cc-path-head"><strong>${r(c.label)}</strong><span>${d} of ${o.length} done</span><i style="--done:${i}%"></i></div><ul>${l}</ul></li>`}).join("")}</ol>`}function Qt(t,e){let s=t.prs?.length?e.filter((c)=>t.prs.includes(c.id)||t.prs.includes(c.key??"")):e;if(!s.length)return'<p class="cc-empty">No pull requests in this stack.</p>';return`<ol class="cc-stack">${s.map((c,n)=>{let o=c.tone??A(c.status??(c.ready?"good":"working")),d=c.href??c.url??`#/item/${encodeURIComponent(c.id)}`;return`<li class="tone-${r(o)}" data-key="st-${r(c.id)}"><span class="cc-stack-n">${n+1}</span><div class="cc-stack-info"><strong>${r(c.headline??c.title)}</strong><small>${r(c.status??(c.ready?"Ready to land":"In progress"))}</small></div>${P(d,"Review","cc-subtle-link")}</li>`}).join("")}</ol><p class="cc-muted cc-note">Bottom first: each change lands only after the one below it.</p>`}function te(t,e){let s=t.prs?.length?e.filter((o)=>t.prs.includes(o.id)||t.prs.includes(o.key??"")):e;if(!s.length)return'<p class="cc-empty">No staging status available.</p>';let a=(o)=>{let d=o.staging_status??o.staging??o.status??"Unknown",i=o.staging_tone??o.tone??A(d),p=o.staging_proof?P(o.staging_proof,"Staging proof ↗","cc-subtle-link"):"";return`<div class="cc-stage-tile tone-${r(i)}" data-key="stg-${r(o.id)}"><strong>${r(d)}</strong><span>${r(o.headline??o.title)}</span>${o.staging&&o.staging!==d?`<small>${r(o.staging)}</small>`:""}${p}</div>`},c=s.slice(0,8),n=s.slice(8);return`<div class="cc-staging-grid">${c.map(a).join("")}</div>${n.length?`<details class="cc-fold-inline"><summary>${n.length} more</summary><div class="cc-staging-grid">${n.map(a).join("")}</div></details>`:""}`}var $e={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},ve={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},ke={incident:"Incident",priority:"Priority",other:"Other",meta:"System improvements"};function se(t,e){let s=e.slice(0,t.limit??12);if(!s.length)return'<p class="cc-empty">No recent activity in this scope.</p>';return`<ol class="cc-timeline">${s.map((c,n)=>{let o=c.id??`${c.at}:${c.kind}:${n}`,d=$e[c.kind]??c.kind,i=F(c.href??c.url),p=i?P(i,c.text):v(c.text);return`<li data-key="mom-${r(o)}"><time>${r(V(c.at))}</time><p><strong>${r(d)}</strong>${c.detail?` <span class="cc-muted">${r(c.detail)}</span>`:""} ${p}</p></li>`}).join("")}</ol>`}function ne(t){if(!t)return'<p class="cc-empty">No metrics in this scope yet.</p>';let e=(t.landed_14d??[]).map((i)=>Number(i)||0),s=e.reduce((i,p)=>i+p,0),a=Math.max(1,...e),c=e.length>1?e.map((i,p)=>`${(p*(140/(e.length-1))).toFixed(1)},${(34-i/a*30).toFixed(1)}`).join(" "):"0,34 140,34",n=Number(t.done)||0,o=Number(t.total)||0,d=o>0?Math.round(n/o*100):0;return`<div class="cc-metrics">
    <div class="cc-metric-tile cc-spark">
      <svg viewBox="0 0 140 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="${c}"/></svg>
      <span>${s} landed in 14 days</span>
    </div>
    <div class="cc-metric-tile${t.decisions?" warn":""}"><strong>${r(t.decisions)}</strong><span>decisions waiting</span></div>
    <div class="cc-metric-tile${t.approvals?" warn":""}"><strong>${r(t.approvals)}</strong><span>PRs awaiting approval</span></div>
    <div class="cc-metric-tile${t.ready?" good":""}"><strong>${r(t.ready)}</strong><span>ready to land</span></div>
    <div class="cc-metric-tile cc-metric-done"><strong>${r(t.done)}<small>/${r(t.total)}</small></strong><span>done</span><i style="--done:${d}%"></i></div>
  </div>`}function ce(t){if(!t)return'<p class="cc-empty">No spend data in this scope yet.</p>';let s=[["Spent today",G(t.dollars)],["Upkeep share",t.meta_share==null?"—":`${Math.round(t.meta_share*100)}%`],["Per merged PR",t.per_merged_change==null?"—":G(t.per_merged_change)],["Per answered ask",t.per_answered_ask==null?"—":G(t.per_answered_ask)]].map(([n,o])=>`<div class="cc-fact-box"><dt>${r(n)}</dt><dd>${r(o)}</dd></div>`).join(""),a=(n,o)=>{let d=Object.entries(o??{}).filter(([,p])=>p>0).sort(([,p],[,l])=>l-p),i=d.length?d.map(([p,l])=>`<div class="cc-cost-row"><span>${r(p)}</span><strong>${r(G(l))}</strong></div>`).join(""):'<p class="cc-muted">None yet.</p>';return`<section class="cc-cost-col"><span class="cc-eyebrow">${r(n)}</span>${i}</section>`},c=Object.entries(t.ceilings??{}).map(([n,[o,d]])=>`<div class="cc-cost-row"><span>${r(ke[n]??n)}</span><strong>${r(G(o))} of ${r(G(d))}</strong></div>`).join("");return`<div class="cc-cost">
    <dl class="cc-facts-grid">${s}</dl>
    <div class="cc-cost-grid">
      ${a("By workstream",t.by?.lane)}
      ${a("By role",t.by?.role)}
      ${a("By model",t.by?.model)}
      ${c?`<section class="cc-cost-col"><span class="cc-eyebrow">Ceilings today</span>${c}</section>`:""}
    </div>
  </div>`}function ht(t,e){return t.map((s)=>{let a=s.his?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,c=s.his?" his":s.bot?" bot":"",n=s.url?` ${P(s.url,"on GitHub","cc-subtle-link")}`:"",o=ht(e.get(s.id)??[],e);return`<div class="cc-df-note${c}"><strong>${r(a)}</strong>${n}<div class="cc-prose">${O(s.body)}</div>${o}</div>`}).join("")}function Se(t,e,s,a){let c=e.filter((l)=>l.path===t.path&&!l.reply_to),n=new Map;for(let l of c)if(l.line!=null){let u=`${l.side??"RIGHT"}:${l.line}`,h=n.get(u)??[];h.push(l),n.set(u,h)}let o=c.filter((l)=>l.line==null),d=c.some((l)=>l.bot||l.his),i=ve[t.status??"modified"]??t.status??"",p=(t.hunks??[]).map((l)=>{let u=l.lines.map((h)=>{let m=[...h.new!=null?n.get(`RIGHT:${h.new}`)??[]:[],...h.old!=null?n.get(`LEFT:${h.old}`)??[]:[]],g=h.kind==="add"?"+":h.kind==="del"?"−":" ",b=m.length?`<tr class="cc-df-notes"><td colspan="3">${ht(m,s)}</td></tr>`:"";return`<tr class="cc-df-${r(h.kind)}"><td class="cc-df-n">${r(h.old??"")}</td><td class="cc-df-n">${r(h.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${g}</span>${r(h.text)}</td></tr>${b}`}).join("");return`<div class="cc-df-hunk">${l.why?`<p class="cc-df-why"><strong>Why:</strong> ${v(l.why)}</p>`:""}<div class="cc-df-sec">Line ${r(l.new)}${l.section?` · ${r(l.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${u}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${r(t.path)}"${a?" open":""}>
    <summary>
      <span class="cc-df-path">${i?`<em>${r(i)}</em> `:""}${r(t.path)}${t.was?` <small>from ${r(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${r(t.added)}</b> <b class="del">−${r(t.removed)}</b>${c.length?` <span class="cc-pill${d?" warn":""}">${X(c.length,"comment")}</span>`:""}</span>
    </summary>
    ${o.length?`<div class="cc-df-stale">${ht(o,s)}</div>`:""}
    ${p||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function ae(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e.slice(0,3);if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((a)=>{let c=a.comments??[],n=new Map;for(let m of c){if(!m.reply_to)continue;let g=n.get(m.reply_to)??[];g.push(m),n.set(m.reply_to,g)}let o=a.files.reduce((m,g)=>m+(Number(g.added)||0),0),d=a.files.reduce((m,g)=>m+(Number(g.removed)||0),0),i=Number(a.more)||0,p=a.files.findIndex((m)=>c.some((g)=>g.path===m.path)),l=p>=0?p:0,u=`<div class="cc-df-head">${a.title?`<strong>${r(a.title)}</strong>`:""}<span>${X(a.files.length+i,"file")} changed</span><span class="cc-df-count"><b class="add">+${o}</b> <b class="del">−${d}</b></span></div>`,h=a.files.map((m,g)=>Se(m,c,n,g===l)).join("");return`<div class="cc-df" data-key="diff-${r(a.id)}">${u}${h}${i?`<p class="cc-muted">${X(i,"more file")} not shown.</p>`:""}</div>`}).join("")}var ee=96,mt=1200;function Me(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=ee)return e;return`${e.slice(0,ee-1)}…`}function Re(t){if(t.length<=mt)return t;return`${t.slice(0,mt)}
… (${t.length-mt} more chars truncated)`}function Le(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return J(t)}function Ce(t){let e=t.at!=null?V(t.at):"",s=t.duration_ms!=null?Le(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Ee(t,e){let s=t.run?e.find((c)=>c.id===t.run):e[0],a=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!a)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function re(t,e,s,a,c){let n=Ee(t,e);if(!n)return'<p class="cc-empty">Run details are not in the live rows.</p>';let o=A(n.status),d=Y(n.started),i=Y(n.finished),p=o==="working",l=d!=null&&(i!=null||p)?J((i??s)-d):null,u=n.result?`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${r(n.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${O(n.result)}</div></details></section>`:`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${o}"><span class="cc-dot tone-${o}"></span><strong>${r(n.status)}</strong>${n.progress||n.reason?`<span>${r(n.progress??n.reason)}</span>`:""}</p></section>`,h=n.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${n.produced.map((w,L)=>{let E=F(w.href),H=F(w.url),S=E??H,C=S?P(S,w.title):`<strong>${r(w.title)}</strong>`,T=H?ct(H):"",f=H&&(E||T&&T!==w.title)?P(H,T,"cc-subtle-link"):"",x=w.body?`<details class="cc-fold-inline" data-key="prod-${r(n.id)}-${L}"><summary>Read record</summary><div class="cc-prose">${O(w.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${r(n.id)}-${L}"><div class="cc-produced-head">${w.kind?`<span class="cc-pill">${r(w.kind)}</span>`:""}${C}${f}${w.path?`<code class="cc-path-code">${r(w.path)}</code>`:""}</div>${x}</div>`}).join("")}</div></section>`:"",m=a.get(n.id),g=m&&(m.status==="loaded"||m.steps.length>0)?m.steps:n.steps,b=Boolean(g?.length||m||n.has_steps===!0||n.step_count!=null&&n.step_count>0||c&&n.has_steps!==!1),M="";if(b){let w=m?.status==="loaded"||Boolean(n.steps?.length)?"1":m?.status==="loading"?"loading":"0",L=g?.length??(n.step_count!=null?Number(n.step_count)||0:void 0),E;if(m?.status==="error"&&!m.steps.length)E=`<p class="cc-error">${r(m.error??"Failed to load tool calls.")}</p>`;else if(m?.status==="loading"&&!m.steps.length)E='<p class="cc-muted">Loading tool calls…</p>';else if(g!=null)if(!g.length)E='<p class="cc-muted">No tool calls recorded.</p>';else{let S=g.map((f,x)=>{let y=f.ok!==!1,k=y?"ok":"error",j=Me(f.arg??""),B=Ce(f),R=`<span class="cc-dot tone-${y?"good":"bad"}" aria-hidden="true"></span><code class="cc-step-tool">${r(f.tool)}</code><span class="cc-step-arg">${r(j)}</span><span class="cc-step-status tone-${y?"good":"bad"}">${k}</span>${B?`<span class="cc-step-meta">${r(B)}</span>`:""}`,_=`rstep-${r(n.id)}-${r(f.id??String(x))}`;if(f.input||f.output){let U=f.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${r(f.input)}</code></pre></div>`:"",D=f.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${r(Re(f.output))}</code></pre></div>`:"";return`<li data-key="${_}"><details><summary>${R}</summary><div class="cc-step-io">${U}${D}</div></details></li>`}return`<li class="cc-step-plain" data-key="${_}">${R}</li>`}).join(""),C=m?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':m?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${r(n.id)}" data-after="${r(m.next)}">Load more calls</button></div>`:"",T=m?.status==="error"?`<p class="cc-error">${r(m.error??"Failed to load more tool calls.")}</p>`:"";E=`<ol class="cc-run-steps">${S}</ol>${C}${T}`}else E='<p class="cc-muted">Open to load tool calls.</p>';let H=L!=null&&(g!=null||L>0)?` <span class="cc-pill">${X(L,"call")}</span>`:"";M=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${r(n.id)}" data-cc-steps-run="${r(n.id)}" data-cc-steps-loaded="${w}"><summary>What it did${H}</summary>${E}</details></section>`}let $=[];if(n.dollars!=null)$.push(["Spend",G(n.dollars)]);if(n.model)$.push(["Model",n.model]);if(l)$.push(["Duration",l]);if(n.host)$.push(["Host",n.host]);if(n.about)$.push(["For",n.about]);if(n.attach)$.push(["Attach",n.attach]);if(n.tokens)for(let[w,L]of Object.entries(n.tokens))$.push([`${w} tokens`,Number(L).toLocaleString("en-US")]);let N=$.length?`<section class="cc-run-section" data-run-section="facts"><span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${$.map(([w,L])=>`<div class="cc-fact-box"><dt>${r(w)}</dt><dd>${r(L)}</dd></div>`).join("")}</dl></section>`:"",z=n.title&&n.title!==t.title?n.title:"";return`<div class="cc-run" data-key="run-${r(n.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${o}">${r(n.status)}</span><strong>${r(n.role)}</strong>${z?`<span class="cc-muted">${r(z)}</span>`:""}</div>
    ${u}
    ${h}
    ${M}
    ${N}
  </div>`}function nt(t,e){return t.id??`${t.kind}-${e}-${Q(t.title??t.kind)}`}function wt(t,e,s){let a=s?t[s]:void 0,c=e?t[e]:void 0,n=t.all,o={};for(let d of[n,c,a]){if(!d)continue;if(d.tasks)o.tasks=d.tasks;if(d.decisions)o.decisions=d.decisions;if(d.prs)o.prs=d.prs;if(d.items)o.items=d.items;if(d.moments)o.moments=d.moments;if(d.metrics)o.metrics=d.metrics;if(d.cost)o.cost=d.cost;if(d.diffs)o.diffs=d.diffs;if(d.runs)o.runs=d.runs;if(d.at!=null)o.at=d.at}return o}function Be(t){return`<section class="cc-glance tone-${r(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${r(t.tone)}" aria-hidden="true"></span><strong>${r(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${v(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${v(t.next)}</strong>${t.why?` <span>${v(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function xt(t,e,s,a){let[c,n=""]=t.split(":");switch(c){case"arch":return pt(JSON.parse(e),a);case"mermaid":return Bt(e);case"dot":return Tt(e);case"chart":return ut(JSON.parse(e));case"compare":return At(e);case"code":return et(e,n);default:return`<p class="cc-error">Unknown visual kind: ${r(t)} (${r(s)})</p>`}}function Te(t,e,s){let a=(e.decisions??[]).find((c)=>c.card===s||c.id===s);if(a)return a;for(let c of Object.values(t)){let n=c.decisions?.find((o)=>o.card===s||o.id===s);if(n)return n}return}function Ae(t,e){for(let s of Object.values(t)){let a=s.prs?.find((c)=>c.id===e||c.key===e);if(a)return a}return}function ze(t,e,s){let a="scope"in t?t.scope:void 0,c=wt(s.rows,a,t.id);switch(t.kind){case"text":return zt(t);case"story":return Ht(t,e,s.storySteps.get(e)??0);case"callout":return Nt(t);case"risk":return jt(t);case"compare":return Dt(t);case"before_after":return _t(t);case"table":return Pt(t);case"options":{if(s.hostedCards){let n=t.card?Te(s.rows,c,t.card):void 0,o=n?{...n,kind:"decision",card:n.card??t.card??n.id,title:n.title||t.title||"",why:n.why??t.text,options:n.options.length?n.options:t.options,recommended:n.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return st(s.hostedCards,`${e}:options:${o.id}`,o)}return qt(t)}case"status":return It(t);case"change":{let n=c.prs??[],o=s.hostedCards&&!n.some((d)=>d.id===t.change||d.key===t.change)?Ae(s.rows,t.change):void 0;return Yt(t,e,o?[...n,o]:n,s.hostedCards)}case"visual":{let n=t.caption?`<figcaption>${v(t.caption)}</figcaption>`:"",o=xt(t.visual,t.source,e,s.archSelected.get(e));return`<figure class="cc-visual" data-cc-visual="${r(t.visual)}" data-cc-visual-key="${r(e)}">${o}${n}</figure>`}case"diagram":{let n=t.caption?`<figcaption>${v(t.caption)}</figcaption>`:"",o;if(t.arch)o=pt(t.arch,s.archSelected.get(e));else{let d=t.diagram??t.source??"",i=t.format??(d.trim().startsWith("{")?"arch":d.trim().startsWith("digraph")||d.trim().startsWith("graph {")?"dot":"mermaid");o=xt(i,d,e,s.archSelected.get(e))}return`<figure class="cc-visual" data-cc-visual-key="${r(e)}">${o}${n}</figure>`}case"graph":{let n=t.format??(t.source.trim().startsWith("digraph")||t.source.trim().startsWith("graph {")?"dot":"mermaid"),o=t.caption?`<figcaption>${v(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="${r(n)}" data-cc-visual-key="${r(e)}">${xt(n,t.source,e)}${o}</figure>`}case"chart":{let n=t.caption?`<figcaption>${v(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${r(e)}">${ut(t)}${n}</figure>`}case"code":{let n=t.caption?`<figcaption>${v(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${et(t.source,t.language??"")}${n}</figure>`}case"diff":return ae(t,c.diffs??[]);case"tasks":{let n=t.items?.length?(c.tasks??[]).filter((o)=>t.items.includes(o.id)):c.tasks??[];return Ft(t,n,s.now)}case"waits":return Kt(t,e,c.decisions??[],c.prs??[],s.waitsIndex.get(e)??0,s.hostedCards);case"approve":return Zt(t,e,c.prs??[],s.approvePicks.get(e));case"cards":return Gt(t,e,c.decisions??[],c.prs??[],c.items??[],s.hostedCards);case"live":return Vt(t,c.items??[]);case"progress":return Xt(t,c.items??[]);case"stack":return Qt(t,c.prs??[]);case"staging":return te(t,c.prs??[]);case"path":return Jt(t,c.items??[]);case"timeline":return se(t,c.moments??[]);case"metrics":return ne(c.metrics);case"cost":return ce(c.cost);case"run":return re(t,c.runs??[],s.now,s.runSteps,s.hasStepsLoader);case"custom":{let n=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${r(e)}" data-preserve data-cc-custom-key="${r(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${r(t.title||"Custom interactive view")}" style="height:${n}px" data-cc-frame="${r(e)}"></iframe></div>`}default:return""}}function bt(t,e,s,a=!1){let c=ze(t,e,s),n=r(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${n}" data-key="${r(e)}" data-cc-block="${n}">${c}</section>`;if(s.hostedCards&&(t.kind==="options"||t.kind==="change")){if(a)return`<div class="cc-tab-inner cc-hosted-card" data-key="${r(e)}" data-cc-block="${n}">${c}</div>`;return`<section class="cc-block kind-${n} cc-hosted-card" data-key="${r(e)}" data-cc-block="${n}">${c}</section>`}let o=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,d=!a&&t.title?`<h2 class="cc-block-title">${r(t.title)}</h2>`:"",i=!a&&o?`<p class="cc-block-intro">${v(t.text)}</p>`:"",p=`${d}${i}${c}`;if(a)return`<div class="cc-tab-inner" data-key="${r(e)}" data-cc-block="${n}">${p}</div>`;return`<section class="cc-block kind-${n}" data-key="${r(e)}" data-cc-block="${n}">${p}</section>`}function oe(t,e){let s=[],a=new Set;for(let c=0;c<t.blocks.length;c++){let n=t.blocks[c],o=nt(n,c);if(n.group){if(a.has(n.group))continue;a.add(n.group);let d=n.group,i=t.blocks.map((m,g)=>({b:m,key:nt(m,g)})).filter((m)=>m.b.group===d),p=`grp-${Q(d)}`,l=Math.min(e.groupTabs.get(p)??0,i.length-1),u=i[l],h=i.map((m,g)=>{let b=m.b.title||m.b.kind.replace(/_/g," ");return`<button type="button" role="tab" aria-selected="${g===l}" class="cc-tab${g===l?" on":""}" data-cc-tab="${r(p)}" data-index="${g}">${r(b)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${r(p)}" data-cc-group-key="${r(p)}" data-cc-group-len="${i.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${r(d)}</h2><div class="cc-tablist" role="tablist">${h}</div></div><div class="cc-tabpanel" role="tabpanel">${bt(u.b,u.key,e,!0)}</div></section>`);continue}if(n.fold){let d=n.title||n.kind.replace(/_/g," "),i=n.text&&n.kind!=="text"&&n.kind!=="callout"&&n.kind!=="risk"&&n.kind!=="status"?`<span>${r(n.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${r(o)}"><summary><strong>${r(d)}</strong>${i}</summary><div class="cc-fold-body">${bt(n,o,e,!0)}</div></details>`);continue}s.push(bt(n,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      <h1 class="cc-page-title">${r(t.title)}</h1>
      ${t.summary?`<p class="cc-page-summary">${v(t.summary)}</p>`:""}
    </header>
    ${t.glance?Be(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}class yt extends HTMLElement{#e;#l;#s=null;#c={};#u=null;#g=null;#f=null;#m=null;#a=new Map;#h=new Map;#r=new Map;#y=new Map;#$=new Map;#o=new Map;#p=new Map;#i=new Map;#d=new Map;#x=new Map;#b;constructor(){super();this.#e=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=Mt,this.#l=document.createElement("div"),this.#l.className="cc-mount",this.#e.append(t,this.#l),this.#e.addEventListener("click",(e)=>this.#C(e)),this.#e.addEventListener("change",(e)=>this.#E(e)),this.#e.addEventListener("input",(e)=>this.#B(e)),this.#e.addEventListener("submit",(e)=>this.#A(e)),this.#e.addEventListener("toggle",(e)=>this.#T(e),!0),this.addEventListener("keydown",(e)=>this.#z(e)),this.#b=(e)=>this.#L(e)}connectedCallback(){if(window.addEventListener("message",this.#b),this.#s)this.#t()}disconnectedCallback(){window.removeEventListener("message",this.#b)}get doc(){return this.#s}set doc(t){this.#s=t,this.#t()}get rows(){return this.#c}set rows(t){this.#c={...t},this.#t()}get now(){return this.#u}set now(t){if(this.#u=t,this.#s)this.#t()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#w(),this.#s)this.#t()}get visualRenderer(){return this.#f}set visualRenderer(t){if(this.#f=t,this.#s)this.#t()}get loadSteps(){return this.#m}set loadSteps(t){if(this.#m=t,this.#o.clear(),this.#p.clear(),this.#s)this.#t()}updateRows(t,e){if(typeof t==="string")this.#c={...this.#c,[t]:{...this.#c[t]??{},...e??{}}};else{let s={...this.#c};for(let[a,c]of Object.entries(t))s[a]={...s[a]??{},...c};this.#c=s}this.#t()}completeResponse(t,e){let s=this.#x.get(t);if(!s)return;if(e.done||e.error)this.#x.delete(t);this.#i.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#t(){if(!this.#s){this.#w(),this.#l.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e={rows:this.#c,now:this.#u??Date.now(),storySteps:this.#a,groupTabs:this.#h,waitsIndex:this.#r,approvePicks:this.#y,archSelected:this.#$,runSteps:this.#o,hasStepsLoader:this.#m!==null,hostedCards:t},s=oe(this.#s,e);if(vt(this.#l,s),this.#S(t),this.#R(),this.#f)this.#M();this.dataset.ccState="ready"}#w(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#S(t){let e=this.#g;if(!e||!t){this.#w();return}let s=new Set(t.map((a)=>a.slotName));for(let[a,c]of this.#d)if(!s.has(a))c.el.remove(),this.#d.delete(a);for(let{slotName:a,card:c}of t){let n=JSON.stringify(c),o=this.#d.get(a);if(o&&o.digest===n&&o.renderer===e)continue;let d=o?.el??document.createElement("div");if(d.className="cc-card-host",d.slot=a,d.dataset.ccCardHost=c.card??c.id,!o)this.appendChild(d);d.replaceChildren(),this.#d.set(a,{el:d,digest:n,renderer:e}),e(c,d)}}#M(){let t=this.#f;if(!t||!this.#s)return;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind!=="visual")continue;let a=nt(s,e),c=this.#e.querySelector(`[data-cc-visual-key="${CSS.escape(a)}"]`);if(c)t(c,s.visual,s.source)}}#R(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(nt(s,e),s)}for(let[e]of this.#i)if(!t.has(e))this.#i.delete(e);for(let[e,s]of t){let a=this.#e.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!a)continue;let c=Q(`${s.html??""}
${s.css??""}
${s.code??""}`),n=this.#i.get(e);if(!n||n.iframe!==a||n.digest!==c){let o={iframe:a,block:s,key:e,digest:c,ready:!1};this.#i.set(e,o),a.dataset.kitState="loading",a.srcdoc=St(e,s)}else if(n.block=s,n.ready)this.#v(n)}}#v(t){let e=t.block.scope??"all",s=wt(this.#c,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#u??Date.now()},"*")}#L(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",a=this.#i.get(s);if(!a||t.source!==a.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":a.ready=!0,this.#v(a);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let c=Number(a.block.height)||80;a.iframe.style.height=`${Math.max(c,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")a.iframe.dataset.kitState=e.state;if(typeof e.error==="string")a.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")a.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let c=Number(a.block.height)||80;a.iframe.style.height=`${Math.max(c,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")a.iframe.dataset.kitError=a.iframe.dataset.kitError?`${a.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":if(Array.isArray(e.picks)&&e.picks.length)this.#n("cc-answers",{picks:e.picks,fromCustom:!0});break;case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:e.about,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let c=F(e.route);if(c)this.#n("cc-open",{route:c,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#x.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#C(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let a=e.closest("[data-cc-answer]");if(a&&!a.disabled&&a.dataset.ccAnswer&&a.dataset.ccLabel){this.#n("cc-answer",{card:a.dataset.ccAnswer,label:a.dataset.ccLabel,...a.dataset.ccHead?{head:a.dataset.ccHead}:{}});return}let c=e.closest("[data-cc-batch]");if(c&&!c.disabled&&c.dataset.ccBatch){let l=c.dataset.ccBatch,h=Array.from(this.#e.querySelectorAll(`input[data-cc-pick="${CSS.escape(l)}"]:checked:not(:disabled)`)).map((m)=>({card:m.dataset.ccCard??"",label:m.dataset.ccLabel??"Approve"})).filter((m)=>m.card);if(h.length)this.#n("cc-answers",{picks:h});return}let n=e.closest("[data-cc-step]");if(n?.dataset.ccStep&&n.dataset.index!=null){this.#a.set(n.dataset.ccStep,Number(n.dataset.index)),this.#t();return}let o=e.closest("[data-cc-tab]");if(o?.dataset.ccTab&&o.dataset.index!=null){this.#h.set(o.dataset.ccTab,Number(o.dataset.index)),this.#t();return}let d=e.closest("[data-cc-wait]");if(d&&!d.disabled&&d.dataset.ccWait&&d.dataset.index!=null){this.#r.set(d.dataset.ccWait,Number(d.dataset.index)),this.#t();return}let i=e.closest("[data-cc-more-steps]");if(i?.dataset.ccMoreSteps&&i.dataset.after!=null){this.#k(i.dataset.ccMoreSteps,Number(i.dataset.after));return}let p=e.closest("[data-arch-node]");if(p){let l=p.closest("[data-cc-visual-key]"),u=p.getAttribute("data-arch-node");if(l?.dataset.ccVisualKey&&u)this.#$.set(l.dataset.ccVisualKey,u),this.#t()}}#E(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e instanceof HTMLInputElement&&e.dataset.ccPick){let s=e.dataset.ccPick,a=Array.from(this.#e.querySelectorAll(`input[data-cc-pick="${CSS.escape(s)}"]`)),c=new Set;for(let o of a)if(o.checked&&o.dataset.ccCard)c.add(o.dataset.ccCard);this.#y.set(s,c);let n=this.#e.querySelector(`button[data-cc-batch="${CSS.escape(s)}"]`);if(n)n.disabled=c.size===0,n.textContent=c.size===a.length&&c.size>1?`Approve all ${c.size}`:`Approve ${c.size}`;return}if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#B(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||e.dataset.ccPick||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#T(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(e.open&&s&&e.dataset.ccStepsLoaded==="0")this.#k(s)}#k(t,e){let s=this.#o.get(t);if(e==null&&s&&(s.status==="loading"||s.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let a=this.#m;if(!a)return;let c=e!=null&&s?s.steps:[],n=(this.#p.get(t)??0)+1;this.#p.set(t,n),this.#o.set(t,{status:"loading",steps:c}),this.#t(),Promise.resolve().then(()=>a(t,e)).then((o)=>{if(this.#p.get(t)!==n)return;let d=Array.isArray(o)?{steps:o}:o;this.#o.set(t,{status:"loaded",steps:[...c,...d.steps],next:d.next}),this.#t()}).catch((o)=>{if(this.#p.get(t)!==n)return;let d=o instanceof Error?o.message:String(o);this.#o.set(t,{status:"error",steps:c,error:d}),this.#t()})}#A(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),a=s?.value.trim()??"";if(!a)return;if(this.#n("cc-ask",{text:a,about:e.dataset.ccAsk}),s)s.value=""}#z(t){if(t.metaKey||t.ctrlKey||t.altKey)return;if(t.composedPath().some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#e.querySelector("[data-cc-waits-key]");if(s?.dataset.ccWaitsKey){let c=s.dataset.ccWaitsKey,n=Number(s.dataset.ccWaitsLen??0),o=this.#r.get(c)??0;if(o<n-1)t.preventDefault(),this.#r.set(c,o+1),this.#t();return}let a=this.#e.querySelector("[data-cc-story-key]");if(a?.dataset.ccStoryKey){let c=a.dataset.ccStoryKey,n=Number(a.dataset.ccStoryLen??0),o=this.#a.get(c)??0;if(o<n-1)t.preventDefault(),this.#a.set(c,o+1),this.#t()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#e.querySelector("[data-cc-waits-key]");if(s?.dataset.ccWaitsKey){let c=s.dataset.ccWaitsKey,n=this.#r.get(c)??0;if(n>0)t.preventDefault(),this.#r.set(c,n-1),this.#t();return}let a=this.#e.querySelector("[data-cc-story-key]");if(a?.dataset.ccStoryKey){let c=a.dataset.ccStoryKey,n=this.#a.get(c)??0;if(n>0)t.preventDefault(),this.#a.set(c,n-1),this.#t()}return}if(t.key==="["||t.key==="]"){let s=this.#e.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let a=s.dataset.ccGroupKey,c=Number(s.dataset.ccGroupLen??0);if(c>1){t.preventDefault();let o=((this.#h.get(a)??0)+(t.key==="]"?1:-1)+c)%c;this.#h.set(a,o),this.#t()}}return}if(/^[1-9]$/.test(t.key)){let s=this.#e.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click();return}if(t.key==="a"||t.key==="h"){let s=t.key==="a"?"Approve":"Hold",a=this.#e.querySelector(`button[data-cc-answer][data-cc-label="${s}"]:not(:disabled)`);if(a)t.preventDefault(),a.click()}}}function ie(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,yt)}ie();export{ie as defineCcPage,yt as CcPage};
