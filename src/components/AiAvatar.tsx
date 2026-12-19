import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { CameraView } from 'expo-camera';
import { Camera, CameraOff } from 'lucide-react-native';
import { Badge } from './Badge';

export function AiAvatar({
  name = 'Maya • AI Debate Opponent',
  isSpeaking,
  isThinking,
  currentLine,
  studentName = 'You',
  stance = 'FOR',
  accentColor = '#1D4ED8',
  cameraGranted = false,
  cameraOn = true,
  onToggleCamera,
}: {
  name?: string;
  isSpeaking: boolean;
  isThinking: boolean;
  currentLine?: string;
  studentName?: string;
  stance?: 'FOR' | 'AGAINST';
  accentColor?: string;
  cameraGranted?: boolean;
  cameraOn?: boolean;
  onToggleCamera?: () => void;
}) {
  const [mouthOpen, setMouthOpen] = useState(0);
  const [blink, setBlink] = useState(false);

  const bob = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    bob.value = withRepeat(
      withSequence(
        withTiming(-4, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
        withTiming(2, { duration: 1400, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, [bob]);

  useEffect(() => {
    if (isSpeaking) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.07, { duration: 260 }),
          withTiming(0.98, { duration: 260 })
        ),
        -1,
        true
      );
    } else {
      pulse.value = withTiming(1, { duration: 200 });
    }
  }, [isSpeaking, pulse]);

  useEffect(() => {
    const interval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
    }, 3400);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isSpeaking) {
      setMouthOpen(0);
      return;
    }
    const interval = setInterval(() => {
      setMouthOpen((prev) => (prev + 1) % 3);
    }, 145);
    return () => clearInterval(interval);
  }, [isSpeaking]);

  const headStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value }],
  }));

  const auraStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const statusLabel = isThinking
    ? 'THINKING…'
    : isSpeaking
      ? 'SPEAKING LIVE'
      : 'YOUR TURN';

  const statusTone = isThinking ? 'warning' : isSpeaking ? 'success' : 'primary';

  return (
    <View
      style={{
        backgroundColor: '#0B1120',
        borderRadius: 22,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1.5,
        borderColor: isSpeaking ? '#34D399' : '#1E293B',
        overflow: 'hidden',
      }}
    >
      {/* Top Stage Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <Text style={{ color: '#F8FAFC', fontSize: 13, fontWeight: '800' }}>{name}</Text>
        <Badge label={statusLabel} tone={statusTone} />
      </View>

      {/* Center Face-to-Face Portrait + PiP Student Tile */}
      <View style={{ height: 176, alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <Animated.View
          style={[
            {
              position: 'absolute',
              width: 152,
              height: 152,
              borderRadius: 999,
              borderWidth: 2.5,
              borderColor: isSpeaking ? '#34D399' : accentColor,
              backgroundColor: isSpeaking ? 'rgba(52,211,153,0.12)' : 'rgba(59,130,246,0.10)',
            },
            auraStyle,
          ]}
        />

        <Animated.View style={headStyle}>
          <Svg width={144} height={144} viewBox="0 0 100 100">
            <Path d="M 16 98 C 16 74, 84 74, 84 98 Z" fill={accentColor} />
            <Path d="M 41 75 L 50 92 L 59 75 Z" fill="#FFFFFF" />
            <Rect x={43} y={64} width={14} height={14} rx={6} fill="#F3C6A5" />
            <Circle cx={50} cy={42} r={26} fill="#1E293B" />
            <Ellipse cx={50} cy={46} rx={20} ry={23} fill="#F7D3B5" />
            <Path d="M 28 40 C 32 22, 68 20, 72 40 C 62 30, 38 30, 28 40 Z" fill="#1E293B" />
            <Path
              d={isThinking ? 'M 36 37 Q 41 34 45 37' : 'M 36 38 Q 41 36 45 38'}
              stroke="#1E293B"
              strokeWidth={2}
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d={isThinking ? 'M 55 37 Q 59 34 64 37' : 'M 55 38 Q 59 36 64 38'}
              stroke="#1E293B"
              strokeWidth={2}
              fill="none"
              strokeLinecap="round"
            />
            {blink ? (
              <>
                <Path d="M 37 44 L 44 44" stroke="#0F172A" strokeWidth={2.2} strokeLinecap="round" />
                <Path d="M 56 44 L 63 44" stroke="#0F172A" strokeWidth={2.2} strokeLinecap="round" />
              </>
            ) : (
              <>
                <Circle cx={40.5} cy={44} r={3} fill="#0F172A" />
                <Circle cx={59.5} cy={44} r={3} fill="#0F172A" />
                <Circle cx={41.5} cy={43} r={1} fill="#FFFFFF" />
                <Circle cx={60.5} cy={43} r={1} fill="#FFFFFF" />
              </>
            )}
            <Path d="M 50 45 L 48.5 52 L 51.5 52" stroke="#D9A07B" strokeWidth={1.6} fill="none" strokeLinecap="round" />
            {mouthOpen === 0 && (
              <Path d="M 43 57 Q 50 61 57 57" stroke="#9F1239" strokeWidth={2.4} fill="none" strokeLinecap="round" />
            )}
            {mouthOpen === 1 && <Ellipse cx={50} cy={58} rx={6} ry={3.2} fill="#9F1239" />}
            {mouthOpen === 2 && <Ellipse cx={50} cy={58.5} rx={7} ry={5.2} fill="#881337" />}
          </Svg>
        </Animated.View>

        {/* Student Live Front-Camera Picture-in-Picture Tile */}
        <Pressable
          onPress={onToggleCamera}
          style={{
            position: 'absolute',
            right: 4,
            bottom: 4,
            width: 78,
            height: 98,
            backgroundColor: '#1E293B',
            borderRadius: 14,
            borderWidth: 1.5,
            borderColor: cameraGranted && cameraOn ? '#34D399' : '#334155',
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {cameraGranted && cameraOn ? (
            <CameraView style={{ width: '100%', height: '100%' }} facing="front" />
          ) : (
            <View style={{ alignItems: 'center', padding: 6 }}>
              {cameraOn ? <Camera size={18} color="#38BDF8" /> : <CameraOff size={18} color="#94A3B8" />}
              <Text style={{ color: '#CBD5E1', fontSize: 9, fontWeight: '700', textAlign: 'center', marginTop: 4 }}>
                {cameraGranted ? 'Cam Off' : 'Enable Cam'}
              </Text>
            </View>
          )}
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: 'rgba(15,23,42,0.75)',
              paddingVertical: 2,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#F8FAFC', fontSize: 9, fontWeight: '800' }} numberOfLines={1}>
              {studentName.split(' ')[0]} • {stance}
            </Text>
          </View>
        </Pressable>
      </View>

      {/* Live Subtitle Captions */}
      <View
        style={{
          backgroundColor: 'rgba(15,23,42,0.9)',
          borderRadius: 12,
          padding: 10,
          marginTop: 6,
          borderWidth: 1,
          borderColor: '#1E293B',
        }}
      >
        <Text style={{ color: '#E2E8F0', fontSize: 13, lineHeight: 18, textAlign: 'center' }}>
          {isThinking
            ? 'Maya is thinking of a response...'
            : currentLine ?? 'Tap a quick argument or type your point to debate live!'}
        </Text>
      </View>
    </View>
  );
}
