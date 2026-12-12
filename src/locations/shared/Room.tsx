import { useMemo } from 'react'
import * as THREE from 'three'
import { tex, type TexKey } from './textures'
import { boxOn, floorRect, useColliders, useFloors, type Box, type Floor } from '../../engine/physics'
import type { Surface } from '../../game/types'

export interface SurfaceSpec {
  tex?: TexKey
  color?: string
  scale?: number
  emissive?: string
  emissiveIntensity?: number
  roughness?: number
  metalness?: number
  side?: THREE.Side
}

export function SurfMat({ spec, rx = 1, ry = 1 }: { spec: SurfaceSpec; rx?: number; ry?: number }) {
  const map = useMemo(() => (spec.tex ? tex(spec.tex, rx, ry) : null), [spec.tex, rx, ry])
  return (
    <meshStandardMaterial
      map={map}
      color={spec.color ?? '#ffffff'}
      roughness={spec.roughness ?? 0.9}
      metalness={spec.metalness ?? 0}
      emissive={spec.emissive ?? '#000000'}
      emissiveIntensity={spec.emissiveIntensity ?? 0}
      side={spec.side ?? THREE.FrontSide}
    />
  )
}

export interface Hole {
  at: number
  width: number
  bottom: number
  top: number
  passable?: boolean
}

interface WallProps {
  axis: 'x' | 'z'
  fixed: number
  from: number
  to: number
  y0?: number
  height: number
  thickness?: number
  spec: SurfaceSpec
  holes?: Hole[]
  collide?: boolean
}

/** Axis-aligned wall with optional window/door holes and matching colliders. */
export function Wall({ axis, fixed, from, to, y0 = 0, height, thickness = 0.2, spec, holes = [], collide = true }: WallProps) {
  const a0 = Math.min(from, to)
  const a1 = Math.max(from, to)
  const pieces = useMemo(() => {
    const out: { a: number; b: number; yb: number; yt: number }[] = []
    const hs = [...holes].sort((p, q) => p.at - q.at)
    let cur = a0
    for (const h of hs) {
      const l = h.at - h.width / 2
      const r = h.at + h.width / 2
      if (l > cur) out.push({ a: cur, b: l, yb: 0, yt: height })
      if (h.bottom > 0) out.push({ a: l, b: r, yb: 0, yt: h.bottom })
      if (h.top < height) out.push({ a: l, b: r, yb: h.top, yt: height })
      cur = r
    }
    if (cur < a1) out.push({ a: cur, b: a1, yb: 0, yt: height })
    return out
  }, [a0, a1, height, JSON.stringify(holes)])

  const colliders = useMemo(() => {
    if (!collide) return null
    const list: Box[] = []
    const passable = holes.filter((h) => h.passable).sort((p, q) => p.at - q.at)
    let cur = a0
    const push = (a: number, b: number) => {
      if (b - a < 0.01) return
      const c = (a + b) / 2
      const len = b - a
      list.push(axis === 'x' ? boxOn(c, y0, fixed, len, height, thickness) : boxOn(fixed, y0, c, thickness, height, len))
    }
    for (const h of passable) {
      push(cur, h.at - h.width / 2)
      cur = h.at + h.width / 2
    }
    push(cur, a1)
    return list
  }, [axis, fixed, a0, a1, y0, height, thickness, collide, JSON.stringify(holes)])
  useColliders(colliders, [colliders])

  const s = spec.scale ?? 2
  return (
    <group>
      {pieces.map((p, i) => {
        const len = p.b - p.a
        const h = p.yt - p.yb
        const c = (p.a + p.b) / 2
        const y = y0 + (p.yb + p.yt) / 2
        const pos: [number, number, number] = axis === 'x' ? [c, y, fixed] : [fixed, y, c]
        const size: [number, number, number] = axis === 'x' ? [len, h, thickness] : [thickness, h, len]
        return (
          <mesh key={i} position={pos}>
            <boxGeometry args={size} />
            <SurfMat spec={spec} rx={Math.max(0.05, len / s)} ry={Math.max(0.05, h / s)} />
          </mesh>
        )
      })}
    </group>
  )
}

interface FloorPlaneProps {
  x0: number
  x1: number
  z0: number
  z1: number
  y?: number
  spec: SurfaceSpec
  surface?: Surface
  walkable?: boolean
}

