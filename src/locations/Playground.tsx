import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Stars } from '@react-three/drei'
import { useGame } from '../store/gameStore'
import { FloorPlane } from './shared/Room'
import { Door } from './shared/Door'
import { Note } from './shared/Note'
import { Pickup } from './shared/Pickup'
import { SkyDome, Moon, DreamParticles } from './shared/Sky'
import { Interactable } from '../systems/Interactable'
import { boxOn, floorRect, useColliders, useFloors, box } from '../engine/physics'
import { player } from '../engine/playerState'
import { hallSpawnFor } from '../world/locations'
import { tex } from './shared/textures'
import { RNG } from '../world/rng'
import { AMBIENT_LINES } from '../game/story'
import { audio } from '../systems/audio'

const B = 16 // fence half-size

function Swing({ position, phase, id }: { position: [number, number, number]; phase: number; id: string }) {
  const seat = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    seat.current.rotation.x = Math.sin(clock.elapsedTime * 1.25 + phase) * 0.55
  })
  return (
    <group position={position}>
      <group ref={seat} position={[0, 2.4, 0]}>
        {[-0.22, 0.22].map((x) => (
          <mesh key={x} position={[x, -0.95, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 1.9]} />
            <meshStandardMaterial color="#9a9aa8" metalness={0.8} />
          </mesh>
        ))}
        <Interactable
          id={id}
          prompt="Touch the swing"
          onInteract={() => {
            const st = useGame.getState()
            st.showMessage(id === 'swing-left' ? 'The left swing. It is still warm.' : 'It keeps moving, as if someone just got off.')
            if (id === 'swing-left') st.addMemory('m_swing')
          }}
        >
          <mesh position={[0, -1.9, 0]}>
            <boxGeometry args={[0.55, 0.05, 0.25]} />
            <meshStandardMaterial color="#c86a8a" />
          </mesh>
        </Interactable>
      </group>
    </group>
  )
}

function SwingSet({ position }: { position: [number, number, number] }) {
  const [x, , z] = position
  const col = useMemo(() => [box(x - 1.8, 1.2, z, 0.3, 2.4, 0.3), box(x + 1.8, 1.2, z, 0.3, 2.4, 0.3)], [x, z])
  useColliders(col, [col])
  const metal = <meshStandardMaterial color="#6a7a9a" metalness={0.6} roughness={0.5} />
  return (
    <group position={position}>
      {[-1.8, 1.8].map((px) => (
        <group key={px}>
          <mesh position={[px, 1.2, 0.5]} rotation={[0.2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 2.5]} />
            {metal}
          </mesh>
          <mesh position={[px, 1.2, -0.5]} rotation={[-0.2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 2.5]} />
            {metal}
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.42, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 3.7]} />
        {metal}
      </mesh>
      <Swing id="swing-left" position={[-0.8, 0, 0]} phase={0} />
      <Swing id="swing-right" position={[0.8, 0, 0]} phase={1.9} />
    </group>
  )
}

function Slide({ position }: { position: [number, number, number] }) {
  const [x, y, z] = position
  const col = useMemo(() => [boxOn(x, y, z - 1.4, 0.9, 2, 0.6), boxOn(x, y, z + 0.4, 0.8, 1, 2.4)], [x, y, z])
  useColliders(col, [col])
  return (
    <group position={position}>
      <mesh position={[0, 1.9, -1.4]}>
        <boxGeometry args={[0.9, 0.1, 0.6]} />
        <meshStandardMaterial color="#e8b0c8" />
      </mesh>
      {[-0.4, 0.4].map((px) => (
        <mesh key={px} position={[px, 1, -1.4]}>
          <boxGeometry args={[0.06, 2, 0.06]} />
          <meshStandardMaterial color="#8a8ab8" />
        </mesh>
      ))}
      <mesh position={[0, 1, 0.3]} rotation={[0.72, 0, 0]}>
        <boxGeometry args={[0.7, 0.06, 3.0]} />
        <meshStandardMaterial color="#9ac8e8" metalness={0.3} roughness={0.3} />
      </mesh>
    </group>
  )
}

function MerryGoRound({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null!)
  const col = useMemo(() => [boxOn(position[0], 0, position[2], 2.4, 0.5, 2.4)], [position[0], position[2]])
  useColliders(col, [col])
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 0.25
  })
  return (
    <group position={position}>
      <group ref={ref}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[1.3, 1.3, 0.12, 24]} />
          <meshStandardMaterial color="#c8a0e0" />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI) / 2) * 0.9, 0.75, Math.sin((i * Math.PI) / 2) * 0.9]}>
            <cylinderGeometry args={[0.03, 0.03, 0.9]} />
            <meshStandardMaterial color="#f0e0a0" metalness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Giant() {
  const ref = useRef<THREE.Group>(null!)
  const told = useRef(false)
  useFrame((_, dt) => {
    const target = Math.atan2(player.pos.x - 0, player.pos.z - -44)
    ref.current.rotation.y += (target - ref.current.rotation.y) * Math.min(1, dt * 0.2)
    if (!told.current && player.pos.z < -11) {
      told.current = true
      const st = useGame.getState()
      st.showMessage('Something very tall is standing in the fog, beyond the fence.', 4500)
      st.addMemory('m_giant')
    }
  })
  const mat = <meshStandardMaterial color="#1a1228" roughness={1} />
  return (
    <group ref={ref} position={[0, 0, -44]}>
      <mesh position={[0, 5.5, 0]}>
        <capsuleGeometry args={[1.6, 6, 6, 12]} />
        {mat}
      </mesh>
      <mesh position={[0, 11.4, 0]}>
        <sphereGeometry args={[1.7, 18, 14]} />
        {mat}
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 2.0, 6, 0]} rotation={[0, 0, s * 0.12]}>
          <capsuleGeometry args={[0.45, 5, 4, 8]} />
          {mat}
        </mesh>
      ))}
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 11.6, 1.55]}>
          <sphereGeometry args={[0.18, 10, 8]} />
          <meshBasicMaterial color="#f0e8ff" toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function Fence() {
  const col = useMemo(
    () => [
      boxOn(0, 0, -B, B * 2, 2, 0.2),
      boxOn(0, 0, B, B * 2, 2, 0.2),
      boxOn(-B, 0, 0, 0.2, 2, B * 2),
      boxOn(B, 0, 0, 0.2, 2, B * 2),
    ],
    [],
  )
  useColliders(col, [col])
  const posts = useMemo(() => {
    const p: [number, number][] = []
    for (let i = -B; i <= B; i += 2) p.push([i, -B], [i, B], [-B, i], [B, i])
    return p
  }, [])
  return (
    <group>
      {posts.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.7, z]}>
          <boxGeometry args={[0.08, 1.4, 0.08]} />
          <meshStandardMaterial color="#7a7090" />
        </mesh>
      ))}
      {[
        [0, -B, 0],
        [0, B, 0],
        [-B, 0, Math.PI / 2],
        [B, 0, Math.PI / 2],
      ].map(([x, z, r], i) =>
        [0.5, 1.2].map((y) => (
          <mesh key={`${i}-${y}`} position={[x, y, z]} rotation={[0, r, 0]}>
            <boxGeometry args={[B * 2, 0.05, 0.04]} />
            <meshStandardMaterial color="#8a80a0" />
          </mesh>
        )),
      )}
    </group>
  )
}

