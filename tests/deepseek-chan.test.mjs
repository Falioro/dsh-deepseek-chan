import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

import { CHIME_COOLDOWN_MS, CHIME_DB, CHIME_GAIN, SOUND_KEY, createChimeController } from '../src/audio.js'
import {
  EMPTY_STATUS,
  EN,
  FR,
  OUTFITS,
  PHASE,
  depthFillPercent,
  outfitOf,
  selectRunningCount,
  statusOf,
} from '../src/constants.js'
import { CSS } from '../src/styles.js'
import { createArt, heart, star } from '../src/svg.js'
import { apply as hostApply } from '../index.js'
import { buildClientSource } from '../scripts/build-client.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function createMockReact() {
  return {
    createElement(type, props, ...children) {
      return { type, props: props ?? {}, children }
    },
    useSyncExternalStore(_subscribe, getSnapshot) {
      return getSnapshot()
    },
    useState(init) {
      const value = typeof init === 'function' ? init() : init
      return [value, () => {}]
    },
    useRef(init) {
      return { current: init }
    },
    useMemo(fn) {
      return fn()
    },
    useEffect() {},
  }
}

function createMockStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem(k) {
      return data.has(k) ? data.get(k) : null
    },
    setItem(k, v) {
      data.set(k, String(v))
    },
    raw: data,
  }
}

