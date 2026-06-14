# Cursor / AI agent guide — St. Paul History (Prohibition & Mobsters)

This file is for **AI coding agents** (Cursor, Codex, etc.) working in this repository. Read it at the start of a task that touches code, content, or deployment.

## What this project is

- **Stack:** Vite 8 + React 19 + TypeScript + React Router 7 + `react-helmet-async`.
- **Purpose:** Educational reference site on St. Paul, Minnesota — Prohibition and organized-crime context with **footnotes**, a **citation registry** (`CitationId`), **evidence labels**, and research tooling.
- **Hosting:** Vercel (`vercel.json`: Vite build → `dist`, SPA rewrite to `index.html`).
- **CI:** GitHub Actions (`.github/workflows/ci.yml`): `npm ci` → `verify:citations` → `build` → `lint`.

Human-facing research standards: **[RESEARCH.md](RESEARCH.md)**. Contributor checklist: **[CONTRIBUTING.md](CONTRIBUTING.md)**.

---

## Before you say “done” (required)

Run from the repo root (same order as CI):

```bash
npm run verify:citations && npm run build && npm run lint
```

- **`verify:citations`** — Every `citationIds: [...]` in **`src/content/**/*.ts`** must use keys that exist in `src/content/citationsRegistry.ts`. Every registry key must appear in at least one `citationIds` array (**no orphans**). Implemented in `scripts/verify-citations.mjs`.
- **`npm ci`** must succeed in CI — **`package.json` and `package-lock.json` must stay in sync**. After adding/changing dependencies, run `npm install` and commit the updated lockfile.

If any step fails, fix it before handing work back.

---

## Repository map (high signal)

| Area | Path | Notes |
|------|------|--------|
| Routes | `src/App.tsx` | Add `<Route>` when adding a page; update `public/sitemap.xml` for SEO. |
| Pages | `src/pages/*.tsx` | Usually `PageMeta` + layout sections. |
| Narrative + footnotes | `src/content/mobsters.ts`, `prohibition.ts` | `CitedParagraph` + `citationIds`; consumed by `CitedArticle`. |
| Citation registry | `src/content/citationsRegistry.ts` | Single source of truth for `CitationId` and bibliography rows. |
| Other content | `src/content/*.ts` | Timeline, people, methodology, primary workflows, search chunks, etc. |
| Footnote UI | `src/components/CitedArticle.tsx`, `ClaimStrengthBadge.tsx` | Do not break footnote numbering or `#fn-*` anchors. |
| Master bibliography UI | `src/components/BibliographyRegistry.tsx` | Rows use `id="cite-{CitationId}"`. Copy tools in `BibliographyCopyTools.tsx`. |
| Citation redirect | `src/pages/CitationLookupPage.tsx` | `/lookup?id={CitationId}` → `/sources#cite-…`. |
| Search | `src/content/searchIndexData.ts`, `src/pages/SearchPage.tsx` | MiniSearch over base chunks + registry-derived text. |
| Styles | `src/styles/global.css` | Prefer extending existing patterns (`.section`, `.toc`, `.figure-filters`, tables). |
| Fonts | `src/main.tsx` | Fontsource imports; do not reintroduce Google Fonts `@import` in CSS without intent. |
| Issue form | `.github/ISSUE_TEMPLATE/correction.yml` | Content correction template for GitHub. |

---

## Citation & content rules (agents)

1. **Never invent a `CitationId`.** Add new keys only in `citationsRegistry.ts` and reference them from content.
2. **Orphan keys fail CI** — If you add a registry entry, wire it into at least one `citationIds` array somewhere under `src/content/`, or remove the orphan.
3. **Claim → evidence artifacts** — e.g. `src/content/mobstersEvidenceTable.ts` uses `citationIds`; same rules as narrative files.
4. **Edition / locate fields** — `CitationRecord` supports `howToLocate`, `editionNote`; render paths live in `BibliographyRegistry`.
5. **Substantive factual changes** — Prefer a short **Changelog** entry in `src/content/changelog.ts` when interpretation or bibliography structure changes.

---

## UX and quality bar

- **Accessibility:** Skip link, focus styles, TOC anchors, `aria-*` on filters — preserve when editing layout/nav.
- **SPA routing:** Deep links must work after refresh (rely on existing `vercel.json` rewrite).
- **Page meta:** Use `PageMeta` with sensible `path`; canonical/OG come from `src/components/PageMeta.tsx` and `src/config/site.ts` (`VITE_SITE_URL` when set).

---

## Deployment (when the user asks)

1. Commit with a clear message; **`package-lock.json` must match `package.json`**.
2. **`git push origin main`** → triggers GitHub Actions + (if connected) Vercel production deploy.
3. Optional CLI: `npx vercel --prod --yes` from repo root (requires Vercel login).

Production URL (expected): `https://st-paul-mobsters.vercel.app`

---

## Multi-agent / parallel work

- **Split by surface:** e.g. one agent for `.github/` or scripts only, another for `src/pages/` — **avoid two agents editing the same file**.
- **Merge order:** Land lockfile + `package.json` changes before parallel UI work so `npm ci` stays green.
- **Handoff:** Note which routes, changelog lines, and sitemap URLs you touched so the next agent does not drop SEO or CI.

---

## Scope discipline (default)

- Do **not** add unsolicited READMEs, ADRs, or broad refactors.
- Do **not** weaken citation verification to “make CI pass” without fixing content/registry alignment.
- Prefer **small, reviewable diffs** aligned with the user’s request.

---

## Quick reference — npm scripts

| Script | Role |
|--------|------|
| `npm run dev` | Vite dev server |
| `npm run build` | `tsc -b` + `vite build` |
| `npm run lint` | ESLint |
| `npm run verify:citations` | Citation graph validation |
| `npm run preview` | Preview production build locally |

---

## Optional: Cursor rules (repo-specific)

For **always-on** or **glob-scoped** hints, add `.cursor/rules/*.mdc` files (see Cursor docs on Project Rules). This `cursor.md` is the **human- and agent-readable overview**; rules are optional overlays.
