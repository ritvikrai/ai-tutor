# AI Tutor

Personalized AI tutoring with adaptive learning paths.

## Features

- 📚 Multi-subject support
- 🎯 Personalized learning paths
- 📝 AI-generated quizzes
- 📊 Progress tracking
- 💬 Ask questions in natural language

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **AI**: OpenAI GPT-4o
- **Styling**: Tailwind CSS
- **Storage**: File-based JSON

## Getting Started

```bash
npm install
cp .env.example .env  # Add your OPENAI_API_KEY
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ask` | Ask a learning question |
| POST | `/api/quiz` | Generate a quiz |
| GET/POST | `/api/progress` | Track learning progress |
| POST | `/api/learning-path` | Generate learning path |

## Demo Mode

Works without API key with sample content.

## License

MIT
