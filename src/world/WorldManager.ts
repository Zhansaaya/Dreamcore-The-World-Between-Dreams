import { RNG } from './rng'
import type { LocationId } from '../game/types'
import { NOTES } from '../game/story'

/**
 * World Manager — procedural variation built from hand-made modules.
 * The architecture of every location is fixed (so the dream is always
 * completable); the seed only shuffles what is behind doors, where items
 * lie, which note texts appear and how each place is lit.
 */

export type HallDoorRole =
  | { kind: 'location'; to: LocationId }
  | { kind: 'loop' }
  | { kind: 'locked'; line: string }
  | { kind: 'bedroom' }

export interface WorldConfig {
  seed: number
  tints: Record<LocationId, string>
  hallwayDoors: HallDoorRole[]
  hallwayNoteDoor: number
  keySpot: number
  poolFragmentSpot: number
  islandsFragmentSpot: number
  libSecret: number
  libNoteSpots: number[]
  noteVariant: Record<string, number>
  doorColors: string[]
  toySeed: number
  skyShift: number
  roomNumbers: number[]
}

const TINTS: Record<LocationId, string[]> = {
  bedroom: ['#b9a8ff', '#ffc2d9', '#a8c8ff'],
  hallway: ['#ffe7b8', '#e0c8ff', '#c8f0ff'],
  islands: ['#ffd0f0', '#d8c8ff', '#c0e0ff'],
  playground: ['#ff9fd0', '#c79bff', '#9fc8ff'],
  pool: ['#9fe8ff', '#b8d8ff', '#c8fff0'],
  library: ['#ffcf8f', '#d0a0ff', '#ffb0a0'],
  redroom: ['#ff3040', '#ff2060', '#ff5030'],
  exit: ['#fff1d6', '#ffe8e8', '#f0f0ff'],
}

const LOCKED_LINES = [
  "It won't open. Not from this side.",
  'Someone is holding the handle on the other side.',
  'The door is painted onto the wall.',
  'You hear breathing behind it. It stops when you listen.',
  'The handle is warm, as if someone just let go.',
]

const DOOR_COLORS = ['#e8dcf4', '#d9c3e8', '#c8d8f0', '#f0d8e0', '#e6e0cc', '#cfc8e8', '#e8c8d8', '#d0e4e8']

export function generateWorld(seed: number): WorldConfig {
  const r = new RNG(seed)
  const tints = {} as Record<LocationId, string>
  ;(Object.keys(TINTS) as LocationId[]).forEach((k) => (tints[k] = r.pick(TINTS[k])))

  const lockedA = r.pick(LOCKED_LINES)
  let lockedB = r.pick(LOCKED_LINES)
  if (lockedB === lockedA) lockedB = LOCKED_LINES[(LOCKED_LINES.indexOf(lockedA) + 1) % LOCKED_LINES.length]

  // Every required location is always present: the world stays completable.
  const hallwayDoors = r.shuffle<HallDoorRole>([
    { kind: 'location', to: 'playground' },
    { kind: 'location', to: 'library' },
    { kind: 'location', to: 'pool' },
    { kind: 'loop' },
    { kind: 'loop' },
    { kind: 'locked', line: lockedA },
    { kind: 'locked', line: lockedB },
    { kind: 'bedroom' },
  ])

  const noteVariant: Record<string, number> = {}
  for (const n of NOTES) noteVariant[n.id] = r.int(0, n.variants.length - 1)

  return {
    seed,
    tints,
    hallwayDoors,
    hallwayNoteDoor: r.int(0, 7),
    keySpot: r.int(0, 3),
    poolFragmentSpot: r.int(0, 2),
    islandsFragmentSpot: r.int(0, 2),
    libSecret: r.int(0, 2),
    libNoteSpots: r.shuffle([0, 1, 2, 3, 4]).slice(0, 3),
    noteVariant,
    doorColors: r.shuffle(DOOR_COLORS),
    toySeed: r.int(1, 999999),
    skyShift: r.range(-1, 1),
    roomNumbers: Array.from({ length: 8 }, () => r.int(100, 999)),
  }
}
