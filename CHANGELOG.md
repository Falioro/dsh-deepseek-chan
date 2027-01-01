# Changelog

All notable changes to `@local/deepseek-chan` are documented in this file.

## [1.2.0] - 2027-01-01

### Added
- **100 m rice bowl gag**: steaming clickable rice bowl appears at `−100 m` (refills every `+30 m` / 60 s); feeding her triggers a pixel-matched half-lidded expression, raised blush, comedically giant cupid-peak open mouth with coral cavity & pink tongue, hearts/sparkles, `"Nom nom nom! 🍚"` / `"Miam miam miam ! 🍚"` chip, and a playful WebAudio `eat` cue.
- **Big Fat Fish mode (3 rice bowls in session)**: eating 3 bowls turns her into a round, chunky whale-maid orb (`data-fat="on"`, zero `scale()`) with stretched whale apron emblem, puffy mochi cheeks, stray rice grain, sluggish waddle, and `bwoomp`/`burp` WebAudio cues — auto-digests after `15 s` or immediately after **3 pets**.
- **6-zone drag-and-drop**: left-click drag (`>= 6 px`) snaps DeepSeek Chan across 6 DSH-chrome-aligned zones (`dock`, `composer-top-right`, `top-left`, `bottom-left`, `top-right`, `bottom-right`) via `shell.overlay`, persists in `localStorage` (`deepseek-chan.spot`), syncs across tabs, returns home on `Alt+click`, and plays a heavy landing bounce + `thud` cue in Big Fat Fish mode.
- **Stage transition animations**: `cheer → doze (0.62 s) → sleep` settle, slide-up `wait` hand & `?` pop-in, flying rice grains + appetite pounce during `eat`, radial bubble poof + BOING bounce on Big Fat Fish inflate, and rising bubble sigh jet + relief hop on deflate — all pure CSS `translate`/`opacity` and `prefers-reduced-motion` safe.
- **Automatic EN/FR locale detection**: detects language from active DSH locale, `<html lang>`, and `navigator.languages` with regional-tag normalization (`fr-FR` → `fr`, `en-US` → `en`).
- Refreshed `assets/preview.png` (v1.2.0) and GitHub social preview showcasing the rice bowl gag, Big Fat Fish mode, 7 moods (incl. `doze`), and 4 outfits.

### Fixed
- Drag snap zones now dynamically align around the DSH left sidebar, right panel, composer, and dock (`dockRect` `width`/`height`).
- Dragging can no longer get stuck on window `blur` or `Escape` (`setPointerCapture` / `releasePointerCapture`), with dimmed source (`opacity: 0.25`) and elevated ghost (`z-index: 50`).
- Subscribed `spotStore` in the DnD cross-tab `storage` regression test.

## [1.1.0] - 2027-01-01

### Added
- Chibi V3 inline-SVG redesign with full outfit palette theming (`navy`, `abyss`, `ice`, `sakura`), tinted outlines (`--chan-ink`), refreshed `icon.svg`, and scoped SVG gradient IDs (`useId` + monotonic counter).
- Pelagic depth zones (`sunlit` / `twilight` / `midnight` / `abyss`), circadian tide lighting (`dawn` / `day` / `dusk` / `night`), and gentle long-dive stall cue (`>= 150 m`).
- Organic pure-CSS eye blink during `work`/`wait`, prime-ratio animation loops, and wake whale-spout droplets.
- Dive recap and big `cheer` celebration with session peak-depth record chip.
- Gesture wardrobe cycling (`Shift+Click`: `auto -> navy -> abyss -> ice -> sakura -> auto`), pet combos (tiers 1–3 with tickled `> <` reaction and 50-pet golden bow pin), and `completionUnread` background beacon on the neck bow.
- Typed WebAudio cues (`done`, `deep`, `wait`, `pet`), cross-tab mute sync & cooldown lease, reload gesture-unlock listener, and `audio.dispose()`.
- Always-mounted `role="status" aria-live="polite"` status chip, keyboard `M` shortcut to toggle sound, subtle sound-armed dot, and semantic Calm Tide `prefers-reduced-motion` parity.
- Stateful React hook/timer regression tests in `tests/deepseek-chan.test.mjs`, bundler residual-module/duplicate checks, GitHub PR/issue templates, `CONTRIBUTING.md`, and CI hardening (`permissions`, `concurrency`).

### Fixed
- Permanent `cheer` deadlock when `pendingInteraction` changes during `CHEER_MS`.
- Async `AudioContext.resume()` race dropping the first confirmation chime; `'closed'` context recovery; cooldown burned on failed chimes.
- Multi-tab mute desync where right-click could unmute instead of mute.
- Session-switch state leakage (phantom `cheer` / inherited `DepthGauge`).
- Unscoped CSS state/outfit selectors, narrow-screen `margin-left: 30px` offset, `DepthGauge` `−0 m` fade-out flash, light-theme tick contrast, missing CSS token fallbacks, and pet sparkle stagger delays.
- `ChimeWatcher` missing same-tick `1 -> 1` session swaps.
- Unified skin hex (`#FFE9DC`), removed dead `*_SCALLOPS` constants and unused `defaultCached` branch, and trimmed `.gitignore`.
- Fixed French plugin metadata (`baleine-maid`) and aligned EN/FR READMEs.

## [1.0.0] - 2026-12-22

### Added
- Initial modular release under `src/` with zero-dependency `scripts/build-client.mjs`, `node:test` suite, Dependabot, and Ubuntu/Windows CI.
- Six mood phases (`sleep`, `wake`, `work`, `wait`, `cheer`, `pet`), depth gauge, 4 session-hashed outfits, and opt-in WebAudio turn-end chime.
