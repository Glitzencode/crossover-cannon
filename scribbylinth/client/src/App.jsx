import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/auth'
import Landing from './screens/Landing'
import Home from './screens/Home'
import World from './screens/World'
import PartyChat from './screens/PartyChat'
import Personal from './screens/Personal'
import Layout from './components/Layout'

function Protected({ children }) {
  const token = useAuthStore(s => s.token)
  return token ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/home" element={<Protected><Layout><Home /></Layout></Protected>} />
        <Route path="/world" element={<Protected><Layout><World /></Layout></Protected>} />
        <Route path="/chat" element={<Protected><Layout><PartyChat /></Layout></Protected>} />
        <Route path="/personal" element={<Protected><Layout><Personal /></Layout></Protected>} />
      </Routes>
    </BrowserRouter>
  )
}
