export const EMPTY_STATUS = { running: false, pendingInteraction: false, completionUnread: false }

export const PHASE = {
  SLEEP: 'sleep',
  WAKE: 'wake',
  WORK: 'work',
  WAIT: 'wait',
  CHEER: 'cheer',
}

/** Copy for UI labels, tooltips, and status chips; keys stay stable across locale switches. */
export const EN = {
  label: 'DeepSeek Chan',
  pet: 'Pet DeepSeek Chan',
  'pet.tickle': 'Eek! I’m diving!',
  'sound.on': 'Sound on',
  'sound.off': 'Sound off',
  'sound.hint.on': 'Sound on (right-click or M to mute)',
  'sound.hint.off': 'Sound off (right-click or M to enable)',
  'outfit.hint': 'Shift+click: switch outfit',
  'outfit.label': 'Outfit: {outfit}',
  'outfit.auto': 'Auto',
  'outfit.navy': 'Navy',
  'outfit.abyss': 'Abyss',
  'outfit.ice': 'Ice',
  'outfit.sakura': 'Sakura',
  'unread.one': '1 unread turn',
  'unread.many': '{count} unread turns',
  'depth.unit': '−{meters} m',
  'depth.surfaced': 'Surfaced: −{meters} m',
  'depth.record': 'New record: −{meters} m',
  'rice.feed': 'Feed rice bowl to DeepSeek Chan!',
  'rice.nom': 'Nom nom nom! 🍚',
  'rice.bowl': 'Nom! ({count}/3) 🍚',
  'fat.on': 'Big fat fish! 🐟',
  'fat.burp': 'Excuse me! 🫧',
  'fat.off': 'All digested! 🫧',
}

export const FR = {
  label: 'DeepSeek Chan',
  pet: 'Caresser DeepSeek Chan',
  'pet.tickle': 'Aïe ! Je plonge !',
  'sound.on': 'Son activé',
  'sound.off': 'Son coupé',
  'sound.hint.on': 'Son activé (clic droit ou M pour couper)',
  'sound.hint.off': 'Son coupé (clic droit ou M pour activer)',
  'outfit.hint': 'Maj+clic : changer de tenue',
  'outfit.label': 'Tenue : {outfit}',
  'outfit.auto': 'Auto',
  'outfit.navy': 'Navy',
  'outfit.abyss': 'Abyss',
  'outfit.ice': 'Ice',
  'outfit.sakura': 'Sakura',
  'unread.one': '1 tour non lu',
  'unread.many': '{count} tours non lus',
  'depth.unit': '−{meters} m',
  'depth.surfaced': 'Remontée : −{meters} m',
  'depth.record': 'Record : −{meters} m',
  'rice.feed': 'Donner le bol de riz à DeepSeek Chan !',
  'rice.nom': 'Miam miam miam ! 🍚',
  'rice.bowl': 'Miam ! ({count}/3) 🍚',
  'fat.on': 'Gros poisson dodu ! 🐟',
  'fat.burp': 'Oups ! 🫧',
  'fat.off': 'Tout digéré ! 🫧',
}

// Keep in sync with the CSS timeline in src/styles.js.
export const WAKE_MS = 620
export const CHEER_MS = 2800
export const PET_MS = 720
export const EAT_MS = 1800
export const NOTICE_MS = 1800
export const PET_COMBO_WINDOW_MS = 1400
export const PET_BOND_MILESTONE = 50
export const DEPTH_DEEP_THRESHOLD = 45
export const DEPTH_CHIME_DEEP_THRESHOLD = 60
export const DEPTH_RICE_THRESHOLD = 100
export const DEPTH_RICE_REFILL_STEP = 30
export const RICE_FAT_COUNT = 3
export const FAT_MS = 15000
export const FAT_BURP_PETS = 3
export const DEPTH_STALL_THRESHOLD = 150
export const DEPTH_RECORD_MIN = 20
export const DEPTH_TICK_MS = 2000
export const DEPTH_MAX_METERS = 999
export const OUTFIT_STORAGE_KEY = 'deepseek-chan.outfit'
export const OUTFIT_STORAGE_LIMIT = 50
export const PET_STORAGE_KEY = 'deepseek-chan.pets'

// Navy is listed twice on purpose: variety is nice, but the character should
// mostly stay DeepSeek blue rather than turn green.
export const OUTFITS = ['navy', 'abyss', 'navy', 'ice', 'sakura']
export const OUTFIT_CYCLE = ['auto', 'navy', 'abyss', 'ice', 'sakura']

/** Interpolate `{name}` placeholders in a localized string template. */
export function formatMessage(template, params = null) {
  if (typeof template !== 'string' || params === null || params === undefined) return template
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : `{${key}}`,
  )
}

