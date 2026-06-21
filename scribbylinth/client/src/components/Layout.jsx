import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import styles from './Layout.module.css'

const NAV = [
  { to: '/home', label: 'Circle' },
  { to: '/world', label: 'World' },
  { to: '/chat', label: 'Party Chat' },
  { to: '/personal', label: 'My Scroll' },
]

export default function Layout({ children }) {
  const { user, sessionMeta, logout } = useAuthStore()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.logo}>✦ The Archive</span>
          {sessionMeta && (
            <span className={styles.sessionName}>{sessionMeta.sessionName}</span>
          )}
        </div>
        <nav className={styles.nav}>
          {NAV.map(n => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) => [styles.navLink, isActive ? styles.navActive : ''].join(' ')}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.headerRight}>
          {user && <span className={styles.playerName}>{user.name}</span>}
          <button className={styles.logoutBtn} onClick={handleLogout}>Leave</button>
        </div>
      </header>
      <main className={styles.main}>
        {children}
      </main>
    </div>
  )
}
