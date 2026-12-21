import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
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
import { Beaker, CheckCircle2, FlaskConical, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { ApiError } from '@/api/contracts';
import { useAuthStore } from '@/store/useAuthStore';
import { GameShell } from '@/games/GameShell';
import { AppButton, ErrorBanner, StatusPill } from '@/components/ui';

interface ReagentSpec {
  id: string;
  formula: string;
  name: string;
  color: string;
}

interface ExperimentSpec {
  id: string;
  title: string;
  equation: string;
  guide: string;
  reagents: [ReagentSpec, ReagentSpec];
  initialColor: string;
  finalColor: string;
  precipitateColor?: string;
  reactionTitle: string;
  observation: string;
  defaultQuestion: string;
}

const EXPERIMENTS: ExperimentSpec[] = [
  {
    id: 'acid_base_v1',
    title: '1. Acid-Base Neutralization',
    equation: 'HCl + NaOH → NaCl + H₂O + Heat',
    guide: 'Step 1: Pour HCl (Acid) -> Step 2: Pour NaOH (Base) to neutralize!',
    reagents: [
      { id: 'HCL', formula: 'HCl', name: 'Hydrochloric Acid', color: '#EF4444' },
      { id: 'NAOH', formula: 'NaOH', name: 'Sodium Hydroxide', color: '#8B5CF6' },
    ],
    initialColor: '#EF4444',
    finalColor: '#14B8A6',
    reactionTitle: 'NEUTRALIZED (pH 7)',
    observation: 'Solution shifted to neutral teal (pH 7) & released exothermic heat!',
    defaultQuestion: 'Why does mixing HCl and NaOH release heat?',
  },
  {
    id: 'catalytic_o2_v1',
    title: '2. Catalytic O₂ Release',
    equation: '2H₂O₂ —[MnO₂]→ 2H₂O + O₂↑',
    guide: 'Step 1: Pour H₂O₂ -> Step 2: Add MnO₂ Catalyst for rapid O₂ bubbles!',
    reagents: [
      { id: 'H2O2', formula: 'H₂O₂', name: 'Hydrogen Peroxide', color: '#38BDF8' },
      { id: 'MNO2', formula: 'MnO₂', name: 'Manganese Dioxide', color: '#10B981' },
    ],
    initialColor: '#38BDF8',
    finalColor: '#0EA5E9',
    reactionTitle: 'RAPID O₂ GAS!',
    observation: 'MnO₂ lowered activation energy — vigorous oxygen gas bubbling!',
    defaultQuestion: 'How does MnO₂ speed up H₂O₂ decomposition without being consumed?',
  },
  {
    id: 'copper_zn_v1',
    title: '3. Metal Displacement',
    equation: 'CuSO₄ + Zn → ZnSO₄ + Cu↓',
    guide: 'Step 1: Pour Blue CuSO₄ -> Step 2: Add Zinc (Zn) to displace Copper!',
    reagents: [
      { id: 'CUSO4', formula: 'CuSO₄', name: 'Copper Sulfate', color: '#2563EB' },
      { id: 'ZN', formula: 'Zn', name: 'Zinc Granules', color: '#94A3B8' },
    ],
    initialColor: '#2563EB',
    finalColor: '#CBD5E1',
    precipitateColor: '#B45309',
    reactionTitle: 'COPPER PRECIPITATE!',
    observation: 'Blue CuSO₄ turned clear ZnSO₄ as reddish-brown Copper settled at bottom!',
    defaultQuestion: 'Why does Zinc displace Copper from Copper Sulfate solution?',
  },
  {
    id: 'fizz_co2_v1',
    title: '4. Effervescent CO₂ Fizz',
    equation: 'NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑',
    guide: 'Step 1: Pour Vinegar (CH₃COOH) -> Step 2: Add Baking Soda (NaHCO₃)!',
    reagents: [
      { id: 'VINEGAR', formula: 'CH₃COOH', name: 'Acetic Acid', color: '#F59E0B' },
      { id: 'SODA', formula: 'NaHCO₃', name: 'Baking Soda', color: '#F472B6' },
    ],
    initialColor: '#F59E0B',
    finalColor: '#FBBF24',
    reactionTitle: 'CO₂ EFFERVESCENCE!',
    observation: 'Intense carbon dioxide foam & rapid fizzing bubbles observed!',
    defaultQuestion: 'Why does baking soda and vinegar produce rapid CO₂ gas?',
  },
];

export default function AIScienceLabScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const session = useAuthStore((s) => s.session);

  const [expIdx, setExpIdx] = useState(0);
  const exp = EXPERIMENTS[expIdx];

  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [activeReagent, setActiveReagent] = useState<ReagentSpec>(exp.reagents[0]);
  const [isPouring, setIsPouring] = useState(false);
  const [fillLevel, setFillLevel] = useState(28);
  const [tempC, setTempC] = useState(35);
  const [question, setQuestion] = useState(exp.defaultQuestion);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [quota, setQuota] = useState(25);
  const [scoreA, setScoreA] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pourTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reactionComplete = addedIds.includes(exp.reagents[0].id) && addedIds.includes(exp.reagents[1].id);
  const flaskColor = reactionComplete
    ? exp.finalColor
    : addedIds.includes(exp.reagents[0].id)
      ? exp.initialColor
      : addedIds.includes(exp.reagents[1].id)
        ? exp.reagents[1].color
        : '#334155';

  const reactionRate = reactionComplete ? Math.min(100, 65 + Math.round((tempC / 100) * 35)) : addedIds.length * 30;

  const tubeRotate = useSharedValue(0);
  const tubeTranslateX = useSharedValue(0);
  const tubeTranslateY = useSharedValue(0);
  const streamHeight = useSharedValue(0);
  const streamOpacity = useSharedValue(0);
  const liquidHeightPct = useSharedValue(28);
  const flaskPulse = useSharedValue(1);
  const bubble1Y = useSharedValue(0);
  const bubble2Y = useSharedValue(0);
  const bubble3Y = useSharedValue(0);
  const steamY = useSharedValue(0);
  const steamOpacity = useSharedValue(0.2);

  useEffect(() => {
    const duration = Math.max(450, 2100 - reactionRate * 16);
    bubble1Y.value = withRepeat(withTiming(-70, { duration, easing: Easing.out(Easing.quad) }), -1, false);
    bubble2Y.value = withRepeat(withTiming(-80, { duration: Math.round(duration * 0.85), easing: Easing.out(Easing.quad) }), -1, false);
    bubble3Y.value = withRepeat(withTiming(-62, { duration: Math.round(duration * 1.15), easing: Easing.out(Easing.quad) }), -1, false);
    steamY.value = withRepeat(withTiming(-24, { duration: Math.max(850, duration), easing: Easing.inOut(Easing.sin) }), -1, true);
    steamOpacity.value = withRepeat(withTiming(reactionComplete ? 0.9 : 0.2, { duration: 850 }), -1, true);
  }, [reactionRate, reactionComplete]);

  useEffect(() => {
    liquidHeightPct.value = withSpring(fillLevel, { damping: 14 });
  }, [fillLevel]);

  useEffect(() => {
    return () => {
      if (pourTimerRef.current) clearTimeout(pourTimerRef.current);
    };
  }, []);

  const selectExperiment = (index: number) => {
    const next = EXPERIMENTS[index];
    setExpIdx(index);
    setAddedIds([]);
    setActiveReagent(next.reagents[0]);
    setFillLevel(28);
    setQuestion(next.defaultQuestion);
    setAiResponse(null);
  };

  const pourReagent = (reagent: ReagentSpec) => {
    if (isPouring) return;
    setActiveReagent(reagent);
    setIsPouring(true);

    tubeTranslateX.value = withTiming(18, { duration: 240 });
    tubeTranslateY.value = withTiming(-10, { duration: 240 });
    tubeRotate.value = withTiming(52, { duration: 260 });

    if (pourTimerRef.current) clearTimeout(pourTimerRef.current);
    pourTimerRef.current = setTimeout(() => {
      streamOpacity.value = 1;
      streamHeight.value = withSequence(
        withTiming(78, { duration: 220 }),
        withTiming(78, { duration: 380 }),
        withTiming(0, { duration: 180 })
      );

      setAddedIds((prev) => (prev.includes(reagent.id) ? prev : [...prev, reagent.id]));
      setFillLevel((lvl) => Math.min(84, lvl + 24));
      setScoreA((s) => s + 10);
      flaskPulse.value = withSequence(withTiming(1.07, { duration: 150 }), withSpring(1));

      setTimeout(() => {
        streamOpacity.value = 0;
        tubeRotate.value = withSpring(0);
        tubeTranslateX.value = withSpring(0);
        tubeTranslateY.value = withSpring(0);
        setIsPouring(false);
      }, 640);
    }, 260);
  };

  const runAssistant = async () => {
    if (!session) return;
    setError(null);
    try {
      setLoading(true);
      const res = await mockClient.runAIScienceLab({
        school_id: session.school_id,
        experiment_id: exp.id,
        parameters: { temperature_c: tempC, equation: exp.equation, reacted: String(reactionComplete) },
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

  const pourTubeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tubeTranslateX.value }, { translateY: tubeTranslateY.value }, { rotate: `${tubeRotate.value}deg` }],
  }));
  const streamStyle = useAnimatedStyle(() => ({ height: streamHeight.value, opacity: streamOpacity.value }));
  const liquidStyle = useAnimatedStyle(() => ({ height: `${liquidHeightPct.value}%` }));
  const flaskStyle = useAnimatedStyle(() => ({ transform: [{ scale: flaskPulse.value }] }));
  const b1Style = useAnimatedStyle(() => ({ transform: [{ translateY: bubble1Y.value }] }));
  const b2Style = useAnimatedStyle(() => ({ transform: [{ translateY: bubble2Y.value }] }));
  const b3Style = useAnimatedStyle(() => ({ transform: [{ translateY: bubble3Y.value }] }));
  const steamStyle = useAnimatedStyle(() => ({ opacity: steamOpacity.value, transform: [{ translateY: steamY.value }] }));

  return (
    <GameShell
      title="AI Science Lab (8th–10th)"
      sessionId={params.sessionId}
      syncMode={params.syncMode}
      format={params.format}
      scoreA={scoreA}
      scoreB={0}
      labelA="Lab Score"
      labelB="Experiments"
    >
      {/* Experiment Selector Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {EXPERIMENTS.map((item, idx) => {
            const active = idx === expIdx;
            return (
              <Pressable
                key={item.id}
                onPress={() => selectExperiment(idx)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor: active ? '#0EA5E9' : '#1E293B',
                  borderWidth: 1,
                  borderColor: active ? '#38BDF8' : '#334155',
                }}
              >
                <Text style={{ color: active ? '#0F172A' : '#E2E8F0', fontWeight: '800', fontSize: 12 }}>
                  {item.title}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Guided Chemistry Bench */}
      <View style={{ backgroundColor: '#0F172A', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#334155', marginBottom: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
            <FlaskConical size={20} color="#38BDF8" />
            <Text style={{ fontSize: 15, fontWeight: '800', color: '#F8FAFC', flex: 1 }}>{exp.title}</Text>
          </View>
          <StatusPill label={`Quota ${quota}/hr`} tone="primary" />
        </View>

        {/* Balanced Equation & Clear Step-by-Step Guide */}
        <View style={{ backgroundColor: '#1E293B', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#334155', marginBottom: 12 }}>
          <Text style={{ color: '#38BDF8', fontSize: 13, fontWeight: '800' }}>{exp.equation}</Text>
          <Text style={{ color: '#CBD5E1', fontSize: 12, marginTop: 4 }}>{exp.guide}</Text>
        </View>

        {/* Animated Pouring & Reaction Stage */}
        <View style={{ backgroundColor: '#1E293B', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#334155', marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 185 }}>
            <View style={{ alignItems: 'center', justifyContent: 'flex-start', height: 165 }}>
              <Animated.View style={[{ alignItems: 'center' }, pourTubeStyle]}>
                <Svg width={44} height={96} viewBox="0 0 44 96">
                  <Rect x="10" y="6" width="24" height="6" rx="3" fill="#94A3B8" />
                  <Path d="M14 12 L14 74 Q14 88 22 88 Q30 88 30 74 L30 12 Z" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2.5" />
                  <Path d="M16 42 L16 74 Q16 85 22 85 Q28 85 28 74 L28 42 Z" fill={activeReagent.color} opacity={0.95} />
                </Svg>
              </Animated.View>
              <Text style={{ color: '#94A3B8', fontSize: 11, fontWeight: '700', marginTop: 4 }}>{activeReagent.formula}</Text>
            </View>

            <View style={{ position: 'absolute', left: '46%', top: 44, alignItems: 'center', zIndex: 10 }}>
              <Animated.View style={[{ width: 6, borderRadius: 99, backgroundColor: activeReagent.color }, streamStyle]} />
            </View>

            <Animated.View style={[{ alignItems: 'center' }, flaskStyle]}>
              <Animated.View style={[{ flexDirection: 'row', gap: 6, marginBottom: 4 }, steamStyle]}>
                <Sparkles size={14} color={reactionComplete ? '#34D399' : '#BAE6FD'} />
                <Text style={{ color: reactionComplete ? '#34D399' : '#BAE6FD', fontSize: 11, fontWeight: '800' }}>
                  {reactionComplete ? exp.reactionTitle : 'ADD BOTH REAGENTS'}
                </Text>
              </Animated.View>

              <View
                style={{
                  width: 116,
                  height: 126,
                  borderBottomLeftRadius: 22,
                  borderBottomRightRadius: 22,
                  borderTopLeftRadius: 6,
                  borderTopRightRadius: 6,
                  borderWidth: 3,
                  borderColor: reactionComplete ? '#34D399' : '#CBD5E1',
                  backgroundColor: '#0F172A',
                  overflow: 'hidden',
                  justifyContent: 'flex-end',
                }}
              >
                <Animated.View style={[{ width: '100%', backgroundColor: flaskColor, opacity: 0.9, position: 'relative' }, liquidStyle]}>
                  {reactionComplete && (
                    <>
                      <Animated.View style={[{ position: 'absolute', left: 18, bottom: 8, width: 10, height: 10, borderRadius: 5, backgroundColor: '#FFFFFF', opacity: 0.7 }, b1Style]} />
                      <Animated.View style={[{ position: 'absolute', left: 52, bottom: 4, width: 14, height: 14, borderRadius: 7, backgroundColor: '#FFFFFF', opacity: 0.6 }, b2Style]} />
                      <Animated.View style={[{ position: 'absolute', right: 16, bottom: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFFFFF', opacity: 0.75 }, b3Style]} />
                      {exp.precipitateColor && (
                        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 12, backgroundColor: exp.precipitateColor }} />
                      )}
                    </>
                  )}
                </Animated.View>
              </View>
            </Animated.View>
          </View>

          {/* Two Step-by-Step Reagent Pour Buttons + Reset */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            {exp.reagents.map((r, i) => {
              const done = addedIds.includes(r.id);
              return (
                <Pressable
                  key={r.id}
                  disabled={isPouring}
                  onPress={() => pourReagent(r)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    paddingHorizontal: 10,
                    borderRadius: 12,
                    backgroundColor: done ? '#065F46' : '#0F172A',
                    borderWidth: 1.5,
                    borderColor: done ? '#34D399' : r.color,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  {done ? <CheckCircle2 size={14} color="#34D399" /> : <Beaker size={14} color={r.color} />}
                  <Text style={{ color: '#F8FAFC', fontSize: 12, fontWeight: '800' }}>
                    {i + 1}. Pour {r.formula}
                  </Text>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => selectExperiment(expIdx)}
              style={{ padding: 10, borderRadius: 12, backgroundColor: '#334155', justifyContent: 'center' }}
            >
              <RotateCcw size={16} color="#F8FAFC" />
            </Pressable>
          </View>

          <Text style={{ color: reactionComplete ? '#34D399' : '#94A3B8', fontSize: 12, fontWeight: '700', marginTop: 10 }}>
            {reactionComplete
              ? exp.observation
              : `Added ${addedIds.length}/2 reagents — pour both tubes above to trigger the reaction!`}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: '#F8FAFC', fontWeight: '700' }}>Temperature: {tempC}°C</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => setTempC((t) => Math.max(10, t - 10))} style={{ backgroundColor: '#334155', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
              <Text style={{ color: '#F8FAFC', fontWeight: '800' }}>-10°</Text>
            </Pressable>
            <Pressable onPress={() => setTempC((t) => Math.min(100, t + 10))} style={{ backgroundColor: '#334155', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
              <Text style={{ color: '#F8FAFC', fontWeight: '800' }}>+10°</Text>
            </Pressable>
          </View>
        </View>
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
          style={{ backgroundColor: '#0F172A', color: '#F8FAFC', borderRadius: 10, padding: 10, marginBottom: 10, fontSize: 14 }}
        />
        <AppButton label="Analyze Experiment with AI" color="#38BDF8" onPress={runAssistant} loading={loading} />
        {aiResponse && <Text style={{ color: '#E2E8F0', fontSize: 13, marginTop: 12, lineHeight: 20 }}>{aiResponse}</Text>}
      </View>
    </GameShell>
  );
}
