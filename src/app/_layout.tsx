import '../../global.css';
import React from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/context/AuthContext';
import { DemoSwitcherModal } from '@/components/DemoSwitcherModal';
import { ToastHost } from '@/components/Toast';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <Stack screenOptions={{ headerShown: false }} />
          <ToastHost />
          <DemoSwitcherModal />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
