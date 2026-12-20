import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, CheckCircle2, Users } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { registerSchoolSchema, registerStudentSchema, registerTeacherSchema } from '@/api/schemas';
import { ApiError } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { getTierTheme, SAAS_THEME } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { ErrorBanner } from '@/components/ui';

type RoleTab = 'SCHOOL' | 'TEACHER' | 'STUDENT';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function SignUpScreen() {
  const params = useLocalSearchParams<{ role?: RoleTab }>();
  const { setSession } = useAuth();
  const [role, setRole] = useState<RoleTab>(params.role ?? 'STUDENT');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [password, setPassword] = useState('Pass@1234');

  // School fields
  const [schoolName, setSchoolName] = useState('Sunrise International School');
  const [officialEmail, setOfficialEmail] = useState('admin@sunrise.edu.in');
  const [schoolPhone, setSchoolPhone] = useState('+91 9845012345');
  const [schoolAddress, setSchoolAddress] = useState('120 Residency Road, Bengaluru');
  const [startTime, setStartTime] = useState('08:30');
  const [endTime, setEndTime] = useState('15:00');
  const [workingDays, setWorkingDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);

  // Teacher fields
  const [schoolCode, setSchoolCode] = useState('XYZ-4821');
  const [teacherName, setTeacherName] = useState('Suresh Menon');
  const [subject, setSubject] = useState('Mathematics');
  const [classTeaching, setClassTeaching] = useState(6);
  const [isClassTeacher, setIsClassTeacher] = useState(true);
  const [teacherPhone, setTeacherPhone] = useState('+91 9811122334');
  const [classStrength, setClassStrength] = useState(3);

  // Student fields
  const [studentName, setStudentName] = useState('Devansh Kulkarni');
  const [rollNumber, setRollNumber] = useState('604');
  const [classGrade, setClassGrade] = useState(6);
  const [age, setAge] = useState('11');
  const [studentPhone, setStudentPhone] = useState('+91 9900445566');
  const [parentEmail, setParentEmail] = useState('kulkarni.parent@example.com');
  const [parentPhone, setParentPhone] = useState('+91 9900445566');

  useEffect(() => {
    if (role !== 'TEACHER') return;
    mockClient.getClassStrength('sch_xyz_001', classTeaching).then(setClassStrength).catch(() => {});
  }, [role, classTeaching]);

  const mapZodErrors = (issues: { path: PropertyKey[]; message: string }[]) => {
    const next: Record<string, string> = {};
    issues.forEach((i) => {
      if (i.path[0]) next[String(i.path[0])] = i.message;
    });
    setErrors(next);
  };

  const handleSubmit = async () => {
    setErrors({});
    setApiError(null);
    if (password.length < 6) {
      setErrors({ password: 'Password must be at least 6 characters' });
      return;
    }

    try {
      setLoading(true);
      if (role === 'SCHOOL') {
        const parsed = registerSchoolSchema.safeParse({
          school_name: schoolName,
          official_email: officialEmail,
          phone: schoolPhone,
          address: schoolAddress,
          school_start_time: startTime,
          school_end_time: endTime,
          working_days: workingDays,
          require_approval: true,
        });
        if (!parsed.success) {
          mapZodErrors(parsed.error.issues);
          return;
        }
        const res = await mockClient.registerSchool({ ...parsed.data, password } as never);
        setSession(res.session);
        setGeneratedCode(res.school.school_code);
        return;
      }

      if (role === 'TEACHER') {
        const parsed = registerTeacherSchema.safeParse({
          school_code: schoolCode,
          teacher_name: teacherName,
          address: 'Bengaluru',
          class_teaching: classTeaching,
          is_class_teacher: isClassTeacher,
          subject_teaching: subject,
          phone_number: teacherPhone,
          teacher_start_time: startTime,
          teacher_end_time: endTime,
        });
        if (!parsed.success) {
          mapZodErrors(parsed.error.issues);
          return;
        }
        const res = await mockClient.registerTeacher({ ...parsed.data, password } as never);
        setSession(res.session);
        router.replace('/(teacher)' as never);
        return;
      }

      const parsed = registerStudentSchema.safeParse({
        school_code: schoolCode,
        student_name: studentName,
        roll_number: rollNumber,
        phone_number: studentPhone,
        parent_email: parentEmail,
        parent_phone: parentPhone,
        class_grade: classGrade,
        age: Number(age),
      });
      if (!parsed.success) {
        mapZodErrors(parsed.error.issues);
        return;
      }
      const res = await mockClient.registerStudent({ ...parsed.data, password } as never);
      setSession(res.session);
      router.replace('/(student)' as never);
    } catch (e) {
      const err = e as ApiError;
      if (err.field) setErrors({ [err.field]: err.message });
      setApiError(err.message ?? 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const previewTier = getTierTheme(classGrade);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 }}>
            <ArrowLeft size={18} color={SAAS_THEME.ink} />
            <Text style={{ fontWeight: '700', color: SAAS_THEME.ink }}>Back</Text>
          </Pressable>

          <Text style={{ fontSize: 24, fontWeight: '800', color: SAAS_THEME.ink }}>Create Account</Text>
          <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginBottom: 14 }}>
            Select your role to onboard onto Catalyst EdTech.
          </Text>

          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            {(['SCHOOL', 'TEACHER', 'STUDENT'] as RoleTab[]).map((t) => (
              <Pressable
                key={t}
                onPress={() => {
                  setRole(t);
                  setErrors({});
                  setApiError(null);
                  setGeneratedCode(null);
                }}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 12,
                  alignItems: 'center',
                  backgroundColor: role === t ? SAAS_THEME.primary : '#FFFFFF',
                  borderWidth: 1,
                  borderColor: role === t ? SAAS_THEME.primary : SAAS_THEME.border,
                }}
              >
                <Text style={{ fontWeight: '700', fontSize: 13, color: role === t ? '#FFFFFF' : SAAS_THEME.ink }}>
                  {t}
                </Text>
              </Pressable>
            ))}
          </View>

          {generatedCode ? (
            <Card borderColor={SAAS_THEME.success}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={22} color={SAAS_THEME.success} />
                <Text style={{ fontSize: 18, fontWeight: '800', color: SAAS_THEME.ink }}>School Registered!</Text>
              </View>
              <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginTop: 6 }}>
                Your auto-generated School Code:
              </Text>
              <View style={{ backgroundColor: SAAS_THEME.primarySoft, padding: 16, borderRadius: 14, alignItems: 'center', marginVertical: 14 }}>
                <Text style={{ fontSize: 28, fontWeight: '900', color: SAAS_THEME.primary, letterSpacing: 2 }}>
                  {generatedCode}
                </Text>
              </View>
              <Button label="Go to School Admin Dashboard" onPress={() => router.replace('/(admin)' as never)} />
            </Card>
          ) : (
            <Card>
              {apiError && <ErrorBanner message={apiError} />}

              {role === 'SCHOOL' && (
                <>
                  <Input label="School Name" value={schoolName} onChangeText={setSchoolName} error={errors.school_name} />
                  <Input label="Official Email" value={officialEmail} onChangeText={setOfficialEmail} keyboardType="email-address" autoCapitalize="none" error={errors.official_email} />
                  <Input label="Phone" value={schoolPhone} onChangeText={setSchoolPhone} keyboardType="phone-pad" error={errors.phone} />
                  <Input label="Address" value={schoolAddress} onChangeText={setSchoolAddress} error={errors.address} />
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Input label="Start Time" value={startTime} onChangeText={setStartTime} error={errors.school_start_time} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Input label="End Time" value={endTime} onChangeText={setEndTime} error={errors.school_end_time} />
                    </View>
                  </View>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: SAAS_THEME.ink, marginBottom: 8 }}>Working Days</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                    {DAYS.map((d) => {
                      const active = workingDays.includes(d);
                      return (
                        <Pressable
                          key={d}
                          onPress={() =>
                            setWorkingDays((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]))
                          }
                          style={{
                            paddingHorizontal: 10,
                            paddingVertical: 7,
                            borderRadius: 8,
                            backgroundColor: active ? SAAS_THEME.primary : '#F1F5F9',
                          }}
                        >
                          <Text style={{ fontSize: 12, fontWeight: '700', color: active ? '#FFFFFF' : SAAS_THEME.ink }}>{d}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}

              {role === 'TEACHER' && (
                <>
                  <Input label="School Code" value={schoolCode} onChangeText={setSchoolCode} autoCapitalize="characters" error={errors.school_code} />
                  <Input label="Teacher Name" value={teacherName} onChangeText={setTeacherName} error={errors.teacher_name} />
                  <Input label="Subject" value={subject} onChangeText={setSubject} error={errors.subject_teaching} />
                  <Input label="Phone" value={teacherPhone} onChangeText={setTeacherPhone} keyboardType="phone-pad" error={errors.phone_number} />
                  <Text style={{ fontSize: 13, fontWeight: '600', color: SAAS_THEME.ink, marginBottom: 8 }}>Class Teaching (1–10)</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((g) => (
                        <Pressable
                          key={g}
                          onPress={() => setClassTeaching(g)}
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 10,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: classTeaching === g ? SAAS_THEME.primary : '#F1F5F9',
                          }}
                        >
                          <Text style={{ fontWeight: '700', color: classTeaching === g ? '#FFFFFF' : SAAS_THEME.ink }}>{g}</Text>
                        </Pressable>
                      ))}
                    </View>
                  </ScrollView>
                  <View style={{ backgroundColor: SAAS_THEME.successSoft, padding: 12, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Users size={18} color={SAAS_THEME.success} />
                      <Text style={{ fontWeight: '700', color: SAAS_THEME.success, fontSize: 13 }}>Auto Class Strength</Text>
                    </View>
                    <Text style={{ fontWeight: '800', color: SAAS_THEME.success, fontSize: 16 }}>{classStrength}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: SAAS_THEME.ink }}>Is Class Teacher?</Text>
                    <Switch value={isClassTeacher} onValueChange={setIsClassTeacher} />
                  </View>
                </>
              )}

              {role === 'STUDENT' && (
                <>
                  <Input label="School Code" value={schoolCode} onChangeText={setSchoolCode} autoCapitalize="characters" error={errors.school_code} />
                  <Input label="Student Name" value={studentName} onChangeText={setStudentName} error={errors.student_name} />
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Input label="Roll Number" value={rollNumber} onChangeText={setRollNumber} error={errors.roll_number} />
                    </View>
                    <View style={{ width: 90 }}>
                      <Input label="Age" value={age} onChangeText={setAge} keyboardType="numeric" error={errors.age} />
                    </View>
                  </View>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: SAAS_THEME.ink, marginBottom: 8 }}>Class (1–10) • UI Tier {previewTier.tier}</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((g) => (
                        <Pressable
                          key={g}
                          onPress={() => setClassGrade(g)}
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 10,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: classGrade === g ? previewTier.primary : '#F1F5F9',
                          }}
                        >
                          <Text style={{ fontWeight: '700', color: classGrade === g ? previewTier.primaryText : SAAS_THEME.ink }}>{g}</Text>
                        </Pressable>
                      ))}
                    </View>
                  </ScrollView>
                  <Input label="Student Phone" value={studentPhone} onChangeText={setStudentPhone} keyboardType="phone-pad" error={errors.phone_number} />
                  <Input label="Parent Email" value={parentEmail} onChangeText={setParentEmail} keyboardType="email-address" autoCapitalize="none" error={errors.parent_email} />
                  <Input label="Parent Phone" value={parentPhone} onChangeText={setParentPhone} keyboardType="phone-pad" error={errors.parent_phone} />
                </>
              )}

              <Input label="Password" value={password} onChangeText={setPassword} isPassword error={errors.password} />
              <Button label={`Create ${role} Account`} onPress={handleSubmit} loading={loading} />
            </Card>
          )}

          <Pressable onPress={() => router.push('/(auth)/sign-in' as never)} style={{ marginTop: 18, alignItems: 'center' }}>
            <Text style={{ fontSize: 14, color: SAAS_THEME.muted }}>
              Already have an account? <Text style={{ color: SAAS_THEME.primary, fontWeight: '700' }}>Sign In</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
