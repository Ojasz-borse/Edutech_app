import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { Search, Trophy } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { ContestSubmission, StudentAttendanceReport } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { getTierTheme } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { StatRing } from '@/components/StatRing';
import { ErrorBanner } from '@/components/ui';

export default function StudentReportsScreen() {
  const { session } = useAuth();
  const theme = getTierTheme(session?.class_grade);
  const [rollQuery, setRollQuery] = useState(session?.roll_number ?? '601');
  const [attReport, setAttReport] = useState<StudentAttendanceReport | null>(null);
  const [results, setResults] = useState<ContestSubmission[]>([]);
  const [error, setError] = useState<string | null>(null);

  const lookup = useCallback(async () => {
    if (!session || !rollQuery.trim()) return;
    try {
      setError(null);
      const [att, res] = await Promise.all([
        mockClient.getAttendanceReportByRoll(session.school_id, rollQuery),
        mockClient.getStudentContestResults(session.school_id, rollQuery),
      ]);
      setAttReport(att);
      setResults(res);
    } catch (e: unknown) {
      setError((e as { message?: string })?.message ?? 'Roll number not found');
    }
  }, [session, rollQuery]);

  useEffect(() => {
    lookup();
  }, [lookup]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <Card radius={theme.cardRadius} bg={theme.surface} borderColor={theme.border} style={{ marginBottom: 14 }}>
        <Text style={{ fontSize: 14, fontWeight: '800', color: theme.ink, marginBottom: 8 }}>
          Roll-Number Report Lookup
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              borderWidth: 1,
              borderColor: theme.border,
              borderRadius: 12,
              paddingHorizontal: 10,
              backgroundColor: '#FFFFFF',
            }}
          >
            <Search size={16} color="#64748B" />
            <TextInput
              value={rollQuery}
              onChangeText={setRollQuery}
              placeholder="Roll No (e.g. 601)"
              style={{ flex: 1, marginLeft: 8, height: 44, color: '#0F172A' }}
            />
          </View>
          <Button label="Lookup" color={theme.primary} onPress={lookup} />
        </View>
      </Card>

      {error && <ErrorBanner message={error} />}

      {attReport && (
        <Card radius={theme.cardRadius} bg={theme.surface} borderColor={theme.border} style={{ marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 12 }}>
            <StatRing
              percentage={attReport.attendance_percentage}
              color={theme.primary}
              trackColor={theme.surfaceAlt}
              textColor={theme.ink}
              label="ATTENDANCE"
            />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: theme.ink }}>{attReport.student.student_name}</Text>
              <Text style={{ fontSize: 12, color: theme.muted, marginTop: 2 }}>
                Present: {attReport.present_days} • Absent: {attReport.absent_days} • Late: {attReport.late_days}
              </Text>
            </View>
          </View>
          {attReport.daily_logs.map((d) => (
            <View key={d.record_id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderTopWidth: 1, borderTopColor: theme.border }}>
              <Text style={{ color: theme.ink, fontSize: 13 }}>{d.attendance_date}</Text>
              <Badge
                label={`${d.status}${d.alert_sent ? ' • Alert' : ''}`}
                tone={d.status === 'PRESENT' ? 'success' : d.status === 'ABSENT' ? 'danger' : 'warning'}
              />
            </View>
          ))}
        </Card>
      )}

      {results.map((r) => (
        <Card key={r.submission_id} radius={theme.cardRadius} bg={theme.surface} borderColor={theme.border} style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Trophy size={18} color={theme.primary} />
              <Text style={{ fontSize: 15, fontWeight: '800', color: theme.ink }}>
                Rank #{r.rank} • {r.score}/{r.total_marks}
              </Text>
            </View>
            <Badge label="GRADED" tone="success" />
          </View>
          {r.topic_accuracy.map((ta) => (
            <Text key={ta.topic} style={{ fontSize: 12, color: theme.muted, marginTop: 2 }}>
              • {ta.topic}: {ta.accuracy_pct}% ({ta.correct}/{ta.total})
            </Text>
          ))}
        </Card>
      ))}
    </ScrollView>
  );
}
