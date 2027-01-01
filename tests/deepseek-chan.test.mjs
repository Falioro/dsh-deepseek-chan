import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

import {
  CHIME_COOLDOWN_MS,
  CHIME_DB,
  CHIME_GAIN,
  CHIME_LEASE_KEY,
  SOUND_KEY,
  createChimeController,
} from '../src/audio.js'
import { createComponents, createSpotStore } from '../src/components.js'
import {
  CHEER_MS,
  DEPTH_RICE_REFILL_STEP,
  DEPTH_RICE_THRESHOLD,
  DEPTH_TICK_MS,
  DOZE_MS,
  EAT_MS,
  EMPTY_STATUS,
  EN,
  FAT_MS,
  FR,
  FX_MS,
  OUTFITS,
  PHASE,
  SPOT_STORAGE_KEY,
  SPOTS,
  WAKE_MS,
  depthFillPercent,
  depthZoneOf,
  detectLocale,
  diffEndedIds,
  diffStartedIds,
  formatMessage,
  getSpotRects,
  isStallDepth,
  nearestSpot,
  nextOutfitOverride,
  normalizeLocaleTag,
  normalizeSpot,
  outfitOf,
  resolveOutfit,
  selectOtherUnreadCount,
  selectRunningCount,
  selectRunningIdsKey,
  selectWaitingIdsKey,
  statusOf,
  tideOf,
  translateFor,
} from '../src/constants.js'
import { CSS } from '../src/styles.js'
import { createArt, createRiceBowl, heart, star } from '../src/svg.js'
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

/** Minimal stateful React hook runner for lifecycle & regression tests. */
function createStatefulHarness(Component, initialProps) {
  let states = []
  let refs = []
  let memos = []
  let effects = []
  let stateIdx = 0
  let refIdx = 0
  let memoIdx = 0
  let effectIdx = 0
  let idCounter = 0
  let currentProps = initialProps
  let lastTree = null
  const pendingEffects = []

  const React = {
    createElement(type, props, ...children) {
      return { type, props: props ?? {}, children }
    },
    useId() {
      return `:r${idCounter}:`
    },
    useSyncExternalStore(_subscribe, getSnapshot) {
      return getSnapshot()
    },
    useState(init) {
      const idx = stateIdx++
      if (!(idx in states)) states[idx] = typeof init === 'function' ? init() : init
      const setState = (next) => {
        states[idx] = typeof next === 'function' ? next(states[idx]) : next
      }
      return [states[idx], setState]
    },
    useRef(init) {
      const idx = refIdx++
      if (!(idx in refs)) refs[idx] = { current: init }
      return refs[idx]
    },
    useMemo(fn, deps) {
      const idx = memoIdx++
      const prev = memos[idx]
      if (!prev || !depsEqual(prev.deps, deps)) {
        memos[idx] = { deps, value: fn() }
      }
      return memos[idx].value
    },
    useEffect(fn, deps) {
      const idx = effectIdx++
      const prev = effects[idx]
      if (!prev || deps === undefined || !depsEqual(prev.deps, deps)) {
        pendingEffects.push({ idx, fn, deps, prevCleanup: prev?.cleanup })
      }
    },
  }

  function depsEqual(a, b) {
    if (!a || !b || a.length !== b.length) return false
    for (let i = 0; i < a.length; i += 1) {
      if (!Object.is(a[i], b[i])) return false
    }
    return true
  }

  function render(nextProps = currentProps) {
    currentProps = nextProps
    stateIdx = 0
    refIdx = 0
    memoIdx = 0
    effectIdx = 0
    pendingEffects.length = 0
    lastTree = Component(currentProps)
    const toRun = pendingEffects.slice()
    pendingEffects.length = 0
    for (const item of toRun) {
      if (typeof item.prevCleanup === 'function') item.prevCleanup()
      const cleanup = item.fn()
      effects[item.idx] = { deps: item.deps, cleanup }
    }
    return lastTree
  }

  function unmount() {
    for (const eff of effects) {
      if (typeof eff?.cleanup === 'function') eff.cleanup()
    }
    effects = []
  }

  return {
    React,
    render,
    unmount,
    tree: () => lastTree,
    flush(nextProps = currentProps) {
      // Settle state changes caused by effects in one extra pass.
      render(nextProps)
      return render(nextProps)
    },
  }
}

