import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TextInput, TouchableOpacity, Alert, Platform } from 'react-native';
import { auth, db } from '../config/firebase';
import { signOut } from 'firebase/auth'; 
import { collection, addDoc, query, where, onSnapshot, deleteDoc, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

export default function HomeScreen() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [name, setName] = useState('');
  const [cost, setCost] = useState('');
  const [tenor, setTenor] = useState(''); 
  const [startMonth, setStartMonth] = useState(''); 
  const [dueDate, setDueDate] = useState(''); 

  const tampilkanNotif = (judul, pesan) => {
    if (Platform.OS === 'web') {
      window.alert(`${judul}: ${pesan}`);
    } else {
      Alert.alert(judul, pesan);
    }
  };

  useEffect(() => {
    let unsubscribeSnapshot = () => {};

    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user && db) {
        try {
          const q = query(collection(db, "subscriptions"), where("userId", "==", user.uid));
          
          unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
            const list = [];
            snapshot.forEach((doc) => {
              list.push({ id: doc.id, ...doc.data() });
            });
            setSubscriptions(list);
          }, (err) => {
            console.log("Snapshot error:", err.message);
          });
        } catch (e) {
          console.log("Firestore query error:", e.message);
        }
      } else {
        setSubscriptions([]);
      }
    });

    return () => {
      unsubscribeAuth();
      unsubscribeSnapshot();
    };
  }, []);

  const hitungDaftarBulan = (bulanAwal, totalTenor) => {
    const daftarBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    let indeksAwal = daftarBulan.indexOf(bulanAwal);
    if (indeksAwal === -1) return [];
    let hasilBulan = [];
    for (let i = 0; i < totalTenor; i++) {
      let indeksSekarang = (indeksAwal + i) % 12;
      hasilBulan.push(daftarBulan[indeksSekarang]);
    }
    return hasilBulan; 
  };

  const addSubscription = async () => {
    if (!db) {
      tampilkanNotif("Error", "Database belum siap. Mohon tunggu sebentar atau restart aplikasi.");
      return;
    }

    if (!name || !cost) {
      tampilkanNotif("Error", "Nama layanan dan Biaya wajib diisi!");
      return;
    }

    if (!auth.currentUser) {
      tampilkanNotif("Error", "Sesi user tidak ditemukan, silakan login ulang.");
      return;
    }

    const totalTenor = tenor ? parseInt(tenor) : 1; 
    const biayaInput = parseInt(cost);
    let bulanFormatted = "-";
    let listJadwalBulan = [];

    if (totalTenor > 1) {
      if (!startMonth) {
        tampilkanNotif("Error", "Jika ada tenor, mohon isi Bulan Mulai Bayar!");
        return;
      }
      const daftarBulanValid = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
      bulanFormatted = startMonth.trim().charAt(0).toUpperCase() + startMonth.trim().slice(1).toLowerCase();
      if (!daftarBulanValid.includes(bulanFormatted)) {
        tampilkanNotif("Error", "Format bulan salah! Contoh: Mei");
        return;
      }
      listJadwalBulan = hitungDaftarBulan(bulanFormatted, totalTenor);
    }

    try {
      const monthlyPayment = Math.round(biayaInput / totalTenor);
      
      // Menggunakan referensi collection secara aman
      const subCollection = collection(db, "subscriptions");
      
      await addDoc(subCollection, {
        userId: auth.currentUser.uid,
        name: name,
        totalCost: biayaInput,          
        monthlyCost: monthlyPayment,    
        tenor: totalTenor,
        startMonth: bulanFormatted,
        paymentMonths: listJadwalBulan, 
        monthsPaid: [], 
        dueDate: dueDate || "-", 
        createdAt: new Date()
      });
      setName(''); 
      setCost(''); 
      setTenor(''); 
      setStartMonth('');
      setDueDate('');
      tampilkanNotif("Sukses", "Data berhasil ditambahkan!");
    } catch (error) {
      tampilkanNotif("Gagal Menambahkan", error.message);
    }
  };

  const deleteSubscription = async (id) => {
    try {
      await deleteDoc(doc(db, "subscriptions", id));
    } catch (error) {
      tampilkanNotif("Gagal Menghapus", error.message);
    }
  };

  const handleToggleBulan = async (idDokumen, indexBulan, sudahDiceklist) => {
    try {
      const docRef = doc(db, "subscriptions", idDokumen);
      if (sudahDiceklist) {
        await updateDoc(docRef, { monthsPaid: arrayRemove(indexBulan) });
      } else {
        await updateDoc(docRef, { monthsPaid: arrayUnion(indexBulan) });
      }
    } catch (error) {
      tampilkanNotif("Gagal memperbarui status", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Dashboard SubTrack</Text>
        <TouchableOpacity onPress={() => signOut(auth)}>
          <Text style={styles.logout}>Keluar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <TextInput style={styles.input} placeholder="Nama Layanan (e.g. SPayLater)" placeholderTextColor="#64748b" value={name} onChangeText={setName} />
        
        <View style={styles.inputRow}>
          <TextInput style={[styles.input, { flex: 1, marginRight: 6 }]} placeholder="Total Biaya" placeholderTextColor="#64748b" keyboardType="numeric" value={cost} onChangeText={setCost} />
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="Tenor (Kosongkan jika bulanan)" placeholderTextColor="#64748b" keyboardType="numeric" value={tenor} onChangeText={setTenor} />
        </View>

        <View style={styles.inputRow}>
          <TextInput style={[styles.input, { flex: 1, marginRight: 6 }]} placeholder="Mulai Bayar (e.g. Mei)" placeholderTextColor="#64748b" value={startMonth} onChangeText={setStartMonth} />
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="Tanggal Bayar (e.g. 15)" placeholderTextColor="#64748b" value={dueDate} onChangeText={setDueDate} />
        </View>
        
        <TouchableOpacity style={styles.addButton} onPress={addSubscription}>
          <Text style={styles.addButtonText}>Tambah Langganan / Cicilan</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={subscriptions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isCicilan = item.tenor && item.tenor > 1;
          const nilaiBulanan = item.monthlyCost || 0;
          const nilaiTotalAwal = item.totalCost || 0;
          
          const jumlahBulanDiceklist = item.monthsPaid ? item.monthsPaid.length : 0;
          const sisaHutangKartuIni = nilaiTotalAwal - (jumlahBulanDiceklist * nilaiBulanan);

          let arrayBulan = [];
          if (Array.isArray(item.paymentMonths)) arrayBulan = item.paymentMonths;
          else if (typeof item.paymentMonths === 'string' && item.paymentMonths !== '-') {
            arrayBulan = item.paymentMonths.split(',').map(b => b.trim());
          }

          return (
            <View style={styles.itemCard}>
              <View style={{ flex: 1 }}>
                <View style={styles.cardHeader}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <View style={[styles.typeBadge, { backgroundColor: isCicilan ? '#1e1b4b' : '#31102f' }]}>
                      <Text style={[styles.typeBadgeText, { color: isCicilan ? '#818cf8' : '#f472b6' }]}>
                        {isCicilan ? 'Cicilan' : 'Tagihan'}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => deleteSubscription(item.id)}>
                    <Text style={styles.deleteButton}>Hapus</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.compactFinanceRow}>
                  {isCicilan ? (
                    <>
                      <Text style={styles.compactFinanceText}>
                        Total: <Text style={styles.boldText}>Rp {nilaiTotalAwal.toLocaleString('id-ID')}</Text>
                      </Text>
                      <Text style={styles.compactFinanceText}>
                        Sisa: <Text style={[styles.boldText, { color: '#f472b6' }]}>Rp {sisaHutangKartuIni.toLocaleString('id-ID')}</Text>
                      </Text>
                    </>
                  ) : (
                    <Text style={styles.compactFinanceText}>
                      Biaya Bulanan: <Text style={[styles.boldText, { color: '#f472b6' }]}>Rp {nilaiTotalAwal.toLocaleString('id-ID')}</Text>
                    </Text>
                  )}
                  {item.dueDate && item.dueDate !== '-' && (
                    <Text style={styles.compactDateText}>
                      📅 {item.dueDate}
                    </Text>
                  )}
                </View>

                {isCicilan && (
                  <View style={styles.infoCicilanContainer}>
                    <Text style={styles.itemDetail}>⏱ Durasi: {item.tenor} Bulan (Biaya per bulan: Rp {nilaiBulanan.toLocaleString('id-ID')})</Text>
                    
                    <View style={styles.checklistGrid}>
                      {arrayBulan.map((bulan, idx) => {
                        const lunas = item.monthsPaid && item.monthsPaid.includes(idx);
                        return (
                          <TouchableOpacity 
                            key={idx} 
                            style={[styles.bulanBadge, lunas && styles.bulanBadgeLunas]} 
                            onPress={() => handleToggleBulan(item.id, idx, lunas)}
                          >
                            <Text style={[styles.bulanTeks, lunas && styles.bulanTeksLunas]}>
                              {lunas ? `☑ ${bulan}` : `☐ ${bulan}`}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', padding: 15, paddingTop: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  welcome: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  logout: { color: '#f472b6', fontWeight: 'bold', fontSize: 12 },
  form: { marginBottom: 15 },
  inputRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 0 },
  input: { backgroundColor: '#0f172a', color: '#fff', padding: 10, borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#1e293b', fontSize: 13 },
  addButton: { backgroundColor: '#f472b6', padding: 11, borderRadius: 8, alignItems: 'center' },
  addButtonText: { color: '#020617', fontWeight: 'bold', fontSize: 13 },
  
  itemCard: { backgroundColor: '#0f172a', padding: 16, borderRadius: 12, marginBottom: 14, borderWidth: 1, borderColor: '#1e293b' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  itemName: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  deleteButton: { color: '#ef4444', fontSize: 12, fontWeight: 'bold' },
  
  typeBadge: { paddingVertical: 3, paddingHorizontal: 8, borderRadius: 5 },
  typeBadgeText: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },

  compactFinanceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#131b2e', padding: 10, borderRadius: 8, marginBottom: 4 },
  compactFinanceText: { color: '#94a3b8', fontSize: 13 },
  compactDateText: { color: '#f472b6', fontSize: 13, fontWeight: '600' },
  boldText: { color: '#fff', fontWeight: 'bold' },
  
  infoCicilanContainer: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#1e293b' },
  itemDetail: { color: '#94a3b8', fontSize: 12, marginBottom: 8 },
  checklistGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  bulanBadge: { backgroundColor: '#020617', paddingVertical: 6, paddingHorizontal: 11, borderRadius: 6, borderWidth: 1, borderColor: '#1e293b' },
  bulanBadgeLunas: { backgroundColor: 'rgba(244, 114, 182, 0.15)', borderColor: '#f472b6' },
  bulanTeks: { color: '#64748b', fontSize: 11 },
  bulanTeksLunas: { color: '#f472b6', fontWeight: 'bold' }
});