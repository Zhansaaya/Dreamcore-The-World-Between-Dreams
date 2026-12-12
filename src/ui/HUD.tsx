import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGame } from '../store/gameStore'
import { LOCATIONS } from '../world/locations'
import { fragmentCount } from '../systems/inventory'
import { TOTAL_FRAGMENTS } from '../game/story'
import { requestLock } from '../engine/pointerLock'

/** Crosshair, interaction prompt, atmospheric messages, location card. */
export function HUD() {
  const ui = useGame((s) => s.ui)
  const focused = useGame((s) => s.focused)
  const prompt = useGame((s) => s.prompt)
  const message = useGame((s) => s.message)
  const card = useGame((s) => s.locationCard)
  const locked = useGame((s) => s.locked)
  const underwater = useGame((s) => s.underwater)
  const frags = useGame((s) => fragmentCount(s.inventory))
  const [showCard, setShowCard] = useState(false)
  const [help, setHelp] = useState(true)
  // Pointer lock is granted asynchronously; only show the "click" hint if the
  // lock is really missing for a moment, so it never blinks during resume/start.
  const [showClickHint, setShowClickHint] = useState(false)

  useEffect(() => {
    if (!card) return
    setShowCard(true)
    const t = window.setTimeout(() => setShowCard(false), 4200)
    return () => clearTimeout(t)
  }, [card?.key])

  const playingUnlocked = ui === 'playing' && !locked
  useEffect(() => {
    if (!playingUnlocked) {
      setShowClickHint(false)
      return
    }
    const t = window.setTimeout(() => setShowClickHint(true), 700)
    return () => clearTimeout(t)
  }, [playingUnlocked])

  useEffect(() => {
    const t = window.setTimeout(() => setHelp(false), 14000)
    return () => clearTimeout(t)
  }, [])

  const playing = ui === 'playing'
  return (
    <div className="hud">
      {underwater && <div className="underwater" />}

      {playing && (
        <>
          <div className={`crosshair ${focused ? 'active' : ''}`} />
          <AnimatePresence>
            {focused && prompt && (
              <motion.div className="prompt" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <kbd>E</kbd> {prompt}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      <AnimatePresence mode="wait">
        {message && ui !== 'ending' && (
          <motion.div key={message.id} className="message" initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(6px)' }} transition={{ duration: 0.8 }}>
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCard && card && (
          <motion.div className="location-card" initial={{ opacity: 0, letterSpacing: '0.1em' }} animate={{ opacity: 1, letterSpacing: '0.5em' }} exit={{ opacity: 0 }} transition={{ duration: 2 }}>
            <span>LOCATION {LOCATIONS[card.id].index}</span>
            {LOCATIONS[card.id].name}
          </motion.div>
        )}
      </AnimatePresence>

      {ui !== 'ending' && (
        <div className="fragments" title="Dream Fragments">
          ◇ {frags}/{TOTAL_FRAGMENTS}
        </div>
      )}

      {playing && help && (
        <div className="controls-help">
          WASD move · SHIFT run · SPACE jump · E interact · TAB inventory · ESC pause
        </div>
      )}

      {playing && !locked && showClickHint && (
        <button type="button" className="click-to-look" onClick={() => requestLock()}>
          click to enter the dream
        </button>
      )}
    </div>
  )
}
