import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';
import { Clock, Flame, RotateCcw, Shield, Swords } from 'lucide-react-native';
import { GameShell } from '@/games/GameShell';
import { gradeToTier } from '@/api/fixtures';
import { getSyllabusDeck, SyllabusSubject } from '@/data/cbseQuestionBank';
import { useAuthStore } from '@/store/useAuthStore';
import { realtimeMock } from '@/api/realtimeMock';

const MAX_HP = 100;
const QUESTION_SECONDS = 15;

function CastleSvg({
  hp,
  primary,
  dark,
  roof,
  flipped = false,
}: {
  hp: number;
  primary: string;
  dark: string;
  roof: string;
  flipped?: boolean;
}) {
  const damaged = hp <= 75;
  const heavy = hp <= 40;
  const destroyed = hp <= 0;

  return (
    <Svg
      width={112}
      height={104}
      viewBox="0 0 120 110"
      style={flipped ? { transform: [{ scaleX: -1 }] } : undefined}
    >
      <Rect x="6" y="98" width="108" height="8" rx="4" fill="#94A3B8" opacity={0.35} />
      <Rect x="22" y="42" width="76" height="58" rx="3" fill={primary} stroke={dark} strokeWidth="2" />
      <Rect x="10" y="28" width="24" height="72" rx="2" fill={primary} stroke={dark} strokeWidth="2" />
      <Polygon points="8,28 22,8 36,28" fill={roof} stroke={dark} strokeWidth="1.5" />

      {!destroyed ? (
        <>
          <Rect
            x="86"
            y={heavy ? 44 : 28}
            width="24"
            height={heavy ? 56 : 72}
            rx="2"
            fill={primary}
            stroke={dark}
            strokeWidth="2"
          />
          {!heavy && <Polygon points="84,28 98,8 112,28" fill={roof} stroke={dark} strokeWidth="1.5" />}
        </>
      ) : (
        <Polygon points="86,100 92,74 104,82 110,100" fill={dark} opacity={0.7} />
      )}

      <Rect x="38" y="34" width="10" height="10" fill={primary} stroke={dark} strokeWidth="1.5" />
      {!damaged && <Rect x="55" y="34" width="10" height="10" fill={primary} stroke={dark} strokeWidth="1.5" />}
      <Rect x="72" y="34" width="10" height="10" fill={primary} stroke={dark} strokeWidth="1.5" />

      <Path d="M48 100 L48 72 Q60 60 72 72 L72 100 Z" fill="#334155" stroke={dark} strokeWidth="2" />
      <Rect x="18" y="44" width="8" height="12" rx="4" fill="#FEF08A" />
      {!heavy && <Rect x="94" y="44" width="8" height="12" rx="4" fill="#FEF08A" />}

      {!destroyed && (
        <>
          <Line x1="60" y1="42" x2="60" y2="16" stroke="#475569" strokeWidth="2" />
          <Polygon points="60,16 78,22 60,28" fill={roof} />
        </>
      )}

      <Rect x="82" y="82" width="26" height="9" rx="4" fill="#1E293B" />
      <Circle cx="86" cy="91" r="6" fill="#475569" stroke="#0F172A" strokeWidth="1.5" />

      {damaged && <Path d="M42 52 L50 62 L44 70" stroke="#1E293B" strokeWidth="2" fill="none" />}
      {heavy && (
        <>
          <Path d="M68 48 L60 58 L67 66" stroke="#1E293B" strokeWidth="2.5" fill="none" />
          <Circle cx="60" cy="56" r="10" fill="#0F172A" opacity={0.35} />
        </>
      )}
      {destroyed && (
        <>
          <Circle cx="40" cy="70" r="14" fill="#1E293B" opacity={0.55} />
          <Circle cx="75" cy="78" r="12" fill="#EF4444" opacity={0.45} />
        </>
      )}
    </Svg>
  );
}

const SUBJECTS: SyllabusSubject[] = ['ALL', 'Mathematics', 'Science', 'English', 'Social Studies'];

