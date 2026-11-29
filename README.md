# Zuhair Saleh Portfolio

Personal portfolio and CV site for **Zuhair Saleh**, Full-Stack Software Developer (Mobile + Backend).
Live at https://apex28i.github.io/ (English) and https://apex28i.github.io/ar/ (Arabic).

**Stack:** Next.js 15 (static export), React 19, TypeScript, plain CSS, pdfkit for the CV. Type is set in Geist and Geist Mono (IBM Plex Sans Arabic for Arabic). Dark theme: charcoal `#0F1012`, ivory text, one brass accent `#C9A978`.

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
| Hero phone: a 3D phone with the app icons, built from HTML and CSS only | `src/components/HeroPhone.tsx` |
| Hero parallax and pause-when-off-screen (the only script the hero needs) | `src/components/HeroStage.tsx` |
| Projects: tabbed showcase of the four case studies and the "Other work" index | `src/components/Projects.tsx` |
| Command menu (⌘K / Ctrl K) | `src/components/CommandPalette.tsx` |
| Cursor and magnetic buttons | `src/components/Cursor.tsx` |
| Experience: companies and roles, right under the hero | `src/components/Companies.tsx` |
| Architecture sketches on project cards | `src/components/Diagrams.tsx` |
| CV generator | `scripts/generate-cv.mjs` |


### Built to be fast on weak devices

- No WebGL and no animation library. The hero phone, rings and floating icons are HTML/CSS; every continuous animation uses `transform` or `opacity` only, so it runs on the compositor.
- Animations pause while the hero is off screen.
- A script in `src/app/layout.tsx` sets `data-lite` for data saver, 2G, 2 GB memory or fewer, or 2 CPU cores or fewer; in that mode nothing in the hero animates. `prefers-reduced-motion` does the same.
- App icons are 128 px WebP (about 35 KB for all ten). Transferred weight is about 0.57 MB before compression.

## Notes

- Employment dates, education and proficiency levels are intentionally not shown.
- The phone in the hero shows the real app icons on an illustrative home screen; it is not a screenshot of any app.