/** Turn a status snapshot into one session's record, with no surprises on absent data. */
export const statusOf = (map, sessionId) => {
  if (map === null || map === undefined || typeof map.get !== 'function') return EMPTY_STATUS
  const status = map.get(sessionId)
  return status === null || status === undefined ? EMPTY_STATUS : status
}

/** Same session, same outfit; usually distinct across tabs while favoring navy (40%). */
export function outfitOf(sessionId) {
  const text = String(sessionId === undefined || sessionId === null ? '' : sessionId)
  let hash = 0
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) % 100003
  }
  return OUTFITS[hash % OUTFITS.length]
}

/** Cycle manual outfit override: auto -> navy -> abyss -> ice -> sakura -> auto. */
export function nextOutfitOverride(current) {
  const index = OUTFIT_CYCLE.indexOf(current)
  return OUTFIT_CYCLE[(index + 1) % OUTFIT_CYCLE.length]
}

/** Resolve an active outfit from an optional manual override and session ID. */
export function resolveOutfit(sessionId, override) {
  return typeof override === 'string' && OUTFITS.includes(override) ? override : outfitOf(sessionId)
}

/** Pelagic depth zone for subtle bioluminescent lighting escalation. */
export function depthZoneOf(meters) {
  const m = Number.isFinite(meters) && meters > 0 ? meters : 0
  if (m >= 180) return 'abyss'
  if (m >= 90) return 'midnight'
  if (m >= 30) return 'twilight'
  return 'sunlit'
}

/** Soft cue when a single turn runs unusually long without awaiting user input. */
export const isStallDepth = (meters, waiting) =>
  Number.isFinite(meters) && meters >= DEPTH_STALL_THRESHOLD && waiting !== true

/** Local time-of-day lighting band computed without background timers. */
export function tideOf(date = new Date()) {
  const hour = typeof date?.getHours === 'function' ? date.getHours() : 12
  if (hour >= 5 && hour <= 8) return 'dawn'
  if (hour >= 9 && hour <= 17) return 'day'
  if (hour >= 18 && hour <= 20) return 'dusk'
  return 'night'
}

/** How many sessions are busy right now; kept for compatibility with external callers. */
export const selectRunningCount = (map) => {
  if (map === null || map === undefined || typeof map.values !== 'function') return 0
  let count = 0
  for (const status of map.values()) {
    if (status !== null && status !== undefined && status.running === true) count += 1
  }
  return count
}

/** Primitive sorted key of running session IDs (safe for useSyncExternalStore). */
export const selectRunningIdsKey = (map) => {
  if (map === null || map === undefined || typeof map.entries !== 'function') return ''
  const ids = []
  for (const [id, status] of map.entries()) {
    if (status !== null && status !== undefined && status.running === true) ids.push(String(id))
  }
  ids.sort()
  return ids.join('\u0000')
}

/** Primitive sorted key of sessions awaiting interaction (safe for useSyncExternalStore). */
export const selectWaitingIdsKey = (map) => {
  if (map === null || map === undefined || typeof map.entries !== 'function') return ''
  const ids = []
  for (const [id, status] of map.entries()) {
    if (status !== null && status !== undefined && Boolean(status.pendingInteraction)) {
      ids.push(String(id))
    }
  }
  ids.sort()
  return ids.join('\u0000')
}

/** IDs present in `prevKey` that are no longer present in `nextKey`. */
export function diffEndedIds(prevKey, nextKey) {
  if (!prevKey) return []
  const prev = prevKey.split('\u0000')
  if (!nextKey) return prev
  const nextSet = new Set(nextKey.split('\u0000'))
  return prev.filter((id) => !nextSet.has(id))
}

/** IDs newly added in `nextKey` compared to `prevKey`. */
export function diffStartedIds(prevKey, nextKey) {
  if (!nextKey) return []
  const next = nextKey.split('\u0000')
  if (!prevKey) return next
  const prevSet = new Set(prevKey.split('\u0000'))
  return next.filter((id) => !prevSet.has(id))
}

/** Count background sessions with `completionUnread === true`. */
export const selectOtherUnreadCount = (map, currentSessionId) => {
  if (map === null || map === undefined || typeof map.entries !== 'function') return 0
  let count = 0
  for (const [id, status] of map.entries()) {
    if (id === currentSessionId) continue
    if (status !== null && status !== undefined && status.completionUnread === true) count += 1
  }
  return count
}

/** Fill percentage for the depth gauge bar (90 m base, minimum visible sliver). */
export const depthFillPercent = (meters) => {
  const safe = Number.isFinite(meters) && meters > 0 ? meters : 0
  return Math.max(7, Math.min(100, Math.round((safe / 90) * 100)))
}
