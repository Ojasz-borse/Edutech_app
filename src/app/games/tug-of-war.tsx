import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Clock } from 'lucide-react-native';
import { GameShell } from '@/games/GameShell';
import { INITIAL_QUESTIONS } from '@/api/fixtures';

const QUESTION_SECONDS = 15;

export default function TugOfWarScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const playableQuestions = useMemo(() => INITIAL_QUESTIONS.filter((q) => q.options.length >= 2), []);
  const teamAQuestions = useMemo(() => playableQuestions.filter((_, i) => i % 2 === 0), [playableQuestions]);
  const teamBQuestions = useMemo(() => playableQuestions.filter((_, i) => i % 2 === 1), [playableQuestions]);

  const [qIdxA, setQIdxA] = useState(0);
  const [qIdxB, setQIdxB] = useState(0);
  const [timerA, setTimerA] = useState(QUESTION_SECONDS);
  const [timerB, setTimerB] = useState(QUESTION_SECONDS);
  const [scoreA, setScoreA] = useState(20);
  const [scoreB, setScoreB] = useState(20);
  const [feedbackA, setFeedbackA] = useState<string | null>(null);
  const [feedbackB, setFeedbackB] = useState<string | null>(null);
  const ropeOffset = useSharedValue(0);

  const qA = teamAQuestions[qIdxA % teamAQuestions.length];
  const qB = teamBQuestions[qIdxB % teamBQuestions.length];

  useEffect(() => {
    const interval = setInterval(() => {
      setTimerA((p) => {
        if (p <= 1) {
          setQIdxA((i) => i + 1);
          setFeedbackA('Time up! Next question.');
          return QUESTION_SECONDS;
        }
        return p - 1;
      });
      setTimerB((p) => {
        if (p <= 1) {
          setQIdxB((i) => i + 1);
          setFeedbackB('Time up! Next question.');
          return QUESTION_SECONDS;
        }
        return p - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const ropeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: ropeOffset.value }],
  }));

  const answerTeam = (team: 'A' | 'B', opt: string) => {
    if (team === 'A') {
      const correct = opt.trim().toLowerCase() === qA.correct_answer.trim().toLowerCase();
      setTimerA(QUESTION_SECONDS);
      setQIdxA((i) => i + 1);
      if (correct) {
        setScoreA((s) => s + 10);
        ropeOffset.value = withSpring(Math.max(-95, ropeOffset.value - 22));
        setFeedbackA('Pulled left! (+10 pts)');
      } else {
        setFeedbackA(`Wrong (${qA.correct_answer})`);
      }
    } else {
      const correct = opt.trim().toLowerCase() === qB.correct_answer.trim().toLowerCase();
      setTimerB(QUESTION_SECONDS);
      setQIdxB((i) => i + 1);
      if (correct) {
        setScoreB((s) => s + 10);
        ropeOffset.value = withSpring(Math.min(95, ropeOffset.value + 22));
        setFeedbackB('Pulled right! (+10 pts)');
      } else {
        setFeedbackB(`Wrong (${qB.correct_answer})`);
      }
    }
  };

  return (
    <GameShell
      title="Tug of War"
      sessionId={params.sessionId}
      syncMode={params.syncMode}
      format={params.format}
      scoreA={scoreA}
      scoreB={scoreB}
      labelA="Team A (Left)"
      labelB="Team B (Right)"
    >
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 12 }}>
        <Text style={{ fontSize: 11, fontWeight: '800', color: '#64748B', textAlign: 'center', marginBottom: 8 }}>
          ROPE PHYSICS GAUGE (ANSWER FAST TO PULL!)
        </Text>
        <View style={{ height: 48, backgroundColor: '#F1F5F9', borderRadius: 99, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
          <View style={{ position: 'absolute', width: 2, height: '100%', backgroundColor: '#94A3B8' }} />
          <Animated.View
            style={[
              {
                width: 150,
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

      {/* Split-Screen Team A (Left) vs Team B (Right) */}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {/* LEFT: TEAM A */}
        <View style={{ flex: 1, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 12, borderWidth: 1.5, borderColor: '#93C5FD' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{ fontSize: 11, fontWeight: '900', color: '#1D4ED8' }}>TEAM A (Q{qIdxA + 1})</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: timerA <= 5 ? '#FEE2E2' : '#EFF6FF', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 }}>
              <Clock size={12} color={timerA <= 5 ? '#DC2626' : '#1D4ED8'} />
              <Text style={{ fontSize: 11, fontWeight: '800', color: timerA <= 5 ? '#DC2626' : '#1D4ED8' }}>{timerA}s</Text>
            </View>
          </View>
          <View style={{ height: 4, borderRadius: 99, backgroundColor: '#E2E8F0', overflow: 'hidden', marginBottom: 8 }}>
            <View style={{ width: `${(timerA / QUESTION_SECONDS) * 100}%`, height: '100%', backgroundColor: timerA <= 5 ? '#EF4444' : '#2563EB' }} />
          </View>
          <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8, minHeight: 48 }}>{qA.prompt}</Text>
          <View style={{ gap: 6 }}>
            {qA.options.map((opt) => (
              <Pressable
                key={`A-${opt}`}
                onPress={() => answerTeam('A', opt)}
                style={{ padding: 10, borderRadius: 10, backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE' }}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#1E3A8A' }}>{opt}</Text>
              </Pressable>
            ))}
          </View>
          {feedbackA && (
            <Text style={{ marginTop: 8, fontSize: 11, fontWeight: '800', color: feedbackA.startsWith('Pulled') ? '#16A34A' : '#DC2626' }}>
              {feedbackA}
            </Text>
          )}
        </View>

        {/* RIGHT: TEAM B */}
        <View style={{ flex: 1, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 12, borderWidth: 1.5, borderColor: '#FCA5A5' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{ fontSize: 11, fontWeight: '900', color: '#DC2626' }}>TEAM B (Q{qIdxB + 1})</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FEF2F2', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 }}>
              <Clock size={12} color="#DC2626" />
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#DC2626' }}>{timerB}s</Text>
            </View>
          </View>
          <View style={{ height: 4, borderRadius: 99, backgroundColor: '#E2E8F0', overflow: 'hidden', marginBottom: 8 }}>
            <View style={{ width: `${(timerB / QUESTION_SECONDS) * 100}%`, height: '100%', backgroundColor: timerB <= 5 ? '#B91C1C' : '#EF4444' }} />
          </View>
          <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8, minHeight: 48 }}>{qB.prompt}</Text>
          <View style={{ gap: 6 }}>
            {qB.options.map((opt) => (
              <Pressable
                key={`B-${opt}`}
                onPress={() => answerTeam('B', opt)}
                style={{ padding: 10, borderRadius: 10, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' }}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#7F1D1D' }}>{opt}</Text>
              </Pressable>
            ))}
          </View>
          {feedbackB && (
            <Text style={{ marginTop: 8, fontSize: 11, fontWeight: '800', color: feedbackB.startsWith('Pulled') ? '#16A34A' : '#DC2626' }}>
              {feedbackB}
            </Text>
          )}
        </View>
      </View>
    </GameShell>
  );
}
