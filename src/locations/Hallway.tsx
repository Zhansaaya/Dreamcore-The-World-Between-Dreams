import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGame } from '../store/gameStore'
import { Room } from './shared/Room'
import { Door } from './shared/Door'
import { Note } from './shared/Note'
import { WallText } from './shared/WallText'
import { CeilingPanel } from './props/Furniture'
import { Radio } from './props/Radio'
import { hallDoorTransform } from '../world/locations'
import { player } from '../engine/playerState'
import type { HallDoorRole } from '../world/WorldManager'

const LOOP_START = -50 // walking past this point (while the hallway is "endless") loops you back
const LOOP_SHIFT = 20 // must be a multiple of the light spacing (5) to stay seamless
const LOOPS_TO_OPEN = 3

const LOOP_LINES = [
  "Wasn't that light flickering before?",
  'The hallway is longer than you remember.',
  "There is a door at the end now. There wasn't before.",
]

export default function Hallway() {
  const world = useGame((s) => s.world)
  const travel = useGame((s) => s.travel)
  const loops = useGame((s) => s.flags.hallwayLoops || 0)
  const open = loops >= LOOPS_TO_OPEN
  const hemi = useRef<THREE.HemisphereLight>(null!)
  const baseTint = useMemo(() => new THREE.Color(world.tints.hallway), [world.tints.hallway])
  const strange = useMemo(() => new THREE.Color('#ffb0d8'), [])

  useFrame(() => {
    const st = useGame.getState()
    if (!open && !st.fade && player.pos.z < LOOP_START) {
      player.pos.z += LOOP_SHIFT
      const n = st.incFlag('hallwayLoops')
      if (n <= LOOP_LINES.length) st.showMessage(LOOP_LINES[n - 1], 4200)
    }
    // the light slowly changes colour as the corridor loops
    hemi.current.color.copy(baseTint).lerp(strange, Math.min(1, loops / LOOPS_TO_OPEN) * 0.6)
  })

  const roleAction = (role: HallDoorRole) => {
    switch (role.kind) {
      case 'location':
        travel(role.to, 'default')
        break
      case 'loop':
        travel('hallway', 'default', "You've been here. You've always been here.")
        break
      case 'bedroom':
        travel('bedroom', 'fromHall', 'This place feels familiar.')
        break
      case 'locked':
        break
    }
  }

  const z0 = open ? -57 : -80
  const lights = useMemo(() => {
    const arr: number[] = []
    for (let z = 0.5; z > z0; z -= 5) arr.push(z)
    return arr
  }, [z0])

  const noteT = hallDoorTransform(world.hallwayNoteDoor)

  return (
    <>
      <color attach="background" args={['#17112a']} />
      <fog attach="fog" args={['#17112a', 3, 24]} />
      <hemisphereLight ref={hemi} args={[world.tints.hallway, '#20183a', 0.55]} />
      <ambientLight intensity={0.12} />
      {[0, -7, -14, -21].map((z) => (
        <pointLight key={z} position={[0, 2.5, z]} color="#ffe6c0" intensity={4} distance={9} decay={2} />
      ))}

      <Room
        x0={-1.5}
        x1={1.5}
        z0={z0}
        z1={3}
        height={2.7}
        floor={{ tex: 'carpet', scale: 1.6 }}
        wall={{ tex: 'wallpaperPink', scale: 1.4 }}
        ceiling={{ tex: 'plaster', scale: 2, color: '#cfc4d8' }}
        surface="carpet"
      />
      {/* baseboards */}
      {[-1.49, 1.49].map((x) => (
        <mesh key={x} position={[x, 0.08, (z0 + 3) / 2]}>
          <boxGeometry args={[0.03, 0.16, 3 - z0]} />
          <meshStandardMaterial color="#5a4060" />
        </mesh>
      ))}
      {lights.map((z, i) => (
        <CeilingPanel key={z} position={[0, 2.675, z]} flicker={i === 7} intensity={1.4} />
      ))}

      <Door id="hall-start" position={[0, 0, 2.97]} rotationY={Math.PI} color={world.doorColors[0]} sign="01" onOpen={() => travel('bedroom', 'fromHall')} />

      {world.hallwayDoors.map((role, i) => {
        const t = hallDoorTransform(i)
        return (
          <Door
            key={i}
            id={`hall-${i}`}
            position={[t.x - t.side * 0.02, 0, t.z]}
            rotationY={t.rot}
            color={world.doorColors[i % world.doorColors.length]}
            sign={String(world.roomNumbers[i])}
            glow={role.kind === 'location' ? '#fff0f8' : '#fff6e0'}
            lockedCheck={role.kind === 'locked' ? () => role.line : undefined}
            onOpen={() => roleAction(role)}
          />
        )
      })}

      <Note noteId="n_hallway" position={[noteT.side * 0.85, 0.01, noteT.z + 0.9]} />

      {loops >= 1 && <Radio position={[1.05, 0, -36]} rotationY={-Math.PI / 2} fragment="fragment_radio" />}

      {/* repeating frames inside the endless part (period 20 so the loop is seamless) */}
      {[-30, -50, -70].map((z) => (
        <group key={z}>
          <mesh position={[-1.48, 1.5, z]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.6, 0.45]} />
            <meshStandardMaterial color="#8a7aa0" polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
          </mesh>
          <mesh position={[1.48, 1.5, z - 10]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.6, 0.45]} />
            <meshStandardMaterial color="#a08a90" polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
          </mesh>
        </group>
      ))}

      {open && (
        <>
          <WallText text="KEEP WALKING" position={[0, 2.4, -56.95]} width={1.4} color="#6a2040" opacity={0.6} />
          <Door id="hall-end" position={[0, 0, -56.97]} color="#ffffff" glow="#ffd8f4" emissive={0.15} prompt="Open the new door" onOpen={() => travel('islands', 'default')} />
        </>
      )}
    </>
  )
}
