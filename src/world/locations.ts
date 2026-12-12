import type { LocationId } from '../game/types'
import type { WorldConfig } from './WorldManager'

export interface Spawn {
  pos: [number, number, number]
  yaw: number
}

export interface LocationInfo {
  index: string
  name: string
  killY: number
  reverb: number
  spawns: Record<string, Spawn>
}

const PI = Math.PI

export const LOCATIONS: Record<LocationId, LocationInfo> = {
  bedroom: {
    index: '01',
    name: 'THE EMPTY BEDROOM',
    killY: -30,
    reverb: 0.15,
    spawns: {
      default: { pos: [0, 0, 0.8], yaw: 0 },
      fromHall: { pos: [1.8, 0, 2.5], yaw: 0 },
    },
  },
  hallway: {
    index: '02',
    name: 'ENDLESS HALLWAY',
    killY: -30,
    reverb: 0.5,
    spawns: {
      default: { pos: [0, 0, 1.6], yaw: 0 },
      end: { pos: [0, 0, -54.8], yaw: PI },
    },
  },
  islands: {
    index: '03',
    name: 'THE FLOATING ISLANDS',
    killY: -16,
    reverb: 0.12,
    spawns: {
      default: { pos: [0, 0, 3], yaw: 0 },
      far: { pos: [0, 2, -23], yaw: 0 },
    },
  },
  playground: {
    index: '04',
    name: 'THE FORGOTTEN PLAYGROUND',
    killY: -30,
    reverb: 0.22,
    spawns: { default: { pos: [0, 0, 12.8], yaw: 0 } },
  },
  pool: {
    index: '05',
    name: 'THE BLUE POOL',
    killY: -30,
    reverb: 0.9,
    spawns: { default: { pos: [-10.6, 0, 0], yaw: -PI / 2 } },
  },
  library: {
    index: '06',
    name: 'THE INFINITE LIBRARY',
    killY: -30,
    reverb: 0.65,
    spawns: { default: { pos: [0, 0, 8.4], yaw: 0 } },
  },
  redroom: {
    index: '07',
    name: 'THE RED ROOM',
    killY: -30,
    reverb: 0.4,
    spawns: { default: { pos: [0, 0, 4.6], yaw: 0 } },
  },
  exit: {
    index: '08',
    name: 'THE EXIT',
    killY: -30,
    reverb: 0.2,
    spawns: { default: { pos: [0, 0, 3.6], yaw: 0 } },
  },
}

/** Hallway side doors: index -> transform. Even = left wall, odd = right wall. */
export const HALL_DOOR_Z = [-4, -10, -16, -22]
export function hallDoorTransform(i: number) {
  const side = i % 2 === 0 ? -1 : 1
  const z = HALL_DOOR_Z[Math.floor(i / 2)]
  return { x: side * 1.5, z, rot: side < 0 ? PI / 2 : -PI / 2, side }
}

/** Name of the hallway spawn in front of the door that leads to `loc`. */
export function hallSpawnFor(world: WorldConfig, loc: LocationId) {
  const i = world.hallwayDoors.findIndex((d) => d.kind === 'location' && d.to === loc)
  return i >= 0 ? `door:${i}` : 'default'
}

export function getSpawn(loc: LocationId, name: string): Spawn {
  if (loc === 'hallway' && name.startsWith('door:')) {
    const t = hallDoorTransform(Number(name.slice(5)))
    return { pos: [t.side * 0.75, 0, t.z], yaw: t.side < 0 ? -PI / 2 : PI / 2 }
  }
  const info = LOCATIONS[loc]
  return info.spawns[name] ?? info.spawns.default
}
