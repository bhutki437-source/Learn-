import type {
  ChatMessage,
  DifficultyLevel,
  ExplanationStyle,
  GeneratedLesson,
  LearningLevel,
  QuickActionResult,
  QuickActionType,
  QuizQuestion,
  ScienceSubject,
} from '../types/lesson';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const message =
      typeof data.error === 'string' && data.error.trim()
        ? data.error
        : `Request failed with status ${res.status}. Please try again.`;
    throw new Error(message);
  }
  return data as T;
}

export interface GenerateLessonParams {
  topic: string;
  subject: ScienceSubject;
  level: LearningLevel;
  difficulty: DifficultyLevel;
  style: ExplanationStyle;
}

export async function generateLessonApi(params: GenerateLessonParams): Promise<GeneratedLesson> {
  return postJson<GeneratedLesson>('/api/lessons/generate', params);
}

export async function runQuickActionApi(params: {
  action: QuickActionType;
  topic: string;
  subject: ScienceSubject;
  level: LearningLevel;
  context: string;
}): Promise<QuickActionResult> {
  return postJson<QuickActionResult>('/api/lessons/quick-action', params);
}

export async function askTeacherApi(params: {
  topic: string;
  subject: ScienceSubject;
  level: LearningLevel;
  lessonSummary: string;
  history: Pick<ChatMessage, 'role' | 'content'>[];
  question: string;
}): Promise<{ answer: string }> {
  return postJson<{ answer: string }>('/api/lessons/ask-teacher', params);
}

export async function generateQuizApi(params: {
  topic: string;
  subject: ScienceSubject;
  difficulty: DifficultyLevel;
  questionCount: number;
}): Promise<{
  topic: string;
  subject: ScienceSubject;
  difficulty: DifficultyLevel;
  questions: QuizQuestion[];
}> {
  return postJson('/api/quizzes/generate', params);
}
