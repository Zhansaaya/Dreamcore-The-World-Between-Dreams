import { useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import * as THREE from 'three'
import { SkyDome, Moon, CloudField, FloatingIsland, DistantDream, FloatingDoor, DreamParticles } from '../locations/shared/Sky'

function SlowCamera() {
  const camera = useThree((s) => s.camera)
  const t0 = useRef(0)
  useFrame((_, dt) => {
    t0.current += dt * 0.025
    const a = t0.current
    camera.position.set(Math.sin(a) * 30, 6 + Math.sin(a * 2) * 2, Math.cos(a) * 30)
    camera.lookAt(0, 22, -120)
  })
  return null
}

/** Slowly moving surreal landscape behind the main menu. */
export function MenuScene() {
  return (
    <Canvas
      className="menu-canvas"
      dpr={[1, 1.5]}
      camera={{ fov: 60, near: 0.1, far: 1500 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
      }}
    >
      <color attach="background" args={['#cfa2d8']} />
      <fog attach="fog" args={['#cfa2d8', 60, 420]} />
      <hemisphereLight args={['#ffd0f0', '#3a2a6a', 1]} />
      <directionalLight position={[0, 100, -300]} intensity={1.2} color="#e0d8ff" />
      <SkyDome />
      <Stars radius={450} depth={50} count={2500} factor={5} fade speed={0.4} />
      <Moon position={[0, 120, -480]} radius={110} />
      <CloudField count={60} area={340} y={-20} spread={12} scale={80} seed={5} />
      <DistantDream seed={9} count={12} radius={140} />
      <FloatingIsland position={[0, -2, 0]} radius={6} bob={0.5}>
        <FloatingDoor position={[0, 0, 0]} scale={1.4} spin={0.05} />
      </FloatingIsland>
      <FloatingIsland position={[-18, 4, -20]} radius={4} bob={0.8} />
      <FloatingIsland position={[22, 8, -35]} radius={5} bob={0.7} />
      <DreamParticles count={200} area={30} height={20} size={0.15} color="#ffe0ff" center={[0, -4, 0]} />
      <SlowCamera />
    </Canvas>
  )
}
