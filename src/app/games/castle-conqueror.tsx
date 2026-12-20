import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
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
import { Flame, RotateCcw, Shield, Swords } from 'lucide-react-native';
import { GameShell } from '@/games/GameShell';
import { INITIAL_QUESTIONS } from '@/api/fixtures';
import { realtimeMock } from '@/api/realtimeMock';

const MAX_HP = 100;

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
      width={118}
      height={110}
      viewBox="0 0 120 110"
      style={flipped ? { transform: [{ scaleX: -1 }] } : undefined}
    >
      {/* Ground shadow */}
      <Rect x="6" y="98" width="108" height="8" rx="4" fill="#94A3B8" opacity={0.35} />

      {/* Main keep wall */}
      <Rect x="22" y="42" width="76" height="58" rx="3" fill={primary} stroke={dark} strokeWidth="2" />

      {/* Left tower */}
      <Rect x="10" y="28" width="24" height="72" rx="2" fill={primary} stroke={dark} strokeWidth="2" />
      <Polygon points="8,28 22,8 36,28" fill={roof} stroke={dark} strokeWidth="1.5" />

      {/* Right tower (crumbles when heavy damage) */}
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

      {/* Battlements */}
      <Rect x="38" y="34" width="10" height="10" fill={primary} stroke={dark} strokeWidth="1.5" />
      {!damaged && <Rect x="55" y="34" width="10" height="10" fill={primary} stroke={dark} strokeWidth="1.5" />}
      <Rect x="72" y="34" width="10" height="10" fill={primary} stroke={dark} strokeWidth="1.5" />

      {/* Castle Gate */}
      <Path d="M48 100 L48 72 Q60 60 72 72 L72 100 Z" fill="#334155" stroke={dark} strokeWidth="2" />

      {/* Windows */}
      <Rect x="18" y="44" width="8" height="12" rx="4" fill="#FEF08A" />
      {!heavy && <Rect x="94" y="44" width="8" height="12" rx="4" fill="#FEF08A" />}

      {/* Flag */}
      {!destroyed && (
        <>
          <Line x1="60" y1="42" x2="60" y2="16" stroke="#475569" strokeWidth="2" />
          <Polygon points="60,16 78,22 60,28" fill={roof} />
        </>
      )}

      {/* Cannon mounted on front */}
      <Rect x="82" y="82" width="26" height="9" rx="4" fill="#1E293B" />
      <Circle cx="86" cy="91" r="6" fill="#475569" stroke="#0F172A" strokeWidth="1.5" />

      {/* Damage cracks & scorch marks */}
      {damaged && (
        <Path d="M42 52 L50 62 L44 70" stroke="#1E293B" strokeWidth="2" fill="none" />
      )}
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

