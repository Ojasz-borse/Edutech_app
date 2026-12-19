import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { LogOut, Phone, Sparkles } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { getTierTheme } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';

export default function StudentProfileScreen() {
  const { session, overrideStudentGrade, logout } = useAuth();
  const grade = session?.class_grade ?? 6;
  const theme = getTierTheme(grade);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <Card radius={theme.cardRadius} bg={theme.surface} borderColor={theme.border} style={{ marginBottom: 14 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: theme.ink }}>{session?.display_name}</Text>
        <Text style={{ fontSize: 13, color: theme.muted, marginTop: 4 }}>
          {session?.school_name} ({session?.school_code})
        </Text>
        <Text style={{ fontSize: 13, color: theme.muted, marginTop: 2 }}>
          Class {grade} • Roll {session?.roll_number ?? '—'}
        </Text>
      </Card>

      <Card radius={theme.cardRadius} bg={theme.surface} borderColor={theme.border} style={{ marginBottom: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Phone size={18} color={theme.primary} />
          <Text style={{ fontSize: 15, fontWeight: '800', color: theme.ink }}>Parent Alert Contact</Text>
        </View>
        <Text style={{ fontSize: 13, color: theme.muted }}>
          SMS & Email attendance alarms are sent automatically when marked Absent or Late.
        </Text>
      </Card>

      <Card radius={theme.cardRadius} bg={theme.surface} borderColor={theme.border} style={{ marginBottom: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Sparkles size={18} color={theme.primary} />
          <Text style={{ fontSize: 15, fontWeight: '800', color: theme.ink }}>Preview Grade Tier UI</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[
            { g: 3, label: 'Tier 1 (Gr 3)' },
            { g: 6, label: 'Tier 2 (Gr 6)' },
            { g: 9, label: 'Tier 3 (Gr 9)' },
          ].map((item) => (
            <Pressable
              key={item.g}
              onPress={() => overrideStudentGrade(item.g)}
              style={{
                flex: 1,
                paddingVertical: 10,
                borderRadius: 12,
                alignItems: 'center',
                backgroundColor: grade === item.g ? theme.primary : theme.surfaceAlt,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  color: grade === item.g ? theme.primaryText : theme.tier === 3 ? '#F8FAFC' : theme.ink,
                }}
              >
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Button
        label="Log Out"
        variant="danger"
        icon={<LogOut size={18} color="#FFFFFF" />}
        onPress={() => {
          logout();
          router.replace('/(auth)/welcome' as never);
        }}
      />
    </ScrollView>
  );
}
