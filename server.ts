import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';

const ALLOWED_SUBJECTS = new Set([
  'Physics',
  'Chemistry',
  'Biology',
  'Mathematics',
  'Computer Science',
  'General Science',
]);

const ALLOWED_LEVELS = new Set(['School', 'High School', 'Beginner', 'Advanced']);
const ALLOWED_DIFFICULTIES = new Set(['Beginner', 'Intermediate', 'Advanced']);
const ALLOWED_STYLES = new Set(['Simple', 'Detailed', 'Exam Preparation']);
const ALLOWED_ACTIONS = new Set(['explain_more', 'eli10', 'examples', 'summarize']);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\0/g, '').slice(0, maxLen);
}

function parseJsonSafe<T>(raw: string | undefined, context: string): T {
  if (!raw) {
    throw new Error(`Empty AI response for ${context}.`);
  }
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    throw new Error(`The AI returned malformed structured data for ${context}. Please try again.`);
  }
}

async function withRetry<T>(fn: () => Promise<T>, attempts = 2): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('429') ||
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('ECONNRESET');
      if (!isTransient || i === attempts - 1) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (i + 1)));
    }
  }
  throw lastError;
}

function formatApiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return {
      status: 500,
      message: 'The server API key is not configured yet. Please check Settings > Secrets.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message: 'AI API key permission issue. Please verify the key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI usage limit reached right now. Please wait a moment and try again.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 502,
      message: 'The requested AI model could not be reached. Please try again shortly.',
    };
  }
  return {
    status: 500,
    message: raw.length > 220 ? 'Unable to complete the AI request right now. Please try again.' : raw,
  };
}

const lessonSchema = {
  type: 'object',
  properties: {
    topic: { type: 'string' },
    subject: { type: 'string' },
    introduction: { type: 'string', description: 'Simple engaging introduction explaining why this topic matters.' },
    definition: { type: 'string', description: 'Clear, accurate scientific definition.' },
    basicConcepts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          explanation: { type: 'string' },
        },
        required: ['title', 'explanation'],
      },
    },
    detailedExplanation: {
      type: 'string',
      description: 'Comprehensive step-by-step narrative using clear paragraphs. Define technical terms when introduced.',
    },
    howItWorks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          stepNumber: { type: 'integer' },
          title: { type: 'string' },
          description: { type: 'string' },
        },
        required: ['stepNumber', 'title', 'description'],
      },
    },
    typesAndClassifications: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          description: { type: 'string' },
          example: { type: 'string' },
        },
        required: ['category', 'description', 'example'],
      },
    },
    importantComponents: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          role: { type: 'string' },
          analogy: { type: 'string' },
        },
        required: ['name', 'role'],
      },
    },
    realLifeApplications: {
      type: 'array',
      items: { type: 'string' },
    },
    scientificExamples: {
      type: 'array',
      items: { type: 'string' },
    },
    advantagesAndDisadvantages: {
      type: 'object',
      properties: {
        applicable: { type: 'boolean' },
        advantages: { type: 'array', items: { type: 'string' } },
        disadvantages: { type: 'array', items: { type: 'string' } },
      },
      required: ['applicable', 'advantages', 'disadvantages'],
    },
    importantFacts: {
      type: 'array',
      items: { type: 'string' },
    },
    summary: { type: 'string' },
    keyTerms: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          term: { type: 'string' },
          definition: { type: 'string' },
        },
        required: ['term', 'definition'],
      },
    },
    faqs: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          answer: { type: 'string' },
        },
        required: ['question', 'answer'],
      },
    },
    quiz: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctIndex: { type: 'integer' },
          explanation: { type: 'string' },
        },
        required: ['id', 'question', 'options', 'correctIndex', 'explanation'],
      },
    },
    formulas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          latex: { type: 'string', description: 'Valid LaTeX formula string without surrounding $ delimiters.' },
          description: { type: 'string' },
          variables: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                symbol: { type: 'string', description: 'LaTeX symbol without $ delimiters.' },
                meaning: { type: 'string' },
              },
              required: ['symbol', 'meaning'],
            },
          },
        },
        required: ['title', 'latex', 'description', 'variables'],
      },
    },
    flowchart: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        caption: { type: 'string' },
        steps: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              label: { type: 'string' },
              detail: { type: 'string' },
              stage: { type: 'string' },
            },
            required: ['id', 'label', 'detail'],
          },
        },
      },
      required: ['title', 'caption', 'steps'],
    },
    diagram: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        subtitle: { type: 'string' },
        kind: { type: 'string', enum: ['structure', 'system', 'hierarchy', 'cycle'] },
        parts: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              role: { type: 'string' },
              location: { type: 'string' },
            },
            required: ['name', 'role', 'location'],
          },
        },
      },
      required: ['title', 'subtitle', 'kind', 'parts'],
    },
    comparisonTable: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        headers: { type: 'array', items: { type: 'string' } },
        rows: {
          type: 'array',
          items: { type: 'array', items: { type: 'string' } },
        },
      },
      required: ['title', 'headers', 'rows'],
    },
    uncertaintyNote: {
      type: 'string',
      description: 'Empty string if well-established science; otherwise note any ongoing research or uncertainty honestly.',
    },
  },
  required: [
    'topic',
    'subject',
    'introduction',
    'definition',
    'basicConcepts',
    'detailedExplanation',
    'howItWorks',
    'typesAndClassifications',
    'importantComponents',
    'realLifeApplications',
    'scientificExamples',
    'advantagesAndDisadvantages',
    'importantFacts',
    'summary',
    'keyTerms',
    'faqs',
    'quiz',
    'formulas',
    'flowchart',
    'diagram',
    'comparisonTable',
    'uncertaintyNote',
  ],
};

