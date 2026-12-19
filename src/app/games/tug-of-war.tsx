import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { GameShell } from '@/games/GameShell';
import { INITIAL_QUESTIONS } from '@/api/fixtures';

export default function TugOfWarScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const [qIdx, setQIdx] = useState(0);
  const [scoreA, setScoreA] = useState(20);
  const [scoreB, setScoreB] = useState(20);
  const [feedback, setFeedback] = useState<string | null>(null);
  const ropeOffset = useSharedValue(0);

  const q = INITIAL_QUESTIONS[qIdx % INITIAL_QUESTIONS.length];

  const ropeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: ropeOffset.value }],
  }));

  const answerQuestion = (opt: string) => {
    const correct = opt.trim().toLowerCase() === q.correct_answer.trim().toLowerCase();
    if (correct) {
      setScoreA((s) => s + 10);
      ropeOffset.value = withSpring(Math.max(-90, ropeOffset.value - 25));
      setFeedback('Correct! Your team pulled the rope (+10 pts)');
    } else {
      setScoreB((s) => s + 10);
      ropeOffset.value = withSpring(Math.min(90, ropeOffset.value + 25));
      setFeedback(`Wrong! Answer was "${q.correct_answer}". Rival pulled (+10 pts)`);
    }
    setQIdx((i) => i + 1);
  };

  return (
    <GameShell
      title="Tug of War"
      sessionId={params.sessionId}
      syncMode={params.syncMode}
      format={params.format}
      scoreA={scoreA}
      scoreB={scoreB}
    >
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 14 }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: '#64748B', textAlign: 'center', marginBottom: 10 }}>
          ROPE PHYSICS GAUGE
        </Text>
        <View style={{ height: 48, backgroundColor: '#F1F5F9', borderRadius: 99, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
          <View style={{ position: 'absolute', width: 2, height: '100%', backgroundColor: '#94A3B8' }} />
          <Animated.View
            style={[
              {
                width: 140,
                height: 14,
                borderRadius: 99,
                backgroundColor: '#D97706',
                alignItems: 'center',
                justifyContent: 'center',
              },
              ropeStyle,
            ]}
          >
            <View style={{ width: 22, height: 22, borderRadius: 99, backgroundColor: '#EF4444' }} />
          </Animated.View>
        </View>
      </View>

      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#E2E8F0' }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: '#1D4ED8' }}>
          {q.subject} • {q.topic_taught}
        </Text>
        <Text style={{ fontSize: 17, fontWeight: '800', color: '#0F172A', marginVertical: 10 }}>{q.prompt}</Text>
        <View style={{ gap: 8 }}>
          {q.options.map((opt) => (
            <Pressable
              key={opt}
              onPress={() => answerQuestion(opt)}
              style={{
                padding: 14,
                borderRadius: 12,
                backgroundColor: '#F8FAFC',
                borderWidth: 1,
                borderColor: '#CBD5E1',
              }}
            >
              <Text style={{ fontWeight: '700', color: '#0F172A' }}>{opt}</Text>
            </Pressable>
          ))}
        </View>
        {feedback && <Text style={{ marginTop: 12, fontWeight: '700', color: '#059669' }}>{feedback}</Text>}
      </View>
    </GameShell>
  );
}
