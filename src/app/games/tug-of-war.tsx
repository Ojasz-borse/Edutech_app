import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';
import { Clock, RotateCcw, Trophy } from 'lucide-react-native';
import { GameShell } from '@/games/GameShell';
import { gradeToTier } from '@/api/fixtures';
import { getSyllabusDeck, SyllabusSubject } from '@/data/cbseQuestionBank';
import { useAuthStore } from '@/store/useAuthStore';

const SUBJECTS: SyllabusSubject[] = ['ALL', 'Mathematics', 'Science', 'English', 'Social Studies'];

const QUESTION_SECONDS = 15;
const WIN_THRESHOLD = 88;

function PullerCharacter({ color, dark, flipped = false }: { color: string; dark: string; flipped?: boolean }) {
  return (
    <Svg width={28} height={42} viewBox="0 0 28 42" style={flipped ? { transform: [{ scaleX: -1 }] } : undefined}>
      {/* Head */}
      <Circle cx="12" cy="8" r="5.5" fill="#FDE68A" stroke={dark} strokeWidth="1.5" />
      {/* Leaning torso */}
      <Path d="M12 14 L8 28" stroke={color} strokeWidth="6" strokeLinecap="round" />
      {/* Arms reaching forward to rope */}
      <Path d="M11 18 L24 21" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
      {/* Braced legs */}
      <Path d="M8 28 L3 40" stroke={dark} strokeWidth="3.5" strokeLinecap="round" />
      <Path d="M9 28 L15 40" stroke={dark} strokeWidth="3.5" strokeLinecap="round" />
    </Svg>
  );
}

