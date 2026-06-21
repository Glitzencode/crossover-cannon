import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useAuthStore } from '../store/auth'
import { api } from '../lib/api'
import styles from './PartyChat.module.css'

export default function PartyChat() {
  const { user } = useAuthStore()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const lastRef = useRef(null)
  const sinceRef = useRef(null)
  const endRef = useRef(null)

  const poll = useCallback(async () => {
    try {
      const msgs = await api.getChat(sinceRef.current)
      if (msgs.length) {
        setMessages(prev => {
          const all = [...prev, ...msgs]
          // dedupe by id
          const seen = new Set()
          return all.filter(m => { if (seen.has(m.id)) return false; seen.add(m.id); return true })
        })
        sinceRef.current = msgs[msgs.length - 1].created_at
      }
    } catch {}
  }, [])

  useEffect(() => {
    poll()
    const iv = setInterval(poll, 3000)
    return () => clearInterval(iv)
  }, [poll])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(e) {
    e.preventDefault()
    if (!input.trim() || sending) return
    setSending(true)
    try {
      await api.sendChat({ message: input.trim() })
      setInput('')
      poll()
    } finally { setSending(false) }
  }

  function formatTime(ts) {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Party Chat</h1>
        <div className={styles.subtitle}>Shared by all circle members · refreshes every 3s</div>
      </div>

      <div className={styles.chatBox}>
        {messages.length === 0 && (
          <div className={styles.empty}>The Scribbylinth is quiet. Be the first to speak.</div>
        )}
        {messages.map(m => {
          const isMe = m.member_name === user?.name
          return (
            <div key={m.id} className={`${styles.msg} ${isMe ? styles.me : styles.them}`}>
              {!isMe && <div className={styles.msgAuthor}>{m.member_name}</div>}
              <div className={styles.msgBubble}>{m.message}</div>
              <div className={styles.msgTime}>{formatTime(m.created_at)}</div>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className={styles.inputRow}>
        <input
          placeholder="Speak to the circle..."
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={sending}
          autoComplete="off"
        />
        <button type="submit" className="btn btn-primary" disabled={sending || !input.trim()}>
          Send ✦
        </button>
      </form>
    </div>
  )
}
