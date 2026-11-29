# Zuhair Saleh Portfolio

Personal portfolio and CV site for **Zuhair Saleh**, Full-Stack Software Developer (Mobile + Backend).
Live at https://apex28i.github.io/ (English) and https://apex28i.github.io/ar/ (Arabic).

**Stack:** Next.js 15 (static export), React 19, TypeScript, plain CSS, pdfkit for the CV. No animation or 3D libraries.

**Design (v5, Bento):** a light grey canvas of white tiles in a 12-column grid, with one black tile and one signal-orange accent. Tiles: name, positioning, contact, the ten product icons, about, four project tiles (logo, product type, lead, architecture figure, expandable capabilities, stack), more products, stack, how I build, experience, links, and a large contact tile. Motion is limited to a small lift on hover.

Earlier designs are kept on branches: `v4-monograph` (book layout) and `archive/v3-cinematic-journey` (3D journey).

## Setup

```bash
npm install
npm run dev        # http://localhost:3000 and http://localhost:3000/ar
```

## Build and deploy

```bash
npm run build      # regenerates public/Zuhair-Saleh-CV.pdf, then exports the static site to ./out
npm run start      # preview ./out locally
npm run lint       # type check
```

Every push to `main` builds and deploys to GitHub Pages through `.github/workflows/deploy.yml`.

## Updating content

All text lives in two files with the same shape:

- `src/content/en.json` (English, also the source for the PDF CV)
- `src/content/ar.json` (Arabic)

`src/content/index.ts` type-checks that the Arabic file matches the English one, so `npm run lint` catches a missing field.
Project logos are in `public/logos/` and referenced by the `logo` field of each project.

## How the site is put together

| Piece | File |
| --- | --- |
| Page and all tiles (both languages) | `src/components/Site.tsx` |
| Architecture figures | `src/components/Diagrams.tsx` |
| Copy-email button (the only client component) | `src/components/CopyEmail.tsx` |
| Styles | `src/app/globals.css` |
| CV generator | `scripts/generate-cv.mjs` |

A tiny script in `src/app/layout.tsx` sets `lang`/`dir` for `/ar` before first paint. Capabilities use native `<details>`, so no JavaScript is needed to open them.

## Notes

- Employment dates, education and proficiency levels are intentionally not shown.
- The phone in the hero shows the real app icons on an illustrative home screen; it is not a screenshot of any app.
