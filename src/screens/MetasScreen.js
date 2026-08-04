import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TreinoContext } from '../context/TreinoContext';

export default function MetasScreen() {
  // CORREÇÃO 1: Puxar 'historico' (novo padrão do Firebase) em vez de 'historicoGlobal'
  const { historico } = useContext(TreinoContext);
  
  // CORREÇÃO 2: Trava de segurança para caso o Firebase ainda esteja carregando
  const treinos = historico || [];
  
  const prsPorExercicio = {};
  let maxDistancia = 0;

  treinos.forEach((treino) => {
    if (treino.tipo === 'Pace' && (treino.distanciaValor || 0) > maxDistancia) {
      maxDistancia = treino.distanciaValor;
    }

    // CORREÇÃO 3: Garantir que 'exercicios' existe antes de fazer o map/forEach
    if (treino.tipo === 'Lift' && treino.exercicios && treino.exercicios.length > 0) {
      treino.exercicios.forEach((ex) => {
        if (!ex.nome) return; // Evita quebra se um exercício for salvo sem nome

        const nomeChave = ex.nome.trim().toUpperCase();
        const cargaNum = parseFloat(ex.carga.replace(' kg', '')) || 0;

        if (cargaNum > 0) {
          if (!prsPorExercicio[nomeChave] || cargaNum > prsPorExercicio[nomeChave].carga) {
            prsPorExercicio[nomeChave] = {
              nomeOriginal: ex.nome.trim(),
              carga: cargaNum
            };
          }
        }
      });
    }
  });

  const listaPRsForca = Object.values(prsPorExercicio).sort((a, b) => b.carga - a.carga);

  const medalhas = [
    { id: '1', titulo: 'Primeiro KM', desc: 'Completou a primeira corrida', conquistado: maxDistancia > 0 },
    { id: '2', titulo: 'Força Bruta', desc: 'Ergueu 50kg ou mais em algo', conquistado: listaPRsForca.some(pr => pr.carga >= 50) },
    { id: '3', titulo: 'Constância', desc: 'Registrou 3 treinos no app', conquistado: treinos.length >= 3 },
    { id: '4', titulo: 'Meia Maratona', desc: 'Correu mais de 21km de uma vez', conquistado: maxDistancia >= 21 },
  ];

  return (
    <ScrollView style={styles.tabContainer} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Recordes de Força (PRs)</Text>
      
      {listaPRsForca.length > 0 ? (
        listaPRsForca.map((pr, index) => (
          <View key={index} style={styles.recordCard}>
            <View style={styles.recordInfo}>
              <Ionicons name="barbell-outline" size={24} color="#1A1A1A" />
              <Text style={styles.recordExercise}>{pr.nomeOriginal}</Text>
            </View>
            <Text style={styles.recordValue}>{pr.carga} kg</Text>
          </View>
        ))
      ) : (
        <Text style={{color: '#666', marginBottom: 20}}>Nenhum recorde de força registrado ainda.</Text>
      )}

      <Text style={[styles.sectionTitle, { marginTop: 15 }]}>Recordes de Corrida</Text>
      <View style={styles.recordCard}>
        <View style={styles.recordInfo}>
          <Ionicons name="walk-outline" size={24} color="#1A1A1A" />
          <Text style={styles.recordExercise}>Maior Distância</Text>
        </View>
        <Text style={styles.recordValue}>{maxDistancia > 0 ? `${maxDistancia} km` : '--'}</Text>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 25 }]}>Conquistas e Medalhas</Text>
      <View style={styles.medalGrid}>
        {medalhas.map((medalha) => (
          <View key={medalha.id} style={[styles.medalCard, !medalha.conquistado && styles.medalLocked]}>
            <Ionicons name="trophy" size={32} color={medalha.conquistado ? '#E63946' : '#B3B3B3'} />
            <Text style={styles.medalTitle}>{medalha.titulo}</Text>
            <Text style={styles.medalDesc}>{medalha.desc}</Text>
          </View>
        ))}
      </View>
      <View style={{height: 40}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tabContainer: { flex: 1, backgroundColor: '#FFFFFF', padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 15 },
  recordCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F5F5F5', padding: 15, borderRadius: 10, marginBottom: 10 },
  recordInfo: { flexDirection: 'row', alignItems: 'center' },
  recordExercise: { fontSize: 16, fontWeight: '500', color: '#1A1A1A', marginLeft: 12 },
  recordValue: { fontSize: 16, fontWeight: 'bold', color: '#E63946' },
  medalGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  medalCard: { backgroundColor: '#F5F5F5', width: '48%', padding: 15, borderRadius: 12, alignItems: 'center', marginBottom: 15, textAlign: 'center' },
  medalLocked: { opacity: 0.5 },
  medalTitle: { fontSize: 14, fontWeight: 'bold', color: '#1A1A1A', marginTop: 8, marginBottom: 4 },
  medalDesc: { fontSize: 11, color: '#666666', textAlign: 'center' },
});