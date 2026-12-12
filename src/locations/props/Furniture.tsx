import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { boxOn, useColliders } from '../../engine/physics'
import { tex } from '../shared/textures'

/** Simple procedural furniture pieces. */

export function Bed({ position, rotationY = 0, blanket = '#b8a0d0' }: { position: [number, number, number]; rotationY?: number; blanket?: string }) {
  const [x, y, z] = position
  const along = Math.abs(Math.sin(rotationY)) > 0.5
  const col = useMemo(() => [along ? boxOn(x, y, z, 2.1, 0.6, 1.4) : boxOn(x, y, z, 1.4, 0.6, 2.1)], [x, y, z, along])
  useColliders(col, [col])
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[1.4, 0.4, 2.1]} />
        <meshStandardMaterial color="#6a5060" />
      </mesh>
      <mesh position={[0, 0.48, 0.05]}>
        <boxGeometry args={[1.3, 0.18, 1.95]} />
        <meshStandardMaterial color="#efe8f0" />
      </mesh>
      <mesh position={[0, 0.6, 0.3]}>
        <boxGeometry args={[1.34, 0.08, 1.4]} />
        <meshStandardMaterial color={blanket} roughness={1} />
      </mesh>
      <mesh position={[0, 0.64, -0.75]}>
        <boxGeometry args={[0.9, 0.14, 0.38]} />
        <meshStandardMaterial color="#fbf6ff" />
      </mesh>
      <mesh position={[0, 0.6, -1.02]}>
        <boxGeometry args={[1.4, 1.2, 0.08]} />
        <meshStandardMaterial color="#5a4050" />
      </mesh>
    </group>
  )
}

export function Lamp({ position, color = '#ffd0a0', intensity = 3.5, distance = 7, shade = '#f0d8c0' }: { position: [number, number, number]; color?: string; intensity?: number; distance?: number; shade?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.03, 0.08, 0.3, 10]} />
        <meshStandardMaterial color="#6a5a50" />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.09, 0.16, 0.2, 14, 1, true]} />
        <meshStandardMaterial color={shade} emissive={color} emissiveIntensity={0.9} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 0.35, 0]} color={color} intensity={intensity} distance={distance} decay={2} />
    </group>
  )
}

export function Rug({ position, size = [2.4, 1.6] as [number, number], rotationY = 0 }: { position: [number, number, number]; size?: [number, number]; rotationY?: number }) {
  const map = useMemo(() => tex('rug'), [])
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, rotationY]}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={map} roughness={1} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
    </mesh>
  )
}

export function CeilingPanel({ position, size = [0.9, 0.5] as [number, number], color = '#fff6e0', intensity = 1.6, flicker = false }: { position: [number, number, number]; size?: [number, number]; color?: string; intensity?: number; flicker?: boolean }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(({ clock }) => {
    if (!flicker) return
    // a slow, soft dimming every few seconds instead of a strobe
    const t = clock.elapsedTime
    const dip = Math.pow(Math.max(0, Math.sin(t * 0.7)), 12)
    mat.current.emissiveIntensity = intensity * (1 - dip * 0.75)
  })
  return (
    <mesh position={position} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={size} />
      <meshStandardMaterial ref={mat} color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
    </mesh>
  )
}

/** Generic chair (collides). */
export function Chair({ position, rotationY = 0, color = '#7a6070' }: { position: [number, number, number]; rotationY?: number; color?: string }) {
  const col = useMemo(() => [boxOn(position[0], position[1], position[2], 0.5, 0.5, 0.5)], [position[0], position[1], position[2]])
  useColliders(col, [col])
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.45, 0.06, 0.45]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.75, -0.2]}>
        <boxGeometry args={[0.45, 0.55, 0.05]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {[
        [-0.19, -0.19],
        [0.19, -0.19],
        [-0.19, 0.19],
        [0.19, 0.19],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.22, lz]}>
          <boxGeometry args={[0.04, 0.44, 0.04]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
    </group>
  )
}

/** Table with collider. top height 0.75. */
export function Table({ position, size = [1.2, 0.7] as [number, number], color = '#7a6250' }: { position: [number, number, number]; size?: [number, number]; color?: string }) {
  const [w, d] = size
  const col = useMemo(() => [boxOn(position[0], position[1], position[2], w, 0.76, d)], [position[0], position[1], position[2], w, d])
  useColliders(col, [col])
  return (
    <group position={position}>
      <mesh position={[0, 0.73, 0]}>
        <boxGeometry args={[w, 0.05, d]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz], i) => (
        <mesh key={i} position={[(sx * (w - 0.08)) / 2, 0.36, (sz * (d - 0.08)) / 2]}>
          <boxGeometry args={[0.05, 0.72, 0.05]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
    </group>
  )
}
