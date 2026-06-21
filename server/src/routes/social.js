const router = require('express').Router()
const { pool } = require('../db')
const { requireAuth } = require('../middleware/auth')

// ── PARTY CHAT ───────────────────────────────────────────────────────────────

router.get('/chat', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  const since = req.query.since || '1970-01-01'
  const r = await pool.query(
    'SELECT * FROM party_chat WHERE session_id=$1 AND created_at > $2 ORDER BY created_at LIMIT 100',
    [sessionId, since]
  )
  res.json(r.rows)
})

router.post('/chat', requireAuth, async (req, res) => {
  const { sessionId, name } = req.user
  const { message } = req.body
  if (!message?.trim()) return res.status(400).json({ error: 'message required' })
  const r = await pool.query(
    'INSERT INTO party_chat (session_id, member_name, message) VALUES ($1,$2,$3) RETURNING *',
    [sessionId, name, message.trim()]
  )
  res.json(r.rows[0])
})

// ── PERSONAL NOTES ───────────────────────────────────────────────────────────

router.get('/notes', requireAuth, async (req, res) => {
  const { deviceToken, sessionId } = req.user
  const r = await pool.query(
    'SELECT * FROM personal_notes WHERE device_token=$1 AND session_id=$2 ORDER BY created_at',
    [deviceToken, sessionId]
  )
  res.json(r.rows)
})

router.post('/notes', requireAuth, async (req, res) => {
  const { deviceToken, sessionId } = req.user
  const { content } = req.body
  if (!content?.trim()) return res.status(400).json({ error: 'content required' })
  const r = await pool.query(
    'INSERT INTO personal_notes (device_token, session_id, content) VALUES ($1,$2,$3) RETURNING *',
    [deviceToken, sessionId, content.trim()]
  )
  res.json(r.rows[0])
})

router.delete('/notes/:id', requireAuth, async (req, res) => {
  const { deviceToken } = req.user
  await pool.query('DELETE FROM personal_notes WHERE id=$1 AND device_token=$2', [req.params.id, deviceToken])
  res.json({ ok: true })
})

module.exports = router
