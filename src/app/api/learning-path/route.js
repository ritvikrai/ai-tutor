import { NextResponse } from 'next/server';
import { generateLearningPath } from '@/lib/services/openai';

export async function POST(request) {
  try {
    const { topic, currentLevel } = await request.json();

    if (!topic) {
      return NextResponse.json(
        { error: 'Please provide a topic' },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      // Demo learning path
      return NextResponse.json({
        topic,
        modules: [
          {
            title: 'Introduction',
            description: 'Get started with the basics',
            concepts: ['Fundamental concept 1', 'Fundamental concept 2'],
            estimatedTime: '30 min',
            difficulty: 'beginner',
          },
          {
            title: 'Core Concepts',
            description: 'Deep dive into main topics',
            concepts: ['Core concept 1', 'Core concept 2'],
            estimatedTime: '1 hour',
            difficulty: 'intermediate',
          },
          {
            title: 'Advanced Applications',
            description: 'Apply what you\'ve learned',
            concepts: ['Advanced concept 1', 'Advanced concept 2'],
            estimatedTime: '2 hours',
            difficulty: 'advanced',
          },
        ],
        prerequisites: [],
        totalEstimatedTime: '3.5 hours',
        note: 'Demo mode - Add OPENAI_API_KEY for personalized learning paths',
      });
    }

    const path = await generateLearningPath(topic, currentLevel);
    return NextResponse.json(path);
  } catch (error) {
    console.error('Learning path error:', error);
    return NextResponse.json(
      { error: 'Failed to generate learning path', details: error.message },
      { status: 500 }
    );
  }
}
