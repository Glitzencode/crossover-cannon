import { create } from 'zustand'

function parseJwt(token) {
  try {
    return JSON.parse(atob(token.split('.')[1]))
  } catch {
    return null
  }
}

export const useAuthStore = create((set) => ({
  token: localStorage.getItem('scribbylinth_token') || null,
  user: (() => {
    const t = localStorage.getItem('scribbylinth_token')
    return t ? parseJwt(t) : null
  })(),
  sessionMeta: JSON.parse(localStorage.getItem('scribbylinth_meta') || 'null'),

  login(token, meta) {
    localStorage.setItem('scribbylinth_token', token)
    localStorage.setItem('scribbylinth_meta', JSON.stringify(meta))
    set({ token, user: parseJwt(token), sessionMeta: meta })
  },

  logout() {
    localStorage.removeItem('scribbylinth_token')
    localStorage.removeItem('scribbylinth_meta')
    set({ token: null, user: null, sessionMeta: null })
  }
}))