const KEY_SPOTS: [number, number][] = [
  [-1.3, -1.3],
  [1.3, -1.3],
  [-1.3, 1.3],
  [1.3, 1.3],
]

function Sandbox({ keySpot }: { keySpot: number }) {
  const hasKey = useGame((s) => s.inventory.includes('rusted_key'))
  const sand = useMemo(() => tex('sand', 2, 2), [])
  const fl = useMemo(() => [floorRect(0, -8, 4, 4, 0.22, 'sand')], [])
  useFloors(fl, [fl])
  const [kx, kz] = KEY_SPOTS[keySpot]
  return (
    <group position={[0, 0, -8]}>
      {[
        [0, -2, 4, 0.12],
        [0, 2, 4, 0.12],
        [-2, 0, 0.12, 4],
        [2, 0, 0.12, 4],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0.15, z]}>
          <boxGeometry args={[w + 0.12, 0.3, d + 0.12]} />
          <meshStandardMaterial color="#b0806a" />
        </mesh>
      ))}
      <mesh position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.9, 3.9]} />
        <meshStandardMaterial map={sand} />
      </mesh>
      {/* bucket and spade */}
      <mesh position={[-0.6, 0.35, 0.8]}>
        <cylinderGeometry args={[0.14, 0.1, 0.25, 12]} />
        <meshStandardMaterial color="#e07090" />
      </mesh>
      {!hasKey && (
        <Interactable
          id="sand-mound"
          prompt="Dig in the sand"
          position={[kx, 0.22, kz]}
          onInteract={() => {
            const st = useGame.getState()
            st.showMessage('You dig with your hands. Something cold is waiting under the sand.')
            st.addItem('rusted_key')
          }}
        >
          <mesh scale={[1, 0.35, 1]}>
            <sphereGeometry args={[0.35, 14, 10]} />
            <meshStandardMaterial map={sand} color="#d8c4b0" />
          </mesh>
        </Interactable>
      )}
    </group>
  )
}

