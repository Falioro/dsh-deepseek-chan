import {
  CHEER_MS,
  DEPTH_DEEP_THRESHOLD,
  DEPTH_MAX_METERS,
  DEPTH_RECORD_MIN,
  DEPTH_RICE_REFILL_STEP,
  DEPTH_RICE_THRESHOLD,
  DEPTH_TICK_MS,
  EAT_MS,
  EN,
  FAT_BURP_PETS,
  FAT_MS,
  NOTICE_MS,
  OUTFIT_STORAGE_KEY,
  OUTFIT_STORAGE_LIMIT,
  PET_BOND_MILESTONE,
  PET_COMBO_WINDOW_MS,
  PET_MS,
  PET_STORAGE_KEY,
  PHASE,
  RICE_FAT_COUNT,
  WAKE_MS,
  depthFillPercent,
  depthZoneOf,
  diffEndedIds,
  diffStartedIds,
  formatMessage,
  isStallDepth,
  nextOutfitOverride,
  resolveOutfit,
  selectOtherUnreadCount,
  selectRunningIdsKey,
  selectWaitingIdsKey,
  statusOf,
  tideOf,
} from './constants.js'

/** Create React components bound to the host-provided React runtime and window. */
export function createComponents(React, { CSS, art, riceBowl = null, audio, win = null }) {
  const h = React.createElement

  // Fallback hooks used only if the slot ever stops providing a source.
  const NEVER_SOURCE = { subscribe: () => () => {}, getSnapshot: () => '' }
  function useNeverKey() {
    return React.useSyncExternalStore(NEVER_SOURCE.subscribe, NEVER_SOURCE.getSnapshot)
  }
  function useNeverLocale() {
    return React.useSyncExternalStore(NEVER_SOURCE.subscribe, () => 'en')
  }

  const readJsonMap = (key) => {
    try {
      const raw = win?.localStorage?.getItem(key)
      if (!raw) return {}
      const parsed = JSON.parse(raw)
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
    } catch {
      return {}
    }
  }

  const writeOutfitOverride = (sessionId, override) => {
    if (!sessionId) return
    try {
      const map = readJsonMap(OUTFIT_STORAGE_KEY)
      if (override === 'auto') {
        delete map[sessionId]
      } else {
        delete map[sessionId]
        map[sessionId] = override
      }
      const keys = Object.keys(map)
      if (keys.length > OUTFIT_STORAGE_LIMIT) {
        for (const oldKey of keys.slice(0, keys.length - OUTFIT_STORAGE_LIMIT)) delete map[oldKey]
      }
      win?.localStorage?.setItem(OUTFIT_STORAGE_KEY, JSON.stringify(map))
    } catch {
      /* storage is optional */
    }
  }

  const readOutfitOverride = (sessionId) => {
    if (!sessionId) return 'auto'
    const map = readJsonMap(OUTFIT_STORAGE_KEY)
    return typeof map[sessionId] === 'string' ? map[sessionId] : 'auto'
  }

  const readPetCount = () => {
    try {
      const n = Number(win?.localStorage?.getItem(PET_STORAGE_KEY))
      return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
    } catch {
      return 0
    }
  }

  const writePetCount = (count) => {
    try {
      win?.localStorage?.setItem(PET_STORAGE_KEY, String(count))
    } catch {
      /* storage is optional */
    }
  }

  /**
   * Frame-wide watcher: tracks primitive sorted keys of running & waiting session
   * IDs so same-tick `1 -> 1` swaps still trigger a turn-end chime and newly
   * waiting sessions play a softer sonar blip. Renders nothing.
   */
  function ChimeWatcher(props) {
    const useStatus =
      typeof props.useSessionStatus === 'function' ? props.useSessionStatus : useNeverKey
    const runningKey = useStatus(selectRunningIdsKey)
    const waitingKey = useStatus(selectWaitingIdsKey)
    const prevRunning = React.useRef(null)
    const prevWaiting = React.useRef(null)

    React.useEffect(() => {
      if (prevRunning.current !== null && typeof runningKey === 'string') {
        const ended = diffEndedIds(prevRunning.current, runningKey)
        if (ended.length > 0) audio.ringChime('done')
      }
      prevRunning.current = typeof runningKey === 'string' ? runningKey : ''
    }, [runningKey])

    React.useEffect(() => {
      if (prevWaiting.current !== null && typeof waitingKey === 'string') {
        const started = diffStartedIds(prevWaiting.current, waitingKey)
        if (started.length > 0) audio.ringChime('wait')
      }
      prevWaiting.current = typeof waitingKey === 'string' ? waitingKey : ''
    }, [waitingKey])

    React.useEffect(() => {
      if (typeof audio.attachUnlockListener !== 'function') return undefined
      return audio.attachUnlockListener()
    }, [])

    return null
  }

  /** Depth meter: 1 m every 2 s (floor), pauses while waiting, keeps final depth during fade-out. */
  function DepthGauge(props) {
    const meters = Number.isFinite(props.meters) && props.meters > 0 ? Math.floor(props.meters) : 0
    const formatDepth = typeof props.formatDepth === 'function' ? props.formatDepth : (m) => `−${m} m`
    const fill = depthFillPercent(meters)

    return h(
      'div',
      { className: 'chan-depth', 'aria-hidden': 'true' },
      h(
        'div',
        { className: 'chan-depth-track' },
        h('div', { className: 'chan-depth-fill', style: { height: `${fill}%` } }),
        h('span', { className: 'chan-depth-tick', style: { bottom: '33%' } }),
        h('span', { className: 'chan-depth-tick', style: { bottom: '66%' } }),
      ),
      h('span', { className: 'chan-depth-text' }, formatDepth(meters)),
    )
  }

  // Module-local counter combined with React.useId so multiple React roots never collide.
  let nextArtId = 0
  function useArtId() {
    const reactId = typeof React.useId === 'function' ? React.useId() : ''
    const seqRef = React.useRef(null)
    if (seqRef.current === null) {
      nextArtId += 1
      seqRef.current = nextArtId
    }
    const clean = String(reactId).replace(/[^a-zA-Z0-9_-]/g, '')
    return clean ? `chan-${clean}-${seqRef.current}` : `chan-${seqRef.current}`
  }

  function Chan(props) {
    const t = typeof props.t === 'function' ? props.t : (key) => EN[key] ?? key
    const useStatus =
      typeof props.useSessionStatus === 'function' ? props.useSessionStatus : useNeverKey
    const useLocale = typeof props.useLocale === 'function' ? props.useLocale : useNeverLocale
    const sessionId = props.sessionId

    useLocale()

    const running = useStatus((map) => statusOf(map, sessionId).running === true) === true
    const waiting = Boolean(
      useStatus((map) => Boolean(statusOf(map, sessionId).pendingInteraction)),
    )
    const otherUnread = Number(useStatus((map) => selectOtherUnreadCount(map, sessionId))) || 0

    const [phase, setPhase] = React.useState(() =>
      running ? (waiting ? PHASE.WAIT : PHASE.WORK) : PHASE.SLEEP,
    )
    const [petting, setPetting] = React.useState(false)
    const [petAlt, setPetAlt] = React.useState('a')
    const [petTier, setPetTier] = React.useState(1)
    const [petTotal, setPetTotal] = React.useState(() => readPetCount())
    const [muted, setMuted] = React.useState(() => audio.soundIsOff())
    const [notice, setNotice] = React.useState(null) // { key, params }
    const [outfitOverride, setOutfitOverride] = React.useState(() => readOutfitOverride(sessionId))
    const [meters, setMeters] = React.useState(0)
    const [recap, setRecap] = React.useState(false)
    const [cheerBig, setCheerBig] = React.useState(false)
    const [riceState, setRiceState] = React.useState('none') // 'none' | 'offered' | 'eating' | 'fed'
    const [fat, setFat] = React.useState(false)
    const [bowlsFed, setBowlsFed] = React.useState(0)
    const [tide, setTide] = React.useState(() => tideOf())

    const wasRunning = React.useRef(null)
    const prevSessionRef = React.useRef(sessionId)
    const waitingRef = React.useRef(waiting)
    const phaseRef = React.useRef(phase)
    const metersRef = React.useRef(meters)
    const maxDepthRef = React.useRef(0)
    const elapsedMsRef = React.useRef(0)
    const lastTickRef = React.useRef(0)
    const petComboRef = React.useRef(0)
    const lastPetAtRef = React.useRef(-Infinity)
    const bowlsFedRef = React.useRef(0)
    const nextRiceAtRef = React.useRef(DEPTH_RICE_THRESHOLD)
    const fatRef = React.useRef(false)
    const fatPetsRef = React.useRef(0)

    const phaseTimer = React.useRef(null)
    const petTimer = React.useRef(null)
    const eatTimer = React.useRef(null)
    const fatTimer = React.useRef(null)
    const noticeTimer = React.useRef(null)
    const depthTimer = React.useRef(null)

    waitingRef.current = waiting
    phaseRef.current = phase
    metersRef.current = meters
    bowlsFedRef.current = bowlsFed
    fatRef.current = fat

    const clearFatTimer = () => {
      if (fatTimer.current !== null) {
        clearTimeout(fatTimer.current)
        fatTimer.current = null
      }
    }

    const deflateFat = (noticeKey, cueKind = 'burp') => {
      clearFatTimer()
      fatPetsRef.current = 0
      bowlsFedRef.current = 0
      setBowlsFed(0)
      setFat(false)
      nextRiceAtRef.current = Math.max(DEPTH_RICE_THRESHOLD, metersRef.current + DEPTH_RICE_REFILL_STEP)
      if (noticeKey) showNotice(noticeKey)
      if (cueKind && typeof audio.soundIsOff === 'function' && !audio.soundIsOff()) {
        if (typeof audio.chimeAsync === 'function') audio.chimeAsync(cueKind)
        else audio.chime(cueKind)
      }
    }

    const clearPhaseTimer = () => {
      if (phaseTimer.current !== null) {
        clearTimeout(phaseTimer.current)
        phaseTimer.current = null
      }
    }

    const clearDepthTimer = () => {
      if (depthTimer.current !== null) {
        clearInterval(depthTimer.current)
        depthTimer.current = null
      }
    }

    const showNotice = (key, params = null) => {
      setNotice({ key, params })
      if (noticeTimer.current !== null) clearTimeout(noticeTimer.current)
      noticeTimer.current = setTimeout(() => {
        noticeTimer.current = null
        setNotice(null)
      }, NOTICE_MS)
    }

    // Keep mute state synced across tabs and sibling Chan instances.
    React.useEffect(() => {
      if (typeof audio.subscribeSound !== 'function') return undefined
      return audio.subscribeSound((isOff) => setMuted(isOff))
    }, [])

    // Running & sessionId lifecycle (isolated from waiting flips so CHEER never deadlocks).
    React.useEffect(() => {
      if (prevSessionRef.current !== sessionId) {
        prevSessionRef.current = sessionId
        clearPhaseTimer()
        clearDepthTimer()
        if (petTimer.current !== null) {
          clearTimeout(petTimer.current)
          petTimer.current = null
        }
        if (noticeTimer.current !== null) {
          clearTimeout(noticeTimer.current)
          noticeTimer.current = null
        }
        if (eatTimer.current !== null) {
          clearTimeout(eatTimer.current)
          eatTimer.current = null
        }
        clearFatTimer()
        wasRunning.current = running
        elapsedMsRef.current = 0
        maxDepthRef.current = 0
        petComboRef.current = 0
        bowlsFedRef.current = 0
        nextRiceAtRef.current = DEPTH_RICE_THRESHOLD
        fatPetsRef.current = 0
        setMeters(0)
        setRecap(false)
        setCheerBig(false)
        setRiceState('none')
        setBowlsFed(0)
        setFat(false)
        setPetting(false)
        setPetTier(1)
        setNotice(null)
        setOutfitOverride(readOutfitOverride(sessionId))
        setTide(tideOf())
        setPhase(running ? (waitingRef.current ? PHASE.WAIT : PHASE.WORK) : PHASE.SLEEP)
        return
      }

      if (wasRunning.current === null) {
        wasRunning.current = running
        setPhase(running ? (waitingRef.current ? PHASE.WAIT : PHASE.WORK) : PHASE.SLEEP)
        return
      }

      const previous = wasRunning.current
      wasRunning.current = running

      if (running && !previous) {
        clearPhaseTimer()
        elapsedMsRef.current = 0
        maxDepthRef.current = Math.max(0, maxDepthRef.current)
        setMeters(0)
        setRecap(false)
        setCheerBig(false)
        setRiceState('none')
        nextRiceAtRef.current = DEPTH_RICE_THRESHOLD
        setTide(tideOf())
        setPhase(PHASE.WAKE)
        phaseTimer.current = setTimeout(() => {
          phaseTimer.current = null
          setPhase(waitingRef.current ? PHASE.WAIT : PHASE.WORK)
        }, WAKE_MS)
        return
      }

      if (!running && previous) {
        clearPhaseTimer()
        clearDepthTimer()
        const finishedDepth = metersRef.current
        const isRecord =
          finishedDepth >= DEPTH_RECORD_MIN && finishedDepth > maxDepthRef.current
        if (isRecord) maxDepthRef.current = finishedDepth
        const isBig = finishedDepth >= DEPTH_DEEP_THRESHOLD
        setCheerBig(isBig)
        setRecap(finishedDepth > 0)
        if (eatTimer.current !== null) {
          clearTimeout(eatTimer.current)
          eatTimer.current = null
        }
        setRiceState('none')
        setTide(tideOf())
        setPhase(PHASE.CHEER)
        if (isRecord) {
          showNotice('depth.record', { meters: finishedDepth })
        } else if (isBig) {
          showNotice('depth.surfaced', { meters: finishedDepth })
        }
        phaseTimer.current = setTimeout(() => {
          phaseTimer.current = null
          setCheerBig(false)
          setRecap(false)
          setPhase(PHASE.SLEEP)
        }, CHEER_MS)
      }
    }, [running, sessionId])

    // Waiting flips switch only between WORK and WAIT — never cancelling WAKE or CHEER timers.
    React.useEffect(() => {
      if (wasRunning.current !== true) return
      if (phaseRef.current === PHASE.WORK || phaseRef.current === PHASE.WAIT) {
        setPhase(waiting ? PHASE.WAIT : PHASE.WORK)
      }
    }, [waiting])

    // Depth ticker: 1 m every 2 s (floor), paused during WAIT, capped at 999 m.
    React.useEffect(() => {
      clearDepthTimer()
      if (!running || waiting) return undefined
      lastTickRef.current = Date.now()
      depthTimer.current = setInterval(() => {
        const now = Date.now()
        elapsedMsRef.current += Math.max(0, now - lastTickRef.current)
        lastTickRef.current = now
        const nextMeters = Math.min(DEPTH_MAX_METERS, Math.floor(elapsedMsRef.current / DEPTH_TICK_MS))
        setMeters(nextMeters)
        if (!fatRef.current && nextMeters >= nextRiceAtRef.current) {
          setRiceState((prev) => (prev === 'none' || prev === 'fed' ? 'offered' : prev))
        }
        if (nextMeters >= DEPTH_MAX_METERS) clearDepthTimer()
      }, DEPTH_TICK_MS)
      return clearDepthTimer
    }, [running, waiting, sessionId])

    React.useEffect(
      () => () => {
        clearPhaseTimer()
        clearDepthTimer()
        if (petTimer.current !== null) clearTimeout(petTimer.current)
        if (eatTimer.current !== null) clearTimeout(eatTimer.current)
        clearFatTimer()
        if (noticeTimer.current !== null) clearTimeout(noticeTimer.current)
      },
      [],
    )

    const pet = (event) => {
      if (event && event.shiftKey === true) {
        event.preventDefault()
        const nextOverride = nextOutfitOverride(outfitOverride)
        setOutfitOverride(nextOverride)
        writeOutfitOverride(sessionId, nextOverride)
        showNotice('outfit.label', { outfit: t(`outfit.${nextOverride}`) })
        return
      }

      const now = Date.now()
      petComboRef.current = now - lastPetAtRef.current <= PET_COMBO_WINDOW_MS ? petComboRef.current + 1 : 1
      lastPetAtRef.current = now
      const tier = petComboRef.current >= 5 ? 3 : petComboRef.current >= 3 ? 2 : 1
      setPetTier(tier)
      setPetAlt((prev) => (prev === 'a' ? 'b' : 'a'))
      setPetting(true)

      const nextTotal = petTotal + 1
      setPetTotal(nextTotal)
      writePetCount(nextTotal)

      if (fatRef.current) {
        fatPetsRef.current += 1
        if (fatPetsRef.current >= FAT_BURP_PETS) {
          deflateFat('fat.burp', 'burp')
          if (petTimer.current !== null) clearTimeout(petTimer.current)
          petTimer.current = setTimeout(() => {
            petTimer.current = null
            setPetting(false)
            setPetTier(1)
          }, PET_MS)
          return
        }
      }

      if (tier === 3 && (notice === null || notice.key !== 'sound.on' && notice.key !== 'sound.off')) {
        showNotice('pet.tickle')
      }

      if (petTimer.current !== null) clearTimeout(petTimer.current)
      petTimer.current = setTimeout(() => {
        petTimer.current = null
        setPetting(false)
        setPetTier(1)
      }, PET_MS)

      if (typeof audio.soundIsOff === 'function' && !audio.soundIsOff()) {
        if (typeof audio.chimeAsync === 'function') audio.chimeAsync('pet')
        else audio.chime('pet')
      } else {
        audio.unlockAudio()
      }
    }

    const toggleSound = (event) => {
      if (event && typeof event.preventDefault === 'function') event.preventDefault()
      const currentlyOff = audio.soundIsOff()
      const nextOff = !currentlyOff
      setMuted(nextOff)
      audio.rememberSound(nextOff)
      if (!nextOff) {
        if (typeof audio.chimeAsync === 'function') audio.chimeAsync('done')
        else {
          audio.unlockAudio()
          audio.chime('done')
        }
      }
      showNotice(nextOff ? 'sound.off' : 'sound.on')
    }

    const feedRice = (event) => {
      if (event && typeof event.stopPropagation === 'function') event.stopPropagation()
      if (riceState !== 'offered') return
      const nextCount = bowlsFedRef.current + 1
      bowlsFedRef.current = nextCount
      setBowlsFed(nextCount)
      nextRiceAtRef.current = metersRef.current + DEPTH_RICE_REFILL_STEP
      setRiceState('eating')
      if (nextCount >= RICE_FAT_COUNT) {
        showNotice('rice.nom')
      } else {
        showNotice('rice.bowl', { count: nextCount })
      }
      if (typeof audio.soundIsOff === 'function' && !audio.soundIsOff()) {
        if (typeof audio.chimeAsync === 'function') audio.chimeAsync('eat')
        else audio.chime('eat')
      } else {
        audio.unlockAudio()
      }
      if (eatTimer.current !== null) clearTimeout(eatTimer.current)
      eatTimer.current = setTimeout(() => {
        eatTimer.current = null
        setRiceState('fed')
        if (nextCount >= RICE_FAT_COUNT) {
          fatRef.current = true
          fatPetsRef.current = 0
          setFat(true)
          showNotice('fat.on')
          if (typeof audio.soundIsOff === 'function' && !audio.soundIsOff()) {
            if (typeof audio.chimeAsync === 'function') audio.chimeAsync('bwoomp')
            else audio.chime('bwoomp')
          }
          clearFatTimer()
          fatTimer.current = setTimeout(() => {
            fatTimer.current = null
            deflateFat('fat.off', null)
          }, FAT_MS)
        }
      }, EAT_MS)
    }

    const onKeyDown = (event) => {
      if (event && (event.key === 'm' || event.key === 'M') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        toggleSound(event)
      }
    }

    const outfit = React.useMemo(
      () => resolveOutfit(sessionId, outfitOverride),
      [sessionId, outfitOverride],
    )
    const zone = depthZoneOf(meters)
    const stall = running && isStallDepth(meters, waiting)
    const artId = useArtId()
    const artNode = React.useMemo(() => art(artId), [artId])

    const noticeText = notice === null ? '' : formatMessage(t(notice.key), notice.params)
    const soundHint = t(muted ? 'sound.hint.off' : 'sound.hint.on')
    const unreadHint =
      otherUnread > 0
        ? formatMessage(t(otherUnread === 1 ? 'unread.one' : 'unread.many'), { count: otherUnread })
        : ''
    const tooltip = [t('pet'), soundHint, t('outfit.hint'), unreadHint].filter(Boolean).join(' · ')

    const riceNode =
      riceBowl !== null && (riceState === 'offered' || riceState === 'eating')
        ? h(
            'button',
            {
              className: 'chan-rice-btn',
              type: 'button',
              onClick: feedRice,
              'aria-label': t('rice.feed'),
              title: t('rice.feed'),
            },
            riceBowl(),
          )
        : null

    return h(
      'div',
      {
        className: 'chan-root',
        'data-phase': phase,
        'data-pet': petting ? 'on' : 'off',
        'data-pet-alt': petAlt,
        'data-pet-tier': String(petTier),
        'data-outfit': outfit,
        'data-zone': zone,
        'data-tide': tide,
        'data-sound': muted ? 'off' : 'on',
        'data-unread': otherUnread > 0 ? 'on' : 'off',
        'data-bond': petTotal >= PET_BOND_MILESTONE ? 'gold' : 'none',
        'data-stall': stall ? 'on' : 'off',
        'data-recap': recap ? 'on' : 'off',
        'data-cheer': cheerBig ? 'big' : 'normal',
        'data-rice': riceState,
        'data-eat': riceState === 'eating' ? 'on' : 'off',
        'data-fat': fat ? 'on' : 'off',
        'data-bowls': String(bowlsFed),
        'data-plugin': 'deepseek-chan',
      },
      h('style', null, CSS),
      h(
        'button',
        {
          className: 'chan-hit',
          type: 'button',
          onClick: pet,
          onContextMenu: toggleSound,
          onKeyDown,
          'aria-label': tooltip,
          title: tooltip,
        },
        artNode,
        h('span', { className: 'chan-sound-dot', 'aria-hidden': 'true' }),
      ),
      riceNode,
      h(DepthGauge, {
        meters,
        formatDepth: (m) => formatMessage(t('depth.unit'), { meters: m }),
      }),
      h('span', { className: 'chan-chip', role: 'status', 'aria-live': 'polite' }, noticeText),
    )
  }

  return { DepthGauge, ChimeWatcher, Chan }
}
