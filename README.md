# DeepSeek Chan

[![CI](https://github.com/Falioro/dsh-deepseek-chan/actions/workflows/ci.yml/badge.svg)](https://github.com/Falioro/dsh-deepseek-chan/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

A chibi whale-maid who lives under the composer. Her mood follows the session
turn: asleep when nothing runs, awake while the model works, attentive when the
session is waiting on you, cheering when the turn ends.

She is drawn as inline SVG and driven by CSS keyframes. There is no image file,
no canvas, no animation library, and no per-frame JavaScript.

[Lire ce README en français](README.fr.md)

<img width="490" height="366" alt="dsh-chan-demo" src="https://github.com/user-attachments/assets/4ea5331d-4140-4a26-ab20-7f27bee06960" />

| State | Trigger | What you see |
|---|---|---|
| `sleep` | nothing running | eyes closed, slow breathing, drifting "Zzz", slow tail |
| `wake` | a turn starts | a small hop, eyes open (0.62 s) |
| `work` | the turn runs | floating, hair and tail swaying, bubbles and notes rising |
| `wait` | the turn needs something from you | raised hand, a "?" bubble rocking |
| `cheer` | the turn just ended | joyful `> <` eyes, laughing mouth, raised arms, sparkles and notes (2.9 s) |
| `pet` | you click her | happy hop, `^ ^` eyes, `ω` smile, floating hearts and sparkles (0.72 s) |

`wake` chains into `work` or `wait`; `cheer` settles back to `sleep`.

## Beyond the character

- **Depth gauge** (left of her, during `work` and `wait`): one metre every two
  seconds, capped at 999 m, with a bar that fills on a 90 m base. It gives a
  sense of how long the turn has been running.
- **Per-session outfit**: four fully cohesive palettes (`navy`, `abyss`, `ice`,
  `sakura`) chosen by a stable hash of the Session id, so two open tabs never
  look the same. Hair, whale-fin ears, tail, eyes, bows, apron whale mark,
  effects, and depth gauge all follow `--chan-*` CSS variables. `navy` is
  deliberately duplicated in `OUTFITS` to stay the majority case: the whale
  should be blue most of the time.
- **Click**: happy hop, `^ ^` eyes, `ω` smile, floating hearts and sparkles. No
  window, no network.

## Built-in notification system

Finishing a turn is announced, so you do not have to watch the window:

- A watcher mounted in `shell.overlay` subscribes to the same
  `useSessionStatus` snapshot and follows the **number of busy sessions**, not
  one session. When that number drops, a turn ended — any turn, including one
  running in a background session whose green badge lights up in the sidebar.
  The component renders nothing at all.
- The signal is two soft sine notes (G5 at 784 Hz, then C6 at 1046.5 Hz, 100 ms
  apart, 20 ms attack, 320 ms decay) at a fixed level. Tuning is one constant,
  `CHIME_DB` (`-16` dBFS).
- At most one chime every 1.2 s: two turns finishing together do not ring
  twice.
- **Off by default.** To turn it on, or to silence it again, just right-click
  her: one gesture toggles the sound, and that is the only control. The choice
  is remembered in `localStorage` under `deepseek-chan.sound`, and a short chip
  confirms the change. The first click also unlocks the browser's
  `AudioContext`, which browsers keep suspended until a user gesture.
- Nothing to install or grant: the sound is synthesized with WebAudio. No
  system notification, no permission prompt, no network request.

## Where the state comes from

The entry renders in `conversation.composer.dock`, a `session`-scoped slot. The
slot provides the standard `useSessionStatus` prop, whose snapshot is a
`Map<SessionId, { running, pendingInteraction, completionUnread }>` (the
`UiSession` service of `@deepseek-ai/dsh-client-ui-session`). The component
selects only two booleans — `running` and `pendingInteraction` — so it
re-renders when one of the two changes, never on every token.

When data is missing (unresolved session, empty snapshot), the selectors answer
`false`: the animation falls back to `sleep` instead of breaking the dock.

## Implementation notes

- `src/svg.js` + `src/styles.js` compile into one SVG (viewBox 120×120,
  rendered at 96 px) with tinted `--chan-ink` outlines for light and dark
  themes, driven by `data-phase`, `data-pet`, and `data-outfit` on the
  container. Every animated `transform` is a `translate`, so nothing depends on
  `transform-origin` inside the view box.
- SVG gradient IDs are scoped per mounted `Chan` instance (`React.useId` with a
  counter fallback) so multiple tabs or panels never collide on outfit colors.
- All expressions and arm poses are pre-drawn; the phase picks the visible set
  (eyes: open / closed / `> <` cheer / `^ ^` happy; brows: calm / wait; mouths:
  smile / sleep / sing / `ω` pet; arms: resting / raised wait / raised cheer).
- Three `setTimeout` calls (end of `wake`, of `cheer`, of `pet`) plus the
  sound-chip timer (`NOTICE_MS`) are cleared on teardown; everything else is
  CSS.
- `prefers-reduced-motion: reduce` freezes every loop and keeps the current
  pose.
- UI labels and sound toggle messages go through `ctx.locale`
  (`deepseek-chan`), so they follow the active language without a reload.
- The Host half (`index.js`) is empty: the bundle exists so the patch can insert
  the row and the Client is loaded.

## Install

Install the folder as a bundle, by absolute path:

```text
plugin_manager install_bundle  target = <absolute path to this folder>
```

Any other character bundle already mounted under the composer must be disabled
first, otherwise two characters overlap:

```text
plugin_manager set_bundle  target = <bundle id>  enabled = false
```

## Settings

- **Position**: `order` in `src/plugin.js` (`0` = activity, `1` = usage,
  `5` = DeepSeek Chan).
- **Size**: the SVG `width` / `height` (`96`) in `src/svg.js`.
- **State durations**: `WAKE_MS`, `CHEER_MS`, `PET_MS`, `NOTICE_MS` in
  `src/constants.js`; keep the `cheer` duration consistent with the CSS loop.
- **Palette**: the `--chan-*` CSS custom properties in `src/styles.js` (default
  `navy` plus `abyss`, `ice`, and `sakura`).
- **Copy**: the `EN` / `FR` dictionaries in `src/constants.js`, and plugin
  metadata in `locale/*.json`.
- **Disable**: `plugin_manager set_bundle` on the bundle.

## Known pitfall

A `client.js` write that fails at load time can flip the bundle to
`enabled: false` (the entry then disappears from the slot). Check with
`plugin_manager list_bundles`, then re-enable with `plugin_manager set_bundle`.

## Compatibility

Tested against DSH `0.2.2-rc.3`, web client, desktop profile. The bundle is
client-only: it reads no session content, adds no tool, and makes no network
request.

## Development

Source modules live in `src/` and compile with zero dependencies into the
classic-script `client.js` bundle expected by DSH:

```bash
npm run build        # regenerate client.js from src/*.js
npm run build:check  # verify client.js is up to date
npm test             # run node:test suite (unit + VM sandbox)
```

## Files

| File | Role |
|---|---|
| `index.js` | empty Host half; exists so the bundle can be patched in |
| `client.js` | generated classic-script bundle loaded by DSH |
| `src/*.js` | modular sources (`constants`, `styles`, `svg`, `audio`, `components`, `plugin`) |
| `scripts/build-client.mjs` | zero-dependency bundler generating `client.js` |
| `tests/deepseek-chan.test.mjs` | unit, audio, CSS, manifest, and VM sandbox tests |
| `cordis.patch.yml` | the insert row |
| `locale/*.json` | plugin title and description per language |
| `icon.svg` | plugin icon |

## License

MIT.
