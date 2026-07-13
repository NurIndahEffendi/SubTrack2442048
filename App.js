import React, { useState, useEffect } from 'react';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import { auth } from './config/firebase';

export default function App() {
  // State untuk melacak halaman mana yang aktif
  const [currentScreen, setCurrentScreen] = useState('Login');

  // Fungsi untuk pindah halaman
  const navigate = (screenName) => {
    setCurrentScreen(screenName);
  };

  // Pantau status login Firebase, biar begitu signOut() dipanggil
  // (misalnya dari tombol "Keluar" di HomeScreen), layar otomatis balik ke Login
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (!user) {
        setCurrentScreen('Login');
      }
    });
    return unsubscribe;
  }, []);

  if (currentScreen === 'Login') {
    // Kita oper fungsi navigate ke LoginScreen agar bisa dipakai saat tombol diklik
    return <LoginScreen navigation={{ navigate }} />;
  }

  if (currentScreen === 'Home') {
    return <HomeScreen navigation={{ navigate }} />;
  }

  return <LoginScreen navigation={{ navigate }} />;
}