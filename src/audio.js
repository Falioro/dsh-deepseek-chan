export const SOUND_KEY = 'deepseek-chan.sound'
export const CHIME_LEASE_KEY = 'deepseek-chan.chimeAt'

/**
 * Soft synthesized WebAudio cues. Peak level in dBFS so tuning is one number:
 * 0.045 was -26.9 dB, then +3 dB, then +8 dB -> about -16 dB.
 */
export const CHIME_DB = -16
export const CHIME_GAIN = 10 ** (CHIME_DB / 20)
export const CHIME_COOLDOWN_MS = 1200
export const RESUME_STALE_MS = 1500

const CUE_NOTES = {
  done: [
    [784, 0, 0.32, 1],
    [1046.5, 0.1, 0.32, 1],
  ],
  deep: [
    [784, 0, 0.38, 0.9],
    [987.77, 0.1, 0.4, 0.92],
    [1174.66, 0.21, 0.44, 0.96],
  ],
  wait: [
    [329.63, 0, 0.18, 0.65],
    [392.0, 0.13, 0.22, 0.6],
  ],
  eat: [
    [293.66, 0, 0.08, 0.48],
    [392.0, 0.11, 0.08, 0.52],
    [523.25, 0.22, 0.14, 0.56],
  ],
}

/**
 * Synthesized oceanic WebAudio cue controller backed by `window.localStorage`.
 * Off by default unless the user opts in via right-click or `M`.
 * Coordinates mute state and chime cooldown across open tabs.
 */
