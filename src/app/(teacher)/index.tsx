import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ClipboardCheck, Clock, Trophy, Users } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { Contest } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';

export default function TeacherHomeScreen() {
  const { session } = useAuth();
  const classGrade = session?.class_grade ?? 6;
  const [strength, setStrength] = useState(0);
  const [contests, setContests] = useState<Contest[]>([]);

  useEffect(() => {
    if (!session) return;
    mockClient.getClassStrength(session.school_id, classGrade).then(setStrength);
    mockClient.listContests(session.school_id, classGrade).then(setContests);
  }, [session, classGrade]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
        <Card style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Users size={16} color={SAAS_THEME.primary} />
            <Text style={{ fontSize: 12, fontWeight: '700', color: SAAS_THEME.muted }}>CLASS STRENGTH</Text>
          </View>
          <Text style={{ fontSize: 28, fontWeight: '900', color: SAAS_THEME.ink, marginTop: 6, fontVariant: ['tabular-nums'] }}>
            {strength}
          </Text>
          <Text style={{ fontSize: 12, color: SAAS_THEME.muted }}>Class {classGrade} Enrolled</Text>
        </Card>

        <Card style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Clock size={16} color={SAAS_THEME.success} />
            <Text style={{ fontSize: 12, fontWeight: '700', color: SAAS_THEME.muted }}>TODAY'S TIMING</Text>
          </View>
          <Text style={{ fontSize: 18, fontWeight: '800', color: SAAS_THEME.ink, marginTop: 10 }}>08:15 – 15:15</Text>
          <Text style={{ fontSize: 12, color: SAAS_THEME.muted }}>Class Teacher</Text>
        </Card>
      </View>

      <Card style={{ marginBottom: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <ClipboardCheck size={20} color={SAAS_THEME.primary} />
            <Text style={{ fontSize: 16, fontWeight: '800', color: SAAS_THEME.ink }}>1-Tap Daily Attendance</Text>
          </View>
          <Badge label="UNDER 15 SEC" tone="success" />
        </View>
        <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginBottom: 12 }}>
          All students default to PRESENT. Tap Absent or Late to queue parent SMS + Email alarms.
        </Text>
        <Button label="Mark Class Attendance" onPress={() => router.push('/(teacher)/attendance' as never)} />
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Trophy size={18} color={SAAS_THEME.primary} />
          <Text style={{ fontSize: 16, fontWeight: '800', color: SAAS_THEME.ink }}>
            Active Contests ({contests.length})
          </Text>
        </View>
        {contests.map((c) => (
          <View key={c.contest_id} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#F1F5F9', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: SAAS_THEME.ink }}>{c.title}</Text>
              <Text style={{ fontSize: 12, color: SAAS_THEME.muted }}>{c.question_ids.length} Questions • {c.duration_minutes} min</Text>
            </View>
            <Badge label={c.status} tone="success" />
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}
