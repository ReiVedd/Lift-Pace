import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TreinoContext } from '../context/TreinoContext';
import { auth, db } from '../../firebaseConfig';
import { signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export default function PerfilScreen({ navigation }) {
  const { nomeUsuario, setNomeUsuario } = useContext(TreinoContext);
  const [isEditing, setIsEditing] = useState(false);
  const [idade, setIdade] = useState('20');
  const [peso, setPeso] = useState('78'); 
  const [altura, setAltura] = useState('175'); 
  const [loading, setLoading] = useState(false);

  // 1. Busca os dados assim que a tela abre
  useEffect(() => {
    const carregarDadosPessoais = async () => {
      if (!auth.currentUser) return;
      
      setLoading(true);
      try {
        const userDocRef = doc(db, 'usuarios', auth.currentUser.uid);
        const docSnap = await getDoc(userDocRef);

        if (docSnap.exists()) {
          const dados = docSnap.data();
          setNomeUsuario(dados.nome || '');
          setIdade(dados.idade || '20');
          setPeso(dados.peso || '');
          setAltura(dados.altura || '');
        }
      } catch (error) {
        console.error("Erro ao buscar perfil: ", error);
      } finally {
        setLoading(false);
      }
    };

    carregarDadosPessoais();
  }, []);

  // 2. Controla o botão de Editar/Salvar
  const handleAcaoPerfil = async () => {
    // Se não estiver editando, apenas abre os campos
    if (!isEditing) {
      setIsEditing(true);
      return;
    }

    // Se já estiver editando, salva no Firebase
    if (!auth.currentUser) return;
    setLoading(true);
    
    try {
      const userDocRef = doc(db, 'usuarios', auth.currentUser.uid);
      
      await setDoc(userDocRef, {
        nome: nomeUsuario || '',
        idade: idade || '',
        peso: peso || '',
        altura: altura || '',
        atualizadoEm: new Date().toISOString()
      }, { merge: true });

      Alert.alert('Sucesso', 'Seus dados foram atualizados!', [
        { text: "OK", onPress: () => navigation.navigate('Home') }
      ]);
      
      // Faz a tela voltar ao modo de visualização
      setIsEditing(false);
      
    } catch (error) {
      console.error("Erro ao salvar perfil: ", error);
      Alert.alert('Erro', error.message);
    } finally {
      setLoading(false);
    }
  };

  // 3. Função de Logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Erro ao sair: ", error);
    }
  };

  return (
    <ScrollView style={styles.tabContainer} showsVerticalScrollIndicator={false}>
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="person" size={45} color="#FFFFFF" />
          </View>
          <View style={styles.avatarBadge}>
            <Ionicons name="camera" size={12} color="#FFFFFF" />
          </View>
        </View>
        
        {isEditing ? (
          <View style={styles.editForm}>
             <TextInput 
               style={styles.editInputPrincipal} 
               value={nomeUsuario} 
               onChangeText={setNomeUsuario} 
               placeholder="Seu nome" 
             />
             <View style={styles.statsCardsRow}>
               <View style={styles.statMiniCardEdit}>
                 <Text style={styles.physicalLabel}>Idade</Text>
                 <TextInput 
                   style={styles.editInputMini} 
                   value={idade} 
                   onChangeText={setIdade} 
                   keyboardType="numeric" 
                   maxLength={2} 
                 />
               </View>
               <View style={styles.statMiniCardEdit}>
                 <Text style={styles.physicalLabel}>Peso</Text>
                 <TextInput 
                   style={styles.editInputMini} 
                   value={peso} 
                   onChangeText={setPeso} 
                   keyboardType="numeric" 
                   maxLength={5} 
                 />
               </View>
               <View style={styles.statMiniCardEdit}>
                 <Text style={styles.physicalLabel}>Altura</Text>
                 <TextInput 
                   style={styles.editInputMini} 
                   value={altura} 
                   onChangeText={setAltura} 
                   keyboardType="numeric" 
                   maxLength={3} 
                 />
               </View>
             </View>
          </View>
        ) : (
          <>
            <Text style={styles.profileName}>{nomeUsuario || 'Atleta'}</Text>
            
            <View style={styles.statsCardsRow}>
              <View style={styles.statMiniCard}>
                <Ionicons name="calendar-outline" size={22} color="#E63946" style={{marginBottom: 6}} />
                <Text style={styles.statMiniValue}>{idade}</Text>
                <Text style={styles.statMiniLabel}>Anos</Text>
              </View>
              <View style={styles.statMiniCard}>
                <Ionicons name="scale-outline" size={22} color="#E63946" style={{marginBottom: 6}} />
                <Text style={styles.statMiniValue}>{peso}</Text>
                <Text style={styles.statMiniLabel}>Kg</Text>
              </View>
              <View style={styles.statMiniCard}>
                <Ionicons name="body-outline" size={22} color="#E63946" style={{marginBottom: 6}} />
                <Text style={styles.statMiniValue}>{altura}</Text>
                <Text style={styles.statMiniLabel}>Cm</Text>
              </View>
            </View>
          </>
        )}
      </View>

      <View style={styles.configContainer}>
        <Text style={styles.configSectionTitle}>Opções da Conta</Text>
        
        <TouchableOpacity style={styles.configRow} onPress={handleAcaoPerfil} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#E63946" style={{ marginLeft: 15 }} />
          ) : (
            <>
              <Ionicons name={isEditing ? "checkmark-circle" : "create-outline"} size={20} color={isEditing ? "#E63946" : "#1A1A1A"} />
              <Text style={[styles.configText, isEditing && {color: '#E63946', fontWeight: 'bold'}]}>
                {isEditing ? "Salvar Dados Físicos" : "Editar Dados Físicos"}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* Botão de Logout usando o seu estilo vermelho de perigo */}
        <TouchableOpacity style={[styles.configRow, styles.dangerRow]} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#E63946" />
          <Text style={[styles.configText, styles.dangerText]}>Sair da Conta</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tabContainer: { flex: 1, backgroundColor: '#FFFFFF', padding: 20 },
  profileHeader: { alignItems: 'center', marginVertical: 20 },
  avatarContainer: { position: 'relative', marginBottom: 12 },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#1A1A1A', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#E63946' },
  avatarBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#E63946', width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#FFFFFF' },
  profileName: { fontSize: 22, fontWeight: 'bold', color: '#1A1A1A' },
  statsCardsRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 25, marginBottom: 10 },
  statMiniCard: { width: '31%', backgroundColor: '#FFFFFF', borderRadius: 16, paddingVertical: 18, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3, borderWidth: 1, borderColor: '#F0F0F0' },
  statMiniValue: { fontSize: 22, fontWeight: '900', color: '#1A1A1A' },
  statMiniLabel: { fontSize: 12, color: '#666666', fontWeight: '600', textTransform: 'uppercase' },
  editForm: { width: '100%', alignItems: 'center', marginTop: 5 },
  editInputPrincipal: { backgroundColor: '#F9F9F9', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 12, paddingHorizontal: 15, paddingVertical: 12, fontSize: 20, fontWeight: 'bold', color: '#1A1A1A', width: '100%', textAlign: 'center' },
  statMiniCardEdit: { width: '31%', backgroundColor: '#F9F9F9', borderRadius: 16, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: '#E0E0E0' },
  editInputMini: { fontSize: 20, fontWeight: '900', color: '#1A1A1A', textAlign: 'center', width: '100%', marginTop: 4 },
  physicalLabel: { fontSize: 12, color: '#666666', fontWeight: 'bold', marginBottom: 4 },
  configContainer: { marginTop: 20, width: '100%' },
  configSectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#666666', textTransform: 'uppercase', marginBottom: 10 },
  configRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  configText: { fontSize: 16, color: '#1A1A1A', marginLeft: 15 },
  dangerRow: { borderBottomWidth: 0, marginTop: 15 },
  dangerText: { color: '#E63946', fontWeight: 'bold' }
});