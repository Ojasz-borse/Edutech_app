import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { Mic, MicOff, ShieldCheck, Square, Volume2, VolumeX } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { ApiError } from '@/api/contracts';
import { gradeToTier } from '@/api/fixtures';
import { useAuth } from '@/context/AuthContext';
import { GameShell } from '@/games/GameShell';
import { AiAvatar } from '@/components/AiAvatar';
import { Button } from '@/components/Button';
import { Badge } from '@/components/Badge';
import { ErrorBanner } from '@/components/ui';

type SpeechRecModuleType = typeof import('expo-speech-recognition');
let nativeSpeechRec: SpeechRecModuleType | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  nativeSpeechRec = require('expo-speech-recognition') as SpeechRecModuleType;
} catch {
  nativeSpeechRec = null;
}

const TOPICS_BY_TIER: Record<1 | 2 | 3, string> = {
  1: 'Should every classroom have a pet plant to care for?',
  2: 'Should homework be replaced with interactive weekend projects?',
  3: 'Should AI tutors be integrated into standard high school STEM curricula?',
};

const QUICK_ARGS_BY_TIER: Record<1 | 2 | 3, string[]> = {
  1: [
    'Plants help us learn responsibility and keep our classroom fresh!',
    'Watering a plant every morning makes school fun for everyone.',
  ],
  2: [
    'Weekend projects build real teamwork and creativity instead of rote memorization.',
    'Short daily practice is still helpful, so a balanced mix works best.',
  ],
  3: [
    'AI tutors personalize pacing for every student while freeing teachers for mentoring.',
    'We must pair AI tools with strict critical-thinking assessments to avoid over-reliance.',
  ],
};

interface DebateMessage {
  sender: 'STUDENT' | 'AI';
  text: string;
  note?: string;
}

