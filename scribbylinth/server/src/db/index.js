const { Pool } = require('pg')

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
})

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      invite_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS party_members (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      session_id TEXT REFERENCES sessions(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      device_token TEXT UNIQUE NOT NULL,
      joined_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS agreements (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      session_id TEXT REFERENCES sessions(id) ON DELETE CASCADE,
      text TEXT NOT NULL,
      author TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS pockets (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      session_id TEXT REFERENCES sessions(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      builder TEXT NOT NULL,
      description TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS echo_figures (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      session_id TEXT REFERENCES sessions(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      era TEXT NOT NULL,
      role TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS disputes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      session_id TEXT REFERENCES sessions(id) ON DELETE CASCADE,
      text TEXT NOT NULL,
      stakes TEXT,
      resolved BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS party_chat (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      session_id TEXT REFERENCES sessions(id) ON DELETE CASCADE,
      member_name TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS personal_notes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      device_token TEXT NOT NULL,
      session_id TEXT REFERENCES sessions(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `)
  console.log('Database initialized')
}

module.exports = { pool, initDb }
