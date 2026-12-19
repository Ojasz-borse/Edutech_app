import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { BellRing } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { NotificationLog, NotificationStatus } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { EmptyState } from '@/components/ui';

export default function AdminAlertsScreen() {
  const { session } = useAuth();
  const [logs, setLogs] = useState<NotificationLog[]>([]);
  const [filter, setFilter] = useState<'ALL' | NotificationStatus>('ALL');

  const load = useCallback(async () => {
    if (!session) return;
    const data = await mockClient.getSchoolSummary(session.school_id);
    setLogs(data.notification_logs);
  }, [session]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = logs.filter((l) => (filter === 'ALL' ? true : l.status === filter));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
        {(['ALL', 'SENT', 'FAILED'] as const).map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: filter === f ? SAAS_THEME.primary : '#FFFFFF',
              borderWidth: 1,
              borderColor: SAAS_THEME.border,
            }}
          >
            <Text style={{ fontWeight: '700', fontSize: 13, color: filter === f ? '#FFFFFF' : SAAS_THEME.ink }}>{f}</Text>
          </Pressable>
        ))}
      </View>

      {filtered.length === 0 ? (
        <EmptyState title="No notification logs" subtitle="No parent alerts match the selected filter." />
      ) : (
        filtered.map((log) => (
          <Card key={log.log_id} style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <BellRing size={15} color={SAAS_THEME.primary} />
                <Text style={{ fontWeight: '700', color: SAAS_THEME.ink }}>
                  {log.student_name} (Roll {log.roll_number})
                </Text>
              </View>
              <Badge label={`${log.channel} • ${log.status}`} tone={log.status === 'SENT' ? 'success' : 'danger'} />
            </View>
            <Text style={{ fontSize: 12, color: SAAS_THEME.muted }}>{log.recipient} • {log.provider_ref}</Text>
            <Text style={{ fontSize: 13, color: SAAS_THEME.ink, marginTop: 6 }}>{log.message_preview}</Text>
          </Card>
        ))
      )}
    </ScrollView>
  );
}
