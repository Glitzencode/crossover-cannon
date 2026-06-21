import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { api } from '../lib/api'
import styles from './Landing.module.css'

export default function Landing() {
  const [mode, setMode] = useState(null) // 'create' | 'join'
  const [playerName, setPlayerName] = useState('')
  const [sessionName, setSessionName] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuthStore()
  const navigate = useNavigate()

  async function handleCreate(e) {
    e.preventDefault()
    if (!playerName.trim() || !sessionName.trim()) return
    setLoading(true); setError('')
    try {
      const data = await api.createSession({ sessionName: sessionName.trim(), playerName: playerName.trim() })
      login(data.token, { sessionId: data.sessionId, inviteCode: data.inviteCode, sessionName: sessionName.trim() })
      navigate('/home')
    } catch(err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleJoin(e) {
    e.preventDefault()
    if (!playerName.trim() || !inviteCode.trim()) return
    setLoading(true); setError('')
    try {
      const data = await api.joinSession({ inviteCode: inviteCode.trim(), playerName: playerName.trim() })
      login(data.token, { sessionId: data.sessionId, inviteCode: data.invite_code || inviteCode.toUpperCase(), sessionName: data.sessionName })
      navigate('/home')
    } catch(err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.landing}>
      <div className={styles.center}>
        <div className={styles.eyebrow}>A Crossover Canon Document</div>
        <h1 className={styles.title}>The Archive<br/><span>at the Edge of the Scribbylinth</span></h1>
        <p className={styles.subtitle}>A living world your circle writes together</p>
        <p className={styles.epigraph}>
          "We did not arrive. We were already here<br/>when here became somewhere else."
        </p>

        {!mode && (
          <div className={styles.actions}>
            <button className={`btn btn-primary ${styles.bigBtn}`} onClick={() => setMode('create')}>
              Found a Session
            </button>
            <button className={`btn ${styles.bigBtn}`} onClick={() => setMode('join')}>
              Join a Circle
            </button>
          </div>
        )}

        {mode === 'create' && (
          <form onSubmit={handleCreate} className={styles.form}>
            <div className={styles.formTitle}>Found a new session</div>
            <input
              placeholder="Session name (e.g. Work Trip June 2026)"
              value={sessionName}
              onChange={e => setSessionName(e.target.value)}
              autoFocus
            />
            <input
              placeholder="Your name in the circle..."
              value={playerName}
              onChange={e => setPlayerName(e.target.value)}
            />
            {error && <div className={styles.error}>{error}</div>}
            <div className={styles.formRow}>
              <button type="button" className="btn btn-sm" onClick={() => { setMode(null); setError('') }}>Back</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Opening...' : 'Open the Archive ✦'}
              </button>
            </div>
          </form>
        )}

        {mode === 'join' && (
          <form onSubmit={handleJoin} className={styles.form}>
            <div className={styles.formTitle}>Join an existing circle</div>
            <input
              placeholder="Invite code (6 characters)..."
              value={inviteCode}
              onChange={e => setInviteCode(e.target.value.toUpperCase())}
              maxLength={6}
              style={{ letterSpacing: '4px', textTransform: 'uppercase', fontFamily: "'Cinzel', serif" }}
              autoFocus
            />
            <input
              placeholder="Your name in the circle..."
              value={playerName}
              onChange={e => setPlayerName(e.target.value)}
            />
            <div className={styles.hint}>
              Using the same name as before on a new device will restore your seat.
            </div>
            {error && <div className={styles.error}>{error}</div>}
            <div className={styles.formRow}>
              <button type="button" className="btn btn-sm" onClick={() => { setMode(null); setError('') }}>Back</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Entering...' : 'Enter the Archive ✦'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
