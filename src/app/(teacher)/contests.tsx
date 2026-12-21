import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { FileSpreadsheet, Plus, Trophy, Upload, X } from 'lucide-react-native';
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
const SAMPLE_CSV = `subject,topic_taught,question_type,prompt,options,correct_answer,marks
Mathematics,Fractions,MCQ,What is 1/2 + 1/4?,1/4|1/2|3/4|1,3/4,5
Science,Acids & Bases,TRUE_FALSE,Lemon juice turns blue litmus red.,True|False,True,5`;

  const [showAddQ, setShowAddQ] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [importingCsv, setImportingCsv] = useState(false);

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

  const handleImportCsv = async () => {
    if (!session || !csvText.trim()) return;
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      showToast('CSV must include header row and at least 1 question row.', 'error');
      return;
    }

    setImportingCsv(true);
    let imported = 0;
    let skipped = 0;

    for (let i = 1; i < lines.length; i += 1) {
      const cols = lines[i].split(',').map((c) => c.trim());
      if (cols.length < 6) {
        skipped += 1;
        continue;
      }
      const [sub, top, qtRaw, prm, optsRaw, ans, marksRaw] = cols;
      const qt = (['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER'].includes(qtRaw) ? qtRaw : 'MCQ') as QuestionType;
      const opts =
        qt === 'TRUE_FALSE'
          ? ['True', 'False']
          : qt === 'SHORT_ANSWER'
            ? [ans]
            : optsRaw.split('|').map((o) => o.trim()).filter(Boolean);

      const parsed = questionSchema.safeParse({
        class_grade: classGrade,
        subject: sub,
        topic_taught: top,
        question_type: qt,
        prompt: prm,
        options: opts,
        correct_answer: ans,
        marks: Number(marksRaw) || 5,
      });

      if (!parsed.success) {
        skipped += 1;
        continue;
      }

      try {
        await mockClient.createQuestion({ school_id: session.school_id, teacher_id: session.user_id, ...parsed.data });
        imported += 1;
      } catch {
        skipped += 1;
      }
    }

    setImportingCsv(false);
    setShowCsvModal(false);
    showToast(`Imported ${imported} question(s)${skipped ? `, skipped ${skipped}` : ''}.`);
    load();
  };

  const handlePickCsvFile = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const inputEl = document.createElement('input');
    inputEl.type = 'file';
    inputEl.accept = '.csv,text/csv';
    inputEl.onchange = () => {
      const file = inputEl.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setCsvText(reader.result);
      };
      reader.readAsText(file);
    };
    inputEl.click();
  };

  const handleDownloadSampleCsv = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      setCsvText(SAMPLE_CSV);
      showToast('Sample CSV loaded into editor!');
      return;
    }
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_questions.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={() => setShowCsvModal(true)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: '#EFF6FF',
              borderWidth: 1,
              borderColor: '#BFDBFE',
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 10,
            }}
          >
            <Upload size={14} color={SAAS_THEME.primary} />
            <Text style={{ color: SAAS_THEME.primary, fontWeight: '700', fontSize: 12 }}>Import CSV</Text>
          </Pressable>
          <Pressable
            onPress={() => setShowAddQ((v) => !v)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: SAAS_THEME.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 }}
          >
            <Plus size={16} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>Add Item</Text>
          </Pressable>
        </View>
      </View>

      <Modal visible={showCsvModal} transparent animationType="fade" onRequestClose={() => setShowCsvModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={{ fontSize: 17, fontWeight: '800', color: SAAS_THEME.ink }}>Import Questions from CSV</Text>
              <Pressable onPress={() => setShowCsvModal(false)}>
                <X size={20} color={SAAS_THEME.muted} />
              </Pressable>
            </View>
            <Text style={{ fontSize: 12, color: SAAS_THEME.muted, marginBottom: 10 }}>
              Columns: subject,topic_taught,question_type,prompt,options (| separated),correct_answer,marks
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
              {Platform.OS === 'web' && (
                <View style={{ flex: 1 }}>
                  <Button label="Choose .csv File" variant="secondary" onPress={handlePickCsvFile} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Button label="Download Sample CSV" variant="outline" onPress={handleDownloadSampleCsv} />
              </View>
            </View>
            <TextInput
              value={csvText}
              onChangeText={setCsvText}
              multiline
              numberOfLines={6}
              style={{
                borderWidth: 1,
                borderColor: '#CBD5E1',
                borderRadius: 12,
                padding: 10,
                fontSize: 12,
                minHeight: 120,
                textAlignVertical: 'top',
                marginBottom: 12,
                color: SAAS_THEME.ink,
              }}
            />
            <Button label="Import Questions" onPress={handleImportCsv} loading={importingCsv} />
          </View>
        </View>
      </Modal>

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
