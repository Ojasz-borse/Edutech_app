import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';

export default function RootIndexRedirect() {
  const { session } = useAuth();

  useEffect(() => {
    const t = setTimeout(() => {
      if (!session) {
        router.replace('/(auth)/welcome' as never);
      } else if (session.role === 'SCHOOL_ADMIN') {
        router.replace('/(admin)' as never);
      } else if (session.role === 'TEACHER') {
        router.replace('/(teacher)' as never);
      } else {
        router.replace('/(student)' as never);
      }
    }, 50);
    return () => clearTimeout(t);
  }, [session]);

  return (
    <View style={{ flex: 1, backgroundColor: SAAS_THEME.bg, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" color={SAAS_THEME.primary} />
    </View>
  );
}
