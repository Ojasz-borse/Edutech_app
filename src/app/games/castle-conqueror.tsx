import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Shield } from 'lucide-react-native';
import { GameShell } from '@/games/GameShell';
import { INITIAL_QUESTIONS } from '@/api/fixtures';

type Owner = 'NEUTRAL' | 'A' | 'B';

const TERRITORIES = [
  'North Bastion',
  'River Gate',
  'Crystal Keep',
  'Sun Spire',
  'Iron Watch',
  'High Citadel',
];

export default function CastleConquerorScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const [owners, setOwners] = useState<Owner[]>(['A', 'NEUTRAL', 'NEUTRAL', 'NEUTRAL', 'NEUTRAL', 'B']);
  const [selectedTile, setSelectedTile] = useState<number | null>(1);
  const [qIdx, setQIdx] = useState(0);
  const [turn, setTurn] = useState<'A' | 'B'>('A');
  const [feedback, setFeedback] = useState<string | null>(null);

  const q = INITIAL_QUESTIONS[qIdx % INITIAL_QUESTIONS.length];
  const scoreA = owners.filter((o) => o === 'A').length;
  const scoreB = owners.filter((o) => o === 'B').length;

  const handleAnswer = (opt: string) => {
    if (selectedTile === null) return;
    const correct = opt.trim().toLowerCase() === q.correct_answer.trim().toLowerCase();
    const next = [...owners];
    if (correct) {
      next[selectedTile] = 'A';
      setOwners(next);
      setFeedback(`Captured ${TERRITORIES[selectedTile]}!`);
    } else {
      const neutralIdx = next.findIndex((o) => o === 'NEUTRAL');
      if (neutralIdx >= 0) next[neutralIdx] = 'B';
      setOwners(next);
      setFeedback(`Missed! Rival claimed ${TERRITORIES[neutralIdx >= 0 ? neutralIdx : selectedTile]}.`);
    }
    setTurn(turn === 'A' ? 'B' : 'A');
    setQIdx((i) => i + 1);
  };

  return (
    <GameShell
      title="Castle Conqueror"
      sessionId={params.sessionId}
      syncMode={params.syncMode}
      format={params.format}
      scoreA={scoreA}
      scoreB={scoreB}
      labelA="Your Kingdom"
      labelB="Rival Kingdom"
    >
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 14 }}>
        <Text style={{ fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 10 }}>
          SELECT A TERRITORY TO CONQUER (ROUND {qIdx + 1})
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TERRITORIES.map((name, idx) => {
            const owner = owners[idx];
            const bg = owner === 'A' ? '#DBEAFE' : owner === 'B' ? '#FEE2E2' : '#F1F5F9';
            const border = selectedTile === idx ? '#1D4ED8' : '#CBD5E1';
            return (
              <Pressable
                key={name}
                onPress={() => setSelectedTile(idx)}
                style={{
                  width: '48%',
                  padding: 12,
                  borderRadius: 12,
                  backgroundColor: bg,
                  borderWidth: selectedTile === idx ? 2 : 1,
                  borderColor: border,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Shield size={16} color={owner === 'A' ? '#1D4ED8' : owner === 'B' ? '#DC2626' : '#64748B'} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: '#0F172A' }}>{name}</Text>
                  <Text style={{ fontSize: 10, color: '#475569' }}>
                    {owner === 'A' ? 'Yours' : owner === 'B' ? 'Rival' : 'Unclaimed'}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#E2E8F0' }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: '#7C3AED' }}>
          CONQUEST CHALLENGE • {selectedTile !== null ? TERRITORIES[selectedTile] : 'Pick Tile'}
        </Text>
        <Text style={{ fontSize: 16, fontWeight: '800', color: '#0F172A', marginVertical: 10 }}>{q.prompt}</Text>
        <View style={{ gap: 8 }}>
          {q.options.map((opt) => (
            <Pressable
              key={opt}
              onPress={() => handleAnswer(opt)}
              style={{
                padding: 12,
                borderRadius: 10,
                backgroundColor: '#F8FAFC',
                borderWidth: 1,
                borderColor: '#CBD5E1',
              }}
            >
              <Text style={{ fontWeight: '700', color: '#0F172A' }}>{opt}</Text>
            </Pressable>
          ))}
        </View>
        {feedback && <Text style={{ marginTop: 10, fontWeight: '700', color: '#1D4ED8' }}>{feedback}</Text>}
      </View>
    </GameShell>
  );
}
