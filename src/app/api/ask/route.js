import { NextResponse } from 'next/server';
import { askTutor } from '@/lib/services/openai';
import { saveSession, getSession } from '@/lib/services/storage';

export async function POST(request) {
  try {
    const { question, sessionId, subject, level } = await request.json();

    if (!question) {
      return NextResponse.json(
        { error: 'Please provide a question' },
        { status: 400 }
      );
    }

    // Get or create session
    let session = sessionId ? await getSession(sessionId) : null;
    if (!session) {
      session = {
        id: Date.now().toString(),
        subject: subject || 'General',
        level: level || 'intermediate',
        history: [],
      };
    }

    if (!process.env.OPENAI_API_KEY) {
      // Demo response
      const demoResponse = {
        explanation: `Great question about "${question.substring(0, 50)}..."! Let me break this down for you.`,
        steps: [
          'First, understand the basic concept',
          'Then, apply it to specific examples',
          'Finally, practice with variations',
        ],
        example: 'Here\'s a practical example that illustrates this concept...',
        checkQuestion: 'Can you explain this concept back to me in your own words?',
        relatedTopics: ['Related Topic 1', 'Related Topic 2'],
        note: 'Demo mode - Add OPENAI_API_KEY for real AI tutoring',
      };

      session.history.push(
        { role: 'user', content: question },
        { role: 'assistant', content: JSON.stringify(demoResponse) }
      );
      await saveSession(session);

      return NextResponse.json({
        response: demoResponse,
        sessionId: session.id,
      });
    }

    // Get AI response
    const response = await askTutor(question, {
      subject: session.subject,
      level: session.level,
      history: session.history.slice(-10), // Keep last 10 messages for context
    });

    // Update session history
    session.history.push(
      { role: 'user', content: question },
      { role: 'assistant', content: JSON.stringify(response) }
    );
    await saveSession(session);

    return NextResponse.json({
      success: true,
      response,
      sessionId: session.id,
    });
  } catch (error) {
    console.error('Ask tutor error:', error);
    return NextResponse.json(
      { error: 'Failed to get response', details: error.message },
      { status: 500 }
    );
  }
}
