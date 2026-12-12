/** Pointer lock is taken on document.body so it works before the canvas mounts. */
export function requestLock() {
  const el = document.body as HTMLElement & { requestPointerLock?: () => unknown }
  try {
    const p = el.requestPointerLock?.() as Promise<void> | undefined
    if (p && typeof (p as Promise<void>).catch === 'function') p.catch(() => {})
  } catch {
    /* browsers throttle re-locking right after ESC; the HUD offers a click-to-resume */
  }
}

export function exitLock() {
  if (document.pointerLockElement) document.exitPointerLock()
}

export function isLocked() {
  return !!document.pointerLockElement
}
