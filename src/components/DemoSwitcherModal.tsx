import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { X, ShieldAlert, Zap, Users, GraduationCap, School } from 'lucide-react-native';
import { SimulatedErrorMode } from '@/api/contracts';
import { DemoPresetKey, useAuthStore } from '@/store/useAuthStore';
import { useDevStore } from '@/store/useDevStore';
import { SAAS_THEME } from '@/theme/tiers';

const PRESETS: { key: DemoPresetKey; label: string; sub: string; route: string }[] = [
  { key: 'SCHOOL_ADMIN', label: 'School Admin', sub: 'XYZ Public Academy (XYZ-4821)', route: '/(admin)' },
  { key: 'TEACHER', label: 'Teacher (Class 6)', sub: 'Priya Nair • Mathematics', route: '/(teacher)' },
  { key: 'STUDENT_TIER_1', label: 'Student — Tier 1 (Grade 3)', sub: 'Aarav Sharma • Roll 301 • Playful UI', route: '/(student)' },
  { key: 'STUDENT_TIER_2', label: 'Student — Tier 2 (Grade 6)', sub: 'Ananya Iyer • Roll 601 • Gamified XP', route: '/(student)' },
  { key: 'STUDENT_TIER_3', label: 'Student — Tier 3 (Grade 9)', sub: 'Siddharth Roy • Roll 901 • Academic Lab', route: '/(student)' },
];

const ERROR_MODES: { mode: SimulatedErrorMode; label: string }[] = [
  { mode: 'NONE', label: 'Normal (No Forced Error)' },
  { mode: '409_DUPLICATE_ROLL', label: '409 Duplicate Roll Number' },
  { mode: '403_SEAT_CAP', label: '403 Seat Limit Reached' },
  { mode: '403_FEATURE_GATED', label: '403 Feature Gated (Starter)' },
  { mode: '404_INVALID_SCHOOL_CODE', label: '404 Invalid School Code' },
  { mode: '429_AI_RATE_LIMIT', label: '429 AI Safety Rate Limit' },
];

export function DemoSwitcherModal() {
  const { switcherOpen, setSwitcherOpen, latencyMs, setLatencyMs, errorMode, setErrorMode } = useDevStore();
  const { session, switchDemoPreset, logout } = useAuthStore();

  const handlePickPreset = (p: (typeof PRESETS)[number]) => {
    switchDemoPreset(p.key);
    setSwitcherOpen(false);
    router.replace(p.route as never);
  };

  return (
    <Modal visible={switcherOpen} animationType="slide" transparent onRequestClose={() => setSwitcherOpen(false)}>
      <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' }}>
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            maxHeight: '88%',
            padding: 20,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Zap size={20} color={SAAS_THEME.primary} />
              <Text style={{ fontSize: 18, fontWeight: '800', color: SAAS_THEME.ink }}>
                Quick Demo & QA Switcher
              </Text>
            </View>
            <Pressable onPress={() => setSwitcherOpen(false)} hitSlop={10}>
              <X size={22} color={SAAS_THEME.muted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {session && (
              <View
                style={{
                  backgroundColor: SAAS_THEME.primarySoft,
                  padding: 12,
                  borderRadius: 12,
                  marginBottom: 16,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: SAAS_THEME.primary }}>
                    ACTIVE SESSION: {session.role}
                  </Text>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: SAAS_THEME.ink }}>
                    {session.display_name} ({session.school_code})
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    logout();
                    setSwitcherOpen(false);
                    router.replace('/');
                  }}
                  style={{
                    backgroundColor: '#FFFFFF',
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: SAAS_THEME.border,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: SAAS_THEME.danger }}>Sign Out</Text>
                </Pressable>
              </View>
            )}

            <Text style={{ fontSize: 13, fontWeight: '700', color: SAAS_THEME.muted, marginBottom: 8 }}>
              JUMP TO PORTAL / GRADE TIER
            </Text>
            {PRESETS.map((p) => (
              <Pressable
                key={p.key}
                onPress={() => handlePickPreset(p)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  padding: 12,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: SAAS_THEME.border,
                  marginBottom: 8,
                  backgroundColor: '#F8FAFC',
                }}
              >
                {p.key === 'SCHOOL_ADMIN' ? (
                  <School size={20} color={SAAS_THEME.primary} />
                ) : p.key === 'TEACHER' ? (
                  <Users size={20} color={SAAS_THEME.success} />
                ) : (
                  <GraduationCap size={20} color="#7C3AED" />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: SAAS_THEME.ink }}>{p.label}</Text>
                  <Text style={{ fontSize: 12, color: SAAS_THEME.muted }}>{p.sub}</Text>
                </View>
              </Pressable>
            ))}

            <Text style={{ fontSize: 13, fontWeight: '700', color: SAAS_THEME.muted, marginTop: 14, marginBottom: 8 }}>
              MOCK API LATENCY
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
              {[0, 320, 1000].map((ms) => (
                <Pressable
                  key={ms}
                  onPress={() => setLatencyMs(ms)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 10,
                    alignItems: 'center',
                    backgroundColor: latencyMs === ms ? SAAS_THEME.primary : '#F1F5F9',
                  }}
                >
                  <Text style={{ fontWeight: '700', fontSize: 13, color: latencyMs === ms ? '#FFFFFF' : SAAS_THEME.ink }}>
                    {ms}ms
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <ShieldAlert size={16} color={SAAS_THEME.warning} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: SAAS_THEME.muted }}>
                FORCE MOCK ERROR STATE (QA)
              </Text>
            </View>
            {ERROR_MODES.map((e) => (
              <Pressable
                key={e.mode}
                onPress={() => setErrorMode(e.mode)}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 10,
                  marginBottom: 6,
                  backgroundColor: errorMode === e.mode ? '#FEF2F2' : '#F8FAFC',
                  borderWidth: 1,
                  borderColor: errorMode === e.mode ? SAAS_THEME.danger : SAAS_THEME.border,
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '600',
                    color: errorMode === e.mode ? SAAS_THEME.danger : SAAS_THEME.ink,
                  }}
                >
                  {e.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
