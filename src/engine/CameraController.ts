import { player } from './playerState'
import { useGame } from '../store/gameStore'

/** Camera Controller — mouse look while the pointer is locked. */
const PITCH_LIMIT = 1.45
let attached = false

export function attachMouseLook() {
  if (attached) return
  attached = true
  document.addEventListener('mousemove', (e) => {
    if (!document.pointerLockElement) return
    const st = useGame.getState()
    if (st.ui !== 'playing' || st.fade) return
    // Chrome occasionally reports huge spikes on lock; ignore them.
    const mx = Math.max(-250, Math.min(250, e.movementX))
    const my = Math.max(-250, Math.min(250, e.movementY))
    const k = 0.0021 * st.settings.sensitivity
    player.yaw -= mx * k
    player.pitch -= my * k
    if (player.pitch > PITCH_LIMIT) player.pitch = PITCH_LIMIT
    if (player.pitch < -PITCH_LIMIT) player.pitch = -PITCH_LIMIT
  })
}
