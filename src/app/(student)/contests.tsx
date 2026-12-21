import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Clock, Trophy } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { Contest, ContestSubmission, Question } from '@/api/contracts';
import { CBSE_SYLLABUS } from '@/data/cbseSyllabus';
import { useAuth } from '@/context/AuthContext';
import { getTierTheme } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { EmptyState, SkeletonBlock } from '@/components/ui';
import { useToast } from '@/components/Toast';

export default function StudentContestsScreen() {
  const { session } = useAuth();
  const showToast = useToast((s) => s.show);
  const grade = session?.class_grade ?? 6;
  const theme = getTierTheme(grade);

  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'CONTESTS' | 'WORKSHEETS'>('CONTESTS');
  const [wsSubIdx, setWsSubIdx] = useState(0);
  const [wsAnswers, setWsAnswers] = useState<Record<string, string>>({});
  const syllabusSubjects = CBSE_SYLLABUS[theme.tier] || CBSE_SYLLABUS[2];
  const activeSubject = syllabusSubjects[wsSubIdx] || syllabusSubjects[0];
  const [contests, setContests] = useState<Contest[]>([]);
  const [activeContest, setActiveContest] = useState<Contest | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [result, setResult] = useState<ContestSubmission | null>(null);

  const load = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    const list = await mockClient.listContests(session.school_id, grade);
    setContests(list);
    setLoading(false);
  }, [session, grade]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = useCallback(async () => {
    if (!activeContest || !session) return;
    const sub = await mockClient.submitContest(activeContest.contest_id, session.user_id, answers);
    setActiveContest(null);
    setResult(sub);
    showToast(`Contest graded: ${sub.score}/${sub.total_marks} pts!`);
  }, [activeContest, session, answers, showToast]);

  useEffect(() => {
    if (!activeContest) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeContest, handleSubmit]);

  const startContest = async (c: Contest) => {
    if (!session) return;
    const allQ = await mockClient.listQuestions(session.school_id, { class_grade: grade });
    const matched = allQ.filter((q) => c.question_ids.includes(q.question_id));
    setQuestions(matched.length ? matched : allQ.slice(0, 2));
    setAnswers({});
    setSecondsLeft(c.duration_minutes * 60);
    setActiveContest(c);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <Text style={{ fontSize: 13, fontWeight: '700', color: theme.muted, marginBottom: 10 }}>
        GRADE {grade} CONTESTS
      </Text>

      {/* Contests vs CBSE Chapter-Wise Worksheets Toggle */}
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
        <Pressable
          onPress={() => setTab('CONTESTS')}
          style={{
            flex: 1,
            paddingVertical: 10,
            borderRadius: 12,
            backgroundColor: tab === 'CONTESTS' ? theme.primary : theme.surface,
            borderWidth: 1,
            borderColor: tab === 'CONTESTS' ? theme.primary : theme.border,
            alignItems: 'center',
          }}
        >
          <Text style={{ fontWeight: '800', fontSize: 13, color: tab === 'CONTESTS' ? theme.primaryText : theme.ink }}>
            Live Contests
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('WORKSHEETS')}
          style={{
            flex: 1,
            paddingVertical: 10,
            borderRadius: 12,
            backgroundColor: tab === 'WORKSHEETS' ? theme.primary : theme.surface,
            borderWidth: 1,
            borderColor: tab === 'WORKSHEETS' ? theme.primary : theme.border,
            alignItems: 'center',
          }}
        >
          <Text style={{ fontWeight: '800', fontSize: 13, color: tab === 'WORKSHEETS' ? theme.primaryText : theme.ink }}>
            CBSE Worksheets
          </Text>
        </Pressable>
      </View>

      {tab === 'WORKSHEETS' ? (
        <View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {syllabusSubjects.map((s, idx) => (
                <Pressable
                  key={s.subject}
                  onPress={() => setWsSubIdx(idx)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 99,
                    backgroundColor: wsSubIdx === idx ? theme.primary : theme.surface,
                    borderWidth: 1,
                    borderColor: wsSubIdx === idx ? theme.primary : theme.border,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '800', color: wsSubIdx === idx ? theme.primaryText : theme.ink }}>
                    {s.subject}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          {activeSubject.chapters.map((ch) => (
            <Card key={ch.chapterNo} radius={theme.cardRadius} bg={theme.surface} borderColor={theme.border} style={{ marginBottom: 12 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: theme.primary }}>
                CHAPTER {ch.chapterNo} • {activeSubject.subject.toUpperCase()}
              </Text>
              <Text style={{ fontSize: 16, fontWeight: '800', color: theme.ink, marginTop: 2 }}>{ch.title}</Text>
              <Text style={{ fontSize: 12, color: theme.muted, marginTop: 4, marginBottom: 10 }}>
                Concepts: {ch.keyConcepts.join(' • ')}
              </Text>

              {ch.worksheet.map((wq, wIdx) => {
                const picked = wsAnswers[wq.id];
                const isRight = picked === wq.answer;
                return (
                  <View key={wq.id} style={{ paddingTop: 8, borderTopWidth: 1, borderTopColor: theme.border, marginTop: 8 }}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: theme.ink, marginBottom: 6 }}>
                      Q{wIdx + 1}. {wq.prompt}
                    </Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                      {wq.options.map((opt) => (
                        <Pressable
                          key={opt}
                          onPress={() => setWsAnswers((p) => ({ ...p, [wq.id]: opt }))}
                          style={{
                            paddingHorizontal: 10,
                            paddingVertical: 7,
                            borderRadius: 8,
                            backgroundColor:
                              picked === opt ? (isRight ? '#DCFCE7' : '#FEE2E2') : theme.surfaceAlt,
                            borderWidth: 1,
                            borderColor: picked === opt ? (isRight ? '#16A34A' : '#DC2626') : theme.border,
                          }}
                        >
                          <Text style={{ fontSize: 12, fontWeight: '700', color: theme.tier === 3 && picked !== opt ? '#F8FAFC' : '#0F172A' }}>
                            {opt}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                );
              })}
            </Card>
          ))}
        </View>
      ) : loading ? (
        <>
          <SkeletonBlock height={110} />
          <SkeletonBlock height={110} />
        </>
      ) : contests.length === 0 ? (
        <EmptyState title="No contests yet" subtitle={`No contests scheduled for Grade ${grade}.`} dark={theme.tier === 3} />
      ) : (
        contests.map((c) => (
          <Card key={c.contest_id} radius={theme.cardRadius} bg={theme.surface} borderColor={theme.border} style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                <Trophy size={18} color={theme.primary} />
                <Text style={{ fontSize: 16, fontWeight: '800', color: theme.ink, flex: 1 }}>{c.title}</Text>
              </View>
              <Badge label={`${c.duration_minutes} MIN`} tone="success" />
            </View>
            <Text style={{ fontSize: 12, color: theme.muted, marginTop: 6, marginBottom: 12 }}>
              {c.subject} • Topics: {c.topics.join(', ')}
            </Text>
            <Button
              label="Attempt Contest"
              color={theme.primary}
              minHeight={theme.minTouchHeight}
              onPress={() => startContest(c)}
            />
          </Card>
        ))
      )}

      <Modal visible={!!activeContest} animationType="slide">
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
          <View style={{ flex: 1, padding: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: theme.ink, flex: 1 }}>{activeContest?.title}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FEF2F2', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 }}>
                <Clock size={14} color="#DC2626" />
                <Text style={{ fontWeight: '800', color: '#DC2626', fontVariant: ['tabular-nums'] }}>
                  {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
                </Text>
              </View>
            </View>
            <ScrollView style={{ flex: 1 }}>
              {questions.map((q, idx) => (
                <Card key={q.question_id} radius={theme.cardRadius} bg={theme.surface} borderColor={theme.border} style={{ marginBottom: 12 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: theme.primary }}>
                    Q{idx + 1} • {q.topic_taught} ({q.marks} pts)
                  </Text>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: theme.ink, marginVertical: 8 }}>{q.prompt}</Text>
                  {q.question_type === 'SHORT_ANSWER' ? (
                    <TextInput
                      value={answers[q.question_id] ?? ''}
                      onChangeText={(txt) => setAnswers((p) => ({ ...p, [q.question_id]: txt }))}
                      placeholder="Type answer..."
                      style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 10, paddingHorizontal: 12, height: 44, backgroundColor: '#FFFFFF', color: '#0F172A' }}
                    />
                  ) : (
                    <View style={{ gap: 8 }}>
                      {q.options.map((opt) => {
                        const picked = answers[q.question_id] === opt;
                        return (
                          <Pressable
                            key={opt}
                            onPress={() => setAnswers((p) => ({ ...p, [q.question_id]: opt }))}
                            style={{
                              padding: 12,
                              borderRadius: 10,
                              borderWidth: 1,
                              borderColor: picked ? theme.primary : theme.border,
                              backgroundColor: picked ? theme.primary : theme.surfaceAlt,
                            }}
                          >
                            <Text style={{ fontWeight: '700', color: picked ? theme.primaryText : theme.tier === 3 ? '#F8FAFC' : theme.ink }}>
                              {opt}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                </Card>
              ))}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <View style={{ flex: 1 }}>
                <Button label="Cancel" variant="secondary" onPress={() => setActiveContest(null)} />
              </View>
              <View style={{ flex: 1 }}>
                <Button label="Submit" color={theme.primary} onPress={handleSubmit} />
              </View>
            </View>
          </View>
        </SafeAreaView>
      </Modal>

      <Modal visible={!!result} transparent animationType="fade" onRequestClose={() => setResult(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20 }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#0F172A' }}>Auto-Graded Result</Text>
            <Text style={{ fontSize: 28, fontWeight: '900', color: '#1D4ED8', marginVertical: 10 }}>
              {result?.score} / {result?.total_marks} pts
            </Text>
            <Text style={{ fontSize: 14, color: '#64748B', marginBottom: 14 }}>Class Rank: #{result?.rank}</Text>
            <Button label="Done" onPress={() => setResult(null)} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
