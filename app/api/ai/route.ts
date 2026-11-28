import { NextResponse } from 'next/server';
import { z } from 'zod';
import type { AgentContext } from '@/lib/ai/demo-agent';
import { demoReply } from '@/lib/ai/demo-agent';
import { getAiProvider, rateLimit } from '@/lib/ai/provider';

export const runtime = 'nodejs';

const contextSchema = z.object({
  name: z.string().max(120),
  courses: z
    .array(
      z.object({
        id: z.string().max(80),
        code: z.string().max(40),
        title: z.string().max(200),
        goal: z.string().max(40),
        mastery: z.number(),
        examLabel: z.string().max(200),
        instructor: z.string().max(200),
        concepts: z.array(z.object({ name: z.string().max(200), mastery: z.number() })).max(20),
        sources: z
          .array(z.object({ name: z.string().max(240), kind: z.string().max(20), pages: z.number().optional() }))
          .max(20),
      }),
    )
    .max(20),
  assignments: z
    .array(
      z.object({
        short: z.string().max(200),
        dueLabel: z.string().max(80),
        minutes: z.number(),
        status: z.string().max(30),
        courseId: z.string().max(80),
        milestones: z.array(z.object({ label: z.string().max(200), done: z.boolean() })).max(20),
      }),
    )
    .max(20),
  tasksLeft: z.number(),
  nextTask: z.string().max(200).nullable(),
  focusMinutes: z.number(),
  streak: z.number(),
  hasConflict: z.boolean(),
});

const bodySchema = z.object({
  message: z.string().min(1).max(2000),
  context: contextSchema,
});

export async function GET() {
  const provider = getAiProvider();
  return NextResponse.json({ mode: provider.mode, provider: provider.id });
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: 'Rate limit exceeded. Try again shortly.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request', issues: parsed.error.issues }, { status: 400 });
  }

  const { message, context } = parsed.data as { message: string; context: AgentContext };
  const provider = getAiProvider();

  try {
    const result = await provider.respond({ message, context });
    return NextResponse.json({ reply: result.reply, mode: result.mode, provider: provider.id });
  } catch (error) {
    // A failed live call must degrade honestly, never masquerade as live output.
    const fallback = demoReply(message, context);
    return NextResponse.json({
      reply: fallback,
      mode: 'demo',
      provider: 'demo-local',
      notice:
        error instanceof Error
          ? `Live provider unavailable (${error.message}). Returned demonstration response instead.`
          : 'Live provider unavailable. Returned demonstration response instead.',
    });
  }
}
