import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider } from './src/context/ThemeContext';
import AppNavigator from './src/navigation/AppNavigator';
import SideMenu from './src/components/SideMenu';
import SplashScreen from './src/screens/SplashScreen';
import {
  createChannel,
  requestNotificationPermission
} from './src/utils/notificationService';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    setupNotifications();
  }, []);

  const setupNotifications = async () => {
    await createChannel();
    await requestNotificationPermission();
  };

  if (showSplash) {
    return (
      <ThemeProvider>
        <SplashScreen onFinish={() => setShowSplash(false)} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <NavigationContainer>
        <View style={{ flex: 1 }}>
          <AppNavigator onOpenMenu={() => setMenuVisible(true)} />
          <SideMenu
            visible={menuVisible}
            onClose={() => setMenuVisible(false)}
          />
        </View>
      </NavigationContainer>
    </ThemeProvider>
  );
}