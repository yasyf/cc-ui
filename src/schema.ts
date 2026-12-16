import archMapSchema from "./arch-map.schema.json";

const TONE = { type: "string", enum: ["plain", "good", "warn", "bad"] };
const SCOPE_REF = { $ref: "#/$defs/scope" };
const STRING_LIST = { type: "array", items: { type: "string", minLength: 1 }, minItems: 1 };

function rewriteArchRefs(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(rewriteArchRefs);
  if (!value || typeof value !== "object") return value;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) {
    out[k] =
      k === "$ref" && typeof v === "string" && v.startsWith("#/$defs/")
        ? `#/$defs/arch_${v.slice("#/$defs/".length)}`
        : rewriteArchRefs(v);
  }
  return out;
}

const archDefs: Record<string, unknown> = Object.fromEntries(
  Object.entries(archMapSchema.$defs).map(([k, v]) => [`arch_${k}`, rewriteArchRefs(v)]),
);

const archDocSchema: unknown = rewriteArchRefs(
  Object.fromEntries(
    Object.entries(archMapSchema).filter(([k]) => k !== "$schema" && k !== "$id" && k !== "$defs"),
  ),
);

const BASE_PROPS = {
  id: { type: "string", minLength: 1 },
  title: { type: "string" },
  tab: { type: "string", minLength: 1 },
  text: { type: "string" },
  fold: { type: "boolean" },
  group: { type: "string", minLength: 1 },
};

function blockSchema(kind: string, properties: Record<string, unknown>, extra: Record<string, unknown> = {}) {
  return {
    type: "object",
    additionalProperties: false,
    required: ["kind", ...((extra.required as string[]) ?? [])],
    properties: {
      kind: { const: kind },
      ...BASE_PROPS,
      ...properties,
    },
    ...(extra.anyOf ? { anyOf: extra.anyOf } : {}),
    ...(extra.oneOf ? { oneOf: extra.oneOf } : {}),
  };
}

