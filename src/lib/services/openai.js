import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function askTutor(question, context = {}) {
  const systemPrompt = `You are a patient, encouraging tutor specializing in ${context.subject || 'general education'}. 
Level: ${context.level || 'intermediate'}

Teaching style:
- Break down complex concepts into simple steps
- Use analogies and real-world examples
- Ask guiding questions to check understanding
- Provide positive reinforcement
- Adapt to the student's pace

When explaining:
1. Start with the key concept
2. Build understanding step by step
3. Provide an example
4. Check understanding with a question

Return JSON:
{
  "explanation": "Main explanation",
  "steps": ["Step 1", "Step 2"],
  "example": "Concrete example",
  "checkQuestion": "Question to verify understanding",
  "hint": "Hint if they struggle",
  "relatedTopics": ["Topic 1", "Topic 2"],
  "difficulty": "easy/medium/hard"
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      ...(context.history || []),
      { role: 'user', content: question },
    ],
    max_tokens: 1500,
    temperature: 0.7,
  });

  const content = response.choices[0].message.content;
  
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {}
  
  return { explanation: content, steps: [], relatedTopics: [] };
}

export async function generateQuiz(topic, options = {}) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `Generate a quiz on the given topic. Return JSON:
{
  "questions": [
    {
      "question": "Question text",
      "type": "multiple-choice/true-false/short-answer",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": "A",
      "explanation": "Why this is correct"
    }
  ]
}`,
      },
      {
        role: 'user',
        content: `Generate ${options.count || 5} ${options.difficulty || 'medium'} questions about: ${topic}`,
      },
    ],
    max_tokens: 2000,
  });

  const content = response.choices[0].message.content;
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {}
  
  return { questions: [] };
}

export async function evaluateAnswer(question, answer, correctAnswer) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `Evaluate the student's answer. Be encouraging but accurate. Return JSON:
{
  "isCorrect": true/false,
  "score": 0-100,
  "feedback": "Constructive feedback",
  "correctAnswer": "The correct answer if wrong",
  "improvement": "How to improve"
}`,
      },
      {
        role: 'user',
        content: `Question: ${question}\nStudent's answer: ${answer}\nExpected answer: ${correctAnswer}`,
      },
    ],
    max_tokens: 400,
  });

  const content = response.choices[0].message.content;
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {}
  
  return { isCorrect: false, feedback: content };
}

export async function generateLearningPath(topic, currentLevel) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `Create a structured learning path. Return JSON:
{
  "topic": "Topic name",
  "modules": [
    {
      "title": "Module title",
      "description": "What you'll learn",
      "concepts": ["Concept 1", "Concept 2"],
      "estimatedTime": "30 min",
      "difficulty": "beginner/intermediate/advanced"
    }
  ],
  "prerequisites": ["Prerequisite 1"],
  "totalEstimatedTime": "5 hours"
}`,
      },
      {
        role: 'user',
        content: `Create a learning path for ${topic}. Student's current level: ${currentLevel}`,
      },
    ],
    max_tokens: 1200,
  });

  const content = response.choices[0].message.content;
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {}
  
  return { topic, modules: [] };
}
