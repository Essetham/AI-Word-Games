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
