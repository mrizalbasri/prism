export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromRequest, createAuditLog } from '@/lib/auth';
import { consumeRateLimit } from '@/lib/rate-limit';

const VIOLATION_RATE_LIMIT_NAMESPACE = 'test:log-violation';
const VIOLATION_MAX_EVENTS = 30;
const VIOLATION_WINDOW_MS = 15 * 60 * 1000;

const ALLOWED_VIOLATION_TYPES = new Set([
  'TAB_SWITCH',
  'WINDOW_BLUR',
  'COPY_ATTEMPT',
  'PASTE_ATTEMPT',
  'FULLSCREEN_EXIT',
]);

const ALLOWED_SECTIONS = new Set([
  'vocabulary',
  'grammar',
  'listening',
  'reading',
  'writing',
  'speaking',
  'unknown',
]);

function sanitizeDetails(details: unknown): Record<string, unknown> | null {
  if (!details || typeof details !== 'object' || Array.isArray(details)) {
    return null;
  }
  const serialized = JSON.stringify(details);
  if (serialized.length > 500) {
    return { truncated: true, warningCount: (details as Record<string, unknown>).warningCount ?? null };
  }
  return details as Record<string, unknown>;
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rateCheck = await consumeRateLimit(
      VIOLATION_RATE_LIMIT_NAMESPACE,
      user.id,
      VIOLATION_MAX_EVENTS,
      VIOLATION_WINDOW_MS
    );
    if (rateCheck.limited) {
      return NextResponse.json({ error: 'Too many violation reports' }, { status: 429 });
    }

    const body = await request.json().catch(() => ({}));
    const rawType = typeof body?.violationType === 'string' ? body.violationType.trim().toUpperCase() : 'TAB_SWITCH';
    const rawSection = typeof body?.section === 'string' ? body.section.trim().toLowerCase() : 'unknown';

    const violationType = ALLOWED_VIOLATION_TYPES.has(rawType) ? rawType : 'TAB_SWITCH';
    const section = ALLOWED_SECTIONS.has(rawSection) ? rawSection : 'unknown';

    await createAuditLog(
      user.id,
      'TEST_VIOLATION_DETECTED',
      'TestAttempt',
      user.id,
      {
        violationType,
        section,
        details: sanitizeDetails(body?.details),
        timestamp: new Date().toISOString(),
      }
    );

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Log violation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
