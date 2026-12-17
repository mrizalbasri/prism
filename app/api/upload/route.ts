import prisma from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import crypto from 'crypto';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { isValidAudioBuffer } from '@/lib/audio-validation';
import { consumeRateLimit } from '@/lib/rate-limit';
import { uploadAudio } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const UPLOAD_RATE_LIMIT_NAMESPACE = 'upload:audio';
const UPLOAD_MAX_ATTEMPTS = 20;
const UPLOAD_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rateCheck = await consumeRateLimit(
      UPLOAD_RATE_LIMIT_NAMESPACE,
      user.id,
      UPLOAD_MAX_ATTEMPTS,
      UPLOAD_WINDOW_MS
    );
    if (rateCheck.limited) {
      return NextResponse.json(
        { error: 'Terlalu banyak unggahan audio. Silakan tunggu beberapa menit.' },
        { status: 429 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (!file.type.startsWith('audio/')) {
      return NextResponse.json({ error: 'Invalid file type. Only audio is allowed.' }, { status: 400 });
    }

    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File size must be between 1 byte and 10MB.' }, { status: 400 });
    }

    const ALLOWED_EXTENSIONS = ['.webm', '.mp3', '.wav', '.m4a', '.ogg', '.aac'];
    let cleanedExt = path.extname(file.name).toLowerCase().split(';')[0];
    if (!cleanedExt.startsWith('.')) {
      cleanedExt = '.' + cleanedExt;
    }
    if (!ALLOWED_EXTENSIONS.includes(cleanedExt)) {
      return NextResponse.json({ error: 'Invalid file extension.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (!isValidAudioBuffer(buffer, cleanedExt)) {
      return NextResponse.json(
        { error: 'Invalid audio file signature. File content does not match the audio format.' },
        { status: 400 }
      );
    }

    // 5. Generate cryptographically secure unique file name
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    const fileName = `${timestamp}_${randomString}${cleanedExt}`;

    // Upload via cloud storage (R2/S3) or fallback to local disk
    const { url, provider } = await uploadAudio(buffer, fileName, file.type);

    await prisma.auditLog.create({ data: { userId: user.id, action: 'AUDIO_UPLOADED', resource: 'Audio', metadata: { url, provider } } });
    return NextResponse.json({ url, provider }, { status: 200 });
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json({ error: 'Internal server error during upload' }, { status: 500 });
  }
}
