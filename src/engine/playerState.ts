import * as THREE from 'three'
import type { Surface } from '../game/types'

/**
 * Mutable player state. Kept outside React/Zustand on purpose:
 * it changes every frame and must not trigger re-renders.
 */
export const player = {
  pos: new THREE.Vector3(0, 0, 0),
  vel: new THREE.Vector3(),
  yaw: 0,
  pitch: 0,
  onGround: true,
  surface: 'wood' as Surface,
  underwater: false,
  playTime: 0,
}

export function setPlayer(pos: [number, number, number], yaw: number, pitch = 0) {
  player.pos.set(pos[0], pos[1], pos[2])
  player.vel.set(0, 0, 0)
  player.yaw = yaw
  player.pitch = pitch
  player.onGround = true
  player.underwater = false
}

/** Horizontal forward direction of the view. */
export function forward2D() {
  return { x: -Math.sin(player.yaw), z: -Math.cos(player.yaw) }
}

export const EYE_HEIGHT = 1.62
