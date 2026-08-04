import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { TreinoContext } from '../context/TreinoContext.js';

export default function RegistroScreen({ navigation }) {
  // CORREÇÃO 1: Puxar apenas a nova função 'adicionarTreino' do Contexto
  const { adicionarTreino } = useContext(TreinoContext);
  const [tipoAtividade, setTipoAtividade] = useState('Lift');
  const [salvando, setSalvando] = useState(false); // Estado para mostrar que está salvando na nuvem

  // Estados dos inputs
  const [exerciciosDoTreino, setExerciciosDoTreino] = useState([]);
  const [nomeExercicio, setNomeExercicio] = useState('');
  const [carga, setCarga] = useState('');
  const [seriesReps, setSeriesReps] = useState('');

  const [distancia, setDistancia] = useState('');
  const [horas, setHoras] = useState('');
  const [minutos, setMinutos] = useState('');
  const [segundos, setSegundos] = useState('');
  const [observacao, setObservacao] = useState('');

  // ==========================================
  // 1. CARREGAR TREINO EM ANDAMENTO (RASCUNHO)
  // ==========================================
  useEffect(() => {
    const carregarRascunho = async () => {
      try {
        const rascunho = await AsyncStorage.getItem('@LiftPace_rascunho_exercicios');
        if (rascunho) {
          setExerciciosDoTreino(JSON.parse(rascunho));
        }
      } catch (error) {
        console.error("Erro ao carregar rascunho:", error);
      }
    };
    carregarRascunho();
  }, []);

  // ==========================================
  // 2. SALVAR RASCUNHO A CADA NOVO EXERCÍCIO
  // ==========================================
  useEffect(() => {
    const salvarRascunho = async () => {
      try {
        await AsyncStorage.setItem('@LiftPace_rascunho_exercicios', JSON.stringify(exerciciosDoTreino));
      } catch (error) {
        console.error("Erro ao salvar rascunho:", error);
      }
    };
    salvarRascunho();
  }, [exerciciosDoTreino]);


  const handleMinutos = (valor) => {
    if (parseInt(valor, 10) > 59) setMinutos('59');
    else setMinutos(valor);
  };

  const handleSegundos = (valor) => {
    if (parseInt(valor, 10) > 59) setSegundos('59');
    else setSegundos(valor);
  };

  // Adiciona apenas à lista temporária
  const adicionarExercicioLista = () => {
    if (nomeExercicio.trim() === '') {
      Alert.alert('Faltou o Nome!', 'Digite qual exercício você fez.');
      return;
    }
    
    const novoExercicio = {
      id: Math.random().toString(),
      nome: nomeExercicio,
      carga: carga ? `${carga} kg` : 'N/A',
      series: seriesReps ? seriesReps : 'Séries livres'
    };
    
    setExerciciosDoTreino([...exerciciosDoTreino, novoExercicio]);
    
    // Limpa os campos para o próximo exercício
    setNomeExercicio(''); 
    setCarga(''); 
    setSeriesReps('');
  };

  const descartarTreinoEmAndamento = () => {
    Alert.alert(
      "Cancelar Treino",
      "Tem certeza que deseja apagar todos os exercícios não salvos?",
      [
        { text: "Não", style: "cancel" },
        { text: "Sim, apagar", onPress: () => setExerciciosDoTreino([]), style: 'destructive' }
      ]
    );
  };

  // CORREÇÃO 2: Transformamos em async para esperar o Firebase responder
  const finalizarSessao = async () => {
    if (tipoAtividade === 'Lift' && exerciciosDoTreino.length === 0) {
      Alert.alert('Treino Vazio', 'Adicione pelo menos um exercício antes de finalizar o dia.');
      return;
    }

    setSalvando(true); // Bloqueia o botão enquanto salva

    let tempoFormatado = '';
    if (horas) tempoFormatado += `${horas}h `;
    if (minutos) tempoFormatado += `${minutos}m `;
    if (segundos) tempoFormatado += `${segundos}s`;
    tempoFormatado = tempoFormatado.trim() || '--';

    const novoTreino = {
      tipo: tipoAtividade,
      titulo: tipoAtividade === 'Lift' ? 'Treino de Força' : 'Corrida',
      local: 'Registrado hoje',
      // Removido o ID manual, o Firebase vai gerar um ID único automático!
      data: new Date().toLocaleDateString('pt-BR'),
      detalhes: tipoAtividade === 'Lift' ? `${exerciciosDoTreino.length} exercícios realizados` : `Distância: ${distancia} km | Tempo: ${tempoFormatado}`,
      exercicios: tipoAtividade === 'Lift' ? [...exerciciosDoTreino] : [],
      distanciaValor: tipoAtividade === 'Pace' ? parseFloat(distancia.replace(',', '.')) || 0 : 0,
      observacao: observacao.trim()
    };

    try {
      // CORREÇÃO 3: Usar a nova função do Contexto que manda para a nuvem
      await adicionarTreino(novoTreino);
      
      // Limpa tudo (incluindo o rascunho automático)
      setExerciciosDoTreino([]); 
      setDistancia(''); setHoras(''); setMinutos(''); setSegundos(''); setObservacao('');
      
      // Joga para a tela de histórico
      navigation.navigate('Histórico');
    } catch (error) {
      console.error("Erro ao finalizar sessão:", error);
      Alert.alert('Erro', 'Não foi possível salvar o treino na nuvem.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={[styles.title, {marginTop: 20}]}>Registrar Treino</Text>

      <View style={styles.toggleContainer}>
        <TouchableOpacity style={[styles.toggleBtn, tipoAtividade === 'Lift' && styles.toggleActive]} onPress={() => setTipoAtividade('Lift')}>
          <Text style={[styles.toggleText, tipoAtividade === 'Lift' && styles.toggleTextActive]}>LIFT (Força)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toggleBtn, tipoAtividade === 'Pace' && styles.toggleActive]} onPress={() => setTipoAtividade('Pace')}>
          <Text style={[styles.toggleText, tipoAtividade === 'Pace' && styles.toggleTextActive]}>PACE (Corrida)</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.formContainer}>
        {tipoAtividade === 'Lift' ? (
          <>
            <TextInput style={styles.input} placeholder="Exercício (ex: Supino Reto)" placeholderTextColor="#999" value={nomeExercicio} onChangeText={setNomeExercicio} />
            <View style={styles.row}>
              <TextInput style={[styles.input, styles.halfInput]} placeholder="Carga (kg)" keyboardType="numeric" placeholderTextColor="#999" value={carga} onChangeText={setCarga} />
              <TextInput style={[styles.input, styles.halfInput]} placeholder="Séries x Reps" placeholderTextColor="#999" value={seriesReps} onChangeText={setSeriesReps} />
            </View>
            
            <TouchableOpacity style={styles.secondaryButton} onPress={adicionarExercicioLista}>
              <Text style={styles.secondaryButtonText}>+ INCLUIR NO TREINO ATUAL</Text>
            </TouchableOpacity>

            {/* ÁREA DO TREINO EM ANDAMENTO */}
            {exerciciosDoTreino.length > 0 && (
              <View style={styles.exerciseListContainer}>
                <View style={styles.listHeaderRow}>
                  <Text style={styles.listSectionTitle}>Treino em Andamento:</Text>
                  <TouchableOpacity onPress={descartarTreinoEmAndamento}>
                    <Text style={styles.trashText}>Descartar</Text>
                  </TouchableOpacity>
                </View>
                
                {exerciciosDoTreino.map((item) => (
                  <View key={item.id} style={styles.exerciseRowItem}>
                    <Text style={styles.exerciseNameText}>• {item.nome}</Text>
                    <Text style={styles.exerciseDetailsText}>{item.carga} - {item.series}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        ) : (
          <>
            <TextInput style={styles.input} placeholder="Distância (km)" keyboardType="numeric" placeholderTextColor="#999" value={distancia} onChangeText={setDistancia} />
            <Text style={styles.inputLabel}>Duração do Treino</Text>
            <View style={styles.timeContainer}>
              <View style={styles.timeBox}>
                <TextInput style={styles.timeInput} keyboardType="numeric" maxLength={2} placeholder="00" value={horas} onChangeText={setHoras} />
                <Text style={styles.timeUnit}>h</Text>
              </View>
              <Text style={styles.timeDots}>:</Text>
              <View style={styles.timeBox}>
                <TextInput style={styles.timeInput} keyboardType="numeric" maxLength={2} placeholder="00" value={minutos} onChangeText={handleMinutos} />
                <Text style={styles.timeUnit}>m</Text>
              </View>
              <Text style={styles.timeDots}>:</Text>
              <View style={styles.timeBox}>
                <TextInput style={styles.timeInput} keyboardType="numeric" maxLength={2} placeholder="00" value={segundos} onChangeText={handleSegundos} />
                <Text style={styles.timeUnit}>s</Text>
              </View>
            </View>
          </>
        )}
        <Text style={[styles.inputLabel, {marginTop: 15}]}>Notas da Sessão</Text>
        <TextInput style={[styles.input, styles.textArea]} placeholder="Ex: Alinhamento do banco em 3, dor leve no ombro..." placeholderTextColor="#999" multiline={true} numberOfLines={3} value={observacao} onChangeText={setObservacao} />
      </View>

      {/* Botão com indicador de carregamento */}
      <TouchableOpacity style={[styles.mainButton, {marginBottom: 40}]} onPress={finalizarSessao} disabled={salvando}>
        {salvando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>✅ FINALIZAR TREINO DO DIA</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF', paddingHorizontal: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 8 },
  toggleContainer: { flexDirection: 'row', width: '100%', backgroundColor: '#F5F5F5', borderRadius: 10, padding: 5, marginBottom: 25 },
  toggleBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 8 },
  toggleActive: { backgroundColor: '#E63946' },
  toggleText: { fontSize: 14, fontWeight: 'bold', color: '#1A1A1A' },
  toggleTextActive: { color: '#FFFFFF' },
  formContainer: { width: '100%', marginBottom: 30 },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 15, paddingVertical: 12, fontSize: 16, color: '#1A1A1A', marginBottom: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  halfInput: { width: '48%' },
  secondaryButton: { backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#E63946', paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  secondaryButtonText: { color: '#E63946', fontWeight: 'bold', fontSize: 14 },
  
  // Estilos da Lista Temporária (Rascunho)
  exerciseListContainer: { backgroundColor: '#FFF0F1', borderRadius: 10, padding: 15, maxHeight: 220, borderWidth: 1, borderColor: '#FFD1D4' },
  listHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  listSectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#E63946' },
  trashText: { fontSize: 13, color: '#999', fontWeight: 'bold', textDecorationLine: 'underline' },
  exerciseRowItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#FFD1D4' },
  exerciseNameText: { fontSize: 15, fontWeight: 'bold', color: '#1A1A1A' },
  exerciseDetailsText: { fontSize: 14, color: '#666666' },
  
  inputLabel: { fontSize: 14, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 8, marginLeft: 4 },
  textArea: { height: 80, textAlignVertical: 'top' },
  timeContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  timeBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 10, width: '28%', height: 50 },
  timeInput: { flex: 1, fontSize: 18, fontWeight: 'bold', color: '#1A1A1A', textAlign: 'center' },
  timeUnit: { fontSize: 14, color: '#666666', fontWeight: 'bold' },
  timeDots: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A', paddingBottom: 5 },
  mainButton: { backgroundColor: '#1A1A1A', paddingVertical: 15, paddingHorizontal: 20, borderRadius: 10, alignItems: 'center', marginTop: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 4 },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
});