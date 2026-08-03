import 'react-native-gesture-handler'; // ESSA TEM QUE SER A EXATA PRIMEIRA LINHA DO ARQUIVO
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context'; // IMPORT DO ESCUDO PROTETOR

import { TreinoProvider } from './src/context/TreinoContext';
import DashboardScreen from './src/screens/DashboardScreen';
import RegistroScreen from './src/screens/RegistroScreen';
import HistoricoScreen from './src/screens/HistoricoScreen';
import MetasScreen from './src/screens/MetasScreen';
import PerfilScreen from './src/screens/PerfilScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <TreinoProvider>
        <NavigationContainer>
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
        </NavigationContainer>
      </TreinoProvider>
    </SafeAreaProvider>
  );
}