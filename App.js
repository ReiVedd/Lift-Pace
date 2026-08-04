import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Configurações do Firebase
import { auth } from './firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

// Importação das Telas e Contexto
import { TreinoProvider } from './src/context/TreinoContext';
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import RegistroScreen from './src/screens/RegistroScreen';
import HistoricoScreen from './src/screens/HistoricoScreen';
import MetasScreen from './src/screens/MetasScreen';
import PerfilScreen from './src/screens/PerfilScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Componente que guarda as suas abas
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Registrar') iconName = focused ? 'add-circle' : 'add-circle-outline';
          else if (route.name === 'Histórico') iconName = focused ? 'list' : 'list-outline';
          else if (route.name === 'Metas') iconName = focused ? 'trophy' : 'trophy-outline';
          else if (route.name === 'Perfil') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#E63946',
        tabBarInactiveTintColor: '#1A1A1A',
        tabBarStyle: { backgroundColor: '#FFFFFF', borderTopColor: '#E0E0E0', paddingBottom: 5, height: 60 },
        headerStyle: { backgroundColor: '#FFFFFF', elevation: 0, shadowOpacity: 0, borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
        headerTintColor: '#1A1A1A',
        headerTitleStyle: { fontWeight: 'bold' },
      })}
    >
      <Tab.Screen name="Home" component={DashboardScreen} options={{ title: 'Lift & Pace' }} />
      <Tab.Screen name="Registrar" component={RegistroScreen} />
      <Tab.Screen name="Histórico" component={HistoricoScreen} />
      <Tab.Screen name="Metas" component={MetasScreen} />
      <Tab.Screen name="Perfil" component={PerfilScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Fica escutando se o usuário logou ou deslogou
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsInitializing(false);
    });
    return unsubscribe;
  }, []);

  // Exibe tela de carregamento rápida enquanto verifica a sessão
  if (isInitializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1A1A1A' }}>
        <ActivityIndicator size="large" color="#E63946" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <TreinoProvider>
        <NavigationContainer>
          {user ? (
            // Usuário logado -> Vai para o App Principal
            <MainTabs />
          ) : (
            // Usuário deslogado -> Fica preso na pilha de Autenticação
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Login" component={LoginScreen} />
            </Stack.Navigator>
          )}
        </NavigationContainer>
      </TreinoProvider>
    </SafeAreaProvider>
  );
}