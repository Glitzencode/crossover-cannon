require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const { initDb } = require('./db')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/sessions', require('./routes/sessions'))
app.use('/api/world', require('./routes/world'))
app.use('/api/social', require('./routes/social'))

// Serve Vite build in production
const publicDir = path.join(__dirname, '../public')
app.use(express.static(publicDir))
app.get('*', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'))
})

const PORT = process.env.PORT || 3000
initDb().then(() => {
  app.listen(PORT, () => console.log(`Scribbylinth running on :${PORT}`))
}).catch(e => {
  console.error('DB init failed:', e)
  process.exit(1)
})
