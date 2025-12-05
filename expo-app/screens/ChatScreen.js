import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, Image, StyleSheet } from 'react-native';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { signOut } from 'firebase/auth';

export default function ChatScreen() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      const list = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      setMessages(list);
    });
    return () => unsub();
  }, []);

  const send = async () => {
    if (!text.trim()) return;
    await addDoc(collection(db, 'messages'), {
      text: text.trim(),
      user: auth.currentUser?.displayName || auth.currentUser?.email || 'Anon',
      createdAt: serverTimestamp(),
    });
    setText('');
  };

  const logout = async () => await signOut(auth);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <Text style={styles.h}>Chat Room</Text>
        <Button title="Logout" onPress={logout} />
      </View>
      <FlatList data={messages} keyExtractor={(i) => i.id} renderItem={({ item }) => (
        <View style={styles.msg}><Text style={styles.meta}>{item.user}</Text><Text>{item.text}</Text>{item.imageUrl && <Image source={{ uri: item.imageUrl }} style={styles.img} />}</View>
      )} />
      <View style={styles.composer}>
        <TextInput style={styles.input} value={text} onChangeText={setText} placeholder="Type..." />
        <Button title="Send" onPress={send} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { height: 56, padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  h: { fontSize: 18, fontWeight: '600' },
  msg: { padding: 10, borderBottomWidth: 1, borderColor: '#eee' },
  meta: { fontSize: 12, color: '#666' },
  input: { flex: 1, borderWidth: 1, padding: 8, marginRight: 8, borderRadius: 6 },
  composer: { flexDirection: 'row', padding: 8, alignItems: 'center' },
  img: { width: 200, height: 120, marginTop: 8 }
});
