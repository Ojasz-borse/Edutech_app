import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { CreditCard } from 'lucide-react-native';
import { mockClient } from '@/api/mockClient';
import { PLAN_CATALOG } from '@/api/fixtures';
import { PlanTier, SchoolSubscription } from '@/api/contracts';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { useToast } from '@/components/Toast';

export default function AdminBillingScreen() {
  const { session } = useAuth();
  const showToast = useToast((s) => s.show);
  const [sub, setSub] = useState<SchoolSubscription | null>(null);

  const load = useCallback(async () => {
    if (!session) return;
    const data = await mockClient.getSchoolSummary(session.school_id);
    setSub(data.subscription);
  }, [session]);

  useEffect(() => {
    load();
  }, [load]);

  const switchPlan = async (plan: PlanTier) => {
    if (!session) return;
    const updated = await mockClient.upgradePlan(session.school_id, plan);
    setSub(updated);
    showToast(`Switched subscription to ${plan}`);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: SAAS_THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {(['STARTER', 'GROWTH', 'PRO'] as PlanTier[]).map((tier) => {
        const spec = PLAN_CATALOG[tier];
        const active = sub?.plan_tier === tier;
        return (
          <Card key={tier} borderColor={active ? SAAS_THEME.primary : SAAS_THEME.border} style={{ marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <CreditCard size={18} color={SAAS_THEME.primary} />
                <Text style={{ fontSize: 16, fontWeight: '800', color: SAAS_THEME.ink }}>{spec.label}</Text>
              </View>
              {active && <Badge label="CURRENT PLAN" tone="primary" />}
            </View>
            <Text style={{ fontSize: 20, fontWeight: '800', color: SAAS_THEME.ink, marginTop: 8 }}>
              {spec.priceMonthlyInr === 0 ? 'Free (14 Days)' : `₹${spec.priceMonthlyInr.toLocaleString()}/mo`}
            </Text>
            <View style={{ marginTop: 10, gap: 4 }}>
              {spec.highlights.map((h) => (
                <Text key={h} style={{ fontSize: 13, color: SAAS_THEME.muted }}>• {h}</Text>
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12, marginBottom: 12 }}>
              <Badge label={`sms: ${spec.features.sms_enabled}`} tone={spec.features.sms_enabled ? 'success' : 'neutral'} />
              <Badge label={`live_games: ${spec.features.live_games_enabled}`} tone={spec.features.live_games_enabled ? 'success' : 'neutral'} />
              <Badge label={`ai: ${spec.features.ai_enabled}`} tone={spec.features.ai_enabled ? 'success' : 'neutral'} />
            </View>
            {!active && (
              <Button label={`Activate ${tier}`} variant="secondary" onPress={() => switchPlan(tier)} />
            )}
          </Card>
        );
      })}
    </ScrollView>
  );
}
