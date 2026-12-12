import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGame } from '../store/gameStore'
import { Room, Wall, FloorPlane } from './shared/Room'
import { Door } from './shared/Door'
import { Note } from './shared/Note'
import { Pickup } from './shared/Pickup'
import { Chair, Table, Lamp } from './props/Furniture'
import { Interactable } from '../systems/Interactable'
import { boxOn, useColliders } from '../engine/physics'
import { hallSpawnFor } from '../world/locations'
import { tex } from './shared/textures'
import { RNG } from '../world/rng'
import { audio } from '../systems/audio'

const X0 = -10
const X1 = 10
const Z0 = -14
const Z1 = 10
const H = 20
const BACK_T = 0.4
const SECRET_X = [-6, 0, 6]
const ALCOVE_D = 3

const NOTE_SPOTS: [number, number, number][] = [
  [0.3, 0.79, 5.4],
  [-3, 0.49, 6.2],
  [5, 0.01, -2.3],
  [-5.2, 0.01, 3],
  [0.6, 0.01, -11.6],
]

/** A tall bookshelf: a box whose two long faces carry the book-spine texture. */
function Shelf({ x, z, w, h = 12, d = 0.9 }: { x: number; z: number; w: number; h?: number; d?: number }) {
  const col = useMemo(() => [boxOn(x, 0, z, w, h, d)], [x, z, w, h, d])
  useColliders(col, [col])
  const books = useMemo(() => tex('books', w / 2.2, h / 2.2), [w, h])
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#2a1a20" />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, h / 2, (s * d) / 2 + s * 0.005]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial map={books} roughness={0.95} />
        </mesh>
      ))}
    </group>
  )
}

/** Bookcase filling a hole in the back wall; the secret one slides aside. */
function SecretCase({ index, secret }: { index: number; secret: boolean }) {
  const x = SECRET_X[index]
  const open = useGame((s) => secret && !!s.flags.libShelfOpen)
  const ref = useRef<THREE.Group>(null!)
  const col = useMemo(() => (open ? null : [boxOn(x, 0, Z0 - BACK_T / 2, 2.4, 3, BACK_T)]), [open, x])
  useColliders(col, [col])
  useFrame((_, dt) => {
    const target = open ? 2.6 : 0
    ref.current.position.x += (target - ref.current.position.x) * Math.min(1, dt * 1.5)
  })
  const books = useMemo(() => tex('books', 1.1, 1.4), [])
  const pull = () => {
    const st = useGame.getState()
    if (!secret) {
      st.showMessage(['It does not move.', 'Just a book. It is empty inside.', 'The pages are blank.'][index])
      return
    }
    audio.play('shelf')
    st.setFlag('libShelfOpen', 1)
    st.showMessage('The book clicks. The whole shelf slides away from you.', 4200)
  }
  return (
    <group ref={ref} position={[0, 0, 0]}>
      <group position={[x, 0, Z0 - BACK_T / 2]}>
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[2.4, 3, BACK_T - 0.04]} />
          <meshStandardMaterial color="#2a1a20" />
        </mesh>
        <mesh position={[0, 1.5, BACK_T / 2 - 0.015]}>
          <planeGeometry args={[2.4, 3]} />
          <meshStandardMaterial map={books} />
        </mesh>
        <Interactable id={`lib-book-${index}`} prompt={open ? 'Book' : 'Pull the book'} enabled={!open} onInteract={pull} position={[0.35, 1.42, BACK_T / 2 + 0.06]}>
          <mesh>
            <boxGeometry args={[0.12, 0.34, 0.16]} />
            <meshStandardMaterial color="#7a3a4a" emissive={secret ? '#ffcc80' : '#000000'} emissiveIntensity={secret ? 0.55 : 0} />
          </mesh>
        </Interactable>
      </group>
    </group>
  )
}

/** Small hidden room behind the back wall. */
function Alcove({ index, secret }: { index: number; secret: boolean }) {
  const x = SECRET_X[index]
  const zb = Z0 - BACK_T
  const wall = { tex: 'wallpaperPink' as const, scale: 1.2, color: '#c8a8c0' }
  return (
    <group>
      <FloorPlane x0={x - 1.2} x1={x + 1.2} z0={zb - ALCOVE_D} z1={Z0} spec={{ tex: "carpet", scale: 1.2 }} surface="carpet" />
      <mesh position={[x, 3, zb - ALCOVE_D / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, ALCOVE_D]} />
        <meshStandardMaterial color="#2a1a2a" />
      </mesh>
      <Wall axis="z" fixed={x - 1.3} from={zb - ALCOVE_D} to={zb} height={3} spec={wall} />
      <Wall axis="z" fixed={x + 1.3} from={zb - ALCOVE_D} to={zb} height={3} spec={wall} />
      <Wall axis="x" fixed={zb - ALCOVE_D - 0.1} from={x - 1.4} to={x + 1.4} height={3} spec={wall} />
      {secret && (
        <>
          <pointLight position={[x, 2.2, zb - 1.5]} color="#ffd8a0" intensity={3} distance={3.2} decay={2} />
          <mesh position={[x, 0.4, zb - 2.4]}>
            <boxGeometry args={[1.4, 0.8, 0.6]} />
            <meshStandardMaterial color="#5a3a4a" />
          </mesh>
          <Pickup itemId="fragment_library" position={[x - 0.4, 0.8, zb - 2.4]} />
          <Pickup itemId="moon_shard" position={[x + 0.4, 0.8, zb - 2.4]} />
          <Note noteId="n_secret" position={[x, 0.81, zb - 2.2]} />
        </>
      )}
    </group>
  )
}

