import { useGame } from '../store/gameStore'

/** Black dissolve with a short glitch used for every location transition. */
export function FadeOverlay() {
  const fade = useGame((s) => s.fade)
  return <div className={`fade ${fade ? 'on' : ''}`} />
}
