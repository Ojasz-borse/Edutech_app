import React from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SAAS_THEME } from '@/theme/tiers';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  label,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  color,
  minHeight = 48,
  icon,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  color?: string;
  minHeight?: number;
  icon?: React.ReactNode;
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const bg =
    variant === 'primary'
      ? color ?? SAAS_THEME.primary
      : variant === 'danger'
        ? SAAS_THEME.danger
        : variant === 'secondary'
          ? '#F1F5F9'
          : 'transparent';

  const isLightCyan = bg.toUpperCase() === '#38BDF8';
  const fg =
    variant === 'primary' || variant === 'danger'
      ? isLightCyan
        ? '#0F172A'
        : '#FFFFFF'
      : SAAS_THEME.ink;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.965);
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}
      disabled={disabled || loading}
      style={[
        {
          minHeight,
          borderRadius: 14,
          backgroundColor: bg,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: SAAS_THEME.border,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 16,
          opacity: disabled || loading ? 0.55 : 1,
          flexDirection: 'row',
          gap: 8,
          ...(variant === 'primary' || variant === 'danger'
            ? {
                shadowColor: bg,
                shadowOpacity: 0.25,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 4 },
                elevation: 3,
              }
            : null),
        },
        animStyle,
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={fg} /> : icon}
      <Text style={{ color: fg, fontSize: 15, fontWeight: '800', letterSpacing: 0.2 }}>{label}</Text>
    </AnimatedPressable>
  );
}
