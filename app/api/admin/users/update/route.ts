export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import {
  createAuditLog,
  getCurrentUserFromRequest,
  hashPassword,
} from '@/lib/auth';
import { UserStatus, Prisma } from '@prisma/client';

export async function POST(request: NextRequest) {
  try {
    const adminUser = await getCurrentUserFromRequest(request);
    if (!adminUser || adminUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const {
      userId,
      status,
      hasModuleAccess,
      resetTest,
      allowRetake,
      newPassword,
    } = body;

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (targetUser.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Only student accounts can be updated' }, { status: 400 });
    }

    const updateData: Prisma.UserUpdateInput = {};
    const auditMetadata: Record<string, unknown> = { targetUserId: userId };

    if (status === 'ACTIVE' || status === 'SUSPENDED') {
      updateData.status = status as UserStatus;
      auditMetadata.status = status;
    }
    if (typeof hasModuleAccess === 'boolean') {
      updateData.hasModuleAccess = hasModuleAccess;
      auditMetadata.hasModuleAccess = hasModuleAccess;
    }
    if (typeof allowRetake === 'boolean') {
      updateData.allowRetake = allowRetake;
      auditMetadata.allowRetake = allowRetake;
    }

    if (newPassword !== undefined) {
      if (
        typeof newPassword !== 'string' ||
        newPassword.length < 8 ||
        newPassword.length > 128
      ) {
        return NextResponse.json(
          { error: 'Password baru harus terdiri dari 8 hingga 128 karakter.' },
          { status: 400 }
        );
      }
      updateData.passwordHash = await hashPassword(newPassword);
      auditMetadata.passwordReset = true;
    }

    if (resetTest === true) {
      await prisma.testAttempt.deleteMany({
        where: { userId },
      });
      updateData.hasModuleAccess = false;
      auditMetadata.resetTest = true;
      auditMetadata.hasModuleAccess = false;
    }

    if (Object.keys(updateData).length === 0 && resetTest !== true) {
      return NextResponse.json({ error: 'No update parameters provided' }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        status: true,
        hasModuleAccess: true,
        allowRetake: true,
        cohort: true,
        major: true,
      },
    });

    await createAuditLog(
      adminUser.id,
      newPassword !== undefined ? 'USER_PASSWORD_RESET' : 'USER_UPDATED',
      'User',
      userId,
      auditMetadata
    );

    return NextResponse.json(
      {
        message: 'User updated successfully',
        user: updatedUser,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
