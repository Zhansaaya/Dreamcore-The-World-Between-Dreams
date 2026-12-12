import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { Interactable } from '../../systems/Interactable'
import { useGame } from '../../store/gameStore'
import { audio } from '../../systems/audio'

const VOICE_LINES = [
  '"...can you hear us? ...still dreaming..."',
  '"...squeeze my hand if you can hear me..."',
  '"...it\'s been a long time... come back..."',
  '"...we\'re right here. We never left..."',
]

/** A radio on the floor that plays quiet messages through the static. */
export function Radio({ position, rotationY = 0, fragment }: { position: [number, number, number]; rotationY?: number; fragment?: string }) {
  const light = useRef<THREE.MeshStandardMaterial>(null!)
  const playing = useRef(0)
  useFrame((_, dt) => {
    playing.current = Math.max(0, playing.current - dt)
    light.current.emissiveIntensity = playing.current > 0 ? 1.5 + Math.random() : 0.3
  })
  const interact = () => {
    const st = useGame.getState()
    audio.play('radio')
    playing.current = 3.5
    const n = st.incFlag('radioUses')
    st.showMessage(VOICE_LINES[(n - 1) % VOICE_LINES.length], 4500)
    st.addMemory('m_radio')
    if (fragment && !st.hasItem(fragment)) window.setTimeout(() => useGame.getState().addItem(fragment), 3600)
  }
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Interactable id="radio" prompt="Turn the dial" onInteract={interact}>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.5, 0.3, 0.18]} />
          <meshStandardMaterial color="#8a6a5a" roughness={0.7} />
        </mesh>
        <mesh position={[-0.1, 0.15, 0.092]}>
          <circleGeometry args={[0.09, 20]} />
          <meshStandardMaterial color="#3a2a2a" />
        </mesh>
        <mesh position={[0.14, 0.18, 0.092]}>
          <planeGeometry args={[0.14, 0.06]} />
          <meshStandardMaterial ref={light} color="#ffcc88" emissive="#ffaa55" emissiveIntensity={0.3} />
        </mesh>
        <mesh position={[0.18, 0.4, 0]} rotation={[0, 0, -0.4]}>
          <cylinderGeometry args={[0.005, 0.005, 0.35]} />
          <meshStandardMaterial color="#aaa" metalness={0.9} />
        </mesh>
      </Interactable>
    </group>
  )
}
