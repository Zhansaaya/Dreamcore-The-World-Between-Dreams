import { useEffect, type FC } from 'react'
import { useThree } from '@react-three/fiber'
import { useGame } from '../store/gameStore'
import type { LocationId } from '../game/types'
import Bedroom from '../locations/Bedroom'
import Hallway from '../locations/Hallway'
import Islands from '../locations/Islands'
import Playground from '../locations/Playground'
import Pool from '../locations/Pool'
import Library from '../locations/Library'
import RedRoom from '../locations/RedRoom'
import Exit from '../locations/Exit'

const SCENES: Record<LocationId, FC> = {
  bedroom: Bedroom,
  hallway: Hallway,
  islands: Islands,
  playground: Playground,
  pool: Pool,
  library: Library,
  redroom: RedRoom,
  exit: Exit,
}

/**
 * Compiles every shader of the freshly mounted location while the screen is
 * still covered by the fade, so objects never "pop in" or stutter when the
 * fade lifts. Lifts the boot fade after two rendered frames.
 */
function Warmup() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  useEffect(() => {
    try {
      gl.compile(scene, camera)
    } catch {
      /* compile is an optimisation only */
    }
    let r2 = 0
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => {
        if (useGame.getState().booting) useGame.setState({ booting: false, fade: false })
      })
    })
    return () => {
      cancelAnimationFrame(r1)
      cancelAnimationFrame(r2)
    }
  }, [gl, scene, camera])
  return null
}

/** Scene Manager — mounts exactly one location; remounting swaps colliders too. */
export function SceneManager() {
  const location = useGame((s) => s.location)
  const seed = useGame((s) => s.world.seed)
  const Scene = SCENES[location]
  const key = `${location}-${seed}`
  return (
    <>
      <Scene key={key} />
      <Warmup key={'warm-' + key} />
    </>
  )
}
