# Repository Guidelines

## Architecture

Use JavaScript, JSX and ES modules. Keep React StrictMode enabled in `src/main.jsx`. Keep the cinematic portfolio on one page. Compose Cinema in src/App.jsx. Share professional HTML across worlds. Read docs/production.md before importing any assets. Label proxies and palette previews.

Within `src/`, put route views in `pages/`, shared page structure in `layouts/`, and reusable UI in `components/`. Keep state local until multiple consumers need a provider in `providers/`. Place custom hooks in `hooks/`, pure functions in `utils/`, content in `data/`, and reusable GSAP sequences in `animations/`. Keep one-off logic with its owner. Import assets from `assets/` and reserve root-level `public/` for stable URLs.

## Styling and Accessibility

Use mobile-first Tailwind v4 utilities and define shared theme tokens in `src/styles/index.css`. Favor readable typography, whitespace and clear hierarchy. Use complete class names so Tailwind discovers them. Combine conditional classes with clsx and resolve conflicting overrides with tailwind-merge when needed.

Use semantic HTML, accessible names, visible keyboard focus and sufficient contrast. Check narrow screens and zoom. Use PascalCase for components and JSX filenames, camelCase for functions and `useName` for hooks. Prettier enforces four spaces, double quotes, semicolons and Tailwind class order. Keep JSX props together when readable. Avoid needless blank lines. Use JavaScript and JSX only. Extract reusable components when responsibilities repeat.

Use editorial-container and editorial-grid for responsive layouts. Reserve Playfair Display for headings, Manrope for body and UI, and JetBrains Mono for metadata. Use semantic colors and never hide horizontal overflow globally. Keep the development study at /design-system out of production.

## Animation Lifecycle

Keep CSS timing curves separate from the GSAP seconds and named eases in src/animations/tokens.js. Cinema owns the GSAP ticker, Lenis and ScrollTrigger. Advance Fiber manually. Keep frame data outside Zustand. Motion owns gestures on inner controls. Preserve reduced-motion and WebGL fallback paths. Use GSAP for timelines. Scope `useGSAP` to a component ref and wrap delayed callbacks in `contextSafe`. Clean up listeners, timers and Lenis instances on unmount. Verify StrictMode remounts. Reserve Motion for simple transitions. Never animate the same property with both engines. Respect `prefers-reduced-motion`, skip nonessential movement and keep native scrolling and content available.

## Development and Verification

Use Node 22.24.0 (22.18+ within 22.x only) and `npm ci`. Start Vite with `npm run dev`. Run `npm run format` to format files. Before review run `npm run format:check`, `npm run lint` and `npm run build`. Inspect the build with `npm run preview`.

Install Chromium once with `npx playwright install chromium --only-shell`. Run `npm test` for desktop and narrow reduced-motion production and development checks. Add behavior tests in `tests/*.spec.js` using role locators.

## Contributions

Use short imperative commit subjects. Explain intent, link relevant issues, list checks and include desktop and mobile screenshots for visual changes.

## Chapter review

Review all nine sequences. Keep chapter content and evidence in src/data/portfolio.js and src/components/Chapters.jsx. Read docs/phase4.md before changing model discovery or timing. Preserve the empty asset fallback. Check reverse playback around 4.63, 5.16 and 5.75 and confirm the skill disclosures remain usable at narrow widths. Capture the preview with tools/capture.js and tools/record.js.

Use tools/profile.js against the production preview for active scroll measurements. Keep actor clips, camera keys, sound events and the cut on the same section clock. Preserve the static HTML path. Do not confuse the Blender basin with a character asset.
