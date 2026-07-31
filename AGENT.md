# AGENT.md

## Project Structure
- `src/engine/`: Core canvas rendering and mathematical engine (`camera.ts`, `input.ts`, `palette.ts`, `renderer.ts`, `types.ts`, `utils.ts`).
- `src/hud.ts` & `src/hud.test.ts`: Live readout badge DOM sync controller and unit tests.
- `src/theme.ts` & `src/theme.test.ts`: Light/dark theme toggle, OS preference synchronization, and unit tests.
- `src/pwa.ts`: Progressive Web App registration controller.
- `public/site.webmanifest` & `public/sw.js`: PWA web manifest and offline service worker.
- `src/vite-env.d.ts`: Vite client ambient type declarations.
- `public/favicon.svg`: Canvas coordinate plane icon.
- `LICENSE`: MIT License.
- `.github/workflows/ci.yml`: GitHub Actions CI pipeline for typecheck, test, and build.

## Critical Discoveries & Bug Fixes
- **Camera Snap Threshold**: World units were compared against screen pixels (`viewport.w / 4000`). Fixed to `0.5 / scale` in world units.
- **Cartesian Origin Default View**: Default camera center set to $(0, 0)$ across mobile and desktop.
- **Service Worker Offline Response**: `sw.js` fetch handler fallback updated to return `cached || new Response('Offline', { status: 503 })`.
- **Canvas 2D Alpha Optimization**: Set `getContext('2d', { alpha: false })` since backdrop fills fully opaque every frame.
- **Touch Interaction & Cell Hover**: Enabled live cell hover highlighting on touch press and drag (`pointerdown`/`pointermove`/`pointerup`) in `input.ts`.
- **OS Theme Sync**: Module load `localStorage.setItem` destroyed `matchMedia` preference listener. Removed initial `setItem` and updated pre-paint check.
- **Keyboard Handling**: Split keydown listeners consolidated into `input.ts` via `InputCallbacks.onToggleMode`.
- **Target PX Constant & Helper**: Hardcoded `36` step target consolidated via `DEFAULT_TARGET_PX`; extracted `round6(n)` helper in `utils.ts`.
- **Accessibility & PWA**: Added `role="img"`, `aria-label`, fallback text to `<canvas>`, `aria-live="polite"` to readout badge, SVG favicon, and PWA manifest/offline caching.
- **Ponytail Audit Refactoring**: Removed dead PWA install UI queries, unified 2D point types, simplified HUD text updates, removed redundant camera sanitize calls, and optimized touch pointer iteration.
- **Web Interface Guidelines & A11y Audit**: Added `aria-hidden="true"` to decorative SVGs, explicit `:focus-visible` ring outlines, 44px mobile touch target minimums, `@media (prefers-reduced-motion: reduce)`, and non-breaking spaces to shortcut hints.
- **Mobile Touch & Longpress Highlight Fix**: Added `contextmenu` event prevention, `-webkit-touch-callout: none`, and mouse-only `pointerleave` clearing so longpress and touch dragging maintain cell highlight continuous tracking on iOS and Android.
