const TONE = { type: "string", enum: ["plain", "good", "warn", "bad"] };
const SCOPE_REF = { $ref: "#/$defs/scope" };
const STRING_LIST = { type: "array", items: { type: "string", minLength: 1 }, minItems: 1 };

const BASE_PROPS = {
  id: { type: "string", minLength: 1 },
  title: { type: "string" },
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
      pattern: "^((ask|lane|priority):[A-Za-z0-9._:/-]+|all)$",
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
    archNode: {
      type: "object",
      additionalProperties: false,
      required: ["id", "name", "role", "kind"],
      properties: {
        id: { type: "string", pattern: "^[a-z][a-z0-9-]{0,39}$" },
        name: { type: "string", minLength: 1 },
        role: { type: "string", minLength: 1 },
        kind: {
          type: "string",
          enum: ["actor", "app", "service", "worker", "store", "log", "external", "artifact", "doc"],
        },
        shape: { type: "string" },
        status: { type: "string", enum: ["live", "planned", "retired"] },
        medium: { type: "string", enum: ["memory", "disk", "bucket", "keys", "pages"] },
        tag: { type: "string" },
        holds: { type: "string" },
        group: { type: "string", pattern: "^[a-z][a-z0-9-]{0,39}$" },
        nodes: { type: "array", items: { $ref: "#/$defs/archNode" } },
      },
    },
    archDoc: {
      type: "object",
      additionalProperties: false,
      required: ["arch", "nodes"],
      properties: {
        arch: { const: 1 },
        name: { type: "string" },
        title: { type: "string" },
        groups: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["id", "name"],
            properties: {
              id: { type: "string", pattern: "^[a-z][a-z0-9-]{0,39}$" },
              name: { type: "string", minLength: 1 },
              kind: { type: "string", enum: ["zone", "machine", "process"] },
            },
          },
        },
        nodes: { type: "array", items: { $ref: "#/$defs/archNode" } },
        edges: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["from", "to"],
            properties: {
              from: { type: "string", minLength: 1 },
              to: { type: "string", minLength: 1 },
              kind: { type: "string", enum: ["sync", "async", "copy", "control"] },
              label: { type: "string" },
            },
          },
        },
      },
    },
    stepSpec: {
      type: "object",
      additionalProperties: false,
      required: ["label"],
      anyOf: [{ required: ["items"] }, { required: ["orders"] }],
      properties: {
        label: { type: "string", minLength: 1 },
        items: { type: "array", items: { type: "string", minLength: 1 } },
        orders: { type: "array", items: { type: "string", minLength: 1 } },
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
        his: { type: "boolean" },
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
        ok: { type: "boolean" },
        at: { type: ["number", "string"] },
        duration_ms: { type: "number", minimum: 0 },
        input: { type: "string" },
        output: { type: "string" },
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
          { before: { type: "string", minLength: 1 }, after: { type: "string", minLength: 1 } },
          { required: ["before", "after"] },
        ),
        blockSchema(
          "table",
          {
            columns: { type: "array", minItems: 1, items: { type: "string" } },
            rows: { type: "array", minItems: 1, items: { type: "array", items: { type: "string" } } },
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
          },
          { required: ["state", "text"] },
        ),
        blockSchema("change", { change: { type: "string", minLength: 1 } }, { required: ["change"] }),
        blockSchema(
          "visual",
          {
            visual: { type: "string", pattern: "^(arch|mermaid|chart|compare|dot|code(:[A-Za-z0-9_+-]+)?)$" },
            source: { type: "string", minLength: 1 },
            caption: { type: "string" },
          },
          { required: ["visual", "source"] },
        ),
        blockSchema(
          "diagram",
          {
            arch: { $ref: "#/$defs/archDoc" },
            diagram: { type: "string", minLength: 1 },
            source: { type: "string", minLength: 1 },
            format: { type: "string", enum: ["arch", "mermaid", "dot"] },
            caption: { type: "string" },
          },
          { anyOf: [{ required: ["arch"] }, { required: ["diagram"] }, { required: ["source"] }] },
        ),
        blockSchema(
          "graph",
          {
            source: { type: "string", minLength: 1 },
            format: { type: "string", enum: ["mermaid", "dot"] },
            caption: { type: "string" },
          },
          { required: ["source"] },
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
          { scope: SCOPE_REF, items: STRING_LIST, groupByRole: { type: "boolean" } },
          { anyOf: [{ required: ["scope"] }, { required: ["items"] }] },
        ),
        blockSchema(
          "waits",
          { scope: SCOPE_REF, items: STRING_LIST, questions: STRING_LIST, prs: STRING_LIST },
          { anyOf: [{ required: ["scope"] }, { required: ["items"] }, { required: ["questions"] }, { required: ["prs"] }] },
        ),
        blockSchema(
          "approve",
          { scope: SCOPE_REF, items: STRING_LIST, prs: STRING_LIST },
          { anyOf: [{ required: ["scope"] }, { required: ["items"] }, { required: ["prs"] }] },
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
          "stack",
          { scope: SCOPE_REF, items: STRING_LIST, prs: STRING_LIST },
          { anyOf: [{ required: ["scope"] }, { required: ["items"] }, { required: ["prs"] }] },
        ),
        blockSchema(
          "staging",
          { scope: SCOPE_REF, items: STRING_LIST, prs: STRING_LIST },
          { anyOf: [{ required: ["scope"] }, { required: ["items"] }, { required: ["prs"] }] },
        ),
        blockSchema(
          "path",
          { scope: SCOPE_REF, steps: { type: "array", minItems: 1, items: { $ref: "#/$defs/stepSpec" } } },
          { required: ["steps"] },
        ),
        blockSchema(
          "timeline",
          { scope: SCOPE_REF, items: STRING_LIST, limit: { type: "integer", minimum: 1, maximum: 100 } },
          { anyOf: [{ required: ["scope"] }, { required: ["items"] }] },
        ),
        blockSchema(
          "metrics",
          { scope: SCOPE_REF, items: STRING_LIST },
          { anyOf: [{ required: ["scope"] }, { required: ["items"] }] },
        ),
        blockSchema("cost", { scope: SCOPE_REF }),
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
