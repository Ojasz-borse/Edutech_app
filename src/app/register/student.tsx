import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Sparkles } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { registerStudentSchema } from '@/api/schemas';
import { ApiError } from '@/api/contracts';
import { useAuthStore } from '@/store/useAuthStore';
import { getTierTheme, SAAS_THEME } from '@/theme/tiers';
import { AppButton, ErrorBanner, FormField, SaasCard, StatusPill } from '@/components/ui';

export default function RegisterStudentScreen() {
  const setSession = useAuthStore((s) => s.setSession);
  const [schoolCode, setSchoolCode] = useState('XYZ-4821');
  const [studentName, setStudentName] = useState('Devansh Kulkarni');
  const [rollNumber, setRollNumber] = useState('604');
  const [phone, setPhone] = useState('+91 9900445566');
  const [parentEmail, setParentEmail] = useState('kulkarni.parent@example.com');
  const [parentPhone, setParentPhone] = useState('+91 9900445566');
  const [classGrade, setClassGrade] = useState(6);
  const [age, setAge] = useState('11');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const previewTier = getTierTheme(classGrade);

  const handleSubmit = async () => {
    setErrors({});
    setApiError(null);
    const parsed = registerStudentSchema.safeParse({
      school_code: schoolCode,
      student_name: studentName,
      roll_number: rollNumber,
      phone_number: phone,
      parent_email: parentEmail,
      parent_phone: parentPhone,
      class_grade: classGrade,
      age: Number(age),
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
      const res = await mockClient.registerStudent(parsed.data);
      setSession(res.session);
      router.replace('/(student)' as never);
    } catch (e) {
      const err = e as ApiError;
      if (err.field) {
        setErrors({ [err.field]: err.message });
      }
      setApiError(err.message ?? 'Student registration failed.');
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

          <StatusPill label="MODULE 3 • STUDENT SIGN-UP" tone="primary" />
          <Text style={{ fontSize: 24, fontWeight: '800', color: SAAS_THEME.ink, marginTop: 8 }}>
            Student Registration
          </Text>
          <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginBottom: 14 }}>
            Enforces unique (school_id, class_grade, roll_number) and loads your grade-adaptive UI tier.
          </Text>

          <SaasCard>
            {apiError && <ErrorBanner message={apiError} />}
            <FormField label="School Code" value={schoolCode} onChangeText={setSchoolCode} autoCapitalize="characters" error={errors.school_code} />
            <FormField label="Student Name" value={studentName} onChangeText={setStudentName} error={errors.student_name} />

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <FormField label="Roll Number (Try 601 for 409)" value={rollNumber} onChangeText={setRollNumber} error={errors.roll_number} />
              </View>
              <View style={{ width: 90 }}>
                <FormField label="Age" value={age} onChangeText={setAge} keyboardType="numeric" error={errors.age} />
              </View>
            </View>

            <Text style={{ fontSize: 13, fontWeight: '600', color: SAAS_THEME.ink, marginBottom: 8 }}>
              Class Grade (1–10)
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((g) => (
                  <Pressable
                    key={g}
                    onPress={() => setClassGrade(g)}
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 10,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: classGrade === g ? previewTier.primary : '#F1F5F9',
                    }}
                  >
                    <Text style={{ fontWeight: '700', color: classGrade === g ? previewTier.primaryText : SAAS_THEME.ink }}>
                      {g}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <View
              style={{
                backgroundColor: previewTier.surfaceAlt,
                borderColor: previewTier.border,
                borderWidth: 1,
                padding: 10,
                borderRadius: 12,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                marginBottom: 14,
              }}
            >
              <Sparkles size={16} color={previewTier.primary} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: previewTier.ink === '#F8FAFC' ? '#0F172A' : previewTier.ink }}>
                UI Preview: Tier {previewTier.tier} — {previewTier.name} ({previewTier.gradeRange})
              </Text>
            </View>

            <FormField label="Student / Guardian Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" error={errors.phone_number} />
            <FormField
              label="Parent Email (Attendance Alerts)"
              value={parentEmail}
              onChangeText={setParentEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.parent_email}
            />
            <FormField
              label="Parent Phone (SMS Alarms)"
              value={parentPhone}
              onChangeText={setParentPhone}
              keyboardType="phone-pad"
              error={errors.parent_phone}
            />

            <AppButton label="Join School & Launch Student Portal" onPress={handleSubmit} loading={loading} />
          </SaasCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
