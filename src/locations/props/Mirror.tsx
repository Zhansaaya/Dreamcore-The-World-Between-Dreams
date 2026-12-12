import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { Interactable } from '../../systems/Interactable'
import { useGame } from '../../store/gameStore'
import { player, forward2D } from '../../engine/playerState'

interface Props {
  id: string
  position: [number, number, number]
  rotationY?: number
  width?: number
  height?: number
  prompt?: string
  onInteract?: () => void
}

const LINES = [
  'Your reflection was a second late.',
  'For a moment, the room in the mirror had a second door.',
  "Your reflection blinks. You didn't.",
  'The mirror shows the room exactly as it is. That feels wrong somehow.',
]

/**
 * A real reflective mirror. While you stare at it, there is a small chance
 * someone stands right behind you — visible only in the reflection.
 */
export function Mirror({ id, position, rotationY = 0, width = 0.9, height = 1.7, prompt = 'Look into the mirror', onInteract }: Props) {
  const reflector = useMemo(() => {
    const r = new Reflector(new THREE.PlaneGeometry(width, height), {
      clipBias: 0.003,
      textureWidth: 512,
      textureHeight: Math.round((512 * height) / width),
      color: new THREE.Color('#b8b4c8'),
    })
    return r
  }, [width, height])
  useEffect(
    () => () => {
      reflector.getRenderTarget().dispose()
      reflector.geometry.dispose()
      ;(reflector.material as THREE.Material).dispose()
    },
    [reflector],
  )

  const ghost = useRef<THREE.Group>(null!)
  const ghostState = useRef({ wasFocused: false, show: false })
  useFrame(() => {
    const st = useGame.getState()
    const focused = st.focused === id
    const gs = ghostState.current
    if (focused && !gs.wasFocused) gs.show = Math.random() < 0.35
    gs.wasFocused = focused
    const g = ghost.current
    if (focused && gs.show) {
      const f = forward2D()
      // world -> local of the mirror group parent is identity at the scene root
      g.position.set(player.pos.x - f.x * 0.9, player.pos.y, player.pos.z - f.z * 0.9)
      g.rotation.y = player.yaw
      g.visible = true
    } else g.visible = false
  })

  const interact = () => {
    const st = useGame.getState()
    st.addMemory('m_mirror')
    if (onInteract) onInteract()
    else st.showMessage(LINES[Math.floor(Math.random() * LINES.length)])
  }

  return (
    <>
      <group position={position} rotation={[0, rotationY, 0]}>
        <Interactable id={id} prompt={prompt} onInteract={interact}>
          <mesh position={[0, height / 2 + 0.2, -0.03]}>
            <boxGeometry args={[width + 0.14, height + 0.14, 0.05]} />
            <meshStandardMaterial color="#6a5a70" roughness={0.5} />
          </mesh>
          <primitive object={reflector} position={[0, height / 2 + 0.2, 0]} />
        </Interactable>
      </group>
      {/* the one who stands behind you (world space) */}
      <group ref={ghost} visible={false}>
        <mesh position={[0, 0.85, 0]}>
          <capsuleGeometry args={[0.22, 1.1, 4, 10]} />
          <meshStandardMaterial color="#0a0612" roughness={1} />
        </mesh>
        <mesh position={[0, 1.78, 0]}>
          <sphereGeometry args={[0.17, 12, 10]} />
          <meshStandardMaterial color="#0a0612" roughness={1} />
        </mesh>
      </group>
    </>
  )
}
