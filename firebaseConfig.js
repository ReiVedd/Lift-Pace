import { initializeApp } from 'firebase/app';
// Trocamos getAuth por initializeAuth e importamos a persistência nativa
import { initializeAuth, getReactNativePersistence } from 'firebase/auth'; 
import { initializeFirestore, memoryLocalCache } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';


// Suas chaves (mantenha as suas originais aqui)
const firebaseConfig = {
  apiKey: "AIzaSyDPFT6NfMT-tENoWw4RGey7PA8VcI1Gweo",
  authDomain: "lift-pace.firebaseapp.com",
  projectId: "lift-pace",
  storageBucket: "lift-pace.firebasestorage.app",
  messagingSenderId: "960041612084",
  appId: "1:960041612084:web:83c32e86314894d4566b61"
};

// Inicializa o app
const app = initializeApp(firebaseConfig);

// 1. Inicializa a Autenticação COM PERSISTÊNCIA NA MEMÓRIA DO CELULAR
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// 2. Inicializa o Banco de Dados com a trava contra o bug de rede
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  localCache: memoryLocalCache() // Força o app a ignorar qualquer lixo corrompido no celular
});