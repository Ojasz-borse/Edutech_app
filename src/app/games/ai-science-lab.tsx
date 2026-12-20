import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';
import { Beaker, FlaskConical, ShieldCheck, Sparkles } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { ApiError } from '@/api/contracts';
import { useAuthStore } from '@/store/useAuthStore';
import { GameShell } from '@/games/GameShell';
import { AppButton, ErrorBanner, StatusPill } from '@/components/ui';

type ReagentKey = 'ACID' | 'BASE' | 'CATALYST';

const REAGENTS: { key: ReagentKey; label: string; formula: string; color: string }[] = [
  { key: 'ACID', label: 'Acid Tube', formula: 'HCl', color: '#F97316' },
  { key: 'BASE', label: 'Base Tube', formula: 'NaOH', color: '#8B5CF6' },
  { key: 'CATALYST', label: 'Catalyst', formula: 'MnO₂', color: '#10B981' },
];

function getLiquidColor(ph: number) {
  if (ph <= 4) return '#EF4444'; // Strong acid: red-orange
  if (ph <= 6) return '#F59E0B'; // Weak acid: amber
  if (ph <= 8) return '#14B8A6'; // Neutral: teal/emerald
  if (ph <= 11) return '#3B82F6'; // Weak base: blue
  return '#8B5CF6'; // Strong base: violet
}