export default function AIDebateScreen() {
  const params = useLocalSearchParams<{ sessionId?: string; syncMode?: string; format?: string }>();
  const { session } = useAuth();
  const tier = gradeToTier(session?.class_grade ?? 6);
  const topic = TOPICS_BY_TIER[tier];
  const quickArgs = QUICK_ARGS_BY_TIER[tier];

  const [camPermission, requestCamPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const [cameraOn, setCameraOn] = useState(true);
  const [listening, setListening] = useState(false);
  const [autoListen, setAutoListen] = useState(true);
  const [liveTranscript, setLiveTranscript] = useState('');
  const webRecRef = useRef<{ stop: () => void } | null>(null);

  const [stance, setStance] = useState<'FOR' | 'AGAINST'>('FOR');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [roundSeconds, setRoundSeconds] = useState(90);

  const [messages, setMessages] = useState<DebateMessage[]>([
    {
      sender: 'AI',
      text: `Welcome to Tier ${tier} Face-to-Face AI Debate! Today's topic is: ${topic}. Speak your opening argument!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [scoreA, setScoreA] = useState(0);
  const [quota, setQuota] = useState(25);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startDirectListeningRef = useRef<(() => void) | null>(null);

  const speakText = useCallback(
    (text: string, resumeMicAfter = false) => {
      if (!voiceEnabled) {
        if (resumeMicAfter && autoListen) startDirectListeningRef.current?.();
        return;
      }
      Speech.stop();
      setIsSpeaking(true);
      Speech.speak(text, {
        language: 'en-US',
        pitch: tier === 1 ? 1.12 : tier === 2 ? 1.04 : 0.98,
        rate: tier === 1 ? 0.92 : 1.0,
        onDone: () => {
          setIsSpeaking(false);
          if (resumeMicAfter && autoListen) {
            startDirectListeningRef.current?.();
          }
        },
        onStopped: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    },
    [voiceEnabled, tier, autoListen]
  );

  useEffect(() => {
    requestCamPermission();
    requestMicPermission();
    speakText(messages[0].text, false);
    return () => {
      Speech.stop();
      webRecRef.current?.stop();
      try {
        nativeSpeechRec?.ExpoSpeechRecognitionModule?.stop();
      } catch {
        // ignore if not in dev build
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setRoundSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const stopVoice = () => {
    Speech.stop();
    setIsSpeaking(false);
  };

  const sendTurn = useCallback(
    async (overrideText?: string) => {
      const text = (overrideText ?? input).trim();
      if (!text) return;
      if (!overrideText) setInput('');
      setError(null);
      setMessages((prev) => [...prev, { sender: 'STUDENT', text }]);

      try {
        setLoading(true);
        const res = await mockClient.runAIDebateTurn({
          school_id: session?.school_id ?? 'sch_xyz_001',
          tier,
          topic,
          stance,
          student_input: text,
          turn_number: messages.length,
        });
        setScoreA((s) => s + res.score_delta);
        setQuota(res.remaining_quota);
        setMessages((prev) => [
          ...prev,
          {
            sender: 'AI',
            text: res.ai_response,
            note: res.safety_flagged ? res.safety_reason : res.feedback,
          },
        ]);
        speakText(res.ai_response, true);
      } catch (e) {
        const err = e as ApiError;
        setError(err.message ?? 'AI Debate error');
      } finally {
        setLoading(false);
      }
    },
    [input, session?.school_id, tier, topic, stance, messages.length, speakText]
  );

  // Subscribe to native expo-speech-recognition events when running in a Development Build
  useEffect(() => {
    const mod = nativeSpeechRec?.ExpoSpeechRecognitionModule;
    if (!mod || Platform.OS === 'web') return;

    const resultSub = mod.addListener('result', (event: { results: { transcript: string }[]; isFinal: boolean }) => {
      const transcript = event.results?.[0]?.transcript ?? '';
      setLiveTranscript(transcript);
      if (event.isFinal && transcript.trim()) {
        setListening(false);
        setLiveTranscript('');
        sendTurn(transcript.trim());
      }
    });
    const endSub = mod.addListener('end', () => setListening(false));
    const errSub = mod.addListener('error', (ev: { message?: string }) => {
      setListening(false);
      if (ev?.message) setError(ev.message);
    });

    return () => {
      resultSub.remove();
      endSub.remove();
      errSub.remove();
    };
  }, [sendTurn]);

  const startDirectListening = useCallback(async () => {
    stopVoice();
    setError(null);

    if (!micPermission?.granted) {
      const res = await requestMicPermission();
      if (!res.granted) {
        setError('Microphone permission is required for direct voice debate.');
        return;
      }
    }

    // 1. Web Browser SpeechRecognition
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const SpeechRec =
        (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

      if (typeof SpeechRec === 'function') {
        const rec = new (SpeechRec as new () => {
          continuous: boolean;
          interimResults: boolean;
          lang: string;
          onresult: (e: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
          stop: () => void;
        })();
        rec.continuous = false;
        rec.interimResults = true;
        rec.lang = 'en-US';
        rec.onresult = (event) => {
          let interim = '';
          let finalChunk = '';
          for (let i = 0; i < event.results.length; i++) {
            const item = event.results[i];
            if (item.isFinal) finalChunk += item[0].transcript + ' ';
            else interim += item[0].transcript + ' ';
          }
          setLiveTranscript((finalChunk + interim).trim());
          if (finalChunk.trim()) {
            const spoken = finalChunk.trim();
            setLiveTranscript('');
            rec.stop();
            setListening(false);
            sendTurn(spoken);
          }
        };
        rec.onerror = () => setListening(false);
        rec.onend = () => setListening(false);
        webRecRef.current = rec;
        rec.start();
        setListening(true);
        return;
      }
    }

    // 2. Native iOS / Android (Development Build with expo-speech-recognition)
    const mod = nativeSpeechRec?.ExpoSpeechRecognitionModule;
    if (mod) {
      try {
        const perm = await mod.requestPermissionsAsync();
        if (!perm.granted) {
          setError('Speech recognition permission denied on device.');
          return;
        }
        setListening(true);
        setLiveTranscript('');
        mod.start({ lang: 'en-US', interimResults: true, continuous: false });
        return;
      } catch {
        // Fall through if running inside Expo Go without native binary
      }
    }

    setError(
      'Direct phone mic STT requires a Development Build (npx expo run:android or eas build --profile development) because Expo Go does not bundle native speech recognition.'
    );
  }, [micPermission?.granted, requestMicPermission, sendTurn]);

  useEffect(() => {
    startDirectListeningRef.current = startDirectListening;
  }, [startDirectListening]);

  const toggleLiveMic = async () => {
    if (listening) {
      webRecRef.current?.stop();
      try {
        nativeSpeechRec?.ExpoSpeechRecognitionModule?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      if (liveTranscript.trim()) {
        const spoken = liveTranscript.trim();
        setLiveTranscript('');
        await sendTurn(spoken);
      }
      return;
    }
    await startDirectListening();
  };

  const handleToggleCamera = async () => {
    if (!camPermission?.granted) {
      await requestCamPermission();
      setCameraOn(true);
      return;
    }
    setCameraOn((v) => !v);
  };

  const lastAiLine = [...messages].reverse().find((m) => m.sender === 'AI')?.text;

  return (
    <GameShell
      title="AI Debate Arena (Face-to-Face)"
      sessionId={params.sessionId}
      syncMode={params.syncMode ?? 'LIVE'}
      format={params.format ?? '1V1'}
      scoreA={scoreA}
      scoreB={15}
      labelA="Your Logic"
      labelB="Maya AI"
    >
      <AiAvatar
        name="Maya • AI Debate Opponent"
        isSpeaking={isSpeaking}
        isThinking={loading}
        currentLine={lastAiLine}
        studentName={session?.display_name ?? 'You'}
        stance={stance}
        cameraGranted={!!camPermission?.granted}
        cameraOn={cameraOn}
        onToggleCamera={handleToggleCamera}
      />

      {/* Direct Voice-to-Voice Controls */}
      <View
        style={{
          backgroundColor: '#ECFDF5',
          borderRadius: 14,
          padding: 12,
          marginBottom: 12,
          gap: 8,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
            <ShieldCheck size={16} color="#059669" />
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#059669' }}>
              Child-Safe Guardrail • Tier {tier}
            </Text>
          </View>
          <Badge label={`${Math.floor(roundSeconds / 60)}:${String(roundSeconds % 60).padStart(2, '0')} • ${quota}/hr`} tone="primary" />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Pressable
            onPress={toggleLiveMic}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: listening ? '#DC2626' : '#1D4ED8',
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 999,
            }}
          >
            {listening ? <MicOff size={14} color="#FFFFFF" /> : <Mic size={14} color="#FFFFFF" />}
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#FFFFFF' }}>
              {listening ? 'Listening… Tap to Send' : 'Speak Live (Direct Mic)'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setAutoListen((v) => !v)}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 999,
              backgroundColor: autoListen ? '#059669' : '#E2E8F0',
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: autoListen ? '#FFFFFF' : '#475569' }}>
              {autoListen ? 'Auto-Reply Loop: ON' : 'Loop: OFF'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              if (voiceEnabled) stopVoice();
              setVoiceEnabled((v) => !v);
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: voiceEnabled ? '#0F172A' : '#E2E8F0',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 999,
            }}
          >
            {voiceEnabled ? <Volume2 size={14} color="#FFFFFF" /> : <VolumeX size={14} color="#475569" />}
            <Text style={{ fontSize: 12, fontWeight: '700', color: voiceEnabled ? '#FFFFFF' : '#475569' }}>
              {voiceEnabled ? 'Voice ON' : 'Muted'}
            </Text>
          </Pressable>

          {isSpeaking && (
            <Pressable
              onPress={stopVoice}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                backgroundColor: '#EF4444',
                paddingHorizontal: 10,
                paddingVertical: 8,
                borderRadius: 999,
              }}
            >
              <Square size={11} color="#FFFFFF" />
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF' }}>Stop</Text>
            </Pressable>
          )}
        </View>

        {!!liveTranscript && (
          <Text style={{ fontSize: 12, color: '#0F172A', fontWeight: '600', marginTop: 2 }}>
            Heard: "{liveTranscript}"
          </Text>
        )}
      </View>

      {/* Stance Selector */}
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
        {(['FOR', 'AGAINST'] as const).map((s) => (
          <Pressable
            key={s}
            onPress={() => setStance(s)}
            style={{
              flex: 1,
              paddingVertical: 8,
              borderRadius: 10,
              alignItems: 'center',
              backgroundColor: stance === s ? '#1D4ED8' : '#FFFFFF',
              borderWidth: 1,
              borderColor: stance === s ? '#1D4ED8' : '#CBD5E1',
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '800', color: stance === s ? '#FFFFFF' : '#0F172A' }}>
              Stance: {s}
            </Text>
          </Pressable>
        ))}
      </View>

      {error && <ErrorBanner message={error} />}

      {/* Debate Transcript */}
      <View style={{ gap: 10, marginBottom: 14 }}>
        {messages.map((m, idx) => (
          <View
            key={idx}
            style={{
              alignSelf: m.sender === 'STUDENT' ? 'flex-end' : 'flex-start',
              maxWidth: '90%',
              backgroundColor: m.sender === 'STUDENT' ? '#1D4ED8' : '#FFFFFF',
              padding: 12,
              borderRadius: 14,
              borderWidth: m.sender === 'AI' ? 1 : 0,
              borderColor: '#E2E8F0',
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 10, fontWeight: '800', color: m.sender === 'STUDENT' ? '#BFDBFE' : '#64748B', marginBottom: 4 }}>
                {m.sender === 'STUDENT' ? 'YOU' : 'MAYA (AI)'}
              </Text>
              {m.sender === 'AI' && (
                <Pressable onPress={() => speakText(m.text, false)} hitSlop={8}>
                  <Volume2 size={14} color="#1D4ED8" />
                </Pressable>
              )}
            </View>
            <Text style={{ color: m.sender === 'STUDENT' ? '#FFFFFF' : '#0F172A', fontSize: 14, lineHeight: 20 }}>
              {m.text}
            </Text>
            {m.note && (
              <Text style={{ color: '#059669', fontSize: 11, fontWeight: '700', marginTop: 6 }}>{m.note}</Text>
            )}
          </View>
        ))}
      </View>

      {/* Quick Rebuttal Prompts */}
      <Text style={{ fontSize: 11, fontWeight: '700', color: '#64748B', marginBottom: 6 }}>
        QUICK LIVE ARGUMENTS (TAP TO DEBATE)
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {quickArgs.map((arg) => (
            <Pressable
              key={arg}
              onPress={() => sendTurn(arg)}
              style={{
                backgroundColor: '#EFF6FF',
                borderWidth: 1,
                borderColor: '#BFDBFE',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 12,
                maxWidth: 230,
              }}
            >
              <Text numberOfLines={2} style={{ fontSize: 12, fontWeight: '600', color: '#1E40AF' }}>
                {arg}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Input Box */}
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#E2E8F0' }}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Or type your argument here..."
          multiline
          style={{ minHeight: 54, fontSize: 14, color: '#0F172A', marginBottom: 10 }}
        />
        <Button
          label={loading ? 'Maya Thinking...' : 'Send & Hear Maya Reply'}
          icon={<Mic size={16} color="#FFFFFF" />}
          onPress={() => sendTurn()}
          loading={loading}
        />
      </View>
    </GameShell>
  );
}
