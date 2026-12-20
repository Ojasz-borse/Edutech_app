import React from 'react';
import { View, ViewProps } from 'react-native';
import { SAAS_THEME } from '@/theme/tiers';

export function Card({
  children,
  style,
  radius = 18,
  bg = SAAS_THEME.surface,
  borderColor = SAAS_THEME.border,
  accentColor,
  ...rest
}: ViewProps & {
  children: React.ReactNode;
  radius?: number;
  bg?: string;
  borderColor?: string;
  accentColor?: string;
}) {
  return (
    <View
      style={[
        {
          backgroundColor: bg,
          borderRadius: radius,
          borderWidth: 1,
          borderColor,
          padding: 16,
          shadowColor: '#0F172A',
          shadowOpacity: 0.07,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          elevation: 3,
          overflow: 'hidden',
        },
        accentColor ? { borderTopWidth: 3, borderTopColor: accentColor } : null,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}
