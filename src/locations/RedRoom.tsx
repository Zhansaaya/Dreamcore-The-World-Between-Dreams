import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGame } from '../store/gameStore'
import { Room } from './shared/Room'
import { Door } from './shared/Door'
import { Note } from './shared/Note'
import { Statue } from './props/Statue'
import { DreamParticles } from './shared/Sky'
import { fragmentCount } from '../systems/inventory'

const NEEDED = 3

export default function RedRoom() {
  const world = useGame((s) => s.world)
  const travel = useGame((s) => s.travel)
  const light = useRef<THREE.PointLight>(null!)
  const hemi = useRef<THREE.HemisphereLight>(null!)

  useEffect(() => {
    const st = useGame.getState()
    const t = window.setTimeout(() => {
      st.showMessage('The room hums. It breathes slower than you do.')
      st.addMemory('m_redroom')
    }, 2200)
    return () => clearTimeout(t)
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const breath = 0.5 + 0.5 * Math.sin(t * 0.55)
    light.current.intensity = 6 + breath * 8
    hemi.current.intensity = 0.35 + breath * 0.25
  })

  return (
    <>
      <color attach="background" args={['#160003']} />
      <fog attach="fog" args={['#160003', 3, 22]} />
      <hemisphereLight ref={hemi} args={[world.tints.redroom, '#200004', 0.5]} />
      <pointLight ref={light} position={[0, 4.4, 0]} color="#ff4050" intensity={10} distance={16} decay={2} />
      <pointLight position={[0, 1.2, 0.6]} color="#ffffff" intensity={1.5} distance={3} decay={2} />

      <Room
        x0={-6}
        x1={6}
        z0={-6}
        z1={6}
        height={5}
        floor={{ tex: 'red', scale: 2, color: '#d06070' }}
        wall={{ tex: 'red', scale: 2.5, emissive: '#3a0008', emissiveIntensity: 0.6 }}
        ceiling={{ color: '#300008' }}
        surface="carpet"
      />

      <Door
        id="white-door"
        position={[0, 0, 0]}
        freestanding
        color="#ffffff"
        frameColor="#f4f0f4"
        glow="#ffffff"
        emissive={0.25}
        prompt="Open the white door"
        lockedCheck={() => {
          const n = fragmentCount(useGame.getState().inventory)
          return n >= NEEDED ? null : `The white door is waiting for something. (${n}/${NEEDED} Dream Fragments)`
        }}
        onOpen={() => travel('exit', 'default', 'Behind you, the white door is gone.')}
      />

      <Statue id="red-statue" position={[-4.6, 0, -4.6]} item="glass_eye" color="#f4eef0" />
      <Note noteId="n_redroom" position={[3.2, 0.01, 3]} />

      <Door id="red-return" position={[0, 0, 5.97]} rotationY={Math.PI} color={world.doorColors[5]} onOpen={() => travel('hallway', 'default')} />
      <DreamParticles count={90} area={5.5} height={4.5} size={0.04} color="#ff8090" />
    </>
  )
}
