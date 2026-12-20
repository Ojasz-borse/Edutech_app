import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Zap } from 'lucide-react-native';
import { DemoPresetKey } from '@/store/useAuthStore';
import { catalystClient } from '@/api/catalystClient';
import { ApiError } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { useToast } from '@/components/Toast';

const DEMO_LOGINS: { key: DemoPresetKey; label: string; route: string }[] = [
  { key: 'SCHOOL_ADMIN', label: 'Admin', route: '/(admin)' },
  { key: 'TEACHER', label: 'Teacher', route: '/(teacher)' },
  { key: 'STUDENT_TIER_1', label: 'Student Gr 3', route: '/(student)' },
  { key: 'STUDENT_TIER_2', label: 'Student Gr 6', route: '/(student)' },
  { key: 'STUDENT_TIER_3', label: 'Student Gr 9', route: '/(student)' },
];

export default function SignInScreen() {
  const { switchDemoPreset, setSession } = useAuth();
  const showToast = useToast((s) => s.show);

  const [identifier, setIdentifier] = useState('ananya.601@xyzacademy.edu.in');
  const [password, setPassword] = useState('Pass@1234');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleSignIn = async () => {
    const next: Record<string, string> = {};
    if (!identifier.trim()) next.identifier = 'Enter your email or roll number';
    if (password.length < 6) next.password = 'Password must be at least 6 characters';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    try {
      setLoading(true);
      const res = await catalystClient.login(identifier.trim(), password);
      setSession(res.session);
      if (res.session.role === 'SCHOOL_ADMIN') {
        router.replace('/(admin)' as never);
      } else if (res.session.role === 'TEACHER') {
        router.replace('/(teacher)' as never);
      } else {
        router.replace('/(student)' as never);
      }
    } catch (e) {
      const err = e as ApiError;
      showToast(err.message || 'Invalid credentials', 'error');
    } finally {
      setLoading(false);
    }
  };

  const quickDemo = (d: (typeof DEMO_LOGINS)[number]) => {
    switchDemoPreset(d.key);
    router.replace(d.route as never);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 }}>
            <ArrowLeft size={18} color={SAAS_THEME.ink} />
            <Text style={{ fontWeight: '700', color: SAAS_THEME.ink }}>Back</Text>
          </Pressable>

          <Text style={{ fontSize: 26, fontWeight: '800', color: SAAS_THEME.ink }}>Welcome Back</Text>
          <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginBottom: 18 }}>
            Sign in with your institution email or roll number.
          </Text>

          <Card>
            <Input
              label="Email or Roll Number"
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
              error={errors.identifier}
            />
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              isPassword
              error={errors.password}
            />

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Switch value={rememberMe} onValueChange={setRememberMe} />
                <Text style={{ fontSize: 13, color: SAAS_THEME.ink, fontWeight: '600' }}>Remember me</Text>
              </View>
              <Pressable onPress={() => setForgotOpen(true)}>
                <Text style={{ fontSize: 13, color: SAAS_THEME.primary, fontWeight: '700' }}>Forgot Password?</Text>
              </Pressable>
            </View>

            <Button label="Sign In" onPress={handleSignIn} loading={loading} />
          </Card>

          <View style={{ marginTop: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <Zap size={16} color={SAAS_THEME.primary} />
              <Text style={{ fontSize: 12, fontWeight: '800', color: SAAS_THEME.muted }}>
                QUICK DEMO LOGIN (1-TAP)
              </Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {DEMO_LOGINS.map((d) => (
                  <Pressable
                    key={d.key}
                    onPress={() => quickDemo(d)}
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderWidth: 1,
                      borderColor: SAAS_THEME.border,
                      borderRadius: 12,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                    }}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '700', color: SAAS_THEME.ink }}>{d.label}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>

          <Pressable onPress={() => router.push('/(auth)/sign-up' as never)} style={{ marginTop: 22, alignItems: 'center' }}>
            <Text style={{ fontSize: 14, color: SAAS_THEME.muted }}>
              New to Catalyst EdTech? <Text style={{ color: SAAS_THEME.primary, fontWeight: '700' }}>Sign Up</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={forgotOpen} transparent animationType="fade" onRequestClose={() => setForgotOpen(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: SAAS_THEME.ink, marginBottom: 6 }}>Reset Password</Text>
            <Text style={{ fontSize: 13, color: SAAS_THEME.muted, marginBottom: 12 }}>
              Enter your registered email to receive a password reset link.
            </Text>
            <Input label="Email Address" value={resetEmail} onChangeText={setResetEmail} keyboardType="email-address" autoCapitalize="none" />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Button label="Cancel" variant="secondary" onPress={() => setForgotOpen(false)} />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  label="Send Link"
                  onPress={() => {
                    setForgotOpen(false);
                    showToast('Password reset link sent (mock)');
                  }}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
