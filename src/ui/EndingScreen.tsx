import { motion } from 'framer-motion'
import { useGame } from '../store/gameStore'
import { ENDINGS, TOTAL_FRAGMENTS } from '../game/story'
import { fragmentCount } from '../systems/inventory'
import { loadProfile } from '../systems/save'
import { player } from '../engine/playerState'
import { requestLock } from '../engine/pointerLock'

export function EndingScreen() {
  const ending = useGame((s) => s.ending)
  const inventory = useGame((s) => s.inventory)
  const notes = useGame((s) => s.notesRead.length)
  const memories = useGame((s) => s.memories.length)
  if (!ending) return null
  const e = ENDINGS[ending]
  const found = loadProfile().endings.length
  const mins = Math.max(1, Math.round(player.playTime / 60))
  return (
    <motion.div className={`overlay ending ending-${ending}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 3 }}>
      <motion.div className="ending-content" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.5, duration: 2.5 }}>
        <p className="dim">ENDING</p>
        <h1>{e.title}</h1>
        <p className="ending-text">{e.text}</p>
        <p className="dim stats">
          {mins} min · {fragmentCount(inventory)}/{TOTAL_FRAGMENTS} fragments · {notes} notes · {memories} memories · endings found {found}/4
        </p>
        <nav className="menu-buttons small">
          <button
            type="button"
            onClick={() => {
              useGame.getState().newDream()
              requestLock()
            }}
          >
            {ending === 'loop' ? 'Wake up again' : 'New Dream'}
          </button>
          <button type="button" onClick={() => useGame.getState().toMenu()}>
            Main Menu
          </button>
        </nav>
      </motion.div>
    </motion.div>
  )
}
