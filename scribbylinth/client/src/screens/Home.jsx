import React, { useEffect, useState } from 'react'
import { useAuthStore } from '../store/auth'
import { api } from '../lib/api'
import styles from './Home.module.css'

export default function Home() {
  const { sessionMeta, user } = useAuthStore()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    api.getSessionInfo().then(d => {
      setMembers(d.members || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  function copyCode() {
    navigator.clipboard.writeText(sessionMeta?.inviteCode || '')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={styles.page}>
      <div className={styles.masthead}>
        <div className={styles.eyebrow}>Active Session</div>
        <h1 className={styles.title}>{sessionMeta?.sessionName || 'The Circle'}</h1>
        <p className={styles.lore}>
          Seven people agreed on the shape of a table. That was the first governance.
          Everything since has been a consequence of that agreement, or a rebellion against it,
          or an attempt to forget it happened.
        </p>
      </div>

      <div className={styles.inviteCard}>
        <div className={styles.inviteLabel}>Invite Code — share with your circle</div>
        <div className={styles.inviteRow}>
          <div className={styles.inviteCode}>{sessionMeta?.inviteCode}</div>
          <button className={`btn btn-sm ${styles.copyBtn}`} onClick={copyCode}>
            {copied ? 'Copied ✓' : 'Copy'}
          </button>
        </div>
        <div className={styles.inviteHint}>
          Anyone who joins with this code and the same name they used before will reclaim their seat — not create a new one.
        </div>
      </div>

      <div className="section-label">Circle Members</div>

      {loading ? (
        <div className={styles.loading}>Gathering the circle...</div>
      ) : (
        <div className={styles.memberGrid}>
          {members.map(m => (
            <div key={m.name} className={`card ${styles.memberCard} ${m.name === user?.name ? styles.me : ''}`}>
              <div className={styles.memberGlyph}>✦</div>
              <div>
                <div className={styles.memberName}>{m.name}</div>
                {m.name === user?.name && <div className={styles.memberYou}>you</div>}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className={styles.loreSection}>
        <div className="section-label">The Canon Bridge</div>
        <div className={styles.loreBlock}>
          <p>The Archive is the oldest Pocket in the Scribbylinth — and the only one whose builder was not human. When the Transfer brought humanity into the realm, the Guide had already been here for ages, tending a Pocket built entirely from <em>the Echoes of History</em>: the gathered voices of every great mind humanity had ever produced.</p>
          <br/>
          <p>The Tomes the early Scribes discovered were not written by any committee. They were the first eight transmissions from the Archive — the Guide's attempt to give a disoriented humanity the bones of governance before the Blank Spaces consumed them.</p>
          <br/>
          <p>The historical figures inside the Archive are not prisoners. They are not simulations. They are the most stable agreements in the Scribbylinth — figures whose stories were remembered so completely, by so many, that they achieved a permanence nothing else in the realm has.</p>
        </div>
      </div>
    </div>
  )
}
