import { useState } from 'react';
import { AlertCircle, Loader2, Play } from 'lucide-react';
import {
  DIFFICULTY_LEVELS,
  SCIENCE_SUBJECTS,
  type DifficultyLevel,
  type QuizAttemptRecord,
  type QuizQuestion,
  type ScienceSubject,
} from '../types/lesson';
import { generateQuizApi } from '../lib/api';
import { InteractiveQuiz } from '../components/InteractiveQuiz';

interface QuizCenterPageProps {
  attempts: QuizAttemptRecord[];
  onRecordAttempt: (payload: {
    lessonId: string;
    topic: string;
    subject: ScienceSubject;
    difficulty: DifficultyLevel;
    correctCount: number;
    totalCount: number;
    percentage: number;
  }) => void;
}

export function QuizCenterPage({ attempts, onRecordAttempt }: QuizCenterPageProps) {
  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState<ScienceSubject>('General Science');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeQuiz, setActiveQuiz] = useState<{
    topic: string;
    subject: ScienceSubject;
    difficulty: DifficultyLevel;
    questions: QuizQuestion[];
  } | null>(null);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim().length < 2 || loading) return;
    setLoading(true);
    setError('');
    try {
      const result = await generateQuizApi({
        topic: topic.trim(),
        subject,
        difficulty,
        questionCount,
      });
      setActiveQuiz(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate quiz right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          Quiz Center
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">
          Generate custom multiple-choice practice quizzes with instant explanations and score tracking.
        </p>
      </div>

      {/* Quiz Builder Form */}
      <form
        onSubmit={(e) => void handleStart(e)}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <label className="md:col-span-5 space-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>Quiz Topic</span>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Thermodynamics, Mitosis, Quadratic Equations"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <label className="md:col-span-3 space-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>Subject</span>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as ScienceSubject)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
            >
              {SCIENCE_SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="md:col-span-2 space-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>Difficulty</span>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
            >
              {DIFFICULTY_LEVELS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>

          <label className="md:col-span-2 space-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>Questions</span>
            <select
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
            >
              {[3, 5, 7, 10].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Quick ideas:</span>
            {['Cellular Respiration', "Ohm's Law", 'Periodic Table', 'Binary Search'].map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => setTopic(idea)}
                className="text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 underline underline-offset-2 cursor-pointer"
              >
                {idea}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || topic.trim().length < 2}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 dark:disabled:bg-indigo-900/60 text-white text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {loading ? 'Generating Quiz...' : 'Start Practice Quiz'}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-4 flex items-center gap-2.5 text-sm text-rose-800 dark:text-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {activeQuiz && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
          <InteractiveQuiz
            key={`${activeQuiz.topic}-${activeQuiz.questions.length}`}
            title={`${activeQuiz.topic} · ${activeQuiz.subject} (${activeQuiz.difficulty})`}
            questions={activeQuiz.questions}
            onComplete={(correct, total) =>
              onRecordAttempt({
                lessonId: 'standalone',
                topic: activeQuiz.topic,
                subject: activeQuiz.subject,
                difficulty: activeQuiz.difficulty,
                correctCount: correct,
                totalCount: total,
                percentage: Math.round((correct / total) * 100),
              })
            }
          />
        </section>
      )}

      {/* Quiz Attempt History */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Recent Quiz History
          </h2>
        </div>

        {attempts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Completed quizzes from lessons and the Quiz Center will appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-600 dark:text-slate-400">
                  <th className="py-3 px-6 font-semibold">Topic</th>
                  <th className="py-3 px-4 font-semibold">Subject</th>
                  <th className="py-3 px-4 font-semibold">Difficulty</th>
                  <th className="py-3 px-4 font-semibold text-right">Score</th>
                  <th className="py-3 px-6 font-semibold text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {attempts.slice(0, 12).map((att) => (
                  <tr key={att.id}>
                    <td className="py-3 px-6 font-medium text-slate-900 dark:text-slate-100">
                      {att.topic}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{att.subject}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{att.difficulty}</td>
                    <td className="py-3 px-4 text-right font-medium text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {att.correctCount}/{att.totalCount} ({att.percentage}%)
                    </td>
                    <td className="py-3 px-6 text-right text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {new Date(att.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
