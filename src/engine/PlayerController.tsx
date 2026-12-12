import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type * as THREE from 'three'
import { player, EYE_HEIGHT } from './playerState'
import { keys, input } from './input'
import { getGround, resolveCollisions } from './physics'
import { useGame } from '../store/gameStore'
import { LOCATIONS } from '../world/locations'
import { audio } from '../systems/audio'

const WALK = 3.2
const RUN = 5.6
const JUMP = 6.2
const GRAVITY = 18
const RADIUS = 0.3
const HEIGHT = 1.7

/** Player Controller — WASD movement, run, jump, collisions, head bob, footsteps. */
export function PlayerController() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const bob = useRef({ phase: 0, amount: 0, lastStep: 0, roll: 0 })

  useEffect(() => {
    camera.rotation.order = 'YXZ'
  }, [camera])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const st = useGame.getState()
    if (st.ui === 'menu') return
    const playing = st.ui === 'playing' || st.ui === 'reading'
    if (playing) player.playTime += dt
    const active = st.ui === 'playing' && !st.fade

    if (!st.fade && st.ui !== 'ending') {
      // ---- input ----
      let ix = 0
      let iz = 0
      if (active) {
        if (keys.has('KeyW') || keys.has('ArrowUp')) iz += 1
        if (keys.has('KeyS') || keys.has('ArrowDown')) iz -= 1
        if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1
        if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1
      }
      const run = active && (keys.has('ShiftLeft') || keys.has('ShiftRight'))
      let speed = run ? RUN : WALK
      if (player.underwater) speed *= 0.55
      const len = Math.hypot(ix, iz)
      if (len > 0) {
        ix /= len
        iz /= len
      }
      const sin = Math.sin(player.yaw)
      const cos = Math.cos(player.yaw)
      const tx = (ix * cos - iz * sin) * speed
      const tz = (-ix * sin - iz * cos) * speed
      const accel = player.onGround ? 11 : 2.5
      const k = 1 - Math.exp(-accel * dt)
      player.vel.x += (tx - player.vel.x) * k
      player.vel.z += (tz - player.vel.z) * k

      if (input.jumpQueued) {
        if (active && player.onGround) {
          player.vel.y = player.underwater ? 3.5 : JUMP
          player.onGround = false
          audio.play('jump')
        }
        input.jumpQueued = false
      }

      const g = player.underwater ? GRAVITY * 0.35 : GRAVITY
      player.vel.y -= g * dt
      if (player.underwater && player.vel.y < -2.5) player.vel.y = -2.5

      // ---- integrate horizontal + walls ----
      player.pos.x += player.vel.x * dt
      player.pos.z += player.vel.z * dt
      resolveCollisions(player.pos, RADIUS, HEIGHT)

      // ---- integrate vertical + floors ----
      const wasGround = player.onGround
      const prevY = player.pos.y
      const prevVy = player.vel.y
      player.pos.y += player.vel.y * dt
      const ground = getGround(player.pos.x, player.pos.z, Math.max(prevY, player.pos.y))
      if (ground && player.vel.y <= 0 && (player.pos.y <= ground.y + 0.001 || (wasGround && player.pos.y - ground.y < 0.36))) {
        if (!wasGround && prevVy < -7) audio.play('land')
        player.pos.y = ground.y
        player.vel.y = 0
        player.onGround = true
        player.surface = ground.surface
      } else {
        player.onGround = false
      }

      if (player.pos.y < LOCATIONS[st.location].killY) st.respawn()
    }

    // ---- camera + head bob ----
    const b = bob.current
    const hSpeed = Math.hypot(player.vel.x, player.vel.z)
    const moving = player.onGround && hSpeed > 0.6 && st.ui === 'playing'
    const target = moving ? Math.min(1.4, hSpeed / WALK) : 0
    b.amount += (target - b.amount) * Math.min(1, dt * 6)
    if (moving) b.phase += dt * hSpeed * 2.15
    const stepIndex = Math.floor(b.phase / Math.PI)
    if (moving && stepIndex !== b.lastStep) {
      b.lastStep = stepIndex
      audio.footstep(player.underwater ? 'water' : player.surface, hSpeed > WALK + 0.5)
    }
    const scale = st.settings.headBob ? 1 : 0
    const by = Math.sin(b.phase * 2) * 0.035 * b.amount * scale
    const bx = Math.cos(b.phase) * 0.025 * b.amount * scale
    const cos = Math.cos(player.yaw)
    const sin = Math.sin(player.yaw)
    camera.position.set(player.pos.x + bx * cos, player.pos.y + EYE_HEIGHT + by, player.pos.z - bx * sin)
    b.roll += (bx * 0.35 - b.roll) * Math.min(1, dt * 8)
    camera.rotation.set(player.pitch, player.yaw, b.roll * scale)
    if (Math.abs(camera.fov - st.settings.fov) > 0.01) {
      camera.fov = st.settings.fov
      camera.updateProjectionMatrix()
    }
  })

  return null
}
