import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { FlaskConical, ShieldCheck } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { ApiError } from '@/api/contracts';
import { useAuthStore } from '@/store/useAuthStore';
import { GameShell } from '@/games/GameShell';
import { AppButton, ErrorBanner, StatusPill } from '@/components/ui';

export default function AIScienceLabScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const session = useAuthStore((s) => s.session);

  const [tempC, setTempC] = useState(45);
  const [ph, setPh] = useState(4);
  const [catalyst, setCatalyst] = useState(true);
  const [question, setQuestion] = useState('Why does reaction rate rise at 45°C?');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [quota, setQuota] = useState(25);
  const [scoreA, setScoreA] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Simple simulated reaction rate formula
  const reactionRate = Math.min(
    100,
    Math.round((tempC / 100) * 50 + (7 - Math.abs(ph - 7)) * 4 + (catalyst ? 25 : 0))
  );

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
      <View
        style={{
          backgroundColor: '#1E293B',
          borderRadius: 14,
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
              Acid-Catalyst Kinetics Sim
            </Text>
          </View>
          <StatusPill label={`Quota ${quota}/hr`} tone="primary" />
        </View>

        <Text style={{ color: '#94A3B8', fontSize: 12, marginBottom: 4 }}>
          Simulated Reaction Rate Telemetry: {reactionRate}%
        </Text>
        <View style={{ height: 10, borderRadius: 99, backgroundColor: '#334155', overflow: 'hidden', marginBottom: 16 }}>
          <View style={{ width: `${reactionRate}%`, height: '100%', backgroundColor: '#34D399' }} />
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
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

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <Text style={{ color: '#F8FAFC', fontWeight: '700' }}>Solution pH: {ph}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => setPh((p) => Math.max(1, p - 1))} style={{ backgroundColor: '#334155', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
              <Text style={{ color: '#F8FAFC', fontWeight: '800' }}>-1</Text>
            </Pressable>
            <Pressable onPress={() => setPh((p) => Math.min(14, p + 1))} style={{ backgroundColor: '#334155', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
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