function createFakeTimers() {
  let nextId = 1
  const timeouts = new Map()
  const intervals = new Map()
  const orig = {
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    setInterval: globalThis.setInterval,
    clearInterval: globalThis.clearInterval,
    now: Date.now,
  }
  let now = 100_000

  globalThis.setTimeout = (fn, ms = 0) => {
    const id = nextId++
    timeouts.set(id, { fn, at: now + ms })
    return id
  }
  globalThis.clearTimeout = (id) => {
    timeouts.delete(id)
  }
  globalThis.setInterval = (fn, ms = 0) => {
    const id = nextId++
    intervals.set(id, { fn, ms, nextAt: now + ms })
    return id
  }
  globalThis.clearInterval = (id) => {
    intervals.delete(id)
  }
  Date.now = () => now

  return {
    advance(ms) {
      const target = now + ms
      while (true) {
        let soonest = null
        let kind = null
        let id = null
        for (const [k, t] of timeouts.entries()) {
          if (t.at <= target && (soonest === null || t.at < soonest)) {
            soonest = t.at
            kind = 'timeout'
            id = k
          }
        }
        for (const [k, iv] of intervals.entries()) {
          if (iv.nextAt <= target && (soonest === null || iv.nextAt < soonest)) {
            soonest = iv.nextAt
            kind = 'interval'
            id = k
          }
        }
        if (soonest === null) break
        now = soonest
        if (kind === 'timeout') {
          const item = timeouts.get(id)
          timeouts.delete(id)
          item.fn()
        } else {
          const item = intervals.get(id)
          item.nextAt += item.ms
          item.fn()
        }
      }
      now = target
    },
    counts: () => ({ timeouts: timeouts.size, intervals: intervals.size }),
    restore() {
      globalThis.setTimeout = orig.setTimeout
      globalThis.clearTimeout = orig.clearTimeout
      globalThis.setInterval = orig.setInterval
      globalThis.clearInterval = orig.clearInterval
      Date.now = orig.now
    },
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
    removeItem(k) {
      data.delete(k)
    },
    raw: data,
  }
}

function createMockAudioWindow(initialStorage = {}, initialState = 'running', asyncResume = false) {
  const started = []
  const stopped = []
  const resumes = []
  const closed = []
  const eventListeners = new Map()
  let lastCtx = null

  class FakeAudioContext {
    constructor() {
      this.state = initialState
      this.currentTime = 10
      this.destination = { kind: 'destination' }
      lastCtx = this
    }
    resume() {
      resumes.push(true)
      if (!asyncResume) {
        this.state = 'running'
        return Promise.resolve()
      }
      return new Promise((resolve) => {
        queueMicrotask(() => {
          this.state = 'running'
          resolve()
        })
      })
    }
    close() {
      closed.push(true)
      this.state = 'closed'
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
        disconnect() {},
      }
    }
    createOscillator() {
      const osc = {
        type: '',
        frequency: {
          value: 0,
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() {},
        onended: null,
        start(t) {
          started.push({ freq: osc.frequency.value, t })
        },
        stop(t) {
          stopped.push(t)
          if (typeof osc.onended === 'function') osc.onended()
        },
      }
      return osc
    }
  }

  return {
    win: {
      localStorage: createMockStorage(initialStorage),
      AudioContext: FakeAudioContext,
      addEventListener(type, fn) {
        if (!eventListeners.has(type)) eventListeners.set(type, new Set())
        eventListeners.get(type).add(fn)
      },
      removeEventListener(type, fn) {
        eventListeners.get(type)?.delete(fn)
      },
      dispatch(type, event) {
        for (const fn of eventListeners.get(type) || []) fn(event)
      },
    },
    started,
    stopped,
    resumes,
    closed,
    getLastCtx: () => lastCtx,
  }
}

