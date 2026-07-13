import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, Platform } from 'react-native';
import { auth } from '../config/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

// Tambahkan { navigation } di dalam parameter fungsi agar bisa memanggil fungsi pindah halaman
export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const tampilkanNotif = (judul, pesan, aksiSetelahOk) => {
    if (Platform.OS === 'web') {
      window.alert(`${judul}: ${pesan}`);
      if (aksiSetelahOk) aksiSetelahOk();
    } else {
      Alert.alert(
        judul, 
        pesan,
        aksiSetelahOk ? [{ text: 'OK', onPress: aksiSetelahOk }] : [{ text: 'OK' }]
      );
    }
  };

  const handleAuth = async () => {
    if (!email || !password) {
      tampilkanNotif("Error", "Email dan Password wajib diisi!");
      return;
    }

    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
        tampilkanNotif("Sukses", "Akun berhasil dibuat! Silakan masuk.");
        setIsRegistering(false);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        
        // Begitu tombol OK diklik di HP, aplikasi langsung otomatis pindah ke HomeScreen
        tampilkanNotif("Sukses", "Selamat Datang!", () => {
          if (navigation) {
            navigation.navigate('Home');
          }
        });
      }
    } catch (error) {
      let pesanError = error.message;
      if (error.code === 'auth/invalid-credential') {
        pesanError = "Email atau password salah!";
      } else if (error.code === 'auth/email-already-in-use') {
        pesanError = "Email sudah terdaftar!";
      } else if (error.code === 'auth/weak-password') {
        pesanError = "Password minimal harus 6 karakter!";
      }
      tampilkanNotif("Gagal", pesanError);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>SubTrack</Text>
        <Text style={styles.subtitle}>Manajemen Berlangganan Digital</Text>
      </View>

      <View style={styles.form}>
        <TextInput 
          style={styles.input} 
          placeholder="Email" 
          placeholderTextColor="#64748b" 
          keyboardType="email-address"
          autoCapitalize="none"
          value={email} 
          onChangeText={setEmail} 
        />
        
        <TextInput 
          style={styles.input} 
          placeholder="Password" 
          placeholderTextColor="#64748b" 
          secureTextEntry
          value={password} 
          onChangeText={setPassword} 
        />
        
        <TouchableOpacity style={styles.authButton} onPress={handleAuth}>
          <Text style={styles.authButtonText}>
            {isRegistering ? 'Daftar' : 'Masuk'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsRegistering(!isRegistering)}>
          <Text style={styles.switchText}>
            {isRegistering ? 'Sudah Punya Akun? Masuk' : 'Daftar Akun Baru'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#020617', 
    justifyContent: 'center', 
    padding: 30 
  },
  titleContainer: { 
    alignItems: 'center', 
    marginBottom: 40 
  },
  title: { 
    fontSize: 42, 
    fontWeight: 'bold', 
    color: '#f472b6', 
    letterSpacing: 1 
  },
  subtitle: { 
    fontSize: 14, 
    color: '#64748b', 
    marginTop: 5 
  },
  form: { 
    width: '100%' 
  },
  input: { 
    backgroundColor: '#0f172a', 
    color: '#fff', 
    padding: 16, 
    borderRadius: 12, 
    marginBottom: 15, 
    borderWidth: 1, 
    borderColor: '#1e293b',
    fontSize: 14
  },
  authButton: { 
    backgroundColor: '#f472b6', 
    padding: 16, 
    borderRadius: 12, 
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#f472b6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5
  },
  authButtonText: { 
    color: '#020617', 
    fontWeight: 'bold',
    fontSize: 15
  },
  switchText: { 
    color: '#f472b6', 
    textAlign: 'center', 
    marginTop: 20, 
    fontWeight: '600',
    fontSize: 13
  }
});