function createMockAudioWindow(initialStorage = {}, initialState = 'running') {
  const started = []
  const stopped = []
  const resumes = []
  class FakeAudioContext {
    constructor() {
      this.state = initialState
      this.currentTime = 10
      this.destination = { kind: 'destination' }
    }
    resume() {
      resumes.push(true)
      this.state = 'running'
      return Promise.resolve()
    }
    createGain() {
      return {
        gain: {
          value: 0,
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() {},
      }
    }
    createOscillator() {
      const osc = {
        type: '',
        frequency: { value: 0 },
        connect() {},
        start(t) {
          started.push({ freq: osc.frequency.value, t })
        },
        stop(t) {
          stopped.push(t)
        },
      }
      return osc
    }
  }
  return {
    win: {
      localStorage: createMockStorage(initialStorage),
      AudioContext: FakeAudioContext,
    },
    started,
    stopped,
    resumes,
  }
}

test('constants: statusOf handles missing and populated maps', () => {
  assert.deepEqual(statusOf(null, 'a'), EMPTY_STATUS)
  assert.deepEqual(statusOf(undefined, 'a'), EMPTY_STATUS)
  assert.deepEqual(statusOf({}, 'a'), EMPTY_STATUS)
  const map = new Map([['s1', { running: true, pendingInteraction: false }]])
  assert.deepEqual(statusOf(map, 's1'), { running: true, pendingInteraction: false })
  assert.deepEqual(statusOf(map, 'missing'), EMPTY_STATUS)
})

test('constants: outfitOf is deterministic and covers OUTFITS', () => {
  const first = outfitOf('session-alpha')
  assert.equal(first, outfitOf('session-alpha'))
  assert.ok(OUTFITS.includes(first))
  assert.ok(OUTFITS.includes(outfitOf(null)))
  assert.ok(OUTFITS.includes(outfitOf(undefined)))
  const seen = new Set()
  for (let i = 0; i < 64; i += 1) {
    seen.add(outfitOf(`sess-${i}`))
  }
  assert.ok(seen.size >= 3)
})

test('constants: selectRunningCount counts active sessions safely', () => {
  assert.equal(selectRunningCount(null), 0)
  assert.equal(selectRunningCount(undefined), 0)
  const map = new Map([
    ['a', { running: true }],
    ['b', { running: false }],
    ['c', null],
    ['d', { running: true }],
  ])
  assert.equal(selectRunningCount(map), 2)
})

test('constants: depthFillPercent clamps cleanly', () => {
  assert.equal(depthFillPercent(0), 7)
  assert.equal(depthFillPercent(45), 50)
  assert.equal(depthFillPercent(90), 100)
  assert.equal(depthFillPercent(999), 100)
})

test('svg: star and heart paths and scoped art trees render without errors', () => {
  const pathStr = star(10, 20, 5)
  assert.match(pathStr, /^M10 15 .* Z$/)
  const heartStr = heart(20, 20, 6)
  assert.match(heartStr, /^M20 .* Z$/)
  const React = createMockReact()
  const art = createArt(React.createElement)
  const tree = art()
  assert.equal(tree.type, 'svg')
  assert.equal(tree.props.className, 'chan-art')
  assert.equal(tree.props.viewBox, '0 0 120 120')
  const scoped = art('tab-2')
  const serialized = JSON.stringify(scoped)
  assert.ok(serialized.includes('"id":"tab-2-hair"'))
  assert.ok(serialized.includes('url(#tab-2-hair)'))
  assert.ok(!serialized.includes('url(#chan-hair)'))
})

test('audio: muted by default, toggles, chimes with two notes, respects cooldown', () => {
  let now = 10_000
  const { win, started, stopped, resumes } = createMockAudioWindow({}, 'suspended')
  const ctrl = createChimeController(win, () => now)

  assert.equal(ctrl.soundIsOff(), true)
  assert.equal(ctrl.chime(), false)
  assert.equal(started.length, 0)

  ctrl.rememberSound(false)
  assert.equal(win.localStorage.getItem(SOUND_KEY), 'on')
  assert.equal(ctrl.soundIsOff(), false)

  // First unlock creates context and resumes suspended state.
  ctrl.unlockAudio()
  assert.equal(resumes.length, 1)

  assert.equal(ctrl.ringChime(), true)
  assert.equal(started.length, 2)
  assert.equal(stopped.length, 2)
  assert.equal(started[0].freq, 784)
  assert.equal(started[1].freq, 1046.5)

  // Cooldown blocks immediate second chime.
  now += CHIME_COOLDOWN_MS - 1
  assert.equal(ctrl.ringChime(), false)
  now += 2
  assert.equal(ctrl.ringChime(), true)
  assert.equal(started.length, 4)

  // Sanity-check gain formula.
  assert.ok(Math.abs(CHIME_GAIN - 10 ** (CHIME_DB / 20)) < 1e-12)
})

test('audio: resilient when localStorage and AudioContext throw', () => {
  const brokenWin = {
    get localStorage() {
      throw new Error('blocked')
    },
    AudioContext: class {
      constructor() {
        throw new Error('no audio')
      }
    },
  }
  const ctrl = createChimeController(brokenWin)
  assert.equal(ctrl.soundIsOff(), true)
  assert.doesNotThrow(() => ctrl.rememberSound(false))
  assert.doesNotThrow(() => ctrl.unlockAudio())
  assert.equal(ctrl.chime(), false)
})

test('styles: covers every phase, outfit, expression, and reduced-motion comma fix', () => {
  for (const phase of Object.values(PHASE)) {
    assert.ok(CSS.includes(`[data-phase="${phase}"]`), `missing phase selector ${phase}`)
  }
  for (const outfit of ['abyss', 'ice', 'sakura']) {
    assert.ok(CSS.includes(`[data-outfit="${outfit}"]`), `missing outfit selector ${outfit}`)
  }
  for (const token of ['.chan-eyes-cheer', '.chan-mouth-pet', '.chan-hearts', '.chan-arms-cheer', '--chan-ink']) {
    assert.ok(CSS.includes(token), `missing style token ${token}`)
  }
  assert.ok(
    CSS.includes('.chan-chip,\n  .chan-depth-fill'),
    'expected comma between .chan-chip and .chan-depth-fill in prefers-reduced-motion',
  )
})

test('bundle metadata, locales, SVG icon, and host entry are valid', () => {
  assert.equal(typeof hostApply, 'function')
  assert.doesNotThrow(() => hostApply())

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
  assert.equal(pkg.name, '@local/deepseek-chan')
  assert.equal(pkg.exports['./client'], './client.js')
  assert.equal(pkg.exports['.'], './index.js')

  const en = JSON.parse(fs.readFileSync(path.join(ROOT, 'locale/en.json'), 'utf8'))
  const fr = JSON.parse(fs.readFileSync(path.join(ROOT, 'locale/fr.json'), 'utf8'))
  assert.ok(en.meta?.title && en.meta?.description)
  assert.ok(fr.meta?.title && fr.meta?.description)
  assert.deepEqual(Object.keys(EN).sort(), Object.keys(FR).sort())

  const icon = fs.readFileSync(path.join(ROOT, 'icon.svg'), 'utf8')
  assert.match(icon, /<svg[\s>]/)

  const patch = fs.readFileSync(path.join(ROOT, 'cordis.patch.yml'), 'utf8')
  assert.ok(patch.includes("name: '@local/deepseek-chan'"))
})

test('generated client.js matches src/*.js and runs as a classic script', () => {
  const onDisk = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8').replace(/\r\n/g, '\n')
  const built = buildClientSource()
  assert.equal(onDisk, built)

  let loaded = null
  const React = createMockReact()
  const { win } = createMockAudioWindow()
  const sandbox = {
    window: {
      ...win,
      __ModuleLoader__: {
        load(descriptor) {
          loaded = descriptor
        },
      },
    },
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Date,
    Math,
  }
  sandbox.window.window = sandbox.window

  const script = new vm.Script(onDisk, { filename: 'client.js' })
  script.runInNewContext(sandbox)

  assert.ok(loaded, 'window.__ModuleLoader__.load should be called')
  assert.equal(loaded.id, '@local/deepseek-chan')
  const plugin = loaded.factory((id) => {
    assert.equal(id, 'react')
    return React
  })
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale'])

  const registeredSlots = []
  const registeredLocales = []
  const ctx = {
    effect(fn) {
      fn()
    },
    locale: {
      bind: (ns) => (key) => `${ns}:${key}`,
      register: (ns, lang, dict) => registeredLocales.push({ ns, lang, dict }),
      subscribe: () => () => {},
      getSnapshot: () => ({ active: 'en' }),
    },
    slots: {
      inject: (_name, fn) => fn(),
      register: (meta, render) => registeredSlots.push({ meta, render }),
    },
  }
  plugin.apply(ctx)

  assert.equal(registeredLocales.length, 2)
  assert.equal(registeredSlots.length, 2)

  const dock = registeredSlots.find((s) => s.meta.id === 'deepseek-chan')
  const chimeSlot = registeredSlots.find((s) => s.meta.id === 'deepseek-chan.chime')
  assert.ok(dock && chimeSlot)
  assert.equal(dock.meta.name, 'conversation.composer.dock')
  assert.equal(dock.meta.order, 5)
  assert.equal(dock.meta.label(), 'deepseek-chan:label')

  const dockEl = dock.render({ sessionId: 'sess-1' })
  assert.equal(typeof dockEl.type, 'function')
  const dockTree = dockEl.type(dockEl.props)
  assert.equal(dockTree.type, 'div')
  assert.equal(dockTree.props.className, 'chan-root')
  assert.equal(dockTree.props['data-phase'], 'sleep')

  const chimeEl = chimeSlot.render({})
  assert.equal(typeof chimeEl.type, 'function')
  assert.equal(chimeEl.type(chimeEl.props), null)
})