const quizSchema = {
  type: 'object',
  properties: {
    topic: { type: 'string' },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctIndex: { type: 'integer' },
          explanation: { type: 'string' },
        },
        required: ['id', 'question', 'options', 'correctIndex', 'explanation'],
      },
    },
  },
  required: ['topic', 'questions'],
};

const quickActionSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    content: { type: 'string' },
    highlights: { type: 'array', items: { type: 'string' } },
    formulas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          latex: { type: 'string' },
        },
        required: ['label', 'latex'],
      },
    },
  },
  required: ['title', 'content', 'highlights', 'formulas'],
};

const app = express();
app.use(express.json({ limit: '1mb' }));

// Simple per-IP lightweight rate limiter for AI routes
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(req: Request, res: Response, maxPerMinute = 20): boolean {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (bucket.count >= maxPerMinute) {
    res.status(429).json({ error: 'Too many requests. Please wait a moment before generating again.' });
    return false;
  }
  bucket.count += 1;
  return true;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post('/api/lessons/generate', async (req: Request, res: Response) => {
  if (!checkRateLimit(req, res, 15)) return;

  const topic = sanitizeText(req.body?.topic, 160);
  const subjectRaw = sanitizeText(req.body?.subject, 40);
  const levelRaw = sanitizeText(req.body?.level, 40);
  const difficultyRaw = sanitizeText(req.body?.difficulty, 40);
  const styleRaw = sanitizeText(req.body?.style, 40);

  if (topic.length < 2) {
    res.status(400).json({ error: 'Please enter a valid science topic (at least 2 characters).' });
    return;
  }

  const subject = ALLOWED_SUBJECTS.has(subjectRaw) ? subjectRaw : 'General Science';
  const level = ALLOWED_LEVELS.has(levelRaw) ? levelRaw : 'High School';
  const difficulty = ALLOWED_DIFFICULTIES.has(difficultyRaw) ? difficultyRaw : 'Intermediate';
  const style = ALLOWED_STYLES.has(styleRaw) ? styleRaw : 'Simple';

  const systemInstruction = `You are SciLearn AI, a careful, accurate, warm science teacher creating structured lessons for students.
Rules:
- Adapt vocabulary, depth, and examples for Learning Level: ${level}, Difficulty: ${difficulty}, Explanation Style: ${style}, Subject: ${subject}.
- Use clear, simple language. Define every technical term right when it first appears.
- Give relatable examples immediately after difficult ideas.
- Never invent scientific facts, equations, statistics, or citations. If something is debated or not fully established, explain that clearly in uncertaintyNote (otherwise leave uncertaintyNote as an empty string).
- All formulas must use valid LaTeX syntax WITHOUT surrounding $ or $$ delimiters (for example: F = m \\cdot a, or E = mc^2, or 6CO_2 + 6H_2O \\xrightarrow{\\text{light}} C_6H_{12}O_6 + 6O_2). If the topic truly has no mathematical or chemical equation, return an empty formulas array.
- Include accurate, logically ordered flowchart steps (4 to 6 steps) showing the process or mechanism.
- Include accurate structured diagram parts (4 to 6 parts) describing real structural components or layers (kind: 'structure' for anatomy/cell/apparatus, 'system' for interacting parts, 'hierarchy' for classifications/layers, or 'cycle' for repeating cycles).
- Include a genuinely useful comparison table (3 to 4 columns, 3 to 5 rows) comparing key types, stages, or related concepts.
- For quiz: generate exactly 5 multiple-choice questions calibrated to ${difficulty} difficulty, each with 4 distinct options, a valid 0-based correctIndex (0..3), and a clear educational explanation.
- Keep concise, crisp prose: 3-5 basicConcepts, 4-6 howItWorks steps, 2-4 typesAndClassifications, 3-5 importantComponents, 3-5 realLifeApplications, 2-4 scientificExamples, 3-5 importantFacts, 5-8 keyTerms, and 3-4 faqs.
- For advantagesAndDisadvantages: set applicable to false with empty arrays if evaluating pros/cons doesn't meaningfully fit a natural law or pure concept; set applicable to true with 3-4 items each when it genuinely fits (e.g., technologies, processes, algorithms, energy sources).`;

  const prompt = `Create a complete 15-section structured science lesson for the topic: "${topic}".
Subject focus: ${subject}.
Learning level: ${level}.
Quiz & explanation difficulty: ${difficulty}.
Style: ${style}.
Remember to follow the JSON schema strictly.`;

  try {
    const ai = getGeminiClient();
    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: MODEL_NAME,
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: lessonSchema,
        },
      }),
    );

    const parsed = parseJsonSafe<Record<string, unknown>>(interaction.output_text, 'lesson generation');

    // Normalize quiz options and IDs safely
    const rawQuiz = Array.isArray(parsed.quiz) ? parsed.quiz : [];
    const normalizedQuiz = rawQuiz.slice(0, 8).map((q: unknown, idx: number) => {
      const item = q as Record<string, unknown>;
      const options = Array.isArray(item.options)
        ? item.options.map((o) => String(o)).slice(0, 4)
        : ['Option A', 'Option B', 'Option C', 'Option D'];
      const correctIndex =
        typeof item.correctIndex === 'number' &&
        item.correctIndex >= 0 &&
        item.correctIndex < options.length
          ? Math.floor(item.correctIndex)
          : 0;
      return {
        id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `q-${idx + 1}`,
        question: String(item.question || ''),
        options,
        correctIndex,
        explanation: String(item.explanation || ''),
      };
    });

    const lessonId = `lesson_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    res.json({
      ...parsed,
      id: lessonId,
      topic: typeof parsed.topic === 'string' && parsed.topic.trim() ? parsed.topic.trim() : topic,
      subject,
      level,
      difficulty,
      style,
      quiz: normalizedQuiz,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    const formatted = formatApiError(error);
    console.error('[lessons/generate] error:', error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/lessons/quick-action', async (req: Request, res: Response) => {
  if (!checkRateLimit(req, res, 30)) return;

  const action = sanitizeText(req.body?.action, 32);
  const topic = sanitizeText(req.body?.topic, 160);
  const subject = sanitizeText(req.body?.subject, 40) || 'General Science';
  const level = sanitizeText(req.body?.level, 40) || 'High School';
  const context = sanitizeText(req.body?.context, 2500);

  if (!ALLOWED_ACTIONS.has(action) || !topic) {
    res.status(400).json({ error: 'Invalid quick action request.' });
    return;
  }

  const instructionsMap = {
    explain_more: `Provide a deeper, step-by-step elaboration on "${topic}" (${subject}, ${level}) that builds intuition without skipping crucial mechanisms. Clarify common misconceptions.`,
    eli10: `Explain "${topic}" as if talking to a curious 10-year-old child. Use warm, everyday analogies, short sentences, zero intimidating jargon, and make it genuinely accurate.`,
    examples: `Give 4 concrete, memorable real-world and laboratory examples of "${topic}" (${subject}). Show clearly how the concept applies in each case.`,
    summarize: `Produce a crisp, high-retention exam-ready revision sheet for "${topic}" (${subject}, ${level}) covering core takeaways, key formula if applicable, and common mistake warnings.`,
  };

  try {
    const ai = getGeminiClient();
    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: MODEL_NAME,
        input: `${instructionsMap[action as keyof typeof instructionsMap]}\n\nLesson context (for continuity):\n${context}`,
        system_instruction:
          'You are SciLearn AI. Respond accurately and clearly in JSON. Use valid LaTeX without $ delimiters inside formulas[].latex (empty array if no formula fits). Never fabricate scientific facts.',
        generation_config: { thinking_level: 'minimal' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: quickActionSchema,
        },
      }),
    );

    const parsed = parseJsonSafe<Record<string, unknown>>(interaction.output_text, 'quick action');
    res.json({
      action,
      title: String(parsed.title || 'Follow-Up Explanation'),
      content: String(parsed.content || ''),
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights.map(String) : [],
      formulas: Array.isArray(parsed.formulas) ? parsed.formulas : [],
    });
  } catch (error) {
    const formatted = formatApiError(error);
    console.error('[lessons/quick-action] error:', error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/lessons/ask-teacher', async (req: Request, res: Response) => {
  if (!checkRateLimit(req, res, 30)) return;

  const topic = sanitizeText(req.body?.topic, 160);
  const subject = sanitizeText(req.body?.subject, 40) || 'General Science';
  const level = sanitizeText(req.body?.level, 40) || 'High School';
  const lessonSummary = sanitizeText(req.body?.lessonSummary, 2500);
  const question = sanitizeText(req.body?.question, 1000);
  const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];

  if (!question) {
    res.status(400).json({ error: 'Please type a question for the AI teacher.' });
    return;
  }

  const transcript = rawHistory
    .filter((m: unknown) => m && typeof m === 'object')
    .map((m: unknown) => {
      const msg = m as Record<string, unknown>;
      const role = msg.role === 'assistant' ? 'Teacher' : 'Student';
      const content = sanitizeText(msg.content, 1200);
      return `${role}: ${content}`;
    })
    .join('\n');

  const input = [
    topic ? `Current lesson topic: ${topic} (${subject}, level: ${level})` : `General science question (${subject}, level: ${level})`,
    lessonSummary ? `Lesson summary:\n${lessonSummary}` : '',
    transcript ? `Conversation so far:\n${transcript}` : '',
    `Student's new question:\n${question}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    const ai = getGeminiClient();
    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: MODEL_NAME,
        input,
        system_instruction:
          'You are SciLearn AI Teacher — patient, accurate, encouraging, and clear. Answer directly in plain paragraphs or concise bullet points. Explain technical terms simply, give an example when helpful, and express inline math cleanly using plain readable symbols or $...$ LaTeX when truly useful. Never invent facts or citations; clearly acknowledge uncertainty if needed.',
        generation_config: { thinking_level: 'low' },
        store: false,
      }),
    );

    const answer = interaction.output_text?.trim();
    if (!answer) {
      throw new Error('The AI teacher did not return a response. Please try asking again.');
    }

    res.json({ answer });
  } catch (error) {
    const formatted = formatApiError(error);
    console.error('[lessons/ask-teacher] error:', error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/quizzes/generate', async (req: Request, res: Response) => {
  if (!checkRateLimit(req, res, 20)) return;

  const topic = sanitizeText(req.body?.topic, 160);
  const subjectRaw = sanitizeText(req.body?.subject, 40);
  const difficultyRaw = sanitizeText(req.body?.difficulty, 40);
  const countRaw = Number(req.body?.questionCount);

  if (topic.length < 2) {
    res.status(400).json({ error: 'Please enter a valid quiz topic.' });
    return;
  }

  const subject = ALLOWED_SUBJECTS.has(subjectRaw) ? subjectRaw : 'General Science';
  const difficulty = ALLOWED_DIFFICULTIES.has(difficultyRaw) ? difficultyRaw : 'Intermediate';
  const questionCount = Number.isFinite(countRaw) ? Math.min(Math.max(Math.round(countRaw), 3), 10) : 5;

  try {
    const ai = getGeminiClient();
    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: MODEL_NAME,
        input: `Create a ${questionCount}-question multiple-choice science quiz on "${topic}" (${subject}, difficulty: ${difficulty}). Each question must have exactly 4 plausible, distinct options, an accurate 0-based correctIndex (0-3), and a clear explanation of why the correct option is right.`,
        system_instruction:
          'You are a science assessment author. Ensure factual accuracy, unambiguous questions, and concise educational explanations. Never fabricate facts.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: quizSchema,
        },
      }),
    );

    const parsed = parseJsonSafe<{ topic: string; questions: unknown[] }>(
      interaction.output_text,
      'quiz generation',
    );
    const questions = (Array.isArray(parsed.questions) ? parsed.questions : [])
      .slice(0, questionCount)
      .map((q, idx) => {
        const item = q as Record<string, unknown>;
        const options = Array.isArray(item.options)
          ? item.options.map(String).slice(0, 4)
          : ['Option A', 'Option B', 'Option C', 'Option D'];
        const correctIndex =
          typeof item.correctIndex === 'number' &&
          item.correctIndex >= 0 &&
          item.correctIndex < options.length
            ? Math.floor(item.correctIndex)
            : 0;
        return {
          id: `quiz-${Date.now()}-${idx + 1}`,
          question: String(item.question || ''),
          options,
          correctIndex,
          explanation: String(item.explanation || ''),
        };
      });

    res.json({
      topic: parsed.topic || topic,
      subject,
      difficulty,
      questions,
    });
  } catch (error) {
    const formatted = formatApiError(error);
    console.error('[quizzes/generate] error:', error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// Mount Vite middleware in development, static dist files in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SciLearn AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
