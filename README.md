# Zuhair Saleh Portfolio

Personal portfolio and CV site for **Zuhair Saleh**, Full-Stack Software Developer (Mobile + Backend).
Live at https://apex28i.github.io/ (English) and https://apex28i.github.io/ar/ (Arabic).

**Stack:** Next.js 15 (static export), React 19, TypeScript, plain CSS, pdfkit for the CV. No animation or 3D libraries.

**Design (Volume IV, "The Monograph"):** the portfolio is laid out as a printed book: a black cover with the contents, then chapters on ivory paper with Roman numerals, a running head, project "plates" with a hallmark seal, a specification table and an engraved figure, a catalogue table for further work, and a colophon. The only continuous motion is the slowly turning seal on the cover.

The previous animated design (3D journey) is kept on the `archive/v3-cinematic-journey` branch.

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
| Page assembly and all chapters (both languages) | `src/components/Site.tsx` |
| Cover with contents | `src/components/Cover.tsx` |
| Running head (current chapter) | `src/components/RunningHead.tsx` |
| Chapter opener | `src/components/Chapter.tsx` |
| Hallmark seal | `src/components/Seal.tsx` |
| Architecture figures | `src/components/Diagrams.tsx` |
| CV generator | `scripts/generate-cv.mjs` |

A tiny script in `src/app/layout.tsx` sets `lang`/`dir` for `/ar` before first paint. Everything else is static HTML and CSS; the only client-side code is the running head and the copy-email button.

## Notes

- Employment dates, education and proficiency levels are intentionally not shown.
- The phone in the hero shows the real app icons on an illustrative home screen; it is not a screenshot of any app.
