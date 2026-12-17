export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { UserStatus } from '@prisma/client';
import prisma from '@/lib/prisma';
import { 
  verifyPassword, 
  generateToken, 
  setAuthCookie,
  createAuditLog 
} from '@/lib/auth';
import {
  clearRateLimit,
  getClientIp,
  isRateLimited,
  recordRateLimitAttempt,
} from '@/lib/rate-limit';

const LOGIN_RATE_LIMIT_NAMESPACE = 'auth:login';
const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const ip = getClientIp(request);
    const limitKey = `${ip}:${cleanEmail}`;

    if (await isRateLimited(LOGIN_RATE_LIMIT_NAMESPACE, limitKey, LOGIN_MAX_ATTEMPTS)) {
      return NextResponse.json(
        { error: 'Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit.' },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      await recordRateLimitAttempt(LOGIN_RATE_LIMIT_NAMESPACE, limitKey, LOGIN_WINDOW_MS);
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    if (user.status !== UserStatus.ACTIVE) {
      return NextResponse.json(
        { error: 'Account is not active' },
        { status: 403 }
      );
    }

    const isValidPassword = await verifyPassword(password, user.passwordHash);
    if (!isValidPassword) {
      await recordRateLimitAttempt(LOGIN_RATE_LIMIT_NAMESPACE, limitKey, LOGIN_WINDOW_MS);
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    await clearRateLimit(LOGIN_RATE_LIMIT_NAMESPACE, limitKey);

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Set auth cookie
    await setAuthCookie(token);

    // Create audit log
    await createAuditLog(
      user.id,
      'USER_LOGIN',
      'User',
      user.id,
      { email: user.email }
    );

    return NextResponse.json(
      {
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          fullName: user.fullName,
          major: user.major,
          cohort: user.cohort,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
