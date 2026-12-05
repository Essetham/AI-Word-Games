# Project instructions

- This is a static, offline game: open `index.html` directly in a browser. There is no build step or dependency installation.
- To serve locally, run `python -m http.server <free-port> --bind 127.0.0.1` from the project directory.
- Check JavaScript syntax with `node --check game.js` and run tests with `node --test tests/game.test.cjs`.
- Read and write project files as UTF-8. Keep the game self-contained; do not add external assets or network dependencies.

## L0 Verb Game

- Open `L0-Verb-Game/Game/index.html` directly; it is self-contained and works offline.
- Check syntax with `node --check` on `L0-Verb-Game/Game/catalog.js`, `tween.js`, `rig.js`, `keyposes.js`, `scenes.js`, `animation.js`, `audio.js`, `game.js` (all in `L0-Verb-Game/Game/`), `L0-Verb-Game/Test/tools/generate-assets.cjs` and `L0-Verb-Game/Test/tools/generate-references.cjs`.
- Run `node --test L0-Verb-Game/Test/tests/game.test.cjs L0-Verb-Game/Test/tests/audio.test.cjs L0-Verb-Game/Test/tests/animation.test.cjs L0-Verb-Game/Test/tests/assets.test.cjs L0-Verb-Game/Test/tests/references.test.cjs`.
- Regenerate the standalone single-file build with `node L0-Verb-Game/Test/tools/bundle-game.cjs`; it writes `节奏动作地狱.html` at the project root.
- The optional `node L0-Verb-Game/Test/tools/generate-assets.cjs` regenerates the 78 checked-in SVG assets; it is not needed to run the game.
- Reference review: `node L0-Verb-Game/Test/tools/generate-references.cjs` regenerates the key SVGs; open `L0-Verb-Game/Test/references.html` (file:// or HTTP) to review them.
- Animation lab: `L0-Verb-Game/Test/lab/index.html#<verb>` previews hero-only animations whose staging keyframes live inline in that file (they override `KEYFRAMES` only inside the lab). Rules are in `L0-Verb-Game/Test/lab/ANIMATION_RULES.md`; check them with `node L0-Verb-Game/Test/lab/check.cjs [verb...]`.

## Shared action repository (`shared/`)

- 59 actions live in `shared/actions/keyframes.js` (39 base verbs + 20 seamless `<verb>-loop` variants exposed via `LOOP_ACTIONS`); `shared/actions/meta.js` derives `ACTION_META` (loop entries carry `loop` / `loopOf`).
- Validate the whole pack with `node shared/schema/validate.cjs` (structure, capability/L3, biomechanics, sampling, loop seams).
- Action viewer source: `shared/viewer/index.html` (+ `viewer.css`, `viewer.js`, `settings.js`, `blend-engine.js`, `blend.js`). It has three views: 单动作精看, 全部动作网格, and 上下半身融合 (Upper × Lower blend studio).
- Regenerate the standalone offline viewer with `node shared/tools/export-action-viewer.cjs`; it writes `shared/action-viewer.html` (single file, no external deps).
- Run `node --test shared/viewer/viewer.test.cjs shared/viewer/blend.test.cjs shared/tools/bundle-html.test.cjs`.
- Check syntax with `node --check` on `shared/viewer/settings.js`, `shared/viewer/viewer.js`, `shared/viewer/blend-engine.js`, `shared/viewer/blend.js` and `shared/tools/export-action-viewer.cjs`.
- `shared/viewer/settings.js` is the decoupled settings module (schema + store + panel) driving snap / Q弹 squash / smear / loop / BPM / speed; the blend studio keeps its own upper/lower controls.
- Generic bundler: `node shared/tools/bundle-html.cjs <dir-or-html> [--entry ...] [--out ...] [--title ...]`.
