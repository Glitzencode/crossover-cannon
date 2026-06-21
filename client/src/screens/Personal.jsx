import React, { useState, useEffect } from 'react'
import { useAuthStore } from '../store/auth'
import { api } from '../lib/api'
import styles from './Personal.module.css'

const DEFAULT_BOUNDARIES = [
  { id: 'b1', label: 'No horror / graphic violence', active: false },
  { id: 'b2', label: 'No romantic subplots', active: false },
  { id: 'b3', label: 'Keep my character away from combat', active: false },
  { id: 'b4', label: "Don't write my character's internal thoughts", active: false },
  { id: 'b5', label: 'No permadeath for my character', active: false },
  { id: 'b6', label: 'Pause before major lore reveals', active: false },
]

const TABS = ['Private Notes', 'My Limits']

export default function Personal() {
  const { user } = useAuthStore()
  const [tab, setTab] = useState(0)

  // Notes
  const [notes, setNotes] = useState([])
  const [noteInput, setNoteInput] = useState('')

  // Boundaries
  const [boundaries, setBoundaries] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('scribbylinth_limits') || 'null') || DEFAULT_BOUNDARIES
    } catch { return DEFAULT_BOUNDARIES }
  })
  const [customLimit, setCustomLimit] = useState('')

  useEffect(() => {
    api.getNotes().then(setNotes).catch(() => {})
  }, [])

  async function addNote(e) {
    e.preventDefault()
    if (!noteInput.trim()) return
    const note = await api.addNote({ content: noteInput.trim() })
    setNotes(prev => [...prev, note])
    setNoteInput('')
  }

  async function deleteNote(id) {
    await api.deleteNote(id)
    setNotes(prev => prev.filter(n => n.id !== id))
  }

  function toggleBoundary(id) {
    const next = boundaries.map(b => b.id === id ? { ...b, active: !b.active } : b)
    setBoundaries(next)
    localStorage.setItem('scribbylinth_limits', JSON.stringify(next))
  }

  function addCustomLimit(e) {
    e.preventDefault()
    if (!customLimit.trim()) return
    const next = [...boundaries, { id: 'c' + Date.now(), label: customLimit.trim(), active: true }]
    setBoundaries(next)
    localStorage.setItem('scribbylinth_limits', JSON.stringify(next))
    setCustomLimit('')
  }

  function removeCustom(id) {
    const next = boundaries.filter(b => b.id !== id)
    setBoundaries(next)
    localStorage.setItem('scribbylinth_limits', JSON.stringify(next))
  }

  const active = boundaries.filter(b => b.active)

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>My Scroll</h1>
        <div className={styles.subtitle}>Private to you · not visible to other party members</div>
      </div>

      <div className={styles.tabs}>
        {TABS.map((t, i) => (
          <button key={t} className={[styles.tab, tab === i ? styles.tabActive : ''].join(' ')} onClick={() => setTab(i)}>
            {t}
          </button>
        ))}
      </div>

      {/* PRIVATE NOTES */}
      {tab === 0 && (
        <div className={styles.panel}>
          <div className="section-label">Your private thoughts, theories, and plans</div>
          <div className={styles.noteHint}>
            Only visible on this device. Use this to track your character's inner arc, secret knowledge, or things you don't want to share with the circle yet.
          </div>

          <div className={styles.noteList}>
            {notes.length === 0 && (
              <div className={styles.empty}>Your scroll is blank. What do you know that the others don't?</div>
            )}
            {notes.map(n => (
              <div key={n.id} className={styles.noteItem}>
                <div className={styles.noteText}>{n.content}</div>
                <div className={styles.noteMeta}>{new Date(n.created_at).toLocaleDateString()}</div>
                <button className="btn btn-sm btn-danger" onClick={() => deleteNote(n.id)}>✕</button>
              </div>
            ))}
          </div>

          <form onSubmit={addNote} className={styles.noteForm}>
            <textarea
              placeholder="Write privately to yourself..."
              value={noteInput}
              onChange={e => setNoteInput(e.target.value)}
              rows={3}
              style={{ resize: 'none' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">Inscribe ✦</button>
            </div>
          </form>
        </div>
      )}

      {/* LIMITS */}
      {tab === 1 && (
        <div className={styles.panel}>
          <div className="section-label">Your personal limits for this session</div>
          <div className={styles.limitsHint}>
            These are stored only on your device. Activate any that apply to you, then share your active limits with your circle so everyone can hold them together.
          </div>

          {active.length > 0 && (
            <div className={styles.activeBox}>
              <div className={styles.activeLabel}>Your active limits</div>
              {active.map(b => (
                <div key={b.id} className={styles.activeLimitItem}>
                  <span className={styles.activeGlyph}>⚑</span>
                  <span>{b.label}</span>
                </div>
              ))}
            </div>
          )}

          <div className={styles.limitList}>
            {boundaries.map(b => (
              <div key={b.id} className={`${styles.limitItem} ${b.active ? styles.limitActive : ''}`}>
                <button
                  className={styles.limitToggle}
                  onClick={() => toggleBoundary(b.id)}
                  aria-label={b.active ? 'Deactivate' : 'Activate'}
                >
                  <span className={styles.limitCheck}>{b.active ? '✦' : '○'}</span>
                </button>
                <span className={styles.limitLabel}>{b.label}</span>
                {b.id.startsWith('c') && (
                  <button className="btn btn-sm btn-danger" onClick={() => removeCustom(b.id)}>✕</button>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={addCustomLimit} className={styles.customForm}>
            <div className="section-label">Add a custom limit</div>
            <div className={styles.formRow}>
              <input
                placeholder="Describe your limit..."
                value={customLimit}
                onChange={e => setCustomLimit(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">Add ✦</button>
            </div>
          </form>

          <div className={styles.safetyNote}>
            <div className={styles.safetyTitle}>The X-Card</div>
            <p>At any point during your session, any player can call out <strong>"X"</strong> — verbally or in Party Chat — to immediately pause and revisit a scene or topic. No explanations needed. The X-Card is always valid.</p>
          </div>
        </div>
      )}
    </div>
  )
}
