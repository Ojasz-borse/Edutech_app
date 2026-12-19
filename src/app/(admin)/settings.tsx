import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Copy, LogOut } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { School } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useToast } from '@/components/Toast';

export default function AdminSettingsScreen() {
  const { session, logout } = useAuth();
  const showToast = useToast((s) => s.show);
  const [school, setSchool] = useState<School | null>(null);

  const load = useCallback(async () => {
    if (!session) return;
    const data = await mockClient.getSchoolSummary(session.school_id);
    setSchool(data.school);
  }, [session]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <Card style={{ marginBottom: 14 }}>
        <Text style={{ fontSize: 13, fontWeight: '700', color: SAAS_THEME.muted }}>INSTITUTION SCHOOL CODE</Text>
        <View style={{ backgroundColor: SAAS_THEME.primarySoft, padding: 16, borderRadius: 14, alignItems: 'center', marginVertical: 12 }}>
          <Text style={{ fontSize: 28, fontWeight: '900', color: SAAS_THEME.primary, letterSpacing: 2 }}>
            {school?.school_code ?? session?.school_code ?? 'XYZ-4821'}
          </Text>
        </View>
        <Button
          label="Copy & Share School Code"
          variant="secondary"
          icon={<Copy size={16} color={SAAS_THEME.ink} />}
          onPress={() => showToast(`Copied ${school?.school_code ?? 'XYZ-4821'} to clipboard`)}
        />
      </Card>

      {school && (
        <Card style={{ marginBottom: 18 }}>
          <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink, marginBottom: 8 }}>Timings & Working Days</Text>
          <Text style={{ fontSize: 13, color: SAAS_THEME.muted }}>
            Hours: {school.school_start_time} – {school.school_end_time} IST
          </Text>
          <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginTop: 4 }}>
            Working Days: {school.working_days.join(', ')}
          </Text>
          <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginTop: 4 }}>
            Address: {school.address}
          </Text>
        </Card>
      )}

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
