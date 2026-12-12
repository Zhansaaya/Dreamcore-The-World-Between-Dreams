import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { interactables } from './interaction'
import { useGame } from '../store/gameStore'

interface Props {
  id: string
  prompt: string
  onInteract: () => void
  enabled?: boolean
  children: ReactNode
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
}

/** Wrap any meshes to make them focusable with the crosshair and usable with E. */
export function Interactable({ id, prompt, onInteract, enabled = true, children, position, rotation, scale }: Props) {
  const ref = useRef<THREE.Group>(null!)
  const latest = useRef({ prompt, onInteract, enabled })
  latest.current = { prompt, onInteract, enabled }

  useEffect(() => {
    const g = ref.current
    g.userData.interactId = id
    interactables.set(id, {
      id,
      object: g,
      prompt: () => latest.current.prompt,
      enabled: () => latest.current.enabled,
      onInteract: () => latest.current.onInteract(),
    })
    return () => {
      interactables.delete(id)
      const st = useGame.getState()
      if (st.focused === id) st.setFocused(null, '')
    }
  }, [id])

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      {children}
    </group>
  )
}