export default function AIScienceLabScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const session = useAuthStore((s) => s.session);

  const [tempC, setTempC] = useState(45);
  const [ph, setPh] = useState(4);
  const [catalyst, setCatalyst] = useState(true);
  const [activeReagent, setActiveReagent] = useState<ReagentKey>('ACID');
  const [isPouring, setIsPouring] = useState(false);
  const [fillLevel, setFillLevel] = useState(48); // % height in main beaker
  const [reactionLog, setReactionLog] = useState('Ready: Select a test tube to pour & observe!');
  const [question, setQuestion] = useState('Why does reaction rate rise at 45°C?');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [quota, setQuota] = useState(25);
  const [scoreA, setScoreA] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pourTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reactionRate = Math.min(
    100,
    Math.round((tempC / 100) * 50 + (7 - Math.abs(ph - 7)) * 4 + (catalyst ? 25 : 0))
  );
  const liquidColor = getLiquidColor(ph);
  const selectedReagentObj = REAGENTS.find((r) => r.key === activeReagent) || REAGENTS[0];

  // Shared values for pouring test tube, liquid stream, beaker fill, bubbles, and steam
  const tubeRotate = useSharedValue(0);
  const tubeTranslateX = useSharedValue(0);
  const tubeTranslateY = useSharedValue(0);
  const streamHeight = useSharedValue(0);
  const streamOpacity = useSharedValue(0);
  const liquidHeightPct = useSharedValue(48);
  const flaskPulse = useSharedValue(1);

  const bubble1Y = useSharedValue(0);
  const bubble2Y = useSharedValue(0);
  const bubble3Y = useSharedValue(0);
  const steamY = useSharedValue(0);
  const steamOpacity = useSharedValue(0.2);

  useEffect(() => {
    const duration = Math.max(550, 2200 - reactionRate * 15);
    bubble1Y.value = withRepeat(
      withTiming(-65, { duration, easing: Easing.out(Easing.quad) }),
      -1,
      false
    );
    bubble2Y.value = withRepeat(
      withTiming(-75, { duration: Math.round(duration * 0.85), easing: Easing.out(Easing.quad) }),
      -1,
      false
    );
    bubble3Y.value = withRepeat(
      withTiming(-58, { duration: Math.round(duration * 1.15), easing: Easing.out(Easing.quad) }),
      -1,
      false
    );
    steamY.value = withRepeat(
      withTiming(-28, { duration: Math.max(900, duration), easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    steamOpacity.value = withRepeat(
      withTiming(reactionRate > 50 ? 0.75 : 0.25, { duration: 900 }),
      -1,
      true
    );
  }, [reactionRate]);

  useEffect(() => {
    liquidHeightPct.value = withSpring(fillLevel, { damping: 14 });
  }, [fillLevel]);

  useEffect(() => {
    return () => {
      if (pourTimerRef.current) clearTimeout(pourTimerRef.current);
    };
  }, []);

  const pourTubeStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tubeTranslateX.value },
      { translateY: tubeTranslateY.value },
      { rotate: `${tubeRotate.value}deg` },
    ],
  }));

  const streamStyle = useAnimatedStyle(() => ({
    height: streamHeight.value,
    opacity: streamOpacity.value,
  }));

  const liquidStyle = useAnimatedStyle(() => ({
    height: `${liquidHeightPct.value}%`,
  }));

  const flaskStyle = useAnimatedStyle(() => ({
    transform: [{ scale: flaskPulse.value }],
  }));

  const b1Style = useAnimatedStyle(() => ({ transform: [{ translateY: bubble1Y.value }] }));
  const b2Style = useAnimatedStyle(() => ({ transform: [{ translateY: bubble2Y.value }] }));
  const b3Style = useAnimatedStyle(() => ({ transform: [{ translateY: bubble3Y.value }] }));
  const steamStyle = useAnimatedStyle(() => ({
    opacity: steamOpacity.value,
    transform: [{ translateY: steamY.value }],
  }));

  const pourReagent = (reagent: ReagentKey) => {
    if (isPouring) return;
    setActiveReagent(reagent);
    setIsPouring(true);

    // Move & tilt the pouring test tube over the central beaker
    tubeTranslateX.value = withTiming(18, { duration: 280 });
    tubeTranslateY.value = withTiming(-10, { duration: 280 });
    tubeRotate.value = withTiming(52, { duration: 300 });

    if (pourTimerRef.current) clearTimeout(pourTimerRef.current);
    pourTimerRef.current = setTimeout(() => {
      // Liquid stream pours down into the beaker
      streamOpacity.value = 1;
      streamHeight.value = withSequence(
        withTiming(78, { duration: 240 }),
        withTiming(78, { duration: 420 }),
        withTiming(0, { duration: 200 })
      );

      // Update chemistry parameters & beaker fill level
      if (reagent === 'ACID') {
        setPh((p) => Math.max(1, p - 2));
        setReactionLog('Poured HCl (Acid) -> Solution shifted acidic & effervescence increased!');
      } else if (reagent === 'BASE') {
        setPh((p) => Math.min(14, p + 2));
        setReactionLog('Poured NaOH (Base) -> Neutralization heat released!');
      } else {
        setCatalyst(true);
        setTempC((t) => Math.min(100, t + 10));
        setReactionLog('Added MnO₂ Catalyst -> Activation energy lowered, rapid bubbling!');
      }

      setFillLevel((lvl) => (lvl >= 84 ? 42 : lvl + 12));
      setScoreA((s) => s + 5);
      flaskPulse.value = withSequence(withTiming(1.06, { duration: 160 }), withSpring(1));

      setTimeout(() => {
        streamOpacity.value = 0;
        tubeRotate.value = withSpring(0);
        tubeTranslateX.value = withSpring(0);
        tubeTranslateY.value = withSpring(0);
        setIsPouring(false);
      }, 720);
    }, 300);
  };

  const runAssistant = async () => {
    if (!session) return;
    setError(null);
    try {
      setLoading(true);
      const res = await mockClient.runAIScienceLab({
        school_id: session.school_id,
        experiment_id: 'acid_catalysis_v1',
        parameters: { temperature_c: tempC, ph, catalyst: catalyst ? 'MnO2' : 'None', rate_pct: reactionRate },
        student_question: question,
      });
      setAiResponse(res.ai_response);
      setQuota(res.remaining_quota);
      setScoreA((s) => s + 15);
    } catch (e) {
      const err = e as ApiError;
      setError(err.message ?? 'Science Lab Assistant error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GameShell
      title="AI Science Lab (8th–10th)"
      sessionId={params.sessionId}
      syncMode={params.syncMode}
      format={params.format}
      scoreA={scoreA}
      scoreB={0}
      labelA="Lab Score"
      labelB="Control"
    >
      {/* Animated Chemistry Bench */}
      <View
        style={{
          backgroundColor: '#0F172A',
          borderRadius: 16,
          padding: 16,
          borderWidth: 1,
          borderColor: '#334155',
          marginBottom: 14,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <FlaskConical size={20} color="#38BDF8" />
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#F8FAFC' }}>
              Virtual Chemistry Bench
            </Text>
          </View>
          <StatusPill label={`Quota ${quota}/hr`} tone="primary" />
        </View>

        {/* Visual Reaction Stage */}
        <View
          style={{
            backgroundColor: '#1E293B',
            borderRadius: 14,
            padding: 14,
            borderWidth: 1,
            borderColor: '#334155',
            marginBottom: 14,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 185 }}>
            {/* Pouring Test Tube */}
            <View style={{ alignItems: 'center', justifyContent: 'flex-start', height: 165 }}>
              <Animated.View style={[{ alignItems: 'center' }, pourTubeStyle]}>
                <Svg width={44} height={96} viewBox="0 0 44 96">
                  <Rect x="10" y="6" width="24" height="6" rx="3" fill="#94A3B8" />
                  <Path
                    d="M14 12 L14 74 Q14 88 22 88 Q30 88 30 74 L30 12 Z"
                    fill="#0F172A"
                    stroke="#CBD5E1"
                    strokeWidth="2.5"
                  />
                  <Path
                    d="M16 42 L16 74 Q16 85 22 85 Q28 85 28 74 L28 42 Z"
                    fill={selectedReagentObj.color}
                    opacity={0.9}
                  />
                </Svg>
              </Animated.View>
              <Text style={{ color: '#94A3B8', fontSize: 11, fontWeight: '700', marginTop: 4 }}>
                {selectedReagentObj.formula}
              </Text>
            </View>

            {/* Pouring Stream (aligned between tube and beaker) */}
            <View style={{ position: 'absolute', left: '46%', top: 44, alignItems: 'center', zIndex: 10 }}>
              <Animated.View
                style={[
                  {
                    width: 6,
                    borderRadius: 99,
                    backgroundColor: selectedReagentObj.color,
                  },
                  streamStyle,
                ]}
              />
            </View>

            {/* Central Reaction Beaker */}
            <Animated.View style={[{ alignItems: 'center' }, flaskStyle]}>
              {/* Rising Steam Wisps */}
              <Animated.View style={[{ flexDirection: 'row', gap: 8, marginBottom: 4 }, steamStyle]}>
                <Sparkles size={14} color="#BAE6FD" />
                <Text style={{ color: '#BAE6FD', fontSize: 11, fontWeight: '700' }}>
                  {reactionRate > 65 ? 'EXOTHERMIC!' : 'REACTING'}
                </Text>
              </Animated.View>

              <View
                style={{
                  width: 112,
                  height: 126,
                  borderBottomLeftRadius: 22,
                  borderBottomRightRadius: 22,
                  borderTopLeftRadius: 6,
                  borderTopRightRadius: 6,
                  borderWidth: 3,
                  borderColor: '#CBD5E1',
                  backgroundColor: '#0F172A',
                  overflow: 'hidden',
                  justifyContent: 'flex-end',
                }}
              >
                {/* Animated Rising Liquid */}
                <Animated.View
                  style={[
                    {
                      width: '100%',
                      backgroundColor: liquidColor,
                      opacity: 0.88,
                      position: 'relative',
                    },
                    liquidStyle,
                  ]}
                >
                  {/* Animated Bubbles */}
                  <Animated.View
                    style={[
                      {
                        position: 'absolute',
                        left: 18,
                        bottom: 8,
                        width: 10,
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: '#FFFFFF',
                        opacity: 0.65,
                      },
                      b1Style,
                    ]}
                  />
                  <Animated.View
                    style={[
                      {
                        position: 'absolute',
                        left: 52,
                        bottom: 4,
                        width: 14,
                        height: 14,
                        borderRadius: 7,
                        backgroundColor: '#FFFFFF',
                        opacity: 0.55,
                      },
                      b2Style,
                    ]}
                  />
                  <Animated.View
                    style={[
                      {
                        position: 'absolute',
                        right: 16,
                        bottom: 10,
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: '#FFFFFF',
                        opacity: 0.7,
                      },
                      b3Style,
                    ]}
                  />
                </Animated.View>
              </View>
              <Text style={{ color: '#E2E8F0', fontSize: 11, fontWeight: '700', marginTop: 6 }}>
                Reaction Flask • pH {ph}
              </Text>
            </Animated.View>
          </View>

          {/* Reagent Pour Buttons */}
          <Text style={{ color: '#94A3B8', fontSize: 11, fontWeight: '700', marginTop: 10, marginBottom: 8 }}>
            TAP A CHEMICAL TUBE TO POUR & REACT:
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {REAGENTS.map((r) => (
              <Pressable
                key={r.key}
                disabled={isPouring}
                onPress={() => pourReagent(r.key)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  paddingHorizontal: 8,
                  borderRadius: 10,
                  backgroundColor: activeReagent === r.key ? '#334155' : '#0F172A',
                  borderWidth: 1.5,
                  borderColor: r.color,
                  alignItems: 'center',
                  flexDirection: 'row',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <Beaker size={14} color={r.color} />
                <Text style={{ color: '#F8FAFC', fontSize: 12, fontWeight: '800' }}>{r.formula}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={{ color: '#38BDF8', fontSize: 12, fontWeight: '700', marginTop: 10 }}>
            {reactionLog}
          </Text>
        </View>

        {/* Telemetry & Controls */}
        <Text style={{ color: '#94A3B8', fontSize: 12, marginBottom: 4 }}>
          Simulated Reaction Rate Telemetry: {reactionRate}%
        </Text>
        <View style={{ height: 10, borderRadius: 99, backgroundColor: '#334155', overflow: 'hidden', marginBottom: 14 }}>
          <View style={{ width: `${reactionRate}%`, height: '100%', backgroundColor: '#34D399' }} />
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <Text style={{ color: '#F8FAFC', fontWeight: '700' }}>Temperature: {tempC}°C</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              onPress={() => setTempC((t) => Math.max(10, t - 10))}
              style={{ backgroundColor: '#334155', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
            >
              <Text style={{ color: '#F8FAFC', fontWeight: '800' }}>-10°</Text>
            </Pressable>
            <Pressable
              onPress={() => setTempC((t) => Math.min(100, t + 10))}
              style={{ backgroundColor: '#334155', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
            >
              <Text style={{ color: '#F8FAFC', fontWeight: '800' }}>+10°</Text>
            </Pressable>
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <Text style={{ color: '#F8FAFC', fontWeight: '700' }}>Solution pH: {ph}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              onPress={() => setPh((p) => Math.max(1, p - 1))}
              style={{ backgroundColor: '#334155', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
            >
              <Text style={{ color: '#F8FAFC', fontWeight: '800' }}>-1</Text>
            </Pressable>
            <Pressable
              onPress={() => setPh((p) => Math.min(14, p + 1))}
              style={{ backgroundColor: '#334155', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
            >
              <Text style={{ color: '#F8FAFC', fontWeight: '800' }}>+1</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={() => setCatalyst((c) => !c)}
          style={{
            padding: 10,
            borderRadius: 10,
            backgroundColor: catalyst ? '#065F46' : '#334155',
            alignItems: 'center',
            marginTop: 4,
          }}
        >
          <Text style={{ color: '#F8FAFC', fontWeight: '700' }}>
            Catalyst (MnO₂): {catalyst ? 'ENABLED' : 'DISABLED'}
          </Text>
        </Pressable>
      </View>

      {error && <ErrorBanner message={error} />}

      <View style={{ backgroundColor: '#1E293B', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#334155' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <ShieldCheck size={16} color="#34D399" />
          <Text style={{ color: '#34D399', fontSize: 12, fontWeight: '700' }}>AI Lab Assistant</Text>
        </View>
        <TextInput
          value={question}
          onChangeText={setQuestion}
          placeholder="Ask about your hypothesis..."
          placeholderTextColor="#64748B"
          style={{
            backgroundColor: '#0F172A',
            color: '#F8FAFC',
            borderRadius: 10,
            padding: 10,
            marginBottom: 10,
            fontSize: 14,
          }}
        />
        <AppButton label="Analyze Experiment with AI" color="#38BDF8" onPress={runAssistant} loading={loading} />
        {aiResponse && (
          <Text style={{ color: '#E2E8F0', fontSize: 13, marginTop: 12, lineHeight: 20 }}>{aiResponse}</Text>
        )}
      </View>
    </GameShell>
  );
}
