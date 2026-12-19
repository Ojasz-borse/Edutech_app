import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewProps,
} from 'react-native';
import { SAAS_THEME } from '@/theme/tiers';

export function SaasCard({
  children,
  style,
  ...rest
}: ViewProps & { children: React.ReactNode }) {
  return (
    <View
      style={[
        {
          backgroundColor: SAAS_THEME.surface,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: SAAS_THEME.border,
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

export function StatusPill({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
}) {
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
      <Text style={{ color: palette.fg, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

export function AppButton({
  label,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  color,
  minHeight = 46,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  color?: string;
  minHeight?: number;
}) {
  const bg =
    variant === 'primary'
      ? color ?? SAAS_THEME.primary
      : variant === 'danger'
        ? SAAS_THEME.danger
        : variant === 'secondary'
          ? '#F1F5F9'
          : 'transparent';
  const fg =
    variant === 'primary' || variant === 'danger'
      ? '#FFFFFF'
      : SAAS_THEME.ink;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => ({
        minHeight,
        borderRadius: 12,
        backgroundColor: bg,
        borderWidth: variant === 'ghost' ? 1 : 0,
        borderColor: SAAS_THEME.border,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
        opacity: disabled || loading ? 0.55 : pressed ? 0.85 : 1,
        flexDirection: 'row',
        gap: 8,
      })}
    >
      {loading && <ActivityIndicator size="small" color={fg} />}
      <Text style={{ color: fg, fontSize: 15, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

export function FormField({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 13, fontWeight: '600', color: SAAS_THEME.ink, marginBottom: 6 }}>
        {label}
      </Text>
      <TextInput
        placeholderTextColor="#94A3B8"
        style={{
          minHeight: 46,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: error ? SAAS_THEME.danger : SAAS_THEME.border,
          backgroundColor: '#FFFFFF',
          paddingHorizontal: 12,
          fontSize: 15,
          color: SAAS_THEME.ink,
        }}
        {...props}
      />
      {!!error && (
        <Text style={{ color: SAAS_THEME.danger, fontSize: 12, marginTop: 4, fontWeight: '500' }}>
          {error}
        </Text>
      )}
    </View>
  );
}

export function SkeletonBlock({ height = 72 }: { height?: number }) {
  return (
    <View
      style={{
        height,
        borderRadius: 12,
        backgroundColor: '#E2E8F0',
        marginBottom: 12,
        opacity: 0.7,
      }}
    />
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View
      style={{
        backgroundColor: SAAS_THEME.dangerSoft,
        borderColor: '#FECACA',
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
      }}
    >
      <Text style={{ color: SAAS_THEME.danger, fontSize: 13, fontWeight: '600' }}>{message}</Text>
      {onRetry && (
        <Pressable onPress={onRetry} style={{ marginTop: 8 }}>
          <Text style={{ color: SAAS_THEME.danger, fontWeight: '700', textDecorationLine: 'underline' }}>
            Retry
          </Text>
        </Pressable>
      )}
    </View>
  );
}

export function EmptyState({
  title,
  subtitle,
  dark = false,
}: {
  title: string;
  subtitle: string;
  dark?: boolean;
}) {
  return (
    <View style={{ padding: 24, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 16, fontWeight: '700', color: dark ? '#F8FAFC' : SAAS_THEME.ink }}>
        {title}
      </Text>
      <Text
        style={{
          fontSize: 13,
          color: dark ? '#94A3B8' : SAAS_THEME.muted,
          textAlign: 'center',
          marginTop: 4,
        }}
      >
        {subtitle}
      </Text>
    </View>
  );
}
