import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { TreinoContext } from '../context/TreinoContext';

export default function HistoricoScreen() {
  const { historicoGlobal } = useContext(TreinoContext);
  const [cardExpandido, setCardExpandido] = useState(null);

  const alternarExpandir = (id) => {
    setCardExpandido(cardExpandido === id ? null : id);
  };

  return (
    <View style={styles.historyContainer}>
      <Text style={styles.historyMainTitle}>Suas Atividades</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {historicoGlobal.length === 0 ? (
          <Text style={{textAlign: 'center', color: '#666', marginTop: 20}}>Nenhum treino salvo ainda.</Text>
        ) : (
          historicoGlobal.map((item) => (
            <TouchableOpacity key={item.id} style={styles.historyCard} onPress={() => alternarExpandir(item.id)} activeOpacity={0.7}>
              <View style={styles.cardHeader}>
                <View style={[styles.tag, item.tipo === 'Lift' ? styles.tagLift : styles.tagPace]}>
                  <Text style={styles.tagText}>{item.tipo === 'Lift' ? 'FORÇA' : 'CORRIDA'}</Text>
                </View>
                <Text style={styles.cardDateText}>{item.data}</Text>
              </View>
              <Text style={styles.workoutTitle}>{item.titulo}</Text>
              <Text style={styles.workoutLocal}>📍 {item.local}</Text>
              <Text style={styles.workoutDetails}>{item.detalhes}</Text>

              {cardExpandido === item.id && item.tipo === 'Lift' && item.exercicios.length > 0 && (
                <View style={styles.expandedArea}>
                  <Text style={styles.expandedTitle}>Exercícios da Sessão:</Text>
                  {item.exercicios.map((ex) => (
                    <View key={ex.id} style={styles.expandedRow}>
                      <Text style={styles.expandedName}>• {ex.nome}</Text>
                      <Text style={styles.expandedValues}>{ex.carga} | {ex.series}</Text>
                    </View>
                  ))}
                </View>
              )}
              {cardExpandido === item.id && item.observacao ? (
                <View style={styles.obsArea}>
                  <Text style={styles.obsTitle}>Anotações:</Text>
                  <Text style={styles.obsText}>{item.observacao}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  historyContainer: { flex: 1, backgroundColor: '#FFFFFF', padding: 20 },
  historyMainTitle: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 20 },
  historyCard: { backgroundColor: '#F5F5F5', borderRadius: 12, padding: 16, marginBottom: 15, borderLeftWidth: 5, borderLeftColor: '#E0E0E0' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  tagLift: { backgroundColor: '#1A1A1A' },
  tagPace: { backgroundColor: '#E63946' },
  tagText: { color: '#FFFFFF', fontSize: 11, fontWeight: 'bold' },
  cardDateText: { fontSize: 13, color: '#666666' },
  workoutTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 4 },
  workoutLocal: { fontSize: 14, color: '#666666', marginBottom: 8 },
  workoutDetails: { fontSize: 14, color: '#1A1A1A', fontWeight: '500' },
  expandedArea: { marginTop: 15, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#E0E0E0' },
  expandedTitle: { fontSize: 13, fontWeight: 'bold', color: '#666666', marginBottom: 8 },
  expandedRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  expandedName: { fontSize: 14, color: '#1A1A1A', fontWeight: '500' },
  expandedValues: { fontSize: 13, color: '#666666' },
  obsArea: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#E0E0E0', backgroundColor: '#FFF9FA', padding: 10, borderRadius: 8 },
  obsTitle: { fontSize: 13, fontWeight: 'bold', color: '#E63946', marginBottom: 4 },
  obsText: { fontSize: 14, color: '#1A1A1A', fontStyle: 'italic' },
});