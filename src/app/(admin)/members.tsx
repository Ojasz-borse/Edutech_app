import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { Check, Search, X } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { Student, Teacher } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Card } from '@/components/Card';
import { useToast } from '@/components/Toast';

export default function AdminMembersScreen() {
  const { session } = useAuth();
  const showToast = useToast((s) => s.show);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    if (!session) return;
    const data = await mockClient.getSchoolSummary(session.school_id);
    setTeachers(data.teachers);
    setStudents(data.students);
  }, [session]);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (role: 'TEACHER' | 'STUDENT', id: string, active: boolean) => {
    if (!session) return;
    await mockClient.toggleMemberActive(session.school_id, role, id, active);
    showToast(`Member ${active ? 'activated' : 'deactivated'}`);
    load();
  };

  const approve = async (role: 'TEACHER' | 'STUDENT', id: string, ok: boolean) => {
    if (!session) return;
    await mockClient.approveMember(session.school_id, role, id, ok ? 'APPROVED' : 'REJECTED');
    showToast(ok ? 'Member approved' : 'Member rejected');
    load();
  };

  const pendingT = teachers.filter((t) => t.approval_status === 'PENDING');
  const pendingS = students.filter((s) => s.approval_status === 'PENDING');
  const filtT = teachers.filter((t) => t.teacher_name.toLowerCase().includes(search.toLowerCase()));
  const filtS = students.filter((s) => `${s.student_name} ${s.roll_number}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          borderWidth: 1,
          borderColor: SAAS_THEME.border,
          paddingHorizontal: 12,
          minHeight: 46,
          marginBottom: 14,
        }}
      >
        <Search size={18} color={SAAS_THEME.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search teachers or students..."
          placeholderTextColor="#94A3B8"
          style={{ flex: 1, marginLeft: 8, fontSize: 14, color: SAAS_THEME.ink }}
        />
      </View>

      {(pendingT.length > 0 || pendingS.length > 0) && (
        <Card borderColor={SAAS_THEME.warning} style={{ marginBottom: 14 }}>
          <Text style={{ fontSize: 13, fontWeight: '800', color: SAAS_THEME.warning, marginBottom: 8 }}>
            APPROVAL QUEUE ({pendingT.length + pendingS.length})
          </Text>
          {pendingT.map((t) => (
            <View key={t.teacher_id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: SAAS_THEME.ink }}>{t.teacher_name}</Text>
                <Text style={{ fontSize: 12, color: SAAS_THEME.muted }}>Teacher • Class {t.class_teaching}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable onPress={() => approve('TEACHER', t.teacher_id, true)} style={{ backgroundColor: SAAS_THEME.successSoft, padding: 8, borderRadius: 8 }}>
                  <Check size={16} color={SAAS_THEME.success} />
                </Pressable>
                <Pressable onPress={() => approve('TEACHER', t.teacher_id, false)} style={{ backgroundColor: SAAS_THEME.dangerSoft, padding: 8, borderRadius: 8 }}>
                  <X size={16} color={SAAS_THEME.danger} />
                </Pressable>
              </View>
            </View>
          ))}
          {pendingS.map((s) => (
            <View key={s.student_id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: SAAS_THEME.ink }}>{s.student_name}</Text>
                <Text style={{ fontSize: 12, color: SAAS_THEME.muted }}>Student • Class {s.class_grade} • Roll {s.roll_number}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable onPress={() => approve('STUDENT', s.student_id, true)} style={{ backgroundColor: SAAS_THEME.successSoft, padding: 8, borderRadius: 8 }}>
                  <Check size={16} color={SAAS_THEME.success} />
                </Pressable>
                <Pressable onPress={() => approve('STUDENT', s.student_id, false)} style={{ backgroundColor: SAAS_THEME.dangerSoft, padding: 8, borderRadius: 8 }}>
                  <X size={16} color={SAAS_THEME.danger} />
                </Pressable>
              </View>
            </View>
          ))}
        </Card>
      )}

      <Card style={{ marginBottom: 14 }}>
        <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink, marginBottom: 8 }}>
          Teachers ({filtT.length})
        </Text>
        {filtT.map((t) => (
          <View key={t.teacher_id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: SAAS_THEME.ink }}>{t.teacher_name}</Text>
              <Text style={{ fontSize: 12, color: SAAS_THEME.muted }}>Class {t.class_teaching} • {t.subject_teaching}</Text>
            </View>
            <Switch value={t.is_active} onValueChange={(v) => toggle('TEACHER', t.teacher_id, v)} />
          </View>
        ))}
      </Card>

      <Card>
        <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink, marginBottom: 8 }}>
          Students ({filtS.length})
        </Text>
        {filtS.map((s) => (
          <View key={s.student_id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: SAAS_THEME.ink }}>{s.student_name}</Text>
              <Text style={{ fontSize: 12, color: SAAS_THEME.muted }}>Class {s.class_grade} • Roll {s.roll_number}</Text>
            </View>
            <Switch value={s.is_active} onValueChange={(v) => toggle('STUDENT', s.student_id, v)} />
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}
