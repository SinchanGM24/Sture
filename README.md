# STURE

A static outdoor journal concept built with Next.js, React, TypeScript and Tailwind CSS. The editorial copy and non-Bromo photographs are illustrative stand-ins, not claims about an operating business or actual articles. Replace them with approved brand material before launch.

## Local development

Requires Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run typecheck`, `npm run lint`, and `npm run build` to check the project. The production export is written to `out/`; serve that directory with any static HTTP server.

## GitHub Pages

No repository or remote existed when this project was created. Create/connect your own repository and set Pages > Build and deployment > Source to **GitHub Actions**. The workflow in `.github/workflows/deploy.yml` builds and deploys pushes to `main` or can be run manually. It derives the base path from `GITHUB_REPOSITORY`: `/<repo>` for project sites and empty for `<owner>.github.io` sites. Adjust the branch trigger if your default branch differs. For a custom domain at the root, change the workflow to use an empty `NEXT_PUBLIC_BASE_PATH` and configure the domain in GitHub Pages.

To check a project path locally in PowerShell:

```powershell
$env:NEXT_PUBLIC_BASE_PATH='/your-repository'
npm run build
Remove-Item Env:NEXT_PUBLIC_BASE_PATH
```

Serve the contents of `out` at `/your-repository/` to check paths. Next.js exports static HTML; image optimization is disabled for static hosting. There are no server-side runtime features. Deployment requires a GitHub repository and Pages configuration; no push or deployment was performed.

## Photography

The hero is [Bromo-semeru sunrise landscape](https://commons.wikimedia.org/wiki/File:Bromo-semeru-sunrise-landscape.jpg), credited on Wikimedia Commons to (WT-shared) Burmesedays and identified there as public domain. It depicts Bromo-Tengger-Semeru, Indonesia.

The following Unsplash images are locally stored illustrative landscape stand-ins, and are not represented as Indonesian locations or STURE-owned imagery. Their original image URLs are listed for provenance; see the [Unsplash License](https://unsplash.com/license) and confirm suitability before publication.

- `ridge.webp`: https://images.unsplash.com/photo-1464822759023-fed622ff2c3b
- `forest.webp`: https://images.unsplash.com/photo-1448375240586-882707db888b
- `camp.webp`: https://images.unsplash.com/photo-1478131143081-80f7f84ca84d
- `hike.webp`: https://images.unsplash.com/photo-1551632811-561732d1e306
- `valley.webp`: https://images.unsplash.com/photo-1472396961693-142e6e269027
- `hero.webp`: https://images.unsplash.com/photo-1506905925346-21bda4d32df4

The red-and-white flag is a lightweight CSS motif and respects reduced-motion settings. The design uses Google Fonts with system fallbacks, so the fallback fonts appear when the font service is unavailable. Navigation links point to sections on the same page; no social accounts or contact details have been invented.

## AI-assisted workflow

The initial layout, copy, implementation and documentation were developed with AI assistance from the supplied brief. Photography, business claims, accessibility and deployment settings should be reviewed by the site owner before publication.

The hero uses an animated red-and-white wave and one translucent procedural mist layer that drifts left and fades toward the top. The animation is disabled for `prefers-reduced-motion`.


`public/images/mist.webp` is an AI-generated transparent fog overlay created with the built-in image generation tool (prompt: photorealistic, wispy white mountain fog on a transparent background).

- `lake.webp`: https://images.unsplash.com/photo-1470770841072-f978cf4d019e
- `forestwalk.webp`: https://images.unsplash.com/photo-1441974231531-c6227db76b6e

- `story-trail.webp`: https://images.unsplash.com/photo-1464278533981-50106e6176b1