function Toys({ seed }: { seed: number }) {
  const toys = useMemo(() => {
    const r = new RNG(seed)
    return Array.from({ length: 8 }, () => ({
      x: r.range(-12, 12),
      z: r.range(-12, 10),
      kind: r.int(0, 2),
      rot: r.range(0, Math.PI * 2),
      color: r.pick(['#e8a0b8', '#a0c0e8', '#e8d8a0', '#b8a0e8']),
    })).filter((t) => Math.hypot(t.x, t.z + 8) > 3 && Math.hypot(t.x - 6, t.z + 2) > 3)
  }, [seed])
  return (
    <group>
      {toys.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]} rotation={[0, t.rot, 0]}>
          {t.kind === 0 && (
            <mesh position={[0, 0.12, 0]}>
              <sphereGeometry args={[0.12, 14, 10]} />
              <meshStandardMaterial color={t.color} />
            </mesh>
          )}
          {t.kind === 1 && (
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[0.16, 0.16, 0.16]} />
              <meshStandardMaterial color={t.color} />
            </mesh>
          )}
          {t.kind === 2 && (
            <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.15, 0.04, 8, 16]} />
              <meshStandardMaterial color={t.color} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

function Teddy({ position }: { position: [number, number, number] }) {
  const fur = <meshStandardMaterial color="#a88a7a" roughness={1} />
  return (
    <Interactable
      id="teddy"
      prompt="Pick up the teddy bear"
      position={position}
      onInteract={() => useGame.getState().showMessage(AMBIENT_LINES[Math.floor(Math.random() * AMBIENT_LINES.length)])}
    >
      <mesh position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.16, 14, 12]} />
        {fur}
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <sphereGeometry args={[0.12, 14, 12]} />
        {fur}
      </mesh>
      {[-0.08, 0.08].map((x) => (
        <mesh key={x} position={[x, 0.5, 0]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          {fur}
        </mesh>
      ))}
      <mesh position={[0, 0.4, 0.11]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial color="#3a2a2a" />
      </mesh>
    </Interactable>
  )
}

function LampPost({ position, color = '#ffc8e0' }: { position: [number, number, number]; color?: string }) {
  const col = useMemo(() => [boxOn(position[0], 0, position[2], 0.25, 4, 0.25)], [position[0], position[2]])
  useColliders(col, [col])
  return (
    <group position={position}>
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 3.6]} />
        <meshStandardMaterial color="#4a4060" />
      </mesh>
      <mesh position={[0, 3.7, 0]}>
        <sphereGeometry args={[0.2, 14, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.5} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 3.5, 0]} color={color} intensity={14} distance={14} decay={2} />
    </group>
  )
}

export default function Playground() {
  const world = useGame((s) => s.world)
  const travel = useGame((s) => s.travel)
  const benchCol = useMemo(() => [boxOn(8, 0, 7, 2, 0.5, 0.6)], [])
  useColliders(benchCol, [benchCol])

  return (
    <>
      <color attach="background" args={['#5c3a6c']} />
      <fog attach="fog" args={['#5c3a6c', 6, 58]} />
      <hemisphereLight args={[world.tints.playground, '#20142e', 0.55]} />
      <ambientLight intensity={0.12} />

      <SkyDome top="#140f30" middle="#4a2e60" bottom="#5c3a6c" />
      <Stars radius={300} depth={40} count={1200} factor={4} fade speed={0.3} />
      <Moon position={[-120, 160, -300]} radius={40} halo="#ffc0e0" />

      <FloorPlane x0={-60} x1={60} z0={-60} z1={60} spec={{ tex: 'grass', scale: 3 }} surface="grass" />
      <Fence />
      <SwingSet position={[-7, 0, -3]} />
      <Slide position={[6, 0, -2]} />
      <MerryGoRound position={[-6, 0, 6]} />
      <Sandbox keySpot={world.keySpot} />
      <Teddy position={[2.4, 0, -6.2]} />
      <Toys seed={world.toySeed} />
      <LampPost position={[-10, 0, 10]} />
      <LampPost position={[10, 0, -10]} color="#c8b0ff" />
      <LampPost position={[2, 0, 4]} color="#ffd8b0" />
      <Giant />

      {/* bench with note and music box */}
      <group position={[8, 0, 7]}>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[2, 0.08, 0.5]} />
          <meshStandardMaterial color="#8a6a5a" />
        </mesh>
        <mesh position={[0, 0.75, -0.24]}>
          <boxGeometry args={[2, 0.5, 0.06]} />
          <meshStandardMaterial color="#8a6a5a" />
        </mesh>
      </group>
      <Note noteId="n_playground" position={[7.6, 0.5, 7]} />
      <Pickup
        itemId="music_box"
        position={[8.5, 0.35, 7]}
        prompt="Wind the music box"
        onPick={() => {
          audio.musicBox(1)
          useGame.getState().addMemory('m_musicbox')
        }}
      />

      <Door
        id="playground-return"
        position={[0, 0, 14.6]}
        rotationY={Math.PI}
        freestanding
        color={world.doorColors[1]}
        onOpen={() => travel('hallway', hallSpawnFor(world, 'playground'))}
      />
      <DreamParticles count={180} area={16} height={6} size={0.07} color="#ffd0f0" />
    </>
  )
}
