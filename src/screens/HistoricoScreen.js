import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, TextInput, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TreinoContext } from '../context/TreinoContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebaseConfig'; 

export default function HistoricoScreen() {
  // CORREÇÃO 1: Puxar os métodos atualizados do Firebase
  const { historico, removerTreino, carregarTreinos } = useContext(TreinoContext);
  
  // CORREÇÃO 2: Trava de segurança contra 'undefined'
  const treinos = historico || [];

  const [cardExpandido, setCardExpandido] = useState(null);
  
  // Estados para o Modo de Edição
  const [treinoEmEdicao, setTreinoEmEdicao] = useState(null);
  const [novoTitulo, setNovoTitulo] = useState('');
  const [novaObs, setNovaObs] = useState('');
  const [salvando, setSalvando] = useState(false);

  const alternarExpandir = (id) => {
    setCardExpandido(cardExpandido === id ? null : id);
  };

  // ==========================================
  // LÓGICA DE EDIÇÃO E EXCLUSÃO (FIREBASE)
  // ==========================================
  const deletarTreino = (id) => {
    Alert.alert(
      "Apagar Treino",
      "Tem certeza que deseja apagar este registro permanentemente da nuvem?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Apagar", 
          style: "destructive", 
          onPress: () => {
            // Dispara a função do Context que destrói o documento no Firestore
            removerTreino(id);
          } 
        }
      ]
    );
  };

  const abrirEdicao = (treino) => {
    setTreinoEmEdicao(treino.id);
    setNovoTitulo(treino.titulo);
    setNovaObs(treino.observacao || '');
  };

  const salvarEdicao = async () => {
    setSalvando(true);
    try {
      // 1. Aponta para o documento exato do treino no Firestore
      const treinoRef = doc(db, 'treinos', treinoEmEdicao);
      
      // 2. Manda atualizar apenas esses dois campos
      await updateDoc(treinoRef, {
        titulo: novoTitulo,
        observacao: novaObs
      });

      // 3. Pede para o app recarregar a lista da nuvem
      await carregarTreinos();
      
      setTreinoEmEdicao(null); // Fecha a modal
    } catch (error) {
      console.error("Erro ao atualizar treino: ", error);
      Alert.alert("Erro", "Não foi possível salvar as alterações.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View style={styles.historyContainer}>
      <Text style={styles.historyMainTitle}>Suas Atividades</Text>
      
      <ScrollView showsVerticalScrollIndicator={false}>
        {treinos.length === 0 ? (
          <Text style={{textAlign: 'center', color: '#666', marginTop: 20}}>Nenhum treino salvo ainda.</Text>
        ) : (
          treinos.map((item) => (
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

              {/* ÁREA EXPANDIDA */}
              {cardExpandido === item.id && (
                <View style={styles.expandedArea}>
                  
                  {/* Exibe Exercícios se for Lift e se o array existir */}
                  {item.tipo === 'Lift' && item.exercicios && item.exercicios.length > 0 && (
                    <View style={{marginBottom: 10}}>
                      <Text style={styles.expandedTitle}>Exercícios da Sessão:</Text>
                      {item.exercicios.map((ex, index) => (
                        <View key={ex.id || index} style={styles.expandedRow}>
                          <Text style={styles.expandedName}>• {ex.nome}</Text>
                          <Text style={styles.expandedValues}>{ex.carga} | {ex.series}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Exibe Observação se existir */}
                  {item.observacao ? (
                    <View style={styles.obsArea}>
                      <Text style={styles.obsTitle}>Anotações:</Text>
                      <Text style={styles.obsText}>{item.observacao}</Text>
                    </View>
                  ) : null}

                  {/* BOTOES DE AÇÃO */}
                  <View style={styles.actionButtonsRow}>
                    <TouchableOpacity style={styles.editBtn} onPress={() => abrirEdicao(item)}>
                      <Ionicons name="pencil" size={16} color="#FFFFFF" />
                      <Text style={styles.actionBtnText}>Editar</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.deleteBtn} onPress={() => deletarTreino(item.id)}>
                      <Ionicons name="trash" size={16} color="#E63946" />
                      <Text style={styles.deleteBtnText}>Apagar</Text>
                    </TouchableOpacity>
                  </View>

                </View>
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* MODAL DE EDIÇÃO FLUTUANTE */}
      <Modal visible={treinoEmEdicao !== null} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Editar Registro</Text>
            
            <Text style={styles.inputLabel}>Título do Treino</Text>
            <TextInput 
              style={styles.modalInput} 
              value={novoTitulo} 
              onChangeText={setNovoTitulo} 
            />

            <Text style={styles.inputLabel}>Anotações da Sessão</Text>
            <TextInput 
              style={[styles.modalInput, styles.textArea]} 
              value={novaObs} 
              onChangeText={setNovaObs} 
              multiline={true}
              numberOfLines={4}
            />

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setTreinoEmEdicao(null)} disabled={salvando}>
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.modalSaveBtn} onPress={salvarEdicao} disabled={salvando}>
                {salvando ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.modalSaveText}>Salvar Alterações</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
  
  // Estilos dos Novos Botões
  actionButtonsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#E0E0E0' },
  editBtn: { backgroundColor: '#1A1A1A', flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 6 },
  actionBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13, marginLeft: 6 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 6, borderWidth: 1, borderColor: '#FFD1D4', backgroundColor: '#FFF0F1' },
  deleteBtnText: { color: '#E63946', fontWeight: 'bold', fontSize: 13, marginLeft: 6 },

  // Estilos da Modal de Edição
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 25, shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 20 },
  inputLabel: { fontSize: 14, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 8 },
  modalInput: { backgroundColor: '#F5F5F5', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 15, paddingVertical: 12, fontSize: 16, color: '#1A1A1A', marginBottom: 15 },
  textArea: { height: 100, textAlignVertical: 'top' },
  modalButtonsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  modalCancelBtn: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 8, marginRight: 10, backgroundColor: '#F5F5F5' },
  modalCancelText: { color: '#666666', fontWeight: 'bold', fontSize: 15 },
  modalSaveBtn: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 8, marginLeft: 10, backgroundColor: '#E63946' },
  modalSaveText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
});