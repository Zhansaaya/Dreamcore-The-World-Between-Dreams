import { useMemo } from 'react'
import { loadProfile } from '../systems/save'
import { ENDINGS, MEMORIES, NOTE_BY_ID } from '../game/story'
import type { EndingId } from '../game/types'

/** Everything ever remembered, across all dreams. */
export function MemoriesPanel() {
  const p = useMemo(() => loadProfile(), [])
  const allMem = Object.keys(MEMORIES)
  const allEnd = Object.keys(ENDINGS) as EndingId[]
  return (
    <div className="memories-panel">
      <p className="dim">
        Dreams begun: {p.dreams} · Memories: {p.memories.length}/{allMem.length} · Notes: {p.notes.length}/{Object.keys(NOTE_BY_ID).length} · Endings: {p.endings.length}/{allEnd.length}
      </p>
      <h3>Endings</h3>
      <ul className="endings-list">
        {allEnd.map((e) => (
          <li key={e} className={p.endings.includes(e) ? '' : 'locked'}>
            {p.endings.includes(e) ? ENDINGS[e].title : '? ? ?'}
          </li>
        ))}
      </ul>
      <h3>Memories</h3>
      <div className="memory-grid">
        {allMem.map((id) =>
          p.memories.includes(id) ? (
            <div key={id} className="memory-card">
              <strong>{MEMORIES[id].title}</strong>
              <span>{MEMORIES[id].text}</span>
            </div>
          ) : (
            <div key={id} className="memory-card locked">
              <strong>— forgotten —</strong>
            </div>
          ),
        )}
      </div>
    </div>
  )
}
