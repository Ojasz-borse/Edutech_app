import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  Activity,
  Award,
  Flame,
  Gamepad2,
  KeyRound,
  Rocket,
  Sparkles,
  Star,
  Swords,
  Trophy,
} from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { useAuth } from '@/context/AuthContext';
import { getTierTheme } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { useToast } from '@/components/Toast';

export default function StudentHomeScreen() {
  const { session } = useAuth();
  const showToast = useToast((s) => s.show);
  const grade = session?.class_grade ?? 6;
  const theme = getTierTheme(grade);
  const firstName = session?.display_name?.split(' ')[0] ?? 'Explorer';

  const [pinModal, setPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');

  // Shared animation values tailored per tier
  const floatY = useSharedValue(0);
  const starScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(1);

  useEffect(() => {
    floatY.value = withRepeat(
      withSequence(
        withTiming(-7, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    starScale.value = withRepeat(
      withSequence(
        withTiming(1.16, { duration: 850, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 850, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );
    pulseOpacity.value = withRepeat(
      withSequence(withTiming(0.35, { duration: 900 }), withTiming(1, { duration: 900 })),
      -1,
      true
    );
  }, []);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const starStyle = useAnimatedStyle(() => ({
    transform: [{ scale: starScale.value }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
  }));

  const handlePinCheckIn = async () => {
    if (!session) return;
    try {
      const rec = await mockClient.checkInWithPin(session.school_id, session.user_id, pinInput);
      setPinModal(false);
      setPinInput('');
      showToast(`Checked in as ${rec.status} for today!`);
    } catch (e: unknown) {
      showToast((e as { message?: string })?.message ?? 'Invalid PIN', 'error');
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {/* ================= TIER 1: GRADES 1–4 (COLORFUL & ANIMATED) ================= */}
      {theme.tier === 1 && (
        <Card
          radius={28}
          bg="#FFF7ED"
          borderColor="#FDBA74"
          accentColor="#F97316"
          style={{ marginBottom: 16 }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Badge label="TIER 1 • GRADES 1–4" tone="warning" />
            <Animated.View
              style={[
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: '#FEF08A',
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 99,
                  borderWidth: 1.5,
                  borderColor: '#FACC15',
                },
                starStyle,
              ]}
            >
              <Star size={16} color="#EA580C" fill="#FACC15" />
              <Text style={{ fontWeight: '900', color: '#9A3412', fontSize: 13 }}>12 Stars!</Text>
            </Animated.View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={{ fontSize: 25, fontWeight: '900', color: '#9A3412' }}>
                Hi {firstName}!
              </Text>
              <Text style={{ fontSize: 15, color: '#C2410C', marginTop: 4, fontWeight: '600' }}>
                Let’s play fun games & collect bright stars today!
              </Text>
            </View>
            <Animated.View
              style={[
                {
                  width: 58,
                  height: 58,
                  borderRadius: 20,
                  backgroundColor: '#EC4899',
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                floatStyle,
              ]}
            >
              <Rocket size={30} color="#FFFFFF" />
            </Animated.View>
          </View>
        </Card>
      )}

      {/* ================= TIER 2: GRADES 5–8 (QUEST & ARENA GAMING) ================= */}
      {theme.tier === 2 && (
        <Card
          radius={20}
          bg="#2E1065"
          borderColor="#6D28D9"
          accentColor="#10B981"
          style={{ marginBottom: 16 }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Badge label="TIER 2 • GRADES 5–8 ARENA" tone="primary" />
            <Animated.View
              style={[
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  backgroundColor: 'rgba(16,185,129,0.2)',
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 99,
                },
                starStyle,
              ]}
            >
              <Flame size={15} color="#34D399" />
              <Text style={{ fontWeight: '800', color: '#ECFDF5', fontSize: 12 }}>12d Streak • 1,240 XP</Text>
            </Animated.View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 22, fontWeight: '900', color: '#FFFFFF' }}>
                Level Up, {firstName}!
              </Text>
              <Text style={{ fontSize: 13, color: '#DDD6FE', marginTop: 4 }}>
                {theme.tagline}
              </Text>
            </View>
            <Animated.View
              style={[
                {
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  backgroundColor: '#7C3AED',
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                floatStyle,
              ]}
            >
              <Swords size={24} color="#FFFFFF" />
            </Animated.View>
          </View>

          <View style={{ marginTop: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#C4B5FD' }}>ARENA LEVEL 7</Text>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#34D399' }}>72% TO LVL 8</Text>
            </View>
            <View style={{ height: 9, borderRadius: 99, backgroundColor: '#4C1D95', overflow: 'hidden' }}>
              <View style={{ width: '72%', height: '100%', backgroundColor: '#10B981', borderRadius: 99 }} />
            </View>
          </View>
        </Card>
      )}

      {/* ================= TIER 3: GRADES 9–10 (PRO STEM & ACADEMIC) ================= */}
      {theme.tier === 3 && (
        <Card
          radius={14}
          bg={theme.surface}
          borderColor={theme.border}
          accentColor={theme.primary}
          style={{ marginBottom: 14 }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Badge label="TIER 3 • GRADES 9–10 PRO" tone="primary" />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Animated.View
                style={[
                  { width: 8, height: 8, borderRadius: 4, backgroundColor: '#34D399' },
                  pulseStyle,
                ]}
              />
              <Text style={{ fontWeight: '700', color: '#94A3B8', fontSize: 11 }}>TELEMETRY ACTIVE</Text>
            </View>
          </View>

          <Text style={{ fontSize: 20, fontWeight: '800', color: theme.ink, marginTop: 10 }}>
            Welcome back, {firstName}
          </Text>
          <Text style={{ fontSize: 12, color: theme.muted, marginTop: 3 }}>{theme.tagline}</Text>

          {/* 3-Column Academic KPI Strip */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            <View style={{ flex: 1, backgroundColor: theme.surfaceAlt, padding: 10, borderRadius: 10 }}>
              <Text style={{ fontSize: 10, color: theme.muted, fontWeight: '700' }}>ATTENDANCE</Text>
              <Text style={{ fontSize: 16, color: '#34D399', fontWeight: '800', marginTop: 2 }}>96%</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: theme.surfaceAlt, padding: 10, borderRadius: 10 }}>
              <Text style={{ fontSize: 10, color: theme.muted, fontWeight: '700' }}>CLASS RANK</Text>
              <Text style={{ fontSize: 16, color: '#38BDF8', fontWeight: '800', marginTop: 2 }}>#2</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: theme.surfaceAlt, padding: 10, borderRadius: 10 }}>
              <Text style={{ fontSize: 10, color: theme.muted, fontWeight: '700' }}>XP SCORE</Text>
              <Text style={{ fontSize: 16, color: '#F8FAFC', fontWeight: '800', marginTop: 2 }}>1,240</Text>
            </View>
          </View>
        </Card>
      )}

      {/* Today's Attendance Status + PIN */}
      <Card
        radius={theme.cardRadius}
        bg={theme.tier === 1 ? '#ECFEFF' : theme.surface}
        borderColor={theme.tier === 1 ? '#67E8F9' : theme.border}
        accentColor={theme.tier === 1 ? '#06B6D4' : undefined}
        style={{ marginBottom: 14 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <KeyRound size={20} color={theme.tier === 1 ? '#0891B2' : theme.primary} />
            <Text style={{ fontSize: 16, fontWeight: '800', color: theme.ink }}>
              {theme.tier === 1 ? 'Morning Check-In!' : "Today's Check-In"}
            </Text>
          </View>
          <Badge label="CLASS ACTIVE" tone="success" />
        </View>
        <Text style={{ fontSize: 13, color: theme.muted, marginBottom: 12 }}>
          Use the 4-digit PIN generated by your teacher to self-mark PRESENT.
        </Text>
        <Button
          label={theme.tier === 1 ? 'Tap to Enter Class PIN' : 'Enter 4-Digit Class PIN'}
          color={theme.tier === 1 ? '#06B6D4' : theme.primary}
          minHeight={theme.minTouchHeight}
          onPress={() => setPinModal(true)}
        />
      </Card>

      {/* Active Contest Card */}
      <Card
        radius={theme.cardRadius}
        bg={theme.tier === 1 ? '#FDF2F8' : theme.surface}
        borderColor={theme.tier === 1 ? '#F9A8D4' : theme.border}
        accentColor={theme.tier === 1 ? '#EC4899' : theme.tier === 2 ? '#F59E0B' : undefined}
        style={{ marginBottom: 14 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {theme.tier === 2 ? (
              <Award size={20} color="#F59E0B" />
            ) : theme.tier === 3 ? (
              <Activity size={20} color={theme.primary} />
            ) : (
              <Trophy size={20} color="#EC4899" />
            )}
            <Text style={{ fontSize: 16, fontWeight: '800', color: theme.ink }}>
              {theme.tier === 3 ? 'Timed Assessment Sprint' : theme.tier === 2 ? 'Quest Contest' : 'Fun Quiz Challenge'}
            </Text>
          </View>
          <Badge label="10 MIN" tone="warning" />
        </View>
        <Text style={{ fontSize: 13, color: theme.muted, marginBottom: 12 }}>
          Class {grade} Weekly Sprint is open. Auto-graded with instant rank!
        </Text>
        <Button
          label="Open Contests"
          variant="secondary"
          minHeight={theme.minTouchHeight}
          onPress={() => router.push('/(student)/contests' as never)}
        />
      </Card>

      {/* Continue Playing Game Card */}
      <Card
        radius={theme.cardRadius}
        bg={theme.surface}
        borderColor={theme.border}
        accentColor={theme.primary}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Gamepad2 size={20} color={theme.primary} />
          <Text style={{ fontSize: 16, fontWeight: '800', color: theme.ink }}>
            {theme.tier === 1 ? 'Play & Learn!' : theme.tier === 2 ? 'Battle Arena' : 'STEM Labs & Strategy'}
          </Text>
        </View>
        <Text style={{ fontSize: 13, color: theme.muted, marginBottom: 12 }}>
          {theme.tier === 1
            ? 'Fraction Pizza & Castle Cannon are waiting for you!'
            : theme.tier === 2
              ? 'Challenge classmates in Castle Conqueror, Tug of War & AI Debate!'
              : 'Launch AI Science Lab (Virtual Chemistry) or AI Debate Arena.'}
        </Text>
        <Button
          label={theme.tier === 1 ? "Let's Play Games!" : 'Launch Game Hub'}
          color={theme.primary}
          minHeight={theme.minTouchHeight}
          icon={<Sparkles size={18} color={theme.tier === 3 ? '#0F172A' : '#FFFFFF'} />}
          onPress={() => router.push('/(student)/games' as never)}
        />
      </Card>

      <Modal visible={pinModal} transparent animationType="fade" onRequestClose={() => setPinModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 6 }}>Enter 4-Digit PIN</Text>
            <Text style={{ fontSize: 13, color: '#64748B', marginBottom: 12 }}>
              Ask your teacher for the active 5-minute attendance PIN.
            </Text>
            <TextInput
              value={pinInput}
              onChangeText={setPinInput}
              keyboardType="numeric"
              maxLength={4}
              placeholder="4821"
              style={{
                borderWidth: 1,
                borderColor: '#CBD5E1',
                borderRadius: 12,
                padding: 12,
                fontSize: 20,
                fontWeight: '800',
                textAlign: 'center',
                letterSpacing: 8,
                marginBottom: 14,
              }}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Button label="Cancel" variant="secondary" onPress={() => setPinModal(false)} />
              </View>
              <View style={{ flex: 1 }}>
                <Button label="Check In" onPress={handlePinCheckIn} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
