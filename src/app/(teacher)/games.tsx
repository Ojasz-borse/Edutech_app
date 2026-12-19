import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Gamepad2, Users } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { GameSession, GameType, MatchFormat, Student, SyncMode, Team } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Badge } from '@/components/Badge';
import { useToast } from '@/components/Toast';

export default function TeacherGamesScreen() {
  const { session } = useAuth();
  const showToast = useToast((s) => s.show);
  const classGrade = session?.class_grade ?? 6;

  const [roster, setRoster] = useState<Student[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [games, setGames] = useState<GameSession[]>([]);
  const [teamName, setTeamName] = useState('');
  const [members, setMembers] = useState<string[]>([]);
  const [gameType, setGameType] = useState<GameType>('TUG_OF_WAR');
  const [format, setFormat] = useState<MatchFormat>('TEAM_VS_TEAM');
  const [syncMode, setSyncMode] = useState<SyncMode>('LIVE');

  const load = useCallback(async () => {
    if (!session) return;
    const [r, t, g] = await Promise.all([
      mockClient.getClassRoster(session.school_id, classGrade),
      mockClient.listTeams(session.school_id, classGrade),
      mockClient.listGameSessions(session.school_id, classGrade),
    ]);
    setRoster(r);
    setTeams(t);
    setGames(g);
  }, [session, classGrade]);

  useEffect(() => {
    load();
  }, [load]);

  const createTeam = async () => {
    if (!session || !teamName.trim() || members.length === 0) return;
    await mockClient.createTeam({
      school_id: session.school_id,
      teacher_id: session.user_id,
      class_grade: classGrade,
      team_name: teamName.trim(),
      member_student_ids: members,
    });
    setTeamName('');
    setMembers([]);
    showToast('Team created!');
    load();
  };

  const scheduleMatch = async () => {
    if (!session) return;
    try {
      const a = format === 'TEAM_VS_TEAM' && teams[0] ? { id: teams[0].team_id, name: teams[0].team_name } : { id: roster[0]?.student_id ?? 'a', name: roster[0]?.student_name ?? 'Player A' };
      const b = format === 'TEAM_VS_TEAM' && teams[1] ? { id: teams[1].team_id, name: teams[1].team_name } : { id: roster[1]?.student_id ?? 'b', name: roster[1]?.student_name ?? 'Player B' };
      await mockClient.scheduleGame({
        school_id: session.school_id,
        teacher_id: session.user_id,
        class_grade: classGrade,
        game_type: gameType,
        match_format: format,
        sync_mode: syncMode,
        participant_a_id: a.id,
        participant_a_name: a.name,
        participant_b_id: b.id,
        participant_b_name: b.name,
        scheduled_start: new Date().toISOString(),
        scheduled_end: new Date(Date.now() + 1800 * 1000).toISOString(),
      });
      showToast('Match scheduled!');
      load();
    } catch (e: unknown) {
      showToast((e as { message?: string })?.message ?? 'Cannot schedule game', 'error');
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <Card style={{ marginBottom: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Users size={18} color={SAAS_THEME.primary} />
          <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink }}>Build Team</Text>
        </View>
        <Input label="Team Name" placeholder="e.g. Nova Strikers" value={teamName} onChangeText={setTeamName} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
          {roster.map((s) => {
            const picked = members.includes(s.student_id);
            return (
              <Pressable
                key={s.student_id}
                onPress={() => setMembers((p) => (picked ? p.filter((id) => id !== s.student_id) : [...p, s.student_id]))}
                style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: picked ? SAAS_THEME.primary : '#F1F5F9' }}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: picked ? '#FFFFFF' : SAAS_THEME.ink }}>{s.student_name}</Text>
              </Pressable>
            );
          })}
        </View>
        <Button label="Save Team" variant="secondary" onPress={createTeam} />
      </Card>

      <Card style={{ marginBottom: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Gamepad2 size={18} color={SAAS_THEME.primary} />
          <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink }}>Schedule Match</Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
          {(['TUG_OF_WAR', 'CASTLE_CONQUEROR', 'FRACTION_PIZZA', 'AI_DEBATE', 'AI_SCIENCE_LAB'] as GameType[]).map((gt) => (
            <Pressable
              key={gt}
              onPress={() => setGameType(gt)}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: gameType === gt ? SAAS_THEME.primary : '#F1F5F9' }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: gameType === gt ? '#FFFFFF' : SAAS_THEME.ink }}>{gt.replace(/_/g, ' ')}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
          {(['1V1', 'TEAM_VS_TEAM'] as MatchFormat[]).map((mf) => (
            <Pressable
              key={mf}
              onPress={() => setFormat(mf)}
              style={{ flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', backgroundColor: format === mf ? SAAS_THEME.ink : '#F1F5F9' }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: format === mf ? '#FFFFFF' : SAAS_THEME.ink }}>{mf}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {(['LIVE', 'TURN_BASED'] as SyncMode[]).map((sm) => (
            <Pressable
              key={sm}
              onPress={() => setSyncMode(sm)}
              style={{ flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', backgroundColor: syncMode === sm ? SAAS_THEME.success : '#F1F5F9' }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: syncMode === sm ? '#FFFFFF' : SAAS_THEME.ink }}>{sm}</Text>
            </Pressable>
          ))}
        </View>
        <Button label="Schedule Match" onPress={scheduleMatch} />
      </Card>

      {games.map((g) => (
        <Card key={g.game_session_id} style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
            <Badge label={g.match_format} tone="primary" />
            <Badge label={g.sync_mode} tone={g.sync_mode === 'LIVE' ? 'success' : 'warning'} />
          </View>
          <Text style={{ fontSize: 15, fontWeight: '800', color: SAAS_THEME.ink, marginBottom: 10 }}>
            {g.game_type.replace(/_/g, ' ')}: {g.participant_a_name} vs {g.participant_b_name}
          </Text>
          <Button
            label="Host / Spectate"
            variant="secondary"
            onPress={() =>
              router.push({
                pathname: `/games/${g.game_type.toLowerCase().replace(/_/g, '-')}` as never,
                params: { sessionId: g.game_session_id, syncMode: g.sync_mode, format: g.match_format },
              })
            }
          />
        </Card>
      ))}
    </ScrollView>
  );
}
