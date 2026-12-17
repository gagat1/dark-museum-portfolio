# Dark Museum — 3D Portfolio

A cinematic, dark art-museum portfolio built with **Vite + React 18 + TypeScript + React Three Fiber**.
Visitors pick a control mode, stand in a lobby in front of a closed double door, enter, and walk along a
long spot-lit gallery wall of framed works split into four zones. Clicking a frame zooms in and opens a
detail panel. A complete 2D list view uses the same data as the 3D scene.

> All names, text, links and images are **placeholders**. Replace them in `src/data/portfolio.ts` and `public/works/`.

## Run

```bash
npm install          # also generates placeholder artwork into public/works (postinstall)
npm run dev          # http://localhost:5173
npm run build        # type-check (tsc -b) + production build into dist/
npm run preview      # serve the production build
npm run lint         # ESLint
npm run format       # Prettier
npm run placeholders # regenerate placeholder images (WebP, varied aspect ratios)
```

Useful URL flags for testing: `?quality=low|medium|high` forces (and locks) a quality tier. `?view=list`
opens the 2D view. `?view=3d` forces 3D even on a detected software renderer. `?debug` shows a panel with
the GPU/renderer, quality tier, FPS and any rendering fallbacks — useful if the 3D scene stays black.
Deep links look like `#/web-design/kinetic-type`.

## Flow

Loading (real progress: fonts + images) → **Lobby** → `Enter` (door opens, light spills, camera dollies
through) → **Gallery**. The control mode defaults to `EASY` (wheel / swipe / drag-to-look); switch to `NORMAL`
(+ keyboard) in the HUD at any time — the choice is saved in localStorage.

| Input | Easy | Normal |
| --- | --- | --- |
| Mouse wheel / trackpad gesture / touch swipe: walk to the previous / next work | ✓ | ✓ |
| Mouse drag: look around (springs back to the wall) | ✓ | ✓ |
| ← → / A D (hold to keep walking) | — | ✓ |
| Tab / Shift+Tab (gallery focused) steps through works, Enter opens | — | ✓ |
| Click / tap a frame (or its plaque) to open | ✓ | ✓ |
| In detail: ← → previous / next, Esc / X / Back button closes, tap outside closes | ✓ | ✓ |

The wall does not scroll: you **walk**. Each wheel gesture or swipe is one step to the neighbouring work,
with a walking-pace motion profile (accelerate, cruise, brake on the frame), head bob, side sway, a slight
head roll, the head turning toward the walking direction, and footsteps when audio is on. Chained steps
(scrolling again, or holding an arrow / edge button) blend into one continuous walk. Long trips (minimap,
directory, zone jumps) are timed glides, interruptible by any walk input. Gait values live in `GAIT`
(`src/scene/CameraRig.tsx`) and walking speed in `WALK` (`src/lib/rail.ts`). Reduced motion turns off the
bob, sway and head turn.

## Editing content

Everything lives in **`src/data/portfolio.ts`** (types in `src/data/types.ts`). No component hardcodes content.

- **Add a work**: append to `works` with an existing `zoneId`, put the image in `public/works/` and set
  `cover: '/works/my-image.webp'`. Optional fields:
  - `images` for the carousel.
  - `links` with kind `case-study`, `live` or `other`. The first `case-study` link becomes the orange
    button and the first `live` link the outlined one.
  - `caseStudy` for the Problem / Process / Outcome block.
  - `embedUrl` for the Framer live preview iframe.
  - `video` for a muted looping video on the wall.

  The wall layout, minimap, directory, HUD counts and list view all update automatically.
- **Any aspect ratio works**: frames size themselves from the image's natural size (max 2.4 m × 1.55 m, see
  `src/config/layout.ts`).
- **Add / reorder zones**: edit `zones`. The array order is the left-to-right order on the wall. Each zone has
  `tint` (light / minimap / tag color) and `frameStyle` (`white`, `black`, `device`).
