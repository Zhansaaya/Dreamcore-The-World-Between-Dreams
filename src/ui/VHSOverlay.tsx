import { useEffect, useRef } from 'react'
import { useGame } from '../store/gameStore'
import { player } from '../engine/playerState'

function tc(t: number) {
  const h = Math.floor(t / 3600)
  const m = Math.floor((t % 3600) / 60)
  const s = Math.floor(t % 60)
  const f = Math.floor((t % 1) * 30)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`
}

/** Scanlines, tracking band and the on-screen display of an old tape. */
export function VHSOverlay() {
  const vhs = useGame((s) => s.settings.vhs)
  const ui = useGame((s) => s.ui)
  const timeRef = useRef<HTMLSpanElement>(null)
  const showOsd = vhs && ui !== 'menu'
  useEffect(() => {
    if (!showOsd) return
    let raf = 0
    let last = ''
    const loop = () => {
      const v = 'SP ' + tc(player.playTime)
      if (v !== last && timeRef.current) {
        last = v
        timeRef.current.textContent = v
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [showOsd])
  if (!vhs) return null
  return (
    <div className="vhs" aria-hidden>
      <div className="scanlines" />
      <div className="tracking" />
      {ui !== 'menu' && (
        <div className="osd">
          <span>{ui === 'paused' || ui === 'inventory' ? '❚❚ PAUSE' : '▶ PLAY'}</span>
          <span ref={timeRef}>SP 00:00:00:00</span>
        </div>
      )}
      {ui !== 'menu' && <div className="osd-date">NOV. 28 1997 · AM 3:33</div>}
    </div>
  )
}
