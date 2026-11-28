import { z } from 'zod';
import { demoReply, type AgentContext, type AgentReply } from './demo-agent';

// ---------------------------------------------------------------------------
// Server-side provider abstraction. The UI never talks to a model directly.
// Without credentials the demo provider is used and the mode is reported as
// "demo" — the API never pretends a simulated answer is a live model call.
// ---------------------------------------------------------------------------

export type AiMode = 'demo' | 'live';

export interface AiProvider {
  id: string;
  mode: AiMode;
  respond(input: { message: string; context: AgentContext }): Promise<{ reply: AgentReply; mode: AiMode }>;
}

const replySchema = z.object({
  text: z.string().min(1).max(4000),
  bullets: z.array(z.string().max(400)).max(8).optional(),
  citations: z
    .array(z.object({ label: z.string().max(240), detail: z.string().max(240) }))
    .max(8)
    .optional(),
  actions: z
    .array(
      z.object({
        label: z.string().max(80),
        href: z.string().max(200).optional(),
        action: z.enum(['resolveConflict', 'openPlanner', 'openArena', 'logFocus']).optional(),
      }),
    )
    .max(4)
    .optional(),
});

const demoProvider: AiProvider = {
  id: 'demo-local',
  mode: 'demo',
  async respond({ message, context }) {
    return { reply: demoReply(message, context), mode: 'demo' };
  },
};

function buildSystemPrompt(context: AgentContext) {
  return [
    'You are Loop AI, a course-aware university study companion.',
    'Answer only from the supplied course context. If information is missing, say so.',
    'Cite course sources by file name when you use them.',
    'Return strict JSON: {"text": string, "bullets"?: string[], "citations"?: [{"label": string, "detail": string}], "actions"?: [{"label": string, "href"?: string}]}.',
    `Student: ${context.name}. Courses: ${context.courses.map((c) => `${c.code} (${c.mastery}% mastery)`).join(', ')}.`,
    `Weak concepts: ${context.courses.flatMap((c) => c.concepts).sort((a, b) => a.mastery - b.mastery).slice(0, 4).map((c) => c.name).join(', ')}.`,
    `Open assignments: ${context.assignments.filter((a) => a.status !== 'done').map((a) => a.short).join(', ')}.`,
    'Never claim an action is live if it is simulated. Never invent instructor identities or sources.',
  ].join('\n');
}

const openAiProvider: AiProvider = {
  id: 'openai',
  mode: 'live',
  async respond({ message, context }) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error('OPENAI_API_KEY missing');
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.AI_MODEL || 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        temperature: 0.2,
        messages: [
          { role: 'system', content: buildSystemPrompt(context) },
          { role: 'user', content: message },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Provider responded ${res.status}`);
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) throw new Error('Empty provider response');
    const parsed = replySchema.parse(JSON.parse(raw));
    return { reply: parsed, mode: 'live' };
  },
};

export function getAiProvider(): AiProvider {
  const live = (process.env.AI_PROVIDER ?? '').toLowerCase();
  if (live === 'openai' && process.env.OPENAI_API_KEY) return openAiProvider;
  if (process.env.OPENAI_API_KEY && live !== 'demo') return openAiProvider;
  return demoProvider;
}

/** Simple in-memory limiter. Live deployments should use Redis/Upstash. */
const hits = new Map<string, { count: number; reset: number }>();
export function rateLimit(key: string, limit = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}
