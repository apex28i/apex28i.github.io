# Zuhair Saleh Portfolio

Personal portfolio and CV site for **Zuhair Saleh**, Full-Stack Software Developer (Mobile + Backend).
Live at https://apex28i.github.io/ (English) and https://apex28i.github.io/ar/ (Arabic).

**Stack:** Next.js 15 (static export), React 19, TypeScript, three.js with react-three-fiber, Lenis (smooth scroll), plain CSS, pdfkit for the CV. Type is set in Geist and Geist Mono (IBM Plex Sans Arabic for Arabic). Dark theme: charcoal `#0F1012`, ivory text, one brass accent `#C9A978`.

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
| The 3D journey: phone with floating app icons, dive through the screen, layer stack | `src/components/Journey.tsx` |
| Loads three.js only when the device will run the journey | `src/components/JourneyLoader.tsx` |
| Projects: tabbed showcase of the four case studies and the "Other work" index | `src/components/Projects.tsx` |
| Command menu (⌘K / Ctrl K) | `src/components/CommandPalette.tsx` |
| Cursor and magnetic buttons | `src/components/Cursor.tsx` |
| Experience: companies and roles, right under the hero | `src/components/Companies.tsx` |
| Architecture sketches on project cards | `src/components/Diagrams.tsx` |
| CV generator | `scripts/generate-cv.mjs` |

The journey maps scroll position to a "chapter time" measured from the real section positions, and the camera travels through the scene along it. Rendering stops once the visitor scrolls past the anatomy section.

### Accessibility and fallbacks

A small script in `src/app/layout.tsx` runs before first paint. It sets `lang`/`dir` for `/ar`, and turns the WebGL journey off when the visitor prefers reduced motion, WebGL is unavailable, or the device reports 2 CPU cores or fewer. With the journey off, static SVG/DOM versions of the hero and the layer stack are shown, and the intro, smooth scrolling and custom cursor are disabled.

## Notes

- Employment dates, education and proficiency levels are intentionally not shown.
- The phone in the hero shows the real app icons on an illustrative home screen; it is not a screenshot of any app.
