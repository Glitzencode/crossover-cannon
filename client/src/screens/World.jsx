import React, { useState, useEffect, useCallback } from 'react'
import { useAuthStore } from '../store/auth'
import { api } from '../lib/api'
import styles from './World.module.css'

const TABS = ['Agreements', 'Pockets', 'Echo Figures', 'Disputes']
const ERAS = ['Ancient', 'Classical', 'Medieval', 'Renaissance', 'Modern', 'Recent']

function useWorldData(fetcher, deps = []) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    try { setData(await fetcher()) } finally { setLoading(false) }
  }, deps)
  useEffect(() => { load() }, [load])
  return [data, setData, loading, load]
}

export default function World() {
  const [tab, setTab] = useState(0)
  const { user } = useAuthStore()

  const [agreements, setAgreements, , reloadA] = useWorldData(api.getAgreements)
  const [pockets, setPockets, , reloadP] = useWorldData(api.getPockets)
  const [figures, setFigures, , reloadF] = useWorldData(api.getFigures)
  const [disputes, setDisputes, , reloadD] = useWorldData(api.getDisputes)

  // Agreement form
  const [agreeText, setAgreeText] = useState('')
  const [agreeAuthor, setAgreeAuthor] = useState(user?.name || '')

  // Pocket form
  const [pocketName, setPocketName] = useState('')
  const [pocketBuilder, setPocketBuilder] = useState(user?.name || '')
  const [pocketDesc, setPocketDesc] = useState('')

  // Figure form
  const [figName, setFigName] = useState('')
  const [figEra, setFigEra] = useState('Ancient')
  const [figRole, setFigRole] = useState('')

  // Dispute form
  const [dispText, setDispText] = useState('')
  const [dispStakes, setDispStakes] = useState('')

  const [exporting, setExporting] = useState(false)

  async function addAgreement(e) {
    e.preventDefault()
    if (!agreeText.trim()) return
    await api.addAgreement({ text: agreeText.trim(), author: agreeAuthor.trim() || user?.name })
    setAgreeText('')
    reloadA()
  }

  async function addPocket(e) {
    e.preventDefault()
    if (!pocketName.trim()) return
    await api.addPocket({ name: pocketName.trim(), builder: pocketBuilder.trim() || user?.name, description: pocketDesc.trim() })
    setPocketName(''); setPocketDesc('')
    reloadP()
  }

  async function addFigure(e) {
    e.preventDefault()
    if (!figName.trim()) return
    await api.addFigure({ name: figName.trim(), era: figEra, role: figRole.trim() })
    setFigName(''); setFigRole('')
    reloadF()
  }

  async function addDispute(e) {
    e.preventDefault()
    if (!dispText.trim()) return
    await api.addDispute({ text: dispText.trim(), stakes: dispStakes.trim() })
    setDispText(''); setDispStakes('')
    reloadD()
  }

  async function doExport() {
    setExporting(true)
    try {
      const text = await api.exportLore()
      const blob = new Blob([text], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'scribbylinth-canon.txt'
      a.click()
      URL.revokeObjectURL(url)
    } finally { setExporting(false) }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>The World</h1>
        <button className="btn btn-sm" onClick={doExport} disabled={exporting}>
          {exporting ? 'Exporting...' : 'Export Lore ↓'}
        </button>
      </div>

      <div className={styles.tabs}>
        {TABS.map((t, i) => (
          <button key={t} className={[styles.tab, tab === i ? styles.tabActive : ''].join(' ')} onClick={() => setTab(i)}>
            {t}
          </button>
        ))}
      </div>

      {/* AGREEMENTS */}
      {tab === 0 && (
        <div className={styles.panel}>
          <div className="section-label">What your circle has inked into existence</div>
          {agreements.length === 0 && (
            <div className={styles.empty}>Nothing has been agreed upon yet. The Blank Space waits.</div>
          )}
          <div className={styles.list}>
            {agreements.map(a => (
              <div key={a.id} className={`${styles.listItem} fade-up`}>
                <span className={styles.glyph}>✦</span>
                <div className={styles.listBody}>
                  <div className={styles.listText}>{a.text}</div>
                  <div className={styles.listMeta}>— {a.author}</div>
                </div>
                <button className="btn btn-sm btn-danger" onClick={async () => { await api.deleteAgreement(a.id); reloadA() }}>✕</button>
              </div>
            ))}
          </div>
          <form onSubmit={addAgreement} className={styles.addForm}>
            <div className="section-label">Write a new agreement</div>
            <textarea
              placeholder="State what your circle agrees is true about this world..."
              value={agreeText}
              onChange={e => setAgreeText(e.target.value)}
              rows={2}
              style={{ resize: 'none' }}
            />
            <div className={styles.formRow}>
              <input placeholder="Scribed by..." value={agreeAuthor} onChange={e => setAgreeAuthor(e.target.value)} style={{ maxWidth: 200 }} />
              <button type="submit" className="btn btn-primary">Ink This ✦</button>
            </div>
          </form>
        </div>
      )}

      {/* POCKETS */}
      {tab === 1 && (
        <div className={styles.panel}>
          <div className="section-label">Zones of collective memory</div>
          {pockets.length === 0 && (
            <div className={styles.empty}>No Pockets founded yet. Someone must agree on a street corner first.</div>
          )}
          <div className={styles.cardGrid}>
            {pockets.map(p => (
              <div key={p.id} className={`card ${styles.docCard} fade-up`}>
                <div className={styles.docTag}>Pocket</div>
                <div className={styles.docName}>{p.name}</div>
                <div className={styles.docMeta}>Founded by {p.builder}</div>
                {p.description && <div className={styles.docDesc}>{p.description}</div>}
                <button className={`btn btn-sm btn-danger ${styles.docDelete}`} onClick={async () => { await api.deletePocket(p.id); reloadP() }}>Remove</button>
              </div>
            ))}
          </div>
          <form onSubmit={addPocket} className={styles.addForm}>
            <div className="section-label">Found a new Pocket</div>
            <div className={styles.formRow}>
              <input placeholder="Name of the Pocket..." value={pocketName} onChange={e => setPocketName(e.target.value)} />
              <input placeholder="Founded by..." value={pocketBuilder} onChange={e => setPocketBuilder(e.target.value)} style={{ maxWidth: 200 }} />
            </div>
            <textarea
              placeholder="What memories was it built from? What does it feel like? What laws govern it?"
              value={pocketDesc}
              onChange={e => setPocketDesc(e.target.value)}
              rows={3}
              style={{ resize: 'none' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">Found This Pocket ✦</button>
            </div>
          </form>
        </div>
      )}

      {/* ECHO FIGURES */}
      {tab === 2 && (
        <div className={styles.panel}>
          <div className="section-label">Historical minds stable enough to persist in the Archive</div>
          {figures.length === 0 && (
            <div className={styles.empty}>No Echo Figures summoned. The Archive waits to be accessed.</div>
          )}
          <div className={styles.cardGrid}>
            {figures.map(f => (
              <div key={f.id} className={`card ${styles.docCard} fade-up`}>
                <div className={styles.docTag}>Echo — {f.era}</div>
                <div className={styles.docName}>{f.name}</div>
                {f.role && <div className={styles.docDesc}>{f.role}</div>}
                <button className={`btn btn-sm btn-danger ${styles.docDelete}`} onClick={async () => { await api.deleteFigure(f.id); reloadF() }}>Remove</button>
              </div>
            ))}
          </div>
          <form onSubmit={addFigure} className={styles.addForm}>
            <div className="section-label">Summon an Echo Figure</div>
            <div className={styles.formRow}>
              <input placeholder="Name..." value={figName} onChange={e => setFigName(e.target.value)} />
              <select value={figEra} onChange={e => setFigEra(e.target.value)} style={{ maxWidth: 160 }}>
                {ERAS.map(era => <option key={era}>{era}</option>)}
              </select>
            </div>
            <textarea
              placeholder="What do they know that the Scribbylinth needs? What do they want? What's their role?"
              value={figRole}
              onChange={e => setFigRole(e.target.value)}
              rows={3}
              style={{ resize: 'none' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">Summon This Echo ✦</button>
            </div>
          </form>
        </div>
      )}

      {/* DISPUTES */}
      {tab === 3 && (
        <div className={styles.panel}>
          <div className="section-label">What your circle cannot yet agree on</div>
          {disputes.length === 0 && (
            <div className={styles.empty}>No disputes opened. Either you agree on everything — or you haven't started arguing yet.</div>
          )}
          <div className={styles.list}>
            {disputes.map(d => (
              <div key={d.id} className={`${styles.listItem} ${d.resolved ? styles.resolved : ''} fade-up`}>
                <span className={styles.glyph} style={{ color: d.resolved ? 'rgba(100,180,100,0.8)' : 'rgba(200,80,60,0.7)' }}>
                  {d.resolved ? '✓' : '?'}
                </span>
                <div className={styles.listBody}>
                  <div className={styles.listText}>{d.text}</div>
                  {d.stakes && <div className={styles.listMeta}>Stakes: {d.stakes}</div>}
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  {!d.resolved && (
                    <button className="btn btn-sm" style={{ color: 'rgba(100,180,100,0.8)' }} onClick={async () => { await api.resolveDispute(d.id); reloadD() }}>Resolve</button>
                  )}
                  <button className="btn btn-sm btn-danger" onClick={async () => { await api.deleteDispute(d.id); reloadD() }}>✕</button>
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={addDispute} className={styles.addForm}>
            <div className="section-label">Open a dispute</div>
            <input
              placeholder="What remains unresolved? (e.g. Did the Guide intend for the Tomes to become law?)"
              value={dispText}
              onChange={e => setDispText(e.target.value)}
            />
            <input
              placeholder="What happens in the Scribbylinth if this is never resolved?"
              value={dispStakes}
              onChange={e => setDispStakes(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">Open This Dispute ✦</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
