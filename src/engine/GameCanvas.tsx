import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { SceneManager } from '../world/SceneManager'
import { PlayerController } from './PlayerController'
import { InteractionSystem } from '../systems/InteractionSystem'
import { PostEffects } from './PostEffects'
import { requestLock, isLocked } from './pointerLock'
import { useGame } from '../store/gameStore'

/** Game Engine root: renderer, scene, player, interaction and effects. */
export function GameCanvas() {
  const fov = useGame.getState().settings.fov
  return (
    <Canvas
      className="game-canvas"
      dpr={Math.min(window.devicePixelRatio || 1, 1.75)}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov, near: 0.1, far: 1100, position: [0, 1.6, 0] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
      onClick={() => {
        const st = useGame.getState()
        if (st.ui === 'playing' && !isLocked()) requestLock()
      }}
    >
      <SceneManager />
      <PlayerController />
      <InteractionSystem />
      <PostEffects />
    </Canvas>
  )
}
