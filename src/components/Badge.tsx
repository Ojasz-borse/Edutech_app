import React from 'react';
import { Text, View } from 'react-native';
import { SAAS_THEME } from '@/theme/tiers';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  const palette = {
    neutral: { bg: '#F1F5F9', fg: '#334155' },
    primary: { bg: SAAS_THEME.primarySoft, fg: SAAS_THEME.primary },
    success: { bg: SAAS_THEME.successSoft, fg: SAAS_THEME.success },
    warning: { bg: SAAS_THEME.warningSoft, fg: SAAS_THEME.warning },
    danger: { bg: SAAS_THEME.dangerSoft, fg: SAAS_THEME.danger },
  }[tone];

  return (
    <View
      style={{
        backgroundColor: palette.bg,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ color: palette.fg, fontSize: 11, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}
