import type { LocationId, Settings } from '../game/types'
import { DEFAULT_SETTINGS } from '../game/types'

/** Save System — everything persists in localStorage. */

const SAVE_KEY = 'dreamcore.save.v1'
const SETTINGS_KEY = 'dreamcore.settings.v1'
const PROFILE_KEY = 'dreamcore.profile.v1'

export interface SaveData {
  version: 1
  seed: number
  location: LocationId
  pos: [number, number, number]
  yaw: number
  pitch: number
  inventory: string[]
  notesRead: string[]
  memories: string[]
  flags: Record<string, number>
  visits: Record<string, number>
  playTime: number
  savedAt: number
}

/** Persists across dreams: what you have ever remembered. */
export interface Profile {
  memories: string[]
  notes: string[]
  endings: string[]
  dreams: number
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or disabled — the game keeps running */
  }
}

export function writeSave(d: SaveData) {
  write(SAVE_KEY, d)
}

export function readSave(): SaveData | null {
  const d = read<SaveData>(SAVE_KEY)
  if (!d || d.version !== 1 || typeof d.seed !== 'number') return null
  return d
}

export function hasSave() {
  return readSave() !== null
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY)
  } catch {
    /* ignore */
  }
}

export function loadSettings(): Settings {
  return { ...DEFAULT_SETTINGS, ...(read<Partial<Settings>>(SETTINGS_KEY) ?? {}) }
}

export function saveSettings(s: Settings) {
  write(SETTINGS_KEY, s)
}

export function loadProfile(): Profile {
  return { memories: [], notes: [], endings: [], dreams: 0, ...(read<Partial<Profile>>(PROFILE_KEY) ?? {}) }
}

export function updateProfile(fn: (p: Profile) => void) {
  const p = loadProfile()
  fn(p)
  write(PROFILE_KEY, p)
  return p
}

export function addToProfile(kind: 'memories' | 'notes' | 'endings', id: string) {
  updateProfile((p) => {
    if (!p[kind].includes(id)) p[kind].push(id)
  })
}
