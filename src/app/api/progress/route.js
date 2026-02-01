import { NextResponse } from 'next/server';
import { getProgress } from '@/lib/services/storage';

export async function GET() {
  try {
    const progress = await getProgress();
    return NextResponse.json(progress);
  } catch (error) {
    console.error('Get progress error:', error);
    return NextResponse.json(
      { error: 'Failed to get progress' },
      { status: 500 }
    );
  }
}
