import React, { createContext, useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const TreinoContext = createContext();

export const TreinoProvider = ({ children }) => {
  const [historicoGlobal, setHistoricoGlobal] = useState([]);
  const [nomeUsuario, setNomeUsuario] = useState('Diogenes Raimundo');
  const [dadosCarregados, setDadosCarregados] = useState(false);

  // Carrega os dados salvos ao abrir o app
  useEffect(() => {
    const carregarDados = async () => {
      try {
        const historicoSalvo = await AsyncStorage.getItem('@LiftPace_historico');
        const nomeSalvo = await AsyncStorage.getItem('@LiftPace_nome');
        
        if (historicoSalvo) setHistoricoGlobal(JSON.parse(historicoSalvo));
        if (nomeSalvo) setNomeUsuario(nomeSalvo);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      } finally {
        setDadosCarregados(true);
      }
    };
    carregarDados();
  }, []);

  // Salva automaticamente quando houver mudança
  useEffect(() => {
    const salvarDados = async () => {
      if (dadosCarregados) {
        try {
          await AsyncStorage.setItem('@LiftPace_historico', JSON.stringify(historicoGlobal));
          await AsyncStorage.setItem('@LiftPace_nome', nomeUsuario);
        } catch (error) {
          console.error("Erro ao salvar dados:", error);
        }
      }
    };
    salvarDados();
  }, [historicoGlobal, nomeUsuario, dadosCarregados]);

  if (!dadosCarregados) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' }}>
        <Text style={{ fontSize: 18, color: '#E63946', fontWeight: 'bold' }}>Carregando dados...</Text>
      </View>
    );
  }

  return (
    <TreinoContext.Provider value={{ historicoGlobal, setHistoricoGlobal, nomeUsuario, setNomeUsuario }}>
      {children}
    </TreinoContext.Provider>
  );
};