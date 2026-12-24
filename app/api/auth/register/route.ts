export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { UserRole, UserStatus } from '@prisma/client';
import prisma from '@/lib/prisma';
import { 
  hashPassword, 
  generateToken, 
  setAuthCookie, 
  validateRegistrationData,
  createAuditLog,
  type RegisterData 
} from '@/lib/auth';
import { consumeRateLimit, getClientIp } from '@/lib/rate-limit';

const REGISTER_RATE_LIMIT_NAMESPACE = 'auth:register';
// Whole classes register at once from one campus IP, so this only stops bulk abuse.
const REGISTER_MAX_ATTEMPTS = 200;
const REGISTER_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rateCheck = await consumeRateLimit(
      REGISTER_RATE_LIMIT_NAMESPACE,
      ip,
      REGISTER_MAX_ATTEMPTS,
      REGISTER_WINDOW_MS
    );
    if (rateCheck.limited) {
      return NextResponse.json(
        { error: 'Terlalu banyak percobaan pendaftaran. Silakan coba lagi dalam 15 menit.' },
        { status: 429 }
      );
    }

    const body: RegisterData = await request.json();

    // Validate registration data
    const validation = validateRegistrationData(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Periksa lagi nama, email, dan password (minimal 8 karakter).', details: validation.errors },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email ini sudah terdaftar. Silakan masuk.' },
        { status: 409 }
      );
    }

    // Determine role based on email domain
    const emailDomain = body.email.split('@')[1]?.toLowerCase();

    // Enforce email domain whitelisting if configured in env
    const allowedDomainsStr = process.env.ALLOWED_EMAIL_DOMAINS;
    if (allowedDomainsStr) {
      const allowedDomains = allowedDomainsStr.split(',').map((d) => d.trim().toLowerCase());
      if (!allowedDomains.includes(emailDomain)) {
        return NextResponse.json(
          { error: 'Domain email tidak diperbolehkan. Silakan gunakan email kampus resmi Anda.' },
          { status: 400 }
        );
      }
    }

    // ponytail: all public registrations default strictly to STUDENT role to prevent privilege escalation
    const role = UserRole.STUDENT;

    // Hash password
    const passwordHash = await hashPassword(body.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: body.email.toLowerCase(),
        passwordHash,
        role,
        fullName: body.fullName.trim(),
        major: body.major?.trim() || null,
        cohort: body.cohort?.trim() || null,
        status: UserStatus.ACTIVE,
      },
      select: {
        id: true,
        email: true,
        role: true,
        fullName: true,
        major: true,
        cohort: true,
        createdAt: true,
      },
    });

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
      'USER_REGISTERED',
      'User',
      user.id,
      { email: user.email, role: user.role }
    );

    return NextResponse.json(
      {
        message: 'Registration successful',
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          fullName: user.fullName,
          major: user.major,
          cohort: user.cohort,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server. Coba lagi sebentar lagi.' },
      { status: 500 }
    );
  }
}
