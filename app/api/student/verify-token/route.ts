export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';

import prisma from '@/lib/prisma';
import { createAuditLog, getCurrentUserFromRequest } from '@/lib/auth';
import {
  clearRateLimit,
  getClientIp,
  isRateLimited,
  recordRateLimitAttempt,
} from '@/lib/rate-limit';
import { getTeacherTokens } from '@/lib/settings';

const TOKEN_RATE_LIMIT_NAMESPACE = 'student:verify-token';
const TOKEN_MAX_ATTEMPTS = 5;
// Campus Wi-Fi shares one IP, so a few students' typos must not block the whole class.
const TOKEN_MAX_IP_ATTEMPTS = 100;
const TOKEN_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);

    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const ip = getClientIp(request);
    const userLimitKey = `user:${user.id}`;
    const ipLimitKey = `ip:${ip}`;

    const [userLimited, ipLimited] = await Promise.all([
      isRateLimited(TOKEN_RATE_LIMIT_NAMESPACE, userLimitKey, TOKEN_MAX_ATTEMPTS),
      isRateLimited(TOKEN_RATE_LIMIT_NAMESPACE, ipLimitKey, TOKEN_MAX_IP_ATTEMPTS),
    ]);

    if (userLimited || ipLimited) {
      return NextResponse.json(
        { error: 'Terlalu banyak percobaan token. Silakan coba lagi dalam 15 menit.' },
        { status: 429 }
      );
    }

    const { token } = await request.json();

    const validTokens = await getTeacherTokens();
    const normalizedToken = typeof token === 'string' ? token.trim().toUpperCase() : '';
    if (!normalizedToken || !validTokens.includes(normalizedToken)) {
      await Promise.all([
        recordRateLimitAttempt(TOKEN_RATE_LIMIT_NAMESPACE, userLimitKey, TOKEN_WINDOW_MS),
        recordRateLimitAttempt(TOKEN_RATE_LIMIT_NAMESPACE, ipLimitKey, TOKEN_WINDOW_MS),
      ]);
      return NextResponse.json({ error: 'Token tidak valid. Silakan tanya dosen Anda.' }, { status: 400 });
    }

    await clearRateLimit(TOKEN_RATE_LIMIT_NAMESPACE, userLimitKey);

    await prisma.user.update({
      where: { id: user.id },
      data: { hasModuleAccess: true }
    });

    await createAuditLog(user.id, 'MODULE_ACCESS_UNLOCKED', 'User', user.id);

    return NextResponse.json(
      { message: 'Akses modul berhasil dibuka!' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Verify token error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
