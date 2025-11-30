import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Home, Music, Download, Settings } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';

import SurahScreen from './screens/SurahScreen';
import ReciterScreen from './screens/ReciterScreen';
import DownloadScreen from './screens/DownloadScreen';
import SettingsScreen from './screens/SettingsScreen';

const Tab = createBottomTabNavigator();

import { PlayerProvider, usePlayer } from './contexts/PlayerContext';

import { Player } from './components/Player';
import { FullPlayer } from './components/FullPlayer';

function AppContent() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const { settings } = usePlayer();
  const isDark = settings.darkMode;

  // Sync settings with NativeWind
  React.useEffect(() => {
    setColorScheme(settings.darkMode ? 'dark' : 'light');
  }, [settings.darkMode]);

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: isDark ? '#020617' : '#ffffff',
            borderTopColor: isDark ? '#1e293b' : '#e2e8f0',
          },
          tabBarActiveTintColor: '#10b981', // emerald-500
          tabBarInactiveTintColor: isDark ? '#94a3b8' : '#64748b',
          tabBarIcon: ({ color, size }) => {
            if (route.name === 'Surahs') {
              return <Home color={color} size={size} />;
            } else if (route.name === 'Reciters') {
              return <Music color={color} size={size} />;
            } else if (route.name === 'Downloads') {
              return <Download color={color} size={size} />;
            } else if (route.name === 'Settings') {
              return <Settings color={color} size={size} />;
            }
          },
        })}
      >
        <Tab.Screen name="Surahs" component={SurahScreen} />
        <Tab.Screen name="Reciters" component={ReciterScreen} />
        <Tab.Screen name="Downloads" component={DownloadScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
      <Player />
      <FullPlayer />
      <StatusBar style={isDark ? "light" : "dark"} />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PlayerProvider>
        <AppContent />
      </PlayerProvider>
    </SafeAreaProvider>
  );
}
