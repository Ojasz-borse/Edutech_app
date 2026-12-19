import React from 'react';
import { View, ViewProps } from 'react-native';
import { SAAS_THEME } from '@/theme/tiers';

export function Card({
  children,
  style,
  radius = 16,
  bg = SAAS_THEME.surface,
  borderColor = SAAS_THEME.border,
  ...rest
}: ViewProps & {
  children: React.ReactNode;
  radius?: number;
  bg?: string;
  borderColor?: string;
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
          shadowOpacity: 0.04,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}
