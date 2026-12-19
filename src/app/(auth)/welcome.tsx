import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Building2, GraduationCap, Sparkles, Users } from 'lucide-react-native';
import { SAAS_THEME } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Badge } from '@/components/Badge';

type RoleOption = 'SCHOOL' | 'TEACHER' | 'STUDENT';

const ROLES: {
  key: RoleOption;
  title: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    key: 'SCHOOL',
    title: 'School Admin',
    desc: 'Register institution, manage seats, billing & parent alert logs.',
    icon: <Building2 size={22} color={SAAS_THEME.primary} />,
  },
  {
    key: 'TEACHER',
    title: 'Teacher',
    desc: '1-tap attendance, Question Bank, custom contests & team games.',
    icon: <Users size={22} color={SAAS_THEME.success} />,
  },
  {
    key: 'STUDENT',
    title: 'Student',
    desc: 'Grade-adaptive UI, timed contests, roll reports & interactive games.',
    icon: <GraduationCap size={22} color="#7C3AED" />,
  },
];

export default function WelcomeScreen() {
  const [selectedRole, setSelectedRole] = useState<RoleOption>('STUDENT');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        {/* Hero Graphic Card */}
        <View
          style={{
            backgroundColor: '#0F172A',
            borderRadius: 24,
            padding: 24,
            marginTop: 8,
            marginBottom: 22,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: '#1D4ED8',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={20} color="#FFFFFF" />
            </View>
            <Badge label="MULTI-TENANT EDTECH SAAS" tone="primary" />
          </View>
          <Text style={{ fontSize: 28, fontWeight: '900', color: '#FFFFFF' }}>Catalyst EdTech</Text>
          <Text style={{ fontSize: 14, color: '#94A3B8', marginTop: 8, lineHeight: 21 }}>
            One unified platform for school attendance alarms, custom topic contests, and grade-adaptive multiplayer learning.
          </Text>
        </View>

        <Text style={{ fontSize: 13, fontWeight: '700', color: SAAS_THEME.muted, marginBottom: 10 }}>
          CHOOSE YOUR ROLE
        </Text>

        <View style={{ gap: 10, marginBottom: 24 }}>
          {ROLES.map((r) => {
            const active = selectedRole === r.key;
            return (
              <Pressable
                key={r.key}
                onPress={() => setSelectedRole(r.key)}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 16,
                  padding: 14,
                  borderWidth: active ? 2 : 1,
                  borderColor: active ? SAAS_THEME.primary : SAAS_THEME.border,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: '#F8FAFC',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {r.icon}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: SAAS_THEME.ink }}>{r.title}</Text>
                  <Text style={{ fontSize: 12, color: SAAS_THEME.muted, marginTop: 2 }}>{r.desc}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={{ gap: 10 }}>
          <Button
            label="Get Started (Sign Up)"
            onPress={() =>
              router.push({
                pathname: '/(auth)/sign-up' as never,
                params: { role: selectedRole },
              })
            }
          />
          <Button
            label="I already have an account (Sign In)"
            variant="outline"
            onPress={() => router.push('/(auth)/sign-in' as never)}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
