import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Gamepad2 } from 'lucide-react-native';
import { GameType } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { getTierTheme } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';

const GAME_META: Record<GameType, { title: string; desc: string; route: string }> = {
  FRACTION_PIZZA: { title: 'Fraction Pizza', desc: 'Slice & match fractions visually!', route: '/games/fraction-pizza' },
  TUG_OF_WAR: { title: 'Tug of War', desc: 'Pull the rope with fast quiz answers!', route: '/games/tug-of-war' },
  CASTLE_CONQUEROR: { title: 'Castle Conqueror', desc: 'Capture territories turn by turn.', route: '/games/castle-conqueror' },
  AI_DEBATE: { title: 'AI Debate Arena', desc: 'Child-safe structured debate with AI.', route: '/games/ai-debate' },
  AI_SCIENCE_LAB: { title: 'AI Science Lab', desc: 'Virtual experiments + AI Lab Assistant.', route: '/games/ai-science-lab' },
};

export default function StudentGamesScreen() {
  const { session } = useAuth();
  const grade = session?.class_grade ?? 6;
  const theme = getTierTheme(grade);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <Text style={{ fontSize: 13, fontWeight: '700', color: theme.muted, marginBottom: 10 }}>
        GRADE {grade} INTERACTIVE GAMES ({theme.availableGames.length})
      </Text>

      {theme.availableGames.map((gt) => {
        const meta = GAME_META[gt];
        return (
          <Card key={gt} radius={theme.cardRadius} bg={theme.surface} borderColor={theme.border} style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Gamepad2 size={20} color={theme.primary} />
                <Text style={{ fontSize: 16, fontWeight: '800', color: theme.ink }}>{meta.title}</Text>
              </View>
              <Badge label="1v1 • Team" tone="primary" />
            </View>
            <Text style={{ fontSize: 13, color: theme.muted, marginBottom: 12 }}>{meta.desc}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Button
                  label="Play Live"
                  color={theme.primary}
                  minHeight={theme.minTouchHeight}
                  onPress={() => router.push({ pathname: meta.route as never, params: { syncMode: 'LIVE', format: '1V1' } })}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  label="Turn-Based"
                  variant="secondary"
                  minHeight={theme.minTouchHeight}
                  onPress={() => router.push({ pathname: meta.route as never, params: { syncMode: 'TURN_BASED', format: 'TEAM_VS_TEAM' } })}
                />
              </View>
            </View>
          </Card>
        );
      })}
    </ScrollView>
  );
}
