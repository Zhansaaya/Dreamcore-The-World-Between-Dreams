import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { MeshReflectorMaterial } from '@react-three/drei'
import { useGame } from '../store/gameStore'
import { Room, FloorPlane, SurfMat } from './shared/Room'
import { Door } from './shared/Door'
import { Note } from './shared/Note'
import { Pickup } from './shared/Pickup'
import { WallText } from './shared/WallText'
import { CeilingPanel, Chair } from './props/Furniture'
import { Interactable } from '../systems/Interactable'
import { boxOn, floorRect, useColliders, useFloors } from '../engine/physics'
import { player } from '../engine/playerState'
import { hallSpawnFor } from '../world/locations'
import { tex } from './shared/textures'
import { audio } from '../systems/audio'

// Basin: x -7..7, z -3.5..3.5, floor at -2. Shallow-end steps at the -X side.
// (floor depth chosen so your head is under water when standing on the bottom)
const BX = 7
const BZ = 3.5
const DEPTH = 2.4
const WATER_Y = -0.45
const STEP_COUNT = 8
const STEP_RISE = DEPTH / STEP_COUNT
const STEP_W = 0.35

const FRAG_SPOTS: [number, number, number][] = [
  [2, -DEPTH, -2.2],
  [-1, -DEPTH, 2.4],
  [5, -DEPTH, 2.6],
]

const tileSpec = { tex: 'tiles' as const, scale: 1.2 }

function Basin() {
  const floors = useMemo(() => {
    const f = [floorRect((-BX + STEP_COUNT * STEP_W + BX) / 2, 0, BX * 2 - STEP_COUNT * STEP_W, BZ * 2, -DEPTH, 'tile')]
    for (let i = 0; i < STEP_COUNT; i++) {
      f.push(floorRect(-BX + i * STEP_W + STEP_W / 2, 0, STEP_W + 0.01, BZ * 2, -STEP_RISE * (i + 1), 'tile'))
    }
    return f
  }, [])
  useFloors(floors, [floors])
  // walls of the basin (top at deck level, so they only block you while inside)
  const cols = useMemo(
    () => [
      boxOn(0, -2.6, BZ + 0.15, BX * 2, 2.6, 0.3),
      boxOn(0, -2.6, -BZ - 0.15, BX * 2, 2.6, 0.3),
      boxOn(BX + 0.15, -2.6, 0, 0.3, 2.6, BZ * 2),
    ],
    [],
  )
  useColliders(cols, [cols])

  return (
    <group>
      {/* inner walls */}
      <mesh position={[0, -DEPTH / 2, BZ]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[BX * 2, DEPTH]} />
        <SurfMat spec={tileSpec} rx={BX * 2 / 1.2} ry={DEPTH / 1.2} />
      </mesh>
      <mesh position={[0, -DEPTH / 2, -BZ]}>
        <planeGeometry args={[BX * 2, DEPTH]} />
        <SurfMat spec={tileSpec} rx={BX * 2 / 1.2} ry={DEPTH / 1.2} />
      </mesh>
      <mesh position={[BX, -DEPTH / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[BZ * 2, DEPTH]} />
        <SurfMat spec={tileSpec} rx={BZ * 2 / 1.2} ry={DEPTH / 1.2} />
      </mesh>
      <mesh position={[-BX, -DEPTH / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[BZ * 2, DEPTH]} />
        <SurfMat spec={tileSpec} rx={BZ * 2 / 1.2} ry={DEPTH / 1.2} />
      </mesh>
      <mesh position={[(STEP_COUNT * STEP_W) / 2, -DEPTH, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[BX * 2 - STEP_COUNT * STEP_W, BZ * 2]} />
        <SurfMat spec={{ tex: 'tiles', scale: 1, color: '#bfe6f6' }} rx={12} ry={7} />
      </mesh>
      {Array.from({ length: STEP_COUNT }, (_, i) => {
        const top = -STEP_RISE * (i + 1)
        const h = DEPTH + top
        return (
          <mesh key={i} position={[-BX + i * STEP_W + STEP_W / 2, -DEPTH + h / 2, 0]}>
            <boxGeometry args={[STEP_W, h, BZ * 2]} />
            <meshStandardMaterial color="#d8f0f8" />
          </mesh>
        )
      })}
      {/* lane line + underwater lights */}
      <mesh position={[1.2, -DEPTH + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 0.25]} />
        <meshStandardMaterial color="#2a5a8a" polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
      </mesh>
      {[-4, 0, 4].map((x) =>
        [-1, 1].map((s) => (
          <mesh key={`${x}${s}`} position={[x, -1.1, s * (BZ - 0.01)]} rotation={[0, s > 0 ? Math.PI : 0, 0]}>
            <circleGeometry args={[0.15, 16]} />
            <meshBasicMaterial color="#d8fbff" toneMapped={false} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
          </mesh>
        )),
      )}
      {/* edge coping */}
      {[
        [0, BZ + 0.15, BX * 2 + 0.6, 0.3],
        [0, -BZ - 0.15, BX * 2 + 0.6, 0.3],
        [BX + 0.15, 0, 0.3, BZ * 2],
        [-BX - 0.15, 0, 0.3, BZ * 2],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0.02, z]}>
          <boxGeometry args={[w, 0.04, d]} />
          <meshStandardMaterial color="#f4fbff" />
        </mesh>
      ))}
    </group>
  )
}

