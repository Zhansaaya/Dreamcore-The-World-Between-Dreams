import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import { useGame } from '../store/gameStore'
import { Door } from './shared/Door'
import { Note } from './shared/Note'
import { Pickup } from './shared/Pickup'
import { SkyDome, Moon, CloudField, FloatingIsland, DistantDream, FloatingDoor, DreamParticles } from './shared/Sky'
import { Statue } from './props/Statue'
import { floorRect, useFloors, type Floor } from '../engine/physics'
import { player } from '../engine/playerState'

/** Walkable islands: [x, y, z, radius]. Floors are squares inscribed in each circle. */
const ISLANDS: [number, number, number, number][] = [
  [0, 0, 0, 7], // arrival
  [0, 0.4, -8.6, 1.6],
  [2, 0.9, -12.1, 1.6],
  [-0.5, 1.5, -15.6, 1.6],
  [1, 2, -19.1, 1.6],
  [0, 2, -26, 6], // far island
]
const STEPS = 34
const STEP_H = 0.3
const STEP_D = 0.6
const STAIR_START_Z = -30.0
const TOP_Y = 2 + STEPS * STEP_H
const TOP_Z = STAIR_START_Z - STEPS * STEP_D - 1.5

const FRAGMENT_SPOTS: [number, number, number][] = [
  [3.2, 2, -24.5],
  [-3.4, 2, -28],
  [0.9, TOP_Y, TOP_Z + 0.8],
]

export default function Islands() {
  const world = useGame((s) => s.world)
  const travel = useGame((s) => s.travel)
  const reachedTop = useRef(false)

  const floors = useMemo(() => {
    const f: Floor[] = ISLANDS.map(([x, y, z, r]) => floorRect(x, z, r * 1.38, r * 1.38, y, 'grass'))
    for (let i = 0; i < STEPS; i++) {
      f.push(floorRect(0, STAIR_START_Z - i * STEP_D - STEP_D / 2, 1.6, STEP_D + 0.02, 2 + (i + 1) * STEP_H, 'stone'))
    }
    f.push(floorRect(0, TOP_Z, 3, 3, TOP_Y, 'stone'))
    return f
  }, [])
  useFloors(floors, [floors])

  useFrame(() => {
    const st = useGame.getState()
    if (!st.flags.islandsCheckpoint && player.pos.z < -21.5 && player.pos.y > 1.9 && player.onGround) {
      st.setFlag('islandsCheckpoint', 1)
      st.showMessage('The ground here feels more certain.')
    }
    if (!reachedTop.current && player.pos.y > TOP_Y - 0.1 && player.onGround) {
      reachedTop.current = true
      st.showMessage('From up here, the moon looks close enough to touch.')
      st.addMemory('m_moon')
    }
  })

  const frag = FRAGMENT_SPOTS[world.islandsFragmentSpot]

  return (
    <>
      <color attach="background" args={['#cfa2d8']} />
      <fog attach="fog" args={['#cfa2d8', 40, 320]} />
      <hemisphereLight args={[world.tints.islands, '#3a2a6a', 1.0]} />
      <directionalLight position={[40, 120, -300]} color="#e0d8ff" intensity={1.4} />
      <ambientLight intensity={0.2} />

      <SkyDome top="#0f0c2c" middle="#5a4a9c" bottom="#f2b4d6" />
      <Stars radius={420} depth={60} count={2500} factor={5} fade speed={0.4} />
      <Moon position={[0, 150, -520]} radius={95} />
      <CloudField count={50} area={320} y={-22} spread={10} scale={70} seed={world.toySeed} />
      <CloudField count={14} area={260} y={40} spread={20} scale={50} opacity={0.3} seed={world.toySeed + 1} speed={0.8} />
      <DistantDream seed={world.toySeed} count={11} radius={150} />

      {ISLANDS.map(([x, y, z, r], i) => (
        <FloatingIsland key={i} position={[x, y, z]} radius={r} top={i === 0 || i === 5 ? '#9a8cc4' : '#b0a2d4'} />
      ))}

      {/* staircase into the sky */}
      {Array.from({ length: STEPS }, (_, i) => (
        <mesh key={i} position={[0, 2 + (i + 1) * STEP_H - 0.12, STAIR_START_Z - i * STEP_D - STEP_D / 2]}>
          <boxGeometry args={[1.6, 0.24, STEP_D]} />
          <meshStandardMaterial color="#ece4f4" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, TOP_Y - 0.15, TOP_Z]}>
        <boxGeometry args={[3, 0.3, 3]} />
        <meshStandardMaterial color="#ece4f4" />
      </mesh>
      <Door id="islands-sky-door" position={[0, TOP_Y, TOP_Z - 1.2]} color="#fff8ff" glow="#ff4060" freestanding prompt="Open the door that touches nothing" onOpen={() => travel('redroom', 'default')} />

      {/* arrival island */}
      <Door id="islands-return" position={[0, 0, 4.8]} rotationY={Math.PI} freestanding color={world.doorColors[3]} onOpen={() => travel('hallway', 'end')} />
      <Pickup itemId="paper_crane" position={[-3, 0, -2]} />
      <FloatingDoor position={[-14, 4, -6]} scale={1.4} spin={0.15} />
      <FloatingDoor position={[16, 8, -14]} scale={2} spin={-0.08} />

      {/* far island */}
      <Statue id="islands-statue" position={[-3, 2, -24]} lines={['It is pointing at the stairs.', 'It turned while you were jumping.', 'It is very patient.']} />
      <Note noteId="n_islands" position={[2.2, 2.02, -22.6]} />
      <Pickup itemId="fragment_islands" position={frag} />

      <DreamParticles count={200} area={14} height={8} size={0.08} color="#ffe0ff" />
    </>
  )
}