export default function CastleConquerorScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const session = useAuthStore((s) => s.session);
  const tier = gradeToTier(session?.class_grade ?? 6);
  const [subject, setSubject] = useState<SyllabusSubject>('ALL');

  const deck = useMemo(() => getSyllabusDeck(tier, subject), [tier, subject]);
  const teamAQuestions = useMemo(() => deck.filter((_, i) => i % 2 === 0), [deck]);
  const teamBQuestions = useMemo(() => deck.filter((_, i) => i % 2 === 1), [deck]);

  const [hpA, setHpA] = useState(MAX_HP);
  const [hpB, setHpB] = useState(MAX_HP);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [qIdxA, setQIdxA] = useState(0);
  const [qIdxB, setQIdxB] = useState(0);
  const [timerA, setTimerA] = useState(QUESTION_SECONDS);
  const [timerB, setTimerB] = useState(QUESTION_SECONDS);
  const [isFiring, setIsFiring] = useState(false);
  const [lastShotSide, setLastShotSide] = useState<'A' | 'B'>('A');
  const [feedbackA, setFeedbackA] = useState<string | null>(null);
  const [feedbackB, setFeedbackB] = useState<string | null>(null);
  const [arenaWidth, setArenaWidth] = useState(340);
  const shotTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ballX = useSharedValue(0);
  const ballY = useSharedValue(0);
  const ballOpacity = useSharedValue(0);
  const ballScale = useSharedValue(1);
  const explosionScale = useSharedValue(0);
  const explosionOpacity = useSharedValue(0);
  const explosionX = useSharedValue(0);
  const shakeA = useSharedValue(0);
  const shakeB = useSharedValue(0);
  const recoilA = useSharedValue(0);
  const recoilB = useSharedValue(0);

  const matchOver = hpA <= 0 || hpB <= 0;
  const qA = teamAQuestions[qIdxA % teamAQuestions.length];
  const qB = teamBQuestions[qIdxB % teamBQuestions.length];

  // Independent 1-second countdown timers for Team A & Team B
  useEffect(() => {
    if (matchOver) return;
    const interval = setInterval(() => {
      setTimerA((prev) => {
        if (prev <= 1) {
          setQIdxA((i) => i + 1);
          setFeedbackA('Time up! Next question.');
          return QUESTION_SECONDS;
        }
        return prev - 1;
      });
      setTimerB((prev) => {
        if (prev <= 1) {
          setQIdxB((i) => i + 1);
          setFeedbackB('Time up! Next question.');
          return QUESTION_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [matchOver]);

  useEffect(() => {
    return () => {
      if (shotTimerRef.current) clearTimeout(shotTimerRef.current);
    };
  }, []);

  const ballStyle = useAnimatedStyle(() => ({
    opacity: ballOpacity.value,
    transform: [{ translateX: ballX.value }, { translateY: ballY.value }, { scale: ballScale.value }],
  }));
  const explosionStyle = useAnimatedStyle(() => ({
    opacity: explosionOpacity.value,
    transform: [{ translateX: explosionX.value }, { scale: explosionScale.value }],
  }));
  const castleAStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeA.value + recoilA.value }],
  }));
  const castleBStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeB.value + recoilB.value }],
  }));

  const fireCannon = (attacker: 'A' | 'B', damage: number) => {
    setIsFiring(true);
    setLastShotSide(attacker);

    const startX = attacker === 'A' ? 76 : Math.max(200, arenaWidth - 96);
    const endX = attacker === 'A' ? Math.max(200, arenaWidth - 82) : 64;
    const midX = (startX + endX) / 2;

    if (attacker === 'A') {
      recoilA.value = withSequence(withTiming(-8, { duration: 80 }), withSpring(0));
    } else {
      recoilB.value = withSequence(withTiming(8, { duration: 80 }), withSpring(0));
    }

    ballX.value = startX;
    ballY.value = 60;
    ballOpacity.value = 1;
    ballScale.value = 1;

    ballX.value = withSequence(
      withTiming(midX, { duration: 300, easing: Easing.linear }),
      withTiming(endX, { duration: 300, easing: Easing.linear })
    );
    ballY.value = withSequence(
      withTiming(-16, { duration: 300, easing: Easing.out(Easing.quad) }),
      withTiming(54, { duration: 300, easing: Easing.in(Easing.quad) })
    );
    ballScale.value = withSequence(withTiming(1.35, { duration: 300 }), withTiming(1, { duration: 300 }));

    if (shotTimerRef.current) clearTimeout(shotTimerRef.current);
    shotTimerRef.current = setTimeout(() => {
      ballOpacity.value = 0;
      explosionX.value = endX - 24;
      explosionScale.value = 0.3;
      explosionOpacity.value = 1;
      explosionScale.value = withTiming(2.1, { duration: 320, easing: Easing.out(Easing.cubic) });
      explosionOpacity.value = withTiming(0, { duration: 360 });

      if (attacker === 'A') {
        shakeB.value = withSequence(
          withTiming(10, { duration: 50 }),
          withTiming(-10, { duration: 50 }),
          withTiming(6, { duration: 50 }),
          withTiming(0, { duration: 50 })
        );
        setHpB((prev) => Math.max(0, prev - damage));
        setScoreA((s) => s + damage);
        if (params.syncMode === 'LIVE') {
          realtimeMock.pushScore(params.sessionId || 'demo_live_room', 'A', damage, 'Team A cannon hit!');
        }
      } else {
        shakeA.value = withSequence(
          withTiming(-10, { duration: 50 }),
          withTiming(10, { duration: 50 }),
          withTiming(-6, { duration: 50 }),
          withTiming(0, { duration: 50 })
        );
        setHpA((prev) => Math.max(0, prev - damage));
        setScoreB((s) => s + damage);
        if (params.syncMode === 'LIVE') {
          realtimeMock.pushScore(params.sessionId || 'demo_live_room', 'B', damage, 'Team B cannon hit!');
        }
      }
      setIsFiring(false);
    }, 600);
  };

  const handleTeamAnswer = (team: 'A' | 'B', opt: string) => {
    if (matchOver) return;
    if (team === 'A') {
      const correct = opt.trim().toLowerCase() === qA.correct_answer.trim().toLowerCase();
      setTimerA(QUESTION_SECONDS); // Reset timer for next question
      setQIdxA((i) => i + 1);
      if (correct) {
        if (!isFiring) fireCannon('A', 20);
        else {
          setHpB((p) => Math.max(0, p - 20));
          setScoreA((s) => s + 20);
        }
        setFeedbackA('Direct Hit! -20 HP');
      } else {
        setFeedbackA(`Missed (${qA.correct_answer})`);
      }
    } else {
      const correct = opt.trim().toLowerCase() === qB.correct_answer.trim().toLowerCase();
      setTimerB(QUESTION_SECONDS); // Reset timer for next question
      setQIdxB((i) => i + 1);
      if (correct) {
        if (!isFiring) fireCannon('B', 20);
        else {
          setHpA((p) => Math.max(0, p - 20));
          setScoreB((s) => s + 20);
        }
        setFeedbackB('Direct Hit! -20 HP');
      } else {
        setFeedbackB(`Missed (${qB.correct_answer})`);
      }
    }
  };

  const resetBattle = () => {
    setHpA(MAX_HP);
    setHpB(MAX_HP);
    setScoreA(0);
    setScoreB(0);
    setQIdxA(0);
    setQIdxB(0);
    setTimerA(QUESTION_SECONDS);
    setTimerB(QUESTION_SECONDS);
    setFeedbackA(null);
    setFeedbackB(null);
  };

  return (
    <GameShell
      title="Castle Conqueror"
      sessionId={params.sessionId}
      syncMode={params.syncMode}
      format={params.format}
      scoreA={scoreA}
      scoreB={scoreB}
      labelA="Team A Castle"
      labelB="Team B Castle"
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
                backgroundColor: subject === sub ? '#2563EB' : '#FFFFFF',
                borderWidth: 1,
                borderColor: subject === sub ? '#1D4ED8' : '#CBD5E1',
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: '800', color: subject === sub ? '#FFFFFF' : '#475569' }}>
                {sub === 'ALL' ? 'All Subjects' : sub}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Two-Castle Siege Battlefield */}
      <View
        onLayout={(e) => setArenaWidth(e.nativeEvent.layout.width)}
        style={{
          backgroundColor: '#E0F2FE',
          borderRadius: 18,
          padding: 12,
          borderWidth: 1,
          borderColor: '#BAE6FD',
          marginBottom: 12,
          overflow: 'hidden',
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#1D4ED8' }}>TEAM A CASTLE</Text>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#1E293B' }}>{hpA}/{MAX_HP} HP</Text>
            </View>
            <View style={{ height: 8, borderRadius: 99, backgroundColor: '#CBD5E1', overflow: 'hidden' }}>
              <View style={{ width: `${hpA}%`, height: '100%', backgroundColor: hpA > 40 ? '#2563EB' : '#F59E0B' }} />
            </View>
          </View>

          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#DC2626' }}>TEAM B CASTLE</Text>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#1E293B' }}>{hpB}/{MAX_HP} HP</Text>
            </View>
            <View style={{ height: 8, borderRadius: 99, backgroundColor: '#CBD5E1', overflow: 'hidden' }}>
              <View style={{ width: `${hpB}%`, height: '100%', backgroundColor: hpB > 40 ? '#DC2626' : '#F59E0B' }} />
            </View>
          </View>
        </View>

        <View
          style={{
            height: 122,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            position: 'relative',
            paddingBottom: 6,
          }}
        >
          <View style={{ position: 'absolute', left: -12, right: -12, bottom: 0, height: 16, backgroundColor: '#86EFAC' }} />

          <Animated.View style={castleAStyle}>
            <CastleSvg hp={hpA} primary="#60A5FA" dark="#1D4ED8" roof="#2563EB" />
          </Animated.View>

          <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <Swords size={22} color="#475569" />
            <Text style={{ fontSize: 10, fontWeight: '800', color: '#475569', marginTop: 2 }}>SPLIT BATTLE</Text>
          </View>

          <Animated.View style={castleBStyle}>
            <CastleSvg hp={hpB} primary="#F87171" dark="#B91C1C" roof="#DC2626" flipped />
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: 0,
                left: 0,
                width: 24,
                height: 24,
                borderRadius: 12,
                backgroundColor: '#0F172A',
                borderWidth: 2,
                borderColor: lastShotSide === 'A' ? '#FBBF24' : '#EF4444',
                alignItems: 'center',
                justifyContent: 'center',
              },
              ballStyle,
            ]}
          >
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#F97316' }} />
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: 34,
                left: 0,
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: '#FB923C',
                borderWidth: 4,
                borderColor: '#FACC15',
                alignItems: 'center',
                justifyContent: 'center',
              },
              explosionStyle,
            ]}
          >
            <Flame size={26} color="#FEF08A" />
          </Animated.View>
        </View>
      </View>

      {matchOver ? (
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 18,
            padding: 20,
            borderWidth: 1,
            borderColor: '#E2E8F0',
            alignItems: 'center',
          }}
        >
          <Shield size={34} color={hpB <= 0 ? '#2563EB' : '#DC2626'} />
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#0F172A', marginTop: 8 }}>
            {hpB <= 0 ? 'Team A Wins the Siege!' : 'Team B Wins the Siege!'}
          </Text>
          <Text style={{ fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 14 }}>
            Final Score — Team A: {scoreA} • Team B: {scoreB}
          </Text>
          <Pressable
            onPress={resetBattle}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              backgroundColor: '#2563EB',
              paddingHorizontal: 18,
              paddingVertical: 12,
              borderRadius: 12,
            }}
          >
            <RotateCcw size={16} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Play Siege Again</Text>
          </Pressable>
        </View>
      ) : (
        /* Split-Screen Questions: Team A (Left) vs Team B (Right) */
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {/* LEFT: TEAM A */}
          <View
            style={{
              flex: 1,
              backgroundColor: '#FFFFFF',
              borderRadius: 16,
              padding: 12,
              borderWidth: 1.5,
              borderColor: '#93C5FD',
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <Text style={{ fontSize: 11, fontWeight: '900', color: '#1D4ED8' }}>TEAM A (Q{qIdxA + 1})</Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  backgroundColor: timerA <= 5 ? '#FEE2E2' : '#EFF6FF',
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 99,
                }}
              >
                <Clock size={12} color={timerA <= 5 ? '#DC2626' : '#1D4ED8'} />
                <Text style={{ fontSize: 11, fontWeight: '800', color: timerA <= 5 ? '#DC2626' : '#1D4ED8' }}>
                  {timerA}s
                </Text>
              </View>
            </View>
            <View style={{ height: 4, borderRadius: 99, backgroundColor: '#E2E8F0', overflow: 'hidden', marginBottom: 8 }}>
              <View
                style={{
                  width: `${(timerA / QUESTION_SECONDS) * 100}%`,
                  height: '100%',
                  backgroundColor: timerA <= 5 ? '#EF4444' : '#2563EB',
                }}
              />
            </View>

            <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8, minHeight: 48 }}>
              {qA.prompt}
            </Text>
            <View style={{ gap: 6 }}>
              {qA.options.map((opt) => (
                <Pressable
                  key={`A-${opt}`}
                  onPress={() => handleTeamAnswer('A', opt)}
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    backgroundColor: '#EFF6FF',
                    borderWidth: 1,
                    borderColor: '#BFDBFE',
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#1E3A8A' }}>{opt}</Text>
                </Pressable>
              ))}
            </View>
            {feedbackA && (
              <Text style={{ marginTop: 8, fontSize: 11, fontWeight: '800', color: feedbackA.startsWith('Direct') ? '#16A34A' : '#DC2626' }}>
                {feedbackA}
              </Text>
            )}
          </View>

          {/* RIGHT: TEAM B */}
          <View
            style={{
              flex: 1,
              backgroundColor: '#FFFFFF',
              borderRadius: 16,
              padding: 12,
              borderWidth: 1.5,
              borderColor: '#FCA5A5',
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <Text style={{ fontSize: 11, fontWeight: '900', color: '#DC2626' }}>TEAM B (Q{qIdxB + 1})</Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  backgroundColor: timerB <= 5 ? '#FEE2E2' : '#FEF2F2',
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 99,
                }}
              >
                <Clock size={12} color="#DC2626" />
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#DC2626' }}>{timerB}s</Text>
              </View>
            </View>
            <View style={{ height: 4, borderRadius: 99, backgroundColor: '#E2E8F0', overflow: 'hidden', marginBottom: 8 }}>
              <View
                style={{
                  width: `${(timerB / QUESTION_SECONDS) * 100}%`,
                  height: '100%',
                  backgroundColor: timerB <= 5 ? '#B91C1C' : '#EF4444',
                }}
              />
            </View>

            <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 8, minHeight: 48 }}>
              {qB.prompt}
            </Text>
            <View style={{ gap: 6 }}>
              {qB.options.map((opt) => (
                <Pressable
                  key={`B-${opt}`}
                  onPress={() => handleTeamAnswer('B', opt)}
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    backgroundColor: '#FEF2F2',
                    borderWidth: 1,
                    borderColor: '#FECACA',
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#7F1D1D' }}>{opt}</Text>
                </Pressable>
              ))}
            </View>
            {feedbackB && (
              <Text style={{ marginTop: 8, fontSize: 11, fontWeight: '800', color: feedbackB.startsWith('Direct') ? '#16A34A' : '#DC2626' }}>
                {feedbackB}
              </Text>
            )}
          </View>
        </View>
      )}
    </GameShell>
  );
}
