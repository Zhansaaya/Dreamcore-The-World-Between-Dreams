import { motion } from 'framer-motion'
import { useGame } from '../store/gameStore'
import { NOTE_BY_ID } from '../game/story'

export function NoteReader() {
  const id = useGame((s) => s.readingNote)
  const world = useGame((s) => s.world)
  if (!id) return null
  const note = NOTE_BY_ID[id]
  const text = note.variants[world.noteVariant[id] ?? 0]
  return (
    <motion.div className="overlay note-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => useGame.getState().closeNote()}>
      <motion.div className="paper" initial={{ rotate: -4, y: 40, opacity: 0 }} animate={{ rotate: -1.5, y: 0, opacity: 1 }} transition={{ duration: 0.6 }}>
        <h3>{note.title}</h3>
        <p>{text}</p>
        <small>press E to put it down</small>
      </motion.div>
    </motion.div>
  )
}
