import React, { useEffect, useState, useRef } from 'react'
import { db, auth, storage } from './firebase'
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { signOut } from 'firebase/auth'

export default function Chat({ user }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const fileRef = useRef()

  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'asc'))
    const unsub = onSnapshot(q, (snap) => {
      const list = []
      snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }))
      setMessages(list)
    })
    return () => unsub()
  }, [])

  const send = async (imageUrl = null) => {
    if (!text.trim() && !imageUrl) return
    await addDoc(collection(db, 'messages'), {
      text: text.trim() || null,
      user: user.displayName || user.email || 'Anonymous',
      createdAt: serverTimestamp(),
      imageUrl: imageUrl || null,
    })
    setText('')
  }

  const uploadAndSend = async () => {
    const files = fileRef.current.files
    if (!files || files.length === 0) return
    const f = files[0]
    const storageRef = ref(storage, `chat_images/${Date.now()}_${f.name}`)
    await uploadBytes(storageRef, f)
    const url = await getDownloadURL(storageRef)
    await send(url)
  }

  const logout = async () => await signOut(auth)

  return (
    <div className="chat-root">
      <div className="chat-header">
        <h3>Chat Room</h3>
        <div>
          <span style={{ marginRight: 12 }}>{user.displayName || user.email}</span>
          <button onClick={logout}>Keluar</button>
        </div>
      </div>

      <div className="messages">
        {messages.map(m => (
          <div key={m.id} className={m.user === (user.displayName || user.email) ? 'msg my' : 'msg'}>
            <div className="meta">{m.user}</div>
            {m.imageUrl && <img src={m.imageUrl} alt="img" style={{ maxWidth: 300 }} />}
            {m.text && <div className="text">{m.text}</div>}
          </div>
        ))}
      </div>

      <div className="composer">
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Ketik pesan..." />
        <input type="file" ref={fileRef} />
        <button onClick={() => send()}>Kirim</button>
        <button onClick={uploadAndSend}>Kirim Gambar</button>
      </div>
    </div>
  )
}
