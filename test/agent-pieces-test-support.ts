import { resolve } from "node:path";
import type { AgentLane, AgentQueuedTask } from "../src/pieces/agent-lanes/index.tsx";
import type { AgentTask } from "../src/pieces/agent-task-card/index.tsx";

export const REPO_ROOT = resolve(import.meta.dir, "..");

export const VIEWPORTS = [
  { name: "desktop-1280", width: 1280, height: 900, hasTouch: false },
  { name: "phone-390", width: 390, height: 844, hasTouch: true },
] as const;

export const INVENTED_REPLAY_AS_OF = "6:45 AM";

export const INVENTED_LANES: readonly AgentLane[] = [
  {
    id: "builder",
    role: "Builder",
    status: "working",
    runId: "B2",
    taskId: "T-14",
    taskTitle: "map labels",
    reworkCount: 1,
  },
  {
    id: "researcher",
    role: "Researcher",
    status: "working",
    runId: "S5",
    taskId: "T-15",
    taskTitle: "phone spacing",
  },
  {
    id: "reviewer",
    role: "Reviewer",
    status: "idle",
    detail: "Waiting for next reviewable run",
  },
];

export const INVENTED_QUEUED: readonly AgentQueuedTask[] = [
  {
    id: "T-16",
    waitReason: "Waits on dec-A since 2:10 AM",
  },
];

export const INVENTED_T14_TASK: AgentTask = {
  id: "T-14",
  title: "map labels",
  status: "Completed",
  historyAsOf: "8 AM",
  totalDuration: "56 min",
  totalCost: "$5.28",
  reworkCount: 1,
  runs: [
    {
      id: "R1",
      kind: "research",
      window: "6:02–6:11",
      cost: "$0.84",
      outcome: "completed",
    },
    {
      id: "B1",
      kind: "build",
      window: "6:12–6:31",
      cost: "$2.10",
      outcome: "completed",
    },
    {
      id: "V1",
      kind: "review",
      window: "6:32–6:40",
      cost: "$0.66",
      outcome: "sent-back",
      note: "label still overlaps at 390 px",
    },
    {
      id: "B2",
      kind: "build",
      window: "6:41–6:52",
      cost: "$1.20",
      outcome: "completed",
    },
    {
      id: "V2",
      kind: "review",
      window: "6:53–6:58",
      cost: "$0.48",
      outcome: "passed",
    },
  ],
};

export const INVENTED_T15_TASK: AgentTask = {
  id: "T-15",
  title: "phone spacing",
  status: "In progress",
  historyAsOf: "8 AM",
  totalDuration: "14 min",
  totalCost: "$1.05",
  runs: [
    {
      id: "S5",
      kind: "research",
      window: "6:36–6:50",
      cost: "$1.05",
      outcome: "completed",
    },
  ],
};

export const INVENTED_TASKS_BY_ID: Readonly<Record<string, AgentTask>> = {
  "T-14": INVENTED_T14_TASK,
  "T-15": INVENTED_T15_TASK,
};

interface HarnessAssets {
  css: string;
  js: string;
}

let cachedAssets: Promise<HarnessAssets> | null = null;

export function getAgentPiecesAssets(): Promise<HarnessAssets> {
  if (!cachedAssets) {
    cachedAssets = (async () => {
      const twCli = resolve(REPO_ROOT, "node_modules/.bin/tailwindcss");
      const tw = Bun.spawnSync(
        [
          twCli,
          "-i",
          resolve(REPO_ROOT, "test/agent-pieces-harness.css"),
          "--minify",
        ],
        { cwd: REPO_ROOT, stdout: "pipe", stderr: "pipe" },
      );
      if (tw.exitCode !== 0) {
        const stderr = new TextDecoder().decode(tw.stderr).trim();
        throw new Error(
          `tailwindcss exited with ${tw.exitCode ?? 1}: ${stderr}`,
        );
      }
      const css = new TextDecoder().decode(tw.stdout).trim();

      const built = await Bun.build({
        entrypoints: [resolve(REPO_ROOT, "test/agent-pieces-harness.ts")],
        target: "browser",
        format: "esm",
        define: {
          "process.env.NODE_ENV": JSON.stringify("production"),
        },
      });
      if (!built.success) {
        throw new Error(built.logs.map((l) => l.message).join("\n"));
      }
      const output = built.outputs[0];
      if (!output) {
        throw new Error("Bun.build produced no harness output");
      }
      const js = await output.text();
      return { css, js };
    })().catch((err) => {
      cachedAssets = null;
      throw err;
    });
  }
  return cachedAssets;
}

export function startHarnessServer(
  assets: HarnessAssets,
  bodyScript: string,
  title: string,
) {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href="data:," />
    <title>${title}</title>
    <style>${assets.css}</style>
    <style>
      body {
        margin: 0;
        padding: 16px;
        background: var(--background);
        color: var(--foreground);
        font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      main {
        display: grid;
        gap: 12px;
        max-width: 960px;
        margin: 0 auto;
      }
    </style>
  </head>
  <body>
    <main>
      <button id="before-btn" type="button">Before piece</button>
      <div id="piece-host"></div>
      <button id="after-btn" type="button">After piece</button>
    </main>
    <script type="module">
      import "/harness.js";
      ${bodyScript}
    </script>
  </body>
</html>`;

  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const pathname = new URL(req.url).pathname;
      if (pathname === "/" || pathname === "/index.html") {
        return new Response(html, {
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      }
      if (pathname === "/harness.js") {
        return new Response(assets.js, {
          headers: { "content-type": "text/javascript; charset=utf-8" },
        });
      }
      return new Response("Not Found", { status: 404 });
    },
  });
}
