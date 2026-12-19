import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { FileSpreadsheet, Plus, Trophy } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { questionSchema } from '@/api/schemas';
import { Contest, ContestReportSummary, Question, QuestionType } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Badge } from '@/components/Badge';
import { useToast } from '@/components/Toast';

export default function TeacherContestsScreen() {
  const { session } = useAuth();
  const showToast = useToast((s) => s.show);
  const classGrade = session?.class_grade ?? 6;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [contests, setContests] = useState<Contest[]>([]);
  const [report, setReport] = useState<ContestReportSummary | null>(null);
  const [showAddQ, setShowAddQ] = useState(false);

  const [subject, setSubject] = useState('Mathematics');
  const [topic, setTopic] = useState('Fractions');
  const [qType, setQType] = useState<QuestionType>('MCQ');
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState('1/2, 1/4, 3/4, 1');
  const [correct, setCorrect] = useState('1/2');
  const [contestTitle, setContestTitle] = useState('');

  const load = useCallback(async () => {
    if (!session) return;
    const [qs, cs] = await Promise.all([
      mockClient.listQuestions(session.school_id, { class_grade: classGrade }),
      mockClient.listContests(session.school_id, classGrade),
    ]);
    setQuestions(qs);
    setContests(cs);
  }, [session, classGrade]);

  useEffect(() => {
    load();
  }, [load]);

  const addQuestion = async () => {
    if (!session) return;
    const opts = qType === 'TRUE_FALSE' ? ['True', 'False'] : qType === 'SHORT_ANSWER' ? [correct] : options.split(',').map((s) => s.trim()).filter(Boolean);
    const parsed = questionSchema.safeParse({
      class_grade: classGrade,
      subject,
      topic_taught: topic,
      question_type: qType,
      prompt,
      options: opts,
      correct_answer: correct,
      marks: 5,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message ?? 'Invalid question', 'error');
      return;
    }
    await mockClient.createQuestion({ school_id: session.school_id, teacher_id: session.user_id, ...parsed.data });
    setPrompt('');
    setShowAddQ(false);
    showToast('Question added to Question Bank');
    load();
  };

  const publishContest = async () => {
    if (!session || !contestTitle.trim() || questions.length === 0) return;
    await mockClient.createContest({
      school_id: session.school_id,
      teacher_id: session.user_id,
      title: contestTitle.trim(),
      class_grade: classGrade,
      subject: questions[0].subject,
      topics: Array.from(new Set(questions.map((q) => q.topic_taught))),
      question_ids: questions.slice(0, 4).map((q) => q.question_id),
      start_time: new Date().toISOString(),
      end_time: new Date(Date.now() + 7 * 86400 * 1000).toISOString(),
      duration_minutes: 10,
      status: 'ACTIVE',
    });
    setContestTitle('');
    showToast('Custom contest published!');
    load();
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text style={{ fontSize: 16, fontWeight: '800', color: SAAS_THEME.ink }}>
          Question Bank ({questions.length})
        </Text>
        <Pressable
          onPress={() => setShowAddQ((v) => !v)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: SAAS_THEME.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 }}
        >
          <Plus size={16} color="#FFFFFF" />
          <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>Add Item</Text>
        </Pressable>
      </View>

      {showAddQ && (
        <Card style={{ marginBottom: 14 }}>
          <Input label="Subject" value={subject} onChangeText={setSubject} />
          <Input label="Topic Taught" value={topic} onChangeText={setTopic} />
          <View style={{ flexDirection: 'row', gap: 6, marginBottom: 12 }}>
            {(['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER'] as QuestionType[]).map((t) => (
              <Pressable
                key={t}
                onPress={() => setQType(t)}
                style={{ flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', backgroundColor: qType === t ? SAAS_THEME.primary : '#F1F5F9' }}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: qType === t ? '#FFFFFF' : SAAS_THEME.ink }}>{t}</Text>
              </Pressable>
            ))}
          </View>
          <Input label="Prompt" value={prompt} onChangeText={setPrompt} />
          {qType === 'MCQ' && <Input label="Options (comma-separated)" value={options} onChangeText={setOptions} />}
          <Input label="Correct Answer" value={correct} onChangeText={setCorrect} />
          <Button label="Save to Bank" onPress={addQuestion} />
        </Card>
      )}

      <Card style={{ marginBottom: 14 }}>
        <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink, marginBottom: 8 }}>Create Custom Contest</Text>
        <Input label="Contest Title" placeholder="e.g. Chapter 4 Quick Quiz" value={contestTitle} onChangeText={setContestTitle} />
        <Button label="Publish Contest" onPress={publishContest} />
      </Card>

      {contests.map((c) => (
        <Card key={c.contest_id} style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink, flex: 1 }}>{c.title}</Text>
            <Badge label={c.status} tone="success" />
          </View>
          <Text style={{ fontSize: 12, color: SAAS_THEME.muted, marginTop: 4, marginBottom: 10 }}>
            {c.question_ids.length} Questions • {c.duration_minutes} min
          </Text>
          <Button
            label="View Rank & CSV Report"
            variant="secondary"
            onPress={async () => {
              if (!session) return;
              const rep = await mockClient.getContestReport(session.school_id, c.contest_id);
              setReport(rep);
            }}
          />
        </Card>
      ))}

      {report && (
        <Card borderColor={SAAS_THEME.primary}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Trophy size={18} color={SAAS_THEME.primary} />
            <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink }}>{report.contest.title}</Text>
          </View>
          <Text style={{ fontSize: 12, color: SAAS_THEME.muted, marginBottom: 8 }}>
            Class Avg: {report.class_average} • High: {report.highest_score}
          </Text>
          {report.submissions.map((s) => (
            <Text key={s.submission_id} style={{ fontSize: 13, color: SAAS_THEME.ink, marginBottom: 4 }}>
              #{s.rank} {s.student_name} (Roll {s.roll_number}) — {s.score}/{s.total_marks}
            </Text>
          ))}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
            <FileSpreadsheet size={14} color={SAAS_THEME.primary} />
            <Text style={{ fontSize: 12, fontWeight: '700', color: SAAS_THEME.primary }}>CSV Ready</Text>
          </View>
        </Card>
      )}
    </ScrollView>
  );
}