- **Profile**: `profile.name` appears on the lobby signage, in the HUD and in `document.title`. Also update
  the static SEO tags in `index.html` and `public/og-image.png` (1200×630).

### Recommended image sizes & formats

- **Format**: WebP (quality ~80) or AVIF. JPEG also works.
- **Size**: about 1600–2000 px on the long side. Wall textures are capped by GPU limits anyway.
- **Count**: every cover is downloaded during loading, because its aspect ratio is needed for the layout.
  Keep them around 50–250 KB each.
- **Optional KTX2**: for very large galleries, convert to KTX2/Basis with
  `npx ktx2 toktx --t2 --encode uastc in.png out.ktx2` (KTX-Software) and load it with drei's `useKTX2`
  in `src/lib/textures.ts`. This is not wired up by default.
- **Uploads stay light**: distant frames use a 256 px downscaled texture. Full resolution uploads only when
  the camera is within `hiResRadius` (per quality tier) and is released again when far away.

## Theme & colors

- `src/config/theme.ts`:
  - CSS variables for the overlay, plus scene colors (wall, floor, fog, frames, spots).
  - Set `THEME_MODE` to `'dark'` (default), `'light'` (lighter museum look: pale walls, warm spots) or
    `'system'` (follows `prefers-color-scheme`).
- Accent `#ff5a1f`, zone tints and fonts (JetBrains Mono + Inter, self-hosted via `@fontsource`) are
  defined there and in `tailwind.config.ts`.
- `src/config/motion.ts`: one place for all durations and easing tokens.
- `src/config/layout.ts`: every dimension in meters (wall height, spacing, camera distance, FOV…).

## Quality tiers

`src/config/quality.ts` defines `high` / `medium` / `low`:

| Tier | Post (bloom + vignette) | Grain | Reflections | Dust | DPR cap |
| --- | --- | --- | --- | --- | --- |
| high | ✓ (MSAA 4×) | ✓ | 512 px reflector | ✓ | 2 |
| medium | ✓ | — | 256 px reflector | ✓ | 1.5 |
| low | — | — | off (baked pools only) | — | 1 |

- **Initial tier**: a heuristic (`src/lib/detect.ts`) based on mobile, cores, device memory and the GPU
  renderer string. Mobile DPR is always capped at 1.5.
- **Adaptive downgrade**: drei's `PerformanceMonitor` lowers the tier if FPS drops.
- **No WebGL** (or a very weak software renderer): the site opens in the 2D list view automatically.
- **Rendering safety net** (`src/scene/RenderGuard.tsx`): if a shader fails to compile, the WebGL context is
  lost, post-processing throws, or the GPU can't render to float targets, the scene drops to the `low`
  tier (no post-processing, no reflector) instead of showing a black screen. The render loop is also
  restarted whenever it is paused/resumed.

### Performance notes

- **Lighthouse** (production build, headless Chrome with *software* WebGL, default mobile throttling):
  Performance 61, Accessibility 100, Best Practices 100, SEO 100, CLS 0. Most of the remaining blocking
  time is three.js parsing and shader compilation on a software rasterizer; expect better on a real GPU.
- A static loader is inlined in `index.html`, so the first paint doesn't wait for the JS bundle.
- Only Latin font subsets are bundled. To add Cyrillic, Greek or Vietnamese, import more `@fontsource` subsets in `src/main.tsx`.

- No real-time shadows or spotlights:
  - Wall and floor light pools are baked into canvas textures from the layout.
  - Light cones are one instanced, additive mesh.
  - Dust is animated entirely in a vertex shader.
- No per-frame allocations in `useFrame`. Rail and camera state live in plain mutable modules
  (`src/lib/rail.ts`, `src/lib/rig.ts`), so they update without React re-renders.
- Code-split chunks: post-processing, detail panel and list view.
- The canvas runs `frameloop="always"` because idle sway, dust and hover easing animate continuously.
  Per-frame work is kept minimal, and rendering pauses (`frameloop="never"`) while the list view is open.

