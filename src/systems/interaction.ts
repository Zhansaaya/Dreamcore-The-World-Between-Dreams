import type * as THREE from 'three'
import { useGame } from '../store/gameStore'

/** Interaction System — registry of everything the player can press E on. */
export interface InteractableEntry {
  id: string
  object: THREE.Object3D
  prompt: () => string
  enabled: () => boolean
  onInteract: () => void
}

export const interactables = new Map<string, InteractableEntry>()

export function triggerInteract() {
  const id = useGame.getState().focused
  if (!id) return
  const e = interactables.get(id)
  if (e && e.enabled()) e.onInteract()
}