export default function CastleConquerorScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const [hpA, setHpA] = useState(MAX_HP);
  const [hpB, setHpB] = useState(MAX_HP);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [isFiring, setIsFiring] = useState(false);
  const [lastShotSide, setLastShotSide] = useState<'A' | 'B'>('A');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [arenaWidth, setArenaWidth] = useState(320);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reanimated shared values for parabolic cannonball, explosion, and castle shake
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

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const q = INITIAL_QUESTIONS[qIdx % INITIAL_QUESTIONS.length];
  const matchOver = hpA <= 0 || hpB <= 0;

  const ballStyle = useAnimatedStyle(() => ({
    opacity: ballOpacity.value,
    transform: [
      { translateX: ballX.value },
      { translateY: ballY.value },
      { scale: ballScale.value },
    ],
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

    // Cannon recoil
    if (attacker === 'A') {
      recoilA.value = withSequence(withTiming(-8, { duration: 80 }), withSpring(0));
    } else {
      recoilB.value = withSequence(withTiming(8, { duration: 80 }), withSpring(0));
    }

    // Parabolic bomb flight
    ballX.value = startX;
    ballY.value = 62;
    ballOpacity.value = 1;
    ballScale.value = 1;

    ballX.value = withSequence(
      withTiming(midX, { duration: 320, easing: Easing.linear }),
      withTiming(endX, { duration: 320, easing: Easing.linear })
    );
    ballY.value = withSequence(
      withTiming(-16, { duration: 320, easing: Easing.out(Easing.quad) }),
      withTiming(56, { duration: 320, easing: Easing.in(Easing.quad) })
    );
    ballScale.value = withSequence(
      withTiming(1.35, { duration: 320 }),
      withTiming(1.0, { duration: 320 })
    );

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      ballOpacity.value = 0;

      // Explosion burst at target castle
      explosionX.value = endX - 24;
      explosionScale.value = 0.3;
      explosionOpacity.value = 1;
      explosionScale.value = withTiming(2.1, { duration: 340, easing: Easing.out(Easing.cubic) });
      explosionOpacity.value = withTiming(0, { duration: 380 });

      // Target castle shake + HP drop
      if (attacker === 'A') {
        shakeB.value = withSequence(
          withTiming(10, { duration: 55 }),
          withTiming(-10, { duration: 55 }),
          withTiming(7, { duration: 55 }),
          withTiming(-7, { duration: 55 }),
          withTiming(0, { duration: 55 })
        );
        setHpB((prev) => Math.max(0, prev - damage));
        setScoreA((s) => s + damage);
        if (params.syncMode === 'LIVE') {
          realtimeMock.pushScore(params.sessionId || 'demo_live_room', 'A', damage, 'Direct cannon hit on Rival Castle!');
        }
      } else {
        shakeA.value = withSequence(
          withTiming(-10, { duration: 55 }),
          withTiming(10, { duration: 55 }),
          withTiming(-7, { duration: 55 }),
          withTiming(7, { duration: 55 }),
          withTiming(0, { duration: 55 })
        );
        setHpA((prev) => Math.max(0, prev - damage));
        setScoreB((s) => s + damage);
        if (params.syncMode === 'LIVE') {
          realtimeMock.pushScore(params.sessionId || 'demo_live_room', 'B', damage, 'Rival cannon hit Your Castle!');
        }
      }

      setIsFiring(false);
    }, 640);
  };

  const handleAnswer = (opt: string) => {
    if (isFiring || matchOver) return;
    const correct = opt.trim().toLowerCase() === q.correct_answer.trim().toLowerCase();
    if (correct) {
      fireCannon('A', 20);
      setFeedback('Direct Hit! Cannonball blasted Rival Castle (-20 HP)');
    } else {
      fireCannon('B', 15);
      setFeedback(`Missed! Answer was "${q.correct_answer}". Rival fired back (-15 HP)`);
    }
    setQIdx((i) => i + 1);
  };

  const resetBattle = () => {
    setHpA(MAX_HP);
    setHpB(MAX_HP);
    setScoreA(0);
    setScoreB(0);
    setFeedback(null);
    setQIdx(0);
  };

  return (
    <GameShell
      title="Castle Conqueror"
      sessionId={params.sessionId}
      syncMode={params.syncMode}
      format={params.format}
      scoreA={scoreA}
      scoreB={scoreB}
      labelA="Your Castle"
      labelB="Rival Castle"
    >
      {/* Two-Castle Siege Battlefield */}
      <View
        onLayout={(e) => setArenaWidth(e.nativeEvent.layout.width)}
        style={{
          backgroundColor: '#E0F2FE',
          borderRadius: 18,
          padding: 14,
          borderWidth: 1,
          borderColor: '#BAE6FD',
          marginBottom: 14,
          overflow: 'hidden',
        }}
      >
        {/* HP Bars */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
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
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#DC2626' }}>RIVAL CASTLE</Text>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#1E293B' }}>{hpB}/{MAX_HP} HP</Text>
            </View>
            <View style={{ height: 8, borderRadius: 99, backgroundColor: '#CBD5E1', overflow: 'hidden' }}>
              <View style={{ width: `${hpB}%`, height: '100%', backgroundColor: hpB > 40 ? '#DC2626' : '#F59E0B' }} />
            </View>
          </View>
        </View>

        {/* Battlefield Stage */}
        <View
          style={{
            height: 132,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            position: 'relative',
            paddingBottom: 6,
          }}
        >
          {/* Grass strip */}
          <View
            style={{
              position: 'absolute',
              left: -14,
              right: -14,
              bottom: 0,
              height: 18,
              backgroundColor: '#86EFAC',
            }}
          />

          <Animated.View style={castleAStyle}>
            <CastleSvg hp={hpA} primary="#60A5FA" dark="#1D4ED8" roof="#2563EB" />
          </Animated.View>

          <View style={{ alignItems: 'center', marginBottom: 34 }}>
            <Swords size={22} color="#475569" />
            <Text style={{ fontSize: 10, fontWeight: '800', color: '#475569', marginTop: 2 }}>
              ROUND {qIdx + 1}
            </Text>
          </View>

          <Animated.View style={castleBStyle}>
            <CastleSvg hp={hpB} primary="#F87171" dark="#B91C1C" roof="#DC2626" flipped />
          </Animated.View>

          {/* Flying Cannonball / Bomb */}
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

          {/* Impact Explosion */}
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: 38,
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

      {/* Match Over or Challenge Card */}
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
          <Shield size={34} color={hpB <= 0 ? '#16A34A' : '#DC2626'} />
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#0F172A', marginTop: 8 }}>
            {hpB <= 0 ? 'Victory! Rival Castle Destroyed!' : 'Defeat! Your Castle Fell!'}
          </Text>
          <Text style={{ fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 14 }}>
            Final Score — Your Team: {scoreA} • Rival: {scoreB}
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
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#E2E8F0' }}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#7C3AED' }}>
            SIEGE QUESTION • {q.subject} • {q.topic_taught}
          </Text>
          <Text style={{ fontSize: 16, fontWeight: '800', color: '#0F172A', marginVertical: 10 }}>{q.prompt}</Text>
          <View style={{ gap: 8 }}>
            {q.options.map((opt) => (
              <Pressable
                key={opt}
                disabled={isFiring}
                onPress={() => handleAnswer(opt)}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  backgroundColor: isFiring ? '#E2E8F0' : '#F8FAFC',
                  borderWidth: 1,
                  borderColor: '#CBD5E1',
                }}
              >
                <Text style={{ fontWeight: '700', color: '#0F172A' }}>{opt}</Text>
              </Pressable>
            ))}
          </View>
          {feedback && (
            <Text
              style={{
                marginTop: 10,
                fontWeight: '700',
                color: feedback.startsWith('Direct Hit') ? '#16A34A' : '#DC2626',
              }}
            >
              {feedback}
            </Text>
          )}
        </View>
      )}
    </GameShell>
  );
}
