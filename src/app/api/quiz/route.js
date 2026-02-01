import { NextResponse } from 'next/server';
import { generateQuiz, evaluateAnswer } from '@/lib/services/openai';
import { saveQuiz, updateProgress } from '@/lib/services/storage';

export async function POST(request) {
  try {
    const { action, topic, subject, count, difficulty, questionIndex, answer, quiz } = await request.json();

    if (action === 'generate') {
      if (!topic) {
        return NextResponse.json(
          { error: 'Please provide a topic' },
          { status: 400 }
        );
      }

      if (!process.env.OPENAI_API_KEY) {
        // Demo quiz
        const demoQuiz = {
          topic,
          subject: subject || 'General',
          questions: [
            {
              question: `What is the main concept of ${topic}?`,
              type: 'multiple-choice',
              options: ['Option A', 'Option B', 'Option C', 'Option D'],
              correctAnswer: 'Option A',
              explanation: 'This is the correct answer because...',
            },
            {
              question: `True or False: ${topic} is important for learning.`,
              type: 'true-false',
              options: ['True', 'False'],
              correctAnswer: 'True',
              explanation: 'This is true because...',
            },
          ],
          note: 'Demo mode - Add OPENAI_API_KEY for AI-generated quizzes',
        };

        const saved = await saveQuiz(demoQuiz);
        return NextResponse.json({ success: true, quiz: saved });
      }

      const generatedQuiz = await generateQuiz(topic, { count, difficulty });
      generatedQuiz.topic = topic;
      generatedQuiz.subject = subject;
      
      const saved = await saveQuiz(generatedQuiz);
      return NextResponse.json({ success: true, quiz: saved });
    }

    if (action === 'submit') {
      if (!quiz || questionIndex === undefined || !answer) {
        return NextResponse.json(
          { error: 'Quiz, question index, and answer required' },
          { status: 400 }
        );
      }

      const question = quiz.questions[questionIndex];
      
      if (!process.env.OPENAI_API_KEY) {
        const isCorrect = answer === question.correctAnswer;
        return NextResponse.json({
          isCorrect,
          feedback: isCorrect ? 'Correct!' : `Incorrect. The answer is: ${question.correctAnswer}`,
          correctAnswer: question.correctAnswer,
        });
      }

      const evaluation = await evaluateAnswer(
        question.question,
        answer,
        question.correctAnswer
      );

      // Update progress
      await updateProgress(quiz.subject || 'General', quiz.topic, evaluation.score || (evaluation.isCorrect ? 100 : 0));

      return NextResponse.json(evaluation);
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Quiz error:', error);
    return NextResponse.json(
      { error: 'Failed to process quiz', details: error.message },
      { status: 500 }
    );
  }
}
