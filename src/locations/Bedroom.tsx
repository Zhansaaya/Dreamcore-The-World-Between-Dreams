import { useRef, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useGame } from '../store/gameStore'
import { Room, Block } from './shared/Room'
import { Door } from './shared/Door'
import { Note } from './shared/Note'
import { WallText } from './shared/WallText'
import { SkyDome, Moon, CloudField, FloatingIsland, FloatingDoor, DreamParticles } from './shared/Sky'
import { TVSet, type TVImage } from './props/TVSet'
import { Clock } from './props/Clock'
import { Mirror } from './props/Mirror'
import { Photo } from './props/Photo'
import { Bed, Lamp, Rug } from './props/Furniture'
import { Interactable } from '../systems/Interactable'
import { player, forward2D } from '../engine/playerState'

/** The figure the TV shows standing behind you. It's gone when you turn around. */
function TVGhost({ trigger }: { trigger: MutableRefObject<number> }) {
  const ref = useRef<THREE.Group>(null!)
  const camera = useThree((s) => s.camera)
  const state = useRef({ seen: 0, active: false, until: 0 })
  const v = useRef({ dir: new THREE.Vector3(), fwd: new THREE.Vector3() })
  useFrame(({ clock }) => {
    const s = state.current
    const t = clock.elapsedTime
    if (trigger.current !== s.seen) {
      s.seen = trigger.current
      const f = forward2D()
      ref.current.position.set(player.pos.x - f.x * 1.3, 0, player.pos.z - f.z * 1.3)
      ref.current.rotation.y = player.yaw
      s.active = true
      s.until = t + 4
    }
    if (s.active) {
      const { dir, fwd } = v.current
      dir.copy(ref.current.position).sub(camera.position).setY(0).normalize()
      camera.getWorldDirection(fwd)
      fwd.setY(0).normalize()
      if (dir.dot(fwd) > 0.25 || t > s.until) {
        if (dir.dot(fwd) > 0.25) useGame.getState().showMessage('Nobody is there.')
        s.active = false
      }
    }
    ref.current.visible = s.active
  })
  return (
    <group ref={ref} visible={false}>
      <mesh position={[0, 0.95, 0]}>
        <capsuleGeometry args={[0.22, 1.3, 4, 10]} />
        <meshStandardMaterial color="#07040c" roughness={1} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 2.0, 0]}>
        <sphereGeometry args={[0.17, 12, 10]} />
        <meshStandardMaterial color="#07040c" transparent opacity={0.9} />
      </mesh>
    </group>
  )
}

/** Everything visible through the window: an impossible purple sky. */
function OutsideView() {
  return (
    <group>
      <SkyDome top="#141033" middle="#5b4a9c" bottom="#efb0d4" radius={500} />
      <Moon position={[30, 90, -330]} radius={55} />
      <FloatingIsland position={[-26, -6, -70]} radius={8} bob={0.8}>
        <FloatingDoor position={[0, 0, 0]} scale={2} />
      </FloatingIsland>
      <FloatingIsland position={[38, 6, -120]} radius={14} bob={1}>
        <mesh position={[0, 4, 0]}>
          <boxGeometry args={[6, 8, 6]} />
          <meshStandardMaterial color="#e8dcf0" />
        </mesh>
      </FloatingIsland>
      <FloatingIsland position={[6, -18, -55]} radius={5} bob={0.6} />
      <CloudField count={24} area={180} y={-25} spread={8} scale={50} seed={11} />
    </group>
  )
}

export default function Bedroom() {
  const world = useGame((s) => s.world)
  const travel = useGame((s) => s.travel)
  const ghostTrigger = useRef(0)
  const tint = world.tints.bedroom

  const onImage = (img: TVImage) => {
    if (img === 'silhouette') ghostTrigger.current++
  }

  return (
    <>
      <color attach="background" args={['#2a2350']} />
      <fog attach="fog" args={['#2a2350', 10, 400]} />
      <hemisphereLight args={[tint, '#2a2040', 0.7]} />
      <ambientLight intensity={0.18} />
      <pointLight position={[0, 1.8, -5]} color="#c8b4ff" intensity={14} distance={12} decay={2} />

      <Room
        x0={-3}
        x1={3}
        z0={-3.5}
        z1={3.5}
        height={2.8}
        floor={{ tex: 'wood', scale: 2.5, color: '#c4b4cc' }}
        wall={{ tex: 'wallpaper', scale: 1.4, color: '#f0e4f0' }}
        ceiling={{ tex: 'plaster', scale: 3 }}
        surface="wood"
        holes={{ n: [{ at: 0, width: 2.2, bottom: 0.8, top: 2.2 }] }}
      />
      {/* window frame & sill */}
      <group position={[0, 0, -3.5]}>
        <mesh position={[0, 0.78, 0.08]}>
          <boxGeometry args={[2.4, 0.06, 0.3]} />
          <meshStandardMaterial color="#efe6f4" />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[0.05, 1.4, 0.06]} />
          <meshStandardMaterial color="#efe6f4" />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[2.2, 0.05, 0.06]} />
          <meshStandardMaterial color="#efe6f4" />
        </mesh>
        <Interactable
          id="bedroom-window"
          prompt="Look outside"
          onInteract={() => {
            const st = useGame.getState()
            st.showMessage("There's no street outside. There never was.")
            st.addMemory('m_window')
          }}
        >
          <mesh position={[0, 1.5, -0.02]}>
            <planeGeometry args={[2.2, 1.4]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.04} depthWrite={false} />
          </mesh>
        </Interactable>
      </group>
      <OutsideView />

      <Bed position={[2.2, 0, -1.6]} blanket="#b9a3d6" />
      <Block position={[2.55, 0, -3.05]} size={[0.6, 0.55, 0.5]} color="#7a6070" />
      <Lamp position={[2.7, 0.55, -3.1]} intensity={2.5} />
      <Photo position={[2.35, 0.55, -3.05]} rotationY={-0.5} visitsKey="bedroom" />
      <Note noteId="n_bedroom" position={[2.5, 0.565, -2.9]} />

      <Block position={[-2.65, 0, -2.6]} size={[0.7, 2.1, 1.4]} color="#6a5a74" />
      <Block position={[-2.7, 0, -0.6]} size={[0.6, 0.5, 1.2]} color="#5a4a60" />
      <TVSet id="bedroom-tv" position={[-2.65, 0.5, -0.6]} rotationY={Math.PI / 2} first="silhouette" onImage={onImage} />
      <Mirror id="bedroom-mirror" position={[-2.97, 0, 1.9]} rotationY={Math.PI / 2} />

      <Rug position={[0, 0.005, 0.3]} size={[2.6, 1.8]} />
      <WallText text="YOU WERE HERE BEFORE." position={[-0.9, 1.45, 3.48]} rotationY={Math.PI} width={2.4} />
      <Clock position={[-0.9, 2.3, 3.47]} rotationY={Math.PI} />

      <Door id="bedroom-door" position={[1.8, 0, 3.47]} rotationY={Math.PI} color={world.doorColors[0]} onOpen={() => travel('hallway', 'default')} />

      <DreamParticles count={70} area={2.8} height={2.6} size={0.03} color="#e8dcff" />
      <TVGhost trigger={ghostTrigger} />
    </>
  )
}
