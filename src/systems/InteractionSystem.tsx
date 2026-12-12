import { useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { interactables } from './interaction'
import { useGame } from '../store/gameStore'

const CENTER = new THREE.Vector2(0, 0)
const REACH = 3.2

/** Raycasts from the screen centre every frame and updates the focused object. */
export function InteractionSystem() {
  const camera = useThree((s) => s.camera)
  const lastHit = useMemo(() => ({ t: 0 }), [])
  const ray = useMemo(() => {
    const r = new THREE.Raycaster()
    r.far = REACH
    return r
  }, [])

  useFrame(({ clock }) => {
    const st = useGame.getState()
    let found: string | null = null
    let prompt = ''
    if (st.ui === 'playing' && !st.fade) {
      const objs: THREE.Object3D[] = []
      interactables.forEach((e) => {
        if (e.enabled() && e.object.visible) objs.push(e.object)
      })
      if (objs.length) {
        ray.setFromCamera(CENTER, camera)
        const hits = ray.intersectObjects(objs, true)
        for (const h of hits) {
          let o: THREE.Object3D | null = h.object
          let visible = true
          while (o && o.userData.interactId === undefined) {
            if (!o.visible) visible = false
            o = o.parent
          }
          if (!o || !visible) continue
          const e = interactables.get(o.userData.interactId as string)
          if (e) {
            found = e.id
            prompt = e.prompt()
            break
          }
        }
      }
    }
    const t = clock.elapsedTime
    if (found) lastHit.t = t
    // Small grace period: when the crosshair grazes the edge of an object the ray
    // can miss for a frame or two; keeping focus avoids the prompt blinking.
    else if (st.focused && st.ui === 'playing' && !st.fade && t - lastHit.t < 0.15 && interactables.get(st.focused)?.enabled()) return
    if (found !== st.focused || prompt !== st.prompt) st.setFocused(found, prompt)
  })
  return null
}