export function FloorPlane({ x0, x1, z0, z1, y = 0, spec, surface = 'stone', walkable = true }: FloorPlaneProps) {
  const w = x1 - x0
  const d = z1 - z0
  const floors = useMemo<Floor[] | null>(
    () => (walkable ? [floorRect((x0 + x1) / 2, (z0 + z1) / 2, w, d, y, surface)] : null),
    [x0, x1, z0, z1, y, surface, walkable],
  )
  useFloors(floors, [floors])
  const s = spec.scale ?? 2
  return (
    <mesh position={[(x0 + x1) / 2, y, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[w, d]} />
      <SurfMat spec={spec} rx={w / s} ry={d / s} />
    </mesh>
  )
}

interface RoomProps {
  x0: number
  x1: number
  z0: number
  z1: number
  height: number
  floorY?: number
  floor: SurfaceSpec
  wall: SurfaceSpec
  ceiling?: SurfaceSpec | null
  surface?: Surface
  thickness?: number
  walls?: { n?: boolean; s?: boolean; e?: boolean; w?: boolean }
  holes?: { n?: Hole[]; s?: Hole[]; e?: Hole[]; w?: Hole[] }
  noFloor?: boolean
}

/** A box room: floor (walkable), ceiling and four walls (n = -Z, s = +Z, w = -X, e = +X). */
export function Room({
  x0,
  x1,
  z0,
  z1,
  height,
  floorY = 0,
  floor,
  wall,
  ceiling,
  surface = 'stone',
  thickness = 0.2,
  walls = {},
  holes = {},
  noFloor,
}: RoomProps) {
  const t = thickness
  const w = { n: true, s: true, e: true, w: true, ...walls }
  return (
    <group>
      {!noFloor && <FloorPlane x0={x0} x1={x1} z0={z0} z1={z1} y={floorY} spec={floor} surface={surface} />}
      {ceiling !== null && (
        <mesh position={[(x0 + x1) / 2, floorY + height, (z0 + z1) / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[x1 - x0, z1 - z0]} />
          <SurfMat spec={ceiling ?? { color: '#d8d0e0' }} rx={(x1 - x0) / (ceiling?.scale ?? 2)} ry={(z1 - z0) / (ceiling?.scale ?? 2)} />
        </mesh>
      )}
      {w.n && <Wall axis="x" fixed={z0 - t / 2} from={x0 - t} to={x1 + t} y0={floorY} height={height} thickness={t} spec={wall} holes={holes.n} />}
      {w.s && <Wall axis="x" fixed={z1 + t / 2} from={x0 - t} to={x1 + t} y0={floorY} height={height} thickness={t} spec={wall} holes={holes.s} />}
      {w.w && <Wall axis="z" fixed={x0 - t / 2} from={z0} to={z1} y0={floorY} height={height} thickness={t} spec={wall} holes={holes.w} />}
      {w.e && <Wall axis="z" fixed={x1 + t / 2} from={z0} to={z1} y0={floorY} height={height} thickness={t} spec={wall} holes={holes.e} />}
    </group>
  )
}

interface BlockProps {
  position: [number, number, number] // bottom-centre
  size: [number, number, number]
  spec?: SurfaceSpec
  color?: string
  collide?: boolean
  walkableTop?: Surface | null
  rotationY?: number
  castGlow?: boolean
}

/** Solid furniture/architecture block standing on position[1]. */
export function Block({ position, size, spec, color, collide = true, walkableTop = null }: BlockProps) {
  const [x, y, z] = position
  const [w, h, d] = size
  const col = useMemo(() => (collide ? [boxOn(x, y, z, w, h, d)] : null), [x, y, z, w, h, d, collide])
  useColliders(col, [col])
  const fl = useMemo(() => (walkableTop ? [floorRect(x, z, w, d, y + h, walkableTop)] : null), [x, y, z, w, h, d, walkableTop])
  useFloors(fl, [fl])
  const sp = spec ?? { color: color ?? '#cccccc' }
  const s = sp.scale ?? 1
  return (
    <mesh position={[x, y + h / 2, z]}>
      <boxGeometry args={[w, h, d]} />
      <SurfMat spec={sp} rx={Math.max(w, d) / s} ry={h / s} />
    </mesh>
  )
}