export default function TugOfWarScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const session = useAuthStore((s) => s.session);
  const tier = gradeToTier(session?.class_grade ?? 6);
  const [subject, setSubject] = useState<SyllabusSubject>('ALL');

  const deck = useMemo(() => getSyllabusDeck(tier, subject), [tier, subject]);
  const teamAQuestions = useMemo(() => deck.filter((_, i) => i % 2 === 0), [deck]);
  const teamBQuestions = useMemo(() => deck.filter((_, i) => i % 2 === 1), [deck]);

  const [qIdxA, setQIdxA] = useState(0);
  const [qIdxB, setQIdxB] = useState(0);
  const [timerA, setTimerA] = useState(QUESTION_SECONDS);
  const [timerB, setTimerB] = useState(QUESTION_SECONDS);
  const [scoreA, setScoreA] = useState(20);
  const [scoreB, setScoreB] = useState(20);
  const [ropePos, setRopePos] = useState(0);
  const [feedbackA, setFeedbackA] = useState<string | null>(null);
  const [feedbackB, setFeedbackB] = useState<string | null>(null);

  const ropeOffset = useSharedValue(0);
  const tugBounce = useSharedValue(1);

  const winner = ropePos <= -WIN_THRESHOLD ? 'A' : ropePos >= WIN_THRESHOLD ? 'B' : null;
  const qA = teamAQuestions[qIdxA % teamAQuestions.length];
  const qB = teamBQuestions[qIdxB % teamBQuestions.length];

  useEffect(() => {
    if (winner) return;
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
  }, [winner]);

  const ropeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: ropeOffset.value }, { scaleY: tugBounce.value }],
  }));

  const triggerPull = (delta: number) => {
    const next = Math.max(-WIN_THRESHOLD, Math.min(WIN_THRESHOLD, ropePos + delta));
    setRopePos(next);
    ropeOffset.value = withSpring(next, { damping: 11, stiffness: 140 });
    tugBounce.value = withSequence(withTiming(1.08, { duration: 100 }), withSpring(1));
  };

  const answerTeam = (team: 'A' | 'B', opt: string) => {
    if (winner) return;
    if (team === 'A') {
      const correct = opt.trim().toLowerCase() === qA.correct_answer.trim().toLowerCase();
      setTimerA(QUESTION_SECONDS);
      setQIdxA((i) => i + 1);
      if (correct) {
        setScoreA((s) => s + 10);
        triggerPull(-22);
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
        triggerPull(22);
        setFeedbackB('Pulled right! (+10 pts)');
      } else {
        setFeedbackB(`Wrong (${qB.correct_answer})`);
      }
    }
  };

  const resetGame = () => {
    setRopePos(0);
    ropeOffset.value = withSpring(0);
    setScoreA(20);
    setScoreB(20);
    setQIdxA(0);
    setQIdxB(0);
    setTimerA(QUESTION_SECONDS);
    setTimerB(QUESTION_SECONDS);
    setFeedbackA(null);
    setFeedbackB(null);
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
      {/* Subject Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {SUBJECTS.map((sub) => (
            <Pressable
              key={sub}
              onPress={() => {
                setSubject(sub);
                setQIdxA(0);
                setQIdxB(0);
                setTimerA(QUESTION_SECONDS);
                setTimerB(QUESTION_SECONDS);
              }}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 99,
                backgroundColor: subject === sub ? '#16A34A' : '#FFFFFF',
                borderWidth: 1,
                borderColor: subject === sub ? '#15803D' : '#CBD5E1',
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: '800', color: subject === sub ? '#FFFFFF' : '#475569' }}>
                {sub === 'ALL' ? 'All Subjects' : sub}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Animated Two-Team Tug of War Arena */}
      <View
        style={{
          backgroundColor: '#F0FDF4',
          borderRadius: 18,
          padding: 14,
          borderWidth: 1,
          borderColor: '#BBF7D0',
          marginBottom: 12,
          overflow: 'hidden',
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
          <Text style={{ fontSize: 11, fontWeight: '900', color: '#1D4ED8' }}>TEAM A ZONE</Text>
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569' }}>CENTER LINE</Text>
          <Text style={{ fontSize: 11, fontWeight: '900', color: '#DC2626' }}>TEAM B ZONE</Text>
        </View>

        <View
          style={{
            height: 86,
            backgroundColor: '#DCFCE7',
            borderRadius: 14,
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Win-zone markers & center pit */}
          <View style={{ position: 'absolute', left: '16%', width: 2, height: '100%', backgroundColor: '#93C5FD' }} />
          <View style={{ position: 'absolute', width: 3, height: '100%', backgroundColor: '#EF4444', opacity: 0.45 }} />
          <View style={{ position: 'absolute', right: '16%', width: 2, height: '100%', backgroundColor: '#FCA5A5' }} />
          <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 14, backgroundColor: '#86EFAC' }} />

          {/* Moving Rope + Both Teams */}
          <Animated.View
            style={[
              {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
              },
              ropeStyle,
            ]}
          >
            {/* Team A Pullers */}
            <View style={{ flexDirection: 'row', marginRight: -6 }}>
              <PullerCharacter color="#2563EB" dark="#1E3A8A" />
              <PullerCharacter color="#3B82F6" dark="#1E3A8A" />
            </View>

            {/* Braided Rope + Center Flag */}
            <Svg width={120} height={36} viewBox="0 0 120 36">
              <Line x1="0" y1="20" x2="120" y2="20" stroke="#B45309" strokeWidth="6" strokeLinecap="round" />
              <Line x1="0" y1="20" x2="120" y2="20" stroke="#F59E0B" strokeWidth="2" strokeDasharray="6 6" />
              <Rect x="58" y="6" width="4" height="22" rx="2" fill="#0F172A" />
              <Polygon points="62,6 78,12 62,18" fill="#EF4444" />
            </Svg>

            {/* Team B Pullers */}
            <View style={{ flexDirection: 'row', marginLeft: -6 }}>
              <PullerCharacter color="#EF4444" dark="#7F1D1D" flipped />
              <PullerCharacter color="#DC2626" dark="#7F1D1D" flipped />
            </View>
          </Animated.View>
        </View>
      </View>

      {winner ? (
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 20, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center' }}>
          <Trophy size={36} color={winner === 'A' ? '#2563EB' : '#DC2626'} />
          <Text style={{ fontSize: 20, fontWeight: '900', color: '#0F172A', marginTop: 8 }}>
            Team {winner} Wins the Tug of War!
          </Text>
          <Text style={{ fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 14 }}>
            Final Score — Team A: {scoreA} • Team B: {scoreB}
          </Text>
          <Pressable
            onPress={resetGame}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#2563EB', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12 }}
          >
            <RotateCcw size={16} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Play Again</Text>
          </Pressable>
        </View>
      ) : (
        /* Split-Screen Team A (Left) vs Team B (Right) */
        <View style={{ flexDirection: 'row', gap: 10 }}>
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
      )}
    </GameShell>
  );
}
