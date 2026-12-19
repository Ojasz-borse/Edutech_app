import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Wifi, WifiOff } from 'lucide-react-native';
import { LiveMatchState, realtimeMock } from '@/api/realtimeMock';
import { useAuthStore } from '@/store/useAuthStore';
import { getTierTheme, SAAS_THEME } from '@/theme/tiers';
import { StatusPill } from '@/components/ui';

export function GameShell({
  title,
  sessionId = 'demo_live_room',
  syncMode = 'LIVE',
  format = '1V1',
  scoreA,
  scoreB,
  labelA = 'You / Team A',
  labelB = 'Rival / Team B',
  children,
}: {
  title: string;
  sessionId?: string;
  syncMode?: string;
  format?: string;
  scoreA: number;
  scoreB: number;
  labelA?: string;
  labelB?: string;
  children: React.ReactNode;
}) {
  const session = useAuthStore((s) => s.session);
  const theme = getTierTheme(session?.class_grade);
  const [rt, setRt] = useState<LiveMatchState | null>(null);

  useEffect(() => {
    if (syncMode !== 'LIVE') return;
    realtimeMock.joinRoom(sessionId, scoreA, scoreB);
    return realtimeMock.subscribe(sessionId, setRt);
  }, [sessionId, syncMode, scoreA, scoreB]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          backgroundColor: theme.surface,
          borderBottomWidth: 1,
          borderBottomColor: theme.border,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={18} color={theme.ink} />
            <Text style={{ fontWeight: '700', color: theme.ink }}>Exit</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 6, marginRight: 64 }}>
            <StatusPill label={format.replace(/_/g, ' ')} tone="primary" />
            <StatusPill label={syncMode === 'LIVE' ? 'LIVE • WS' : 'TURN-BASED'} tone={syncMode === 'LIVE' ? 'success' : 'warning'} />
          </View>
        </View>

        <Text style={{ fontSize: 20, fontWeight: '800', color: theme.ink, marginTop: 8 }}>{title}</Text>

        {syncMode === 'LIVE' && rt && (
          <View
            style={{
              marginTop: 8,
              padding: 8,
              borderRadius: 10,
              backgroundColor: rt.connectionState === 'CONNECTED' ? '#ECFDF5' : '#FEF2F2',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
              {rt.connectionState === 'CONNECTED' ? (
                <Wifi size={14} color={SAAS_THEME.success} />
              ) : (
                <WifiOff size={14} color={SAAS_THEME.danger} />
              )}
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: rt.connectionState === 'CONNECTED' ? SAAS_THEME.success : SAAS_THEME.danger,
                }}
              >
                {rt.connectionState === 'CONNECTED'
                  ? `AppSail Live • ${rt.onlinePlayers} online`
                  : `Reconnecting (${rt.reconnectSecondsLeft}s grace window)...`}
              </Text>
            </View>
            <Pressable
              onPress={() =>
                rt.connectionState === 'CONNECTED'
                  ? realtimeMock.simulateDisconnect(sessionId)
                  : realtimeMock.reconnect(sessionId)
              }
            >
              <Text style={{ fontSize: 11, fontWeight: '800', color: SAAS_THEME.primary }}>
                {rt.connectionState === 'CONNECTED' ? 'Drop Test' : 'Reconnect'}
              </Text>
            </Pressable>
          </View>
        )}

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: 10,
            padding: 10,
            borderRadius: 12,
            backgroundColor: theme.surfaceAlt,
          }}
        >
          <Text style={{ fontWeight: '800', color: theme.tier === 3 ? '#F8FAFC' : theme.ink }}>
            {labelA}: {scoreA}
          </Text>
          <Text style={{ fontWeight: '800', color: theme.primary }}>VS</Text>
          <Text style={{ fontWeight: '800', color: theme.tier === 3 ? '#F8FAFC' : theme.ink }}>
            {labelB}: {scoreB}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>{children}</ScrollView>
    </SafeAreaView>
  );
}