test('constants: statusOf, outfits, zones, tides, stall, and selectors', () => {
  assert.deepEqual(statusOf(null, 'a'), EMPTY_STATUS)
  assert.deepEqual(statusOf(undefined, 'a'), EMPTY_STATUS)
  assert.deepEqual(statusOf({}, 'a'), EMPTY_STATUS)
  const map = new Map([
    ['s1', { running: true, pendingInteraction: false, completionUnread: false }],
    ['s2', { running: false, pendingInteraction: true, completionUnread: true }],
    ['s3', { running: true, pendingInteraction: true, completionUnread: true }],
  ])
  assert.deepEqual(statusOf(map, 's1'), {
    running: true,
    pendingInteraction: false,
    completionUnread: false,
  })
  assert.deepEqual(statusOf(map, 'missing'), EMPTY_STATUS)
  assert.equal(selectRunningCount(map), 2)
  assert.equal(selectRunningIdsKey(map), 's1\u0000s3')
  assert.equal(selectWaitingIdsKey(map), 's2\u0000s3')
  assert.equal(selectOtherUnreadCount(map, 's2'), 1)
  assert.deepEqual(diffEndedIds('s1\u0000s3', 's2\u0000s3'), ['s1'])
  assert.deepEqual(diffStartedIds('s2', 's2\u0000s3'), ['s3'])

  const first = outfitOf('session-alpha')
  assert.equal(first, outfitOf('session-alpha'))
  assert.ok(OUTFITS.includes(first))
  assert.equal(nextOutfitOverride('auto'), 'navy')
  assert.equal(nextOutfitOverride('sakura'), 'auto')
  assert.equal(resolveOutfit('session-alpha', 'sakura'), 'sakura')
  assert.equal(resolveOutfit('session-alpha', 'auto'), first)

  assert.equal(depthZoneOf(0), 'sunlit')
  assert.equal(depthZoneOf(30), 'twilight')
  assert.equal(depthZoneOf(90), 'midnight')
  assert.equal(depthZoneOf(180), 'abyss')
  assert.equal(isStallDepth(149, false), false)
  assert.equal(isStallDepth(150, false), true)
  assert.equal(isStallDepth(200, true), false)

  assert.equal(tideOf({ getHours: () => 6 }), 'dawn')
  assert.equal(tideOf({ getHours: () => 12 }), 'day')
  assert.equal(tideOf({ getHours: () => 19 }), 'dusk')
  assert.equal(tideOf({ getHours: () => 2 }), 'night')

  assert.equal(depthFillPercent(NaN), 7)
  assert.equal(depthFillPercent(-10), 7)
  assert.equal(depthFillPercent(0), 7)
  assert.equal(depthFillPercent(45), 50)
  assert.equal(depthFillPercent(999), 100)
  assert.equal(formatMessage('−{meters} m', { meters: 42 }), '−42 m')
})

test('svg: star and heart paths, unified skin tone, and scoped IDs', () => {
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
  assert.ok(!serialized.includes('#FFE7D9'), 'hand skin should be unified to #FFE9DC')
})

test('audio: async resume(), cooldown not burned on fail, cross-tab lease, cues & dispose()', async () => {
  let now = 10_000
  const { win, started, stopped, resumes, closed, getLastCtx } = createMockAudioWindow({}, 'suspended', true)
  const ctrl = createChimeController(win, () => now)

  assert.equal(ctrl.soundIsOff(), true)
  assert.equal(ctrl.ringChime('done'), false)
  // Failed chime must not burn cooldown.
  assert.equal(win.localStorage.getItem(CHIME_LEASE_KEY), null)

  let synced = null
  const unsub = ctrl.subscribeSound((off) => {
    synced = off
  })
  ctrl.rememberSound(false)
  assert.equal(synced, false)

  // Async resume plays confirmation chime once resolved.
  const playedAsync = await ctrl.chimeAsync('done')
  assert.equal(playedAsync, true)
  assert.equal(resumes.length, 1)
  assert.equal(started.length, 2)
  assert.equal(stopped.length, 2)
  assert.equal(started[0].freq, 784)
  assert.equal(started[1].freq, 1046.5)

  // Deep triad, wait sonar, pet, and rice-bowl eat cues.
  assert.equal(ctrl.playCue('deep'), true)
  assert.equal(started.length, 5)
  assert.equal(ctrl.playCue('wait'), true)
  assert.equal(started.length, 7)
  assert.equal(ctrl.playCue('pet'), true)
  assert.equal(started.length, 8)
  assert.equal(ctrl.playCue('eat'), true)
  assert.equal(started.length, 11)
  assert.equal(ctrl.playCue('bwoomp'), true)
  assert.equal(started.length, 12)
  assert.equal(ctrl.playCue('burp'), true)
  assert.equal(started.length, 13)
  assert.equal(ctrl.playCue('thud'), true)
  assert.equal(started.length, 14)

  // Cross-tab lease blocks chime within cooldown even on a fresh controller.
  assert.equal(ctrl.ringChime('done'), true)
  const tab2 = createChimeController(win, () => now + CHIME_COOLDOWN_MS - 10)
  assert.equal(tab2.ringChime('done'), false)

  // External storage event notifies subscriber.
  win.localStorage.setItem(SOUND_KEY, 'off')
  win.dispatch('storage', { key: SOUND_KEY })
  assert.equal(synced, true)
  unsub()

  // Closed context gets recreated on unlock.
  await getLastCtx().close()
  assert.equal(closed.length, 1)
  assert.equal(await ctrl.unlockAudio(), true)
  ctrl.dispose()
  assert.ok(Math.abs(CHIME_GAIN - 10 ** (CHIME_DB / 20)) < 1e-12)
})

