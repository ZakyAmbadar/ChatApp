import React, { useState } from 'react';
import { View, TextInput, Button, Text, StyleSheet } from 'react-native';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../firebase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const signIn = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
      alert(e.message || e);
    }
  };

  const signUp = async () => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (cred.user) await updateProfile(cred.user, { displayName: name });
    } catch (e) {
      alert(e.message || e);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>ChatApp Expo - Login</Text>
      <TextInput placeholder="Name (for sign up)" value={name} onChangeText={setName} style={styles.input} />
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} keyboardType="email-address" autoCapitalize="none" />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
      <Button title="Sign In" onPress={signIn} />
      <View style={{ height: 10 }} />
      <Button title="Sign Up" onPress={signUp} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  input: { borderWidth: 1, padding: 12, borderRadius: 8, marginBottom: 12 },
  title: { fontSize: 20, textAlign: 'center', marginBottom: 16 },
});
