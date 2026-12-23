# Zuhair Saleh Portfolio

Personal portfolio and CV site for **Zuhair Saleh**, Full-Stack Software Developer (Mobile + Backend).
Live at https://apex28i.github.io/ (English) and https://apex28i.github.io/ar/ (Arabic).

**Stack:** Next.js 15 (static export), React 19, TypeScript, plain CSS, pdfkit for the CV. Design "Layers": light paper `#F6F7F3`, cobalt `#1F45E0`, one orange dot `#FF6B2C`, no shadows or gradients. Type: Bricolage Grotesque, Instrument Sans, Alexandria, IBM Plex Sans Arabic, IBM Plex Mono.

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
| Page assembly (both languages) | `src/components/Site.tsx` |
| Hero: the four isometric layers (SVG) | `src/components/Layers.tsx` |
| Project cards and their diagrams | `src/components/Work.tsx`, `Diagrams.tsx` |
| Other work rows | `src/components/OtherWork.tsx` |
| "Follow one request" scroll path | `src/components/RequestPath.tsx` |
| CV generator | `scripts/generate-cv.mjs` |

Motion uses `transform` and `opacity` only, and is switched off for `prefers-reduced-motion` and `data-lite` (data saver, 2G, low memory or CPU).

## Notes

- Employment dates, education and proficiency levels are intentionally not shown.
- The project diagrams are illustrative sketches, not screenshots.
