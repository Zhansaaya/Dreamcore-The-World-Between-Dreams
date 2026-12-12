import { useEffect } from 'react'
import { useGame } from '../store/gameStore'
import { attachKeyboard } from './input'
import { attachMouseLook } from './CameraController'
import { requestLock, exitLock } from './pointerLock'
import { triggerInteract } from '../systems/interaction'
import { audio } from '../systems/audio'

/** Global keys: E interact, TAB inventory, ESC pause; pointer-lock bookkeeping; autosave. */
export function useGlobalControls() {
  useEffect(() => {
    attachKeyboard()
    attachMouseLook()

    const onKey = (e: KeyboardEvent) => {
      const st = useGame.getState()
      if (e.code === 'Tab') {
        e.preventDefault()
        if (st.ui === 'playing') {
          st.setUI('inventory')
          exitLock()
        } else if (st.ui === 'inventory') {
          st.setUI('playing')
          requestLock()
        }
        return
      }
      if (e.repeat) return
      if (e.code === 'KeyE') {
        if (st.ui === 'playing') triggerInteract()
        else if (st.ui === 'reading') st.closeNote()
        return
      }
      if (e.code === 'Enter' && st.ui === 'reading') {
        st.closeNote()
        return
      }
      if (e.code === 'Escape') {
        if (st.ui === 'playing') {
          st.setUI('paused')
          exitLock()
        } else if (st.ui === 'paused' || st.ui === 'inventory') {
          st.setUI('playing')
          requestLock()
        } else if (st.ui === 'reading') {
          st.closeNote()
        }
      }
    }

    const onLockChange = () => {
      const locked = !!document.pointerLockElement
      const st = useGame.getState()
      st.setLocked(locked)
      if (!locked && (st.ui === 'playing' || st.ui === 'reading')) {
        if (st.ui === 'reading') st.closeNote()
        useGame.getState().setUI('paused')
      }
    }

    // Any first click anywhere unlocks audio (autoplay policy).
    const unlockAudio = () => audio.init()

    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerlockchange', onLockChange)
    window.addEventListener('pointerdown', unlockAudio)
    window.addEventListener('keydown', unlockAudio)

    const autosave = window.setInterval(() => {
      const st = useGame.getState()
      if (st.ui === 'playing' && !st.fade) st.saveGame()
    }, 15000)
    const beforeUnload = () => {
      const st = useGame.getState()
      if (st.ui !== 'menu' && st.ui !== 'ending') st.saveGame()
    }
    window.addEventListener('beforeunload', beforeUnload)
    // Save when the tab is hidden / the window is minimised (e.g. before sleep).
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') beforeUnload()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerlockchange', onLockChange)
      window.removeEventListener('pointerdown', unlockAudio)
      window.removeEventListener('keydown', unlockAudio)
      window.removeEventListener('beforeunload', beforeUnload)
      document.removeEventListener('visibilitychange', onVisibility)
      clearInterval(autosave)
    }
  }, [])

  // Keep the audio mix in sync with the settings.
  const settings = useGame((s) => s.settings)
  useEffect(() => {
    audio.applyVolumes(settings)
  }, [settings])
}
