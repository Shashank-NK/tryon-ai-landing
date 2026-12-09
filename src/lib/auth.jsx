import { createContext, useContext, useEffect, useState } from 'react'

// PREVIEW MODE
// Until the Express backend exists (Milestone 3), accounts live only in this
// browser's localStorage so the client can walk through every screen.
// Passwords are never stored here. Swap these functions for real API calls later;
// the pages only use login, signup, logout, updateProfile and user.

const KEY = 'tryon.preview.user'
const AuthCtx = createContext(null)

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
}
const write = (u) => {
  try { u ? localStorage.setItem(KEY, JSON.stringify(u)) : localStorage.removeItem(KEY) } catch { /* storage blocked */ }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(read)
  useEffect(() => write(user), [user])

  const wait = (ms) => new Promise((r) => setTimeout(r, ms))

  const value = {
    user,
    async login(email) {
      await wait(700)
      const known = read()
      const name = known?.email === email ? known.name : email.split('@')[0]
      setUser({ ...(known?.email === email ? known : { type: 'individual', business: '' }), email, name })
    },
    async signup({ name, email, type, business }) {
      await wait(900)
      setUser({ name, email, type, business: business || '' })
    },
    logout() { setUser(null) },
    updateProfile(p) { setUser((u) => ({ ...u, ...p })) },
  }
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)

export const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)
export const passwordProblems = (p) => {
  const out = []
  if (p.length < 8) out.push('at least 8 characters')
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) out.push('a letter and a number')
  return out
}
