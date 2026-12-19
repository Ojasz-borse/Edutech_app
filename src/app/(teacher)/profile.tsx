import React from 'react';
import { ScrollView, Text } from 'react-native';
import { router } from 'expo-router';
import { LogOut } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';

export default function TeacherProfileScreen() {
  const { session, logout } = useAuth();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <Card style={{ marginBottom: 14 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: SAAS_THEME.ink }}>{session?.display_name}</Text>
        <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginTop: 4 }}>
          {session?.school_name} ({session?.school_code})
        </Text>
        <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginTop: 2 }}>
          Class Teaching: Grade {session?.class_grade ?? 6} • Timings: 08:15 – 15:15
        </Text>
      </Card>

      <Button
        label="Log Out"
        variant="danger"
        icon={<LogOut size={18} color="#FFFFFF" />}
        onPress={() => {
          logout();
          router.replace('/(auth)/welcome' as never);
        }}
      />
    </ScrollView>
  );
}