test('audio: resilient when localStorage and AudioContext throw', async () => {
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
  assert.equal(await ctrl.unlockAudio(), false)
  assert.equal(ctrl.chime(), false)
  assert.doesNotThrow(() => ctrl.dispose())
})

test('lifecycle: cheer does not deadlock when waiting flips; sessionId switch resets cleanly', () => {
  const timers = createFakeTimers()
  try {
    const { win } = createMockAudioWindow()
    const audio = createChimeController(win)
    let statusMap = new Map([['a', { running: false, pendingInteraction: false }]])
    const useSessionStatus = (sel) => sel(statusMap)

    let harness
    const Dummy = (props) => {
      const { Chan } = createComponents(harness.React, { CSS, art: createArt(harness.React.createElement), audio, win })
      // Keep one stable Chan reference per test by binding outside render:
      return Chan(props)
    }
    void Dummy

    const reactBox = {}
    let ChanComp
    harness = createStatefulHarness((p) => ChanComp(p), {
      sessionId: 'a',
      useSessionStatus,
      t: (k) => EN[k] ?? k,
    })
    reactBox.current = harness.React
    const comps = createComponents(harness.React, {
      CSS,
      art: createArt(harness.React.createElement),
      riceBowl: createRiceBowl(harness.React.createElement),
      audio,
      win,
    })
    ChanComp = comps.Chan

    // Initial idle mount -> sleep
    let tree = harness.flush()
    assert.equal(tree.props['data-phase'], PHASE.SLEEP)

    // Turn starts -> wake -> work
    statusMap = new Map([['a', { running: true, pendingInteraction: false }]])
    tree = harness.flush()
    assert.equal(tree.props['data-phase'], PHASE.WAKE)
    timers.advance(WAKE_MS)
    tree = harness.flush()
    assert.equal(tree.props['data-phase'], PHASE.WORK)

    // Advance 6 s -> 3 m
    timers.advance(DEPTH_TICK_MS * 3)
    tree = harness.flush()
    const gauge = tree.children.find((c) => c?.props?.meters !== undefined)
    assert.equal(gauge.props.meters, 3)

    // Turn ends with waiting=true -> cheer
    statusMap = new Map([['a', { running: false, pendingInteraction: true }]])
    tree = harness.flush()
    assert.equal(tree.props['data-phase'], PHASE.CHEER)

    // Regression: waiting flips to false mid-cheer -> MUST transition through DOZE to SLEEP!
    statusMap = new Map([['a', { running: false, pendingInteraction: false }]])
    tree = harness.flush()
    assert.equal(tree.props['data-phase'], PHASE.CHEER)
    timers.advance(CHEER_MS)
    tree = harness.flush()
    assert.equal(tree.props['data-phase'], PHASE.DOZE)
    timers.advance(DOZE_MS)
    tree = harness.flush()
    assert.equal(tree.props['data-phase'], PHASE.SLEEP)

    // Regression: switching from running session 'a' to idle session 'b' -> NO phantom cheer
    statusMap = new Map([
      ['a', { running: true, pendingInteraction: false }],
      ['b', { running: false, pendingInteraction: false }],
    ])
    harness.flush({ sessionId: 'a', useSessionStatus, t: (k) => EN[k] ?? k })
    timers.advance(WAKE_MS + DEPTH_TICK_MS * 2)
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-phase'], PHASE.SLEEP)

    // Shift+click cycles outfit override
    const btn = tree.children.find((c) => c?.props?.className === 'chan-hit')
    const initialOutfit = tree.props['data-outfit']
    btn.props.onClick({ shiftKey: true, preventDefault() {} })
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.notEqual(tree.props['data-outfit'], initialOutfit === 'navy' ? 'navy' : '')

    // Always-mounted aria-live status chip
    const chip = tree.children.find((c) => c?.props?.className === 'chan-chip')
    assert.equal(chip.props.role, 'status')
    assert.equal(chip.props['aria-live'], 'polite')

    // 100 m rice bowl gag: offered at 100 m, clicking triggers giant-mouth eating state, settles fed
    statusMap = new Map([['b', { running: true, pendingInteraction: false }]])
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    timers.advance(WAKE_MS + DEPTH_TICK_MS * (DEPTH_RICE_THRESHOLD - 1))
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-rice'], 'none')
    timers.advance(DEPTH_TICK_MS)
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-rice'], 'offered')
    const riceBtn = tree.children.find((c) => c?.props?.className === 'chan-rice-btn')
    assert.ok(riceBtn, 'expected clickable rice bowl button at 100 m')
    riceBtn.props.onClick({ stopPropagation() {} })
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-rice'], 'eating')
    assert.equal(tree.props['data-eat'], 'on')
    const eatChip = tree.children.find((c) => c?.props?.className === 'chan-chip')
    assert.equal(eatChip.children[0], formatMessage(EN['rice.bowl'], { count: 1 }))
    timers.advance(EAT_MS)
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-rice'], 'fed')
    assert.equal(tree.props['data-eat'], 'off')
    assert.equal(tree.props['data-fat'], 'off')
    assert.equal(tree.props['data-bowls'], '1')

    // Bowl #2 refills +30 m later (130 m)
    timers.advance(DEPTH_TICK_MS * DEPTH_RICE_REFILL_STEP)
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-rice'], 'offered')
    tree.children.find((c) => c?.props?.className === 'chan-rice-btn').props.onClick({ stopPropagation() {} })
    timers.advance(EAT_MS)
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-bowls'], '2')
    assert.equal(tree.props['data-fat'], 'off')

    // Bowl #3 refills +30 m later (160 m) -> BIG FAT FISH mode!
    timers.advance(DEPTH_TICK_MS * DEPTH_RICE_REFILL_STEP)
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-rice'], 'offered')
    tree.children.find((c) => c?.props?.className === 'chan-rice-btn').props.onClick({ stopPropagation() {} })
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-eat'], 'on')
    timers.advance(EAT_MS)
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-fat'], 'on')
    assert.equal(tree.props['data-fx'], 'inflate')
    assert.equal(tree.children.find((c) => c?.props?.className === 'chan-chip').children[0], EN['fat.on'])
    timers.advance(FX_MS)
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-fx'], 'none')

    // 3 pets while fat -> burp-deflate immediately with deflate fx!
    const fatBtn = tree.children.find((c) => c?.props?.className === 'chan-hit')
    fatBtn.props.onClick({})
    fatBtn.props.onClick({})
    fatBtn.props.onClick({})
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-fat'], 'off')
    assert.equal(tree.props['data-fx'], 'deflate')
    assert.equal(tree.props['data-bowls'], '0')
    assert.equal(tree.children.find((c) => c?.props?.className === 'chan-chip').children[0], EN['fat.burp'])
    timers.advance(FX_MS)
    tree = harness.flush({ sessionId: 'b', useSessionStatus, t: (k) => EN[k] ?? k })
    assert.equal(tree.props['data-fx'], 'none')

    // Sanity-check auto-digest constant is positive
    assert.equal(FAT_MS, 15000)

    harness.unmount()
    assert.deepEqual(timers.counts(), { timeouts: 0, intervals: 0 })
  } finally {
    timers.restore()
  }
})

