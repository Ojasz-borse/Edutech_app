import React from 'react';
import { Text, View } from 'react-native';
import { create } from 'zustand';
import { CheckCircle2, AlertCircle } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ToastState {
  message: string | null;
  type: 'success' | 'error';
  show: (message: string, type?: 'success' | 'error') => void;
}

export const useToast = create<ToastState>((set) => ({
  message: null,
  type: 'success',
  show: (message, type = 'success') => {
    set({ message, type });
    setTimeout(() => {
      set({ message: null });
    }, 3000);
  },
}));

export function ToastHost() {
  const { message, type } = useToast();
  const insets = useSafeAreaInsets();
  if (!message) return null;

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        bottom: Math.max(insets.bottom, 16) + 74,
        left: 16,
        right: 16,
        zIndex: 100,
        backgroundColor: type === 'success' ? '#0F172A' : '#DC2626',
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
      }}
    >
      {type === 'success' ? <CheckCircle2 size={18} color="#34D399" /> : <AlertCircle size={18} color="#FFFFFF" />}
      <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '700', flex: 1 }}>{message}</Text>
    </View>
  );
}