## Audio

Off by default. Toggle it in the HUD (the choice is persisted). It only starts after a user gesture. All
sounds are **synthesized with the Web Audio API** (`src/lib/audio.ts`): a brown-noise room tone, a low door
rumble and a UI tick. No audio files are included. To use real assets, put files in `public/audio/` and
replace the bodies of `startAmbient`, `playDoor` and `playTick`.

## Accessibility & SEO

- **Keyboard and focus**: orange `:focus-visible` rings, focus-trapped dialogs (directory and detail),
  `Esc` closes, ARIA labels on all controls, and a live region for the zone indicator.
- **Real text**: the whole portfolio is present as visually hidden HTML while the 3D view is shown, and as
  a full page in the list view.
- **Motion and theme**: `prefers-reduced-motion` shortens all camera moves and disables parallax, idle sway,
  dust and CSS animations. `prefers-color-scheme` applies when `THEME_MODE = 'system'`.
- **Meta tags**: title, meta description, Open Graph and Twitter tags, favicon and `public/og-image.png`
  are in `index.html`.

## Deploy

It's a static site, and hash routing needs no rewrites.

- **Vercel**: import the repo. Framework: Vite. Build `npm run build`. Output `dist`.
- **Netlify**: build command `npm run build`. Publish directory `dist`.

## Project structure

```
src/
  config/   layout.ts, theme.ts, quality.ts, motion.ts
  data/     portfolio.ts (content), types.ts
  store/    useStore.ts (zustand: phase, mode, view, quality, audio, active work…)
  lib/      rail.ts (walking navigation), rig.ts (camera state machine), sequence.ts (door/entry),
            layout.ts (wall layout), textures.ts (LOD), images.ts (preload), audio.ts, actions.ts,
            interaction.ts, canvasText.ts, detect.ts, viewport.ts
  scene/    Experience, Lobby, Door, Gallery, WorkWall, Frame, FramerDevice, ZoneSign, SpotCone,
            Dust, Floor, CameraRig, Effects, RenderGuard, bake.ts
  ui/       LoadingScreen, LobbyUI, DebugPanel, Hud, Minimap, Directory, DetailPanel, CornerFrame,
            EdgeHints, ControlsHint, Fallback2D, Cursor, SeoContent, Icons
  hooks/    useRailInput, useHashRoute, useFocusTrap
scripts/    make-placeholders.mjs
reference/  concept images (style reference only)
```

Each 3D piece (door, frame, device, lamp/cone, floor) is an isolated component, so you can swap in GLB
models later.

## Assumptions

- **Reference images**: only the gallery-wall and detail-panel concept images were provided (they're in
  `reference/`). The lobby and HUD follow the written art direction.
- **No Welcome screen**: removed on request; the site goes straight from loading to the lobby.
- **Styling**: Tailwind CSS v3 is used for the overlay. Theme colors are CSS variables, and `color-mix()`
  keeps opacity modifiers working.
- **Text in 3D**: plaque and sign text is drawn to canvas textures with the self-hosted web fonts. This
  avoids an SDF text worker and any font fetch from a CDN.
- **Images and layout**: cover images are preloaded up front, because their aspect ratios drive the layout.
  GPU upload is still lazy and LOD-based.
- **Deep links**: a deep link skips the lobby and lands directly in front of the work with its panel open.
- **Live preview**: a browser can't detect when a site refuses to be embedded, because the iframe still
  fires `load` with an error page. So an "Open in new tab" bar is always shown under the preview. The
  iframe is kept out of the Tab order so keyboard focus (and Esc) can't get stuck inside it.

## Known limitations / next steps

- The light theme works but is intentionally unpolished.
- There's no KTX2 pipeline yet. Add one if the gallery grows beyond ~40 works.
- `frameloop="demand"` isn't used. Idle animations would need to be optional for it.
- Audio is synthesized. Swap in recorded assets for a richer room tone.
