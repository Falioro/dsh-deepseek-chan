# <img src="icon.svg" width="40" height="40" alt="DeepSeek Chan" align="absmiddle" /> DeepSeek Chan

[![CI](https://github.com/Falioro/dsh-deepseek-chan/actions/workflows/ci.yml/badge.svg)](https://github.com/Falioro/dsh-deepseek-chan/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/Falioro/dsh-deepseek-chan)](https://github.com/Falioro/dsh-deepseek-chan/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

A chibi whale-maid who lives under the composer. Her mood follows the session
turn: asleep when nothing runs, awake while the model works, attentive when the
session is waiting on you, cheering when the turn ends.

She is drawn as inline SVG and driven by CSS keyframes. There is no image file,
no canvas, no animation library, and no per-frame JavaScript.

[Lire ce README en français](README.fr.md)

<img src="assets/preview.png" alt="DeepSeek Chan v1.2.0 preview — DSH composer dock, 100 m rice bowl gag, Big Fat Fish, 7 moods, and 4 outfits" width="100%" />

| State | Trigger | What you see |
|---|---|---|
| `sleep` | nothing running | eyes closed, slow breathing, drifting "Zzz", slow tail |
| `wake` | a turn starts | a small hop, eyes open, tiny whale-spout droplets (0.62 s) |
| `work` | the turn runs | floating, blinking naturally, hair and tail swaying, bubbles and notes rising |
| `wait` | the turn needs something from you | raised hand, a "?" bubble rocking, depth timer paused |
| `cheer` | the turn just ended | joyful `> <` eyes, laughing mouth, raised arms, sparkles and notes (2.8 s) |
| `doze` | right after `cheer` | sleepy settle easing back into idle rest (0.62 s) |
| `pet` | you click her | happy hop, `^ ^` eyes, `ω` smile, hearts, sparkles, rapid-click combos (0.72 s) |

`wake` chains into `work` or `wait`; `cheer` eases through a brief `doze` settle (0.62 s) back to `sleep`.

## Beyond the character

- **Depth gauge & pelagic zones** (left of her during `work`, `wait`, and `cheer`
  recap): one metre every two seconds (`Math.floor`, capped at 999 m, paused
  during `wait`), with a bar filled on a 90 m base. Longer turns shift subtly
  through `sunlit` → `twilight` → `midnight` → `abyss` bioluminescent lighting,
  with a soft droplet cue past 150 m without user input and a dive recap / peak
  record chip when a long turn surfaces.
- **Per-session outfit & `Shift+click` wardrobe**: four fully cohesive palettes
  (`navy`, `abyss`, `ice`, `sakura`) chosen by a stable hash of the Session id
  (`navy` is listed twice at 40 %, so tabs usually differ at a glance while
  staying mostly blue). Hair, whale-fin ears, tail, eyes, bows, apron whale
  mark, effects, and depth gauge all follow `--chan-*` CSS variables.
  **`Shift+click`** cycles the current session's outfit (`auto → navy → abyss →
  ice → sakura → auto`), saved locally (capped at 50 sessions).
- **Click combos ("Whale Bond")**: rapid clicking escalates blush and tail speed;
  5+ rapid clicks trigger a tickled `> <` wiggle and quip. Reaching 50 lifetime
  pets adds a tiny golden star pin on her bow.
- **100 m rice bowl gag & Big Fat Fish mode**: once a turn reaches **`−100 m`**,
  a steaming rice bowl pops up beside her (and refills every `+30 m` / 60 s).
  Click it to feed her and watch her open a comedically giant 10× anime mouth
  with half-lidded eyes, raised blush, flying rice grains, hearts/sparkles, and
  a playful munch cue (if sound is on).
  Feed **3 bowls** in the same session to trigger **Big Fat Fish** mode: a
  round, chunky whale-maid belly, stretched apron emblem, puffy mochi cheeks,
  a stray rice grain on her cheek, and a soft `bwoomp` cue (`15 s` auto-digest
  or pet her **3 times** to burp back to normal!).
- **6-zone drag-and-drop**: hold left-click and drag (`≥ 6 px`) to move
  DeepSeek Chan to any of 6 snap zones (`dock`, `composer-top-right`,
  `top-left`, `bottom-left`, `top-right`, `bottom-right`). Dropping her while
  in **Big Fat Fish** mode triggers a heavier bounce and low `thud` cue! Saved
  under `deepseek-chan.spot` and synced across tabs. **`Alt+click`** returns
  her straight to the dock.
- **Unread background beacon**: when another session has `completionUnread: true`,
  a subtle dot pulses on her neck-bow gem and the tooltip reports the count.
- **Circadian tide halo**: ambient halo subtly warms at dawn/dusk and deepens at
  night using local time — no background timer required.

## Built-in notification system

Finishing or waiting turns are announced without watching the window:

- A watcher mounted in `shell.overlay` subscribes to `useSessionStatus` using
  primitive sorted keys of running and waiting session IDs, catching even
  same-tick `1 → 1` session swaps. The component renders nothing at all.
- **Typed WebAudio cues** at a fixed ceiling (`CHIME_DB = -16` dBFS):
  - Turn end (`done`): two soft sine notes (G5 `784 Hz` → C6 `1046.5 Hz`).
  - Long dive (`deep`, ≥ 60 m): warmer three-note triad (`G5 → B5 → D6`).
  - Needs input (`wait`): quiet lower double sonar blip (`E4 → G4`).
  - Pet bubble pop (`pet`): gentle upward sine sweep (`320 → 640 Hz`).
- Cooldown of **1.2 s** shared across open tabs via `localStorage` so multiple
  tabs never double-ring, and cooldown only updates when audio actually plays.
- **Off by default.** Right-click her (or press **`M`** while focused) to
  toggle sound. Mute state syncs across tabs via `storage` events under
  `deepseek-chan.sound`, shows a tiny indicator dot when armed, and announces
  changes via an always-mounted `role="status" aria-live="polite"` chip.
  First gesture (click, right-click, or keydown after reload) unlocks the
  browser's `AudioContext` asynchronously.
- Nothing to install or grant: pure WebAudio, no system notification, no
  permission prompt, no network request.

## Where the state comes from

The entry renders in `conversation.composer.dock`, a `session`-scoped slot. It
reads `useSessionStatus`, whose snapshot is a
`Map<SessionId, { running, pendingInteraction, completionUnread }>`. Selectors
return primitives only (`boolean`, `number`, or sorted ID key strings), so the
component never re-renders on every token.

When data is missing (unresolved session, empty snapshot), selectors fall back
safely (`false`, `0`, or `''`) so the dock never breaks.

## Implementation notes

- `src/svg.js` + `src/styles.js` compile into one SVG (`viewBox 120×120`,
  rendered at 96 px) with tinted `--chan-ink` outlines for light and dark
  themes, scoped `.chan-root[data-*]` CSS selectors, and fallback values on all
  `--dsw-alias-*` tokens. Every animated `transform` is a `translate`.
- SVG gradient IDs are scoped per mounted instance (`React.useId` + monotonic
  counter) so multiple tabs or React roots never collide on outfit colors.
- Under `prefers-reduced-motion: reduce` ("Calm Tide"), all animations and
  transitions stop while one calm static signifier stays visible per state.
- Timers (`wake`, `cheer`, `pet`, `notice`, and depth tick) are cleared on
  teardown, and `audio.dispose()` closes the `AudioContext` cleanly on unload.
- UI labels and status chip messages go through `ctx.locale` (`deepseek-chan`),
  re-translating live if the language switches mid-toast.
- The Host half (`index.js`) is empty: the bundle exists so the patch can insert
  the row and the Client is loaded.

## Install

Clone the repo and install the folder as a bundle by absolute path:

```bash
git clone https://github.com/Falioro/dsh-deepseek-chan.git
```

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
- **Automatic EN/FR language**: detects the active DSH locale, `<html lang>`,
  and `navigator.languages` (including regional tags like `fr-FR` and `en-US`)
  so UI labels, tooltips, and chips match your language automatically.
- **State durations**: `WAKE_MS`, `CHEER_MS`, `DOZE_MS`, `PET_MS`, `EAT_MS`,
  `FAT_MS`, `FX_MS`, `NOTICE_MS` in `src/constants.js`; keep durations aligned
  with `src/styles.js`.
- **Palette**: the `--chan-*` CSS custom properties in `src/styles.js` (default
  `navy` plus `abyss`, `ice`, and `sakura`).
- **Copy**: the `EN` / `FR` dictionaries in `src/constants.js`, and plugin
  metadata in `locale/*.json`.
- **Disable**: `plugin_manager set_bundle  target = @local/deepseek-chan  enabled = false`.

## Known pitfall

A `client.js` write that fails at load time can flip the bundle to
`enabled: false` (the entry then disappears from the slot). Check with
`plugin_manager list_bundles`, then re-enable with
`plugin_manager set_bundle target=@local/deepseek-chan enabled=true`.

## Compatibility

Tested against DSH `0.2.2-rc.3`, web client, desktop profile. The bundle is
client-only: it reads no session content, adds no tool, and makes no network
request.

## Development

Requires Node.js **20+**. Source modules live in `src/` and compile with zero
dependencies into the classic-script `client.js` bundle expected by DSH:

```bash
npm run build        # regenerate client.js from src/*.js
npm run build:check  # verify client.js is up to date
npm test             # run node:test suite (unit, audio, lifecycle, VM)
npm run check        # syntax checks + build:check + npm test
```

## Files

| File | Role |
|---|---|
| `index.js` | empty Host half; exists so the bundle can be patched in |
| `client.js` | generated classic-script bundle loaded by DSH |
| `src/*.js` | modular sources (`constants`, `styles`, `svg`, `audio`, `components`, `plugin`) |
| `scripts/build-client.mjs` | zero-dependency bundler with module/duplicate guards |
| `tests/deepseek-chan.test.mjs` | unit, async audio, stateful lifecycle, CSS, manifest, and VM tests |
| `cordis.patch.yml` | the insert row |
| `locale/*.json` | plugin title and description per language |
| `icon.svg` | plugin icon |
| `assets/preview.png` | shared EN/FR README product preview |

## Future ideas

- Tail cadence tied to a throttled token-rate metric (without per-token re-renders).
- Outfit variants mapped to workspace or agent preset if exposed by DSH.
- Optional background-only chime toggle (`document.hidden`).

## License

MIT.
