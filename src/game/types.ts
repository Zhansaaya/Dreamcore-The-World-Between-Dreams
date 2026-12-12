export type LocationId =
  | 'bedroom'
  | 'hallway'
  | 'islands'
  | 'playground'
  | 'pool'
  | 'library'
  | 'redroom'
  | 'exit'

export type UIState = 'menu' | 'playing' | 'paused' | 'inventory' | 'reading' | 'ending'

export type Surface = 'carpet' | 'wood' | 'tile' | 'grass' | 'sand' | 'stone' | 'water'

export type EndingId = 'awakening' | 'loop' | 'sleep' | 'between'

export type ItemCategory = 'key' | 'fragment' | 'strange'

export interface Settings {
  master: number
  music: number
  ambience: number
  sfx: number
  sensitivity: number
  fov: number
  headBob: boolean
  vhs: boolean
  grain: boolean
  bloom: boolean
  chromatic: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  master: 0.8,
  music: 0.6,
  ambience: 0.75,
  sfx: 0.85,
  sensitivity: 1,
  fov: 72,
  headBob: true,
  vhs: true,
  grain: true,
  bloom: true,
  chromatic: true,
}
