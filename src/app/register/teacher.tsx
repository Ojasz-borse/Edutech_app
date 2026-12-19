import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Users } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { registerTeacherSchema } from '@/api/schemas';
import { ApiError } from '@/api/contracts';
import { useAuthStore } from '@/store/useAuthStore';
import { SAAS_THEME } from '@/theme/tiers';
import { AppButton, ErrorBanner, FormField, SaasCard, StatusPill } from '@/components/ui';

export default function RegisterTeacherScreen() {
  const setSession = useAuthStore((s) => s.setSession);
  const [schoolCode, setSchoolCode] = useState('XYZ-4821');
  const [teacherName, setTeacherName] = useState('Suresh Menon');
  const [address, setAddress] = useState('55 HSR Layout, Bengaluru');
  const [classTeaching, setClassTeaching] = useState(6);
  const [isClassTeacher, setIsClassTeacher] = useState(true);
  const [subjectTeaching, setSubjectTeaching] = useState('Science');
  const [phone, setPhone] = useState('+91 9811122334');
  const [startTime, setStartTime] = useState('08:30');
  const [endTime, setEndTime] = useState('15:00');
  const [classStrength, setClassStrength] = useState<number>(3);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    mockClient
      .getClassStrength('sch_xyz_001', classTeaching)
      .then((count) => {
        if (active) setClassStrength(count);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [classTeaching]);

  const handleSubmit = async () => {
    setErrors({});
    setApiError(null);
    const parsed = registerTeacherSchema.safeParse({
      school_code: schoolCode,
      teacher_name: teacherName,
      address,
      class_teaching: classTeaching,
      is_class_teacher: isClassTeacher,
      subject_teaching: subjectTeaching,
      phone_number: phone,
      teacher_start_time: startTime,
      teacher_end_time: endTime,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        if (i.path[0]) next[String(i.path[0])] = i.message;
      });
      setErrors(next);
      return;
    }

    try {
      setLoading(true);
      const res = await mockClient.registerTeacher(parsed.data);
      setSession(res.session);
      router.replace('/(teacher)' as never);
    } catch (e) {
      const err = e as ApiError;
      setApiError(err.message ?? 'Teacher registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 }}>
            <ArrowLeft size={18} color={SAAS_THEME.ink} />
            <Text style={{ fontWeight: '600', color: SAAS_THEME.ink }}>Back</Text>
          </Pressable>

          <StatusPill label="MODULE 2 • TEACHER SIGN-UP" tone="success" />
          <Text style={{ fontSize: 24, fontWeight: '800', color: SAAS_THEME.ink, marginTop: 8 }}>
            Teacher Registration
          </Text>
          <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginBottom: 14 }}>
            Validates school_code, seat cap, and dynamically computes Class Strength.
          </Text>

          <SaasCard>
            {apiError && <ErrorBanner message={apiError} />}
            <FormField label="School Code" value={schoolCode} onChangeText={setSchoolCode} autoCapitalize="characters" error={errors.school_code} />
            <FormField label="Teacher Name" value={teacherName} onChangeText={setTeacherName} error={errors.teacher_name} />
            <FormField label="Subject Teaching" value={subjectTeaching} onChangeText={setSubjectTeaching} error={errors.subject_teaching} />
            <FormField label="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" error={errors.phone_number} />
            <FormField label="Address" value={address} onChangeText={setAddress} error={errors.address} />

            <Text style={{ fontSize: 13, fontWeight: '600', color: SAAS_THEME.ink, marginBottom: 8 }}>
              Class Teaching (1–10)
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((g) => (
                  <Pressable
                    key={g}
                    onPress={() => setClassTeaching(g)}
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 10,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: classTeaching === g ? SAAS_THEME.primary : '#F1F5F9',
                    }}
                  >
                    <Text style={{ fontWeight: '700', color: classTeaching === g ? '#FFFFFF' : SAAS_THEME.ink }}>
                      {g}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <View
              style={{
                backgroundColor: SAAS_THEME.successSoft,
                padding: 12,
                borderRadius: 12,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Users size={18} color={SAAS_THEME.success} />
                <Text style={{ fontWeight: '700', color: SAAS_THEME.success, fontSize: 13 }}>
                  Auto-Calculated Class {classTeaching} Strength
                </Text>
              </View>
              <Text style={{ fontWeight: '800', color: SAAS_THEME.success, fontSize: 16 }}>{classStrength}</Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: SAAS_THEME.ink }}>Is Class Teacher?</Text>
              <Switch value={isClassTeacher} onValueChange={setIsClassTeacher} />
            </View>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <FormField label="Teacher Start" value={startTime} onChangeText={setStartTime} error={errors.teacher_start_time} />
              </View>
              <View style={{ flex: 1 }}>
                <FormField label="Teacher End" value={endTime} onChangeText={setEndTime} error={errors.teacher_end_time} />
              </View>
            </View>

            <AppButton label="Complete Teacher Sign-Up" onPress={handleSubmit} loading={loading} />
          </SaasCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
