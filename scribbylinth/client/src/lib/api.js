const BASE = '/api'

function getToken() {
  return localStorage.getItem('scribbylinth_token')
}

async function req(method, path, body) {
  const token = getToken()
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(err.error || 'Request failed')
  }
  // Export returns text
  if (path.includes('/export')) return res.text()
  return res.json()
}

export const api = {
  // Sessions
  createSession: (b) => req('POST', '/sessions/create', b),
  joinSession: (b) => req('POST', '/sessions/join', b),
  getSessionInfo: () => req('GET', '/sessions/info'),

  // World
  getAgreements: () => req('GET', '/world/agreements'),
  addAgreement: (b) => req('POST', '/world/agreements', b),
  deleteAgreement: (id) => req('DELETE', `/world/agreements/${id}`),

  getPockets: () => req('GET', '/world/pockets'),
  addPocket: (b) => req('POST', '/world/pockets', b),
  deletePocket: (id) => req('DELETE', `/world/pockets/${id}`),

  getFigures: () => req('GET', '/world/figures'),
  addFigure: (b) => req('POST', '/world/figures', b),
  deleteFigure: (id) => req('DELETE', `/world/figures/${id}`),

  getDisputes: () => req('GET', '/world/disputes'),
  addDispute: (b) => req('POST', '/world/disputes', b),
  resolveDispute: (id) => req('PATCH', `/world/disputes/${id}/resolve`),
  deleteDispute: (id) => req('DELETE', `/world/disputes/${id}`),

  exportLore: () => req('GET', '/world/export'),

  // Social
  getChat: (since) => req('GET', `/social/chat${since ? `?since=${since}` : ''}`),
  sendChat: (b) => req('POST', '/social/chat', b),

  getNotes: () => req('GET', '/social/notes'),
  addNote: (b) => req('POST', '/social/notes', b),
  deleteNote: (id) => req('DELETE', `/social/notes/${id}`),
}
