import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Castle, FlaskConical, MessageSquare, PieChart, Sparkles, Zap } from 'lucide-react-native';
import { GameType } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { getTierTheme } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';

const GAME_META: Record<
  GameType,
  { title: string; desc: string; route: string; accent: string; tint: string; icon: React.ReactNode }
> = {
  FRACTION_PIZZA: {
    title: 'Fraction Pizza',
    desc: 'Slice & match fractions visually with animated pizza wedges!',
    route: '/games/fraction-pizza',
    accent: '#F97316',
    tint: '#FFEDD5',
    icon: <PieChart size={22} color="#F97316" />,
  },
  TUG_OF_WAR: {
    title: 'Tug of War',
    desc: 'Pull the physics rope toward your team with fast quiz answers!',
    route: '/games/tug-of-war',
    accent: '#D97706',
    tint: '#FEF3C7',
    icon: <Zap size={22} color="#D97706" />,
  },
  CASTLE_CONQUEROR: {
    title: 'Castle Conqueror',
    desc: 'Fire cannonballs in an arc & blast the rival castle HP to zero!',
    route: '/games/castle-conqueror',
    accent: '#2563EB',
    tint: '#DBEAFE',
    icon: <Castle size={22} color="#2563EB" />,
  },
  AI_DEBATE: {
    title: 'AI Debate Arena',
    desc: 'Child-safe structured debate with grade-tuned AI coaching.',
    route: '/games/ai-debate',
    accent: '#7C3AED',
    tint: '#EDE9FE',
    icon: <MessageSquare size={22} color="#7C3AED" />,
  },
  AI_SCIENCE_LAB: {
    title: 'AI Science Lab',
    desc: 'Pour chemical test tubes, observe live reactions & ask AI!',
    route: '/games/ai-science-lab',
    accent: '#0EA5E9',
    tint: '#E0F2FE',
    icon: <FlaskConical size={22} color="#0EA5E9" />,
  },
};

export default function StudentGamesScreen() {
  const { session } = useAuth();
  const grade = session?.class_grade ?? 6;
  const theme = getTierTheme(grade);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Sparkles size={16} color={theme.primary} />
          <Text style={{ fontSize: 12, fontWeight: '800', color: theme.muted, letterSpacing: 0.6 }}>
            {theme.tier === 1
              ? `PLAYFUL GAMES • GRADE ${grade}`
              : theme.tier === 2
                ? `ARENA QUESTS • GRADE ${grade}`
                : `STEM & STRATEGY LABS • GRADE ${grade}`}
          </Text>
        </View>
        <Badge label={`TIER ${theme.tier}`} tone="primary" />
      </View>

      {theme.availableGames.map((gt) => {
        const meta = GAME_META[gt];
        return (
          <Card
            key={gt}
            radius={theme.cardRadius}
            bg={theme.surface}
            borderColor={theme.border}
            accentColor={meta.accent}
            style={{ marginBottom: 14 }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 }}>
              <View
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 14,
                  backgroundColor: meta.tint,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {meta.icon}
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontSize: 17, fontWeight: '800', color: theme.ink }}>{meta.title}</Text>
                  <Badge label="1v1 • Team" tone="primary" />
                </View>
                <Text style={{ fontSize: 13, color: theme.muted, marginTop: 3, lineHeight: 18 }}>{meta.desc}</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Button
                  label={theme.tier === 1 ? 'Play Now!' : theme.tier === 2 ? 'Battle Live' : 'Launch Live'}
                  color={theme.tier === 1 ? meta.accent : theme.primary}
                  minHeight={theme.minTouchHeight}
                  onPress={() => router.push({ pathname: meta.route as never, params: { syncMode: 'LIVE', format: '1V1' } })}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  label={theme.tier === 1 ? 'With Team' : 'Turn-Based'}
                  variant="secondary"
                  minHeight={theme.minTouchHeight}
                  onPress={() =>
                    router.push({ pathname: meta.route as never, params: { syncMode: 'TURN_BASED', format: 'TEAM_VS_TEAM' } })
                  }
                />
              </View>
            </View>
          </Card>
        );
      })}
    </ScrollView>
  );
}
