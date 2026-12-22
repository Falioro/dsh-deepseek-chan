export const EMPTY_STATUS = { running: false, pendingInteraction: false }

export const PHASE = {
  SLEEP: 'sleep',
  WAKE: 'wake',
  WORK: 'work',
  WAIT: 'wait',
  CHEER: 'cheer',
}

/** Copy for the click reaction; keys are stable so a locale switch re-translates. */
export const EN = {
  label: 'DeepSeek Chan',
  pet: 'Pet DeepSeek Chan',
  'sound.on': 'Sound on',
  'sound.off': 'Sound off',
}

export const FR = {
  label: 'DeepSeek Chan',
  pet: 'Caresser DeepSeek Chan',
  'sound.on': 'Son activé',
  'sound.off': 'Son coupé',
}

// Keep in sync with the CSS timeline below.
export const WAKE_MS = 620
export const CHEER_MS = 2900
export const PET_MS = 720
export const NOTICE_MS = 1800

export const HEADBAND_SCALLOPS = [
  [35.6, 37.6],
  [40.1, 29.3],
  [47.0, 23.2],
  [55.5, 19.9],
  [64.5, 19.9],
  [73.0, 23.2],
  [79.9, 29.3],
  [84.4, 37.6],
]

export const HEM_SCALLOPS = [34, 41.4, 48.8, 56.2, 63.6, 71, 78.4, 85.8]
export const APRON_SCALLOPS = [49, 54.5, 60, 65.5, 71]

// Navy is listed twice on purpose: variety is nice, but the character should
// mostly stay DeepSeek blue rather than turn green.
export const OUTFITS = ['navy', 'abyss', 'navy', 'ice', 'sakura']

/** Turn a status snapshot into one session's record, with no surprises on absent data. */
export const statusOf = (map, sessionId) => {
  if (map === null || map === undefined || typeof map.get !== 'function') return EMPTY_STATUS
  const status = map.get(sessionId)
  return status === null || status === undefined ? EMPTY_STATUS : status
}

/** Same session, same outfit; a different one per session, so tabs differ. */
export function outfitOf(sessionId) {
  const text = String(sessionId === undefined || sessionId === null ? '' : sessionId)
  let hash = 0
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) % 100003
  }
  return OUTFITS[hash % OUTFITS.length]
}

/** How many sessions are busy right now; a decrease means a turn just ended. */
export const selectRunningCount = (map) => {
  if (map === null || map === undefined || typeof map.values !== 'function') return 0
  let count = 0
  for (const status of map.values()) {
    if (status !== null && status !== undefined && status.running === true) count += 1
  }
  return count
}

/** Fill percentage for the depth gauge bar (90 m base, minimum visible sliver). */
export const depthFillPercent = (meters) => Math.max(7, Math.min(100, Math.round((meters / 90) * 100)))
