import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import Ajv2020 from "ajv/dist/2020";
import { mountAnswerPick, type AnswerPickHandle, type MountAnswerPickOptions } from "cc-ui/answer-pick";
import {
  mount as mountCompare,
  type CompareHandle,
  type CompareMountOptions,
  type CompareSpec,
} from "cc-ui/compare";
import {
  mount as mountDisclosure,
  mountDisclosureCard,
  type DisclosureCardHandle,
  type DisclosureCardSpec,
} from "cc-ui/disclosure-card";
import { BLOCK_EXAMPLES, COMPOSITE_EXAMPLE } from "../src/examples.ts";
import { safeHref } from "../src/lib/dom.ts";
import { PAGE_SCHEMA } from "../src/schema.ts";
import { validatePageDoc } from "../src/validate.ts";
import shop from "./fixtures/arch-shop.json";

const distDir = resolve(import.meta.dir, "..", "dist");
const distSchemaPath = resolve(distDir, "page.schema.json");
const distSchema = JSON.parse(readFileSync(distSchemaPath, "utf8"));
const distAjv = new Ajv2020({ allErrors: true, strict: false });
const distValidate = distAjv.compile(distSchema);

const srcArchSchema = JSON.parse(readFileSync(resolve(import.meta.dir, "..", "src", "arch-map.schema.json"), "utf8"));
const distArchSchema = JSON.parse(readFileSync(resolve(distDir, "arch-map.schema.json"), "utf8"));
const distArchValidate = distAjv.compile(distArchSchema);