export function createChimeController(win, nowFn = () => Date.now()) {
  let audioContext = null
  let lastChimeAt = -Infinity
  let disposeUnlock = null
  const listeners = new Set()

  const readStorage = (key) => {
    try {
      return win.localStorage.getItem(key)
    } catch {
      return null
    }
  }

  const writeStorage = (key, value) => {
    try {
      win.localStorage.setItem(key, String(value))
    } catch {
      /* storage is optional */
    }
  }

  const notifyListeners = () => {
    const off = soundIsOff()
    for (const listener of listeners) {
      try {
        listener(off)
      } catch {
        /* ignore subscriber errors */
      }
    }
  }

  const soundIsOff = () => readStorage(SOUND_KEY) !== 'on'

  const rememberSound = (off) => {
    writeStorage(SOUND_KEY, off ? 'off' : 'on')
    notifyListeners()
  }

  const subscribeSound = (listener) => {
    listeners.add(listener)
    const onStorage = (event) => {
      if (!event || event.key === null || event.key === SOUND_KEY) notifyListeners()
    }
    const canListen = typeof win?.addEventListener === 'function'
    if (canListen) win.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      if (canListen && typeof win?.removeEventListener === 'function') {
        win.removeEventListener('storage', onStorage)
      }
    }
  }

  const ensureContext = () => {
    try {
      const Ctor = win.AudioContext || win.webkitAudioContext
      if (!Ctor) return null
      if (audioContext === null || audioContext.state === 'closed') {
        audioContext = new Ctor()
      }
      return audioContext
    } catch {
      return null
    }
  }

  /**
   * Ensure the AudioContext exists and attempt to resume it if suspended.
   * Returns a Promise resolving to `true` when the context is `running`.
   */
  const unlockAudio = () => {
    const ctx = ensureContext()
    if (ctx === null) return Promise.resolve(false)
    if (ctx.state === 'running') return Promise.resolve(true)
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      try {
        return Promise.resolve(ctx.resume())
          .then(() => ctx.state === 'running')
          .catch(() => false)
      } catch {
        return Promise.resolve(false)
      }
    }
    return Promise.resolve(false)
  }

  const playCueNow = (kind = 'done') => {
    if (soundIsOff()) return false
    const ctx = ensureContext()
    if (ctx === null || ctx.state !== 'running') return false
    try {
      const now = ctx.currentTime
      const master = ctx.createGain()
      master.gain.value = CHIME_GAIN
      master.connect(ctx.destination)

      if (kind === 'thud') {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(124, now)
        if (typeof osc.frequency.exponentialRampToValueAtTime === 'function') {
          osc.frequency.exponentialRampToValueAtTime(58, now + 0.16)
        }
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.exponentialRampToValueAtTime(0.95, now + 0.01)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2)
        osc.connect(gain)
        gain.connect(master)
        osc.onended = () => {
          try {
            master.disconnect()
          } catch {
            /* ignore */
          }
        }
        osc.start(now)
        osc.stop(now + 0.22)
        return true
      }

      if (kind === 'bwoomp') {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(146.83, now)
        if (typeof osc.frequency.exponentialRampToValueAtTime === 'function') {
          osc.frequency.exponentialRampToValueAtTime(104.65, now + 0.24)
        }
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.exponentialRampToValueAtTime(0.75, now + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28)
        osc.connect(gain)
        gain.connect(master)
        osc.onended = () => {
          try {
            master.disconnect()
          } catch {
            /* ignore */
          }
        }
        osc.start(now)
        osc.stop(now + 0.3)
        return true
      }

      if (kind === 'burp') {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(260, now)
        if (typeof osc.frequency.exponentialRampToValueAtTime === 'function') {
          osc.frequency.exponentialRampToValueAtTime(132, now + 0.16)
        }
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.exponentialRampToValueAtTime(0.5, now + 0.015)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19)
        osc.connect(gain)
        gain.connect(master)
        osc.onended = () => {
          try {
            master.disconnect()
          } catch {
            /* ignore */
          }
        }
        osc.start(now)
        osc.stop(now + 0.21)
        return true
      }

      if (kind === 'pet') {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(320, now)
        if (typeof osc.frequency.exponentialRampToValueAtTime === 'function') {
          osc.frequency.exponentialRampToValueAtTime(640, now + 0.085)
        }
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.exponentialRampToValueAtTime(0.28, now + 0.015)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095)
        osc.connect(gain)
        gain.connect(master)
        osc.onended = () => {
          try {
            master.disconnect()
          } catch {
            /* ignore */
          }
        }
        osc.start(now)
        osc.stop(now + 0.11)
        return true
      }

      const notes = CUE_NOTES[kind] || CUE_NOTES.done
      notes.forEach(([frequency, offset, decay, level], index) => {
        const start = now + offset
        const oscillator = ctx.createOscillator()
        const gain = ctx.createGain()
        oscillator.type = 'sine'
        oscillator.frequency.value = frequency
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(level, start + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + decay)
        oscillator.connect(gain)
        gain.connect(master)
        if (index === notes.length - 1) {
          oscillator.onended = () => {
            try {
              master.disconnect()
            } catch {
              /* ignore */
            }
          }
        }
        oscillator.start(start)
        oscillator.stop(start + decay + 0.04)
      })
      return true
    } catch {
      return false
    }
  }

  /**
   * Synchronous cue trigger when the context is already running.
   * Kicks off `unlockAudio()` if suspended; returns `true` only when notes played.
   */
  const chime = (kind = 'done') => {
    if (soundIsOff()) return false
    const ctx = ensureContext()
    if (ctx === null) return false
    if (ctx.state === 'suspended') {
      unlockAudio()
      return false
    }
    return playCueNow(kind)
  }

  /**
   * Async cue trigger that waits for `AudioContext.resume()` when newly unlocked.
   * Re-checks mute state and staleness after resume resolves.
   */
  const chimeAsync = (kind = 'done') => {
    if (soundIsOff()) return Promise.resolve(false)
    const startedAt = nowFn()
    return unlockAudio().then((ready) => {
      if (!ready || soundIsOff()) return false
      if (nowFn() - startedAt > RESUME_STALE_MS) return false
      return playCueNow(kind)
    })
  }

  const canRingAt = (now) => {
    if (now - lastChimeAt < CHIME_COOLDOWN_MS) return false
    const shared = Number(readStorage(CHIME_LEASE_KEY))
    if (Number.isFinite(shared) && shared > 0 && now - shared < CHIME_COOLDOWN_MS) return false
    return true
  }

  /** One chime at most every 1.2 s across all tabs; cooldown only updates when audio actually plays. */
  const ringChime = (kind = 'done') => {
    const now = nowFn()
    if (!canRingAt(now)) return false
    if (soundIsOff()) return false
    const played = chime(kind)
    if (played) {
      lastChimeAt = now
      writeStorage(CHIME_LEASE_KEY, now)
    }
    return played
  }

  /** Unlock suspended audio on the next user gesture after reload when sound is armed. */
  const attachUnlockListener = () => {
    if (disposeUnlock !== null) return disposeUnlock
    if (typeof win?.addEventListener !== 'function') return () => {}
    const onGesture = () => {
      if (!soundIsOff()) unlockAudio()
    }
    const opts = { once: true, passive: true }
    win.addEventListener('pointerdown', onGesture, opts)
    win.addEventListener('keydown', onGesture, opts)
    disposeUnlock = () => {
      if (typeof win?.removeEventListener === 'function') {
        win.removeEventListener('pointerdown', onGesture, opts)
        win.removeEventListener('keydown', onGesture, opts)
      }
      disposeUnlock = null
    }
    return disposeUnlock
  }

  const dispose = () => {
    if (disposeUnlock !== null) disposeUnlock()
    if (audioContext !== null) {
      const ctx = audioContext
      audioContext = null
      try {
        if (typeof ctx.close === 'function' && ctx.state !== 'closed') {
          Promise.resolve(ctx.close()).catch(() => {})
        }
      } catch {
        /* ignore close errors */
      }
    }
    listeners.clear()
  }

  return {
    soundIsOff,
    rememberSound,
    subscribeSound,
    unlockAudio,
    chime,
    chimeAsync,
    playCue: playCueNow,
    ringChime,
    attachUnlockListener,
    dispose,
  }
}