export const PAGE_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://yasyf.github.io/cc-ui/page.schema.json",
  title: "cc-ui Page Document",
  type: "object",
  additionalProperties: false,
  required: ["title", "blocks"],
  properties: {
    title: { type: "string", minLength: 1, maxLength: 150 },
    summary: { type: "string" },
    glance: { $ref: "#/$defs/glance" },
    blocks: {
      type: "array",
      minItems: 1,
      items: { $ref: "#/$defs/block" },
    },
  },
  $defs: {
    scope: {
      type: "string",
      minLength: 1,
    },
    glance: {
      type: "object",
      additionalProperties: false,
      required: ["tone", "status", "next"],
      properties: {
        tone: TONE,
        status: { type: "string", minLength: 1 },
        changed: { type: "string" },
        next: { type: "string", minLength: 1 },
        why: { type: "string" },
      },
    },
    ...archDefs,
    archDoc: archDocSchema,
    stepImage: {
      type: "object",
      additionalProperties: false,
      required: ["src", "alt"],
      properties: {
        src: { type: "string", minLength: 1 },
        alt: { type: "string", minLength: 1 },
        caption: { type: "string" },
      },
    },
    stepSpec: {
      type: "object",
      additionalProperties: false,
      required: ["label"],
      properties: {
        label: { type: "string", minLength: 1 },
        items: { type: "array", items: { type: "string", minLength: 1 } },
        orders: { type: "array", items: { type: "string", minLength: 1 } },
        text: { type: "string" },
        state: { type: "string", enum: ["working", "waiting", "blocked", "failed", "done"] },
        done: { type: "integer", minimum: 0 },
        total: { type: "integer", minimum: 1 },
        image: { $ref: "#/$defs/stepImage" },
      },
    },
    tableCell: {
      oneOf: [
        { type: "string" },
        {
          type: "object",
          additionalProperties: false,
          required: ["text"],
          properties: {
            text: { type: "string" },
            tone: TONE,
          },
        },
      ],
    },
    tableRow: {
      oneOf: [
        { type: "array", items: { $ref: "#/$defs/tableCell" } },
        {
          type: "object",
          additionalProperties: false,
          required: ["cells"],
          properties: {
            cells: { type: "array", items: { $ref: "#/$defs/tableCell" } },
            tone: TONE,
          },
        },
      ],
    },
    statusItem: {
      type: "object",
      additionalProperties: false,
      required: ["state", "text"],
      properties: {
        label: { type: "string", minLength: 1 },
        state: { type: "string", enum: ["working", "waiting", "blocked", "failed", "done"] },
        text: { type: "string", minLength: 1 },
      },
    },
    inlineTask: {
      type: "object",
      additionalProperties: false,
      required: ["title", "state"],
      properties: {
        title: { type: "string", minLength: 1 },
        state: { type: "string", enum: ["working", "waiting", "blocked", "failed", "done", "stopped"] },
        role: { type: "string", minLength: 1 },
        detail: { type: "string" },
        href: { type: "string", minLength: 1 },
      },
    },
    timelineEvent: {
      type: "object",
      additionalProperties: false,
      required: ["at", "text"],
      properties: {
        at: { type: ["number", "string"] },
        text: { type: "string", minLength: 1 },
        kind: { type: "string", minLength: 1 },
        detail: { type: "string" },
        tone: TONE,
        url: { type: "string", minLength: 1 },
        href: { type: "string", minLength: 1 },
      },
    },
    diffFile: {
      type: "object",
      additionalProperties: false,
      required: ["path", "added", "removed"],
      properties: {
        path: { type: "string", minLength: 1 },
        status: { type: "string", enum: ["added", "removed", "renamed", "modified", "changed", "copied"] },
        was: { type: "string" },
        added: { type: "integer", minimum: 0 },
        removed: { type: "integer", minimum: 0 },
        url: { type: "string" },
        hunks: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["new", "lines"],
            properties: {
              new: { type: "integer", minimum: 1 },
              section: { type: "string" },
              why: { type: "string" },
              lines: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["kind", "text"],
                  properties: {
                    kind: { type: "string", enum: ["add", "del", "ctx"] },
                    old: { type: ["integer", "null"] },
                    new: { type: ["integer", "null"] },
                    text: { type: "string" },
                  },
                },
              },
            },
          },
        },
      },
    },
    diffComment: {
      type: "object",
      additionalProperties: false,
      required: ["id", "path", "author", "body"],
      properties: {
        id: { type: "string", minLength: 1 },
        path: { type: "string", minLength: 1 },
        line: { type: ["integer", "null"] },
        side: { type: "string", enum: ["LEFT", "RIGHT"] },
        author: { type: "string", minLength: 1 },
        body: { type: "string" },
        bot: { type: "boolean" },
        mine: { type: "boolean" },
        url: { type: "string" },
        reply_to: { type: "string" },
      },
    },
    runProduced: {
      type: "object",
      additionalProperties: false,
      required: ["title"],
      properties: {
        kind: { type: "string", minLength: 1 },
        title: { type: "string", minLength: 1 },
        path: { type: "string", minLength: 1 },
        url: { type: "string", minLength: 1 },
        href: { type: "string", minLength: 1 },
        body: { type: "string" },
      },
    },
    runStep: {
      type: "object",
      additionalProperties: false,
      required: ["tool"],
      properties: {
        id: { type: "string", minLength: 1 },
        tool: { type: "string", minLength: 1 },
        arg: { type: "string" },
        description: { type: "string" },
        ok: { type: "boolean" },
        at: { type: ["number", "string"] },
        duration_ms: { type: "number", minimum: 0 },
        input: { type: "string" },
        output: { type: "string" },
      },
    },
    videoChapter: {
      type: "object",
      additionalProperties: false,
      required: ["at", "label"],
      properties: {
        at: { type: "number", minimum: 0 },
        label: { type: "string", minLength: 1 },
      },
    },
    beforeAfterImage: {
      type: "object",
      additionalProperties: false,
      required: ["src", "alt"],
      properties: {
        src: { type: "string", minLength: 1 },
        alt: { type: "string", minLength: 1 },
        caption: { type: "string" },
        label: { type: "string", minLength: 1 },
      },
    },
    prLead: {
      type: "object",
      additionalProperties: false,
      properties: {
        why: { type: "string" },
        what: { type: "string" },
        downstream: { type: "string" },
      },
    },
    prSections: {
      type: "object",
      additionalProperties: false,
      properties: {
        summary: { type: "string" },
        refresher: { type: "string" },
        stored_data: { type: "string" },
        surprise: { type: "string" },
        hate_most: { type: "string" },
        show_me: { type: "string" },
        plan: { type: "string" },
        port: { type: "string" },
        staging: { type: "string" },
        body: { type: "string" },
      },
    },
    prMediaItem: {
      oneOf: [
        {
          type: "object",
          additionalProperties: false,
          required: ["kind", "src"],
          properties: {
            kind: { const: "video" },
            src: { type: "string", minLength: 1 },
            poster: { type: "string", minLength: 1 },
            alt: { type: "string" },
            caption: { type: "string" },
            chapters: { type: "array", items: { $ref: "#/$defs/videoChapter" } },
          },
        },
        {
          type: "object",
          additionalProperties: false,
          required: ["kind", "src", "alt"],
          properties: {
            kind: { const: "image" },
            src: { type: "string", minLength: 1 },
            alt: { type: "string", minLength: 1 },
            caption: { type: "string" },
          },
        },
      ],
    },
    prDiagramItem: {
      type: "object",
      additionalProperties: false,
      oneOf: [{ required: ["arch"] }, { required: ["source"] }],
      properties: {
        title: { type: "string" },
        caption: { type: "string" },
        arch: { $ref: "#/$defs/archDoc" },
        source: { type: "string", minLength: 1 },
        format: { type: "string", enum: ["mermaid", "dot"] },
      },
    },
    prCheckItem: {
      type: "object",
      additionalProperties: false,
      required: ["name", "state"],
      properties: {
        name: { type: "string", minLength: 1 },
        state: { type: "string", minLength: 1 },
        url: { type: "string" },
      },
    },
    prChecksSummary: {
      type: "object",
      additionalProperties: false,
      properties: {
        state: { type: "string", enum: ["pass", "fail", "pending", "none"] },
        total: { type: "integer", minimum: 0 },
        passed: { type: "integer", minimum: 0 },
        failed: { type: "integer", minimum: 0 },
        pending: { type: "integer", minimum: 0 },
        skipped: { type: "integer", minimum: 0 },
        failing: { type: "array", items: { type: "string", minLength: 1 } },
        items: { type: "array", items: { $ref: "#/$defs/prCheckItem" } },
      },
    },
    prChecks: {
      anyOf: [
        { type: "string", enum: ["pass", "fail", "pending", "none"] },
        { $ref: "#/$defs/prChecksSummary" },
        { type: "object", additionalProperties: { type: "string" } },
      ],
    },
    prReviewer: {
      type: "object",
      additionalProperties: false,
      required: ["author", "state"],
      properties: {
        author: { type: "string", minLength: 1 },
        state: { type: "string", minLength: 1 },
      },
    },
    prReviewDetail: {
      type: "object",
      additionalProperties: false,
      properties: {
        decision: { type: "string", enum: ["approved", "changes", "stale", "pending", "none"] },
        summary: { type: "string" },
        reviewers: { type: "array", items: { $ref: "#/$defs/prReviewer" } },
      },
    },
    prReview: {
      oneOf: [
        { type: "string", enum: ["approved", "changes", "stale", "none"] },
        { $ref: "#/$defs/prReviewDetail" },
      ],
    },
    prStackItem: {
      type: "object",
      additionalProperties: false,
      anyOf: [{ required: ["key"] }, { required: ["number"] }, { required: ["title"] }],
      properties: {
        key: { type: "string", minLength: 1 },
        number: { type: "integer", minimum: 1 },
        title: { type: "string" },
        head: { type: "string", minLength: 1 },
        status: { type: "string", minLength: 1 },
        url: { type: "string" },
        href: { type: "string" },
        current: { type: "boolean" },
      },
    },
    prStack: {
      type: "object",
      additionalProperties: false,
      properties: {
        position: { type: "integer", minimum: 1 },
        total: { type: "integer", minimum: 1 },
        label: { type: "string" },
        decides: { type: "boolean" },
        items: { type: "array", items: { $ref: "#/$defs/prStackItem" } },
      },
    },
    prAnswered: {
      type: "object",
      additionalProperties: false,
      required: ["label"],
      properties: {
        label: { type: "string", minLength: 1 },
        at: { type: "number" },
        head: { type: "string", minLength: 1 },
        error: { type: "string" },
      },
    },
    block: {
      oneOf: [
        blockSchema("text", { text: { type: "string", minLength: 1 } }, { required: ["text"] }),
        blockSchema(
          "story",
          {
            beats: {
              type: "array",
              minItems: 1,
              items: {
                type: "object",
                additionalProperties: false,
                required: ["label", "text"],
                properties: {
                  label: { type: "string", minLength: 1 },
                  text: { type: "string", minLength: 1 },
                },
              },
            },
            happened: { type: "string", minLength: 1 },
            matters: { type: "string", minLength: 1 },
            rulings: { type: "array", items: { type: "string" } },
          },
          { oneOf: [{ required: ["beats"] }, { required: ["happened", "matters"] }] },
        ),
        blockSchema("callout", { text: { type: "string", minLength: 1 }, tone: TONE }, { required: ["text"] }),
        blockSchema(
          "risk",
          { text: { type: "string", minLength: 1 }, tone: { type: "string", enum: ["warn", "bad"] } },
          { required: ["text"] },
        ),
        blockSchema(
          "compare",
          {
            options: {
              type: "array",
              minItems: 2,
              items: {
                type: "object",
                additionalProperties: false,
                required: ["title"],
                properties: {
                  title: { type: "string", minLength: 1 },
                  consequence: { type: "string" },
                  points: { type: "array", items: { type: "string" } },
                  code: { type: "string" },
                  language: { type: "string" },
                  recommended: { type: "boolean" },
                },
              },
            },
          },
          { required: ["options"] },
        ),
        blockSchema(
          "before_after",
          {
            before: { oneOf: [{ type: "string", minLength: 1 }, { $ref: "#/$defs/beforeAfterImage" }] },
            after: { oneOf: [{ type: "string", minLength: 1 }, { $ref: "#/$defs/beforeAfterImage" }] },
            caption: { type: "string" },
          },
          { required: ["before", "after"] },
        ),
        blockSchema(
          "table",
          {
            columns: { type: "array", minItems: 1, items: { type: "string" } },
            rows: { type: "array", minItems: 1, items: { $ref: "#/$defs/tableRow" } },
          },
          { required: ["columns", "rows"] },
        ),
        blockSchema(
          "options",
          {
            options: {
              type: "array",
              minItems: 2,
              items: {
                type: "object",
                additionalProperties: false,
                required: ["label"],
                properties: {
                  label: { type: "string", minLength: 1, maxLength: 30 },
                  detail: { type: "string" },
                  cost: { type: "string" },
                },
              },
            },
            recommended: { type: "string", minLength: 1 },
            card: { type: "string", minLength: 1 },
          },
          { required: ["options"] },
        ),
        blockSchema(
          "status",
          {
            state: { type: "string", enum: ["working", "waiting", "blocked", "failed", "done"] },
            text: { type: "string", minLength: 1 },
            items: { type: "array", minItems: 1, items: { $ref: "#/$defs/statusItem" } },
          },
          { anyOf: [{ required: ["state", "text"] }, { required: ["items"] }] },
        ),
        blockSchema(
          "change",
          {
            change: { type: "string", minLength: 1 },
            scope: SCOPE_REF,
            key: { type: "string", minLength: 1 },
            repo: { type: "string", minLength: 1 },
            number: { type: "integer", minimum: 1 },
            card: { type: "string", minLength: 1 },
            headline: { type: "string" },
            url: { type: "string" },
            href: { type: "string" },
            author: { type: "string", minLength: 1 },
            base: { type: "string", minLength: 1 },
            branch: { type: "string", minLength: 1 },
            head: { type: "string", minLength: 1 },
            askedHead: { type: "string", minLength: 1 },
            carried: { type: "array", items: { type: "string", minLength: 1 } },
            status: { type: "string" },
            tone: TONE,
            checks: { $ref: "#/$defs/prChecks" },
            review: { $ref: "#/$defs/prReview" },
            options: { type: "array", items: { type: "string", minLength: 1 } },
            answered: { $ref: "#/$defs/prAnswered" },
            lead: { $ref: "#/$defs/prLead" },
            risk: { type: "string" },
            blocker: { type: "string" },
            sections: { $ref: "#/$defs/prSections" },
            media: { type: "array", items: { $ref: "#/$defs/prMediaItem" } },
            diagrams: { type: "array", items: { $ref: "#/$defs/prDiagramItem" } },
            stack: { $ref: "#/$defs/prStack" },
            files: {
              oneOf: [
                { type: "integer", minimum: 0 },
                { type: "array", items: { type: "string", minLength: 1 } },
              ],
            },
            labels: { type: "array", items: { type: "string", minLength: 1 } },
            additions: { type: "integer", minimum: 0 },
            deletions: { type: "integer", minimum: 0 },
            changedFiles: { type: "integer", minimum: 0 },
            refused: { type: "string" },
            since: { type: "number" },
          },
          { anyOf: [{ required: ["change"] }, { required: ["repo", "number"] }, { required: ["key"] }] },
        ),
        blockSchema(
          "video",
          {
            src: { type: "string", minLength: 1 },
            poster: { type: "string", minLength: 1 },
            alt: { type: "string" },
            caption: { type: "string" },
            chapters: { type: "array", items: { $ref: "#/$defs/videoChapter" } },
          },
          { required: ["src"] },
        ),
        blockSchema(
          "image",
          {
            src: { type: "string", minLength: 1 },
            alt: { type: "string", minLength: 1 },
            caption: { type: "string" },
          },
          { required: ["src", "alt"] },
        ),
        blockSchema(
          "diagram",
          {
            arch: { $ref: "#/$defs/archDoc" },
            source: { type: "string", minLength: 1 },
            format: { type: "string", enum: ["mermaid", "dot"] },
            caption: { type: "string" },
          },
          { oneOf: [{ required: ["arch"] }, { required: ["source"] }] },
        ),
        blockSchema(
          "chart",
          {
            spec: { type: "object" },
            chartType: { type: "string", enum: ["bar", "line", "area"] },
            data: {
              type: "array",
              minItems: 1,
              items: {
                type: "object",
                additionalProperties: false,
                required: ["x", "y"],
                properties: {
                  x: { type: ["string", "number"] },
                  y: { type: "number" },
                  series: { type: "string" },
                },
              },
            },
            xLabel: { type: "string" },
            yLabel: { type: "string" },
            caption: { type: "string" },
          },
          { anyOf: [{ required: ["spec"] }, { required: ["data"] }] },
        ),
        blockSchema(
          "code",
          { source: { type: "string", minLength: 1 }, language: { type: "string" }, caption: { type: "string" } },
          { required: ["source"] },
        ),
        blockSchema(
          "diff",
          {
            scope: SCOPE_REF,
            items: STRING_LIST,
            files: { type: "array", minItems: 1, items: { $ref: "#/$defs/diffFile" } },
            comments: { type: "array", items: { $ref: "#/$defs/diffComment" } },
          },
          { anyOf: [{ required: ["scope"] }, { required: ["items"] }, { required: ["files"] }] },
        ),
        blockSchema(
          "tasks",
          {
            scope: SCOPE_REF,
            items: STRING_LIST,
            tasks: { type: "array", minItems: 1, items: { $ref: "#/$defs/inlineTask" } },
            groupByRole: { type: "boolean" },
          },
          { anyOf: [{ required: ["scope"] }, { required: ["items"] }, { required: ["tasks"] }] },
        ),
        blockSchema("cards", { scope: SCOPE_REF, items: STRING_LIST }, { anyOf: [{ required: ["scope"] }, { required: ["items"] }] }),
        blockSchema("live", { scope: SCOPE_REF, items: STRING_LIST }, { anyOf: [{ required: ["scope"] }, { required: ["items"] }] }),
        blockSchema(
          "progress",
          {
            scope: SCOPE_REF,
            items: STRING_LIST,
            steps: { type: "array", minItems: 1, items: { $ref: "#/$defs/stepSpec" } },
          },
          { anyOf: [{ required: ["scope"] }, { required: ["items"] }, { required: ["steps"] }] },
        ),
        blockSchema(
          "path",
          { scope: SCOPE_REF, steps: { type: "array", minItems: 1, items: { $ref: "#/$defs/stepSpec" } } },
          { required: ["steps"] },
        ),
        blockSchema(
          "timeline",
          {
            scope: SCOPE_REF,
            items: STRING_LIST,
            events: { type: "array", minItems: 1, items: { $ref: "#/$defs/timelineEvent" } },
            limit: { type: "integer", minimum: 1, maximum: 100 },
          },
          { anyOf: [{ required: ["scope"] }, { required: ["items"] }, { required: ["events"] }] },
        ),
        blockSchema(
          "run",
          {
            run: { type: "string", minLength: 1 },
            scope: SCOPE_REF,
            items: STRING_LIST,
            role: { type: "string", minLength: 1 },
            status: { type: "string", minLength: 1 },
            reason: { type: "string" },
            progress: { type: "string" },
            result: { type: "string" },
            produced: { type: "array", items: { $ref: "#/$defs/runProduced" } },
            steps: { type: "array", items: { $ref: "#/$defs/runStep" } },
            has_steps: { type: "boolean" },
            step_count: { type: "integer", minimum: 0 },
            dollars: { type: "number", minimum: 0 },
            model: { type: "string", minLength: 1 },
            host: { type: "string", minLength: 1 },
            about: { type: "string", minLength: 1 },
            attach: { type: "string", minLength: 1 },
            started: { type: ["number", "string"] },
            finished: { type: ["number", "string"] },
            tokens: {
              type: "object",
              additionalProperties: { type: "integer", minimum: 0 },
            },
          },
          { anyOf: [{ required: ["run"] }, { required: ["scope"] }, { required: ["items"] }, { required: ["result"] }] },
        ),
        blockSchema(
          "custom",
          {
            html: { type: "string" },
            css: { type: "string" },
            code: { type: "string" },
            scope: SCOPE_REF,
            items: STRING_LIST,
            height: { type: "integer", minimum: 80, maximum: 2400 },
          },
          { anyOf: [{ required: ["html"] }, { required: ["code"] }] },
        ),
      ],
    },
  },
} as const;
