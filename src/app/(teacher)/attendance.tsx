import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Bell, KeyRound } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { AttendancePin, AttendanceStatus, Student } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { SkeletonBlock } from '@/components/ui';
import { useToast } from '@/components/Toast';

export default function TeacherAttendanceScreen() {
  const { session } = useAuth();
  const showToast = useToast((s) => s.show);
  const classGrade = session?.class_grade ?? 6;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [roster, setRoster] = useState<Student[]>([]);
  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>({});
  const [pinModal, setPinModal] = useState(false);
  const [pin, setPin] = useState<AttendancePin | null>(null);

  const loadRoster = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    const list = await mockClient.getClassRoster(session.school_id, classGrade);
    setRoster(list);
    const map: Record<string, AttendanceStatus> = {};
    list.forEach((s) => {
      map[s.student_id] = 'PRESENT';
    });
    setStatusMap(map);
    setLoading(false);
  }, [session, classGrade]);

  useEffect(() => {
    loadRoster();
  }, [loadRoster]);

  const cycleStatus = (id: string) => {
    setStatusMap((prev) => {
      const cur = prev[id] ?? 'PRESENT';
      const next: AttendanceStatus = cur === 'PRESENT' ? 'ABSENT' : cur === 'ABSENT' ? 'LATE' : 'PRESENT';
      return { ...prev, [id]: next };
    });
  };

  const handleSubmit = async () => {
    if (!session) return;
    setSaving(true);
    const res = await mockClient.markAttendance({
      school_id: session.school_id,
      class_grade: classGrade,
      attendance_date: new Date().toISOString().slice(0, 10),
      marked_by: session.display_name,
      records: roster.map((s) => ({ student_id: s.student_id, status: statusMap[s.student_id] ?? 'PRESENT' })),
    });
    setSaving(false);
    showToast(`Attendance marked • ${res.alerts_queued} parent alert(s) queued`);
  };

  const generatePin = async () => {
    if (!session) return;
    const p = await mockClient.generateAttendancePin(session.school_id, classGrade, session.user_id);
    setPin(p);
    setPinModal(true);
  };

  const alarmStudents = roster.filter((s) => statusMap[s.student_id] !== 'PRESENT');

  return (
    <ScrollView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <Card style={{ marginBottom: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <KeyRound size={18} color={SAAS_THEME.primary} />
            <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink }}>Student Check-In PIN</Text>
          </View>
          <Pressable onPress={generatePin}>
            <Text style={{ color: SAAS_THEME.primary, fontWeight: '700' }}>Generate 4-Digit PIN</Text>
          </Pressable>
        </View>
      </Card>

      {loading ? (
        <SkeletonBlock height={180} />
      ) : (
        <Card>
          <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink, marginBottom: 4 }}>
            Class {classGrade} Roster (Tap to Toggle)
          </Text>
          <Text style={{ fontSize: 12, color: SAAS_THEME.muted, marginBottom: 12 }}>
            Default: PRESENT. Tap to cycle ABSENT / LATE.
          </Text>

          {roster.map((s) => {
            const st = statusMap[s.student_id] ?? 'PRESENT';
            const tone = st === 'PRESENT' ? 'success' : st === 'ABSENT' ? 'danger' : 'warning';
            return (
              <Pressable
                key={s.student_id}
                onPress={() => cycleStatus(s.student_id)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 12,
                  borderTopWidth: 1,
                  borderTopColor: '#F1F5F9',
                }}
              >
                <View>
                  <Text style={{ fontWeight: '700', color: SAAS_THEME.ink }}>
                    {s.student_name} (Roll {s.roll_number})
                  </Text>
                  <Text style={{ fontSize: 12, color: SAAS_THEME.muted }}>Parent: {s.parent_phone}</Text>
                </View>
                <Badge label={st} tone={tone} />
              </Pressable>
            );
          })}

          <View style={{ marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <Bell size={15} color={alarmStudents.length > 0 ? SAAS_THEME.danger : SAAS_THEME.muted} />
              <Text style={{ fontSize: 12, fontWeight: '600', color: SAAS_THEME.muted }}>
                SMS + Email Alert Queue: {alarmStudents.length} student(s)
              </Text>
            </View>
            <Button label="Submit Attendance" onPress={handleSubmit} loading={saving} />
          </View>
        </Card>
      )}

      <Modal visible={pinModal} transparent animationType="fade" onRequestClose={() => setPinModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, alignItems: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: SAAS_THEME.ink }}>5-Minute Class PIN</Text>
            <Text style={{ fontSize: 36, fontWeight: '900', color: SAAS_THEME.primary, letterSpacing: 8, marginVertical: 16 }}>
              {pin?.pin}
            </Text>
            <Text style={{ fontSize: 12, color: SAAS_THEME.muted, marginBottom: 16 }}>
              Students in Class {classGrade} can enter this PIN to self-mark PRESENT.
            </Text>
            <Button label="Close" onPress={() => setPinModal(false)} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