/** Books drifting in the air. One of them can be read. */
function FloatingBooks({ seed }: { seed: number }) {
  const books = useMemo(() => {
    const r = new RNG(seed + 77)
    return Array.from({ length: 34 }, () => ({
      x: r.range(-9, 9),
      y: r.range(3, 16),
      z: r.range(-12, 8),
      rx: r.range(0, 6),
      ry: r.range(0, 6),
      s: r.range(0.1, 0.4),
      c: r.pick(['#6b3a4a', '#3c4a6b', '#4f6b5a', '#8a6a4a', '#5a3c6b', '#d8c8b0']),
      ph: r.range(0, 10),
    }))
  }, [seed])
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const special = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    books.forEach((b, i) => {
      const m = refs.current[i]
      if (!m) return
      m.position.y = b.y + Math.sin(t * 0.4 + b.ph) * 0.5
      m.rotation.x = b.rx + t * b.s
      m.rotation.y = b.ry + t * b.s * 0.7
    })
    special.current.position.y = 1.6 + Math.sin(t * 0.8) * 0.12
    special.current.rotation.y = t * 0.3
  })
  return (
    <group>
      {books.map((b, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} position={[b.x, b.y, b.z]}>
          <boxGeometry args={[0.32, 0.45, 0.08]} />
          <meshStandardMaterial color={b.c} />
        </mesh>
      ))}
      <group ref={special} position={[3, 1.6, 6.5]}>
        <Interactable
          id="floating-book"
          prompt="Read the floating book"
          onInteract={() => {
            const st = useGame.getState()
            st.showMessage('Every page says the same sentence: YOU WERE HERE BEFORE.', 4500)
            st.addMemory('m_book')
          }}
        >
          <mesh rotation={[0.4, 0, 0]}>
            <boxGeometry args={[0.36, 0.05, 0.48]} />
            <meshStandardMaterial color="#e8dcc0" emissive="#fff0c8" emissiveIntensity={0.5} />
          </mesh>
        </Interactable>
      </group>
    </group>
  )
}

function HangingLamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 3, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 6]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.25, 16, 12]} />
        <meshStandardMaterial color="#ffd8a0" emissive="#ffc880" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <pointLight color="#ffcf90" intensity={10} distance={14} decay={2} />
    </group>
  )
}

export default function Library() {
  const world = useGame((s) => s.world)
  const travel = useGame((s) => s.travel)
  const bookWall = { tex: 'books' as const, scale: 2.2 }
  const holes = SECRET_X.map((x) => ({ at: x, width: 2.4, bottom: 0, top: 3, passable: true }))
  const noteIds = ['n_library_1', 'n_library_2', 'n_library_3']

  return (
    <>
      <color attach="background" args={['#120a1e']} />
      <fog attach="fog" args={['#120a1e', 4, 34]} />
      <hemisphereLight args={[world.tints.library, '#140a20', 0.4]} />
      <ambientLight intensity={0.1} />

      <Room
        x0={X0}
        x1={X1}
        z0={Z0}
        z1={Z1}
        height={H}
        floor={{ tex: 'wood', scale: 2.2, color: '#9a8478' }}
        wall={bookWall}
        ceiling={{ color: '#0a0610' }}
        surface="wood"
        walls={{ n: false }}
      />
      <Wall axis="x" fixed={Z0 - BACK_T / 2} from={X0 - 0.2} to={X1 + 0.2} height={H} thickness={BACK_T} spec={bookWall} holes={holes} />

      {[-9, -4.5, 0].map((z) =>
        [
          [-5.05, 6.9],
          [5.05, 6.9],
        ].map(([x, w]) => <Shelf key={`${x}${z}`} x={x} z={z} w={w} />),
      )}

      {SECRET_X.map((_, i) => (
        <group key={i}>
          <SecretCase index={i} secret={i === world.libSecret} />
          <Alcove index={i} secret={i === world.libSecret} />
        </group>
      ))}

      <Table position={[0, 0, 5.4]} size={[1.8, 0.9]} color="#5a3e34" />
      <Lamp position={[-0.6, 0.76, 5.3]} intensity={3} distance={6} />
      <Chair position={[0, 0, 6.3]} rotationY={Math.PI} color="#5a3e34" />
      <Chair position={[-3, 0, 6.2]} rotationY={0.6} color="#5a3e34" />
      <HangingLamp position={[0, 6, -2.25]} />
      <HangingLamp position={[0, 6, -11.5]} />
      <HangingLamp position={[-6, 7, 4]} />

      {world.libNoteSpots.map((spot, i) => (
        <Note key={noteIds[i]} noteId={noteIds[i]} position={NOTE_SPOTS[spot]} />
      ))}

      <FloatingBooks seed={world.toySeed} />

      <Door id="library-return" position={[0, 0, Z1 - 0.03]} rotationY={Math.PI} color={world.doorColors[4]} onOpen={() => travel('hallway', hallSpawnFor(world, 'library'))} />
    </>
  )
}