describe("page.schema.json", () => {
  test("dist/page.schema.json matches source schema", () => {
    expect(distSchema).toEqual(PAGE_SCHEMA);
  });

  for (const example of BLOCK_EXAMPLES) {
    test(`validates example: ${example.id} (${example.kind})`, () => {
      expect(distValidate(example.doc)).toBe(true);
      const res = validatePageDoc(example.doc);
      expect(res.valid).toBe(true);
      expect(res.errors).toEqual([]);
    });
  }

  test("validates composite full-page example", () => {
    expect(distValidate(COMPOSITE_EXAMPLE.doc)).toBe(true);
    const res = validatePageDoc(COMPOSITE_EXAMPLE.doc);
    expect(res.valid).toBe(true);
  });

  test("every block kind in PAGE_SCHEMA has an example in BLOCK_EXAMPLES", () => {
    const schemaKinds = PAGE_SCHEMA.$defs.block.oneOf.map((b) => b.properties.kind.const);
    const exampleKinds = new Set(BLOCK_EXAMPLES.map((e) => e.kind));
    for (const kind of schemaKinds) {
      expect(exampleKinds.has(kind)).toBe(true);
    }
  });

  test("cc-ui validate CLI accepts new media and PR card examples", () => {
    const cli = resolve(import.meta.dir, "..", "bin", "cc-ui.ts");
    for (const id of ["video", "image", "before_after-images", "change"]) {
      const example = BLOCK_EXAMPLES.find((e) => e.id === id);
      expect(example).toBeDefined();
      const proc = Bun.spawnSync(["bun", cli, "validate", "-"], {
        stdin: Buffer.from(JSON.stringify(example!.doc)),
      });
      expect(proc.exitCode).toBe(0);
      expect(proc.stdout.toString().trim()).toBe("valid");
    }
  });

  test("validates README video, image, before_after image pair, and change examples and rejects unsafe inputs", () => {
    const readme = readFileSync(resolve(import.meta.dir, "..", "README.md"), "utf8");
    for (const heading of ["### `video`", "### `image`", "### `change`"]) {
      const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const match = readme.match(new RegExp(`${escaped}[\\s\\S]*?\`\`\`json\\n([\\s\\S]*?)\\n\`\`\``));
      expect(match).not.toBeNull();
      const doc = JSON.parse(match![1]!);
      expect(distValidate(doc)).toBe(true);
      expect(validatePageDoc(doc).valid).toBe(true);
    }

    expect(
      validatePageDoc({
        title: "Remote and local media",
        blocks: [
          {
            kind: "video",
            src: "https://cdn.example.com/demos/pr-9801.mp4?sig=abc",
            poster: "./poster.png",
            alt: "Demo clip",
            chapters: [
              { at: 0, label: "Intro" },
              { at: 12.5, label: "Result" },
            ],
          },
          { kind: "image", src: "./shot.png", alt: "Screenshot", caption: "Local image" },
          {
            kind: "before_after",
            before: { src: "./before.png", alt: "Before" },
            after: { src: "https://cdn.example.com/after.png", alt: "After" },
          },
        ],
      }).valid,
    ).toBe(true);

    expect(
      validatePageDoc({
        title: "Bad video src",
        blocks: [{ kind: "video", src: "javascript:alert(1)" }],
      }).valid,
    ).toBe(false);

    expect(
      validatePageDoc({
        title: "Bad video poster",
        blocks: [{ kind: "video", src: "./clip.webm", poster: "data:text/html,<script>alert(1)</script>" }],
      }).valid,
    ).toBe(false);

    expect(
      validatePageDoc({
        title: "Negative chapter",
        blocks: [{ kind: "video", src: "./clip.webm", chapters: [{ at: -1, label: "Bad" }] }],
      }).valid,
    ).toBe(false);

    expect(
      validatePageDoc({
        title: "Image missing alt",
        blocks: [{ kind: "image", src: "./shot.png" }],
      }).valid,
    ).toBe(false);

    expect(
      validatePageDoc({
        title: "Unsafe image protocol",
        blocks: [{ kind: "image", src: "file:///etc/passwd", alt: "Blocked" }],
      }).valid,
    ).toBe(false);

    expect(
      validatePageDoc({
        title: "Protocol-relative image",
        blocks: [{ kind: "image", src: "//evil.example/a.png", alt: "Blocked" }],
      }).valid,
    ).toBe(false);

    expect(
      validatePageDoc({
        title: "Unsafe before_after image",
        blocks: [
          {
            kind: "before_after",
            before: { src: "javascript:alert(1)", alt: "Bad" },
            after: { src: "./after.png", alt: "Good" },
          },
        ],
      }).valid,
    ).toBe(false);

    expect(
      validatePageDoc({
        title: "Empty change block",
        blocks: [{ kind: "change", title: "Missing id" }],
      }).valid,
    ).toBe(false);

    expect(
      validatePageDoc({
        title: "Unsafe change media",
        blocks: [
          {
            kind: "change",
            repo: "acme/shop",
            number: 9801,
            media: [{ kind: "video", src: "javascript:alert(1)" }],
          },
        ],
      }).valid,
    ).toBe(false);

    expect(
      validatePageDoc({
        title: "Invalid change arch diagram",
        blocks: [
          {
            kind: "change",
            repo: "acme/shop",
            number: 9801,
            diagrams: [
              {
                arch: {
                  arch: 1,
                  name: "broken",
                  title: "Broken",
                  groups: [{ id: "proc", label: "Orphan", kind: "process" }],
                  nodes: [{ id: "svc", kind: "service", name: "API", role: "Handles requests", group: "proc" }],
                },
              },
            ],
          },
        ],
      }).valid,
    ).toBe(false);
  });

  test("validates README run example and bound run shape", () => {
    const readme = readFileSync(resolve(import.meta.dir, "..", "README.md"), "utf8");
    const match = readme.match(/### `run`[\s\S]*?```json\n([\s\S]*?)\n```/);
    expect(match).not.toBeNull();
    const readmeRunDoc = JSON.parse(match![1]!);
    expect(distValidate(readmeRunDoc)).toBe(true);
    expect(validatePageDoc(readmeRunDoc).valid).toBe(true);

    const boundRunDoc = {
      title: "Bound run",
      blocks: [{ kind: "run", run: "run-1092", scope: "lane:shopdb-v2" }],
    };
    expect(distValidate(boundRunDoc)).toBe(true);
    expect(validatePageDoc(boundRunDoc).valid).toBe(true);

    const describedStepDoc = {
      title: "Run with narrated step",
      blocks: [
        {
          kind: "run",
          run: "run-1092",
          steps: [{ id: "s1", tool: "shell", arg: "pytest", description: "Run unit tests", ok: true }],
        },
      ],
    };
    expect(distValidate(describedStepDoc)).toBe(true);
    expect(validatePageDoc(describedStepDoc).valid).toBe(true);
  });

  test("rejects malformed run blocks", () => {
    expect(validatePageDoc({ title: "Empty run", blocks: [{ kind: "run" }] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Negative spend", blocks: [{ kind: "run", run: "run-1", dollars: -1 }] }).valid).toBe(false);
    expect(
      validatePageDoc({ title: "Negative tokens", blocks: [{ kind: "run", run: "run-1", tokens: { input: -5 } }] }).valid,
    ).toBe(false);
    expect(
      validatePageDoc({ title: "Produced without title", blocks: [{ kind: "run", run: "run-1", produced: [{ path: "a.md" }] }] }).valid,
    ).toBe(false);
    expect(
      validatePageDoc({ title: "Step without tool", blocks: [{ kind: "run", run: "run-1", steps: [{ arg: "ls" }] }] }).valid,
    ).toBe(false);
    expect(
      validatePageDoc({ title: "Run extra prop", blocks: [{ kind: "run", run: "run-1", extra: true }] }).valid,
    ).toBe(false);
  });

  test("accepts a diagram with either arch or source and rejects removed kinds", () => {
    expect(validatePageDoc({ title: "Mermaid", blocks: [{ kind: "diagram", source: "flowchart LR\n  A --> B" }] }).valid).toBe(true);
    expect(validatePageDoc({ title: "Dot", blocks: [{ kind: "diagram", format: "dot", source: "digraph { a -> b }" }] }).valid).toBe(true);
    expect(validatePageDoc({ title: "Empty diagram", blocks: [{ kind: "diagram", caption: "Nothing" }] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Both", blocks: [{ kind: "diagram", arch: shop, source: "flowchart LR" }] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Arch format", blocks: [{ kind: "diagram", format: "arch", source: "{}" }] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Old field", blocks: [{ kind: "diagram", diagram: "flowchart LR" }] }).valid).toBe(false);
    for (const kind of ["visual", "graph", "staging", "stack", "approve", "waits", "cost", "metrics"]) {
      expect(validatePageDoc({ title: "Removed", blocks: [{ kind, source: "x", visual: "mermaid", scope: "all" }] }).valid).toBe(false);
    }
  });

  test("validates every supported scope form", () => {
    for (const scope of ["ask:ask-1072", "lane:shopdb-v2", "project:shop", "shopdb-v2", "all"]) {
      const doc = { title: "Scope check", blocks: [{ kind: "tasks", scope }] };
      expect(validatePageDoc(doc).valid).toBe(true);
    }
  });

  test("rejects invalid scopes, unknown kinds, bad options, and bad tables", () => {
    expect(validatePageDoc({ title: "Bad scope", blocks: [{ kind: "tasks", scope: "" }] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Empty blocks", blocks: [] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Unknown", blocks: [{ kind: "unknown_widget" }] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Extra prop", blocks: [{ kind: "text", text: "ok", bogus: 1 }] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Empty custom", blocks: [{ kind: "custom", height: 200 }] }).valid).toBe(false);
    expect(
      validatePageDoc({
        title: "Bad table width",
        blocks: [{ kind: "table", columns: ["A", "B"], rows: [["only-one"]] }],
      }).valid,
    ).toBe(false);
    expect(
      validatePageDoc({
        title: "Bad recommended option",
        blocks: [
          {
            kind: "options",
            recommended: "Missing",
            options: [{ label: "Alpha" }, { label: "Beta" }],
          },
        ],
      }).valid,
    ).toBe(false);
    expect(
      validatePageDoc({
        title: "Label too long",
        blocks: [
          {
            kind: "options",
            options: [{ label: "A".repeat(31) }, { label: "Beta" }],
          },
        ],
      }).valid,
    ).toBe(false);
  });

  test("dist/arch-map.schema.json matches source and validates arch-shop fixture standalone and inside diagram", () => {
    expect(distArchSchema).toEqual(srcArchSchema);
    expect(distArchValidate(shop)).toBe(true);

    const pageDoc = {
      title: "Bookshop Architecture",
      blocks: [{ kind: "diagram", title: "Bookshop", arch: shop }],
    };
    expect(distValidate(pageDoc)).toBe(true);
    expect(validatePageDoc(pageDoc).valid).toBe(true);
  });

  test("validates README diagram example and rejects semantically invalid arch blocks", () => {
    const readme = readFileSync(resolve(import.meta.dir, "..", "README.md"), "utf8");
    const match = readme.match(/### `diagram`[\s\S]*?```json\n([\s\S]*?)\n```/);
    expect(match).not.toBeNull();
    const readmeDiagramDoc = JSON.parse(match![1]!);
    expect(distValidate(readmeDiagramDoc)).toBe(true);
    expect(validatePageDoc(readmeDiagramDoc).valid).toBe(true);

    const badArchDoc = {
      title: "Invalid arch",
      blocks: [
        {
          kind: "diagram",
          arch: {
            arch: 1,
            name: "broken",
            title: "Broken arch",
            groups: [{ id: "proc", label: "Orphan process", kind: "process" }],
            nodes: [{ id: "svc", kind: "service", name: "API", role: "Handles requests", group: "proc" }],
          },
        },
      ],
    };
    expect(validatePageDoc(badArchDoc).valid).toBe(false);
  });

  test("dist ESM bundles are standalone with zero runtime imports and expected exports", () => {
    const transpiler = new Bun.Transpiler({ loader: "js" });
    const ccPage = transpiler.scan(readFileSync(resolve(distDir, "cc-page.js"), "utf8"));
    const archMap = transpiler.scan(readFileSync(resolve(distDir, "arch-map.js"), "utf8"));
    const systemMap = transpiler.scan(readFileSync(resolve(distDir, "system-map.js"), "utf8"));
    const disclosureCard = transpiler.scan(readFileSync(resolve(distDir, "disclosure-card.js"), "utf8"));

    expect(ccPage.imports).toEqual([]);
    expect(ccPage.exports.sort()).toEqual(["CcPage", "defineCcPage"]);

    expect(archMap.imports).toEqual([]);
    expect(archMap.exports.sort()).toEqual(["mount", "project", "toMarkdown", "validate"]);

    expect(systemMap.imports).toEqual([]);
    expect(systemMap.exports.sort()).toEqual(["mount", "validate"]);

    expect(disclosureCard.imports).toEqual([]);
    expect(disclosureCard.exports.sort()).toEqual(["mount", "mountDisclosureCard"]);
  });

  test("package exports resolve cc-ui/answer-pick, cc-ui/compare, and cc-ui/disclosure-card mount functions", () => {
    const answerPickMount: (host: Element, options?: MountAnswerPickOptions) => AnswerPickHandle = mountAnswerPick;
    const compareMount: (host: HTMLElement, spec: CompareSpec, opts?: CompareMountOptions) => CompareHandle =
      mountCompare;
    const disclosureMount: (host: HTMLElement, spec: DisclosureCardSpec) => DisclosureCardHandle = mountDisclosure;
    const disclosureNamedMount: (host: HTMLElement, spec: DisclosureCardSpec) => DisclosureCardHandle =
      mountDisclosureCard;

    expect(typeof answerPickMount).toBe("function");
    expect(typeof compareMount).toBe("function");
    expect(typeof disclosureMount).toBe("function");
    expect(disclosureMount).toBe(disclosureNamedMount);
  });

  test("inline forms for table tones, status items, path how-to, tasks, progress, timeline, and tab validate", () => {
    const validDoc = {
      title: "Inline Authoring Coverage",
      blocks: [
        {
          kind: "table",
          columns: ["Service", "State"],
          rows: [
            ["checkout-api", { text: "Healthy", tone: "good" }],
            { cells: ["search-index", { text: "Held", tone: "bad" }], tone: "bad" },
          ],
        },
        {
          kind: "status",
          items: [
            { label: "WAL core", state: "done", text: "14 proofs green" },
            { state: "working", text: "Replaying staging" },
          ],
        },
        {
          kind: "path",
          steps: [
            { label: "Run verifier", state: "done", text: "Run `cargo verus verify`." },
            {
              label: "Inspect snapshot",
              image: { src: "./metrics.png", alt: "Metrics snapshot", caption: "Expected output" },
            },
          ],
        },
        {
          kind: "progress",
          steps: [
            { label: "Schema", state: "done", done: 3, total: 3 },
            { label: "Cutover", state: "working" },
          ],
        },
        {
          kind: "tasks",
          tasks: [
            { title: "Isolate WAL core", state: "done", role: "Builder" },
            { title: "Flip canary", state: "working", detail: "Monitoring p99", href: "./notes.md" },
          ],
        },
        {
          kind: "timeline",
          events: [
            { at: "2026-12-16", kind: "live", tone: "good", text: "Canary live" },
            { at: "Day 1", text: "Benchmark started" },
          ],
        },
        {
          kind: "text",
          group: "Notes",
          tab: "Overview",
          text: "Local link [guide](./guide.md) and parent link [report](../report.pdf).",
        },
      ],
    };
    expect(validatePageDoc(validDoc)).toEqual({ valid: true, errors: [] });
    expect(distValidate(validDoc)).toBe(true);

    const badTonedRow = {
      title: "Bad toned row",
      blocks: [
        {
          kind: "table",
          columns: ["A", "B"],
          rows: [{ cells: ["only-one"], tone: "warn" }],
        },
      ],
    };
    expect(validatePageDoc(badTonedRow).valid).toBe(false);

    const badStepImage = {
      title: "Unsafe step image",
      blocks: [
        {
          kind: "path",
          steps: [{ label: "Step 1", image: { src: "javascript:alert(1)", alt: "Bad" } }],
        },
      ],
    };
    expect(validatePageDoc(badStepImage).valid).toBe(false);

    const emptyStatusItems = {
      title: "Empty status list",
      blocks: [{ kind: "status", items: [] }],
    };
    expect(validatePageDoc(emptyStatusItems).valid).toBe(false);
  });

  test("safeHref allows relative and local file paths while rejecting unsafe schemes and Slack hosts", () => {
    expect(safeHref("./guide.md")).toBe("./guide.md");
    expect(safeHref("../logs/run.txt")).toBe("../logs/run.txt");
    expect(safeHref("/var/reports/summary.html")).toBe("/var/reports/summary.html");
    expect(safeHref("docs/setup.md")).toBe("docs/setup.md");
    expect(safeHref("notes.txt")).toBe("notes.txt");
    expect(safeHref("#/item/ord-1")).toBe("#/item/ord-1");
    expect(safeHref("https://github.com/acme/shop/pull/9801")).toBe("https://github.com/acme/shop/pull/9801");
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("file:///etc/passwd")).toBeNull();
    expect(safeHref("http://example.com")).toBeNull();
    expect(safeHref("//evil.example/a")).toBeNull();
    expect(safeHref("https://acme.slack.com/archives/C1/p1")).toBeNull();
    expect(safeHref("has space.md")).toBeNull();
  });

  test("widened state and tone enums validate across all inline forms while rejecting unknown values", () => {
    const states = ["todo", "pending", "working", "waiting", "blocked", "failed", "done", "skipped", "stopped"] as const;
    const tones = ["plain", "info", "good", "warn", "bad"] as const;

    for (const state of states) {
      const doc = {
        title: `State ${state}`,
        blocks: [
          { kind: "tasks", tasks: [{ title: `Task ${state}`, state }] },
          { kind: "path", steps: [{ label: `Step ${state}`, state }] },
          { kind: "progress", steps: [{ label: `Stage ${state}`, state }] },
          { kind: "status", state, text: `Single ${state}` },
          { kind: "status", items: [{ label: "Check", state, text: `Item ${state}` }] },
        ],
      };
      expect(validatePageDoc(doc)).toEqual({ valid: true, errors: [] });
      expect(distValidate(doc)).toBe(true);
    }

    for (const tone of tones) {
      const doc = {
        title: `Tone ${tone}`,
        glance: { tone, status: "Status", next: "Next step" },
        blocks: [
          { kind: "callout", text: `Callout ${tone}`, tone },
          {
            kind: "table",
            columns: ["Service", "State"],
            rows: [{ cells: ["api", { text: tone, tone }], tone }],
          },
          { kind: "timeline", events: [{ at: "2026-12-16", text: `Event ${tone}`, tone }] },
          { kind: "change", repo: "acme/shop", number: 42, tone, review: "pending" },
        ],
      };
      expect(validatePageDoc(doc)).toEqual({ valid: true, errors: [] });
      expect(distValidate(doc)).toBe(true);
    }

    expect(
      validatePageDoc({
        title: "Invalid task state",
        blocks: [{ kind: "tasks", tasks: [{ title: "Bad", state: "not_started" }] }],
      }).valid,
    ).toBe(false);
    expect(
      validatePageDoc({
        title: "Invalid table tone",
        blocks: [{ kind: "table", columns: ["A"], rows: [[{ text: "x", tone: "neutral" }]] }],
      }).valid,
    ).toBe(false);
    expect(
      validatePageDoc({
        title: "Invalid timeline tone",
        blocks: [{ kind: "timeline", events: [{ at: "now", text: "x", tone: "critical" }] }],
      }).valid,
    ).toBe(false);
  });

  test("validates README inline examples for table, status, tasks, progress, path, and timeline", () => {
    const readme = readFileSync(resolve(import.meta.dir, "..", "README.md"), "utf8");
    for (const kind of ["table", "status", "tasks", "progress", "path", "timeline"]) {
      const match = readme.match(new RegExp(`### \`${kind}\`[\\s\\S]*?\`\`\`json\\n([\\s\\S]*?)\\n\`\`\``));
      expect(match).not.toBeNull();
      const doc = JSON.parse(match![1]!);
      expect(distValidate(doc)).toBe(true);
      expect(validatePageDoc(doc).valid).toBe(true);
    }
  });
});
