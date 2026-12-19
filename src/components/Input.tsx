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

  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 13, fontWeight: '600', color: SAAS_THEME.ink, marginBottom: 6 }}>
        {label}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 48,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: error ? SAAS_THEME.danger : SAAS_THEME.border,
          backgroundColor: '#FFFFFF',
          paddingHorizontal: 12,
        }}
      >
        <TextInput
          placeholderTextColor="#94A3B8"
          secureTextEntry={hidden}
          style={{ flex: 1, fontSize: 15, color: SAAS_THEME.ink }}
          {...props}
        />
        {isPassword && (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8}>
            {hidden ? <Eye size={18} color={SAAS_THEME.muted} /> : <EyeOff size={18} color={SAAS_THEME.muted} />}
          </Pressable>
        )}
      </View>
      {!!error && (
        <Text style={{ color: SAAS_THEME.danger, fontSize: 12, marginTop: 4, fontWeight: '500' }}>
          {error}
        </Text>
      )}
    </View>
  );
}