test('ChimeWatcher: catches same-tick 1->1 swap and missing useSessionStatus returns safely', () => {
  const { win, started } = createMockAudioWindow({ [SOUND_KEY]: 'on' }, 'running')
  const audio = createChimeController(win)
  let statusMap = new Map([['a', { running: true, pendingInteraction: false }]])
  let Watcher
  const harness = createStatefulHarness((p) => Watcher(p), {
    useSessionStatus: (sel) => sel(statusMap),
  })
  Watcher = createComponents(harness.React, {
    CSS,
    art: createArt(harness.React.createElement),
    audio,
    win,
  }).ChimeWatcher

  harness.flush()
  assert.equal(started.length, 0)
  // Session 'a' ends in exact same tick session 'b' starts (count stays 1 -> 1).
  statusMap = new Map([['b', { running: true, pendingInteraction: false }]])
  harness.flush()
  assert.equal(started.length, 2, 'should play done chime on same-tick 1->1 swap')
  harness.unmount()
})

test('styles: .chan-root scoped, palettes, zones, tides, and reduced-motion parity', () => {
  for (const phase of Object.values(PHASE)) {
    assert.ok(CSS.includes(`.chan-root[data-phase="${phase}"]`), `missing scoped phase ${phase}`)
  }
  for (const outfit of ['abyss', 'ice', 'sakura']) {
    assert.ok(CSS.includes(`.chan-root[data-outfit="${outfit}"]`), `missing scoped outfit ${outfit}`)
  }
  for (const token of [
    '.chan-root[data-zone="abyss"]',
    '.chan-root[data-tide="night"]',
    '.chan-root[data-pet-tier="3"]',
    '.chan-root[data-stall="on"]',
    '.chan-root[data-unread="on"]',
    '.chan-root[data-bond="gold"]',
    '.chan-root[data-sound="on"]',
    '.chan-root[data-eat="on"]',
    '.chan-mouth-eat',
    '.chan-root[data-fat="on"]',
    '.chan-fat-belly',
    '.chan-root[data-fx="inflate"]',
    '.chan-root[data-fx="deflate"]',
    '.chan-root[data-phase="doze"]',
    '.chan-rice-grains',
    '.chan-drop-zone',
    '.chan-floating',
    '@keyframes chan-heavy-land',
    'right:calc(50% + 55px)',
    'margin-left:0',
  ]) {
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
  assert.ok(pkg.files.includes('LICENSE'))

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
  assert.equal(registeredSlots.length, 3)

  const dock = registeredSlots.find((s) => s.meta.id === 'deepseek-chan')
  const chimeSlot = registeredSlots.find((s) => s.meta.id === 'deepseek-chan.chime')
  const overlaySlot = registeredSlots.find((s) => s.meta.id === 'deepseek-chan.overlay')
  assert.ok(dock && chimeSlot && overlaySlot)
  assert.equal(dock.meta.name, 'conversation.composer.dock')
  assert.equal(dock.meta.order, 5)
  assert.equal(dock.meta.label(), 'deepseek-chan:label')

  const dockEl = dock.render({ sessionId: 'sess-1' })
  assert.equal(typeof dockEl.type, 'function')
  const dockWrap = dockEl.type(dockEl.props)
  assert.equal(typeof dockWrap.type, 'function')
  const dockTree = dockWrap.type(dockWrap.props)
  assert.equal(dockTree.type, 'div')
  assert.equal(dockTree.props.className, 'chan-root')
  assert.equal(dockTree.props['data-phase'], 'sleep')

  const chimeEl = chimeSlot.render({})
  assert.equal(typeof chimeEl.type, 'function')
  assert.equal(chimeEl.type(chimeEl.props), null)

  const overlayEl = overlaySlot.render({})
  assert.equal(typeof overlayEl.type, 'function')
  assert.equal(overlayEl.type(overlayEl.props), null)
})

test('locale: detects EN/FR from active locale, html lang, or navigator', () => {
  assert.equal(normalizeLocaleTag('fr'), 'fr')
  assert.equal(normalizeLocaleTag('fr-FR'), 'fr')
  assert.equal(normalizeLocaleTag('fr_CA'), 'fr')
  assert.equal(normalizeLocaleTag('en-GB'), 'en')
  assert.equal(normalizeLocaleTag('ja-JP'), null)

  // DSH active locale takes precedence
  assert.equal(
    detectLocale('fr-FR', { navigator: { language: 'en-US' } }),
    'fr',
  )
  // Fallback to <html lang>
  assert.equal(
    detectLocale('', { document: { documentElement: { lang: 'fr-CA' } }, navigator: { language: 'en-US' } }),
    'fr',
  )
  // Fallback to navigator.languages
  assert.equal(
    detectLocale('', { navigator: { languages: ['ja-JP', 'fr-FR', 'en-US'], language: 'en-US' } }),
    'fr',
  )
  // Fallback to navigator.language
  assert.equal(detectLocale(null, { navigator: { language: 'fr' } }), 'fr')
  // Default English
  assert.equal(detectLocale(null, { navigator: { language: 'es-ES' } }), 'en')

  assert.equal(translateFor('fr', 'pet'), FR.pet)
  assert.equal(translateFor('en', 'pet'), EN.pet)
  assert.equal(translateFor('fr', 'rice.nom'), FR['rice.nom'])
  assert.equal(translateFor('en', 'fat.on'), EN['fat.on'])
})

test('drag-and-drop: 6 snap zones, persistence, Alt+click home, and SpotOverlay guides', () => {
  assert.equal(SPOTS.length, 6)
  assert.equal(normalizeSpot('bogus'), 'dock')
  assert.equal(normalizeSpot('top-left'), 'top-left')
  const rects = getSpotRects(1280, 720, null)
  assert.ok(rects['top-left'].left >= 160, 'top-left should clear the left sidebar')
  assert.ok(rects['top-right'].top >= 240, 'top-right should clear the right Environment/Sub-agents card')
  assert.equal(nearestSpot(rects['top-left'].left + 20, rects['top-left'].top + 20, rects), 'top-left')
  assert.equal(nearestSpot(rects['top-right'].left + 20, rects['top-right'].top + 20, rects), 'top-right')
  assert.equal(nearestSpot(rects.dock.left + 20, rects.dock.top + 20, rects), 'dock')

  const { win } = createMockAudioWindow()
  win.innerWidth = 1280
  win.innerHeight = 720
  const spotStore = createSpotStore(win)
  assert.equal(spotStore.getSnapshot().spot, 'dock')
  spotStore.setSpot('composer-top-right', { heavy: true })
  assert.equal(win.localStorage.getItem(SPOT_STORAGE_KEY), 'composer-top-right')

  const audio = createChimeController(win)
  let Overlay
  const overlayHarness = createStatefulHarness((p) => Overlay(p), {
    t: (k) => EN[k] ?? k,
  })
  Overlay = createComponents(overlayHarness.React, {
    CSS,
    art: createArt(overlayHarness.React.createElement),
    audio,
    win,
    spotStore,
  }).SpotOverlay

  // Off-dock renders floating layer
  let tree = overlayHarness.flush()
  assert.equal(tree.props.className, 'chan-overlay-layer')
  assert.ok(tree.children[2], 'expected floating Chan wrapper when off-dock')

  // Dragging renders all 6 snap zone guides + ghost
  spotStore.setDragging({ x: 50, y: 70, hoverSpot: 'top-left', outfit: 'navy', phase: 'work', fat: true })
  tree = overlayHarness.flush()
  assert.equal(tree.children[1].length, 6)
  assert.equal(tree.children[1].find((z) => z.props.key === 'top-left').props['data-hover'], 'on')
  assert.ok(tree.children[3], 'expected drag ghost')
  // External storage event resets to dock while subscribed
  const unsubSpot = spotStore.subscribe(() => {})
  win.localStorage.setItem(SPOT_STORAGE_KEY, 'dock')
  win.dispatch('storage', { key: SPOT_STORAGE_KEY })
  assert.equal(spotStore.getSnapshot().spot, 'dock')
  unsubSpot()
  overlayHarness.unmount()
})
