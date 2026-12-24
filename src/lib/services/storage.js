import { promises as fs } from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const PROGRESS_FILE = path.join(DATA_DIR, 'progress.json');
const QUIZZES_FILE = path.join(DATA_DIR, 'quizzes.json');

async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (e) {}
}

// Sessions
export async function saveSession(session) {
  await ensureDataDir();
  let data;
  try {
    const file = await fs.readFile(SESSIONS_FILE, 'utf-8');
    data = JSON.parse(file);
  } catch (e) {
    data = { sessions: [] };
  }
  
  const entry = {
    id: session.id || Date.now().toString(),
    ...session,
    updatedAt: new Date().toISOString(),
  };
  
  const existingIndex = data.sessions.findIndex(s => s.id === entry.id);
  if (existingIndex >= 0) {
    data.sessions[existingIndex] = entry;
  } else {
    entry.createdAt = new Date().toISOString();
    data.sessions.unshift(entry);
  }
  
  data.sessions = data.sessions.slice(0, 50);
  await fs.writeFile(SESSIONS_FILE, JSON.stringify(data, null, 2));
  return entry;
}

export async function getSession(id) {
  await ensureDataDir();
  try {
    const file = await fs.readFile(SESSIONS_FILE, 'utf-8');
    const data = JSON.parse(file);
    return data.sessions.find(s => s.id === id);
  } catch (e) {
    return null;
  }
}

export async function getSessions() {
  await ensureDataDir();
  try {
    const file = await fs.readFile(SESSIONS_FILE, 'utf-8');
    return JSON.parse(file).sessions;
  } catch (e) {
    return [];
  }
}

// Progress tracking
export async function updateProgress(subject, topic, score) {
  await ensureDataDir();
  let data;
  try {
    const file = await fs.readFile(PROGRESS_FILE, 'utf-8');
    data = JSON.parse(file);
  } catch (e) {
    data = { subjects: {}, totalQuizzes: 0, avgScore: 0 };
  }
  
  if (!data.subjects[subject]) {
    data.subjects[subject] = { topics: {}, avgScore: 0 };
  }
  
  if (!data.subjects[subject].topics[topic]) {
    data.subjects[subject].topics[topic] = { attempts: [], bestScore: 0 };
  }
  
  const topicData = data.subjects[subject].topics[topic];
  topicData.attempts.push({ score, date: new Date().toISOString() });
  topicData.bestScore = Math.max(topicData.bestScore, score);
  
  // Calculate averages
  const allScores = topicData.attempts.map(a => a.score);
  topicData.avgScore = allScores.reduce((a, b) => a + b, 0) / allScores.length;

  const topicScores = Object.values(data.subjects[subject].topics).map(t => t.avgScore);
  data.subjects[subject].avgScore = topicScores.reduce((a, b) => a + b, 0) / topicScores.length;

  data.totalQuizzes++;
  
  await fs.writeFile(PROGRESS_FILE, JSON.stringify(data, null, 2));
  return data;
}

export async function getProgress() {
  await ensureDataDir();
  try {
    const file = await fs.readFile(PROGRESS_FILE, 'utf-8');
    return JSON.parse(file);
  } catch (e) {
    return { subjects: {}, totalQuizzes: 0 };
  }
}

// Quiz storage
export async function saveQuiz(quiz) {
  await ensureDataDir();
  let data;
  try {
    const file = await fs.readFile(QUIZZES_FILE, 'utf-8');
    data = JSON.parse(file);
  } catch (e) {
    data = { quizzes: [] };
  }
  
  const entry = {
    id: Date.now().toString(),
    ...quiz,
    createdAt: new Date().toISOString(),
  };
  
  data.quizzes.unshift(entry);
  data.quizzes = data.quizzes.slice(0, 50);
  
  await fs.writeFile(QUIZZES_FILE, JSON.stringify(data, null, 2));
  return entry;
}

export async function getQuizzes(subject = null) {
  await ensureDataDir();
  try {
    const file = await fs.readFile(QUIZZES_FILE, 'utf-8');
    let quizzes = JSON.parse(file).quizzes;
    if (subject) {
      quizzes = quizzes.filter(q => q.subject === subject);
    }
    return quizzes;
  } catch (e) {
    return [];
  }
}
