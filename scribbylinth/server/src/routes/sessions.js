const router = require('express').Router()
const { pool } = require('../db')
const { signToken, requireAuth } = require('../middleware/auth')
const { v4: uuidv4 } = require('uuid')

// Create a new session (GM flow)
router.post('/create', async (req, res) => {
  const { sessionName, playerName } = req.body
  if (!sessionName || !playerName) return res.status(400).json({ error: 'sessionName and playerName required' })

  const sessionId = uuidv4()
  const inviteCode = Math.random().toString(36).slice(2, 8).toUpperCase()
  const deviceToken = uuidv4()

  try {
    await pool.query(
      'INSERT INTO sessions (id, invite_code, name) VALUES ($1, $2, $3)',
      [sessionId, inviteCode, sessionName]
    )
    await pool.query(
      'INSERT INTO party_members (session_id, name, device_token) VALUES ($1, $2, $3)',
      [sessionId, playerName, deviceToken]
    )
    const token = signToken({ deviceToken, sessionId, name: playerName })
    res.json({ token, sessionId, inviteCode, name: playerName })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to create session' })
  }
})

// Join an existing session
router.post('/join', async (req, res) => {
  const { inviteCode, playerName } = req.body
  if (!inviteCode || !playerName) return res.status(400).json({ error: 'inviteCode and playerName required' })

  try {
    const sessionRes = await pool.query(
      'SELECT * FROM sessions WHERE invite_code = $1',
      [inviteCode.toUpperCase()]
    )
    if (!sessionRes.rows.length) return res.status(404).json({ error: 'Session not found' })
    const session = sessionRes.rows[0]

    // Check if name already taken
    const nameCheck = await pool.query(
      'SELECT device_token FROM party_members WHERE session_id = $1 AND name = $2',
      [session.id, playerName]
    )

    let deviceToken
    if (nameCheck.rows.length) {
      // Same name = same person, reuse their token (rejoin from new device)
      deviceToken = nameCheck.rows[0].device_token
    } else {
      deviceToken = uuidv4()
      await pool.query(
        'INSERT INTO party_members (session_id, name, device_token) VALUES ($1, $2, $3)',
        [session.id, playerName, deviceToken]
      )
    }

    const token = signToken({ deviceToken, sessionId: session.id, name: playerName })
    res.json({ token, sessionId: session.id, inviteCode: session.invite_code, sessionName: session.name, name: playerName })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to join session' })
  }
})

// Get session info + party members
router.get('/info', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  try {
    const [sessionRes, membersRes] = await Promise.all([
      pool.query('SELECT * FROM sessions WHERE id = $1', [sessionId]),
      pool.query('SELECT name, joined_at FROM party_members WHERE session_id = $1 ORDER BY joined_at', [sessionId])
    ])
    if (!sessionRes.rows.length) return res.status(404).json({ error: 'Session not found' })
    res.json({ session: sessionRes.rows[0], members: membersRes.rows })
  } catch (e) {
    res.status(500).json({ error: 'Failed to get session info' })
  }
})

module.exports = router
