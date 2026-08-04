import React, { createContext, useState, useEffect } from 'react';
import { collection, addDoc, getDocs, query, where, deleteDoc, doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../../firebaseConfig'; 

export const TreinoContext = createContext();

export const TreinoProvider = ({ children }) => {
  const [historico, setHistorico] = useState([]);
  const [nomeUsuario, setNomeUsuario] = useState('');

  // 1. Busca os treinos
  const carregarTreinos = async () => {
    if (!auth.currentUser) return;
    try {
      const q = query(collection(db, 'treinos'), where('userId', '==', auth.currentUser.uid));
      const querySnapshot = await getDocs(q);
      const treinosFirebase = [];
      querySnapshot.forEach((doc) => {
        treinosFirebase.push({ id: doc.id, ...doc.data() });
      });
      treinosFirebase.sort((a, b) => new Date(b.data) - new Date(a.data));
      setHistorico(treinosFirebase);
    } catch (error) {
      console.error("Erro ao carregar treinos: ", error);
    }
  };

  // 2. Busca o nome do usuário
  const carregarPerfil = async () => {
    if (!auth.currentUser) return;
    try {
      const userDocRef = doc(db, 'usuarios', auth.currentUser.uid);
      const docSnap = await getDoc(userDocRef);
      if (docSnap.exists()) {
        setNomeUsuario(docSnap.data().nome || '');
      }
    } catch (error) {
      console.error("Erro ao carregar perfil no Context: ", error);
    }
  };

  const adicionarTreino = async (novoTreino) => {
    if (!auth.currentUser) return;
    try {
      const treinoComUser = { ...novoTreino, userId: auth.currentUser.uid, data: new Date().toISOString() };
      const docRef = await addDoc(collection(db, 'treinos'), treinoComUser);
      setHistorico([{ id: docRef.id, ...treinoComUser }, ...historico]);
    } catch (error) {
      console.error("Erro ao salvar treino: ", error);
    }
  };

  const removerTreino = async (id) => {
    try {
      await deleteDoc(doc(db, 'treinos', id));
      setHistorico(historico.filter(treino => treino.id !== id));
    } catch (error) {
      console.error("Erro ao deletar treino: ", error);
    }
  };

  // Carrega tudo quando o usuário entra
  useEffect(() => {
    carregarTreinos();
    carregarPerfil();
  }, [auth.currentUser]);

  return (
    <TreinoContext.Provider value={{ 
      historico, 
      adicionarTreino, 
      removerTreino, 
      carregarTreinos, 
      nomeUsuario, 
      setNomeUsuario 
    }}>
      {children}
    </TreinoContext.Provider>
  );
};