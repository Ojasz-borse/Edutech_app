import React, { useState } from 'react';
import { Pressable, Text, TextInput, TextInputProps, View } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { SAAS_THEME } from '@/theme/tiers';

export function Input({
  label,
  error,
  isPassword = false,
  ...props
}: TextInputProps & { label: string; error?: string; isPassword?: boolean }) {
  const [hidden, setHidden] = useState(isPassword);
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 12, fontWeight: '700', color: SAAS_THEME.muted, letterSpacing: 0.3, marginBottom: 6 }}>
        {label.toUpperCase()}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 50,
          borderRadius: 14,
          borderWidth: focused ? 1.5 : 1,
          borderColor: error ? SAAS_THEME.danger : focused ? SAAS_THEME.primary : '#E2E8F0',
          backgroundColor: focused ? '#FFFFFF' : '#F8FAFC',
          paddingHorizontal: 14,
          shadowColor: focused ? SAAS_THEME.primary : '#0F172A',
          shadowOpacity: focused ? 0.08 : 0.02,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
        }}
      >
        <TextInput
          placeholderTextColor="#94A3B8"
          secureTextEntry={hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ flex: 1, fontSize: 15, fontWeight: '500', color: SAAS_THEME.ink }}
          {...props}
        />
        {isPassword && (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8}>
            {hidden ? <Eye size={18} color={SAAS_THEME.muted} /> : <EyeOff size={18} color={SAAS_THEME.muted} />}
          </Pressable>
        )}
      </View>
      {!!error && (
        <Text style={{ color: SAAS_THEME.danger, fontSize: 12, marginTop: 4, fontWeight: '600' }}>
          {error}
        </Text>
      )}
    </View>
  );
}
