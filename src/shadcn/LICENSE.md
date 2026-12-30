# Third-Party Notice: shadcn/ui

Files under `src/shadcn/ui/` are copied verbatim or locally adapted from the official `shadcn/ui` repository, theme tokens in `src/shadcn/styles.css` are taken from its `apps/v4/app/globals.css`, and `src/pieces/agent-shared/badge.tsx` re-exports `src/shadcn/ui/badge.tsx` (used by worker-view TSX sources under `src/pieces/` and not bundled into `dist/disclosure-card.js`):

- **Repository:** `https://github.com/shadcn-ui/ui`
- **Revision:** `3f0c4acdb926c227e3d39f500802815f8de261c3`
- **License:** MIT

| Local file | Upstream path (`3f0c4acdb926c227e3d39f500802815f8de261c3`) | Provenance |
| --- | --- | --- |
| `src/shadcn/ui/badge.tsx` (re-exported by `src/pieces/agent-shared/badge.tsx`) | `apps/v4/registry/new-york-v4/ui/badge.tsx` | Local adaptation (`rounded-md`, added `muted` variant and `default`/`compact` `size` variants with `data-size`, border contrast adjustments, shared high-contrast/forced-colors focus ring, and wrapping for narrow cards without `overflow-hidden` or `whitespace-nowrap`) |
| `src/shadcn/ui/card.tsx` | `apps/v4/registry/new-york-v4/ui/card.tsx` | Verbatim copy |
| `src/shadcn/ui/collapsible.tsx` | `apps/v4/registry/new-york-v4/ui/collapsible.tsx` | Verbatim copy |
| `src/shadcn/ui/button.tsx` | `apps/v4/registry/new-york-v4/ui/button.tsx` | Local adaptation (shared high-contrast focus ring without destructive ring overrides, forced-colors focus outline, and forced-colors borders on `default` and `destructive` variants) |
| `src/shadcn/ui/dialog.tsx` | `apps/v4/registry/new-york-v4/ui/dialog.tsx` | Local adaptation (`portalContainer` for Shadow DOM portals, `overlayClassName`/`overlayProps`, forced-colors focus outline, no built-in unstyled close icon so callers pass shared `Button` via `DialogClose`) |
| `src/shadcn/ui/input.tsx` | `apps/v4/registry/new-york-v4/ui/input.tsx` | Local adaptation (shared high-contrast focus ring and forced-colors focus outline matching `button.tsx`) |
| `src/shadcn/ui/slider.tsx` | `apps/v4/registry/new-york-v4/ui/slider.tsx` | Local adaptation (per-thumb `thumbProps`, track/range/thumb slot class overrides, forced-colors focus outline, and track without `overflow-hidden`) |
| `src/shadcn/ui/textarea.tsx` | `apps/v4/registry/new-york-v4/ui/textarea.tsx` | Local adaptation (shared high-contrast focus ring and forced-colors focus outline matching `button.tsx`) |
| `src/shadcn/styles.css` (theme tokens) | `apps/v4/app/globals.css` | Theme tokens |

## Upstream License (`LICENSE.md`)

```text
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
