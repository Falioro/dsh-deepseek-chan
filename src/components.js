import {
  CHEER_MS,
  NOTICE_MS,
  PET_MS,
  PHASE,
  WAKE_MS,
  depthFillPercent,
  outfitOf,
  selectRunningCount,
  statusOf,
} from './constants.js'

/** Create React components bound to the host-provided React runtime. */
export function createComponents(React, { CSS, art, audio }) {
  const h = React.createElement

  // Fallback hook used only if the slot ever stops providing `useSessionStatus`:
  // it keeps the hook order stable and simply reports "not running".
  const NEVER_SOURCE = { subscribe: () => () => {}, getSnapshot: () => false }
  function useNeverRunning() {
    return React.useSyncExternalStore(NEVER_SOURCE.subscribe, NEVER_SOURCE.getSnapshot)
  }

  /** Fallback locale hook, same shape as the one the bundle passes in. */
  function useNeverLocale() {
    return React.useSyncExternalStore(NEVER_SOURCE.subscribe, () => 'en')
  }

  /**
   * Frame-wide watcher: the dock only exists for the session on screen, but the
   * chime should follow every turn — including the background ones whose green
   * badge lights up. Renders nothing.
   */
  function ChimeWatcher(props) {
    const useStatus =
      typeof props.useSessionStatus === 'function' ? props.useSessionStatus : useNeverRunning
    const busy = useStatus(selectRunningCount)
    const previous = React.useRef(null)

    React.useEffect(() => {
      if (previous.current !== null && busy < previous.current) audio.ringChime()
      previous.current = busy
    }, [busy])

    return null
  }

  /** Depth meter: one metre every two seconds, capped so it never lies about the scale. */
  function DepthGauge(props) {
    const running = props.running === true
    const [meters, setMeters] = React.useState(0)

    React.useEffect(() => {
      if (!running) {
        setMeters(0)
        return undefined
      }
      const started = Date.now()
      const id = setInterval(() => {
        setMeters(Math.min(999, Math.round((Date.now() - started) / 2000)))
      }, 1000)
      return () => clearInterval(id)
    }, [running])

    // A visible sliver from the first metre, so the gauge never looks broken.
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
      h('span', { className: 'chan-depth-text' }, `−${meters} m`),
    )
  }

  // Fallback counter for environments where React.useId is absent.
  let nextArtId = 0
  function useArtId() {
    if (typeof React.useId === 'function') {
      return `chan-${String(React.useId()).replace(/[^a-zA-Z0-9_-]/g, '')}`
    }
    const ref = React.useRef(null)
    if (ref.current === null) {
      nextArtId += 1
      ref.current = `chan-${nextArtId}`
    }
    return ref.current
  }

  function Chan(props) {
    const t = props.t
    const useStatus =
      typeof props.useSessionStatus === 'function' ? props.useSessionStatus : useNeverRunning
    const useLocale = typeof props.useLocale === 'function' ? props.useLocale : useNeverLocale
    const sessionId = props.sessionId

    useLocale()

    const running = useStatus((map) => statusOf(map, sessionId).running === true)
    const waiting = useStatus((map) => Boolean(statusOf(map, sessionId).pendingInteraction))

    const [phase, setPhase] = React.useState(PHASE.SLEEP)
    const [petting, setPetting] = React.useState(false)
    const [muted, setMuted] = React.useState(() => audio.soundIsOff())
    const [notice, setNotice] = React.useState(null)

    const wasRunning = React.useRef(false)
    const phaseTimer = React.useRef(null)
    const petTimer = React.useRef(null)
    const noticeTimer = React.useRef(null)
    const outfit = React.useMemo(() => outfitOf(sessionId), [sessionId])
    const artId = useArtId()
    const artNode = React.useMemo(() => art(artId), [artId])

    React.useEffect(() => {
      const previous = wasRunning.current
      wasRunning.current = running
      if (phaseTimer.current !== null) {
        clearTimeout(phaseTimer.current)
        phaseTimer.current = null
      }
      if (running && !previous) {
        setPhase(PHASE.WAKE)
        phaseTimer.current = setTimeout(() => {
          phaseTimer.current = null
          setPhase(waiting ? PHASE.WAIT : PHASE.WORK)
        }, WAKE_MS)
        return
      }
      if (running) {
        setPhase(waiting ? PHASE.WAIT : PHASE.WORK)
        return
      }
      if (previous) {
        setPhase(PHASE.CHEER)
        phaseTimer.current = setTimeout(() => {
          phaseTimer.current = null
          setPhase(PHASE.SLEEP)
        }, CHEER_MS)
      }
    }, [running, waiting])

    React.useEffect(
      () => () => {
        if (phaseTimer.current !== null) clearTimeout(phaseTimer.current)
        if (petTimer.current !== null) clearTimeout(petTimer.current)
        if (noticeTimer.current !== null) clearTimeout(noticeTimer.current)
      },
      [],
    )

    const pet = () => {
      setPetting(true)
      if (petTimer.current !== null) clearTimeout(petTimer.current)
      petTimer.current = setTimeout(() => {
        petTimer.current = null
        setPetting(false)
      }, PET_MS)
      audio.unlockAudio()
    }

    const toggleSound = (event) => {
      event.preventDefault()
      const next = !muted
      setMuted(next)
      audio.rememberSound(next)
      if (!next) {
        audio.unlockAudio()
        audio.chime()
      }
      setNotice(t(next ? 'sound.off' : 'sound.on'))
      if (noticeTimer.current !== null) clearTimeout(noticeTimer.current)
      noticeTimer.current = setTimeout(() => {
        noticeTimer.current = null
        setNotice(null)
      }, NOTICE_MS)
    }

    return h(
      'div',
      {
        className: 'chan-root',
        'data-phase': phase,
        'data-pet': petting ? 'on' : 'off',
        'data-outfit': outfit,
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
          'aria-label': t('pet'),
          title: t('pet'),
        },
        artNode,
      ),
      h(DepthGauge, { running }),
      notice === null ? null : h('span', { className: 'chan-chip' }, notice),
    )
  }

  return { DepthGauge, ChimeWatcher, Chan }
}
