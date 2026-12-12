import { useMemo, useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Interactable } from '../../systems/Interactable'
import { useGame } from '../../store/gameStore'
import { audio } from '../../systems/audio'
import { boxOn, useColliders } from '../../engine/physics'
import { textTexture } from './textures'

export interface DoorProps {
  id: string
  position: [number, number, number]
  rotationY?: number
  width?: number
  height?: number
  color?: string
  frameColor?: string
  glow?: string
  prompt?: string
  /** Return a message to keep the door locked, or null/undefined to open. */
  lockedCheck?: () => string | null | undefined
  onOpen: () => void
  freestanding?: boolean
  enabled?: boolean
  sign?: string
  emissive?: number
}

/**
 * A door. Doors are portals: opening one swings the leaf, shows the light
 * behind it and then hands over to the Scene Manager transition.
 */
export function Door({
  id,
  position,
  rotationY = 0,
  width = 1,
  height = 2.15,
  color = '#e8e0f0',
  frameColor = '#cfc4dc',
  glow = '#fff2e0',
  prompt = 'Open door',
  lockedCheck,
  onOpen,
  freestanding = false,
  enabled = true,
  sign,
  emissive = 0,
}: DoorProps) {
  const leaf = useRef<THREE.Group>(null!)
  const [open, setOpen] = useState(false)
  const shake = useRef(0)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  useFrame((_, dt) => {
    const target = open ? -1.35 : 0
    leaf.current.rotation.y += (target - leaf.current.rotation.y) * Math.min(1, dt * 5)
    if (shake.current > 0) {
      shake.current -= dt
      leaf.current.position.x = -width / 2 + Math.sin(shake.current * 90) * 0.012
    } else leaf.current.position.x = -width / 2
  })

  const interact = () => {
    if (open) return
    const msg = lockedCheck?.()
    if (msg) {
      audio.play('locked')
      shake.current = 0.35
      useGame.getState().showMessage(msg)
      return
    }
    audio.play('door')
    setOpen(true)
    useGame.getState().setFlag('door:' + id, 1)
    timers.current.push(window.setTimeout(onOpen, 560))
    // reset if we stay in the same location (loop doors)
    timers.current.push(window.setTimeout(() => setOpen(false), 2200))
  }

  const sinR = Math.abs(Math.sin(rotationY))
  const col = useMemo(() => {
    if (!freestanding) return null
    const [x, y, z] = position
    return [sinR > 0.5 ? boxOn(x, y, z, 0.3, height + 0.1, width + 0.3) : boxOn(x, y, z, width + 0.3, height + 0.1, 0.3)]
  }, [freestanding, position[0], position[1], position[2], width, height, sinR])
  useColliders(col, [col])

  const signTex = useMemo(
    () => (sign ? textTexture(sign, { w: 256, h: 96, font: 'bold 54px "Courier New", monospace', color: '#3a2a40', bg: '#d8ccb0' }) : null),
    [sign],
  )
  useEffect(() => () => signTex?.dispose(), [signTex])

  const frameMat = <meshStandardMaterial color={frameColor} roughness={0.7} />
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Interactable id={id} prompt={prompt} onInteract={interact} enabled={enabled && !open}>
        <mesh position={[-(width / 2 + 0.06), height / 2, 0.04]}>
          <boxGeometry args={[0.12, height + 0.12, 0.16]} />
          {frameMat}
        </mesh>
        <mesh position={[width / 2 + 0.06, height / 2, 0.04]}>
          <boxGeometry args={[0.12, height + 0.12, 0.16]} />
          {frameMat}
        </mesh>
        <mesh position={[0, height + 0.06, 0.04]}>
          <boxGeometry args={[width + 0.24, 0.12, 0.16]} />
          {frameMat}
        </mesh>
        <group ref={leaf} position={[-width / 2, 0, 0.03]}>
          <mesh position={[width / 2, height / 2, 0]}>
            <boxGeometry args={[width - 0.02, height - 0.02, 0.05]} />
            <meshStandardMaterial color={color} roughness={0.6} emissive={color} emissiveIntensity={emissive} />
          </mesh>
          {[0.32, 0.72].map((fy) => (
            <mesh key={fy} position={[width / 2, height * fy, 0.03]}>
              <boxGeometry args={[width * 0.66, height * 0.28, 0.015]} />
              <meshStandardMaterial color={color} roughness={0.45} emissive={color} emissiveIntensity={emissive * 0.8} />
            </mesh>
          ))}
          {[0.05, -0.05].map((zz) => (
            <mesh key={zz} position={[width - 0.12, height * 0.47, zz]}>
              <sphereGeometry args={[0.04, 12, 8]} />
              <meshStandardMaterial color="#c9b27a" metalness={0.8} roughness={0.3} />
            </mesh>
          ))}
        </group>
        <mesh position={[0, height / 2, -0.004]} visible={!freestanding || open}>
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial color={glow} toneMapped={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
        </mesh>
        {signTex && (
          <mesh position={[0, height + 0.3, 0.05]}>
            <planeGeometry args={[0.42, 0.16]} />
            <meshStandardMaterial map={signTex} />
          </mesh>
        )}
      </Interactable>
    </group>
  )
}
