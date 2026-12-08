var de={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},le=/(^|\.)slack\.com$/i;function o(t){return String(t??"").replace(/[&<>"']/g,(e)=>de[e])}function X(t,e,s=`${e}s`){return`${t} ${t===1?e:s}`}function G(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function Y(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function V(t){let e=Y(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit",timeZone:"America/Los_Angeles"})}function J(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let s=Math.floor(e/60),c=e%60;if(s<60)return c?`${s}m ${c}s`:`${s}m`;let a=Math.floor(s/60),n=s%60;return n?`${a}h ${n}m`:`${a}h`}function F(t){if(!t)return null;if(t.startsWith("#/"))return t;try{let e=new URL(t);if(e.protocol==="https:"&&!le.test(e.hostname))return e.href}catch{return null}return null}function Q(t){let e=2166136261;for(let s=0;s<t.length;s++)e=Math.imul(e^t.charCodeAt(s),16777619);return`k${(e>>>0).toString(36)}`}function A(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";return"plain"}function ot(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function $t(t,e){let s=Array.from(t.childNodes),c=new Map;for(let r of s){let i=ot(r);if(i)c.set(i,r)}let a=new Set,n=t.firstChild;for(let r of Array.from(e.childNodes)){let i=ot(r),d=i?c.get(i)??null:n,p=d!==null&&!a.has(d)&&d.nodeType===r.nodeType&&d.nodeName===r.nodeName&&(Boolean(i)||!ot(d))?d:r.cloneNode(!0);if(p!==n)t.insertBefore(p,n);if(a.add(p),p.nodeType===3){if(p.textContent!==r.textContent)p.textContent=r.textContent}else if(p.nodeType===1){let u=p,h=r,m=u.tagName==="DETAILS",g=u.tagName==="INPUT"||u.tagName==="TEXTAREA";for(let x of Array.from(u.attributes)){if(m&&x.name==="open")continue;if(g&&(x.name==="value"||x.name==="checked"))continue;if(!h.hasAttribute(x.name))u.removeAttribute(x.name)}for(let x of Array.from(h.attributes)){if(m&&x.name==="open")continue;if(g&&(x.name==="value"||x.name==="checked"))continue;if(u.getAttribute(x.name)!==x.value)u.setAttribute(x.name,x.value)}if(!u.hasAttribute("data-preserve")&&!g)$t(u,h)}n=p.nextSibling}for(let r of s)if(!a.has(r))r.remove()}function vt(t,e){let s=document.createElement("template");s.innerHTML=e,$t(t,s.content)}var pe=`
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
${e.css??""}`,c=e.html??'<div id="app" data-kit-component="custom"></div>',a=e.code?`<script>${kt(e.code)}</script>`:"";return`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${ge}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${s}</style></head><body>${c}<script>${kt(ue(t))}</script>${a}</body></html>`}var Mt=`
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
`.trim();var fe=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function ct(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let s=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(s)return`commit ${s[1]}`;try{return new URL(t).hostname}catch{return t}}function P(t,e,s=""){let c=F(t);if(!c)return`<span${s?` class="${o(s)}"`:""}>${o(e)}</span>`;return`<button type="button" class="cc-link${s?` ${o(s)}`:""}" data-cc-open="${o(c)}">${o(e)}</button>`}function v(t){let e=[],s=(a)=>{return e.push(a),`\x00${e.length-1}\x00`},c=String(t??"").replace(/`([^`\n]+)`/g,(a,n)=>s(`<code>${o(n)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(a,n,r)=>{let i=n.startsWith("https://")||n.startsWith("#/")?n:`#/item/${encodeURIComponent(n)}`;return s(P(i,r))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(a,n,r)=>s(P(n,r))).replace(/<(https?:\/\/[^|>\s]+)>/g,(a,n)=>s(P(n,ct(n)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(a,n,r)=>s(P(r,n))).replace(fe,(a)=>s(P(a,ct(a))));return c=o(c).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),c.replace(/\u0000(\d+)\u0000/g,(a,n)=>e[Number(n)]??"")}function Rt(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function it(t,e){let s=t.map((a)=>`<th scope="col">${v(a)}</th>`).join(""),c=e.map((a)=>`<tr>${a.map((n)=>`<td>${v(n)}</td>`).join("")}</tr>`).join("");return`<div class="cc-table-scroll" tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${s}</tr></thead><tbody>${c}</tbody></table></div>`}function O(t){let e=String(t??"").replace(/\r/g,"").split(`
`),s=[];for(let c=0;c<e.length;){let a=e[c];if(!a.trim()){c++;continue}if(a.match(/^\s*```([^\s]*)/)){let d=[];c++;while(c<e.length&&!/^\s*```/.test(e[c]))d.push(e[c]),c++;c++,s.push(`<pre class="cc-pre"><code>${o(d.join(`
`))}</code></pre>`);continue}let r=a.match(/^(#{1,4})\s+(.+)/);if(r){let d=Math.min(6,r[1].length+2);s.push(`<h${d} class="cc-md-h">${v(r[2])}</h${d}>`),c++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(a)){s.push("<hr>"),c++;continue}if(a.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[c+1]??"")){let d=Rt(a),l=[];c+=2;while(c<e.length&&e[c].includes("|")&&e[c].trim())l.push(Rt(e[c])),c++;s.push(it(d,l));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(a)){let d=/^\s*\d+\./.test(a),l=[];while(c<e.length&&(d?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[c])){let p=e[c].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(u,h)=>h.toLowerCase()==="x"?"✓ ":"○ ");l.push(`<li>${v(p)}</li>`),c++}s.push(`<${d?"ol":"ul"} class="cc-list">${l.join("")}</${d?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(a)){let d=[];while(c<e.length&&/^\s*>/.test(e[c]))d.push(e[c].replace(/^\s*>\s?/,"")),c++;s.push(`<blockquote class="cc-quote">${v(d.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let i=[a];c++;while(c<e.length&&e[c].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[c])&&!(e[c].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[c+1]??"")))i.push(e[c]),c++;s.push(`<p>${v(i.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return s.join("")}var tt=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],Lt=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),me=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function et(t,e=""){let s=String(t??"").replace(/\n+$/,""),c=e.toLowerCase(),a=c==="json"||c==="jsonc",n="",r=0;for(let d of s.matchAll(me)){let l=d.index??0;if(l>r)n+=o(s.slice(r,l));let p=d[0];if(p.startsWith("//")||p.startsWith("#")||p.startsWith("--"))n+=`<span class="tok-com">${o(p)}</span>`;else if(p[0]==='"'||p[0]==="'"||p[0]==="`")n+=`<span class="tok-str">${o(p)}</span>`;else if(/^\d/.test(p))n+=`<span class="tok-num">${o(p)}</span>`;else if(!a&&(Lt.has(p)||Lt.has(p.toUpperCase())&&c==="sql"))n+=`<span class="tok-kw">${o(p)}</span>`;else if(/^[A-Z][A-Za-z0-9_]*$/.test(p)&&!a)n+=`<span class="tok-type">${o(p)}</span>`;else n+=o(p);r=l+p.length}if(r<s.length)n+=o(s.slice(r));return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${o(e)}</span></div>`:""}<pre class="cc-code"><code>${n}</code></pre></div>`}function Ct(t,e){let s=t.split(/\s+/).filter(Boolean),c=[],a="";for(let n of s)if(!a)a=n.length>e?`${n.slice(0,e-1)}…`:n;else if(a.length+1+n.length<=e)a=`${a} ${n}`;else if(c.push(a),a=n.length>e?`${n.slice(0,e-1)}…`:n,c.length===2)break;if(a&&c.length<2)c.push(a);return c.length?c:[""]}function lt(t,e,s=[],c="LR",a=!1){if(!t.length)return'<div class="cc-empty">No nodes to draw.</div>';let n=new Map;for(let f of t)n.set(f.id,f);let r=e.filter((f)=>n.has(f.from)&&n.has(f.to)),i=new Map,d=new Map;for(let f of t)i.set(f.id,[]),d.set(f.id,0);for(let f of r){if(f.from===f.to)continue;i.get(f.from).push(f.to),d.set(f.to,(d.get(f.to)??0)+1)}let l=new Map,p=[];for(let f of t)if((d.get(f.id)??0)===0)l.set(f.id,0),p.push(f.id);if(!p.length)l.set(t[0].id,0),p.push(t[0].id);let u=new Set;while(p.length){let f=p.shift();if(u.has(f))continue;u.add(f);let b=l.get(f)??0;for(let y of i.get(f)??[]){let k=Math.min(t.length,Math.max(l.get(y)??0,b+1));if(l.set(y,k),d.set(y,(d.get(y)??1)-1),(d.get(y)??0)<=0&&!u.has(y))p.push(y)}}for(let f of t)if(!l.has(f.id))l.set(f.id,0);let h=new Map;for(let f of t){let b=l.get(f.id)??0,y=h.get(b)??[];y.push(f),h.set(b,y)}let m=Array.from(h.keys()).sort((f,b)=>f-b);for(let f of m)h.get(f).sort((b,y)=>(b.group??"").localeCompare(y.group??""));let g=192,x=76,S=c==="LR"?72:34,$=c==="LR"?28:60,N=34,z=Math.max(...m.map((f)=>h.get(f).length)),w=new Map,L=0,B=0;if(c==="LR"){let f=z*x+Math.max(0,z-1)*$;L=N*2+m.length*g+Math.max(0,m.length-1)*S,B=N*2+f+(s.length?26:0),m.forEach((b,y)=>{let k=h.get(b),j=k.length*x+Math.max(0,k.length-1)*$,E=N+(s.length?18:0)+(f-j)/2,R=N+y*(g+S);k.forEach((_,U)=>{w.set(_.id,{x:R,y:E+U*(x+$),w:g,h:x})})})}else{let f=z*g+Math.max(0,z-1)*S;L=N*2+f,B=N*2+m.length*x+Math.max(0,m.length-1)*$+(s.length?26:0),m.forEach((b,y)=>{let k=h.get(b),j=k.length*g+Math.max(0,k.length-1)*S,E=N+(f-j)/2,R=N+(s.length?18:0)+y*(x+$);k.forEach((_,U)=>{w.set(_.id,{x:E+U*(g+S),y:R,w:g,h:x})})})}let H=[];for(let f of s){let b=t.filter((R)=>R.group===f.id).map((R)=>w.get(R.id)).filter(Boolean);if(!b.length)continue;let y=Math.min(...b.map((R)=>R.x))-14,k=Math.min(...b.map((R)=>R.y))-24,j=Math.max(...b.map((R)=>R.x+R.w))+14,E=Math.max(...b.map((R)=>R.y+R.h))+14;H.push(`<g class="cc-svg-group"><rect x="${y}" y="${k}" width="${j-y}" height="${E-k}" rx="12" fill="#f3f5f1" stroke="#cfd8d1" stroke-dasharray="5 4"/><text x="${y+10}" y="${k+15}" font-size="10" font-weight="600" fill="#66706a">${o((f.kind?`${f.kind} · `:"")+f.name)}</text></g>`)}let M=[];for(let f of r){let b=w.get(f.from),y=w.get(f.to),k=f.kind==="copy"?"#2a78d6":f.kind==="control"?"#a66a1d":"#6c7a72",j=f.kind==="async"?' stroke-dasharray="5 4"':f.kind==="control"?' stroke-dasharray="2 3"':"",E,R,_;if(c==="LR"){let D=y.x>=b.x,q=D?b.x+b.w:b.x,K=b.y+b.h/2,Z=D?y.x:y.x+y.w,I=y.y+y.h/2,W=Math.max(28,Math.abs(Z-q)*0.45),at=D?q+W:q-W,rt=D?Z-W:Z+W;E=`M${q},${K} C${at},${K} ${rt},${I} ${Z},${I}`,R=(q+Z)/2,_=(K+I)/2-6}else{let D=y.y>=b.y,q=b.x+b.w/2,K=D?b.y+b.h:b.y,Z=y.x+y.w/2,I=D?y.y:y.y+y.h,W=Math.max(24,Math.abs(I-K)*0.45),at=D?K+W:K-W,rt=D?I-W:I+W;E=`M${q},${K} C${q},${at} ${Z},${rt} ${Z},${I}`,R=(q+Z)/2,_=(K+I)/2-4}let U=f.kind==="copy"?"url(#cc-arr-blue)":f.kind==="control"?"url(#cc-arr-warn)":"url(#cc-arr)";if(M.push(`<path d="${E}" fill="none" stroke="${k}" stroke-width="1.6"${j} marker-end="${U}"/>`),f.label){let D=Math.min(132,f.label.length*6.2+12);M.push(`<rect x="${R-D/2}" y="${_-10}" width="${D}" height="16" rx="4" fill="#ffffff" stroke="#e5e9e5"/><text x="${R}" y="${_+1}" text-anchor="middle" font-size="10" fill="#424e46">${o(f.label.length>20?`${f.label.slice(0,19)}…`:f.label)}</text>`)}}let C={good:{fill:"#ffffff",stroke:"#266b5c",badge:"#eaf3ee"},warn:{fill:"#fffdf9",stroke:"#c48428",badge:"#fcf4e6"},bad:{fill:"#fffafa",stroke:"#b23f2c",badge:"#fdf0ec"},store:{fill:"#f7fafc",stroke:"#2a78d6",badge:"#e8f1fb"},plain:{fill:"#ffffff",stroke:"#cfd8d1",badge:"#f0f3ef"}},T=[];for(let f of t){let b=w.get(f.id),y=C[f.tone??"plain"]??C.plain,k=f.shape==="round"?28:f.shape==="store"?14:10,j=Ct(f.label,22),E=f.sub?Ct(f.sub,27):[],R=a?` class="cc-arch-node" data-arch-node="${o(f.id)}" tabindex="0" role="button"`:"",_=f.badge?Math.min(82,f.badge.length*5.6+12):0,U=f.badge?`<rect x="${b.x+b.w-_-8}" y="${b.y+7}" width="${_}" height="15" rx="4" fill="${y.badge}"/><text x="${b.x+b.w-_/2-8}" y="${b.y+18}" text-anchor="middle" font-size="9" font-weight="600" fill="#424e46">${o(f.badge)}</text>`:"",D=f.badge?b.y+31:b.y+(E.length?26:41),q=j.map((I,W)=>`<tspan x="${b.x+12}" dy="${W===0?0:14}">${o(I)}</tspan>`).join(""),K=D+j.length*14+3,Z=E.length?`<text x="${b.x+12}" y="${K}" font-size="10.5" fill="#66706a">${E.map((I,W)=>`<tspan x="${b.x+12}" dy="${W===0?0:13}">${o(I)}</tspan>`).join("")}</text>`:"";T.push(`<g${R}><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${k}" fill="${y.fill}" stroke="${y.stroke}" stroke-width="1.5"/>${U}<text x="${b.x+12}" y="${D}" font-size="12" font-weight="600" fill="#1d2420">${q}</text>${Z}</g>`)}return`<svg class="cc-svg-graph" viewBox="0 0 ${Math.ceil(L)} ${Math.ceil(B)}" role="img" aria-label="Diagram"><defs><marker id="cc-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#6c7a72"/></marker><marker id="cc-arr-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#2a78d6"/></marker><marker id="cc-arr-warn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#a66a1d"/></marker></defs>${H.join("")}${M.join("")}${T.join("")}</svg>`}function Bt(t,e){let s=[];for(let c of t)if(s.push({...c,group:c.group??e}),c.nodes?.length)s.push(...Bt(c.nodes,c.group??e));return s}function pt(t,e){let s=Bt(t.nodes??[]),c=s.map((d)=>({id:d.id,label:d.name,sub:d.role,badge:d.status&&d.status!=="live"?d.status:d.medium?`${d.kind}·${d.medium}`:d.kind,tone:d.status==="retired"?"bad":d.status==="planned"?"warn":d.kind==="store"||d.kind==="log"?"store":"good",group:d.group,shape:d.kind==="actor"?"round":d.kind==="store"||d.kind==="log"?"store":"rect"})),a=(t.edges??[]).map((d)=>({from:d.from,to:d.to,label:d.label,kind:d.kind})),n=lt(c,a,t.groups??[],"LR",!0),r=e?s.find((d)=>d.id===e):null,i=r?`<div class="cc-arch-readout"><strong>${o(r.name)}</strong><span class="cc-pill">${o(r.kind)}</span><span>${o(r.role)}</span></div>`:'<div class="cc-arch-readout muted">Click any node to inspect its role and connections.</div>';return`<div class="cc-arch-wrap">${n}${i}</div>`}function he(t){let e=[],s=new Map,c=(g,x)=>{if(!e.includes(g))e.push(g);if(x)s.set(g,x)},a=[];for(let g of t.slice(1)){let x=g.trim();if(!x||x.startsWith("%%"))continue;let S=x.match(/^(?:participant|actor)\s+([A-Za-z0-9_-]+)(?:\s+as\s+(.+))?$/i);if(S){c(S[1],S[2]?.trim());continue}let $=x.match(/^([A-Za-z0-9_-]+)\s*(--?>>?|-x|--x)\s*([A-Za-z0-9_-]+)\s*:\s*(.*)$/);if($)c($[1]),c($[3]),a.push({from:$[1],to:$[3],text:$[4].trim(),dashed:$[2].startsWith("--")})}if(!e.length)return'<div class="cc-empty">Empty sequence diagram.</div>';let n=160,r=32,i=44,d=46,l=r*2+e.length*n,p=i+34+a.length*d+30,u=(g)=>r+e.indexOf(g)*n+n/2,h=e.map((g)=>{let x=u(g),S=s.get(g)??g;return`<rect x="${x-62}" y="14" width="124" height="32" rx="8" fill="#ffffff" stroke="#266b5c" stroke-width="1.5"/><text x="${x}" y="34" text-anchor="middle" font-size="12" font-weight="600" fill="#1d2420">${o(S)}</text><line x1="${x}" y1="46" x2="${x}" y2="${p-14}" stroke="#cfd8d1" stroke-dasharray="4 4"/>`}).join(""),m=a.map((g,x)=>{let S=i+34+x*d,$=u(g.from),N=u(g.to),z=g.dashed?' stroke-dasharray="5 4"':"",w=($+N)/2;return`<line x1="${$}" y1="${S}" x2="${N}" y2="${S}" stroke="#424e46" stroke-width="1.5"${z} marker-end="url(#cc-seq-arr)"/><text x="${w}" y="${S-7}" text-anchor="middle" font-size="11" fill="#1d2420">${o(g.text)}</text>`}).join("");return`<svg class="cc-svg-graph" viewBox="0 0 ${l} ${p}" role="img" aria-label="Sequence diagram"><defs><marker id="cc-seq-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#424e46"/></marker></defs>${h}${m}</svg>`}function dt(t){let e=t.trim(),s=[[/^([A-Za-z0-9_-]+)\(\((.+)\)\)$/,"round"],[/^([A-Za-z0-9_-]+)\[\[(.+)\]\]$/,"rect"],[/^([A-Za-z0-9_-]+)\[\((.+)\)\]$/,"store"],[/^([A-Za-z0-9_-]+)\((.+)\)$/,"round"],[/^([A-Za-z0-9_-]+)\{(.+)\}$/,"diamond"],[/^([A-Za-z0-9_-]+)\[(.+)\]$/,"rect"]];for(let[c,a]of s){let n=e.match(c);if(n)return{id:n[1],label:n[2].replace(/^["']|["']$/g,""),shape:a}}return{id:e.replace(/[^A-Za-z0-9_-]/g,"")}}function Et(t){let e=t.replace(/\r/g,"").split(`
`).map((l)=>l.trim()).filter((l)=>l&&!l.startsWith("%%"));if(!e.length)return'<div class="cc-empty">Empty diagram.</div>';if(/^sequenceDiagram\b/i.test(e[0]))return he(e);let s=e[0].match(/^(?:flowchart|graph)\s+(LR|RL|TB|TD)\b/i),c=s&&(s[1].toUpperCase()==="TB"||s[1].toUpperCase()==="TD")?"TB":"LR",a=new Map,n=[],r=[],i,d=(l)=>{if(!l.id)return;let p=a.get(l.id);if(!p)a.set(l.id,{id:l.id,label:l.label??l.id,shape:l.shape??"rect",tone:"good",group:i});else if(l.label){if(p.label=l.label,l.shape)p.shape=l.shape}};for(let l of e.slice(s?1:0)){let p=l.match(/^subgraph\s+([A-Za-z0-9_-]+)?\s*(?:\[(.+)\]|(.+))?$/i);if(p){let g=p[1]||`g${r.length}`,x=(p[2]||p[3]||g).replace(/^["']|["']$/g,"").trim();r.push({id:g,name:x}),i=g;continue}if(/^end$/i.test(l)){i=void 0;continue}if(/^(?:style|classDef|class|linkStyle|click)\b/i.test(l))continue;let u=/^(.+?)\s*(-->\|([^|]+)\||-\.->\|([^|]+)\||==>\|([^|]+)\||--\s+([^->]+?)\s+-->|-->|-\.->|==>)\s*(.+)$/,h=l.match(u);if(h){let g=dt(h[1]),x=dt(h[7]);d(g),d(x);let S=h[2],$=(h[3]??h[4]??h[5]??h[6]??"").trim()||void 0;n.push({from:g.id,to:x.id,label:$,kind:S.startsWith("-.")?"async":S.startsWith("==")?"control":"sync"});continue}let m=dt(l);if(m.id&&m.label)d(m)}return lt(Array.from(a.values()),n,r,c)}function Tt(t){let e=new Map,s=[],c=/rankdir\s*=\s*["']?LR/i.test(t)?"LR":"TB",a=(n,r)=>{let i=n.replace(/^["']|["']$/g,""),d=e.get(i);if(!d)e.set(i,{id:i,label:r??i,tone:"good"});else if(r)d.label=r};for(let n of t.split(/[;\n]/)){let r=n.trim();if(!r||/^(?:di)?graph\b|^\{|^\}|^rankdir|^node\s*\[|^edge\s*\[|^graph\s*\[/i.test(r))continue;let i=r.match(/^("[^"]+"|[A-Za-z0-9_.-]+)\s*(?:->|--)\s*("[^"]+"|[A-Za-z0-9_.-]+)(?:\s*\[([^\]]*)\])?/);if(i){a(i[1]),a(i[2]);let l=i[3]?.match(/label\s*=\s*"([^"]+)"/)?.[1];s.push({from:i[1].replace(/^["']|["']$/g,""),to:i[2].replace(/^["']|["']$/g,""),label:l,kind:"sync"});continue}let d=r.match(/^("[^"]+"|[A-Za-z0-9_.-]+)\s*\[([^\]]*)\]/);if(d){let l=d[2].match(/label\s*=\s*"([^"]+)"/)?.[1];a(d[1],l)}}return lt(Array.from(e.values()),s,[],c)}function xe(t){if("data"in t&&Array.isArray(t.data)){let u=t;return{chartType:u.chartType??"bar",data:(u.data??[]).map((h)=>({x:h.x,y:Number(h.y)||0,series:h.series})),xLabel:u.xLabel,yLabel:u.yLabel}}let e="spec"in t&&t.spec?t.spec:t,s=e.mark,c=typeof s==="string"?s:typeof s==="object"&&s?String(s.type??"bar"):"bar",a=c==="area"?"area":c==="line"?"line":"bar",n=e.encoding??{},r=String(n.x?.field??"x"),i=String(n.y?.field??"y"),d=n.color?.field?String(n.color.field):void 0,p=(e.data?.values??[]).map((u)=>({x:typeof u[r]==="number"?u[r]:String(u[r]??""),y:Number(u[i])||0,series:d?String(u[d]??""):void 0}));return{chartType:a,data:p,xLabel:typeof n.x?.title==="string"?n.x.title:void 0,yLabel:typeof n.y?.title==="string"?n.y.title:void 0}}function ut(t){let{chartType:e,data:s,xLabel:c,yLabel:a}=xe(t);if(!s.length)return'<div class="cc-empty">No chart data.</div>';let n=Array.from(new Set(s.map((M)=>M.series??"value"))),r=Array.from(new Set(s.map((M)=>String(M.x)))),i=Math.max(1,...s.map((M)=>M.y)),d=Math.pow(10,Math.floor(Math.log10(i)))/2,l=Math.ceil(i/d)*d,p=560,u=240,h=48,m=18,g=n.length>1?30:16,x=c?44:30,S=p-h-m,$=u-g-x,N=[];for(let M=0;M<=4;M++){let C=l*M/4,T=g+$-C/l*$;N.push(`<line x1="${h}" y1="${T}" x2="${p-m}" y2="${T}" stroke="#ecefe9"/><text x="${h-8}" y="${T+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(C)?C:C.toFixed(1)}</text>`)}let z=[],w=[],L=Math.max(1,Math.ceil(r.length/8));if(e==="bar"){let M=S/r.length,C=Math.min(M*0.72,64*n.length),T=Math.max(6,C/n.length-2);r.forEach((f,b)=>{let y=h+b*M+M/2;if(b%L===0){let k=f.length>12?`${f.slice(0,11)}…`:f;w.push(`<text x="${y}" y="${u-(c?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${o(k)}</text>`)}n.forEach((k,j)=>{let E=s.find((q)=>String(q.x)===f&&(q.series??"value")===k);if(!E)return;let R=Math.max(0,E.y)/l*$,_=y-C/2+j*(T+2),U=g+$-R,D=tt[j%tt.length];z.push(`<rect x="${_}" y="${U}" width="${T}" height="${R}" rx="3" fill="${D}"><title>${o(`${f}: ${E.y}`)}</title></rect>`)})})}else{let M=(C)=>r.length===1?h+S/2:h+C/(r.length-1)*S;r.forEach((C,T)=>{if(T%L===0||T===r.length-1){let f=C.length>12?`${C.slice(0,11)}…`:C;w.push(`<text x="${M(T)}" y="${u-(c?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${o(f)}</text>`)}}),n.forEach((C,T)=>{let f=tt[T%tt.length],b=r.map((k,j)=>{let E=s.find((R)=>String(R.x)===k&&(R.series??"value")===C);return E?{x:M(j),y:g+$-Math.max(0,E.y)/l*$,cat:k,val:E.y}:null}).filter((k)=>k!==null);if(!b.length)return;let y=b.map((k,j)=>`${j===0?"M":"L"}${k.x},${k.y}`).join(" ");if(e==="area"){let k=g+$,j=`${y} L${b[b.length-1].x},${k} L${b[0].x},${k} Z`;z.push(`<path d="${j}" fill="${f}" fill-opacity="0.14"/>`)}z.push(`<path d="${y}" fill="none" stroke="${f}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let k of b)z.push(`<circle cx="${k.x}" cy="${k.y}" r="3.2" fill="${f}"><title>${o(`${k.cat}: ${k.val}`)}</title></circle>`)})}let B=n.length>1?n.map((M,C)=>`<rect x="${h+C*110}" y="8" width="10" height="10" rx="2" fill="${tt[C%tt.length]}"/><text x="${h+C*110+14}" y="17" font-size="10.5" fill="#424e46">${o(M)}</text>`).join(""):"",H=(c?`<text x="${h+S/2}" y="${u-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${o(c)}</text>`:"")+(a?`<text x="12" y="${g+$/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${g+$/2})">${o(a)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${p} ${u}" role="img" aria-label="Chart">${B}${N.join("")}<line x1="${h}" y1="${g+$}" x2="${p-m}" y2="${g+$}" stroke="#cfd8d1"/>${z.join("")}${w.join("")}${H}</svg>`}function At(t){return`<div class="cc-compare-grid">${JSON.parse(t).options.map((c)=>{let a=c.code?et(c.code,c.language??""):"",n=c.points?.length?`<ul class="cc-compare-pts">${c.points.map((r)=>{let i=r.match(/^([+-])\s+/);return`<li class="${i?i[1]==="+"?"plus":"minus":""}">${o(i?r.slice(i[0].length):r)}</li>`}).join("")}</ul>`:"";return`<section class="cc-compare-card${c.recommended?" recommended":""}"><header><strong>${o(c.name)}</strong>${c.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${a}${n}</section>`}).join("")}</div>`}function zt(t){return`<div class="cc-prose">${O(t.text)}</div>`}function Ht(t,e,s){if("beats"in t){if(!t.beats.length)return"";let a=Math.min(Math.max(0,s),t.beats.length-1),n=t.beats[a],r=t.beats.map((l,p)=>`<button type="button" class="cc-step-btn${p===a?" on":p<a?" seen":""}" data-cc-step="${o(e)}" data-index="${p}" aria-current="${p===a?"step":"false"}"><span class="cc-step-n">${p+1}</span><span>${o(l.label)}</span></button>`).join(""),i=a>0?`<button type="button" class="cc-btn ghost" data-cc-step="${o(e)}" data-index="${a-1}">‹ Back</button>`:"<span></span>",d=a<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${o(e)}" data-index="${a+1}">Next: ${o(t.beats[a+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${o(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${r}</nav><div class="cc-step-body"><div class="cc-prose">${O(n.text)}</div></div><div class="cc-step-foot">${i}${d}</div></div>`}let c=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${o(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((a)=>`<blockquote class="cc-quote">${v(a)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${v(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${v(t.matters)}</p></div>${c}</div>`}function Nt(t){let e=o(t.tone??"plain"),s=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${o(t.title)}.</strong> `:"";return`<div class="cc-callout tone-${e}">${s}${v(t.text)}</div>`}function jt(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div><strong>${o(t.title||"Risk to weigh")}</strong><p>${v(t.text)}</p></div></div>`}function Dt(t){return`<div class="cc-compare-grid">${t.options.map((s)=>{let c=s.code?et(s.code,s.language??""):"",a=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((r)=>{let i=r.match(/^([+-])\s+/);return`<li class="${i?i[1]==="+"?"plus":"minus":""}">${v(i?r.slice(i[0].length):r)}</li>`}).join("")}</ul>`:"",n=s.consequence?`<p class="cc-compare-text">${v(s.consequence)}</p>`:"";return`<article class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${o(s.title)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${n}${c}${a}</article>`}).join("")}</div>`}function _t(t){return`<div class="cc-ba"><div class="cc-ba-side"><span class="cc-eyebrow">Before</span><div class="cc-prose">${O(t.before)}</div></div><span class="cc-ba-arrow" aria-hidden="true">→</span><div class="cc-ba-side after"><span class="cc-eyebrow">After</span><div class="cc-prose">${O(t.after)}</div></div></div>`}function Pt(t){return it(t.columns,t.rows)}function qt(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((c,a)=>{let n=c.label===t.recommended,r=n?'<span class="cc-rec">Recommended</span>':"",i=c.detail?`<span class="cc-opt-detail">${v(c.detail)}</span>`:"",d=c.cost?`<span class="cc-opt-cost">${v(c.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${n?" recommended":""}" data-cc-answer="${o(t.card)}" data-cc-label="${o(c.label)}" data-key-idx="${a+1}"><span class="cc-choice-top"><strong>${o(c.label)}</strong><kbd>${a+1}</kbd></span>${r}${i}${d}</button>`;return`<div class="cc-choice static${n?" recommended":""}"><span class="cc-choice-top"><strong>${o(c.label)}</strong></span>${r}${i}${d}</div>`}).join("")}</div>`}function It(t){let e=A(t.state);return`<p class="cc-status-line tone-${e}"><span class="cc-dot tone-${e}" aria-hidden="true"></span><strong>${o(t.state)}</strong><span>${v(t.text)}</span></p>`}function be(t,e){let c=2*Math.PI*20,a=e>0?t/e*c:0;return`<figure class="cc-ring" role="img" aria-label="${o(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${a.toFixed(1)} ${c.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function Wt(t,e,s,c,a){let n=A(t.state),r=Y(t.queued),i=Y(t.started),d=Y(t.finished),l=t.state.toLowerCase()==="working"||t.state.toLowerCase()==="running",p=i??r??e,u=d??(l?c:i??p),h=Math.max(e,Math.min(e+s,p)),m=Math.max(h,Math.min(e+s,u)),g=(h-e)/s*100,x=Math.max(2,(m-h)/s*100),S=Math.max(0,u-p),$=i!=null?J(S):"queued",N="";if(r!=null&&i!=null&&i>r){let b=Math.max(e,r),y=(b-e)/s*100,k=Math.max(1,(h-b)/s*100);N=`<span class="cc-task-qbar" style="left:${y.toFixed(2)}%;width:${k.toFixed(2)}%" title="Queued ${o(J(i-r))}"></span>`}let z=F(t.href),w=z?`<button type="button" class="cc-link cc-task-title" data-cc-open="${o(z)}">${o(t.title)}</button>`:`<span class="cc-task-title">${o(t.title)}</span>`,L=a?`<span class="cc-task-role">${o(t.role)}</span>`:"",B=t.dollars!=null?G(t.dollars):"—",H='<span class="cc-muted">—</span>';if(t.record){let b=F(t.record.url??t.record.href),y=t.record.kind?`<em class="cc-rec-kind">${o(t.record.kind)}</em>`:"";H=b?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${o(b)}">${y}<span>${o(t.record.title)}</span></button>`:`<span class="cc-task-rec">${y}<span>${o(t.record.title)}</span></span>`}let M=t.reason||t.progress,C=M?`<div class="cc-task-note tone-${n}">${o(M)}</div>`:"",T=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${o(t.id)}"><summary>${X(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((b)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${o(b.role)}</strong><span>${o(b.reason??b.status)}</span></li>`).join("")}</ul></details>`:"",f=i!=null?`${V(i)}–${d!=null?V(d):"now"}`:r!=null?`queued ${V(r)}`:"";return`<div class="cc-task-row" data-key="task-${o(t.id)}" data-state="${o(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${n}" aria-hidden="true"></span>
        ${w}
      </div>
      <div class="cc-task-sub">
        ${L}
        <span class="cc-state-pill tone-${n}">${o(t.state)}</span>
        <span class="cc-task-mobile-meta">${o($)} · ${o(B)}</span>
      </div>
      ${C}
      ${T}
    </div>
    <div class="cc-task-bar-col" title="${o(`${f} (${$})`)}">
      <div class="cc-task-track">
        ${N}
        <span class="cc-task-bar tone-${n}${l?" live":""}" style="left:${g.toFixed(2)}%;width:${x.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${o($)}</span>
    </div>
    <div class="cc-task-cost">${o(B)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${H}</div>
  </div>`}function Ft(t,e,s){if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let c=e.filter((w)=>A(w.state)==="good").length,a=e.filter((w)=>A(w.state)==="working").length,n=e.filter((w)=>A(w.state)==="warn").length,r=e.filter((w)=>A(w.state)==="bad").length,i=e.reduce((w,L)=>w+(L.dollars??0),0),d=[],l=[];for(let w of e){let L=Y(w.queued),B=Y(w.started),H=Y(w.finished);if(L!=null)d.push(L);if(B!=null)d.push(B);if(H!=null)l.push(H);else if(A(w.state)==="working")l.push(s);else if(B!=null)l.push(B)}let p=d.length?Math.min(...d):s-60000,u=l.length?Math.max(...l):s,h=Math.max(60000,u-p),m=p+h,g=[0,0.333,0.666,1].map((w,L)=>{let B=p+h*w,H=L===3&&a>0&&Math.abs(m-s)<5000?"now":V(B);return`<span>${o(H)}</span>`}),x=[`<span class="cc-stat"><strong>${o(G(i))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${o(J(m-p))}</strong><small>elapsed</small></span>`,a?`<span class="cc-stat tone-working"><strong>${a}</strong><small>working</small></span>`:"",n?`<span class="cc-stat tone-warn"><strong>${n}</strong><small>held</small></span>`:"",r?`<span class="cc-stat tone-bad"><strong>${r}</strong><small>failed</small></span>`:""].filter(Boolean).join(""),S=Array.from(new Set(e.map((w)=>w.role))),$=(t.groupByRole??!0)&&S.length>1,N=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${g.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,z;if($)z=S.map((w)=>{let L=e.filter((M)=>M.role===w),B=L.filter((M)=>A(M.state)==="good").length,H=L.map((M)=>Wt(M,p,h,s,!1)).join("");return`<div class="cc-swimlane" data-key="lane-${o(w)}"><div class="cc-swimlane-head"><strong>${o(w)}</strong><span>${B}/${L.length} done</span></div>${H}</div>`}).join("");else z=e.map((w)=>Wt(w,p,h,s,!0)).join("");return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${be(c,e.length)}<div class="cc-tasks-stats">${x}</div></div>
    ${N}
    <div class="cc-tasks-body">${z}</div>
  </div>`}function st(t,e,s){let c=`cc-card-${Q(e)}`;return t.push({slotName:c,card:s}),`<slot class="cc-card-slot" name="${c}" data-key="${c}"></slot>`}function we(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function ye(t){let e=[];if(typeof t.checks==="string"){let s={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[c,a]=s[t.checks]??["No CI","plain"];e.push(`<span class="cc-fact tone-${a}">${o(c)}</span>`)}else if(t.checks&&typeof t.checks==="object"){let s=Object.values(t.checks),c=s.filter((n)=>["success","passed","green","skipped","neutral"].includes(n)).length,a=c===s.length?"good":s.some((n)=>n==="failure"||n==="failed")?"bad":"warn";e.push(`<span class="cc-fact tone-${a}">${c}/${s.length} checks</span>`)}if(t.review){let s={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],none:["No review yet","plain"]},[c,a]=s[t.review]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${a}">${o(c)}</span>`)}if(t.staging_status||t.staging){let s=t.staging_status??t.staging,c=t.staging_tone??(/passed/i.test(s)?"good":/fail/i.test(s)?"bad":"warn");e.push(`<span class="cc-fact tone-${o(c)}">${o(s)}</span>`)}return e.length?`<div class="cc-facts">${e.join("")}</div>`:""}function Ot(t){return`<details class="cc-fold-inline" data-key="ask-${o(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${o(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function Ut(t){let e=t.card??t.id,s=t.options.map(we),c=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${v(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${v(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${O(t.body)}</div>`:"",a=t.facts?.length?`<div class="cc-facts">${t.facts.map((l)=>`<span class="cc-fact">${o(l.label)}: ${v(l.value)}</span>`).join("")}</div>`:"",n=t.answered?t.answered.error?`<p class="cc-error">${o(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${o(t.answered.label)}</strong>${t.answered.at?` · ${o(V(t.answered.at))}`:""}</p>`:"",r=Boolean(t.answered&&!t.answered.error),i=`<div class="cc-choices">${s.map((l,p)=>{let u=l.label===t.recommended;return`<button type="button" class="cc-choice${u?" recommended":""}" data-cc-answer="${o(e)}" data-cc-label="${o(l.label)}" data-key-idx="${p+1}"${r?" disabled":""}><span class="cc-choice-top"><strong>${o(l.label)}</strong><kbd>${p+1}</kbd></span>${u?'<span class="cc-rec">Recommended</span>':""}${l.detail?`<span class="cc-opt-detail">${v(l.detail)}</span>`:""}${l.cost?`<span class="cc-opt-cost">${v(l.cost)}</span>`:""}</button>`}).join("")}</div>`,d=t.href?P(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${o(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${d}</div>
    <h3 class="cc-card-title">${o(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${v(t.why)}</p>`:""}
    ${c}
    ${a}
    ${i}
    ${n}
    ${Ot(e)}
  </article>`}function gt(t){let e=t.card??t.id,s=t.options??["Approve","Hold"],c=t.lead?`<div class="cc-story-doc compact">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${v(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${v(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${v(t.lead.downstream)}</p></div>`:""}</div>`:"",a=Boolean(t.answered&&!t.answered.error),n=`<div class="cc-pr-picks">${s.map((l)=>{let p=l==="Approve",u=l==="Approve"?"<kbd>a</kbd>":l==="Hold"?"<kbd>h</kbd>":"";return`<button type="button" class="cc-btn${p?" primary":""}" data-cc-answer="${o(e)}" data-cc-label="${o(l)}"${t.head?` data-cc-head="${o(t.head)}"`:""}${a?" disabled":""}>${u}<span>${o(l)}</span></button>`}).join("")}${t.approve_plain?`<span class="cc-muted cc-approve-note">${o(t.approve_plain)}</span>`:""}</div>`,r=t.answered?t.answered.error?`<p class="cc-error">${o(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${o(t.answered.label)}</strong></p>`:"",i=t.key??t.id,d=t.url??t.href;return`<article class="cc-focus-card" data-key="pr-${o(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">Pull request · ${d?P(d,i):o(i)}</span>${t.head?`<code class="cc-head">${o(t.head.slice(0,7))}</code>`:""}</div>
    <h3 class="cc-card-title">${o(t.headline??t.title)}</h3>
    ${c}
    ${ye(t)}
    ${t.refused?`<p class="cc-error">${o(t.refused)}</p>`:""}
    ${n}
    ${r}
    ${Ot(e)}
  </article>`}function ft(t){let e=A(t.status),s=e==="bad"||e==="warn"?t.reason:e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:"",c=F(t.href??`#/item/${encodeURIComponent(t.id)}`),a=c?`<button type="button" class="cc-link cc-work-title" data-cc-open="${o(c)}"><span class="cc-dot tone-${e}"></span><span>${v(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${v(t.title)}</span></span>`,n=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${o(t.id)}"><summary>${X(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((i)=>`<li><span class="cc-dot tone-bad"></span><strong>${o(i.role)}</strong><span>${o(i.reason??i.status)}</span></li>`).join("")}</ul></details>`:"",r=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${o(t.id)}"><summary>Full brief</summary><div class="cc-prose">${O(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${o(t.id)}">
    <div class="cc-work-row-head">${a}<span class="cc-state-pill tone-${e}">${o(t.status)}</span></div>
    ${s?`<p class="cc-work-note tone-${e}">${o(s)}</p>`:""}
    ${n}
    ${r}
  </div>`}function Kt(t,e,s,c,a,n=null,r=0){let i=t.questions?.length?s.filter((x)=>t.questions.includes(x.id)||t.questions.includes(x.card??"")):s,d=t.prs?.length?c.filter((x)=>t.prs.includes(x.id)||t.prs.includes(x.key??"")):c.filter((x)=>x.waiting!==!1),l=[...i.map((x)=>({kind:"decision",data:x})),...d.map((x)=>({kind:"pr",data:x}))];if(!l.length)return'<p class="cc-empty">✓ Nothing here waits on you now.</p>';let p=Math.min(Math.max(0,a),l.length-1),u=l[p],h=`<div class="cc-waits-head" data-cc-waits-key="${o(e)}" data-cc-waits-len="${l.length}">
    <div class="cc-counter">
      <span>${p+1} of ${l.length}</span>
      <button type="button" class="cc-icon-btn" data-cc-wait="${o(e)}" data-index="${p-1}" aria-label="Previous card"${p===0?" disabled":""}>‹</button>
      <button type="button" class="cc-icon-btn" data-cc-wait="${o(e)}" data-index="${p+1}" aria-label="Next card"${p===l.length-1?" disabled":""}>›</button>
    </div>
    <button type="button" class="cc-link cc-subtle-link" data-cc-open="#/queue/all">Open ${l.length===1?"it":`these ${l.length}`} in queue ›</button>
  </div>`,m=l.length>1?`<details class="cc-fold-inline" data-key="wlist-${o(e)}"><summary>Every item waiting (${l.length})</summary><ol class="cc-waits-list">${l.map((x,S)=>`<li class="${S===p?"on":""}"><button type="button" data-cc-wait="${o(e)}" data-index="${S}"><span class="cc-pill">${x.kind==="decision"?"Decision":"PR"}</span><span>${o(x.data.title)}</span></button></li>`).join("")}</ol></details>`:"",g=n?st(n,`${e}:waits:${u.kind}:${u.data.id}:${r}`,u.kind==="decision"?{...u.data,kind:"decision",card:u.data.card??u.data.id,blockKind:"waits"}:{...u.data,kind:"pr",card:u.data.card??u.data.id,blockKind:"waits"}):u.kind==="decision"?Ut(u.data):gt(u.data);return`<div class="cc-waits">${h}${m}${g}</div>`}function Zt(t,e,s,c){let a=((t.prs?.length)?s.filter((u)=>t.prs.includes(u.id)||t.prs.includes(u.key??"")):s).filter((u)=>!u.answered||u.answered.error);if(!a.length)return'<p class="cc-empty">✓ Nothing here waits on your Approve now.</p>';let n=a.filter((u)=>u.waiting!==!1&&u.checks!=="fail"),r=c??new Set(n.map((u)=>u.card??u.id)),i=a.map((u)=>{let h=u.card??u.id,m=u.waiting!==!1,g=u.tone??A(u.status??(u.ready?"done":"working")),x=m&&r.has(h),S=u.href??u.url??`#/item/${encodeURIComponent(u.id)}`;return`<li class="cc-approve-row${m?"":" moving"}" data-key="ap-${o(h)}">
        <label>
          ${m?`<input type="checkbox" data-cc-pick="${o(e)}" data-cc-card="${o(h)}" data-cc-label="Approve"${x?" checked":""}>`:'<span class="cc-moving-mark" title="Needs nothing from you">↻</span>'}
          <span class="cc-approve-info">
            <strong>${o(u.headline??u.title)}</strong>
            <small><span class="cc-dot tone-${o(g)}"></span><span>${o(u.status??(u.ready?"Ready to land":"In flight"))} · ${o(m?u.approve_plain??"Approve queues for merge":"Needs nothing from you")}</span></small>
          </span>
        </label>
        ${P(S,"Review","cc-subtle-link")}
      </li>`}).join(""),d=a.filter((u)=>u.waiting!==!1&&r.has(u.card??u.id)).length,l=a.filter((u)=>u.waiting!==!1).length,p=d===l&&d>1?`Approve all ${d}`:`Approve ${d}`;return`<div class="cc-approve" data-cc-approve-block="${o(e)}">
    <ul class="cc-approve-list">${i}</ul>
    <div class="cc-approve-actions">
      <button type="button" class="cc-btn primary" data-cc-batch="${o(e)}"${d?"":" disabled"}>${o(p)}</button>
      <small>Each approval sends through the host with Undo, as the queue sends it.</small>
    </div>
  </div>`}function Gt(t,e,s,c,a,n=null){let r=t.items?.length?new Set(t.items):null,i=s.filter((g)=>!r||r.has(g.id)||Boolean(n&&g.card&&r.has(g.card))),d=c.filter((g)=>!r||r.has(g.id)||r.has(g.key??"")||Boolean(n&&g.card&&r.has(g.card))),l=n?i.map((g,x)=>st(n,`${e}:cards:decision:${g.id}:${x}`,{...g,kind:"decision",card:g.card??g.id,blockKind:"cards"})):i.map(Ut),p=n?d.map((g,x)=>st(n,`${e}:cards:pr:${g.id}:${x}`,{...g,kind:"pr",card:g.card??g.id,blockKind:"cards"})):d.map(gt),u=new Set([...s.map((g)=>g.id),...c.map((g)=>g.id)]),h=a.filter((g)=>!u.has(g.id)&&(!r||r.has(g.id))).map(ft),m=[...l,...p,...h];if(!m.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${m.join("")}</div>`}function Yt(t,e,s,c=null){let a=s.find((n)=>n.id===t.change||n.key===t.change);if(c){let n=a?{...a,kind:"pr",card:a.card??a.id,blockKind:"change"}:{kind:"pr",id:t.change,key:t.change,card:t.change,title:t.title??t.change,blockKind:"change"};return st(c,`${e}:change:${n.id}`,n)}if(!a)return`<p class="cc-empty">Change ${o(t.change)} is not in the live rows.</p>`;return gt(a)}function Vt(t,e){let s=t.items?.length?e.filter((c)=>t.items.includes(c.id)):e;if(!s.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${s.map(ft).join("")}</div>`}function Xt(t,e){if(t.steps?.length){let n=new Map(e.map((d)=>[d.id,d])),r=t.steps.map((d)=>{let l=d.items??d.orders??[],p=l.map((m)=>n.get(m)).filter((m)=>Boolean(m)),u=p.filter((m)=>A(m.status)==="good").length,h=p.some((m)=>A(m.status)==="bad");return{label:d.label,total:p.length||l.length,done:u,bad:h}}),i=r.findIndex((d)=>d.done<d.total);return`<ol class="cc-progress-steps">${r.map((d,l)=>{let p=d.total?Math.round(d.done/d.total*100):0;return`<li class="${d.done===d.total&&d.total>0?"done":d.bad?"bad":l===i?"now":""}"><i style="--done:${p}%"></i><strong>${o(d.label)}</strong><small>${d.done} of ${d.total}</small></li>`}).join("")}</ol>`}let s=t.items?.length?e.filter((n)=>t.items.includes(n.id)):e,c=s.filter((n)=>A(n.status)==="good").length,a=s.length?c/s.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${c} of ${s.length} done"><span style="width:${a.toFixed(1)}%"></span></div>
    <p class="cc-muted">${c} of ${s.length} done</p>
    <div class="cc-work-list">${s.map(ft).join("")}</div>
  </div>`}function Jt(t,e){let s=new Map(e.map((a)=>[a.id,a]));return`<ol class="cc-path">${t.steps.map((a)=>{let r=(a.items??a.orders??[]).map((u)=>s.get(u)??{id:u,title:u,status:"working"}),i=r.filter((u)=>A(u.status)==="good").length,d=r.length?Math.round(i/r.length*100):0,l=i===r.length&&r.length>0?"good":r.some((u)=>A(u.status)==="bad")?"bad":i>0?"warn":"plain",p=r.map((u)=>{let h=A(u.status),m=u.href??`#/item/${encodeURIComponent(u.id)}`;return`<li>${P(m,u.title)}<span class="cc-state-pill tone-${h}">${o(u.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${l}"><div class="cc-path-head"><strong>${o(a.label)}</strong><span>${i} of ${r.length} done</span><i style="--done:${d}%"></i></div><ul>${p}</ul></li>`}).join("")}</ol>`}function Qt(t,e){let s=t.prs?.length?e.filter((a)=>t.prs.includes(a.id)||t.prs.includes(a.key??"")):e;if(!s.length)return'<p class="cc-empty">No pull requests in this stack.</p>';return`<ol class="cc-stack">${s.map((a,n)=>{let r=a.tone??A(a.status??(a.ready?"good":"working")),i=a.href??a.url??`#/item/${encodeURIComponent(a.id)}`;return`<li class="tone-${o(r)}" data-key="st-${o(a.id)}"><span class="cc-stack-n">${n+1}</span><div class="cc-stack-info"><strong>${o(a.headline??a.title)}</strong><small>${o(a.status??(a.ready?"Ready to land":"In progress"))}</small></div>${P(i,"Review","cc-subtle-link")}</li>`}).join("")}</ol><p class="cc-muted cc-note">Bottom first: each change lands only after the one below it.</p>`}function te(t,e){let s=t.prs?.length?e.filter((r)=>t.prs.includes(r.id)||t.prs.includes(r.key??"")):e;if(!s.length)return'<p class="cc-empty">No staging status available.</p>';let c=(r)=>{let i=r.staging_status??r.staging??r.status??"Unknown",d=r.staging_tone??r.tone??A(i),l=r.staging_proof?P(r.staging_proof,"Staging proof ↗","cc-subtle-link"):"";return`<div class="cc-stage-tile tone-${o(d)}" data-key="stg-${o(r.id)}"><strong>${o(i)}</strong><span>${o(r.headline??r.title)}</span>${r.staging&&r.staging!==i?`<small>${o(r.staging)}</small>`:""}${l}</div>`},a=s.slice(0,8),n=s.slice(8);return`<div class="cc-staging-grid">${a.map(c).join("")}</div>${n.length?`<details class="cc-fold-inline"><summary>${n.length} more</summary><div class="cc-staging-grid">${n.map(c).join("")}</div></details>`:""}`}var $e={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},ve={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},ke={incident:"Incident",priority:"Priority",other:"Other",meta:"System improvements"};function se(t,e){let s=e.slice(0,t.limit??12);if(!s.length)return'<p class="cc-empty">No recent activity in this scope.</p>';return`<ol class="cc-timeline">${s.map((a,n)=>{let r=a.id??`${a.at}:${a.kind}:${n}`,i=$e[a.kind]??a.kind,d=F(a.href??a.url),l=d?P(d,a.text):v(a.text);return`<li data-key="mom-${o(r)}"><time>${o(V(a.at))}</time><p><strong>${o(i)}</strong>${a.detail?` <span class="cc-muted">${o(a.detail)}</span>`:""} ${l}</p></li>`}).join("")}</ol>`}function ne(t){if(!t)return'<p class="cc-empty">No metrics in this scope yet.</p>';let e=(t.landed_14d??[]).map((d)=>Number(d)||0),s=e.reduce((d,l)=>d+l,0),c=Math.max(1,...e),a=e.length>1?e.map((d,l)=>`${(l*(140/(e.length-1))).toFixed(1)},${(34-d/c*30).toFixed(1)}`).join(" "):"0,34 140,34",n=Number(t.done)||0,r=Number(t.total)||0,i=r>0?Math.round(n/r*100):0;return`<div class="cc-metrics">
    <div class="cc-metric-tile cc-spark">
      <svg viewBox="0 0 140 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="${a}"/></svg>
      <span>${s} landed in 14 days</span>
    </div>
    <div class="cc-metric-tile${t.decisions?" warn":""}"><strong>${o(t.decisions)}</strong><span>decisions waiting</span></div>
    <div class="cc-metric-tile${t.approvals?" warn":""}"><strong>${o(t.approvals)}</strong><span>PRs awaiting approval</span></div>
    <div class="cc-metric-tile${t.ready?" good":""}"><strong>${o(t.ready)}</strong><span>ready to land</span></div>
    <div class="cc-metric-tile cc-metric-done"><strong>${o(t.done)}<small>/${o(t.total)}</small></strong><span>done</span><i style="--done:${i}%"></i></div>
  </div>`}function ce(t){if(!t)return'<p class="cc-empty">No spend data in this scope yet.</p>';let s=[["Spent today",G(t.dollars)],["Upkeep share",t.meta_share==null?"—":`${Math.round(t.meta_share*100)}%`],["Per merged PR",t.per_merged_change==null?"—":G(t.per_merged_change)],["Per answered ask",t.per_answered_ask==null?"—":G(t.per_answered_ask)]].map(([n,r])=>`<div class="cc-fact-box"><dt>${o(n)}</dt><dd>${o(r)}</dd></div>`).join(""),c=(n,r)=>{let i=Object.entries(r??{}).filter(([,l])=>l>0).sort(([,l],[,p])=>p-l),d=i.length?i.map(([l,p])=>`<div class="cc-cost-row"><span>${o(l)}</span><strong>${o(G(p))}</strong></div>`).join(""):'<p class="cc-muted">None yet.</p>';return`<section class="cc-cost-col"><span class="cc-eyebrow">${o(n)}</span>${d}</section>`},a=Object.entries(t.ceilings??{}).map(([n,[r,i]])=>`<div class="cc-cost-row"><span>${o(ke[n]??n)}</span><strong>${o(G(r))} of ${o(G(i))}</strong></div>`).join("");return`<div class="cc-cost">
    <dl class="cc-facts-grid">${s}</dl>
    <div class="cc-cost-grid">
      ${c("By workstream",t.by?.lane)}
      ${c("By role",t.by?.role)}
      ${c("By model",t.by?.model)}
      ${a?`<section class="cc-cost-col"><span class="cc-eyebrow">Ceilings today</span>${a}</section>`:""}
    </div>
  </div>`}function ht(t,e){return t.map((s)=>{let c=s.his?"You":s.bot?`${s.author.replace(/\[bot\]$/,"")} (bot)`:s.author,a=s.his?" his":s.bot?" bot":"",n=s.url?` ${P(s.url,"on GitHub","cc-subtle-link")}`:"",r=ht(e.get(s.id)??[],e);return`<div class="cc-df-note${a}"><strong>${o(c)}</strong>${n}<div class="cc-prose">${O(s.body)}</div>${r}</div>`}).join("")}function Se(t,e,s,c){let a=e.filter((p)=>p.path===t.path&&!p.reply_to),n=new Map;for(let p of a)if(p.line!=null){let u=`${p.side??"RIGHT"}:${p.line}`,h=n.get(u)??[];h.push(p),n.set(u,h)}let r=a.filter((p)=>p.line==null),i=a.some((p)=>p.bot||p.his),d=ve[t.status??"modified"]??t.status??"",l=(t.hunks??[]).map((p)=>{let u=p.lines.map((h)=>{let m=[...h.new!=null?n.get(`RIGHT:${h.new}`)??[]:[],...h.old!=null?n.get(`LEFT:${h.old}`)??[]:[]],g=h.kind==="add"?"+":h.kind==="del"?"−":" ",x=m.length?`<tr class="cc-df-notes"><td colspan="3">${ht(m,s)}</td></tr>`:"";return`<tr class="cc-df-${o(h.kind)}"><td class="cc-df-n">${o(h.old??"")}</td><td class="cc-df-n">${o(h.new??"")}</td><td class="cc-df-t"><span aria-hidden="true">${g}</span>${o(h.text)}</td></tr>${x}`}).join("");return`<div class="cc-df-hunk">${p.why?`<p class="cc-df-why"><strong>Why:</strong> ${v(p.why)}</p>`:""}<div class="cc-df-sec">Line ${o(p.new)}${p.section?` · ${o(p.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${u}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${o(t.path)}"${c?" open":""}>
    <summary>
      <span class="cc-df-path">${d?`<em>${o(d)}</em> `:""}${o(t.path)}${t.was?` <small>from ${o(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${o(t.added)}</b> <b class="del">−${o(t.removed)}</b>${a.length?` <span class="cc-pill${i?" warn":""}">${X(a.length,"comment")}</span>`:""}</span>
    </summary>
    ${r.length?`<div class="cc-df-stale">${ht(r,s)}</div>`:""}
    ${l||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function ae(t,e){let s=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e.slice(0,3);if(!s.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return s.map((c)=>{let a=c.comments??[],n=new Map;for(let m of a){if(!m.reply_to)continue;let g=n.get(m.reply_to)??[];g.push(m),n.set(m.reply_to,g)}let r=c.files.reduce((m,g)=>m+(Number(g.added)||0),0),i=c.files.reduce((m,g)=>m+(Number(g.removed)||0),0),d=Number(c.more)||0,l=c.files.findIndex((m)=>a.some((g)=>g.path===m.path)),p=l>=0?l:0,u=`<div class="cc-df-head">${c.title?`<strong>${o(c.title)}</strong>`:""}<span>${X(c.files.length+d,"file")} changed</span><span class="cc-df-count"><b class="add">+${r}</b> <b class="del">−${i}</b></span></div>`,h=c.files.map((m,g)=>Se(m,a,n,g===p)).join("");return`<div class="cc-df" data-key="diff-${o(c.id)}">${u}${h}${d?`<p class="cc-muted">${X(d,"more file")} not shown.</p>`:""}</div>`}).join("")}var ee=96,mt=1200;function Me(t){let e=t.replace(/\s+/g," ").trim();if(e.length<=ee)return e;return`${e.slice(0,ee-1)}…`}function Re(t){if(t.length<=mt)return t;return`${t.slice(0,mt)}
… (${t.length-mt} more chars truncated)`}function Le(t){if(t<1000)return`${Math.round(t)}ms`;if(t<60000)return`${(t/1000).toFixed(1)}s`;return J(t)}function Ce(t){let e=t.at!=null?V(t.at):"",s=t.duration_ms!=null?Le(t.duration_ms):"";if(e&&s)return`${e} · ${s}`;return e||s}function Be(t,e){let s=t.run?e.find((a)=>a.id===t.run):e[0],c=t.result!=null||t.produced!=null||t.steps!=null||t.has_steps!=null||t.step_count!=null||t.dollars!=null||t.model!=null||t.tokens!=null||t.status!=null||t.role!=null;if(!s&&!c)return null;return{id:s?.id??t.run??t.id??"run",role:s?.role??t.role??"Run",title:s?.title,model:s?.model??t.model,host:s?.host??t.host,about:s?.about??t.about,attach:s?.attach??t.attach,status:s?.status??t.status??(t.result?"done":"working"),reason:s?.reason??t.reason,progress:s?.progress??t.progress,started:s?.started??t.started,finished:s?.finished??t.finished,dollars:s?.dollars??t.dollars,tokens:s?.tokens??t.tokens,result:s?.result??t.result,produced:s?.produced??t.produced,steps:s?.steps??t.steps,has_steps:s?.has_steps??t.has_steps,step_count:s?.step_count??t.step_count,href:s?.href}}function re(t,e,s,c,a){let n=Be(t,e);if(!n)return'<p class="cc-empty">Run details are not in the live rows.</p>';let r=A(n.status),i=Y(n.started),d=Y(n.finished),l=r==="working",p=i!=null&&(d!=null||l)?J((d??s)-i):null,u=n.result?`<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${o(n.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${O(n.result)}</div></details></section>`:`<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${r}"><span class="cc-dot tone-${r}"></span><strong>${o(n.status)}</strong>${n.progress||n.reason?`<span>${o(n.progress??n.reason)}</span>`:""}</p></section>`,h=n.produced?.length?`<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${n.produced.map((w,L)=>{let B=F(w.href),H=F(w.url),M=B??H,C=M?P(M,w.title):`<strong>${o(w.title)}</strong>`,T=H?ct(H):"",f=H&&(B||T&&T!==w.title)?P(H,T,"cc-subtle-link"):"",b=w.body?`<details class="cc-fold-inline" data-key="prod-${o(n.id)}-${L}"><summary>Read record</summary><div class="cc-prose">${O(w.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${o(n.id)}-${L}"><div class="cc-produced-head">${w.kind?`<span class="cc-pill">${o(w.kind)}</span>`:""}${C}${f}${w.path?`<code class="cc-path-code">${o(w.path)}</code>`:""}</div>${b}</div>`}).join("")}</div></section>`:"",m=c.get(n.id),g=m&&(m.status==="loaded"||m.steps.length>0)?m.steps:n.steps,x=Boolean(g?.length||m||n.has_steps===!0||n.step_count!=null&&n.step_count>0||a&&n.has_steps!==!1),S="";if(x){let w=m?.status==="loaded"||Boolean(n.steps?.length)?"1":m?.status==="loading"?"loading":"0",L=g?.length??(n.step_count!=null?Number(n.step_count)||0:void 0),B;if(m?.status==="error"&&!m.steps.length)B=`<p class="cc-error">${o(m.error??"Failed to load tool calls.")}</p>`;else if(m?.status==="loading"&&!m.steps.length)B='<p class="cc-muted">Loading tool calls…</p>';else if(g!=null)if(!g.length)B='<p class="cc-muted">No tool calls recorded.</p>';else{let M=g.map((f,b)=>{let y=f.ok!==!1,k=y?"ok":"error",j=Me(f.arg??""),E=Ce(f),R=`<span class="cc-dot tone-${y?"good":"bad"}" aria-hidden="true"></span><code class="cc-step-tool">${o(f.tool)}</code><span class="cc-step-arg">${o(j)}</span><span class="cc-step-status tone-${y?"good":"bad"}">${k}</span>${E?`<span class="cc-step-meta">${o(E)}</span>`:""}`,_=`rstep-${o(n.id)}-${o(f.id??String(b))}`;if(f.input||f.output){let U=f.input?`<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${o(f.input)}</code></pre></div>`:"",D=f.output?`<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${o(Re(f.output))}</code></pre></div>`:"";return`<li data-key="${_}"><details><summary>${R}</summary><div class="cc-step-io">${U}${D}</div></details></li>`}return`<li class="cc-step-plain" data-key="${_}">${R}</li>`}).join(""),C=m?.status==="loading"?'<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>':m?.next!=null?`<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${o(n.id)}" data-after="${o(m.next)}">Load more calls</button></div>`:"",T=m?.status==="error"?`<p class="cc-error">${o(m.error??"Failed to load more tool calls.")}</p>`:"";B=`<ol class="cc-run-steps">${M}</ol>${C}${T}`}else B='<p class="cc-muted">Open to load tool calls.</p>';let H=L!=null&&(g!=null||L>0)?` <span class="cc-pill">${X(L,"call")}</span>`:"";S=`<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${o(n.id)}" data-cc-steps-run="${o(n.id)}" data-cc-steps-loaded="${w}"><summary>What it did${H}</summary>${B}</details></section>`}let $=[];if(n.dollars!=null)$.push(["Spend",G(n.dollars)]);if(n.model)$.push(["Model",n.model]);if(p)$.push(["Duration",p]);if(n.host)$.push(["Host",n.host]);if(n.about)$.push(["For",n.about]);if(n.attach)$.push(["Attach",n.attach]);if(n.tokens)for(let[w,L]of Object.entries(n.tokens))$.push([`${w} tokens`,Number(L).toLocaleString("en-US")]);let N=$.length?`<section class="cc-run-section" data-run-section="facts"><span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${$.map(([w,L])=>`<div class="cc-fact-box"><dt>${o(w)}</dt><dd>${o(L)}</dd></div>`).join("")}</dl></section>`:"",z=n.title&&n.title!==t.title?n.title:"";return`<div class="cc-run" data-key="run-${o(n.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${r}">${o(n.status)}</span><strong>${o(n.role)}</strong>${z?`<span class="cc-muted">${o(z)}</span>`:""}</div>
    ${u}
    ${h}
    ${S}
    ${N}
  </div>`}function nt(t,e){return t.id??`${t.kind}-${e}-${Q(t.title??t.kind)}`}function wt(t,e,s){let c=s?t[s]:void 0,a=e?t[e]:void 0,n=t.all,r={};for(let i of[n,a,c]){if(!i)continue;if(i.tasks)r.tasks=i.tasks;if(i.decisions)r.decisions=i.decisions;if(i.prs)r.prs=i.prs;if(i.items)r.items=i.items;if(i.moments)r.moments=i.moments;if(i.metrics)r.metrics=i.metrics;if(i.cost)r.cost=i.cost;if(i.diffs)r.diffs=i.diffs;if(i.runs)r.runs=i.runs;if(i.at!=null)r.at=i.at}return r}function Ee(t){return`<section class="cc-glance tone-${o(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${o(t.tone)}" aria-hidden="true"></span><strong>${o(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${v(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${v(t.next)}</strong>${t.why?` <span>${v(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function xt(t,e,s,c){let[a,n=""]=t.split(":");switch(a){case"arch":return pt(JSON.parse(e),c);case"mermaid":return Et(e);case"dot":return Tt(e);case"chart":return ut(JSON.parse(e));case"compare":return At(e);case"code":return et(e,n);default:return`<p class="cc-error">Unknown visual kind: ${o(t)} (${o(s)})</p>`}}function Te(t,e,s){let c=(e.decisions??[]).find((a)=>a.card===s||a.id===s);if(c)return c;for(let a of Object.values(t)){let n=a.decisions?.find((r)=>r.card===s||r.id===s);if(n)return n}return}function Ae(t,e){for(let s of Object.values(t)){let c=s.prs?.find((a)=>a.id===e||a.key===e);if(c)return c}return}function ze(t,e,s,c){let a="scope"in t?t.scope:void 0,n=wt(c.rows,a,t.id);switch(t.kind){case"text":return zt(t);case"story":return Ht(t,e,c.storySteps.get(e)??0);case"callout":return Nt(t);case"risk":return jt(t);case"compare":return Dt(t);case"before_after":return _t(t);case"table":return Pt(t);case"options":{if(c.hostedCards){let r=t.card?Te(c.rows,n,t.card):void 0,i=r?{...r,kind:"decision",card:r.card??t.card??r.id,title:r.title||t.title||"",why:r.why??t.text,options:r.options.length?r.options:t.options,recommended:r.recommended??t.recommended,blockKind:"options"}:{kind:"decision",id:t.card??t.id??e,...t.card?{card:t.card}:{},title:t.title??"",...t.text?{why:t.text}:{},options:t.options,...t.recommended?{recommended:t.recommended}:{},blockKind:"options"};return st(c.hostedCards,`${e}:options:${i.id}:${s}`,i)}return qt(t)}case"status":return It(t);case"change":{let r=n.prs??[],i=c.hostedCards&&!r.some((d)=>d.id===t.change||d.key===t.change)?Ae(c.rows,t.change):void 0;return Yt(t,`${e}:${s}`,i?[...r,i]:r,c.hostedCards)}case"visual":{let r=t.caption?`<figcaption>${v(t.caption)}</figcaption>`:"",i=xt(t.visual,t.source,e,c.archSelected.get(e));return`<figure class="cc-visual" data-cc-visual="${o(t.visual)}" data-cc-visual-key="${o(e)}">${i}${r}</figure>`}case"diagram":{let r=t.caption?`<figcaption>${v(t.caption)}</figcaption>`:"",i;if(t.arch)i=pt(t.arch,c.archSelected.get(e));else{let d=t.diagram??t.source??"",l=t.format??(d.trim().startsWith("{")?"arch":d.trim().startsWith("digraph")||d.trim().startsWith("graph {")?"dot":"mermaid");i=xt(l,d,e,c.archSelected.get(e))}return`<figure class="cc-visual" data-cc-visual-key="${o(e)}">${i}${r}</figure>`}case"graph":{let r=t.format??(t.source.trim().startsWith("digraph")||t.source.trim().startsWith("graph {")?"dot":"mermaid"),i=t.caption?`<figcaption>${v(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="${o(r)}" data-cc-visual-key="${o(e)}">${xt(r,t.source,e)}${i}</figure>`}case"chart":{let r=t.caption?`<figcaption>${v(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${o(e)}">${ut(t)}${r}</figure>`}case"code":{let r=t.caption?`<figcaption>${v(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${et(t.source,t.language??"")}${r}</figure>`}case"diff":return ae(t,n.diffs??[]);case"tasks":{let r=t.items?.length?(n.tasks??[]).filter((i)=>t.items.includes(i.id)):n.tasks??[];return Ft(t,r,c.now)}case"waits":return Kt(t,e,n.decisions??[],n.prs??[],c.waitsIndex.get(e)??0,c.hostedCards,s);case"approve":return Zt(t,e,n.prs??[],c.approvePicks.get(e));case"cards":return Gt(t,`${e}:${s}`,n.decisions??[],n.prs??[],n.items??[],c.hostedCards);case"live":return Vt(t,n.items??[]);case"progress":return Xt(t,n.items??[]);case"stack":return Qt(t,n.prs??[]);case"staging":return te(t,n.prs??[]);case"path":return Jt(t,n.items??[]);case"timeline":return se(t,n.moments??[]);case"metrics":return ne(n.metrics);case"cost":return ce(n.cost);case"run":return re(t,n.runs??[],c.now,c.runSteps,c.hasStepsLoader);case"custom":{let r=Number(t.height)||260;return`<div class="cc-custom-host" data-key="custom-host-${o(e)}" data-preserve data-cc-custom-key="${o(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${o(t.title||"Custom interactive view")}" style="height:${r}px" data-cc-frame="${o(e)}"></iframe></div>`}default:return""}}function bt(t,e,s,c,a=!1){let n=ze(t,e,s,c),r=o(t.kind);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${r}" data-key="${o(e)}" data-cc-block="${r}">${n}</section>`;if(c.hostedCards&&(t.kind==="options"||t.kind==="change")){if(a)return`<div class="cc-tab-inner cc-hosted-card" data-key="${o(e)}" data-cc-block="${r}">${n}</div>`;return`<section class="cc-block kind-${r} cc-hosted-card" data-key="${o(e)}" data-cc-block="${r}">${n}</section>`}let i=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,d=!a&&t.title?`<h2 class="cc-block-title">${o(t.title)}</h2>`:"",l=!a&&i?`<p class="cc-block-intro">${v(t.text)}</p>`:"",p=`${d}${l}${n}`;if(a)return`<div class="cc-tab-inner" data-key="${o(e)}" data-cc-block="${r}">${p}</div>`;return`<section class="cc-block kind-${r}" data-key="${o(e)}" data-cc-block="${r}">${p}</section>`}function oe(t,e){let s=[],c=new Set;for(let a=0;a<t.blocks.length;a++){let n=t.blocks[a],r=nt(n,a);if(n.group){if(c.has(n.group))continue;c.add(n.group);let i=n.group,d=t.blocks.map((m,g)=>({b:m,idx:g,key:nt(m,g)})).filter((m)=>m.b.group===i),l=`grp-${Q(i)}`,p=Math.min(e.groupTabs.get(l)??0,d.length-1),u=d[p],h=d.map((m,g)=>{let x=m.b.title||m.b.kind.replace(/_/g," ");return`<button type="button" role="tab" aria-selected="${g===p}" class="cc-tab${g===p?" on":""}" data-cc-tab="${o(l)}" data-index="${g}">${o(x)}</button>`}).join("");s.push(`<section class="cc-block cc-tabs" data-key="${o(l)}" data-cc-group-key="${o(l)}" data-cc-group-len="${d.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${o(i)}</h2><div class="cc-tablist" role="tablist">${h}</div></div><div class="cc-tabpanel" role="tabpanel">${bt(u.b,u.key,u.idx,e,!0)}</div></section>`);continue}if(n.fold){let i=n.title||n.kind.replace(/_/g," "),d=n.text&&n.kind!=="text"&&n.kind!=="callout"&&n.kind!=="risk"&&n.kind!=="status"?`<span>${o(n.text)}</span>`:"";s.push(`<details class="cc-block cc-fold" data-key="fold-${o(r)}"><summary><strong>${o(i)}</strong>${d}</summary><div class="cc-fold-body">${bt(n,r,a,e,!0)}</div></details>`);continue}s.push(bt(n,r,a,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${e.headless?"":`<h1 class="cc-page-title">${o(t.title)}</h1>`}
      ${t.summary?`<p class="cc-page-summary">${v(t.summary)}</p>`:""}
    </header>
    ${t.glance?Ee(t.glance):""}
    <div class="cc-blocks">${s.join("")}</div>
  </article>`}class yt extends HTMLElement{#e;#l;#s=null;#c={};#u=null;#g=null;#f=null;#m=null;#a=new Map;#h=new Map;#r=new Map;#y=new Map;#$=new Map;#o=new Map;#p=new Map;#i=new Map;#d=new Map;#x=new Map;#b;constructor(){super();this.#e=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=Mt,this.#l=document.createElement("div"),this.#l.className="cc-mount",this.#e.append(t,this.#l),this.#e.addEventListener("click",(e)=>this.#C(e)),this.#e.addEventListener("change",(e)=>this.#B(e)),this.#e.addEventListener("input",(e)=>this.#E(e)),this.#e.addEventListener("submit",(e)=>this.#A(e)),this.#e.addEventListener("toggle",(e)=>this.#T(e),!0),this.addEventListener("keydown",(e)=>this.#z(e)),this.#b=(e)=>this.#L(e)}static observedAttributes=["headless"];attributeChangedCallback(){if(this.#s)this.#t()}connectedCallback(){if(window.addEventListener("message",this.#b),this.#s)this.#t()}disconnectedCallback(){window.removeEventListener("message",this.#b)}get doc(){return this.#s}set doc(t){this.#s=t,this.#t()}get rows(){return this.#c}set rows(t){this.#c={...t},this.#t()}get now(){return this.#u}set now(t){if(this.#u=t,this.#s)this.#t()}get cardRenderer(){return this.#g}set cardRenderer(t){if(this.#g=t,this.#w(),this.#s)this.#t()}get visualRenderer(){return this.#f}set visualRenderer(t){if(this.#f=t,this.#s)this.#t()}get loadSteps(){return this.#m}set loadSteps(t){if(this.#m=t,this.#o.clear(),this.#p.clear(),this.#s)this.#t()}updateRows(t,e){if(typeof t==="string")this.#c={...this.#c,[t]:{...this.#c[t]??{},...e??{}}};else{let s={...this.#c};for(let[c,a]of Object.entries(t))s[c]={...s[c]??{},...a};this.#c=s}this.#t()}completeResponse(t,e){let s=this.#x.get(t);if(!s)return;if(e.done||e.error)this.#x.delete(t);this.#i.get(s)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#n(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#t(){if(!this.#s){this.#w(),this.#l.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t=this.#g?[]:null,e={rows:this.#c,now:this.#u??Date.now(),storySteps:this.#a,groupTabs:this.#h,waitsIndex:this.#r,approvePicks:this.#y,archSelected:this.#$,runSteps:this.#o,hasStepsLoader:this.#m!==null,hostedCards:t,headless:this.hasAttribute("headless")},s=oe(this.#s,e);if(vt(this.#l,s),this.#S(t),this.#R(),this.#f)this.#M();this.dataset.ccState="ready"}#w(){for(let t of this.#d.values())t.el.remove();this.#d.clear()}#S(t){let e=this.#g;if(!e||!t){this.#w();return}let s=new Set(t.map((c)=>c.slotName));for(let[c,a]of this.#d)if(!s.has(c))a.el.remove(),this.#d.delete(c);for(let{slotName:c,card:a}of t){let n=JSON.stringify(a),r=this.#d.get(c);if(r&&r.digest===n&&r.renderer===e)continue;let i=r?.el??document.createElement("div");if(i.className="cc-card-host",i.slot=c,i.dataset.ccCardHost=a.card??a.id,!r)this.appendChild(i);i.replaceChildren(),this.#d.set(c,{el:i,digest:n,renderer:e}),e(a,i)}}#M(){let t=this.#f;if(!t||!this.#s)return;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind!=="visual")continue;let c=nt(s,e),a=this.#e.querySelector(`[data-cc-visual-key="${CSS.escape(c)}"]`);if(a)t(a,s.visual,s.source)}}#R(){if(!this.#s)return;let t=new Map;for(let e=0;e<this.#s.blocks.length;e++){let s=this.#s.blocks[e];if(s.kind==="custom")t.set(nt(s,e),s)}for(let[e]of this.#i)if(!t.has(e))this.#i.delete(e);for(let[e,s]of t){let c=this.#e.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!c)continue;let a=Q(`${s.html??""}
${s.css??""}
${s.code??""}`),n=this.#i.get(e);if(!n||n.iframe!==c||n.digest!==a){let r={iframe:c,block:s,key:e,digest:a,ready:!1};this.#i.set(e,r),c.dataset.kitState="loading",c.srcdoc=St(e,s)}else if(n.block=s,n.ready)this.#v(n)}}#v(t){let e=t.block.scope??"all",s=wt(this.#c,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:s,now:this.#u??Date.now()},"*")}#L(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,s=typeof e.id==="string"?e.id:"",c=this.#i.get(s);if(!c||t.source!==c.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":c.ready=!0,this.#v(c);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let a=Number(c.block.height)||80;c.iframe.style.height=`${Math.max(a,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")c.iframe.dataset.kitState=e.state;if(typeof e.error==="string")c.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")c.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let a=Number(c.block.height)||80;c.iframe.style.height=`${Math.max(a,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")c.iframe.dataset.kitError=c.iframe.dataset.kitError?`${c.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#n("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":if(Array.isArray(e.picks)&&e.picks.length)this.#n("cc-answers",{picks:e.picks,fromCustom:!0});break;case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#n("cc-ask",{text:e.text,about:e.about,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string"){let a=F(e.route);if(a)this.#n("cc-open",{route:a,fromCustom:!0})}break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#x.set(e.requestId,s),this.#n("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#C(t){let e=t.target;if(!(e instanceof Element))return;let s=e.closest("[data-cc-open]");if(s?.dataset.ccOpen){t.preventDefault(),this.#n("cc-open",{route:s.dataset.ccOpen});return}let c=e.closest("[data-cc-answer]");if(c&&!c.disabled&&c.dataset.ccAnswer&&c.dataset.ccLabel){this.#n("cc-answer",{card:c.dataset.ccAnswer,label:c.dataset.ccLabel,...c.dataset.ccHead?{head:c.dataset.ccHead}:{}});return}let a=e.closest("[data-cc-batch]");if(a&&!a.disabled&&a.dataset.ccBatch){let p=a.dataset.ccBatch,h=Array.from(this.#e.querySelectorAll(`input[data-cc-pick="${CSS.escape(p)}"]:checked:not(:disabled)`)).map((m)=>({card:m.dataset.ccCard??"",label:m.dataset.ccLabel??"Approve"})).filter((m)=>m.card);if(h.length)this.#n("cc-answers",{picks:h});return}let n=e.closest("[data-cc-step]");if(n?.dataset.ccStep&&n.dataset.index!=null){this.#a.set(n.dataset.ccStep,Number(n.dataset.index)),this.#t();return}let r=e.closest("[data-cc-tab]");if(r?.dataset.ccTab&&r.dataset.index!=null){this.#h.set(r.dataset.ccTab,Number(r.dataset.index)),this.#t();return}let i=e.closest("[data-cc-wait]");if(i&&!i.disabled&&i.dataset.ccWait&&i.dataset.index!=null){this.#r.set(i.dataset.ccWait,Number(i.dataset.index)),this.#t();return}let d=e.closest("[data-cc-more-steps]");if(d?.dataset.ccMoreSteps&&d.dataset.after!=null){this.#k(d.dataset.ccMoreSteps,Number(d.dataset.after));return}let l=e.closest("[data-arch-node]");if(l){let p=l.closest("[data-cc-visual-key]"),u=l.getAttribute("data-arch-node");if(p?.dataset.ccVisualKey&&u)this.#$.set(p.dataset.ccVisualKey,u),this.#t()}}#B(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e instanceof HTMLInputElement&&e.dataset.ccPick){let s=e.dataset.ccPick,c=Array.from(this.#e.querySelectorAll(`input[data-cc-pick="${CSS.escape(s)}"]`)),a=new Set;for(let r of c)if(r.checked&&r.dataset.ccCard)a.add(r.dataset.ccCard);this.#y.set(s,a);let n=this.#e.querySelector(`button[data-cc-batch="${CSS.escape(s)}"]`);if(n)n.disabled=a.size===0,n.textContent=a.size===c.length&&a.size>1?`Approve all ${a.size}`:`Approve ${a.size}`;return}if(e.name){let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}}#E(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||e.dataset.ccPick||!e.name)return;let s=e.closest("[data-cc-block]");this.#n("cc-input",{name:e.name,value:e.value,blockId:s?.dataset.key})}#T(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;let s=e.dataset.ccStepsRun;if(e.open&&s&&e.dataset.ccStepsLoaded==="0")this.#k(s)}#k(t,e){let s=this.#o.get(t);if(e==null&&s&&(s.status==="loading"||s.status==="loaded"))return;this.#n("cc-load-steps",e==null?{runId:t}:{runId:t,after:e});let c=this.#m;if(!c)return;let a=e!=null&&s?s.steps:[],n=(this.#p.get(t)??0)+1;this.#p.set(t,n),this.#o.set(t,{status:"loading",steps:a}),this.#t(),Promise.resolve().then(()=>c(t,e)).then((r)=>{if(this.#p.get(t)!==n)return;let i=Array.isArray(r)?{steps:r}:r;this.#o.set(t,{status:"loaded",steps:[...a,...i.steps],next:i.next}),this.#t()}).catch((r)=>{if(this.#p.get(t)!==n)return;let i=r instanceof Error?r.message:String(r);this.#o.set(t,{status:"error",steps:a,error:i}),this.#t()})}#A(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let s=e.querySelector("textarea, input[type='text']"),c=s?.value.trim()??"";if(!c)return;if(this.#n("cc-ask",{text:c,about:e.dataset.ccAsk}),s)s.value=""}#z(t){if(t.metaKey||t.ctrlKey||t.altKey)return;if(t.composedPath().some((s)=>s instanceof HTMLInputElement||s instanceof HTMLTextAreaElement||s instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let s=this.#e.querySelector("[data-cc-waits-key]");if(s?.dataset.ccWaitsKey){let a=s.dataset.ccWaitsKey,n=Number(s.dataset.ccWaitsLen??0),r=this.#r.get(a)??0;if(r<n-1)t.preventDefault(),this.#r.set(a,r+1),this.#t();return}let c=this.#e.querySelector("[data-cc-story-key]");if(c?.dataset.ccStoryKey){let a=c.dataset.ccStoryKey,n=Number(c.dataset.ccStoryLen??0),r=this.#a.get(a)??0;if(r<n-1)t.preventDefault(),this.#a.set(a,r+1),this.#t()}return}if(t.key==="k"||t.key==="ArrowLeft"){let s=this.#e.querySelector("[data-cc-waits-key]");if(s?.dataset.ccWaitsKey){let a=s.dataset.ccWaitsKey,n=this.#r.get(a)??0;if(n>0)t.preventDefault(),this.#r.set(a,n-1),this.#t();return}let c=this.#e.querySelector("[data-cc-story-key]");if(c?.dataset.ccStoryKey){let a=c.dataset.ccStoryKey,n=this.#a.get(a)??0;if(n>0)t.preventDefault(),this.#a.set(a,n-1),this.#t()}return}if(t.key==="["||t.key==="]"){let s=this.#e.querySelector("[data-cc-group-key]");if(s?.dataset.ccGroupKey){let c=s.dataset.ccGroupKey,a=Number(s.dataset.ccGroupLen??0);if(a>1){t.preventDefault();let r=((this.#h.get(c)??0)+(t.key==="]"?1:-1)+a)%a;this.#h.set(c,r),this.#t()}}return}if(/^[1-9]$/.test(t.key)){let s=this.#e.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(s)t.preventDefault(),s.click();return}if(t.key==="a"||t.key==="h"){let s=t.key==="a"?"Approve":"Hold",c=this.#e.querySelector(`button[data-cc-answer][data-cc-label="${s}"]:not(:disabled)`);if(c)t.preventDefault(),c.click()}}}function ie(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,yt)}ie();export{ie as defineCcPage,yt as CcPage};
