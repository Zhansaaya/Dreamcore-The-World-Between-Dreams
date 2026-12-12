import { useEffect } from 'react'
import { useGame } from '../store/gameStore'
import { Room } from './shared/Room'
import { Door } from './shared/Door'
import { Note } from './shared/Note'
import { WallText } from './shared/WallText'
import { SkyDome, Moon } from './shared/Sky'
import { Mirror } from './props/Mirror'
import { Photo } from './props/Photo'
import { Bed, Lamp, Rug, Table } from './props/Furniture'
import { Interactable } from '../systems/Interactable'
import { fragmentCount } from '../systems/inventory'
import { TOTAL_FRAGMENTS } from '../game/story'

/**
 * The Exit. A warm, ordinary house — almost too ordinary.
 * Three ways out: the light (awakening or the loop), the bed (sleep again),
 * and the mirror (the secret ending, if you carry the moon and remember M.).
 */
export default function Exit() {
  const world = useGame((s) => s.world)

  useEffect(() => {
    const st = useGame.getState()
    const t = window.setTimeout(() => st.addMemory('m_home'), 4000)
    return () => clearTimeout(t)
  }, [])

  const walkOut = () => {
    const st = useGame.getState()
    const n = fragmentCount(st.inventory)
    st.triggerEnding(n >= TOTAL_FRAGMENTS ? 'awakening' : 'loop')
  }

  const mirror = () => {
    const st = useGame.getState()
    const shard = st.hasItem('moon_shard')
    if (shard && st.flags.secretMemory) {
      st.showMessage('The moon shard grows warm. The reflection behind you is not this room.', 3000)
      window.setTimeout(() => useGame.getState().triggerEnding('between'), 3200)
    } else if (shard) st.showMessage('The moon shard hums against the glass. Something is missing. A name, maybe.')
    else st.showMessage('Your reflection is smiling. You are not.')
  }

  return (
    <>
      <color attach="background" args={['#fff4e2']} />
      <fog attach="fog" args={['#fff1dc', 12, 160]} />
      <hemisphereLight args={[world.tints.exit, '#a89888', 1.0]} />
      <ambientLight intensity={0.35} />
      <pointLight position={[4.8, 1.8, -1.5]} color="#fff0d0" intensity={12} distance={10} decay={2} />

      <Room
        x0={-4}
        x1={4}
        z0={-5}
        z1={5}
        height={2.8}
        floor={{ tex: 'wood', scale: 2.5, color: '#e8d8c8' }}
        wall={{ tex: 'wallpaper', scale: 1.4 }}
        ceiling={{ tex: 'plaster', scale: 3, color: '#fffaf2' }}
        surface="wood"
        holes={{ e: [{ at: -1.5, width: 1.8, bottom: 0.9, top: 2.1 }] }}
      />
      {/* window view: bright and almost normal — except the moon is still there */}
      <SkyDome top="#c8d8f0" middle="#fff0dc" bottom="#ffffff" radius={400} />
      <Moon position={[260, 60, -40]} radius={30} opacity={0.35} halo="#ffffff" />
      <mesh position={[4.02, 1.5, -1.5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.8, 0.05]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      <Bed position={[2.6, 0, 3.4]} rotationY={Math.PI} blanket="#e8c8d0" />
      <Interactable id="exit-bed" prompt="Lie down and sleep" position={[2.6, 0.7, 3.4]} onInteract={() => useGame.getState().triggerEnding('sleep')}>
        <mesh>
          <boxGeometry args={[1.3, 0.3, 1.9]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      </Interactable>
      <Lamp position={[3.4, 0, 1.9]} intensity={2} />

      <Mirror id="exit-mirror" position={[-3.97, 0, 0.5]} rotationY={Math.PI / 2} prompt="Look into the mirror" onInteract={mirror} />

      <Table position={[-2.6, 0, -3.2]} size={[1.4, 0.8]} color="#a8886a" />
      <Note noteId="n_exit" position={[-2.4, 0.78, -3.1]} />
      <Photo position={[-3, 0.76, -3.3]} visitsKey="exit" />
      <Rug position={[0, 0.005, 0]} size={[3, 2]} />

      <WallText text="YOU WERE HERE BEFORE." position={[0, 1.6, 4.98]} rotationY={Math.PI} width={2.4} color="#a08070" opacity={0.16} />

      <Door
        id="exit-front-door"
        position={[0, 0, -4.97]}
        color="#f8f4ec"
        glow="#ffffff"
        emissive={0.1}
        prompt="Walk into the light"
        onOpen={walkOut}
      />
    </>
  )
}