function Water() {
  const distortion = useMemo(() => {
    const t = tex('water')
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    return t
  }, [])
  useFrame((_, dt) => {
    distortion.offset.x += dt * 0.02
    distortion.offset.y += dt * 0.013
  })
  return (
    <mesh position={[0, WATER_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[BX * 2, BZ * 2]} />
      <MeshReflectorMaterial
        blur={[300, 100]}
        resolution={512}
        mixBlur={0.9}
        mixStrength={1.4}
        roughness={0.35}
        depthScale={0}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#7fd4ea"
        metalness={0.2}
        mirror={0.7}
        distortion={0.35}
        distortionMap={distortion}
        transparent
        opacity={0.78}
      />
    </mesh>
  )
}

function RubberRing() {
  const ref = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ref.current.position.set(Math.sin(t * 0.1) * 3, WATER_Y + Math.sin(t * 1.3) * 0.03, Math.cos(t * 0.13) * 1.5)
    ref.current.rotation.z = t * 0.1
  })
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.45, 0.14, 12, 24]} />
      <meshStandardMaterial color="#f08aa8" roughness={0.5} />
    </mesh>
  )
}

function UnderwaterWatcher() {
  const camera = useThree((s) => s.camera)
  const wasIn = useRef(false)
  const feetWasAbove = useRef(true)
  useEffect(
    () => () => {
      player.underwater = false
      useGame.getState().setUnderwater(false)
    },
    [],
  )
  useFrame(() => {
    const inBasin = Math.abs(player.pos.x) < BX && Math.abs(player.pos.z) < BZ
    const feetBelow = inBasin && player.pos.y < WATER_Y - 0.1
    player.underwater = inBasin && player.pos.y < -0.9
    if (feetBelow && feetWasAbove.current) audio.play('splash')
    feetWasAbove.current = !feetBelow
    const camUnder = inBasin && camera.position.y < WATER_Y
    if (camUnder !== wasIn.current) {
      wasIn.current = camUnder
      const st = useGame.getState()
      st.setUnderwater(camUnder)
      if (camUnder) st.addMemory('m_pool')
    }
  })
  return null
}

