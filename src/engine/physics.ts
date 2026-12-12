import { useEffect } from 'react'
import type { Surface } from '../game/types'

/**
 * Tiny custom physics: axis-aligned wall boxes + walkable floor rectangles.
 * Locations register their geometry on mount and remove it on unmount,
 * so switching locations automatically swaps the collision world.
 */

export interface Box {
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
}

export interface Floor {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
  y: number
  surface: Surface
}

let nextId = 1
const colliders = new Map<number, Box>()
const floors = new Map<number, Floor>()

export function box(cx: number, cy: number, cz: number, w: number, h: number, d: number): Box {
  return { minX: cx - w / 2, maxX: cx + w / 2, minY: cy - h / 2, maxY: cy + h / 2, minZ: cz - d / 2, maxZ: cz + d / 2 }
}

/** Box resting on y (bottom at y). */
export function boxOn(cx: number, y: number, cz: number, w: number, h: number, d: number): Box {
  return box(cx, y + h / 2, cz, w, h, d)
}

export function floorRect(cx: number, cz: number, w: number, d: number, y: number, surface: Surface = 'stone'): Floor {
  return { minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, y, surface }
}

export function useColliders(list: Box[] | null, deps: unknown[]) {
  useEffect(() => {
    if (!list || list.length === 0) return
    const ids = list.map((b) => {
      const id = nextId++
      colliders.set(id, b)
      return id
    })
    return () => ids.forEach((i) => colliders.delete(i))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export function useFloors(list: Floor[] | null, deps: unknown[]) {
  useEffect(() => {
    if (!list || list.length === 0) return
    const ids = list.map((f) => {
      const id = nextId++
      floors.set(id, f)
      return id
    })
    return () => ids.forEach((i) => floors.delete(i))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/** Highest floor under (x,z) that is not above feetY + step. */
export function getGround(x: number, z: number, feetY: number, step = 0.42): Floor | null {
  let best: Floor | null = null
  for (const f of floors.values()) {
    if (x < f.minX || x > f.maxX || z < f.minZ || z > f.maxZ) continue
    if (f.y > feetY + step) continue
    if (!best || f.y > best.y) best = f
  }
  return best
}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)

/** Push a vertical cylinder (feet at pos.y) out of every wall box. */
export function resolveCollisions(pos: { x: number; y: number; z: number }, radius: number, height: number) {
  for (let iter = 0; iter < 3; iter++) {
    let touched = false
    for (const b of colliders.values()) {
      if (pos.y >= b.maxY - 0.05 || pos.y + height <= b.minY) continue
      const cx = clamp(pos.x, b.minX, b.maxX)
      const cz = clamp(pos.z, b.minZ, b.maxZ)
      const dx = pos.x - cx
      const dz = pos.z - cz
      const d2 = dx * dx + dz * dz
      if (d2 >= radius * radius) continue
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2)
        const push = radius - d
        pos.x += (dx / d) * push
        pos.z += (dz / d) * push
      } else {
        const l = pos.x - b.minX
        const r = b.maxX - pos.x
        const f = pos.z - b.minZ
        const k = b.maxZ - pos.z
        const m = Math.min(l, r, f, k)
        if (m === l) pos.x = b.minX - radius
        else if (m === r) pos.x = b.maxX + radius
        else if (m === f) pos.z = b.minZ - radius
        else pos.z = b.maxZ + radius
      }
      touched = true
    }
    if (!touched) break
  }
}
