import { useState } from 'react'
import { motion } from 'framer-motion'
import { useGame } from '../store/gameStore'
import { SettingsPanel } from './SettingsPanel'
import { requestLock } from '../engine/pointerLock'
import { player } from '../engine/playerState'
import { LOCATIONS } from '../world/locations'

function fmt(t: number) {
  const h = Math.floor(t / 3600)
  const m = Math.floor((t % 3600) / 60)
  const s = Math.floor(t % 60)
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function PauseMenu() {
  const [settings, setSettings] = useState(false)
  const location = useGame((s) => s.location)
  const resume = () => {
    useGame.getState().setUI('playing')
    requestLock()
  }
  return (
    <motion.div className="overlay pause" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="panel">
        <h2>Paused</h2>
        <p className="dim">
          {LOCATIONS[location].index} — {LOCATIONS[location].name} · dreaming for {fmt(player.playTime)}
        </p>
        {settings ? (
          <>
            <SettingsPanel />
            <button type="button" className="close" onClick={() => setSettings(false)}>
              Back
            </button>
          </>
        ) : (
          <nav className="menu-buttons small">
            <button type="button" onClick={resume}>
              Resume
            </button>
            <button
              type="button"
              onClick={() => {
                useGame.getState().setUI('inventory')
              }}
            >
              Inventory & Journal
            </button>
            <button type="button" onClick={() => setSettings(true)}>
              Settings
            </button>
            <button
              type="button"
              onClick={() => {
                useGame.getState().saveGame()
                useGame.getState().showMessage('Dream saved.')
              }}
            >
              Save
            </button>
            <button type="button" onClick={() => useGame.getState().toMenu()}>
              Save & return to menu
            </button>
          </nav>
        )}
        <div className="controls-list">
          <span>
            <kbd>W A S D</kbd> move
          </span>
          <span>
            <kbd>Shift</kbd> run
          </span>
          <span>
            <kbd>Space</kbd> jump
          </span>
          <span>
            <kbd>E</kbd> interact
          </span>
          <span>
            <kbd>Tab</kbd> inventory
          </span>
          <span>
            <kbd>Esc</kbd> pause
          </span>
        </div>
      </div>
    </motion.div>
  )
}
