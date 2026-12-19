import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Svg, { Path, Circle } from 'react-native-svg';
import { GameShell } from '@/games/GameShell';
import { AppButton } from '@/components/ui';

const TARGETS = [
  { num: 1, den: 4, label: '1/4' },
  { num: 3, den: 4, label: '3/4' },
  { num: 2, den: 6, label: '2/6' },
  { num: 5, den: 8, label: '5/8' },
  { num: 3, den: 8, label: '3/8' },
];

function slicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startAngle));
  const y1 = cy + r * Math.sin(rad(startAngle));
  const x2 = cx + r * Math.cos(rad(endAngle));
  const y2 = cy + r * Math.sin(rad(endAngle));
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
}

export default function FractionPizzaScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedSlices, setSelectedSlices] = useState<number[]>([]);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(10);
  const [feedback, setFeedback] = useState<string | null>(null);

  const target = TARGETS[roundIdx % TARGETS.length];
  const stepAngle = 360 / target.den;

  const toggleSlice = (idx: number) => {
    setFeedback(null);
    setSelectedSlices((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));
  };

  const checkAnswer = () => {
    if (selectedSlices.length === target.num) {
      setScoreA((s) => s + 15);
      setFeedback('Yum! Exact fraction match (+15 pts)!');
      setSelectedSlices([]);
      setRoundIdx((r) => r + 1);
    } else {
      setScoreB((s) => s + 5);
      setFeedback(`You picked ${selectedSlices.length}/${target.den}. Try ${target.label}!`);
    }
  };

  return (
    <GameShell
      title="Fraction Pizza"
      sessionId={params.sessionId}
      syncMode={params.syncMode}
      format={params.format}
      scoreA={scoreA}
      scoreB={scoreB}
      labelA="Chef You"
      labelB="Rival Chef"
    >
      <View
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 24,
          padding: 20,
          alignItems: 'center',
          borderWidth: 2,
          borderColor: '#FDE68A',
        }}
      >
        <Text style={{ fontSize: 14, fontWeight: '700', color: '#F97316' }}>ORDER UP!</Text>
        <Text style={{ fontSize: 28, fontWeight: '900', color: '#1E293B', marginVertical: 6 }}>
          Serve {target.label} of the Pizza
        </Text>
        <Text style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>
          Tap slices to select ({selectedSlices.length}/{target.den} selected)
        </Text>

        <Svg width={240} height={240} viewBox="0 0 240 240">
          <Circle cx={120} cy={120} r={112} fill="#F59E0B" />
          {Array.from({ length: target.den }).map((_, idx) => {
            const active = selectedSlices.includes(idx);
            return (
              <Path
                key={idx}
                d={slicePath(120, 120, 100, idx * stepAngle, (idx + 1) * stepAngle)}
                fill={active ? '#EF4444' : '#FEF3C7'}
                stroke="#B45309"
                strokeWidth={3}
                onPress={() => toggleSlice(idx)}
              />
            );
          })}
        </Svg>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'center' }}>
          {Array.from({ length: target.den }).map((_, idx) => (
            <Pressable
              key={idx}
              onPress={() => toggleSlice(idx)}
              style={{
                minWidth: 56,
                minHeight: 56,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: selectedSlices.includes(idx) ? '#F97316' : '#FEF3C7',
              }}
            >
              <Text style={{ fontWeight: '800', color: selectedSlices.includes(idx) ? '#FFFFFF' : '#92400E' }}>
                #{idx + 1}
              </Text>
            </Pressable>
          ))}
        </View>

        {feedback && (
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#059669', marginTop: 14 }}>{feedback}</Text>
        )}

        <View style={{ width: '100%', marginTop: 16 }}>
          <AppButton label="Serve Pizza!" color="#F97316" minHeight={58} onPress={checkAnswer} />
        </View>
      </View>
    </GameShell>
  );
}
