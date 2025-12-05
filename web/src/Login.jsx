import React, { useState } from 'react'
import { auth } from './firebase'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)

  const signIn = async () => {
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (e) {
      alert(e.message || e)
    } finally {
      setLoading(false)
    }
  }

  const signUp = async () => {
    if (!name) return alert('Enter a display name')
    setLoading(true)
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(cred.user, { displayName: name })
    } catch (e) {
      alert(e.message || e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-card">
      <h2>ChatApp Web — Masuk / Daftar</h2>
      <input placeholder="Nama (daftar)" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={signIn} disabled={loading}>Masuk</button>
        <button onClick={signUp} disabled={loading}>Daftar</button>
      </div>
    </div>
  )
}
