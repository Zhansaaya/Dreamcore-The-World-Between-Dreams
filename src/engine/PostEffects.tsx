import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { EffectComposer, Bloom, ChromaticAberration, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { useGame } from '../store/gameStore'

/** Bloom, film grain, chromatic aberration (with rare glitch spikes), vignette. */
export function PostEffects() {
  const s = useGame((st) => st.settings)
  const underwater = useGame((st) => st.underwater)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chroma = useRef<any>(null)
  const offset = useMemo(() => new THREE.Vector2(0.0011, 0.0007), [])
  const current = useRef(0.0008)

  // No random per-frame spikes (they read as screen flicker). Instead a slow,
  // eased "tape drift" that swells and fades over several seconds.
  useFrame(({ clock }, dt) => {
    const c = chroma.current
    if (!c || !c.offset) return
    const t = clock.elapsedTime
    const base = s.chromatic ? 0.0008 : 0
    const drift = s.vhs ? Math.pow(Math.max(0, Math.sin(t * 0.21) * Math.sin(t * 0.13)), 3) * 0.6 : 0
    const target = base * (1 + drift) * (underwater ? 1.8 : 1)
    current.current += (target - current.current) * Math.min(1, dt * 2)
    c.offset.set(current.current, current.current * 0.6)
  })

  if (!s.bloom && !s.grain && !s.chromatic && !s.vhs) return null

  return (
    <EffectComposer multisampling={4}>
      <Bloom intensity={s.bloom ? 0.7 : 0} luminanceThreshold={0.7} luminanceSmoothing={0.25} mipmapBlur />
      <ChromaticAberration
        ref={chroma}
        offset={offset}
        radialModulation={false}
        modulationOffset={0}
        blendFunction={BlendFunction.NORMAL}
      />
      <Noise opacity={s.grain ? 0.035 : 0} />
      <Vignette eskil={false} offset={0.25} darkness={0.78} />
    </EffectComposer>
  )
}
