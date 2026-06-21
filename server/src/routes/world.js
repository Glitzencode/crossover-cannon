const router = require('express').Router()
const { pool } = require('../db')
const { requireAuth } = require('../middleware/auth')

// ── AGREEMENTS ──────────────────────────────────────────────────────────────

router.get('/agreements', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  const r = await pool.query('SELECT * FROM agreements WHERE session_id=$1 ORDER BY created_at', [sessionId])
  res.json(r.rows)
})

router.post('/agreements', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  const { text, author } = req.body
  if (!text || !author) return res.status(400).json({ error: 'text and author required' })
  const r = await pool.query(
    'INSERT INTO agreements (session_id, text, author) VALUES ($1,$2,$3) RETURNING *',
    [sessionId, text, author]
  )
  res.json(r.rows[0])
})

router.delete('/agreements/:id', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  await pool.query('DELETE FROM agreements WHERE id=$1 AND session_id=$2', [req.params.id, sessionId])
  res.json({ ok: true })
})

// ── POCKETS ─────────────────────────────────────────────────────────────────

router.get('/pockets', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  const r = await pool.query('SELECT * FROM pockets WHERE session_id=$1 ORDER BY created_at', [sessionId])
  res.json(r.rows)
})

router.post('/pockets', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  const { name, builder, description } = req.body
  if (!name || !builder) return res.status(400).json({ error: 'name and builder required' })
  const r = await pool.query(
    'INSERT INTO pockets (session_id, name, builder, description) VALUES ($1,$2,$3,$4) RETURNING *',
    [sessionId, name, builder, description || '']
  )
  res.json(r.rows[0])
})

router.delete('/pockets/:id', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  await pool.query('DELETE FROM pockets WHERE id=$1 AND session_id=$2', [req.params.id, sessionId])
  res.json({ ok: true })
})

// ── ECHO FIGURES ─────────────────────────────────────────────────────────────

router.get('/figures', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  const r = await pool.query('SELECT * FROM echo_figures WHERE session_id=$1 ORDER BY created_at', [sessionId])
  res.json(r.rows)
})

router.post('/figures', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  const { name, era, role } = req.body
  if (!name || !era) return res.status(400).json({ error: 'name and era required' })
  const r = await pool.query(
    'INSERT INTO echo_figures (session_id, name, era, role) VALUES ($1,$2,$3,$4) RETURNING *',
    [sessionId, name, era, role || '']
  )
  res.json(r.rows[0])
})

router.delete('/figures/:id', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  await pool.query('DELETE FROM echo_figures WHERE id=$1 AND session_id=$2', [req.params.id, sessionId])
  res.json({ ok: true })
})

// ── DISPUTES ─────────────────────────────────────────────────────────────────

router.get('/disputes', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  const r = await pool.query('SELECT * FROM disputes WHERE session_id=$1 ORDER BY created_at', [sessionId])
  res.json(r.rows)
})

router.post('/disputes', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  const { text, stakes } = req.body
  if (!text) return res.status(400).json({ error: 'text required' })
  const r = await pool.query(
    'INSERT INTO disputes (session_id, text, stakes) VALUES ($1,$2,$3) RETURNING *',
    [sessionId, text, stakes || '']
  )
  res.json(r.rows[0])
})

router.patch('/disputes/:id/resolve', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  const r = await pool.query(
    'UPDATE disputes SET resolved=TRUE WHERE id=$1 AND session_id=$2 RETURNING *',
    [req.params.id, sessionId]
  )
  res.json(r.rows[0])
})

router.delete('/disputes/:id', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  await pool.query('DELETE FROM disputes WHERE id=$1 AND session_id=$2', [req.params.id, sessionId])
  res.json({ ok: true })
})

// ── EXPORT ───────────────────────────────────────────────────────────────────

router.get('/export', requireAuth, async (req, res) => {
  const { sessionId } = req.user
  const [sess, members, agreements, pockets, figures, disputes] = await Promise.all([
    pool.query('SELECT * FROM sessions WHERE id=$1', [sessionId]),
    pool.query('SELECT name, joined_at FROM party_members WHERE session_id=$1 ORDER BY joined_at', [sessionId]),
    pool.query('SELECT * FROM agreements WHERE session_id=$1 ORDER BY created_at', [sessionId]),
    pool.query('SELECT * FROM pockets WHERE session_id=$1 ORDER BY created_at', [sessionId]),
    pool.query('SELECT * FROM echo_figures WHERE session_id=$1 ORDER BY created_at', [sessionId]),
    pool.query('SELECT * FROM disputes WHERE session_id=$1 ORDER BY created_at', [sessionId])
  ])

  const session = sess.rows[0]
  const lines = []
  lines.push('═══════════════════════════════════════════════════════════════')
  lines.push('     THE ARCHIVE AT THE EDGE OF THE SCRIBBYLINTH')
  lines.push('          Canon Document — ' + session.name)
  lines.push('          Generated: ' + new Date().toLocaleString())
  lines.push('═══════════════════════════════════════════════════════════════')
  lines.push('')
  lines.push('CIRCLE MEMBERS')
  lines.push('───────────────────────────────────────────────────────────────')
  members.rows.forEach(m => lines.push('  ✦ ' + m.name))
  lines.push('')
  lines.push('CANON AGREEMENTS')
  lines.push('───────────────────────────────────────────────────────────────')
  if (!agreements.rows.length) lines.push('  (none written)')
  agreements.rows.forEach((a, i) => {
    lines.push(`  ${i + 1}. ${a.text}`)
    lines.push(`     — ${a.author}`)
  })
  lines.push('')
  lines.push('POCKETS FOUNDED')
  lines.push('───────────────────────────────────────────────────────────────')
  if (!pockets.rows.length) lines.push('  (none founded)')
  pockets.rows.forEach(p => {
    lines.push(`  ✦ ${p.name}  [Built by ${p.builder}]`)
    if (p.description) lines.push(`    ${p.description}`)
  })
  lines.push('')
  lines.push('ECHO FIGURES IN THE ARCHIVE')
  lines.push('───────────────────────────────────────────────────────────────')
  if (!figures.rows.length) lines.push('  (none summoned)')
  figures.rows.forEach(f => {
    lines.push(`  ✦ ${f.name}  [${f.era}]`)
    if (f.role) lines.push(`    ${f.role}`)
  })
  lines.push('')
  lines.push('DISPUTES & OPEN QUESTIONS')
  lines.push('───────────────────────────────────────────────────────────────')
  if (!disputes.rows.length) lines.push('  (none opened)')
  disputes.rows.forEach(d => {
    lines.push(`  ${d.resolved ? '✓ RESOLVED' : '? OPEN'}  ${d.text}`)
    if (d.stakes) lines.push(`    Stakes: ${d.stakes}`)
  })
  lines.push('')
  lines.push('═══════════════════════════════════════════════════════════════')
  lines.push('"The fundamental political question of the Scribbylinth is:')
  lines.push(' who gets to write reality?"')
  lines.push('═══════════════════════════════════════════════════════════════')

  res.setHeader('Content-Type', 'text/plain')
  res.setHeader('Content-Disposition', `attachment; filename="scribbylinth-canon-${Date.now()}.txt"`)
  res.send(lines.join('\n'))
})

module.exports = router
