# Aquib Younis | Cinematic portfolio

Use Node 22.24.0. Run `npm ci`, then `npm run dev`. Open / for the portfolio or /design-system for the development study. The AY island opens the nine chapter links, opt-in sound, skip and motion controls and future palette previews. Escape closes the island. All professional content is HTML.

The Bleach chapter sequence currently uses an original rooftop painting, ink spirit and Blender terrain. The character, weapons and performance clips are absent. The archived Sentinel is never requested. See [production notes](docs/production.md) for the handoff and rights review.

## Source map

- src/App.jsx composes src/scene/Cinema.jsx, which owns scrolling and fallback decisions.
- src/scene/bleach contains camera (shot keys), sound (synthesized impacts), Apparition, Eclipse, direct (the master timeline), character (clip sampling and toon adapter) and effects (GLSL). Stage.jsx binds the manual Fiber renderer and camera.
- src/components contains Island and Chapters. Shared facts and links live in src/data/portfolio.js.
- public/models/bleach and weapons are reserved for cleared runtime exports. tools/inspect_glb.py reports Blender inventory.
- docs/film contains [chapter previews](docs/film/overview.jpg), individual JPEGs indexed from zero and a [scroll recording](docs/film/scroll.webm).

## Verification

Install Chromium once with `npx playwright install chromium --only-shell`. Run `npm run format:check`, `npm run lint`, `npm run build` and `npm test`. Leave 4173 and 5174 available during tests. Start `npm run preview` afterward. Run `node tools/capture.js http://localhost:4173/` and `node tools/record.js http://localhost:4173/` to refresh the review media. Run node tools/profile.js to sample active scrolling. Video capture needs Playwright FFmpeg.

Content was checked against the rendered [home](https://cosmicaquib.netlify.app/), [projects](https://cosmicaquib.netlify.app/projects), [hackathons](https://cosmicaquib.netlify.app/hackathons) and [research](https://cosmicaquib.netlify.app/research) pages. Experience covers documented project deployment, research and participation. These pages did not establish an employment history.

See the [model acquisition report](docs/acquisition.md) for listing previews, licensing questions and the private GLB audit.
