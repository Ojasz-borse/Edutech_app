import React, { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  GraduationCap,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { NotificationLog, School, SchoolSubscription } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { SkeletonBlock } from '@/components/ui';
import { useToast } from '@/components/Toast';

export default function AdminDashboardScreen() {
  const { session } = useAuth();
  const showToast = useToast((s) => s.show);
  const [loading, setLoading] = useState(true);
  const [school, setSchool] = useState<School | null>(null);
  const [sub, setSub] = useState<SchoolSubscription | null>(null);
  const [teacherCount, setTeacherCount] = useState(0);
  const [studentCount, setStudentCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [recentLogs, setRecentLogs] = useState<NotificationLog[]>([]);

  const load = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    try {
      const data = await mockClient.getSchoolSummary(session.school_id);
      setSchool(data.school);
      setSub(data.subscription);
      setTeacherCount(data.teachers.length);
      setStudentCount(data.students.length);
      const pending =
        data.teachers.filter((t) => t.approval_status === 'PENDING').length +
        data.students.filter((s) => s.approval_status === 'PENDING').length;
      setPendingCount(pending);
      setRecentLogs(data.notification_logs.slice(0, 3));
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    load();
  }, [load]);

  const copySchoolCode = () => {
    const code = school?.school_code || session?.school_code || '';
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    showToast(`Copied School Code: ${code}`);
  };

  const teacherPct = sub ? Math.min(100, Math.round((sub.active_teachers / Math.max(sub.max_teachers, 1)) * 100)) : 0;
  const studentPct = sub ? Math.min(100, Math.round((sub.active_students / Math.max(sub.max_students, 1)) * 100)) : 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {loading ? (
        <>
          <SkeletonBlock height={140} />
          <SkeletonBlock height={110} />
          <SkeletonBlock height={140} />
        </>
      ) : (
        <>
          {/* Institution Hero Banner */}
          <View
            style={{
              backgroundColor: '#0F172A',
              borderRadius: 22,
              padding: 20,
              marginBottom: 16,
              overflow: 'hidden',
              shadowColor: '#0F172A',
              shadowOpacity: 0.18,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 6 },
              elevation: 5,
            }}
          >
            <View
              style={{
                position: 'absolute',
                top: -30,
                right: -24,
                width: 120,
                height: 120,
                borderRadius: 60,
                backgroundColor: '#2563EB',
                opacity: 0.22,
              }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: '#1D4ED8', alignItems: 'center', justifyContent: 'center' }}>
                  <Building2 size={18} color="#FFFFFF" />
                </View>
                <Text style={{ color: '#94A3B8', fontSize: 11, fontWeight: '800', letterSpacing: 0.8 }}>
                  INSTITUTION OVERVIEW
                </Text>
              </View>
              {sub && <Badge label={`${sub.plan_tier} • ${sub.status}`} tone="success" />}
            </View>

            <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '900' }}>
              {school?.school_name || session?.school_name || 'Your Institution'}
            </Text>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 12 }}>
              <Pressable
                onPress={copySchoolCode}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: 'rgba(56,189,248,0.16)',
                  borderWidth: 1,
                  borderColor: 'rgba(56,189,248,0.4)',
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 99,
                }}
              >
                <Text style={{ color: '#38BDF8', fontSize: 12, fontWeight: '800' }}>
                  Code: {school?.school_code || session?.school_code}
                </Text>
                <Copy size={12} color="#38BDF8" />
              </Pressable>

              {school && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 5,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 99,
                  }}
                >
                  <Clock size={12} color="#CBD5E1" />
                  <Text style={{ color: '#CBD5E1', fontSize: 11, fontWeight: '700' }}>
                    {school.school_start_time} – {school.school_end_time}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* 4 KPI Cards with Icons */}
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
            <Card accentColor="#2563EB" style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: SAAS_THEME.muted }}>TEACHERS</Text>
                <Users size={16} color="#2563EB" />
              </View>
              <Text style={{ fontSize: 28, fontWeight: '900', color: SAAS_THEME.ink, marginTop: 6, fontVariant: ['tabular-nums'] }}>
                {teacherCount}
              </Text>
            </Card>
            <Card accentColor="#10B981" style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: SAAS_THEME.muted }}>STUDENTS</Text>
                <GraduationCap size={16} color="#10B981" />
              </View>
              <Text style={{ fontSize: 28, fontWeight: '900', color: SAAS_THEME.ink, marginTop: 6, fontVariant: ['tabular-nums'] }}>
                {studentCount}
              </Text>
            </Card>
          </View>

          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
            <Card accentColor="#F59E0B" style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: SAAS_THEME.muted }}>PENDING APPROVAL</Text>
                <UserCheck size={16} color="#F59E0B" />
              </View>
              <Text style={{ fontSize: 28, fontWeight: '900', color: '#D97706', marginTop: 6 }}>{pendingCount}</Text>
            </Card>
            <Card accentColor="#7C3AED" style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: SAAS_THEME.muted }}>ALERTS SENT</Text>
                <Bell size={16} color="#7C3AED" />
              </View>
              <Text style={{ fontSize: 28, fontWeight: '900', color: '#7C3AED', marginTop: 6 }}>{recentLogs.length}</Text>
            </Card>
          </View>

          {/* Quick Actions */}
          <Text style={{ fontSize: 12, fontWeight: '800', color: SAAS_THEME.muted, letterSpacing: 0.6, marginBottom: 8 }}>
            QUICK ACTIONS
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
            {[
              { label: 'Members', route: '/(admin)/members', icon: <Users size={16} color="#2563EB" />, bg: '#EFF6FF' },
              { label: 'Parent Alerts', route: '/(admin)/alerts', icon: <Bell size={16} color="#7C3AED" />, bg: '#F5F3FF' },
              { label: 'Billing & Plan', route: '/(admin)/billing', icon: <CreditCard size={16} color="#059669" />, bg: '#ECFDF5' },
              { label: 'Settings', route: '/(admin)/settings', icon: <Settings size={16} color="#475569" />, bg: '#F1F5F9' },
            ].map((item) => (
              <Pressable
                key={item.label}
                onPress={() => router.push(item.route as never)}
                style={{
                  width: '48%',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 14,
                  padding: 12,
                  borderWidth: 1,
                  borderColor: SAAS_THEME.border,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: item.bg, alignItems: 'center', justifyContent: 'center' }}>
                  {item.icon}
                </View>
                <Text style={{ fontSize: 13, fontWeight: '800', color: SAAS_THEME.ink }}>{item.label}</Text>
              </Pressable>
            ))}
          </View>

          {/* Seat Utilization & Plan Features */}
          {sub && (
            <Card style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink }}>Seat Utilization & Features</Text>
                <ShieldCheck size={18} color={SAAS_THEME.success} />
              </View>

              <View style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ fontSize: 13, color: SAAS_THEME.muted }}>Teacher Seats</Text>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: SAAS_THEME.ink, fontVariant: ['tabular-nums'] }}>
                    {sub.active_teachers} / {sub.max_teachers}
                  </Text>
                </View>
                <View style={{ height: 8, borderRadius: 99, backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
                  <View style={{ width: `${teacherPct}%`, height: '100%', backgroundColor: SAAS_THEME.primary }} />
                </View>
              </View>

              <View style={{ marginBottom: 14 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ fontSize: 13, color: SAAS_THEME.muted }}>Student Seats</Text>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: SAAS_THEME.ink, fontVariant: ['tabular-nums'] }}>
                    {sub.active_students} / {sub.max_students}
                  </Text>
                </View>
                <View style={{ height: 8, borderRadius: 99, backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
                  <View style={{ width: `${studentPct}%`, height: '100%', backgroundColor: SAAS_THEME.success }} />
                </View>
              </View>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {[
                  { label: 'SMS Alarms', on: sub.features.sms_enabled },
                  { label: 'Live Games', on: sub.features.live_games_enabled },
                  { label: 'AI Debate & Lab', on: sub.features.ai_enabled },
                ].map((f) => (
                  <View
                    key={f.label}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                      backgroundColor: f.on ? '#ECFDF5' : '#F1F5F9',
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 99,
                    }}
                  >
                    <CheckCircle2 size={12} color={f.on ? '#059669' : '#94A3B8'} />
                    <Text style={{ fontSize: 11, fontWeight: '700', color: f.on ? '#065F46' : '#64748B' }}>
                      {f.label}
                    </Text>
                  </View>
                ))}
              </View>
            </Card>
          )}

          {/* Recent Parent Notification Logs */}
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink }}>Recent Parent Alerts</Text>
              <Pressable onPress={() => router.push('/(admin)/alerts' as never)}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: SAAS_THEME.primary }}>View All</Text>
              </Pressable>
            </View>
            {recentLogs.length === 0 ? (
              <Text style={{ fontSize: 13, color: SAAS_THEME.muted }}>No parent alerts sent yet.</Text>
            ) : (
              recentLogs.map((log) => (
                <View
                  key={log.log_id}
                  style={{
                    paddingVertical: 8,
                    borderTopWidth: 1,
                    borderTopColor: '#F1F5F9',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: SAAS_THEME.ink }}>
                      {log.student_name} ({log.channel})
                    </Text>
                    <Text numberOfLines={1} style={{ fontSize: 11, color: SAAS_THEME.muted }}>
                      {log.message_preview}
                    </Text>
                  </View>
                  <Badge label={log.status} tone={log.status === 'SENT' ? 'success' : 'danger'} />
                </View>
              ))
            )}
          </Card>
        </>
      )}
    </ScrollView>
  );
}
