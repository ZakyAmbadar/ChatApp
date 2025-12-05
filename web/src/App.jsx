import React, { useEffect, useState } from 'react'
import Login from './Login'
import Chat from './Chat'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'

export default function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u))
    return () => unsub()
  }, [])

  return (
    <div className="app-root">
      {!user ? <Login /> : <Chat user={user} />}
    </div>
  )
}
