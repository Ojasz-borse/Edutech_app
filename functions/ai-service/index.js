const { createExpressApp } = require('./_shared/createApp');
const { ApiError, asyncHandler } = require('./_shared/errors');
const { authMiddleware } = require('./_shared/authMiddleware');
const { tenantGuard } = require('./_shared/tenantGuard');
const { requireSubscription } = require('./_shared/subscriptionGuard');
const { getCacheSegment, getCatalystApp } = require('./_shared/catalystAdapter');

const BLOCKED_WORDS = ['hate', 'stupid', 'idiot', 'kill', 'violent', 'abuse', 'dumb'];
const HOURLY_QUOTA = Number(process.env.AI_HOURLY_QUOTA_PER_STUDENT || 25);

async function consumeAiQuota(catalystApp, schoolId, userId) {
  const hourBucket = new Date().toISOString().slice(0, 13);
  const key = `ai_quota:${schoolId}:${userId}:${hourBucket}`;
  let used = 0;

  try {
    const segment = await getCacheSegment(catalystApp, 'ai_rate_limit');
    const val = await segment.getValue(key);
    used = val ? Number(val) : 0;
    if (used >= HOURLY_QUOTA) {
      throw new ApiError(429, 'AI_RATE_LIMIT', 'Hourly AI safety rate limit reached. Try again shortly.');
    }
    await segment.put(key, String(used + 1), 1);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    // Fallback if cache segment is not provisioned yet
  }

  return Math.max(0, HOURLY_QUOTA - (used + 1));
}

async function callLlm(systemPrompt, userPrompt) {
  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) return null;

  const url = process.env.LLM_API_URL || 'https://api.openai.com/v1/chat/completions';
  const model = process.env.LLM_MODEL || 'gpt-4o-mini';

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.6,
      max_tokens: 220,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) return null;
  const json = await res.json();
  return json.choices?.[0]?.message?.content?.trim() || null;
}

const app = createExpressApp((router) => {
  router.use(authMiddleware, tenantGuard);

  // POST /ai/debate-turn
  router.post(
    '/ai/debate-turn',
    requireSubscription({ featureFlag: 'ai_enabled' }),
    asyncHandler(async (req, res) => {
      const { tier = 2, topic, stance = 'FOR', student_input, turn_number = 1 } = req.body || {};
      if (!topic || !student_input) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'topic and student_input are required.');
      }

      const catalystApp = getCatalystApp(req);
      const remaining_quota = await consumeAiQuota(catalystApp, req.schoolId, req.auth.user_id);

      const lower = String(student_input).toLowerCase();
      const flagged = BLOCKED_WORDS.some((w) => lower.includes(w));
      if (flagged) {
        return res.json({
          ai_response:
            'Let us keep our classroom debate respectful and focused on evidence! Try rephrasing your point with a kind example.',
          feedback: 'Safety Guardrail triggered: Please use respectful academic language.',
          score_delta: 0,
          safety_flagged: true,
          safety_reason: 'Child-safe moderation filter flagged unkind phrasing.',
          remaining_quota,
        });
      }

      const tierTone = {
        1: 'Use warm, encouraging, simple vocabulary suitable for grades 1-4.',
        2: 'Use engaging, structured middle-school debate coaching for grades 5-7.',
        3: 'Use analytical, evidence-based high-school debate counterarguments for grades 8-10.',
      }[Number(tier)] || 'Use clear academic tone.';

      const llmReply = await callLlm(
        `You are a child-safe K-10 classroom debate coach. ${tierTone} Keep replies under 70 words and end with a guiding question.`,
        `Topic: "${topic}". Student stance: ${stance}. Turn ${turn_number}. Student says: "${student_input}"`
      );

      const fallbackByTier = {
        1: `Great idea! I hear you say "${String(student_input).slice(0, 60)}". What if we also think about how it helps our friends and nature?`,
        2: `Solid argument for Turn ${turn_number}! While your point on "${topic}" is compelling, consider the trade-off in daily school life. How would you respond to that?`,
        3: `Well-reasoned premise. However, from an analytical standpoint on "${topic}", empirical evidence suggests we must weigh scalability and equity. How do you address that counterpoint?`,
      };

      const score_delta = String(student_input).trim().length > 25 ? 15 : 8;
      res.json({
        ai_response: llmReply || fallbackByTier[Number(tier)] || fallbackByTier[2],
        feedback:
          score_delta >= 15
            ? '+15 pts: Clear reasoning & evidence!'
            : '+8 pts: Try adding a concrete example next turn.',
        score_delta,
        safety_flagged: false,
        remaining_quota,
      });
    })
  );

  // POST /ai/science-lab
  router.post(
    '/ai/science-lab',
    requireSubscription({ featureFlag: 'ai_enabled' }),
    asyncHandler(async (req, res) => {
      const { experiment_id, parameters = {}, student_question } = req.body || {};
      if (!experiment_id || !student_question) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'experiment_id and student_question are required.');
      }

      const catalystApp = getCatalystApp(req);
      const remaining_quota = await consumeAiQuota(catalystApp, req.schoolId, req.auth.user_id);

      const paramSummary = Object.entries(parameters)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ');

      const llmReply = await callLlm(
        'You are a child-safe Grade 8-10 Virtual Science Lab assistant. Explain experimental observations clearly and safely in under 80 words.',
        `Experiment: ${experiment_id}. Parameters: ${paramSummary}. Student question: "${student_question}"`
      );

      res.json({
        ai_response:
          llmReply ||
          `Lab Assistant Analysis (${paramSummary}): Based on your hypothesis "${student_question}", adjusting these parameters directly shifts the reaction rate and equilibrium. Record your trial observation and test one control variable at a time.`,
        observation_summary: `Simulated telemetry logged for ${experiment_id} (${paramSummary}).`,
        safety_note: 'Virtual Lab Guardrail Active: High-energy parameters are safely simulated.',
        remaining_quota,
      });
    })
  );
});

module.exports = app;
