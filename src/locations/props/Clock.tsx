import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Interactable } from '../../systems/Interactable'
import { useGame } from '../../store/gameStore'
import { audio } from '../../systems/audio'
import { makeCanvasTexture } from '../shared/textures'

/** A wall clock with no hands. Looking closely makes them grow back — and run backwards. */
export function Clock({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  const active = useGame((s) => !!s.flags.clockActive)
  const face = useMemo(
    () =>
      makeCanvasTexture(256, 256, (c, w, h) => {
        c.fillStyle = '#f2ead8'
        c.beginPath()
        c.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = '#3a3040'
        c.font = '28px Georgia, serif'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        for (let i = 1; i <= 12; i++) {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2
          c.fillText(String(13 - i), w / 2 + Math.cos(a) * 96, h / 2 + Math.sin(a) * 96) // numbers reversed
        }
      }),
    [],
  )
  useEffect(() => () => face.dispose(), [face])
  const hour = useRef<THREE.Mesh>(null!)
  const minute = useRef<THREE.Mesh>(null!)
  useFrame((_, dt) => {
    if (!active) return
    minute.current.rotation.z += dt * 1.2
    hour.current.rotation.z += dt * 0.1
  })
  const interact = () => {
    const st = useGame.getState()
    audio.play('tick')
    if (!st.flags.clockActive) {
      st.setFlag('clockActive', 1)
      st.showMessage('The hands grow back while you watch. They begin to move... backwards.', 4500)
      st.addItem('fragment_clock', true)
      st.addMemory('m_clock')
    } else st.showMessage(['It is 3:33. It is always 3:33.', 'Time is going home.', 'Tick. Tock. Tick.'][Math.floor(Math.random() * 3)])
  }
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Interactable id="clock" prompt={active ? 'Look at the clock' : 'Look closer'} onInteract={interact}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.06, 32]} />
          <meshStandardMaterial color="#5a4a60" />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <circleGeometry args={[0.27, 32]} />
          <meshStandardMaterial map={face} />
        </mesh>
        <group visible={active} position={[0, 0, 0.04]}>
          <mesh ref={hour}>
            <boxGeometry args={[0.02, 0.15, 0.005]} />
            <meshStandardMaterial color="#201820" />
          </mesh>
          <mesh ref={minute}>
            <boxGeometry args={[0.012, 0.23, 0.005]} />
            <meshStandardMaterial color="#201820" />
          </mesh>
        </group>
      </Interactable>
    </group>
  )
}
