/** Keyboard state shared by the player controller. */
export const keys = new Set<string>()
export const input = { jumpQueued: false }

let attached = false
export function attachKeyboard() {
  if (attached) return
  attached = true
  window.addEventListener('keydown', (e) => {
    keys.add(e.code)
    if (e.code === 'Space') {
      input.jumpQueued = true
      e.preventDefault()
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', () => keys.clear())
}

export function isDown(...codes: string[]) {
  return codes.some((c) => keys.has(c))
}
