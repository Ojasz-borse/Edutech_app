import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Building2, CheckCircle2, GraduationCap, ShieldCheck, Sparkles, Users, Zap } from 'lucide-react-native';
import { SAAS_THEME } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Badge } from '@/components/Badge';

type RoleOption = 'SCHOOL' | 'TEACHER' | 'STUDENT';

const ROLES: {
  key: RoleOption;
  title: string;
  desc: string;
  tint: string;
  accent: string;
  icon: React.ReactNode;
}[] = [
  {
    key: 'SCHOOL',
    title: 'School Admin',
    desc: 'Register institution, manage seats, billing & parent alert logs.',
    tint: '#EFF6FF',
    accent: SAAS_THEME.primary,
    icon: <Building2 size={22} color={SAAS_THEME.primary} />,
  },
  {
    key: 'TEACHER',
    title: 'Teacher',
    desc: '1-tap attendance, Question Bank, custom contests & team games.',
    tint: '#ECFDF5',
    accent: SAAS_THEME.success,
    icon: <Users size={22} color={SAAS_THEME.success} />,
  },
  {
    key: 'STUDENT',
    title: 'Student',
    desc: 'Grade-adaptive UI, timed contests, roll reports & interactive games.',
    tint: '#F5F3FF',
    accent: '#7C3AED',
    icon: <GraduationCap size={22} color="#7C3AED" />,
  },
];

export default function WelcomeScreen() {
  const [selectedRole, setSelectedRole] = useState<RoleOption>('STUDENT');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F1F5F9' }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        {/* Layered Hero Card */}
        <View
          style={{
            backgroundColor: '#0F172A',
            borderRadius: 26,
            padding: 24,
            marginTop: 8,
            marginBottom: 22,
            overflow: 'hidden',
            shadowColor: '#0F172A',
            shadowOpacity: 0.2,
            shadowRadius: 18,
            shadowOffset: { width: 0, height: 10 },
            elevation: 6,
          }}
        >
          {/* Decorative glow circles */}
          <View
            style={{
              position: 'absolute',
              top: -36,
              right: -28,
              width: 140,
              height: 140,
              borderRadius: 70,
              backgroundColor: '#2563EB',
              opacity: 0.22,
            }}
          />
          <View
            style={{
              position: 'absolute',
              bottom: -44,
              left: -20,
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: '#7C3AED',
              opacity: 0.18,
            }}
          />

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 14,
                backgroundColor: '#2563EB',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={20} color="#FFFFFF" />
            </View>
            <Badge label="MULTI-TENANT EDTECH SAAS" tone="primary" />
          </View>

          <Text style={{ fontSize: 30, fontWeight: '900', color: '#FFFFFF', letterSpacing: -0.5 }}>
            Catalyst EdTech
          </Text>
          <Text style={{ fontSize: 14, color: '#CBD5E1', marginTop: 8, lineHeight: 21 }}>
            One unified platform for instant parent attendance alarms, topic-based contests, and grade-adaptive multiplayer games.
          </Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                backgroundColor: 'rgba(255,255,255,0.09)',
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 99,
              }}
            >
              <Zap size={13} color="#38BDF8" />
              <Text style={{ color: '#E2E8F0', fontSize: 11, fontWeight: '700' }}>Live AppSail Games</Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                backgroundColor: 'rgba(255,255,255,0.09)',
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 99,
              }}
            >
              <ShieldCheck size={13} color="#34D399" />
              <Text style={{ color: '#E2E8F0', fontSize: 11, fontWeight: '700' }}>1-Tap Attendance</Text>
            </View>
          </View>
        </View>

        <Text style={{ fontSize: 12, fontWeight: '800', color: SAAS_THEME.muted, letterSpacing: 0.8, marginBottom: 10 }}>
          CHOOSE YOUR PORTAL
        </Text>

        <View style={{ gap: 12, marginBottom: 24 }}>
          {ROLES.map((r) => {
            const active = selectedRole === r.key;
            return (
              <Pressable
                key={r.key}
                onPress={() => setSelectedRole(r.key)}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 18,
                  padding: 15,
                  borderWidth: active ? 2 : 1,
                  borderColor: active ? r.accent : '#E2E8F0',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  shadowColor: '#0F172A',
                  shadowOpacity: active ? 0.09 : 0.03,
                  shadowRadius: 10,
                  shadowOffset: { width: 0, height: 4 },
                  elevation: active ? 3 : 1,
                }}
              >
                <View
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 14,
                    backgroundColor: r.tint,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {r.icon}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: SAAS_THEME.ink }}>{r.title}</Text>
                  <Text style={{ fontSize: 12, color: SAAS_THEME.muted, marginTop: 2, lineHeight: 17 }}>{r.desc}</Text>
                </View>
                {active && <CheckCircle2 size={20} color={r.accent} />}
              </Pressable>
            );
          })}
        </View>

        <View style={{ gap: 10 }}>
          <Button
            label="Get Started (Sign Up)"
            onPress={() => router.push({ pathname: '/(auth)/sign-up', params: { role: selectedRole } } as never)}
          />
          <Button
            label="Already Registered? Sign In"
            variant="outline"
            onPress={() => router.push('/(auth)/sign-in' as never)}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
