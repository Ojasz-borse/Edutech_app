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
import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';
import {
  AlertTriangle,
  Beaker,
  CheckCircle2,
  ClipboardList,
  Flame,
  FlaskConical,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { ApiError, GradeTier } from '@/api/contracts';
import { gradeToTier } from '@/api/fixtures';
import { CBSE_PRACTICALS, PracticalReagent } from '@/data/cbsePracticals';
import { useAuthStore } from '@/store/useAuthStore';
import { GameShell } from '@/games/GameShell';
import { AppButton, ErrorBanner, StatusPill } from '@/components/ui';

interface ReagentSpec {
  id: string;
  formula: string;
  name: string;
  color: string;
  targetMl: number;
}

interface ExperimentSpec {
  id: string;
  title: string;
  aim: string;
  equation: string;
  reagents: [ReagentSpec, ReagentSpec];
  initialColor: string;
  balancedColor: string;
  excessAColor: string;
  excessBColor: string;
  precipitateColor?: string;
  balancedTitle: string;
  balancedObs: string;
  excessAObs: string;
  excessBObs: string;
  defaultQuestion: string;
}

const EXPERIMENTS: ExperimentSpec[] = [
  {
    id: 'acid_base_v1',
    title: '1. Acid-Base Titration',
    aim: 'Neutralize 20 mL HCl using exactamente 20 mL NaOH.',
    equation: 'HCl + NaOH → NaCl + H₂O + Heat',
    reagents: [
      { id: 'HCL', formula: 'HCl', name: 'Hydrochloric Acid', color: '#EF4444', targetMl: 20 },
      { id: 'NAOH', formula: 'NaOH', name: 'Sodium Hydroxide', color: '#8B5CF6', targetMl: 20 },
    ],
    initialColor: '#EF4444',
    balancedColor: '#14B8A6',
    excessAColor: '#DC2626',
    excessBColor: '#7C3AED',
    balancedTitle: 'NEUTRALIZED (pH 7.0)',
    balancedObs: 'Exact 1:1 neutralization achieved! Solution turned emerald-teal (pH 7.0).',
    excessAObs: 'Excess HCl! Solution is still strongly acidic (pH ~2) — add more NaOH.',
    excessBObs: 'Excess NaOH! Solution turned strongly basic (pH ~12) with exothermic heat!',
    defaultQuestion: 'What happens if we add more NaOH than HCl during titration?',
  },
  {
    id: 'catalytic_o2_v1',
    title: '2. Catalytic O₂ Lab',
    aim: 'Decompose 20 mL H₂O₂ using 10 mL MnO₂ catalyst.',
    equation: '2H₂O₂ —[MnO₂]→ 2H₂O + O₂↑',
    reagents: [
      { id: 'H2O2', formula: 'H₂O₂', name: 'Hydrogen Peroxide', color: '#38BDF8', targetMl: 20 },
      { id: 'MNO2', formula: 'MnO₂', name: 'Manganese Dioxide', color: '#10B981', targetMl: 10 },
    ],
    initialColor: '#38BDF8',
    balancedColor: '#0EA5E9',
    excessAColor: '#0284C7',
    excessBColor: '#059669',
    balancedTitle: 'STEADY O₂ EVOLUTION',
    balancedObs: 'Controlled oxygen gas bubbles & mild warmth — ideal lab rate!',
    excessAObs: 'Excess H₂O₂! Reaction is slow without enough catalyst.',
    excessBObs: 'Excess MnO₂! Violent foaming & rapid steam — risk of beaker overflow!',
    defaultQuestion: 'Why does adding too much MnO₂ cause rapid foaming?',
  },
  {
    id: 'copper_zn_v1',
    title: '3. Metal Displacement',
    aim: 'Displace Copper from 20 mL CuSO₄ using 10 mL Zinc.',
    equation: 'CuSO₄ + Zn → ZnSO₄ + Cu↓',
    reagents: [
      { id: 'CUSO4', formula: 'CuSO₄', name: 'Copper Sulfate', color: '#2563EB', targetMl: 20 },
      { id: 'ZN', formula: 'Zn', name: 'Zinc Suspension', color: '#94A3B8', targetMl: 10 },
    ],
    initialColor: '#2563EB',
    balancedColor: '#CBD5E1',
    excessAColor: '#3B82F6',
    excessBColor: '#64748B',
    precipitateColor: '#B45309',
    balancedTitle: 'COPPER DISPLACED!',
    balancedObs: 'Blue CuSO₄ turned clear ZnSO₄ with reddish-brown Copper at the bottom!',
    excessAObs: 'Excess CuSO₄! Solution remains blue — add more Zinc to complete displacement.',
    excessBObs: 'Excess Zinc! Unreacted grey Zinc granules settled with Copper.',
    defaultQuestion: 'Why does the blue color fade as Zinc reacts with CuSO₄?',
  },
  {
    id: 'fizz_co2_v1',
    title: '4. CO₂ Effervescence',
    aim: 'React 20 mL Vinegar with 10 mL Baking Soda.',
    equation: 'NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑',
    reagents: [
      { id: 'VINEGAR', formula: 'CH₃COOH', name: 'Acetic Acid', color: '#F59E0B', targetMl: 20 },
      { id: 'SODA', formula: 'NaHCO₃', name: 'Baking Soda', color: '#F472B6', targetMl: 10 },
    ],
    initialColor: '#F59E0B',
    balancedColor: '#FBBF24',
    excessAColor: '#D97706',
    excessBColor: '#EC4899',
    balancedTitle: 'CO₂ GAS RELEASED!',
    balancedObs: 'Crisp carbon dioxide effervescence without overflowing the flask.',
    excessAObs: 'Excess Vinegar! Mild fizzing; unreacted acetic acid remains.',
    excessBObs: 'Excess Baking Soda! Intense foam eruption — flask nearly overflowing!',
    defaultQuestion: 'What happens if we double the Baking Soda quantity?',
  },
];

export default function AIScienceLabScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const session = useAuthStore((s) => s.session);
  const defaultTier = gradeToTier(session?.class_grade ?? 9);

  const [selectedTier, setSelectedTier] = useState<GradeTier>(defaultTier);
  const tierPracticals = CBSE_PRACTICALS.filter((p) => p.tier === selectedTier);
  const [expIdx, setExpIdx] = useState(0);
  const exp = tierPracticals[expIdx] || tierPracticals[0];

  const [volA, setVolA] = useState(0);
  const [volB, setVolB] = useState(0);
  const [activeReagent, setActiveReagent] = useState<PracticalReagent>(exp.reagents[0]);
  const [isPouring, setIsPouring] = useState(false);
  const [tempC, setTempC] = useState(25);
  const [question, setQuestion] = useState(exp.defaultQuestion);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [quota, setQuota] = useState(25);
  const [scoreA, setScoreA] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pourTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalMl = volA + volB;
  const fillLevel = Math.min(92, Math.max(8, Math.round((totalMl / 60) * 85)));

  const targetA = exp.reagents[0].targetMl;
  const targetB = exp.reagents[1].targetMl;
  const hasBoth = volA > 0 && volB > 0;
  const isExcessA = hasBoth && volA - targetA > (volB - targetB) + 5;
  const isExcessB = hasBoth && volB - targetB > (volA - targetA) + 5;
  const isBalanced = hasBoth && !isExcessA && !isExcessB && volA >= targetA && volB >= targetB;

  const flaskColor = !hasBoth
    ? volA > 0
      ? exp.initialColor
      : volB > 0
        ? exp.reagents[1].color
        : '#1E293B'
    : isExcessA
      ? exp.excessAColor
      : isExcessB
        ? exp.excessBColor
        : exp.balancedColor;

  const reactionRate = hasBoth ? (isExcessB ? 95 : isBalanced ? 70 : 45) : 0;

  const tubeRotate = useSharedValue(0);
  const tubeTranslateX = useSharedValue(0);
  const tubeTranslateY = useSharedValue(0);
  const streamHeight = useSharedValue(0);
  const streamOpacity = useSharedValue(0);
  const liquidHeightPct = useSharedValue(8);
  const flaskPulse = useSharedValue(1);
  const bubble1Y = useSharedValue(0);
  const bubble2Y = useSharedValue(0);
  const bubble3Y = useSharedValue(0);
  const flameScale = useSharedValue(1);

  useEffect(() => {
    const duration = Math.max(380, 2000 - reactionRate * 16);
    bubble1Y.value = withRepeat(withTiming(-75, { duration, easing: Easing.out(Easing.quad) }), -1, false);
    bubble2Y.value = withRepeat(withTiming(-85, { duration: Math.round(duration * 0.8), easing: Easing.out(Easing.quad) }), -1, false);
    bubble3Y.value = withRepeat(withTiming(-65, { duration: Math.round(duration * 1.1), easing: Easing.out(Easing.quad) }), -1, false);
    flameScale.value = withRepeat(
      withSequence(withTiming(1.18, { duration: 280 }), withTiming(0.92, { duration: 280 })),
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

  const selectTier = (t: GradeTier) => {
    const list = CBSE_PRACTICALS.filter((p) => p.tier === t);
    setSelectedTier(t);
    setExpIdx(0);
    setVolA(0);
    setVolB(0);
    setActiveReagent(list[0].reagents[0]);
    setTempC(25);
    setQuestion(list[0].defaultQuestion);
    setAiResponse(null);
  };

  const selectExperiment = (index: number) => {
    const next = tierPracticals[index] || tierPracticals[0];
    setExpIdx(index);
    setVolA(0);
    setVolB(0);
    setActiveReagent(next.reagents[0]);
    setTempC(25);
    setQuestion(next.defaultQuestion);
    setAiResponse(null);
  };

  const pourReagent = (slot: 0 | 1, amountMl: number) => {
    if (isPouring) return;
    const reagent = exp.reagents[slot];
    setActiveReagent(reagent);
    setIsPouring(true);

    tubeTranslateX.value = withTiming(18, { duration: 220 });
    tubeTranslateY.value = withTiming(-8, { duration: 220 });
    tubeRotate.value = withTiming(52, { duration: 240 });

    if (pourTimerRef.current) clearTimeout(pourTimerRef.current);
    pourTimerRef.current = setTimeout(() => {
      streamOpacity.value = 1;
      streamHeight.value = withSequence(
        withTiming(76, { duration: 200 }),
        withTiming(76, { duration: 320 }),
        withTiming(0, { duration: 160 })
      );

      if (slot === 0) setVolA((v) => Math.min(50, v + amountMl));
      else setVolB((v) => Math.min(50, v + amountMl));

      setTempC((t) => Math.min(95, t + (slot === 1 ? 8 : 2)));
      setScoreA((s) => s + 5);
      flaskPulse.value = withSequence(withTiming(1.06, { duration: 140 }), withSpring(1));

      setTimeout(() => {
        streamOpacity.value = 0;
        tubeRotate.value = withSpring(0);
        tubeTranslateX.value = withSpring(0);
        tubeTranslateY.value = withSpring(0);
        setIsPouring(false);
      }, 560);
    }, 240);
  };

  const runAssistant = async () => {
    if (!session) return;
    setError(null);
    try {
      setLoading(true);
      const res = await mockClient.runAIScienceLab({
        school_id: session.school_id,
        experiment_id: exp.id,
        parameters: {
          temperature_c: tempC,
          reagent_a_ml: volA,
          reagent_b_ml: volB,
          status: isBalanced ? 'BALANCED' : isExcessA ? 'EXCESS_A' : isExcessB ? 'EXCESS_B' : 'INCOMPLETE',
        },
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
  const flameStyle = useAnimatedStyle(() => ({ transform: [{ scale: flameScale.value }] }));

  return (
    <GameShell
      title="AI Science Lab Practical"
      sessionId={params.sessionId}
      syncMode={params.syncMode}
      format={params.format}
      scoreA={scoreA}
      scoreB={0}
      labelA="Lab Score"
      labelB="Practical"
    >
      {/* Grade Tier Selector (10 CBSE Practicals per Tier) */}
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
        {([1, 2, 3] as GradeTier[]).map((t) => {
          const active = selectedTier === t;
          const label = t === 1 ? 'Grades 1–4 (10)' : t === 2 ? 'Grades 5–8 (10)' : 'Grades 9–10 (10)';
          return (
            <Pressable
              key={t}
              onPress={() => selectTier(t)}
              style={{
                flex: 1,
                paddingVertical: 8,
                borderRadius: 10,
                backgroundColor: active ? '#38BDF8' : '#1E293B',
                borderWidth: 1,
                borderColor: active ? '#38BDF8' : '#334155',
                alignItems: 'center',
              }}
            >
              <Text style={{ color: active ? '#0F172A' : '#CBD5E1', fontWeight: '800', fontSize: 11 }}>{label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Experiment Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {tierPracticals.map((item, idx) => {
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

      {/* Lab Assignment Sheet */}
      <View style={{ backgroundColor: '#1E293B', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#334155', marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <ClipboardList size={16} color="#38BDF8" />
            <Text style={{ color: '#38BDF8', fontSize: 12, fontWeight: '800' }}>LAB ASSIGNMENT</Text>
          </View>
          <StatusPill label={`Quota ${quota}/hr`} tone="primary" />
        </View>

        <Text style={{ color: '#F8FAFC', fontSize: 13, fontWeight: '700' }}>{exp.aim}</Text>
        <Text style={{ color: '#34D399', fontSize: 12, fontWeight: '800', marginTop: 4 }}>{exp.equation}</Text>

        {/* Step-by-Step Practical Checklist */}
        <View style={{ marginTop: 10, gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={14} color={volA >= targetA ? '#34D399' : '#64748B'} />
            <Text style={{ color: volA >= targetA ? '#34D399' : '#CBD5E1', fontSize: 12 }}>
              Step 1: Pour {targetA} mL of {exp.reagents[0].formula} ({volA} mL added)
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={14} color={volB >= targetB ? '#34D399' : '#64748B'} />
            <Text style={{ color: volB >= targetB ? '#34D399' : '#CBD5E1', fontSize: 12 }}>
              Step 2: Pour {targetB} mL of {exp.reagents[1].formula} ({volB} mL added)
            </Text>
          </View>
        </View>
      </View>

      {/* Visual Chemistry Bench */}
      <View style={{ backgroundColor: '#0F172A', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#334155', marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 210, paddingBottom: 14 }}>
          {/* Pouring Test Tube */}
          <View style={{ alignItems: 'center', justifyContent: 'flex-start', height: 175 }}>
            <Animated.View style={[{ alignItems: 'center' }, pourTubeStyle]}>
              <Svg width={46} height={98} viewBox="0 0 46 98">
                <Rect x="10" y="6" width="26" height="6" rx="3" fill="#94A3B8" />
                <Path d="M14 12 L14 76 Q14 90 23 90 Q32 90 32 76 L32 12 Z" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2.5" />
                <Path d="M16 40 L16 76 Q16 87 23 87 Q30 87 30 76 L30 40 Z" fill={activeReagent.color} opacity={0.95} />
                <Line x1="18" y1="24" x2="18" y2="66" stroke="#FFFFFF" strokeWidth="1.5" opacity={0.25} />
              </Svg>
            </Animated.View>
            <Text style={{ color: '#94A3B8', fontSize: 11, fontWeight: '700', marginTop: 4 }}>{activeReagent.formula}</Text>
          </View>

          {/* Pouring Stream */}
          <View style={{ position: 'absolute', left: '46%', top: 44, alignItems: 'center', zIndex: 10 }}>
            <Animated.View style={[{ width: 6, borderRadius: 99, backgroundColor: activeReagent.color }, streamStyle]} />
          </View>

          {/* Graduated Reaction Beaker + Bunsen Burner */}
          <Animated.View style={[{ alignItems: 'center' }, flaskStyle]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 }}>
              {isExcessA || isExcessB ? (
                <AlertTriangle size={14} color="#F59E0B" />
              ) : (
                <Sparkles size={14} color={isBalanced ? '#34D399' : '#BAE6FD'} />
              )}
              <Text style={{ color: isExcessA || isExcessB ? '#F59E0B' : isBalanced ? '#34D399' : '#BAE6FD', fontSize: 11, fontWeight: '800' }}>
                {isExcessA
                  ? 'EXCESS REAGENT A!'
                  : isExcessB
                    ? 'OVERFLOW / EXOTHERMIC!'
                    : isBalanced
                      ? exp.balancedTitle
                      : `${totalMl} mL IN FLASK`}
              </Text>
            </View>

            {/* Graduated Beaker */}
            <View
              style={{
                width: 122,
                height: 132,
                borderBottomLeftRadius: 22,
                borderBottomRightRadius: 22,
                borderTopLeftRadius: 6,
                borderTopRightRadius: 6,
                borderWidth: 3,
                borderColor: isExcessB ? '#F59E0B' : isBalanced ? '#34D399' : '#CBD5E1',
                backgroundColor: '#0B1120',
                overflow: 'hidden',
                justifyContent: 'flex-end',
                position: 'relative',
              }}
            >
              {/* Graduation Tick Marks */}
              <View style={{ position: 'absolute', right: 6, top: 24, bottom: 16, justifyContent: 'space-between', zIndex: 5 }}>
                <Text style={{ fontSize: 8, color: '#64748B', fontWeight: '700' }}>60mL</Text>
                <Text style={{ fontSize: 8, color: '#64748B', fontWeight: '700' }}>40mL</Text>
                <Text style={{ fontSize: 8, color: '#64748B', fontWeight: '700' }}>20mL</Text>
              </View>

              <Animated.View style={[{ width: '100%', backgroundColor: flaskColor, opacity: 0.9, position: 'relative' }, liquidStyle]}>
                {/* Foam layer when excess B */}
                {isExcessB && (
                  <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 10, backgroundColor: '#FFFFFF', opacity: 0.65 }} />
                )}
                {hasBoth && (
                  <>
                    <Animated.View style={[{ position: 'absolute', left: 18, bottom: 8, width: 10, height: 10, borderRadius: 5, backgroundColor: '#FFFFFF', opacity: 0.7 }, b1Style]} />
                    <Animated.View style={[{ position: 'absolute', left: 50, bottom: 4, width: 14, height: 14, borderRadius: 7, backgroundColor: '#FFFFFF', opacity: 0.6 }, b2Style]} />
                    <Animated.View style={[{ position: 'absolute', right: 20, bottom: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFFFFF', opacity: 0.75 }, b3Style]} />
                    {exp.precipitateColor && (
                      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 12, backgroundColor: exp.precipitateColor }} />
                    )}
                  </>
                )}
              </Animated.View>
            </View>

            {/* Bunsen Burner Flame */}
            <View style={{ alignItems: 'center', marginTop: 2 }}>
              {tempC >= 35 && (
                <Animated.View style={flameStyle}>
                  <Flame size={18} color={tempC >= 60 ? '#38BDF8' : '#F97316'} fill={tempC >= 60 ? '#38BDF8' : '#FBBF24'} />
                </Animated.View>
              )}
              <View style={{ width: 64, height: 6, borderRadius: 3, backgroundColor: '#475569' }} />
            </View>
          </Animated.View>
        </View>

        {/* Quantity Controls per Reagent */}
        <View style={{ gap: 8, marginTop: 6 }}>
          {exp.reagents.map((r, idx) => {
            const curVol = idx === 0 ? volA : volB;
            return (
              <View
                key={r.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: '#1E293B',
                  padding: 10,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: r.color,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#F8FAFC', fontWeight: '800', fontSize: 13 }}>
                    {r.formula} ({r.name})
                  </Text>
                  <Text style={{ color: '#94A3B8', fontSize: 11 }}>
                    Added: {curVol} mL • Target: {r.targetMl} mL
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Pressable
                    disabled={isPouring}
                    onPress={() => pourReagent(idx as 0 | 1, 10)}
                    style={{ backgroundColor: r.color, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8 }}
                  >
                    <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>+10 mL</Text>
                  </Pressable>
                  <Pressable
                    disabled={isPouring}
                    onPress={() => pourReagent(idx as 0 | 1, 20)}
                    style={{ backgroundColor: '#334155', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8 }}
                  >
                    <Text style={{ color: '#F8FAFC', fontSize: 11, fontWeight: '800' }}>+20 mL</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>

        {/* Live Observation + Reset */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, gap: 10 }}>
          <Text
            style={{
              flex: 1,
              color: isExcessA || isExcessB ? '#FBBF24' : isBalanced ? '#34D399' : '#94A3B8',
              fontSize: 12,
              fontWeight: '700',
            }}
          >
            {isExcessA
              ? exp.excessAObs
              : isExcessB
                ? exp.excessBObs
                : isBalanced
                  ? exp.balancedObs
                  : 'Follow Steps 1 & 2 above — try adding extra mL to see what happens!'}
          </Text>
          <Pressable
            onPress={() => selectExperiment(expIdx)}
            style={{ padding: 10, borderRadius: 10, backgroundColor: '#334155' }}
          >
            <RotateCcw size={16} color="#F8FAFC" />
          </Pressable>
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
          placeholder="Ask about your observation..."
          placeholderTextColor="#64748B"
          style={{ backgroundColor: '#0F172A', color: '#F8FAFC', borderRadius: 10, padding: 10, marginBottom: 10, fontSize: 14 }}
        />
        <AppButton label="Analyze Experiment with AI" color="#38BDF8" onPress={runAssistant} loading={loading} />
        {aiResponse && <Text style={{ color: '#E2E8F0', fontSize: 13, marginTop: 12, lineHeight: 20 }}>{aiResponse}</Text>}
      </View>
    </GameShell>
  );
}
