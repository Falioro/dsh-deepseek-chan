export const SOUND_KEY = 'deepseek-chan.sound'

/**
 * Two soft sine notes. Level in dBFS at the peak, so tuning is one number:
 * 0.045 was -26.9 dB, then +3 dB, then +8 dB -> about -16 dB.
 */
export const CHIME_DB = -16
export const CHIME_GAIN = 10 ** (CHIME_DB / 20)
export const CHIME_COOLDOWN_MS = 1200

/**
 * Synthesized turn-end chime controller backed by `window.localStorage` and
 * WebAudio. Off by default unless the user opts in via right-click.
 */
export function createChimeController(win, nowFn = () => Date.now()) {
  let audioContext = null
  let lastChimeAt = 0

  const soundIsOff = () => {
    try {
      return win.localStorage.getItem(SOUND_KEY) !== 'on'
    } catch {
      return true
    }
  }

  const rememberSound = (off) => {
    try {
      win.localStorage.setItem(SOUND_KEY, off ? 'off' : 'on')
    } catch {
      /* storage is optional */
    }
  }

  // A browser only lets audio start after a gesture, so the first interaction
  // creates the context; Electron usually allows it straight away.
  const unlockAudio = () => {
    try {
      const Ctor = win.AudioContext || win.webkitAudioContext
      if (!Ctor) return
      if (audioContext === null) audioContext = new Ctor()
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {})
    } catch {
      /* audio is a nicety */
    }
  }

  const chime = () => {
    if (soundIsOff()) return false
    unlockAudio()
    if (audioContext === null || audioContext.state !== 'running') return false
    try {
      const now = audioContext.currentTime
      const master = audioContext.createGain()
      master.gain.value = CHIME_GAIN
      master.connect(audioContext.destination)
      const notes = [
        [784, 0],
        [1046.5, 0.1],
      ]
      for (const [frequency, offset] of notes) {
        const start = now + offset
        const oscillator = audioContext.createOscillator()
        const gain = audioContext.createGain()
        oscillator.type = 'sine'
        oscillator.frequency.value = frequency
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(1, start + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32)
        oscillator.connect(gain)
        gain.connect(master)
        oscillator.start(start)
        oscillator.stop(start + 0.36)
      }
      return true
    } catch {
      /* audio is a nicety */
      return false
    }
  }

  /** One chime at most every 1.2 s, whichever session finished. */
  const ringChime = () => {
    const now = nowFn()
    if (now - lastChimeAt < CHIME_COOLDOWN_MS) return false
    lastChimeAt = now
    return chime()
  }

  return { soundIsOff, rememberSound, unlockAudio, chime, ringChime }
}
