import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGame } from '../store/gameStore'
import { MenuScene } from './MenuScene'
import { SettingsPanel } from './SettingsPanel'
import { MemoriesPanel } from './MemoriesPanel'
import { requestLock } from '../engine/pointerLock'
import { audio } from '../systems/audio'

type Panel = null | 'memories' | 'settings' | 'credits'

export function MainMenu() {
  const [panel, setPanel] = useState<Panel>(null)
  const [confirm, setConfirm] = useState(false)
  const saveExists = useGame((s) => s.saveExists)

  const start = () => {
    if (saveExists && !confirm) {
      setConfirm(true)
      return
    }
    audio.init()
    useGame.getState().newDream()
    requestLock()
  }
  const cont = () => {
    audio.init()
    if (useGame.getState().continueDream()) requestLock()
  }

  return (
    <div className="menu">
      <MenuScene />
      <div className="menu-veil" />
      <motion.div className="menu-content" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 2.2 }}>
        <h1 className="title" data-text="DREAMCORE">
          DREAMCORE
        </h1>
        <p className="subtitle">THE WORLD BETWEEN DREAMS</p>
        <nav className="menu-buttons">
          <button type="button" onClick={start} onMouseEnter={() => audio.play('chime')}>
            {confirm ? 'Forget the current dream?' : 'New Dream'}
          </button>
          <button type="button" onClick={cont} disabled={!saveExists} onMouseEnter={() => audio.play('chime')}>
            Continue Dream
          </button>
          <button type="button" onClick={() => setPanel('memories')}>
            Memories
          </button>
          <button type="button" onClick={() => setPanel('settings')}>
            Settings
          </button>
          <button type="button" onClick={() => setPanel('credits')}>
            Credits
          </button>
        </nav>
        <p className="hint">headphones recommended · WASD · mouse · E · TAB · ESC</p>
      </motion.div>

      <AnimatePresence>
        {panel && (
          <motion.div className="panel-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPanel(null)}>
            <motion.div className="panel" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
              <h2>{panel === 'memories' ? 'Memories' : panel === 'settings' ? 'Settings' : 'Credits'}</h2>
              {panel === 'memories' && <MemoriesPanel />}
              {panel === 'settings' && <SettingsPanel />}
              {panel === 'credits' && (
                <div className="credits">
                  <p>
                    <strong>DREAMCORE — The World Between Dreams</strong>
                  </p>
                  <p>An atmospheric exploration game about rooms you have already seen.</p>
                  <p>Everything you see and hear is generated in code: geometry, textures, light, fog and every sound.</p>
                  <p className="dim">Built with React, TypeScript, Vite, Three.js, React Three Fiber, Drei, Zustand and Framer Motion.</p>
                  <p className="dim">Thank you for dreaming.</p>
                </div>
              )}
              <button type="button" className="close" onClick={() => setPanel(null)}>
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
