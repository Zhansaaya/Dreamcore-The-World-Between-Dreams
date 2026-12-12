import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Interactable } from '../../systems/Interactable'
import { useGame } from '../../store/gameStore'
import { ITEMS } from '../../game/story'
import { tex } from './textures'

interface Props {
  itemId: string
  position: [number, number, number]
  prompt?: string
  onPick?: () => void
}

const COLORS = { fragment: '#cdb8ff', key: '#e0b070', strange: '#ffb8d8' }

/** A collectible item that floats, glows and disappears once taken. */
export function Pickup({ itemId, position, prompt, onPick }: Props) {
  const has = useGame((s) => s.inventory.includes(itemId))
  const ref = useRef<THREE.Group>(null)
  const item = ITEMS[itemId]
  const glow = useMemo(() => tex('glow'), [])
  const phase = useMemo(() => Math.random() * 10, [])
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime + phase
    ref.current.rotation.y = t * 1.1
    ref.current.position.y = 0.25 + Math.sin(t * 1.8) * 0.06
  })
  if (has || !item) return null
  const col = COLORS[item.category]
  return (
    <Interactable
      id={'item:' + itemId}
      prompt={prompt ?? `Take ${item.name}`}
      position={position}
      onInteract={() => {
        useGame.getState().addItem(itemId)
        onPick?.()
      }}
    >
      <group ref={ref}>
        {item.category === 'fragment' && (
          <mesh>
            <octahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={2.2} roughness={0.2} flatShading />
          </mesh>
        )}
        {item.category === 'key' && (
          <group rotation={[0, 0, Math.PI / 2]}>
            <mesh position={[0, 0.1, 0]}>
              <torusGeometry args={[0.06, 0.018, 8, 16]} />
              <meshStandardMaterial color={col} metalness={0.7} roughness={0.5} emissive={col} emissiveIntensity={0.5} />
            </mesh>
            <mesh position={[0, -0.04, 0]}>
              <boxGeometry args={[0.025, 0.2, 0.02]} />
              <meshStandardMaterial color={col} metalness={0.7} roughness={0.5} emissive={col} emissiveIntensity={0.5} />
            </mesh>
            <mesh position={[0.03, -0.12, 0]}>
              <boxGeometry args={[0.05, 0.025, 0.02]} />
              <meshStandardMaterial color={col} metalness={0.7} roughness={0.5} />
            </mesh>
          </group>
        )}
        {item.category === 'strange' && (
          <mesh>
            <icosahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.4} roughness={0.3} flatShading />
          </mesh>
        )}
        <sprite scale={[0.8, 0.8, 1]}>
          <spriteMaterial map={glow} color={col} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.55} />
        </sprite>
      </group>
    </Interactable>
  )
}
