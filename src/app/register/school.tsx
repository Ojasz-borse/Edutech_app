import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { registerSchoolSchema } from '@/api/schemas';
import { ApiError } from '@/api/contracts';
import { useAuthStore } from '@/store/useAuthStore';
import { SAAS_THEME } from '@/theme/tiers';
import { AppButton, ErrorBanner, FormField, SaasCard, StatusPill } from '@/components/ui';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function RegisterSchoolScreen() {
  const setSession = useAuthStore((s) => s.setSession);
  const [schoolName, setSchoolName] = useState('Sunrise International School');
  const [email, setEmail] = useState('principal@sunrise.edu.in');
  const [phone, setPhone] = useState('+91 9845012345');
  const [address, setAddress] = useState('120 Residency Road, Bengaluru');
  const [startTime, setStartTime] = useState('08:30');
  const [endTime, setEndTime] = useState('15:00');
  const [workingDays, setWorkingDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [requireApproval, setRequireApproval] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const toggleDay = (d: string) => {
    setWorkingDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const handleSubmit = async () => {
    setErrors({});
    setApiError(null);
    const parsed = registerSchoolSchema.safeParse({
      school_name: schoolName,
      official_email: email,
      phone,
      address,
      school_start_time: startTime,
      school_end_time: endTime,
      working_days: workingDays,
      require_approval: requireApproval,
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
      const res = await mockClient.registerSchool(parsed.data);
      setSession(res.session);
      setCreatedCode(res.school.school_code);
    } catch (e) {
      const err = e as ApiError;
      setApiError(err.message ?? 'Failed to register school.');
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

          <StatusPill label="MODULE 1 • SCHOOL ONBOARDING" tone="primary" />
          <Text style={{ fontSize: 24, fontWeight: '800', color: SAAS_THEME.ink, marginTop: 8 }}>
            Register Institution
          </Text>
          <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginBottom: 16 }}>
            Generates a unique school_code and activates a 14-day Starter Trial.
          </Text>

          {createdCode ? (
            <SaasCard style={{ borderColor: SAAS_THEME.success }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={24} color={SAAS_THEME.success} />
                <Text style={{ fontSize: 18, fontWeight: '800', color: SAAS_THEME.ink }}>
                  Institution Provisioned!
                </Text>
              </View>
              <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginTop: 8 }}>
                Share this unique School Code with your teachers and students:
              </Text>
              <View
                style={{
                  backgroundColor: SAAS_THEME.primarySoft,
                  padding: 16,
                  borderRadius: 12,
                  alignItems: 'center',
                  marginVertical: 14,
                }}
              >
                <Text style={{ fontSize: 28, fontWeight: '900', color: SAAS_THEME.primary, letterSpacing: 2 }}>
                  {createdCode}
                </Text>
                <Text style={{ fontSize: 12, color: SAAS_THEME.primary, marginTop: 4 }}>
                  14-Day Starter Trial Active (100 Students • 10 Teachers)
                </Text>
              </View>
              <AppButton label="Enter School Admin Portal" onPress={() => router.replace('/(admin)' as never)} />
            </SaasCard>
          ) : (
            <SaasCard>
              {apiError && <ErrorBanner message={apiError} />}
              <FormField label="School Name" value={schoolName} onChangeText={setSchoolName} error={errors.school_name} />
              <FormField
                label="Official Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.official_email}
              />
              <FormField label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" error={errors.phone} />
              <FormField label="Address" value={address} onChangeText={setAddress} error={errors.address} />

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <FormField label="Start Time (24h)" value={startTime} onChangeText={setStartTime} error={errors.school_start_time} />
                </View>
                <View style={{ flex: 1 }}>
                  <FormField label="End Time (24h)" value={endTime} onChangeText={setEndTime} error={errors.school_end_time} />
                </View>
              </View>

              <Text style={{ fontSize: 13, fontWeight: '600', color: SAAS_THEME.ink, marginBottom: 8 }}>
                Working Days
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                {DAYS.map((d) => {
                  const active = workingDays.includes(d);
                  return (
                    <Pressable
                      key={d}
                      onPress={() => toggleDay(d)}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 10,
                        backgroundColor: active ? SAAS_THEME.primary : '#F1F5F9',
                      }}
                    >
                      <Text style={{ fontSize: 13, fontWeight: '700', color: active ? '#FFFFFF' : SAAS_THEME.ink }}>
                        {d}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {errors.working_days && (
                <Text style={{ color: SAAS_THEME.danger, fontSize: 12, marginBottom: 10 }}>{errors.working_days}</Text>
              )}

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: SAAS_THEME.ink }}>Require Admin Approval</Text>
                  <Text style={{ fontSize: 12, color: SAAS_THEME.muted }}>
                    Approve new teacher/student sign-ups before activation
                  </Text>
                </View>
                <Switch value={requireApproval} onValueChange={setRequireApproval} />
              </View>

              <AppButton label="Create School & Start Trial" onPress={handleSubmit} loading={loading} />
            </SaasCard>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
