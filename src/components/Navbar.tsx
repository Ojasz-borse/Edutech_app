import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, Search, X } from 'lucide-react-native';
import { useAuthStore } from '@/store/useAuthStore';
import { useDevStore } from '@/store/useDevStore';
import { getTierTheme, SAAS_THEME } from '@/theme/tiers';
import { Badge } from './Badge';
import { INITIAL_NOTIFICATION_LOGS } from '@/api/fixtures';

export function Navbar({
  onSearchPress,
}: {
  onSearchPress?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const session = useAuthStore((s) => s.session);
  const setSwitcherOpen = useDevStore((s) => s.setSwitcherOpen);
  const [notifOpen, setNotifOpen] = useState(false);

  const isStudent = session?.role === 'STUDENT';
  const theme = isStudent ? getTierTheme(session?.class_grade) : null;

  const bg = theme ? theme.surface : SAAS_THEME.surface;
  const ink = theme ? theme.ink : SAAS_THEME.ink;
  const border = theme ? theme.border : SAAS_THEME.border;
  const accent = theme ? theme.primary : SAAS_THEME.primary;

  const initials = (session?.display_name ?? 'CE')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const greeting =
    session?.role === 'SCHOOL_ADMIN'
      ? session.school_name
      : `Hi, ${session?.display_name?.split(' ')[0] ?? 'User'} 👋`;

  const roleBadge =
    session?.role === 'STUDENT'
      ? `Class ${session.class_grade} • Tier ${theme?.tier}`
      : session?.role === 'TEACHER'
        ? `Teacher • Class ${session.class_grade ?? 6}`
        : `Admin • ${session?.school_code ?? 'XYZ-4821'}`;

  return (
    <>
      <View
        style={{
          paddingTop: Math.max(insets.top, 10) + 6,
          paddingBottom: 12,
          paddingHorizontal: 16,
          backgroundColor: bg,
          borderBottomWidth: 1,
          borderBottomColor: border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          shadowColor: '#0F172A',
          shadowOpacity: 0.04,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 2 },
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 999,
              backgroundColor: accent,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: theme?.tier === 3 ? '#0F172A' : '#FFFFFF', fontWeight: '800', fontSize: 14 }}>
              {initials}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ fontSize: 16, fontWeight: '800', color: ink }}>
              {greeting}
            </Text>
            <View style={{ marginTop: 2 }}>
              <Badge label={roleBadge} tone="primary" />
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Pressable
            onPress={() => (onSearchPress ? onSearchPress() : setSwitcherOpen(true))}
            hitSlop={8}
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              backgroundColor: theme ? theme.surfaceAlt : '#F1F5F9',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Search size={18} color={ink} />
          </Pressable>

          <Pressable
            onPress={() => setNotifOpen(true)}
            hitSlop={8}
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              backgroundColor: theme ? theme.surfaceAlt : '#F1F5F9',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Bell size={18} color={ink} />
            <View
              style={{
                position: 'absolute',
                top: 7,
                right: 8,
                width: 8,
                height: 8,
                borderRadius: 999,
                backgroundColor: '#EF4444',
              }}
            />
          </Pressable>
        </View>
      </View>

      <Modal visible={notifOpen} transparent animationType="slide" onRequestClose={() => setNotifOpen(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' }}>
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 20,
              maxHeight: '75%',
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: SAAS_THEME.ink }}>Notifications</Text>
              <Pressable onPress={() => setNotifOpen(false)} hitSlop={8}>
                <X size={20} color={SAAS_THEME.muted} />
              </Pressable>
            </View>
            <ScrollView>
              {INITIAL_NOTIFICATION_LOGS.map((n) => (
                <View
                  key={n.log_id}
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: SAAS_THEME.border,
                    marginBottom: 8,
                    backgroundColor: '#F8FAFC',
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text style={{ fontWeight: '700', color: SAAS_THEME.ink }}>{n.student_name}</Text>
                    <Badge label={`${n.channel} • ${n.status}`} tone={n.status === 'SENT' ? 'success' : 'danger'} />
                  </View>
                  <Text style={{ fontSize: 12, color: SAAS_THEME.muted }}>{n.message_preview}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}
