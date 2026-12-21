import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { Sparkles } from 'lucide-react-native';
import { GameShell } from '@/games/GameShell';

type Mode = 'BASIC' | 'COMPLEX';

interface FractionRound {
  mode: Mode;
  title: string;
  prompt: string;
  totalSlices: number;
  targetSelected: number;
  hint: string;
}

const ROUNDS: FractionRound[] = [
  { mode: 'BASIC', title: 'Halves & Quarters', prompt: 'Tap slices to show 3/4 of the pizza!', totalSlices: 4, targetSelected: 3, hint: '3 out of 4 equal slices = 3/4' },
  { mode: 'BASIC', title: 'Sixths', prompt: 'Tap slices to show 4/6 of the pizza!', totalSlices: 6, targetSelected: 4, hint: '4 out of 6 slices = 4/6 (equivalent to 2/3)' },
  { mode: 'COMPLEX', title: 'Equivalent Fractions', prompt: 'Show a fraction equivalent to 1/2 using 8 slices!', totalSlices: 8, targetSelected: 4, hint: '1/2 = 4/8 (tap 4 of 8 slices)' },
  { mode: 'COMPLEX', title: 'Adding Fractions', prompt: 'What is 1/4 + 2/8? Tap the total slices on an 8-slice pizza!', totalSlices: 8, targetSelected: 4, hint: '1/4 = 2/8, so 2/8 + 2/8 = 4/8' },
  { mode: 'COMPLEX', title: 'Subtracting Fractions', prompt: 'What is 5/6 - 1/3? Tap the remaining slices!', totalSlices: 6, targetSelected: 3, hint: '1/3 = 2/6, so 5/6 - 2/6 = 3/6' },
  { mode: 'COMPLEX', title: 'Complex Sum', prompt: 'What is 1/3 + 1/2? Tap slices on a 6-slice pizza!', totalSlices: 6, targetSelected: 5, hint: '1/3 = 2/6 and 1/2 = 3/6 -> 5/6' },
  { mode: 'COMPLEX', title: 'Simplifying', prompt: 'Show 3/4 on a 12-slice party pizza!', totalSlices: 12, targetSelected: 9, hint: '3/4 = 9/12 (tap 9 slices)' },
];

function slicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startAngle));
  const y1 = cy + r * Math.sin(rad(startAngle));
  const x2 = cx + r * Math.cos(rad(endAngle));
  const y2 = cy + r * Math.sin(rad(endAngle));
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

export default function FractionPizzaScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const [modeFilter, setModeFilter] = useState<'ALL' | Mode>('ALL');
  const rounds = modeFilter === 'ALL' ? ROUNDS : ROUNDS.filter((r) => r.mode === modeFilter);

  const [roundIdx, setRoundIdx] = useState(0);
  const round = rounds[roundIdx % rounds.length];
  const [selected, setSelected] = useState<number[]>([]);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const toggleSlice = (idx: number) => {
    setSelected((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));
  };

  const checkAnswer = () => {
    if (selected.length === round.targetSelected) {
      setScoreA((s) => s + 15);
      setFeedback(`Awesome! ${selected.length}/${round.totalSlices} is correct! (+15 pts)`);
      setSelected([]);
      setRoundIdx((i) => i + 1);
    } else {
      setScoreB((s) => s + 5);
      setFeedback(`You picked ${selected.length}/${round.totalSlices}. Hint: ${round.hint}`);
    }
  };

  const step = 360 / round.totalSlices;

  return (
    <GameShell
      title="Fraction Pizza"
      sessionId={params.sessionId}
      syncMode={params.syncMode}
      format={params.format}
      scoreA={scoreA}
      scoreB={scoreB}
      labelA="Your Pizza"
      labelB="Rival"
    >
      {/* Mode Filter */}
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
        {(['ALL', 'BASIC', 'COMPLEX'] as const).map((m) => (
          <Pressable
            key={m}
            onPress={() => {
              setModeFilter(m);
              setRoundIdx(0);
              setSelected([]);
              setFeedback(null);
            }}
            style={{
              flex: 1,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: modeFilter === m ? '#F97316' : '#FFFFFF',
              borderWidth: 1,
              borderColor: modeFilter === m ? '#EA580C' : '#E2E8F0',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '800', color: modeFilter === m ? '#FFFFFF' : '#475569' }}>
              {m === 'ALL' ? 'All Fractions' : m === 'BASIC' ? 'Basic (1–4)' : 'Complex (CBSE)'}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#FDE68A', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
          <Sparkles size={16} color="#F97316" />
          <Text style={{ fontSize: 12, fontWeight: '800', color: '#EA580C' }}>
            {round.mode} • {round.title.toUpperCase()}
          </Text>
        </View>
        <Text style={{ fontSize: 16, fontWeight: '800', color: '#0F172A', textAlign: 'center', marginBottom: 12 }}>
          {round.prompt}
        </Text>

        {/* Interactive SVG Pizza */}
        <Svg width={220} height={220} viewBox="0 0 220 220">
          <Circle cx="110" cy="110" r="102" fill="#F59E0B" />
          <G>
            {Array.from({ length: round.totalSlices }).map((_, idx) => {
              const start = -90 + idx * step;
              const end = start + step;
              const isPicked = selected.includes(idx);
              return (
                <Path
                  key={idx}
                  d={slicePath(110, 110, 92, start, end)}
                  fill={isPicked ? '#EF4444' : '#FEF3C7'}
                  stroke="#B45309"
                  strokeWidth={2}
                  onPress={() => toggleSlice(idx)}
                />
              );
            })}
          </G>
        </Svg>

        <Text style={{ fontSize: 18, fontWeight: '900', color: '#0F172A', marginTop: 10 }}>
          Selected: {selected.length} / {round.totalSlices}
        </Text>

        <Pressable
          onPress={checkAnswer}
          style={{
            marginTop: 12,
            backgroundColor: '#F97316',
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 14,
            width: '100%',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 15 }}>Serve Pizza & Check</Text>
        </Pressable>

        {feedback && (
          <Text
            style={{
              marginTop: 10,
              fontWeight: '700',
              textAlign: 'center',
              color: feedback.startsWith('Awesome') ? '#16A34A' : '#DC2626',
            }}
          >
            {feedback}
          </Text>
        )}
      </View>
    </GameShell>
  );
}
