import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { mockClient } from '@/api/mockClient';
import { SchoolSubscription } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { SkeletonBlock } from '@/components/ui';

export default function AdminDashboardScreen() {
  const { session } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sub, setSub] = useState<SchoolSubscription | null>(null);
  const [teacherCount, setTeacherCount] = useState(0);
  const [studentCount, setStudentCount] = useState(0);

  const load = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    const data = await mockClient.getSchoolSummary(session.school_id);
    setSub(data.subscription);
    setTeacherCount(data.teachers.length);
    setStudentCount(data.students.length);
    setLoading(false);
  }, [session]);

  useEffect(() => {
    load();
  }, [load]);

  const teacherPct = sub ? Math.min(100, Math.round((sub.active_teachers / Math.max(sub.max_teachers, 1)) * 100)) : 0;
  const studentPct = sub ? Math.min(100, Math.round((sub.active_students / Math.max(sub.max_students, 1)) * 100)) : 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {loading ? (
        <>
          <SkeletonBlock height={100} />
          <SkeletonBlock height={130} />
        </>
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
            <Card style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: SAAS_THEME.muted }}>TEACHERS</Text>
              <Text style={{ fontSize: 28, fontWeight: '900', color: SAAS_THEME.ink, marginTop: 4, fontVariant: ['tabular-nums'] }}>
                {teacherCount}
              </Text>
            </Card>
            <Card style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: SAAS_THEME.muted }}>STUDENTS</Text>
              <Text style={{ fontSize: 28, fontWeight: '900', color: SAAS_THEME.ink, marginTop: 4, fontVariant: ['tabular-nums'] }}>
                {studentCount}
              </Text>
            </Card>
          </View>

          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
            <Card style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: SAAS_THEME.muted }}>ACTIVE CONTESTS</Text>
              <Text style={{ fontSize: 28, fontWeight: '900', color: SAAS_THEME.primary, marginTop: 4 }}>3</Text>
            </Card>
            <Card style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: SAAS_THEME.muted }}>ATTENDANCE %</Text>
              <Text style={{ fontSize: 28, fontWeight: '900', color: SAAS_THEME.success, marginTop: 4 }}>92%</Text>
            </Card>
          </View>

          {sub && (
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink }}>Seat Utilization</Text>
                <Badge label={`${sub.plan_tier} • ${sub.status}`} tone="success" />
              </View>

              <View style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ fontSize: 13, color: SAAS_THEME.muted }}>Teacher Seats</Text>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: SAAS_THEME.ink, fontVariant: ['tabular-nums'] }}>
                    {sub.active_teachers} / {sub.max_teachers}
                  </Text>
                </View>
                <View style={{ height: 8, borderRadius: 99, backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
                  <View style={{ width: `${teacherPct}%`, height: '100%', backgroundColor: SAAS_THEME.primary }} />
                </View>
              </View>

              <View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ fontSize: 13, color: SAAS_THEME.muted }}>Student Seats</Text>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: SAAS_THEME.ink, fontVariant: ['tabular-nums'] }}>
                    {sub.active_students} / {sub.max_students}
                  </Text>
                </View>
                <View style={{ height: 8, borderRadius: 99, backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
                  <View style={{ width: `${studentPct}%`, height: '100%', backgroundColor: SAAS_THEME.success }} />
                </View>
              </View>
            </Card>
          )}
        </>
      )}
    </ScrollView>
  );
}
