# St. Paul History — Prohibition & Mobsters

Vite + React + TypeScript reference site: St. Paul, Minnesota history with emphasis on Prohibition and gangster-era context, citations, and a books/films library.

## What is on the site

- **Places** (`/places`): a self-guided tour of eight sites with a sketch map, directions links, print view, and sources for each stop.
- **Walk** (`/walk`): the same tour for a phone in your hand. It follows your location, reads each stop aloud on arrival, keeps your place, and works offline (`public/sw.js`). The location is never sent anywhere.
- **Timeline**, **Figures**, **Mobsters**, and **Prohibition**: the story, with evidence labels and links to the bibliography.
- **Research** pages: methodology, historiography, worked examples, primary-source workflows, and a citation lookup.
- **Search** across the site, a books and films library, and a public changelog that lists corrections.

## Where the content lives

Everything readers see is plain data in `src/content/`. Tour stops are in `places.ts`, dated events in `timeline.ts`, people in `people.ts`, and sources in `citationsRegistry.ts`. When you correct a fact, search for it in every file there and add a line to `changelog.ts`.

## Deploy

| Where | URL |
|--------|-----|
| **Production (Vercel)** | [st-paul-mobsters.vercel.app](https://st-paul-mobsters.vercel.app) |
| **Repository (GitHub)** | [github.com/hondoentertainment/st-paul-mobsters](https://github.com/hondoentertainment/st-paul-mobsters) |

Pushes to `main` build on Vercel (Git integration was connected via the Vercel CLI).

### Environment

In Vercel → Project → Settings → Environment Variables, set **`VITE_SITE_URL`** to your canonical site URL (no trailing slash), e.g. `https://st-paul-mobsters.vercel.app`, so Open Graph and `<link rel="canonical">` resolve at build time. See [`.env.example`](.env.example).

## Scripts

```bash
npm install
npm run dev      # local dev
npm run build    # production build
npm run preview  # preview dist locally
npm run check    # citations, lint, unit tests, build
npm test         # browser tests (Playwright)
```

## Docs

See [RESEARCH.md](./RESEARCH.md) for citation IDs, the `/library` route, and primary sources.