export default function Pool() {
  const world = useGame((s) => s.world)
  const travel = useGame((s) => s.travel)
  const frag = FRAG_SPOTS[world.poolFragmentSpot]
  const deckSpec = { tex: 'tiles' as const, scale: 1.2, color: '#f2fbff' }

  return (
    <>
      <color attach="background" args={['#a8d8e8']} />
      <fog attach="fog" args={['#a8d8e8', 8, 46]} />
      <hemisphereLight args={[world.tints.pool, '#203a4a', 0.75]} />
      <ambientLight intensity={0.25} />
      {[-7, 0, 7].map((x) => (
        <pointLight key={x} position={[x, 5.2, 0]} color="#e8fbff" intensity={12} distance={18} decay={2} />
      ))}
      <pointLight position={[0, -1.4, 0]} color="#7ae0ff" intensity={6} distance={10} decay={2} />

      <Room
        x0={-12}
        x1={12}
        z0={-8}
        z1={8}
        height={6}
        floor={deckSpec}
        wall={{ tex: 'tiles', scale: 1.2 }}
        ceiling={{ tex: 'plaster', scale: 3, color: '#e8f4fa' }}
        noFloor
        surface="tile"
      />
      {/* deck around the basin */}
      <FloorPlane x0={-12} x1={-BX} z0={-8} z1={8} spec={deckSpec} surface="tile" />
      <FloorPlane x0={BX} x1={12} z0={-8} z1={8} spec={deckSpec} surface="tile" />
      <FloorPlane x0={-BX} x1={BX} z0={BZ} z1={8} spec={deckSpec} surface="tile" />
      <FloorPlane x0={-BX} x1={BX} z0={-8} z1={-BZ} spec={deckSpec} surface="tile" />

      <Basin />
      <Water />
      <RubberRing />
      <UnderwaterWatcher />

      {[-8, -4, 0, 4, 8].map((x) => (
        <CeilingPanel key={x} position={[x, 5.97, 0]} size={[1.6, 0.6]} color="#f4feff" intensity={1.3} />
      ))}
      {[-10, 10].map((x) =>
        [-6, 6].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 3, z]}>
            <boxGeometry args={[0.5, 6, 0.5]} />
            <meshStandardMaterial color="#e0f2f8" />
          </mesh>
        )),
      )}

      <WallText text="THE WATER REMEMBERS" position={[0, 3.6, -7.98]} width={4} color="#2a6a8a" opacity={0.7} font="bold 80px 'Courier New', monospace" />

      {/* lifeguard chair */}
      <group position={[3, 0, -6]}>
        {[-0.4, 0.4].map((x) => (
          <mesh key={x} position={[x, 1, 0]}>
            <boxGeometry args={[0.08, 2, 0.08]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        ))}
        <mesh position={[0, 2, 0]}>
          <boxGeometry args={[0.9, 0.08, 0.6]} />
          <meshStandardMaterial color="#e86a6a" />
        </mesh>
      </group>
      <Chair position={[-9, 0, -5.5]} rotationY={0.4} color="#f0f0f8" />
      <Chair position={[-9.8, 0, 5]} rotationY={2.5} color="#f0f0f8" />
      <Note noteId="n_pool" position={[-9, 0.49, -5.5]} />

      {/* drain/ladder interaction for a memory-free strange line */}
      <Interactable id="pool-ladder" prompt="Touch the water" position={[-6.5, -0.3, -3.2]} onInteract={() => useGame.getState().showMessage('It is warm. That is the first wrong thing.')}>
        <mesh>
          <boxGeometry args={[0.6, 0.3, 0.3]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      </Interactable>

      <Pickup itemId="fragment_pool" position={frag} />

      <Door
        id="pool-underwater"
        position={[BX - 0.02, -DEPTH, 0]}
        rotationY={-Math.PI / 2}
        color="#d8f0f8"
        glow="#ff3a50"
        prompt="Open the door at the bottom of the pool"
        lockedCheck={() =>
          useGame.getState().hasItem('rusted_key') ? null : 'The door at the bottom of the pool is locked. The keyhole is full of sand.'
        }
        onOpen={() => travel('redroom', 'default', 'The rusted key turned by itself.')}
      />

      <Door
        id="pool-return"
        position={[-11.98, 0, 0]}
        rotationY={Math.PI / 2}
        color={world.doorColors[2]}
        onOpen={() => travel('hallway', hallSpawnFor(world, 'pool'))}
      />
    </>
  )
}
