var re={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},oe=/(^|\.)slack\.com$/i;function a(t){return String(t??"").replace(/[&<>"']/g,(e)=>re[e])}function X(t,e,n=`${e}s`){return`${t} ${t===1?e:n}`}function K(t){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t??0)}function Z(t){if(t==null)return null;if(typeof t==="string"){let e=Date.parse(t);return Number.isNaN(e)?null:e}if(!Number.isFinite(t))return null;return t<1000000000000?t*1000:t}function Y(t){let e=Z(t);if(e==null)return"";return new Date(e).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit",timeZone:"America/Los_Angeles"})}function J(t){let e=Math.max(0,Math.round(t/1000));if(e<60)return`${e}s`;let n=Math.floor(e/60),s=e%60;if(n<60)return s?`${n}m ${s}s`:`${n}m`;let c=Math.floor(n/60),r=n%60;return r?`${c}h ${r}m`:`${c}h`}function G(t){if(!t)return null;if(t.startsWith("#/"))return t;try{let e=new URL(t);if(e.protocol==="https:"&&!oe.test(e.hostname))return e.href}catch{return null}return null}function et(t){let e=2166136261;for(let n=0;n<t.length;n++)e=Math.imul(e^t.charCodeAt(n),16777619);return`k${(e>>>0).toString(36)}`}function E(t){let e=t.toLowerCase();if(e==="done"||e==="merged"||e==="live"||e==="good"||e==="passed")return"good";if(e==="failed"||e==="bad"||e==="blocked"||e==="error")return"bad";if(e==="held"||e==="waiting"||e==="waiting on you"||e==="warn"||e.startsWith("looks again"))return"warn";if(e==="working"||e==="running")return"working";return"plain"}function at(t){if(t.nodeType!==1)return null;let e=t;return e.getAttribute("data-key")||e.id||null}function bt(t,e){let n=Array.from(t.childNodes),s=new Map;for(let o of n){let i=at(o);if(i)s.set(i,o)}let c=new Set,r=t.firstChild;for(let o of Array.from(e.childNodes)){let i=at(o),d=i?s.get(i)??null:r,p=d!==null&&!c.has(d)&&d.nodeType===o.nodeType&&d.nodeName===o.nodeName&&(Boolean(i)||!at(d))?d:o.cloneNode(!0);if(p!==r)t.insertBefore(p,r);if(c.add(p),p.nodeType===3){if(p.textContent!==o.textContent)p.textContent=o.textContent}else if(p.nodeType===1){let g=p,f=o,u=g.tagName==="DETAILS",h=g.tagName==="INPUT"||g.tagName==="TEXTAREA";for(let b of Array.from(g.attributes)){if(u&&b.name==="open")continue;if(h&&(b.name==="value"||b.name==="checked"))continue;if(!f.hasAttribute(b.name))g.removeAttribute(b.name)}for(let b of Array.from(f.attributes)){if(u&&b.name==="open")continue;if(h&&(b.name==="value"||b.name==="checked"))continue;if(g.getAttribute(b.name)!==b.value)g.setAttribute(b.name,b.value)}if(!g.hasAttribute("data-preserve")&&!h)bt(g,f)}r=p.nextSibling}for(let o of n)if(!c.has(o))o.remove()}function vt(t,e){let n=document.createElement("template");n.innerHTML=e,bt(t,n.content)}var ie=`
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
`.trim();function $t(t){return t.replace(/<\/script/gi,"<\\/script")}function de(t){return`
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
`.trim()}function yt(t,e){let n=`${ie}
${e.css??""}`,s=e.html??'<div id="app" data-kit-component="custom"></div>',c=e.code?`<script>${$t(e.code)}</script>`:"";return`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${n}</style></head><body>${s}<script>${$t(de(t))}</script>${c}</body></html>`}var wt=`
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
h1, h2, h3, h4, p, figure, dl, dd, ul, ol { margin: 0; }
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
.cc-fact-box { padding: 11px 13px; border: 1px solid var(--cc-line); border-radius: 10px; background: var(--cc-panel); }
.cc-fact-box dt { font-size: 11px; color: var(--cc-muted); }
.cc-fact-box dd { margin-top: 2px; font-size: 16px; font-weight: 600; font-variant-numeric: tabular-nums; }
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

.cc-run { display: grid; gap: 16px; }
.cc-run-top { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.cc-run-section { display: grid; gap: 8px; }
.cc-produced-list { display: grid; gap: 8px; }
.cc-produced-row { padding: 10px 12px; border: 1px solid var(--cc-line); border-radius: 10px; background: #fdfefd; }
.cc-produced-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.cc-path-code { font-size: 11px; }
.cc-run-steps { list-style: none; padding: 0; display: grid; gap: 4px; font-size: 12px; }
.cc-run-steps summary, .cc-step-plain { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; padding: 5px 8px; border-radius: 6px; background: var(--cc-panel); }
.cc-step-tool { font-weight: 600; background: #e8ede7; }
.cc-step-arg { color: var(--cc-ink-2); overflow-wrap: anywhere; flex: 1; min-width: 0; }
.cc-step-meta { color: var(--cc-muted); font-variant-numeric: tabular-nums; margin-left: auto; }
.cc-step-io { display: grid; gap: 6px; padding: 8px 0 4px 16px; }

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
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
`.trim();var le=/https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;function kt(t){let e=t.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);if(e)return`${e[1]}#${e[2]}`;let n=t.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);if(n)return`commit ${n[1]}`;try{return new URL(t).hostname}catch{return t}}function D(t,e,n=""){let s=G(t);if(!s)return`<span${n?` class="${a(n)}"`:""}>${a(e)}</span>`;return`<button type="button" class="cc-link${n?` ${a(n)}`:""}" data-cc-open="${a(s)}">${a(e)}</button>`}function $(t){let e=[],n=(c)=>{return e.push(c),`\x00${e.length-1}\x00`},s=String(t??"").replace(/`([^`\n]+)`/g,(c,r)=>n(`<code>${a(r)}</code>`)).replace(/\{([^{}|\s]+)\|([^{}]+)\}/g,(c,r,o)=>{let i=r.startsWith("https://")||r.startsWith("#/")?r:`#/item/${encodeURIComponent(r)}`;return n(D(i,o))}).replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g,(c,r,o)=>n(D(r,o))).replace(/<(https?:\/\/[^|>\s]+)>/g,(c,r)=>n(D(r,kt(r)))).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(c,r,o)=>n(D(o,r))).replace(le,(c)=>n(D(c,kt(c))));return s=a(s).replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<strong>$2</strong>").replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>").replace(/~~([^~]+)~~/g,"<s>$1</s>"),s.replace(/\u0000(\d+)\u0000/g,(c,r)=>e[Number(r)]??"")}function Mt(t){return t.trim().replace(/^\||\|$/g,"").split("|").map((e)=>e.trim())}function rt(t,e){let n=t.map((c)=>`<th scope="col">${$(c)}</th>`).join(""),s=e.map((c)=>`<tr>${c.map((r)=>`<td>${$(r)}</td>`).join("")}</tr>`).join("");return`<div class="cc-table-scroll" tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${n}</tr></thead><tbody>${s}</tbody></table></div>`}function F(t){let e=String(t??"").replace(/\r/g,"").split(`
`),n=[];for(let s=0;s<e.length;){let c=e[s];if(!c.trim()){s++;continue}if(c.match(/^\s*```([^\s]*)/)){let d=[];s++;while(s<e.length&&!/^\s*```/.test(e[s]))d.push(e[s]),s++;s++,n.push(`<pre class="cc-pre"><code>${a(d.join(`
`))}</code></pre>`);continue}let o=c.match(/^(#{1,4})\s+(.+)/);if(o){let d=Math.min(6,o[1].length+2);n.push(`<h${d} class="cc-md-h">${$(o[2])}</h${d}>`),s++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(c)){n.push("<hr>"),s++;continue}if(c.includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[s+1]??"")){let d=Mt(c),l=[];s+=2;while(s<e.length&&e[s].includes("|")&&e[s].trim())l.push(Mt(e[s])),s++;n.push(rt(d,l));continue}if(/^\s*(?:[-*+]\s|\d+\.\s)/.test(c)){let d=/^\s*\d+\./.test(c),l=[];while(s<e.length&&(d?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(e[s])){let p=e[s].replace(/^\s*(?:[-*+]|\d+\.)\s+/,"").replace(/^\[([ x])\]\s/i,(g,f)=>f.toLowerCase()==="x"?"✓ ":"○ ");l.push(`<li>${$(p)}</li>`),s++}n.push(`<${d?"ol":"ul"} class="cc-list">${l.join("")}</${d?"ol":"ul"}>`);continue}if(/^\s*>\s?/.test(c)){let d=[];while(s<e.length&&/^\s*>/.test(e[s]))d.push(e[s].replace(/^\s*>\s?/,"")),s++;n.push(`<blockquote class="cc-quote">${$(d.join(`
`)).replace(/\n/g,"<br>")}</blockquote>`);continue}let i=[c];s++;while(s<e.length&&e[s].trim()&&!/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(e[s])&&!(e[s].includes("|")&&/^\s*\|?\s*:?-{3}/.test(e[s+1]??"")))i.push(e[s]),s++;n.push(`<p>${$(i.join(`
`)).replace(/\n/g,"<br>")}</p>`)}return n.join("")}var Q=["#266b5c","#2a78d6","#eb6834","#d99200","#6250d6","#d94645","#1baf7a","#c85b8e"],St=new Set(["async","await","break","case","catch","class","const","continue","def","default","defer","elif","else","enum","export","extends","false","finally","fn","for","from","func","function","go","if","impl","import","in","interface","let","loop","match","mod","module","new","nil","none","null","package","pass","pfor","pub","raise","return","select","self","struct","switch","table","test","throw","true","try","type","typeof","undefined","use","var","where","while","with","yield","SELECT","FROM","WHERE","JOIN","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","INDEX","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","AS","ON"]),pe=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;function tt(t,e=""){let n=t.replace(/\n+$/,""),s=e.toLowerCase(),c=s==="json"||s==="jsonc",r=n.replace(pe,(i)=>{if(i.startsWith("//")||i.startsWith("#")||i.startsWith("--"))return`<span class="tok-com">${a(i)}</span>`;if(i[0]==='"'||i[0]==="'"||i[0]==="`")return`<span class="tok-str">${a(i)}</span>`;if(/^\d/.test(i))return`<span class="tok-num">${a(i)}</span>`;if(!c&&(St.has(i)||St.has(i.toUpperCase())&&s==="sql"))return`<span class="tok-kw">${a(i)}</span>`;if(/^[A-Z][A-Za-z0-9_]*$/.test(i)&&!c)return`<span class="tok-type">${a(i)}</span>`;return a(i)});return`<div class="cc-code-wrap">${e?`<div class="cc-code-head"><span class="cc-code-lang">${a(e)}</span></div>`:""}<pre class="cc-code"><code>${r}</code></pre></div>`}function Rt(t,e){let n=t.split(/\s+/).filter(Boolean),s=[],c="";for(let r of n)if(!c)c=r.length>e?`${r.slice(0,e-1)}…`:r;else if(c.length+1+r.length<=e)c=`${c} ${r}`;else if(s.push(c),c=r.length>e?`${r.slice(0,e-1)}…`:r,s.length===2)break;if(c&&s.length<2)s.push(c);return s.length?s:[""]}function it(t,e,n=[],s="LR",c=!1){if(!t.length)return'<div class="cc-empty">No nodes to draw.</div>';let r=new Map;for(let m of t)r.set(m.id,m);let o=e.filter((m)=>r.has(m.from)&&r.has(m.to)),i=new Map,d=new Map;for(let m of t)i.set(m.id,[]),d.set(m.id,0);for(let m of o){if(m.from===m.to)continue;i.get(m.from).push(m.to),d.set(m.to,(d.get(m.to)??0)+1)}let l=new Map,p=[];for(let m of t)if((d.get(m.id)??0)===0)l.set(m.id,0),p.push(m.id);if(!p.length)l.set(t[0].id,0),p.push(t[0].id);let g=new Set;while(p.length){let m=p.shift();if(g.has(m))continue;g.add(m);let x=l.get(m)??0;for(let v of i.get(m)??[]){let k=Math.min(t.length,Math.max(l.get(v)??0,x+1));if(l.set(v,k),d.set(v,(d.get(v)??1)-1),(d.get(v)??0)<=0&&!g.has(v))p.push(v)}}for(let m of t)if(!l.has(m.id))l.set(m.id,0);let f=new Map;for(let m of t){let x=l.get(m.id)??0,v=f.get(x)??[];v.push(m),f.set(x,v)}let u=Array.from(f.keys()).sort((m,x)=>m-x);for(let m of u)f.get(m).sort((x,v)=>(x.group??"").localeCompare(v.group??""));let h=192,b=76,M=s==="LR"?72:34,y=s==="LR"?28:60,T=34,A=Math.max(...u.map((m)=>f.get(m).length)),w=new Map,C=0,j=0;if(s==="LR"){let m=A*b+Math.max(0,A-1)*y;C=T*2+u.length*h+Math.max(0,u.length-1)*M,j=T*2+m+(n.length?26:0),u.forEach((x,v)=>{let k=f.get(x),z=k.length*b+Math.max(0,k.length-1)*y,L=T+(n.length?18:0)+(m-z)/2,R=T+v*(h+M);k.forEach((I,V)=>{w.set(I.id,{x:R,y:L+V*(b+y),w:h,h:b})})})}else{let m=A*h+Math.max(0,A-1)*M;C=T*2+m,j=T*2+u.length*b+Math.max(0,u.length-1)*y+(n.length?26:0),u.forEach((x,v)=>{let k=f.get(x),z=k.length*h+Math.max(0,k.length-1)*M,L=T+(m-z)/2,R=T+(n.length?18:0)+v*(b+y);k.forEach((I,V)=>{w.set(I.id,{x:L+V*(h+M),y:R,w:h,h:b})})})}let _=[];for(let m of n){let x=t.filter((R)=>R.group===m.id).map((R)=>w.get(R.id)).filter(Boolean);if(!x.length)continue;let v=Math.min(...x.map((R)=>R.x))-14,k=Math.min(...x.map((R)=>R.y))-24,z=Math.max(...x.map((R)=>R.x+R.w))+14,L=Math.max(...x.map((R)=>R.y+R.h))+14;_.push(`<g class="cc-svg-group"><rect x="${v}" y="${k}" width="${z-v}" height="${L-k}" rx="12" fill="#f3f5f1" stroke="#cfd8d1" stroke-dasharray="5 4"/><text x="${v+10}" y="${k+15}" font-size="10" font-weight="600" fill="#66706a">${a((m.kind?`${m.kind} · `:"")+m.name)}</text></g>`)}let S=[];for(let m of o){let x=w.get(m.from),v=w.get(m.to),k=m.kind==="copy"?"#2a78d6":m.kind==="control"?"#a66a1d":"#6c7a72",z=m.kind==="async"?' stroke-dasharray="5 4"':m.kind==="control"?' stroke-dasharray="2 3"':"",L,R,I;if(s==="LR"){let H=v.x>=x.x,q=H?x.x+x.w:x.x,O=x.y+x.h/2,U=H?v.x:v.x+v.w,P=v.y+v.h/2,W=Math.max(28,Math.abs(U-q)*0.45),ct=H?q+W:q-W,st=H?U-W:U+W;L=`M${q},${O} C${ct},${O} ${st},${P} ${U},${P}`,R=(q+U)/2,I=(O+P)/2-6}else{let H=v.y>=x.y,q=x.x+x.w/2,O=H?x.y+x.h:x.y,U=v.x+v.w/2,P=H?v.y:v.y+v.h,W=Math.max(24,Math.abs(P-O)*0.45),ct=H?O+W:O-W,st=H?P-W:P+W;L=`M${q},${O} C${q},${ct} ${U},${st} ${U},${P}`,R=(q+U)/2,I=(O+P)/2-4}let V=m.kind==="copy"?"url(#cc-arr-blue)":m.kind==="control"?"url(#cc-arr-warn)":"url(#cc-arr)";if(S.push(`<path d="${L}" fill="none" stroke="${k}" stroke-width="1.6"${z} marker-end="${V}"/>`),m.label){let H=Math.min(132,m.label.length*6.2+12);S.push(`<rect x="${R-H/2}" y="${I-10}" width="${H}" height="16" rx="4" fill="#ffffff" stroke="#e5e9e5"/><text x="${R}" y="${I+1}" text-anchor="middle" font-size="10" fill="#424e46">${a(m.label.length>20?`${m.label.slice(0,19)}…`:m.label)}</text>`)}}let B={good:{fill:"#ffffff",stroke:"#266b5c",badge:"#eaf3ee"},warn:{fill:"#fffdf9",stroke:"#c48428",badge:"#fcf4e6"},bad:{fill:"#fffafa",stroke:"#b23f2c",badge:"#fdf0ec"},store:{fill:"#f7fafc",stroke:"#2a78d6",badge:"#e8f1fb"},plain:{fill:"#ffffff",stroke:"#cfd8d1",badge:"#f0f3ef"}},N=[];for(let m of t){let x=w.get(m.id),v=B[m.tone??"plain"]??B.plain,k=m.shape==="round"?28:m.shape==="store"?14:10,z=Rt(m.label,22),L=m.sub?Rt(m.sub,27):[],R=c?` class="cc-arch-node" data-arch-node="${a(m.id)}" tabindex="0" role="button"`:"",I=m.badge?Math.min(82,m.badge.length*5.6+12):0,V=m.badge?`<rect x="${x.x+x.w-I-8}" y="${x.y+7}" width="${I}" height="15" rx="4" fill="${v.badge}"/><text x="${x.x+x.w-I/2-8}" y="${x.y+18}" text-anchor="middle" font-size="9" font-weight="600" fill="#424e46">${a(m.badge)}</text>`:"",H=m.badge?x.y+31:x.y+(L.length?26:41),q=z.map((P,W)=>`<tspan x="${x.x+12}" dy="${W===0?0:14}">${a(P)}</tspan>`).join(""),O=H+z.length*14+3,U=L.length?`<text x="${x.x+12}" y="${O}" font-size="10.5" fill="#66706a">${L.map((P,W)=>`<tspan x="${x.x+12}" dy="${W===0?0:13}">${a(P)}</tspan>`).join("")}</text>`:"";N.push(`<g${R}><rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" rx="${k}" fill="${v.fill}" stroke="${v.stroke}" stroke-width="1.5"/>${V}<text x="${x.x+12}" y="${H}" font-size="12" font-weight="600" fill="#1d2420">${q}</text>${U}</g>`)}return`<svg class="cc-svg-graph" viewBox="0 0 ${Math.ceil(C)} ${Math.ceil(j)}" role="img" aria-label="Diagram"><defs><marker id="cc-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#6c7a72"/></marker><marker id="cc-arr-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#2a78d6"/></marker><marker id="cc-arr-warn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#a66a1d"/></marker></defs>${_.join("")}${S.join("")}${N.join("")}</svg>`}function Bt(t,e){let n=[];for(let s of t)if(n.push({...s,group:s.group??e}),s.nodes?.length)n.push(...Bt(s.nodes,s.group??e));return n}function dt(t,e){let n=Bt(t.nodes??[]),s=n.map((d)=>({id:d.id,label:d.name,sub:d.role,badge:d.status&&d.status!=="live"?d.status:d.medium?`${d.kind}·${d.medium}`:d.kind,tone:d.status==="retired"?"bad":d.status==="planned"?"warn":d.kind==="store"||d.kind==="log"?"store":"good",group:d.group,shape:d.kind==="actor"?"round":d.kind==="store"||d.kind==="log"?"store":"rect"})),c=(t.edges??[]).map((d)=>({from:d.from,to:d.to,label:d.label,kind:d.kind})),r=it(s,c,t.groups??[],"LR",!0),o=e?n.find((d)=>d.id===e):null,i=o?`<div class="cc-arch-readout"><strong>${a(o.name)}</strong><span class="cc-pill">${a(o.kind)}</span><span>${a(o.role)}</span></div>`:'<div class="cc-arch-readout muted">Click any node to inspect its role and connections.</div>';return`<div class="cc-arch-wrap">${r}${i}</div>`}function ge(t){let e=[],n=new Map,s=(h,b)=>{if(!e.includes(h))e.push(h);if(b)n.set(h,b)},c=[];for(let h of t.slice(1)){let b=h.trim();if(!b||b.startsWith("%%"))continue;let M=b.match(/^(?:participant|actor)\s+([A-Za-z0-9_-]+)(?:\s+as\s+(.+))?$/i);if(M){s(M[1],M[2]?.trim());continue}let y=b.match(/^([A-Za-z0-9_-]+)\s*(--?>>?|-x|--x)\s*([A-Za-z0-9_-]+)\s*:\s*(.*)$/);if(y)s(y[1]),s(y[3]),c.push({from:y[1],to:y[3],text:y[4].trim(),dashed:y[2].startsWith("--")})}if(!e.length)return'<div class="cc-empty">Empty sequence diagram.</div>';let r=160,o=32,i=44,d=46,l=o*2+e.length*r,p=i+34+c.length*d+30,g=(h)=>o+e.indexOf(h)*r+r/2,f=e.map((h)=>{let b=g(h),M=n.get(h)??h;return`<rect x="${b-62}" y="14" width="124" height="32" rx="8" fill="#ffffff" stroke="#266b5c" stroke-width="1.5"/><text x="${b}" y="34" text-anchor="middle" font-size="12" font-weight="600" fill="#1d2420">${a(M)}</text><line x1="${b}" y1="46" x2="${b}" y2="${p-14}" stroke="#cfd8d1" stroke-dasharray="4 4"/>`}).join(""),u=c.map((h,b)=>{let M=i+34+b*d,y=g(h.from),T=g(h.to),A=h.dashed?' stroke-dasharray="5 4"':"",w=(y+T)/2;return`<line x1="${y}" y1="${M}" x2="${T}" y2="${M}" stroke="#424e46" stroke-width="1.5"${A} marker-end="url(#cc-seq-arr)"/><text x="${w}" y="${M-7}" text-anchor="middle" font-size="11" fill="#1d2420">${a(h.text)}</text>`}).join("");return`<svg class="cc-svg-graph" viewBox="0 0 ${l} ${p}" role="img" aria-label="Sequence diagram"><defs><marker id="cc-seq-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#424e46"/></marker></defs>${f}${u}</svg>`}function ot(t){let e=t.trim(),n=[[/^([A-Za-z0-9_-]+)\(\((.+)\)\)$/,"round"],[/^([A-Za-z0-9_-]+)\[\[(.+)\]\]$/,"rect"],[/^([A-Za-z0-9_-]+)\[\((.+)\)\]$/,"store"],[/^([A-Za-z0-9_-]+)\((.+)\)$/,"round"],[/^([A-Za-z0-9_-]+)\{(.+)\}$/,"diamond"],[/^([A-Za-z0-9_-]+)\[(.+)\]$/,"rect"]];for(let[s,c]of n){let r=e.match(s);if(r)return{id:r[1],label:r[2].replace(/^["']|["']$/g,""),shape:c}}return{id:e.replace(/[^A-Za-z0-9_-]/g,"")}}function Et(t){let e=t.replace(/\r/g,"").split(`
`).map((l)=>l.trim()).filter((l)=>l&&!l.startsWith("%%"));if(!e.length)return'<div class="cc-empty">Empty diagram.</div>';if(/^sequenceDiagram\b/i.test(e[0]))return ge(e);let n=e[0].match(/^(?:flowchart|graph)\s+(LR|RL|TB|TD)\b/i),s=n&&(n[1].toUpperCase()==="TB"||n[1].toUpperCase()==="TD")?"TB":"LR",c=new Map,r=[],o=[],i,d=(l)=>{if(!l.id)return;let p=c.get(l.id);if(!p)c.set(l.id,{id:l.id,label:l.label??l.id,shape:l.shape??"rect",tone:"good",group:i});else if(l.label){if(p.label=l.label,l.shape)p.shape=l.shape}};for(let l of e.slice(n?1:0)){let p=l.match(/^subgraph\s+([A-Za-z0-9_-]+)?\s*(?:\[(.+)\]|(.+))?$/i);if(p){let h=p[1]||`g${o.length}`,b=(p[2]||p[3]||h).replace(/^["']|["']$/g,"").trim();o.push({id:h,name:b}),i=h;continue}if(/^end$/i.test(l)){i=void 0;continue}if(/^(?:style|classDef|class|linkStyle|click)\b/i.test(l))continue;let g=/^(.+?)\s*(-->\|([^|]+)\||-\.->\|([^|]+)\||==>\|([^|]+)\||--\s+([^->]+?)\s+-->|-->|-\.->|==>)\s*(.+)$/,f=l.match(g);if(f){let h=ot(f[1]),b=ot(f[7]);d(h),d(b);let M=f[2],y=(f[3]??f[4]??f[5]??f[6]??"").trim()||void 0;r.push({from:h.id,to:b.id,label:y,kind:M.startsWith("-.")?"async":M.startsWith("==")?"control":"sync"});continue}let u=ot(l);if(u.id&&u.label)d(u)}return it(Array.from(c.values()),r,o,s)}function Lt(t){let e=new Map,n=[],s=/rankdir\s*=\s*["']?LR/i.test(t)?"LR":"TB",c=(r,o)=>{let i=r.replace(/^["']|["']$/g,""),d=e.get(i);if(!d)e.set(i,{id:i,label:o??i,tone:"good"});else if(o)d.label=o};for(let r of t.split(/[;\n]/)){let o=r.trim();if(!o||/^(?:di)?graph\b|^\{|^\}|^rankdir|^node\s*\[|^edge\s*\[|^graph\s*\[/i.test(o))continue;let i=o.match(/^("[^"]+"|[A-Za-z0-9_.-]+)\s*(?:->|--)\s*("[^"]+"|[A-Za-z0-9_.-]+)(?:\s*\[([^\]]*)\])?/);if(i){c(i[1]),c(i[2]);let l=i[3]?.match(/label\s*=\s*"([^"]+)"/)?.[1];n.push({from:i[1].replace(/^["']|["']$/g,""),to:i[2].replace(/^["']|["']$/g,""),label:l,kind:"sync"});continue}let d=o.match(/^("[^"]+"|[A-Za-z0-9_.-]+)\s*\[([^\]]*)\]/);if(d){let l=d[2].match(/label\s*=\s*"([^"]+)"/)?.[1];c(d[1],l)}}return it(Array.from(e.values()),n,[],s)}function ue(t){if("data"in t&&Array.isArray(t.data)){let g=t;return{chartType:g.chartType??"bar",data:g.data??[],xLabel:g.xLabel,yLabel:g.yLabel}}let e="spec"in t&&t.spec?t.spec:t,n=e.mark,s=typeof n==="string"?n:typeof n==="object"&&n?String(n.type??"bar"):"bar",c=s==="area"?"area":s==="line"?"line":"bar",r=e.encoding??{},o=String(r.x?.field??"x"),i=String(r.y?.field??"y"),d=r.color?.field?String(r.color.field):void 0,p=(e.data?.values??[]).map((g)=>({x:typeof g[o]==="number"?g[o]:String(g[o]??""),y:Number(g[i]??0),series:d?String(g[d]??""):void 0}));return{chartType:c,data:p,xLabel:typeof r.x?.title==="string"?r.x.title:void 0,yLabel:typeof r.y?.title==="string"?r.y.title:void 0}}function lt(t){let{chartType:e,data:n,xLabel:s,yLabel:c}=ue(t);if(!n.length)return'<div class="cc-empty">No chart data.</div>';let r=Array.from(new Set(n.map((S)=>S.series??"value"))),o=Array.from(new Set(n.map((S)=>String(S.x)))),i=Math.max(1,...n.map((S)=>S.y)),d=Math.pow(10,Math.floor(Math.log10(i)))/2,l=Math.ceil(i/d)*d,p=560,g=240,f=48,u=18,h=r.length>1?30:16,b=s?44:30,M=p-f-u,y=g-h-b,T=[];for(let S=0;S<=4;S++){let B=l*S/4,N=h+y-B/l*y;T.push(`<line x1="${f}" y1="${N}" x2="${p-u}" y2="${N}" stroke="#ecefe9"/><text x="${f-8}" y="${N+4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(B)?B:B.toFixed(1)}</text>`)}let A=[],w=[],C=Math.max(1,Math.ceil(o.length/8));if(e==="bar"){let S=M/o.length,B=Math.min(S*0.72,64*r.length),N=Math.max(6,B/r.length-2);o.forEach((m,x)=>{let v=f+x*S+S/2;if(x%C===0){let k=m.length>12?`${m.slice(0,11)}…`:m;w.push(`<text x="${v}" y="${g-(s?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${a(k)}</text>`)}r.forEach((k,z)=>{let L=n.find((q)=>String(q.x)===m&&(q.series??"value")===k);if(!L)return;let R=Math.max(0,L.y)/l*y,I=v-B/2+z*(N+2),V=h+y-R,H=Q[z%Q.length];A.push(`<rect x="${I}" y="${V}" width="${N}" height="${R}" rx="3" fill="${H}"><title>${a(`${m}: ${L.y}`)}</title></rect>`)})})}else{let S=(B)=>o.length===1?f+M/2:f+B/(o.length-1)*M;o.forEach((B,N)=>{if(N%C===0||N===o.length-1){let m=B.length>12?`${B.slice(0,11)}…`:B;w.push(`<text x="${S(N)}" y="${g-(s?22:10)}" text-anchor="middle" font-size="10" fill="#66706a">${a(m)}</text>`)}}),r.forEach((B,N)=>{let m=Q[N%Q.length],x=o.map((k,z)=>{let L=n.find((R)=>String(R.x)===k&&(R.series??"value")===B);return L?{x:S(z),y:h+y-Math.max(0,L.y)/l*y,cat:k,val:L.y}:null}).filter((k)=>k!==null);if(!x.length)return;let v=x.map((k,z)=>`${z===0?"M":"L"}${k.x},${k.y}`).join(" ");if(e==="area"){let k=h+y,z=`${v} L${x[x.length-1].x},${k} L${x[0].x},${k} Z`;A.push(`<path d="${z}" fill="${m}" fill-opacity="0.14"/>`)}A.push(`<path d="${v}" fill="none" stroke="${m}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);for(let k of x)A.push(`<circle cx="${k.x}" cy="${k.y}" r="3.2" fill="${m}"><title>${a(`${k.cat}: ${k.val}`)}</title></circle>`)})}let j=r.length>1?r.map((S,B)=>`<rect x="${f+B*110}" y="8" width="10" height="10" rx="2" fill="${Q[B%Q.length]}"/><text x="${f+B*110+14}" y="17" font-size="10.5" fill="#424e46">${a(S)}</text>`).join(""):"",_=(s?`<text x="${f+M/2}" y="${g-4}" text-anchor="middle" font-size="10.5" fill="#66706a">${a(s)}</text>`:"")+(c?`<text x="12" y="${h+y/2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${h+y/2})">${a(c)}</text>`:"");return`<svg class="cc-svg-chart" viewBox="0 0 ${p} ${g}" role="img" aria-label="Chart">${j}${T.join("")}<line x1="${f}" y1="${h+y}" x2="${p-u}" y2="${h+y}" stroke="#cfd8d1"/>${A.join("")}${w.join("")}${_}</svg>`}function Tt(t){return`<div class="cc-compare-grid">${JSON.parse(t).options.map((s)=>{let c=s.code?tt(s.code,s.language??""):"",r=s.points?.length?`<ul class="cc-compare-pts">${s.points.map((o)=>{let i=o.match(/^([+-])\s+/);return`<li class="${i?i[1]==="+"?"plus":"minus":""}">${a(i?o.slice(i[0].length):o)}</li>`}).join("")}</ul>`:"";return`<section class="cc-compare-card${s.recommended?" recommended":""}"><header><strong>${a(s.name)}</strong>${s.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${c}${r}</section>`}).join("")}</div>`}function At(t){return`<div class="cc-prose">${F(t.text)}</div>`}function Ct(t,e,n){if("beats"in t){if(!t.beats.length)return"";let c=Math.min(Math.max(0,n),t.beats.length-1),r=t.beats[c],o=t.beats.map((l,p)=>`<button type="button" class="cc-step-btn${p===c?" on":p<c?" seen":""}" data-cc-step="${a(e)}" data-index="${p}" aria-current="${p===c?"step":"false"}"><span class="cc-step-n">${p+1}</span><span>${a(l.label)}</span></button>`).join(""),i=c>0?`<button type="button" class="cc-btn ghost" data-cc-step="${a(e)}" data-index="${c-1}">‹ Back</button>`:"<span></span>",d=c<t.beats.length-1?`<button type="button" class="cc-btn" data-cc-step="${a(e)}" data-index="${c+1}">Next: ${a(t.beats[c+1].label)} ›</button>`:"";return`<div class="cc-story-stepper" data-cc-story-key="${a(e)}" data-cc-story-len="${t.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${o}</nav><div class="cc-step-body"><div class="cc-prose">${F(r.text)}</div></div><div class="cc-step-foot">${i}${d}</div></div>`}let s=t.rulings?.length?`<details class="cc-fold-inline" data-key="rulings-${a(e)}"><summary>Your standing words <span class="cc-pill">${t.rulings.length}</span></summary>${t.rulings.map((c)=>`<blockquote class="cc-quote">${$(c)}</blockquote>`).join("")}</details>`:"";return`<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${$(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${$(t.matters)}</p></div>${s}</div>`}function zt(t){let e=t.tone??"plain",n=t.title&&!t.text.toLowerCase().startsWith(t.title.toLowerCase())?`<strong>${a(t.title)}.</strong> `:"";return`<div class="cc-callout tone-${a(e)}">${n}${$(t.text)}</div>`}function jt(t){return`<div class="cc-risk tone-${t.tone==="bad"?"bad":"warn"}"><span class="cc-risk-mark" aria-hidden="true">!</span><div><strong>${a(t.title||"Risk to weigh")}</strong><p>${$(t.text)}</p></div></div>`}function Nt(t){return`<div class="cc-compare-grid">${t.options.map((n)=>{let s=n.code?tt(n.code,n.language??""):"",c=n.points?.length?`<ul class="cc-compare-pts">${n.points.map((o)=>{let i=o.match(/^([+-])\s+/);return`<li class="${i?i[1]==="+"?"plus":"minus":""}">${$(i?o.slice(i[0].length):o)}</li>`}).join("")}</ul>`:"",r=n.consequence?`<p class="cc-compare-text">${$(n.consequence)}</p>`:"";return`<article class="cc-compare-card${n.recommended?" recommended":""}"><header><strong>${a(n.title)}</strong>${n.recommended?'<span class="cc-rec">Recommended</span>':""}</header>${r}${s}${c}</article>`}).join("")}</div>`}function Ht(t){return`<div class="cc-ba"><div class="cc-ba-side"><span class="cc-eyebrow">Before</span><div class="cc-prose">${F(t.before)}</div></div><span class="cc-ba-arrow" aria-hidden="true">→</span><div class="cc-ba-side after"><span class="cc-eyebrow">After</span><div class="cc-prose">${F(t.after)}</div></div></div>`}function Dt(t){return rt(t.columns,t.rows)}function _t(t){let e=Boolean(t.card);return`<div class="cc-choices">${t.options.map((s,c)=>{let r=s.label===t.recommended,o=r?'<span class="cc-rec">Recommended</span>':"",i=s.detail?`<span class="cc-opt-detail">${$(s.detail)}</span>`:"",d=s.cost?`<span class="cc-opt-cost">${$(s.cost)}</span>`:"";if(e)return`<button type="button" class="cc-choice${r?" recommended":""}" data-cc-answer="${a(t.card)}" data-cc-label="${a(s.label)}" data-key-idx="${c+1}"><span class="cc-choice-top"><strong>${a(s.label)}</strong><kbd>${c+1}</kbd></span>${o}${i}${d}</button>`;return`<div class="cc-choice static${r?" recommended":""}"><span class="cc-choice-top"><strong>${a(s.label)}</strong></span>${o}${i}${d}</div>`}).join("")}</div>`}function It(t){let e=E(t.state);return`<p class="cc-status-line tone-${e}"><span class="cc-dot tone-${e}" aria-hidden="true"></span><strong>${a(t.state)}</strong><span>${$(t.text)}</span></p>`}function fe(t,e){let s=2*Math.PI*20,c=e>0?t/e*s:0;return`<figure class="cc-ring" role="img" aria-label="${a(`${t} of ${e} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><circle class="done" cx="26" cy="26" r="20" stroke-dasharray="${c.toFixed(1)} ${s.toFixed(1)}"/></svg><figcaption><strong>${t}</strong><span>/${e}</span></figcaption></figure>`}function qt(t,e,n,s,c){let r=E(t.state),o=Z(t.queued),i=Z(t.started),d=Z(t.finished),l=t.state.toLowerCase()==="working"||t.state.toLowerCase()==="running",p=i??o??e,g=d??(l?s:i??p),f=Math.max(e,Math.min(e+n,p)),u=Math.max(f,Math.min(e+n,g)),h=(f-e)/n*100,b=Math.max(2,(u-f)/n*100),M=Math.max(0,g-p),y=i!=null?J(M):"queued",T="";if(o!=null&&i!=null&&i>o){let x=Math.max(e,o),v=(x-e)/n*100,k=Math.max(1,(f-x)/n*100);T=`<span class="cc-task-qbar" style="left:${v.toFixed(2)}%;width:${k.toFixed(2)}%" title="Queued ${a(J(i-o))}"></span>`}let A=G(t.href),w=A?`<button type="button" class="cc-link cc-task-title" data-cc-open="${a(A)}">${a(t.title)}</button>`:`<span class="cc-task-title">${a(t.title)}</span>`,C=c?`<span class="cc-task-role">${a(t.role)}</span>`:"",j=t.dollars!=null?K(t.dollars):"—",_='<span class="cc-muted">—</span>';if(t.record){let x=G(t.record.url??t.record.href),v=t.record.kind?`<em class="cc-rec-kind">${a(t.record.kind)}</em>`:"";_=x?`<button type="button" class="cc-link cc-task-rec" data-cc-open="${a(x)}">${v}<span>${a(t.record.title)}</span></button>`:`<span class="cc-task-rec">${v}<span>${a(t.record.title)}</span></span>`}let S=t.reason||t.progress,B=S?`<div class="cc-task-note tone-${r}">${a(S)}</div>`:"",N=t.attempts?.length?`<details class="cc-task-attempts" data-key="attempts-${a(t.id)}"><summary>${X(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((x)=>`<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${a(x.role)}</strong><span>${a(x.reason??x.status)}</span></li>`).join("")}</ul></details>`:"",m=i!=null?`${Y(i)}–${d!=null?Y(d):"now"}`:o!=null?`queued ${Y(o)}`:"";return`<div class="cc-task-row" data-key="task-${a(t.id)}" data-state="${a(t.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${r}" aria-hidden="true"></span>
        ${w}
      </div>
      <div class="cc-task-sub">
        ${C}
        <span class="cc-state-pill tone-${r}">${a(t.state)}</span>
        <span class="cc-task-mobile-meta">${a(y)} · ${a(j)}</span>
      </div>
      ${B}
      ${N}
    </div>
    <div class="cc-task-bar-col" title="${a(`${m} (${y})`)}">
      <div class="cc-task-track">
        ${T}
        <span class="cc-task-bar tone-${r}${l?" live":""}" style="left:${h.toFixed(2)}%;width:${b.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${a(y)}</span>
    </div>
    <div class="cc-task-cost">${a(j)}</div>
    <div class="cc-task-record${t.record?"":" empty"}">${_}</div>
  </div>`}function Pt(t,e,n){if(!e.length)return'<p class="cc-empty">No tasks in this scope yet.</p>';let s=e.filter((w)=>E(w.state)==="good").length,c=e.filter((w)=>E(w.state)==="working").length,r=e.filter((w)=>E(w.state)==="warn").length,o=e.filter((w)=>E(w.state)==="bad").length,i=e.reduce((w,C)=>w+(C.dollars??0),0),d=[],l=[];for(let w of e){let C=Z(w.queued),j=Z(w.started),_=Z(w.finished);if(C!=null)d.push(C);if(j!=null)d.push(j);if(_!=null)l.push(_);else if(E(w.state)==="working")l.push(n);else if(j!=null)l.push(j)}let p=d.length?Math.min(...d):n-60000,g=l.length?Math.max(...l):n,f=Math.max(60000,g-p),u=p+f,h=[0,0.333,0.666,1].map((w,C)=>{let j=p+f*w,_=C===3&&c>0&&Math.abs(u-n)<5000?"now":Y(j);return`<span>${a(_)}</span>`}),b=[`<span class="cc-stat"><strong>${a(K(i))}</strong><small>total spend</small></span>`,`<span class="cc-stat"><strong>${a(J(u-p))}</strong><small>elapsed</small></span>`,c?`<span class="cc-stat tone-working"><strong>${c}</strong><small>working</small></span>`:"",r?`<span class="cc-stat tone-warn"><strong>${r}</strong><small>held</small></span>`:"",o?`<span class="cc-stat tone-bad"><strong>${o}</strong><small>failed</small></span>`:""].filter(Boolean).join(""),M=Array.from(new Set(e.map((w)=>w.role))),y=(t.groupByRole??!0)&&M.length>1,T=`<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${h.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`,A;if(y)A=M.map((w)=>{let C=e.filter((S)=>S.role===w),j=C.filter((S)=>E(S.state)==="good").length,_=C.map((S)=>qt(S,p,f,n,!1)).join("");return`<div class="cc-swimlane" data-key="lane-${a(w)}"><div class="cc-swimlane-head"><strong>${a(w)}</strong><span>${j}/${C.length} done</span></div>${_}</div>`}).join("");else A=e.map((w)=>qt(w,p,f,n,!0)).join("");return`<div class="cc-tasks">
    <div class="cc-tasks-summary">${fe(s,e.length)}<div class="cc-tasks-stats">${b}</div></div>
    ${T}
    <div class="cc-tasks-body">${A}</div>
  </div>`}function me(t){if(typeof t!=="string")return t;let e=t.search(/:\s|\.\s/);if(e<0)return{label:t};return{label:t.slice(0,t[e]==="."?e+1:e),detail:t.slice(e+1).trim()}}function he(t){let e=[];if(typeof t.checks==="string"){let n={pass:["Tests pass","good"],fail:["Tests fail","bad"],pending:["Tests running","warn"],none:["No CI","plain"]},[s,c]=n[t.checks]??["No CI","plain"];e.push(`<span class="cc-fact tone-${c}">${a(s)}</span>`)}else if(t.checks&&typeof t.checks==="object"){let n=Object.values(t.checks),s=n.filter((r)=>["success","passed","green","skipped","neutral"].includes(r)).length,c=s===n.length?"good":n.some((r)=>r==="failure"||r==="failed")?"bad":"warn";e.push(`<span class="cc-fact tone-${c}">${s}/${n.length} checks</span>`)}if(t.review){let n={approved:["Review approved","good"],changes:["Changes requested","bad"],stale:["Approved on older head","warn"],none:["No review yet","plain"]},[s,c]=n[t.review]??["No review yet","plain"];e.push(`<span class="cc-fact tone-${c}">${a(s)}</span>`)}if(t.staging_status||t.staging){let n=t.staging_status??t.staging,s=t.staging_tone??(/passed/i.test(n)?"good":/fail/i.test(n)?"bad":"warn");e.push(`<span class="cc-fact tone-${s}">${a(n)}</span>`)}return e.length?`<div class="cc-facts">${e.join("")}</div>`:""}function Wt(t){return`<details class="cc-fold-inline" data-key="ask-${a(t)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${a(t)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`}function Ft(t){let e=t.card??t.id,n=t.options.map(me),s=t.happened&&t.matters?`<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${$(t.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${$(t.matters)}</p></div></div>`:t.body?`<div class="cc-prose">${F(t.body)}</div>`:"",c=t.facts?.length?`<div class="cc-facts">${t.facts.map((l)=>`<span class="cc-fact">${a(l.label)}: ${$(l.value)}</span>`).join("")}</div>`:"",r=t.answered?t.answered.error?`<p class="cc-error">${a(t.answered.error)}</p>`:`<p class="cc-answered">✓ Answered: <strong>${a(t.answered.label)}</strong>${t.answered.at?` · ${a(Y(t.answered.at))}`:""}</p>`:"",o=Boolean(t.answered&&!t.answered.error),i=`<div class="cc-choices">${n.map((l,p)=>{let g=l.label===t.recommended;return`<button type="button" class="cc-choice${g?" recommended":""}" data-cc-answer="${a(e)}" data-cc-label="${a(l.label)}" data-key-idx="${p+1}"${o?" disabled":""}><span class="cc-choice-top"><strong>${a(l.label)}</strong><kbd>${p+1}</kbd></span>${g?'<span class="cc-rec">Recommended</span>':""}${l.detail?`<span class="cc-opt-detail">${$(l.detail)}</span>`:""}${l.cost?`<span class="cc-opt-cost">${$(l.cost)}</span>`:""}</button>`}).join("")}</div>`,d=t.href?D(t.href,"Open in queue ›","cc-subtle-link"):"";return`<article class="cc-focus-card" data-key="dec-${a(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${t.rank===0?'<span class="cc-dot tone-bad"></span>Incident · ':""}Decision</span>${d}</div>
    <h3 class="cc-card-title">${a(t.title)}</h3>
    ${t.why?`<p class="cc-card-why">${$(t.why)}</p>`:""}
    ${s}
    ${c}
    ${i}
    ${r}
    ${Wt(e)}
  </article>`}function pt(t){let e=t.card??t.id,n=t.options??["Approve","Hold"],s=t.lead?`<div class="cc-story-doc compact">${t.lead.why?`<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${$(t.lead.why)}</p></div>`:""}${t.lead.what?`<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${$(t.lead.what)}</p></div>`:""}${t.lead.downstream?`<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${$(t.lead.downstream)}</p></div>`:""}</div>`:"",c=Boolean(t.answered&&!t.answered.error),r=`<div class="cc-pr-picks">${n.map((l)=>{let p=l==="Approve",g=l==="Approve"?"<kbd>a</kbd>":l==="Hold"?"<kbd>h</kbd>":"";return`<button type="button" class="cc-btn${p?" primary":""}" data-cc-answer="${a(e)}" data-cc-label="${a(l)}"${t.head?` data-cc-head="${a(t.head)}"`:""}${c?" disabled":""}>${g}<span>${a(l)}</span></button>`}).join("")}${t.approve_plain?`<span class="cc-muted cc-approve-note">${a(t.approve_plain)}</span>`:""}</div>`,o=t.answered?t.answered.error?`<p class="cc-error">${a(t.answered.error)}</p>`:`<p class="cc-answered">✓ You tapped <strong>${a(t.answered.label)}</strong></p>`:"",i=t.key??t.id,d=t.url??t.href;return`<article class="cc-focus-card" data-key="pr-${a(t.id)}">
    <div class="cc-card-top"><span class="cc-type-label">Pull request · ${d?D(d,i):a(i)}</span>${t.head?`<code class="cc-head">${a(t.head.slice(0,7))}</code>`:""}</div>
    <h3 class="cc-card-title">${a(t.headline??t.title)}</h3>
    ${s}
    ${he(t)}
    ${t.refused?`<p class="cc-error">${a(t.refused)}</p>`:""}
    ${r}
    ${o}
    ${Wt(e)}
  </article>`}function gt(t){let e=E(t.status),n=e==="bad"||e==="warn"?t.reason:e==="working"?t.progress:t.answer?`Answered: ${t.answer}`:"",s=G(t.href??`#/item/${encodeURIComponent(t.id)}`),c=s?`<button type="button" class="cc-link cc-work-title" data-cc-open="${a(s)}"><span class="cc-dot tone-${e}"></span><span>${$(t.title)}</span></button>`:`<span class="cc-work-title"><span class="cc-dot tone-${e}"></span><span>${$(t.title)}</span></span>`,r=t.attempts?.length?`<details class="cc-task-attempts" data-key="sub-att-${a(t.id)}"><summary>${X(t.attempts.length,"earlier attempt")}</summary><ul>${t.attempts.map((i)=>`<li><span class="cc-dot tone-bad"></span><strong>${a(i.role)}</strong><span>${a(i.reason??i.status)}</span></li>`).join("")}</ul></details>`:"",o=t.brief&&t.brief!==t.title?`<details class="cc-fold-inline" data-key="brief-${a(t.id)}"><summary>Full brief</summary><div class="cc-prose">${F(t.brief)}</div></details>`:"";return`<div class="cc-work-row" data-key="row-${a(t.id)}">
    <div class="cc-work-row-head">${c}<span class="cc-state-pill tone-${e}">${a(t.status)}</span></div>
    ${n?`<p class="cc-work-note tone-${e}">${a(n)}</p>`:""}
    ${r}
    ${o}
  </div>`}function Ot(t,e,n,s,c){let r=t.questions?.length?n.filter((u)=>t.questions.includes(u.id)||t.questions.includes(u.card??"")):n,o=t.prs?.length?s.filter((u)=>t.prs.includes(u.id)||t.prs.includes(u.key??"")):s.filter((u)=>u.waiting!==!1),i=[...r.map((u)=>({kind:"decision",data:u})),...o.map((u)=>({kind:"pr",data:u}))];if(!i.length)return'<p class="cc-empty">✓ Nothing here waits on you now.</p>';let d=Math.min(Math.max(0,c),i.length-1),l=i[d],p=`<div class="cc-waits-head" data-cc-waits-key="${a(e)}" data-cc-waits-len="${i.length}">
    <div class="cc-counter">
      <span>${d+1} of ${i.length}</span>
      <button type="button" class="cc-icon-btn" data-cc-wait="${a(e)}" data-index="${d-1}" aria-label="Previous card"${d===0?" disabled":""}>‹</button>
      <button type="button" class="cc-icon-btn" data-cc-wait="${a(e)}" data-index="${d+1}" aria-label="Next card"${d===i.length-1?" disabled":""}>›</button>
    </div>
    <button type="button" class="cc-link cc-subtle-link" data-cc-open="#/queue/all">Open ${i.length===1?"it":`these ${i.length}`} in queue ›</button>
  </div>`,g=i.length>1?`<details class="cc-fold-inline" data-key="wlist-${a(e)}"><summary>Every item waiting (${i.length})</summary><ol class="cc-waits-list">${i.map((u,h)=>`<li class="${h===d?"on":""}"><button type="button" data-cc-wait="${a(e)}" data-index="${h}"><span class="cc-pill">${u.kind==="decision"?"Decision":"PR"}</span><span>${a(u.data.title)}</span></button></li>`).join("")}</ol></details>`:"",f=l.kind==="decision"?Ft(l.data):pt(l.data);return`<div class="cc-waits">${p}${g}${f}</div>`}function Ut(t,e,n,s){let c=((t.prs?.length)?n.filter((g)=>t.prs.includes(g.id)||t.prs.includes(g.key??"")):n).filter((g)=>!g.answered||g.answered.error);if(!c.length)return'<p class="cc-empty">✓ Nothing here waits on your Approve now.</p>';let r=c.filter((g)=>g.waiting!==!1&&g.checks!=="fail"),o=s??new Set(r.map((g)=>g.card??g.id)),i=c.map((g)=>{let f=g.card??g.id,u=g.waiting!==!1,h=g.tone??E(g.status??(g.ready?"done":"working")),b=u&&o.has(f),M=g.href??g.url??`#/item/${encodeURIComponent(g.id)}`;return`<li class="cc-approve-row${u?"":" moving"}" data-key="ap-${a(f)}">
        <label>
          ${u?`<input type="checkbox" data-cc-pick="${a(e)}" data-cc-card="${a(f)}" data-cc-label="Approve"${b?" checked":""}>`:'<span class="cc-moving-mark" title="Needs nothing from you">↻</span>'}
          <span class="cc-approve-info">
            <strong>${a(g.headline??g.title)}</strong>
            <small><span class="cc-dot tone-${h}"></span><span>${a(g.status??(g.ready?"Ready to land":"In flight"))} · ${a(u?g.approve_plain??"Approve queues for merge":"Needs nothing from you")}</span></small>
          </span>
        </label>
        ${D(M,"Review","cc-subtle-link")}
      </li>`}).join(""),d=c.filter((g)=>g.waiting!==!1&&o.has(g.card??g.id)).length,l=c.filter((g)=>g.waiting!==!1).length,p=d===l&&d>1?`Approve all ${d}`:`Approve ${d}`;return`<div class="cc-approve" data-cc-approve-block="${a(e)}">
    <ul class="cc-approve-list">${i}</ul>
    <div class="cc-approve-actions">
      <button type="button" class="cc-btn primary" data-cc-batch="${a(e)}"${d?"":" disabled"}>${a(p)}</button>
      <small>Each approval sends through the host with Undo, as the queue sends it.</small>
    </div>
  </div>`}function Kt(t,e,n,s){let c=t.items?.length?new Set(t.items):null,r=e.filter((p)=>!c||c.has(p.id)).map(Ft),o=n.filter((p)=>!c||c.has(p.id)||c.has(p.key??"")).map(pt),i=new Set([...e.map((p)=>p.id),...n.map((p)=>p.id)]),d=s.filter((p)=>!i.has(p.id)&&(!c||c.has(p.id))).map(gt),l=[...r,...o,...d];if(!l.length)return'<p class="cc-empty">No cards in this scope.</p>';return`<div class="cc-cards-gallery">${l.join("")}</div>`}function Zt(t,e){let n=e.find((s)=>s.id===t.change||s.key===t.change);if(!n)return`<p class="cc-empty">Change ${a(t.change)} is not in the live rows.</p>`;return pt(n)}function Yt(t,e){let n=t.items?.length?e.filter((s)=>t.items.includes(s.id)):e;if(!n.length)return'<p class="cc-empty">No live items in this scope.</p>';return`<div class="cc-work-list">${n.map(gt).join("")}</div>`}function Gt(t,e){if(t.steps?.length){let r=new Map(e.map((d)=>[d.id,d])),o=t.steps.map((d)=>{let l=d.items??d.orders??[],p=l.map((u)=>r.get(u)).filter((u)=>Boolean(u)),g=p.filter((u)=>E(u.status)==="good").length,f=p.some((u)=>E(u.status)==="bad");return{label:d.label,total:p.length||l.length,done:g,bad:f}}),i=o.findIndex((d)=>d.done<d.total);return`<ol class="cc-progress-steps">${o.map((d,l)=>{let p=d.total?Math.round(d.done/d.total*100):0;return`<li class="${d.done===d.total&&d.total>0?"done":d.bad?"bad":l===i?"now":""}"><i style="--done:${p}%"></i><strong>${a(d.label)}</strong><small>${d.done} of ${d.total}</small></li>`}).join("")}</ol>`}let n=t.items?.length?e.filter((r)=>t.items.includes(r.id)):e,s=n.filter((r)=>E(r.status)==="good").length,c=n.length?s/n.length*100:0;return`<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${s} of ${n.length} done"><span style="width:${c.toFixed(1)}%"></span></div>
    <p class="cc-muted">${s} of ${n.length} done</p>
    <div class="cc-work-list">${n.map(gt).join("")}</div>
  </div>`}function Vt(t,e){let n=new Map(e.map((c)=>[c.id,c]));return`<ol class="cc-path">${t.steps.map((c)=>{let o=(c.items??c.orders??[]).map((g)=>n.get(g)??{id:g,title:g,status:"working"}),i=o.filter((g)=>E(g.status)==="good").length,d=o.length?Math.round(i/o.length*100):0,l=i===o.length&&o.length>0?"good":o.some((g)=>E(g.status)==="bad")?"bad":i>0?"warn":"plain",p=o.map((g)=>{let f=E(g.status),u=g.href??`#/item/${encodeURIComponent(g.id)}`;return`<li>${D(u,g.title)}<span class="cc-state-pill tone-${f}">${a(g.status)}</span></li>`}).join("");return`<li class="cc-path-col tone-${l}"><div class="cc-path-head"><strong>${a(c.label)}</strong><span>${i} of ${o.length} done</span><i style="--done:${d}%"></i></div><ul>${p}</ul></li>`}).join("")}</ol>`}function Xt(t,e){let n=t.prs?.length?e.filter((c)=>t.prs.includes(c.id)||t.prs.includes(c.key??"")):e;if(!n.length)return'<p class="cc-empty">No pull requests in this stack.</p>';return`<ol class="cc-stack">${n.map((c,r)=>{let o=c.tone??E(c.status??(c.ready?"good":"working")),i=c.href??c.url??`#/item/${encodeURIComponent(c.id)}`;return`<li class="tone-${o}" data-key="st-${a(c.id)}"><span class="cc-stack-n">${r+1}</span><div class="cc-stack-info"><strong>${a(c.headline??c.title)}</strong><small>${a(c.status??(c.ready?"Ready to land":"In progress"))}</small></div>${D(i,"Review","cc-subtle-link")}</li>`}).join("")}</ol><p class="cc-muted cc-note">Bottom first: each change lands only after the one below it.</p>`}function Jt(t,e){let n=t.prs?.length?e.filter((o)=>t.prs.includes(o.id)||t.prs.includes(o.key??"")):e;if(!n.length)return'<p class="cc-empty">No staging status available.</p>';let s=(o)=>{let i=o.staging_status??o.staging??o.status??"Unknown",d=o.staging_tone??o.tone??E(i),l=o.staging_proof?D(o.staging_proof,"Staging proof ↗","cc-subtle-link"):"";return`<div class="cc-stage-tile tone-${d}" data-key="stg-${a(o.id)}"><strong>${a(i)}</strong><span>${a(o.headline??o.title)}</span>${o.staging&&o.staging!==i?`<small>${a(o.staging)}</small>`:""}${l}</div>`},c=n.slice(0,8),r=n.slice(8);return`<div class="cc-staging-grid">${c.map(s).join("")}</div>${r.length?`<details class="cc-fold-inline"><summary>${r.length} more</summary><div class="cc-staging-grid">${r.map(s).join("")}</div></details>`:""}`}var xe={order:"Asked",answer:"Answered",answered:"Picked",tap:"Tapped",merged:"Merged",live:"Live",failed:"Failed",said:"Sent"},be={added:"New",removed:"Deleted",renamed:"Moved",modified:"",changed:"",copied:"Copied"},ve={incident:"Incident",priority:"Priority",other:"Other",meta:"System improvements"};function Qt(t,e){let n=e.slice(0,t.limit??12);if(!n.length)return'<p class="cc-empty">No recent activity in this scope.</p>';return`<ol class="cc-timeline">${n.map((c,r)=>{let o=c.id??`${c.at}:${c.kind}:${r}`,i=xe[c.kind]??c.kind,d=G(c.href??c.url),l=d?D(d,c.text):$(c.text);return`<li data-key="mom-${a(o)}"><time>${a(Y(c.at))}</time><p><strong>${a(i)}</strong>${c.detail?` <span class="cc-muted">${a(c.detail)}</span>`:""} ${l}</p></li>`}).join("")}</ol>`}function te(t){if(!t)return'<p class="cc-empty">No metrics in this scope yet.</p>';let e=t.landed_14d??[],n=e.reduce((o,i)=>o+i,0),s=Math.max(1,...e),c=e.length>1?e.map((o,i)=>`${(i*(140/(e.length-1))).toFixed(1)},${(34-o/s*30).toFixed(1)}`).join(" "):"0,34 140,34",r=t.total>0?Math.round(t.done/t.total*100):0;return`<div class="cc-metrics">
    <div class="cc-metric-tile cc-spark">
      <svg viewBox="0 0 140 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="${c}"/></svg>
      <span>${n} landed in 14 days</span>
    </div>
    <div class="cc-metric-tile${t.decisions?" warn":""}"><strong>${t.decisions}</strong><span>decisions waiting</span></div>
    <div class="cc-metric-tile${t.approvals?" warn":""}"><strong>${t.approvals}</strong><span>PRs awaiting approval</span></div>
    <div class="cc-metric-tile${t.ready?" good":""}"><strong>${t.ready}</strong><span>ready to land</span></div>
    <div class="cc-metric-tile cc-metric-done"><strong>${t.done}<small>/${t.total}</small></strong><span>done</span><i style="--done:${r}%"></i></div>
  </div>`}function ee(t){if(!t)return'<p class="cc-empty">No spend data in this scope yet.</p>';let n=[["Spent today",K(t.dollars)],["Upkeep share",t.meta_share==null?"—":`${Math.round(t.meta_share*100)}%`],["Per merged PR",t.per_merged_change==null?"—":K(t.per_merged_change)],["Per answered ask",t.per_answered_ask==null?"—":K(t.per_answered_ask)]].map(([r,o])=>`<div class="cc-fact-box"><dt>${a(r)}</dt><dd>${a(o)}</dd></div>`).join(""),s=(r,o)=>{let i=Object.entries(o??{}).filter(([,l])=>l>0).sort(([,l],[,p])=>p-l),d=i.length?i.map(([l,p])=>`<div class="cc-cost-row"><span>${a(l)}</span><strong>${a(K(p))}</strong></div>`).join(""):'<p class="cc-muted">None yet.</p>';return`<section class="cc-cost-col"><span class="cc-eyebrow">${a(r)}</span>${d}</section>`},c=Object.entries(t.ceilings??{}).map(([r,[o,i]])=>`<div class="cc-cost-row"><span>${a(ve[r]??r)}</span><strong>${a(K(o))} of ${a(K(i))}</strong></div>`).join("");return`<div class="cc-cost">
    <dl class="cc-facts-grid">${n}</dl>
    <div class="cc-cost-grid">
      ${s("By workstream",t.by?.lane)}
      ${s("By role",t.by?.role)}
      ${s("By model",t.by?.model)}
      ${c?`<section class="cc-cost-col"><span class="cc-eyebrow">Ceilings today</span>${c}</section>`:""}
    </div>
  </div>`}function ut(t,e){return t.map((n)=>{let s=n.his?"You":n.bot?`${n.author.replace(/\[bot\]$/,"")} (bot)`:n.author,c=n.his?" his":n.bot?" bot":"",r=n.url?` ${D(n.url,"on GitHub","cc-subtle-link")}`:"",o=ut(e.get(n.id)??[],e);return`<div class="cc-df-note${c}"><strong>${a(s)}</strong>${r}<div class="cc-prose">${F(n.body)}</div>${o}</div>`}).join("")}function $e(t,e,n,s){let c=e.filter((p)=>p.path===t.path&&!p.reply_to),r=new Map;for(let p of c)if(p.line!=null){let g=`${p.side??"RIGHT"}:${p.line}`,f=r.get(g)??[];f.push(p),r.set(g,f)}let o=c.filter((p)=>p.line==null),i=c.some((p)=>p.bot||p.his),d=be[t.status??"modified"]??t.status??"",l=(t.hunks??[]).map((p)=>{let g=p.lines.map((f)=>{let u=[...f.new!=null?r.get(`RIGHT:${f.new}`)??[]:[],...f.old!=null?r.get(`LEFT:${f.old}`)??[]:[]],h=f.kind==="add"?"+":f.kind==="del"?"−":" ",b=u.length?`<tr class="cc-df-notes"><td colspan="3">${ut(u,n)}</td></tr>`:"";return`<tr class="cc-df-${f.kind}"><td class="cc-df-n">${f.old??""}</td><td class="cc-df-n">${f.new??""}</td><td class="cc-df-t"><span aria-hidden="true">${h}</span>${a(f.text)}</td></tr>${b}`}).join("");return`<div class="cc-df-hunk">${p.why?`<p class="cc-df-why"><strong>Why:</strong> ${$(p.why)}</p>`:""}<div class="cc-df-sec">Line ${p.new}${p.section?` · ${a(p.section)}`:""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${g}</tbody></table></div></div>`}).join("");return`<details class="cc-df-file" data-key="df-${a(t.path)}"${s?" open":""}>
    <summary>
      <span class="cc-df-path">${d?`<em>${a(d)}</em> `:""}${a(t.path)}${t.was?` <small>from ${a(t.was)}</small>`:""}</span>
      <span class="cc-df-count"><b class="add">+${t.added}</b> <b class="del">−${t.removed}</b>${c.length?` <span class="cc-pill${i?" warn":""}">${X(c.length,"comment")}</span>`:""}</span>
    </summary>
    ${o.length?`<div class="cc-df-stale">${ut(o,n)}</div>`:""}
    ${l||'<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`}function ne(t,e){let n=t.files?.length?[{id:t.id??"inline-diff",files:t.files,comments:t.comments}]:e.slice(0,3);if(!n.length)return'<p class="cc-empty">No diffs available in this scope.</p>';return n.map((s)=>{let c=s.comments??[],r=new Map;for(let f of c){if(!f.reply_to)continue;let u=r.get(f.reply_to)??[];u.push(f),r.set(f.reply_to,u)}let o=s.files.reduce((f,u)=>f+u.added,0),i=s.files.reduce((f,u)=>f+u.removed,0),d=s.files.findIndex((f)=>c.some((u)=>u.path===f.path)),l=d>=0?d:0,p=`<div class="cc-df-head">${s.title?`<strong>${a(s.title)}</strong>`:""}<span>${X(s.files.length+(s.more??0),"file")} changed</span><span class="cc-df-count"><b class="add">+${o}</b> <b class="del">−${i}</b></span></div>`,g=s.files.map((f,u)=>$e(f,c,r,u===l)).join("");return`<div class="cc-df" data-key="diff-${a(s.id)}">${p}${g}${s.more?`<p class="cc-muted">${X(s.more,"more file")} not shown.</p>`:""}</div>`}).join("")}function ce(t,e){let n=t.run?e.find((u)=>u.id===t.run):e[0];if(!n)return'<p class="cc-empty">Run details are not in the live rows.</p>';let s=E(n.status),c=Z(n.started),r=Z(n.finished),o=c!=null&&r!=null?J(r-c):null,i=n.result?`<section class="cc-run-section"><span class="cc-eyebrow">Answer</span><div class="cc-prose">${F(n.result)}</div></section>`:`<section class="cc-run-section"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${s}"><span class="cc-dot tone-${s}"></span><strong>${a(n.status)}</strong>${n.reason?`<span>${a(n.reason)}</span>`:""}</p></section>`,d=n.produced?.length?`<section class="cc-run-section"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${n.produced.map((u,h)=>{let b=G(u.url??u.href),M=b?D(b,u.title):`<strong>${a(u.title)}</strong>`,y=u.body?`<details class="cc-fold-inline" data-key="prod-${a(n.id)}-${h}"><summary>Read record</summary><div class="cc-prose">${F(u.body)}</div></details>`:"";return`<div class="cc-produced-row" data-key="pr-item-${a(n.id)}-${h}"><div class="cc-produced-head">${u.kind?`<span class="cc-pill">${a(u.kind)}</span>`:""}${M}${u.path?`<code class="cc-path-code">${a(u.path)}</code>`:""}</div>${y}</div>`}).join("")}</div></section>`:"",l=Boolean(n.steps?.length||n.has_steps),p="";if(l){let u=n.steps?.length?`<ol class="cc-run-steps">${n.steps.map((h,b)=>{let y=`<span class="cc-dot tone-${h.ok!==!1?"good":"bad"}"></span><code class="cc-step-tool">${a(h.tool)}</code><span class="cc-step-arg">${a(h.arg??"")}</span><span class="cc-step-meta">${h.duration_ms!=null?`${h.duration_ms}ms`:h.at!=null?Y(h.at):""}</span>`;if(h.input||h.output)return`<li data-key="rstep-${a(n.id)}-${a(h.id??String(b))}"><details><summary>${y}</summary><div class="cc-step-io">${h.input?`<pre class="cc-pre"><code>${a(h.input)}</code></pre>`:""}${h.output?`<pre class="cc-pre"><code>${a(h.output)}</code></pre>`:""}</div></details></li>`;return`<li class="cc-step-plain" data-key="rstep-${a(n.id)}-${a(h.id??String(b))}">${y}</li>`}).join("")}</ol>`:'<p class="cc-muted">Loading tool activity…</p>';p=`<section class="cc-run-section"><details class="cc-fold-inline" data-key="steps-${a(n.id)}" data-cc-steps-run="${a(n.id)}" data-cc-steps-loaded="${n.steps?.length?"1":"0"}"><summary>What it did${n.steps?.length?` <span class="cc-pill">${X(n.steps.length,"step")}</span>`:""}</summary>${u}</details></section>`}let g=[];if(n.dollars!=null)g.push(["Spend",K(n.dollars)]);if(n.model)g.push(["Model",n.model]);if(n.host)g.push(["Host",n.host]);if(o)g.push(["Duration",o]);if(n.tokens)for(let[u,h]of Object.entries(n.tokens))g.push([`${u} tokens`,Number(h).toLocaleString("en-US")]);let f=g.length?`<section class="cc-run-section"><span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${g.map(([u,h])=>`<div class="cc-fact-box"><dt>${a(u)}</dt><dd>${a(h)}</dd></div>`).join("")}</dl></section>`:"";return`<div class="cc-run" data-key="run-${a(n.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${s}">${a(n.status)}</span><strong>${a(n.role)}</strong>${n.title?`<span class="cc-muted">${a(n.title)}</span>`:""}</div>
    ${i}
    ${d}
    ${p}
    ${f}
  </div>`}function nt(t,e){return t.id??`${t.kind}-${e}-${et(t.title??t.kind)}`}function ht(t,e,n){let s=n?t[n]:void 0,c=e?t[e]:void 0,r=t.all,o={};for(let i of[r,c,s]){if(!i)continue;if(i.tasks)o.tasks=i.tasks;if(i.decisions)o.decisions=i.decisions;if(i.prs)o.prs=i.prs;if(i.items)o.items=i.items;if(i.moments)o.moments=i.moments;if(i.metrics)o.metrics=i.metrics;if(i.cost)o.cost=i.cost;if(i.diffs)o.diffs=i.diffs;if(i.runs)o.runs=i.runs;if(i.at!=null)o.at=i.at}return o}function ye(t){return`<section class="cc-glance tone-${a(t.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${a(t.tone)}" aria-hidden="true"></span><strong>${a(t.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${t.changed?`<div><dt>What changed</dt><dd>${$(t.changed)}</dd></div>`:""}
      <div class="next"><dt>Next</dt><dd><strong>${$(t.next)}</strong>${t.why?` <span>${$(t.why)}</span>`:""}</dd></div>
    </dl>
  </section>`}function ft(t,e,n,s){let[c,r=""]=t.split(":");switch(c){case"arch":return dt(JSON.parse(e),s);case"mermaid":return Et(e);case"dot":return Lt(e);case"chart":return lt(JSON.parse(e));case"compare":return Tt(e);case"code":return tt(e,r);default:return`<p class="cc-error">Unknown visual kind: ${a(t)} (${a(n)})</p>`}}function we(t,e,n){let s="scope"in t?t.scope:void 0,c=ht(n.rows,s,t.id);switch(t.kind){case"text":return At(t);case"story":return Ct(t,e,n.storySteps.get(e)??0);case"callout":return zt(t);case"risk":return jt(t);case"compare":return Nt(t);case"before_after":return Ht(t);case"table":return Dt(t);case"options":return _t(t);case"status":return It(t);case"change":return Zt(t,c.prs??[]);case"visual":{let r=t.caption?`<figcaption>${$(t.caption)}</figcaption>`:"",o=ft(t.visual,t.source,e,n.archSelected.get(e));return`<figure class="cc-visual" data-cc-visual="${a(t.visual)}" data-cc-visual-key="${a(e)}">${o}${r}</figure>`}case"diagram":{let r=t.caption?`<figcaption>${$(t.caption)}</figcaption>`:"",o;if(t.arch)o=dt(t.arch,n.archSelected.get(e));else{let i=t.diagram??t.source??"",d=t.format??(i.trim().startsWith("{")?"arch":i.trim().startsWith("digraph")||i.trim().startsWith("graph {")?"dot":"mermaid");o=ft(d,i,e,n.archSelected.get(e))}return`<figure class="cc-visual" data-cc-visual-key="${a(e)}">${o}${r}</figure>`}case"graph":{let r=t.format??(t.source.trim().startsWith("digraph")||t.source.trim().startsWith("graph {")?"dot":"mermaid"),o=t.caption?`<figcaption>${$(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="${a(r)}" data-cc-visual-key="${a(e)}">${ft(r,t.source,e)}${o}</figure>`}case"chart":{let r=t.caption?`<figcaption>${$(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${a(e)}">${lt(t)}${r}</figure>`}case"code":{let r=t.caption?`<figcaption>${$(t.caption)}</figcaption>`:"";return`<figure class="cc-visual" data-cc-visual="code">${tt(t.source,t.language??"")}${r}</figure>`}case"diff":return ne(t,c.diffs??[]);case"tasks":{let r=t.items?.length?(c.tasks??[]).filter((o)=>t.items.includes(o.id)):c.tasks??[];return Pt(t,r,n.now)}case"waits":return Ot(t,e,c.decisions??[],c.prs??[],n.waitsIndex.get(e)??0);case"approve":return Ut(t,e,c.prs??[],n.approvePicks.get(e));case"cards":return Kt(t,c.decisions??[],c.prs??[],c.items??[]);case"live":return Yt(t,c.items??[]);case"progress":return Gt(t,c.items??[]);case"stack":return Xt(t,c.prs??[]);case"staging":return Jt(t,c.prs??[]);case"path":return Vt(t,c.items??[]);case"timeline":return Qt(t,c.moments??[]);case"metrics":return te(c.metrics);case"cost":return ee(c.cost);case"run":return ce(t,c.runs??[]);case"custom":{let r=t.height??260;return`<div class="cc-custom-host" data-key="custom-host-${a(e)}" data-preserve data-cc-custom-key="${a(e)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${a(t.title||"Custom interactive view")}" style="height:${r}px" data-cc-frame="${a(e)}"></iframe></div>`}}}function mt(t,e,n,s=!1){let c=we(t,e,n);if(t.kind==="callout"||t.kind==="risk")return`<section class="cc-block kind-${t.kind}" data-key="${a(e)}" data-cc-block="${t.kind}">${c}</section>`;let r=t.text&&t.kind!=="text"&&t.kind!=="status"&&!t.fold,o=!s&&t.title?`<h2 class="cc-block-title">${a(t.title)}</h2>`:"",i=!s&&r?`<p class="cc-block-intro">${$(t.text)}</p>`:"",d=`${o}${i}${c}`;if(s)return`<div class="cc-tab-inner" data-key="${a(e)}" data-cc-block="${t.kind}">${d}</div>`;return`<section class="cc-block kind-${t.kind}" data-key="${a(e)}" data-cc-block="${t.kind}">${d}</section>`}function se(t,e){let n=[],s=new Set;for(let c=0;c<t.blocks.length;c++){let r=t.blocks[c],o=nt(r,c);if(r.group){if(s.has(r.group))continue;s.add(r.group);let i=r.group,d=t.blocks.map((u,h)=>({b:u,key:nt(u,h)})).filter((u)=>u.b.group===i),l=`grp-${et(i)}`,p=Math.min(e.groupTabs.get(l)??0,d.length-1),g=d[p],f=d.map((u,h)=>{let b=u.b.title||u.b.kind.replace(/_/g," ");return`<button type="button" role="tab" aria-selected="${h===p}" class="cc-tab${h===p?" on":""}" data-cc-tab="${a(l)}" data-index="${h}">${a(b)}</button>`}).join("");n.push(`<section class="cc-block cc-tabs" data-key="${a(l)}" data-cc-group-key="${a(l)}" data-cc-group-len="${d.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${a(i)}</h2><div class="cc-tablist" role="tablist">${f}</div></div><div class="cc-tabpanel" role="tabpanel">${mt(g.b,g.key,e,!0)}</div></section>`);continue}if(r.fold){let i=r.title||r.kind.replace(/_/g," "),d=r.text&&r.kind!=="text"&&r.kind!=="callout"&&r.kind!=="risk"&&r.kind!=="status"?`<span>${a(r.text)}</span>`:"";n.push(`<details class="cc-block cc-fold" data-key="fold-${a(o)}"><summary><strong>${a(i)}</strong>${d}</summary><div class="cc-fold-body">${mt(r,o,e,!0)}</div></details>`);continue}n.push(mt(r,o,e))}return`<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      <h1 class="cc-page-title">${a(t.title)}</h1>
      ${t.summary?`<p class="cc-page-summary">${$(t.summary)}</p>`:""}
    </header>
    ${t.glance?ye(t.glance):""}
    <div class="cc-blocks">${n.join("")}</div>
  </article>`}class xt extends HTMLElement{#t;#i;#n=null;#s={};#d=null;#l=null;#a=new Map;#p=new Map;#r=new Map;#f=new Map;#m=new Map;#o=new Map;#g=new Map;#u;constructor(){super();this.#t=this.attachShadow({mode:"open"});let t=document.createElement("style");t.textContent=wt,this.#i=document.createElement("div"),this.#i.className="cc-mount",this.#t.append(t,this.#i),this.#t.addEventListener("click",(e)=>this.#$(e)),this.#t.addEventListener("change",(e)=>this.#y(e)),this.#t.addEventListener("input",(e)=>this.#w(e)),this.#t.addEventListener("submit",(e)=>this.#M(e)),this.#t.addEventListener("toggle",(e)=>this.#k(e),!0),this.addEventListener("keydown",(e)=>this.#S(e)),this.#u=(e)=>this.#v(e)}connectedCallback(){if(window.addEventListener("message",this.#u),this.#n)this.#e()}disconnectedCallback(){window.removeEventListener("message",this.#u)}get doc(){return this.#n}set doc(t){this.#n=t,this.#e()}get rows(){return this.#s}set rows(t){this.#s={...t},this.#e()}get now(){return this.#d}set now(t){if(this.#d=t,this.#n)this.#e()}get visualRenderer(){return this.#l}set visualRenderer(t){if(this.#l=t,this.#n)this.#e()}updateRows(t,e){if(typeof t==="string")this.#s={...this.#s,[t]:{...this.#s[t]??{},...e??{}}};else{let n={...this.#s};for(let[s,c]of Object.entries(t))n[s]={...n[s]??{},...c};this.#s=n}this.#e()}completeResponse(t,e){let n=this.#g.get(t);if(!n)return;if(e.done||e.error)this.#g.delete(t);this.#o.get(n)?.iframe.contentWindow?.postMessage({type:"cc-ui:completion",requestId:t,delta:e.delta,done:e.done,error:e.error},"*")}#c(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#e(){if(!this.#n){this.#i.replaceChildren(),this.dataset.ccState="empty";return}this.dataset.ccState="drawing";let t={rows:this.#s,now:this.#d??Date.now(),storySteps:this.#a,groupTabs:this.#p,waitsIndex:this.#r,approvePicks:this.#f,archSelected:this.#m},e=se(this.#n,t);if(vt(this.#i,e),this.#b(),this.#l)this.#x();this.dataset.ccState="ready"}#x(){let t=this.#l;if(!t||!this.#n)return;for(let e=0;e<this.#n.blocks.length;e++){let n=this.#n.blocks[e];if(n.kind!=="visual")continue;let s=nt(n,e),c=this.#t.querySelector(`[data-cc-visual-key="${CSS.escape(s)}"]`);if(c)t(c,n.visual,n.source)}}#b(){if(!this.#n)return;let t=new Map;for(let e=0;e<this.#n.blocks.length;e++){let n=this.#n.blocks[e];if(n.kind==="custom")t.set(nt(n,e),n)}for(let[e]of this.#o)if(!t.has(e))this.#o.delete(e);for(let[e,n]of t){let s=this.#t.querySelector(`iframe[data-cc-frame="${CSS.escape(e)}"]`);if(!s)continue;let c=et(`${n.html??""}
${n.css??""}
${n.code??""}`),r=this.#o.get(e);if(!r||r.iframe!==s||r.digest!==c){let o={iframe:s,block:n,key:e,digest:c,ready:!1};this.#o.set(e,o),s.dataset.kitState="loading",s.srcdoc=yt(e,n)}else if(r.block=n,r.ready)this.#h(r)}}#h(t){let e=t.block.scope??"all",n=ht(this.#s,t.block.scope,t.block.id);t.iframe.contentWindow?.postMessage({type:"cc-ui:rows",scope:e,rows:n,now:this.#d??Date.now()},"*")}#v(t){if(!t.data||typeof t.data!=="object")return;let e=t.data,n=typeof e.id==="string"?e.id:"",s=this.#o.get(n);if(!s||t.source!==s.iframe.contentWindow)return;switch(e.type){case"cc-ui:ready":s.ready=!0,this.#h(s);break;case"cc-ui:height":if(typeof e.height==="number"&&e.height>0){let c=s.block.height??80;s.iframe.style.height=`${Math.max(c,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:state":if(typeof e.state==="string")s.iframe.dataset.kitState=e.state;if(typeof e.error==="string")s.iframe.dataset.kitError=e.error;if(typeof e.overflow==="boolean")s.iframe.dataset.kitOverflow=String(e.overflow);if(typeof e.height==="number"&&e.height>0){let c=s.block.height??80;s.iframe.style.height=`${Math.max(c,Math.min(2400,Math.ceil(e.height)))}px`}break;case"cc-ui:error":if(typeof e.message==="string")s.iframe.dataset.kitError=s.iframe.dataset.kitError?`${s.iframe.dataset.kitError}; ${e.message}`:e.message;break;case"cc-ui:answer":if(typeof e.card==="string"&&typeof e.label==="string")this.#c("cc-answer",{card:e.card,label:e.label,fromCustom:!0});break;case"cc-ui:answers":if(Array.isArray(e.picks)&&e.picks.length)this.#c("cc-answers",{picks:e.picks,fromCustom:!0});break;case"cc-ui:ask":if(typeof e.text==="string"&&e.text.trim())this.#c("cc-ask",{text:e.text,about:e.about,fromCustom:!0});break;case"cc-ui:open":if(typeof e.route==="string")this.#c("cc-open",{route:e.route,fromCustom:!0});break;case"cc-ui:model":if(typeof e.requestId==="string"&&Array.isArray(e.messages))this.#g.set(e.requestId,n),this.#c("cc-model",{id:e.requestId,messages:e.messages,fromCustom:!0});break}}#$(t){let e=t.target;if(!(e instanceof Element))return;let n=e.closest("[data-cc-open]");if(n?.dataset.ccOpen){t.preventDefault(),this.#c("cc-open",{route:n.dataset.ccOpen});return}let s=e.closest("[data-cc-answer]");if(s&&!s.disabled&&s.dataset.ccAnswer&&s.dataset.ccLabel){this.#c("cc-answer",{card:s.dataset.ccAnswer,label:s.dataset.ccLabel,...s.dataset.ccHead?{head:s.dataset.ccHead}:{}});return}let c=e.closest("[data-cc-batch]");if(c&&!c.disabled&&c.dataset.ccBatch){let l=c.dataset.ccBatch,g=Array.from(this.#t.querySelectorAll(`input[data-cc-pick="${CSS.escape(l)}"]:checked:not(:disabled)`)).map((f)=>({card:f.dataset.ccCard??"",label:f.dataset.ccLabel??"Approve"})).filter((f)=>f.card);if(g.length)this.#c("cc-answers",{picks:g});return}let r=e.closest("[data-cc-step]");if(r?.dataset.ccStep&&r.dataset.index!=null){this.#a.set(r.dataset.ccStep,Number(r.dataset.index)),this.#e();return}let o=e.closest("[data-cc-tab]");if(o?.dataset.ccTab&&o.dataset.index!=null){this.#p.set(o.dataset.ccTab,Number(o.dataset.index)),this.#e();return}let i=e.closest("[data-cc-wait]");if(i&&!i.disabled&&i.dataset.ccWait&&i.dataset.index!=null){this.#r.set(i.dataset.ccWait,Number(i.dataset.index)),this.#e();return}let d=e.closest("[data-arch-node]");if(d){let l=d.closest("[data-cc-visual-key]"),p=d.getAttribute("data-arch-node");if(l?.dataset.ccVisualKey&&p)this.#m.set(l.dataset.ccVisualKey,p),this.#e()}}#y(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement))return;if(e instanceof HTMLInputElement&&e.dataset.ccPick){let n=e.dataset.ccPick,s=Array.from(this.#t.querySelectorAll(`input[data-cc-pick="${CSS.escape(n)}"]`)),c=new Set;for(let o of s)if(o.checked&&o.dataset.ccCard)c.add(o.dataset.ccCard);this.#f.set(n,c);let r=this.#t.querySelector(`button[data-cc-batch="${CSS.escape(n)}"]`);if(r)r.disabled=c.size===0,r.textContent=c.size===s.length&&c.size>1?`Approve all ${c.size}`:`Approve ${c.size}`;return}if(e.name){let n=e.closest("[data-cc-block]");this.#c("cc-input",{name:e.name,value:e.value,blockId:n?.dataset.key})}}#w(t){let e=t.target;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||e.dataset.ccPick||!e.name)return;let n=e.closest("[data-cc-block]");this.#c("cc-input",{name:e.name,value:e.value,blockId:n?.dataset.key})}#k(t){let e=t.target;if(!(e instanceof HTMLDetailsElement))return;if(e.open&&e.dataset.ccStepsRun&&e.dataset.ccStepsLoaded==="0")this.#c("cc-load-steps",{run:e.dataset.ccStepsRun})}#M(t){let e=t.target;if(!(e instanceof HTMLFormElement))return;t.preventDefault();let n=e.querySelector("textarea, input[type='text']"),s=n?.value.trim()??"";if(!s)return;if(this.#c("cc-ask",{text:s,about:e.dataset.ccAsk}),n)n.value=""}#S(t){if(t.metaKey||t.ctrlKey||t.altKey)return;if(t.composedPath().some((n)=>n instanceof HTMLInputElement||n instanceof HTMLTextAreaElement||n instanceof HTMLSelectElement))return;if(t.key==="j"||t.key==="ArrowRight"){let n=this.#t.querySelector("[data-cc-waits-key]");if(n?.dataset.ccWaitsKey){let c=n.dataset.ccWaitsKey,r=Number(n.dataset.ccWaitsLen??0),o=this.#r.get(c)??0;if(o<r-1)t.preventDefault(),this.#r.set(c,o+1),this.#e();return}let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let c=s.dataset.ccStoryKey,r=Number(s.dataset.ccStoryLen??0),o=this.#a.get(c)??0;if(o<r-1)t.preventDefault(),this.#a.set(c,o+1),this.#e()}return}if(t.key==="k"||t.key==="ArrowLeft"){let n=this.#t.querySelector("[data-cc-waits-key]");if(n?.dataset.ccWaitsKey){let c=n.dataset.ccWaitsKey,r=this.#r.get(c)??0;if(r>0)t.preventDefault(),this.#r.set(c,r-1),this.#e();return}let s=this.#t.querySelector("[data-cc-story-key]");if(s?.dataset.ccStoryKey){let c=s.dataset.ccStoryKey,r=this.#a.get(c)??0;if(r>0)t.preventDefault(),this.#a.set(c,r-1),this.#e()}return}if(t.key==="["||t.key==="]"){let n=this.#t.querySelector("[data-cc-group-key]");if(n?.dataset.ccGroupKey){let s=n.dataset.ccGroupKey,c=Number(n.dataset.ccGroupLen??0);if(c>1){t.preventDefault();let o=((this.#p.get(s)??0)+(t.key==="]"?1:-1)+c)%c;this.#p.set(s,o),this.#e()}}return}if(/^[1-9]$/.test(t.key)){let n=this.#t.querySelector(`button[data-key-idx="${t.key}"]:not(:disabled)`);if(n)t.preventDefault(),n.click();return}if(t.key==="a"||t.key==="h"){let n=t.key==="a"?"Approve":"Hold",s=this.#t.querySelector(`button[data-cc-answer][data-cc-label="${n}"]:not(:disabled)`);if(s)t.preventDefault(),s.click()}}}function ae(t="cc-page"){if(typeof customElements<"u"&&!customElements.get(t))customElements.define(t,xt)}ae();export{ae as defineCcPage,xt as CcPage};
