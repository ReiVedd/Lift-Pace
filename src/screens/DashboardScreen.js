import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TreinoContext } from '../context/TreinoContext';

export default function DashboardScreen({ navigation }) {
 // CORREÇÃO: Trocamos historicoGlobal por historico para bater com o Contexto
  const { historico, nomeUsuario } = useContext(TreinoContext);
  
  const primeiroNome = nomeUsuario?.split(' ')[0] || 'Atleta';
  const treinos = historico || [];

  const totalLifts = treinos.filter((t) => t.tipo === 'Lift').length;
  const totalKm = treinos
    .filter((t) => t.tipo === 'Pace')
    .reduce((acum, t) => acum + (t.distanciaValor || 0), 0)
    .toFixed(1);

  const ultimoTreino = treinos.length > 0 ? treinos[0] : null;

  return (
    <ScrollView style={styles.homeContainer} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Olá, {primeiroNome}!</Text>
          <Text style={styles.subGreeting}>Pronto para superar seus limites?</Text>
        </View>
        <View style={styles.avatarMini}>
          <Ionicons name="person" size={24} color="#FFFFFF" />
        </View>
      </View>

      <View style={styles.statsWrapper}>
        <View style={styles.statCard}>
          <View style={styles.iconWrapperBox}>
            <Ionicons name="barbell" size={28} color="#E63946" />
          </View>
          <Text style={styles.statValue}>{totalLifts}</Text>
          <Text style={styles.statLabel}>Lifts Realizados</Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.iconWrapperBox}>
            <Ionicons name="walk" size={28} color="#E63946" />
          </View>
          <Text style={styles.statValue}>{totalKm} <Text style={{fontSize: 16, color: '#666'}}>km</Text></Text>
          <Text style={styles.statLabel}>Distância Total</Text>
        </View>
      </View>

      <View style={styles.recentSection}>
        <Text style={styles.sectionTitleHome}>Última Atividade</Text>
        {ultimoTreino ? (
          <View style={styles.recentCard}>
            <View style={styles.cardHeader}>
               <View style={[styles.tag, ultimoTreino.tipo === 'Lift' ? styles.tagLift : styles.tagPace]}>
                  <Text style={styles.tagText}>{ultimoTreino.tipo === 'Lift' ? 'FORÇA' : 'CORRIDA'}</Text>
                </View>
                <Text style={styles.recentDate}>{ultimoTreino.data}</Text>
            </View>
            <Text style={styles.recentTitle}>{ultimoTreino.titulo}</Text>
            <Text style={styles.recentDetails}>{ultimoTreino.detalhes}</Text>
          </View>
        ) : (
          <View style={styles.emptyRecentCard}>
            <Ionicons name="fitness-outline" size={40} color="#CCCCCC" />
            <Text style={styles.emptyRecentText}>Nenhum treino registrado ainda.</Text>
          </View>
        )}
      </View>

      <TouchableOpacity style={styles.heroButton} onPress={() => navigation.navigate('Registrar')} activeOpacity={0.8}>
        <Ionicons name="flash" size={24} color="#FFFFFF" style={{marginRight: 8}} />
        <Text style={styles.heroButtonText}>COMEÇAR NOVO TREINO</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  homeContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 30, paddingBottom: 25 },
  greeting: { fontSize: 26, fontWeight: 'bold', color: '#1A1A1A' },
  subGreeting: { fontSize: 14, color: '#666666', marginTop: 4 },
  avatarMini: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#1A1A1A', justifyContent: 'center', alignItems: 'center' },
  statsWrapper: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 35 },
  statCard: { width: '48%', backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 4, borderWidth: 1, borderColor: '#F0F0F0' },
  iconWrapperBox: { width: 46, height: 46, borderRadius: 12, backgroundColor: '#FFF0F1', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  statValue: { fontSize: 32, fontWeight: '900', color: '#1A1A1A', marginBottom: 2 },
  statLabel: { fontSize: 13, color: '#666666', fontWeight: '600' },
  recentSection: { paddingHorizontal: 20, marginBottom: 35 },
  sectionTitleHome: { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 15 },
  recentCard: { backgroundColor: '#F9F9F9', borderRadius: 16, padding: 20, borderLeftWidth: 5, borderLeftColor: '#1A1A1A' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  tagLift: { backgroundColor: '#1A1A1A' },
  tagPace: { backgroundColor: '#E63946' },
  tagText: { color: '#FFFFFF', fontSize: 11, fontWeight: 'bold' },
  recentTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A', marginTop: 12, marginBottom: 4 },
  recentDate: { fontSize: 13, color: '#666666' },
  recentDetails: { fontSize: 14, color: '#666666', fontWeight: '500' },
  emptyRecentCard: { backgroundColor: '#F9F9F9', borderRadius: 16, padding: 30, alignItems: 'center', borderStyle: 'dashed', borderWidth: 2, borderColor: '#E0E0E0' },
  emptyRecentText: { color: '#999999', marginTop: 10, fontSize: 14 },
  heroButton: { backgroundColor: '#E63946', flexDirection: 'row', marginHorizontal: 20, paddingVertical: 18, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 40, shadowColor: '#E63946', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  heroButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
});