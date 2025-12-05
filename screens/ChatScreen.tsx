import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  DocumentData,
  QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db, storage, auth } from '../firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { launchImageLibrary } from 'react-native-image-picker';
import { signOut } from 'firebase/auth';

type MessageType = {
  id: string;
  text?: string;
  user?: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  imageUrl?: string | null;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

const MESSAGES_CACHE_KEY = 'chat_messages_v1';

export default function ChatScreen({ route, navigation }: Props) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<MessageType[]>([]);
  const unsubRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    // load cached messages first
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(MESSAGES_CACHE_KEY);
        if (raw) setMessages(JSON.parse(raw));
      } catch (e) {
        console.warn('Failed to load cached messages', e);
      }
    })();

    const q = query(collection(db, 'messages'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const list: MessageType[] = [];
      snapshot.forEach((doc: QueryDocumentSnapshot<DocumentData>) => {
        const data = doc.data();
        list.push({ id: doc.id, text: data.text, user: data.user, createdAt: data.createdAt ?? null, imageUrl: data.imageUrl ?? null });
      });
      setMessages(list);
      AsyncStorage.setItem(MESSAGES_CACHE_KEY, JSON.stringify(list)).catch(() => {});
    });
    unsubRef.current = unsub;
    return () => unsubRef.current && unsubRef.current();
  }, []);

  const sendMessage = async (imageUrl?: string) => {
    if (!message.trim() && !imageUrl) return;
    try {
      await addDoc(collection(db, 'messages'), {
        text: message.trim() || null,
        user: auth.currentUser?.displayName || auth.currentUser?.email || 'Anonymous',
        createdAt: serverTimestamp(),
        imageUrl: imageUrl || null,
      });
      setMessage('');
    } catch (e: any) {
      Alert.alert('Send failed', e.message || String(e));
    }
  };

  const pickImageAndSend = async () => {
    const res = await launchImageLibrary({ mediaType: 'photo', quality: 0.7 });
    if (res.didCancel) return;
    const asset = res.assets && res.assets[0];
    if (!asset || !asset.uri) return;

    try {
      // For Android content:// URIs we need to handle differently, but this is a simple scaffold.
      const filename = asset.fileName || `img_${Date.now()}.jpg`;
      const storageRef = ref(storage, `chat_images/${filename}`);
      // fetch the file as blob
      const response = await fetch(asset.uri);
      const blob = await response.blob();
      const uploadTask = uploadBytesResumable(storageRef, blob);
      uploadTask.on('state_changed',
        () => {},
        (err) => Alert.alert('Upload failed', String(err)),
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          await sendMessage(url);
        }
      );
    } catch (e: any) {
      Alert.alert('Image upload failed', e.message || String(e));
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const renderItem = ({ item }: { item: MessageType }) => (
    <View style={[styles.msgBox, item.user === auth.currentUser?.displayName ? styles.myMsg : styles.otherMsg]}>
      <Text style={styles.sender}>{item.user}</Text>
      {item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={styles.image} /> : null}
      {item.text ? <Text>{item.text}</Text> : null}
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chat Room</Text>
        <Button title="Keluar" onPress={handleSignOut} />
      </View>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10 }}
      />
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Ketik pesan..."
          value={message}
          onChangeText={setMessage}
        />
        <Button title="Gambar" onPress={pickImageAndSend} />
        <Button title="Kirim" onPress={() => sendMessage()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  msgBox: {
    padding: 10,
    marginVertical: 6,
    borderRadius: 6,
    maxWidth: '80%',
  },
  myMsg: {
    backgroundColor: '#dcf8c6',
    alignSelf: 'flex-end',
  },
  otherMsg: {
    backgroundColor: '#eee',
    alignSelf: 'flex-start',
  },
  sender: {
    fontWeight: 'bold',
    marginBottom: 2,
    fontSize: 12,
  },
  inputRow: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    marginRight: 10,
    padding: 8,
    borderRadius: 6,
  },
  image: {
    width: 200,
    height: 120,
    marginBottom: 6,
    borderRadius: 6,
  },
  header: {
    height: 56,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  headerTitle: { fontSize: 18, fontWeight: '600' },
});
