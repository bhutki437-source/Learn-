import { useState, useEffect } from 'react';
import { AlertCircle, ArrowRight, Loader2, Search } from 'lucide-react';
import {
  DIFFICULTY_LEVELS,
  EXPLANATION_STYLES,
  LEARNING_LEVELS,
  SCIENCE_SUBJECTS,
  type DifficultyLevel,
  type ExplanationStyle,
  type GeneratedLesson,
  type LearningLevel,
  type ScienceSubject,
  type UserPreferences,
} from '../types/lesson';
import { LessonView } from '../components/LessonView';

interface GeneratorPageProps {
  preferences: UserPreferences;
  currentLesson: GeneratedLesson | null;
  isGenerating: boolean;
  error: string;
  isSaved: boolean;
  isFavorite: boolean;
  onGenerate: (params: {
    topic: string;
    subject: ScienceSubject;
    level: LearningLevel;
    difficulty: DifficultyLevel;
    style: ExplanationStyle;
  }) => void;
  onUpdatePreferences: (prefs: UserPreferences) => void;
  onSaveLesson: () => void;
  onToggleFavorite: () => void;
  onQuizComplete: (correct: number, total: number) => void;
}

export function GeneratorPage({
  preferences,
  currentLesson,
  isGenerating,
  error,
  isSaved,
  isFavorite,
  onGenerate,
  onUpdatePreferences,
  onSaveLesson,
  onToggleFavorite,
  onQuizComplete,
}: GeneratorPageProps) {
  const [topic, setTopic] = useState(currentLesson?.topic || '');
  const [subject, setSubject] = useState<ScienceSubject>(preferences.preferredSubject);
  const [level, setLevel] = useState<LearningLevel>(preferences.preferredLevel);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [style, setStyle] = useState<ExplanationStyle>(preferences.preferredStyle);

  useEffect(() => {
    if (currentLesson) {
      setTopic(currentLesson.topic);
      setSubject(currentLesson.subject);
      setLevel(currentLesson.level);
      setDifficulty(currentLesson.difficulty);
      setStyle(currentLesson.style);
    }
  }, [currentLesson?.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim().length < 2) return;
    onUpdatePreferences({
      preferredSubject: subject,
      preferredLevel: level,
      preferredStyle: style,
    });
    onGenerate({ topic: topic.trim(), subject, level, difficulty, style });
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Personalization & Prompt Bar */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7">
        <div className="mb-4">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Lesson Generator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Customize your subject, learning level, and explanation style before generating a lesson.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="What do you want to learn today?"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={isGenerating || topic.trim().length < 2}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 dark:disabled:bg-indigo-900/60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Building Lesson...
                </>
              ) : (
                <>
                  Generate Lesson
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span>Subject</span>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value as ScienceSubject)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {SCIENCE_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span>Learning Level</span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as LearningLevel)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {LEARNING_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span>Difficulty</span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {DIFFICULTY_LEVELS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span>Explanation Style</span>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as ExplanationStyle)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {EXPLANATION_STYLES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </form>
      </section>

      {/* Error State */}
      {error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-4 flex items-start gap-3 text-sm text-rose-800 dark:text-rose-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Unable to generate lesson</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {isGenerating && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 space-y-6">
          <div className="flex items-center gap-3 text-sm font-medium text-indigo-700 dark:text-indigo-300">
            <Loader2 className="w-5 h-5 animate-spin" />
            Structuring your 15-section lesson, diagrams, equations, and quiz...
          </div>
          <div className="space-y-3">
            <div className="h-8 w-2/3 rounded-lg skeleton-shimmer" />
            <div className="h-4 w-full rounded skeleton-shimmer" />
            <div className="h-4 w-5/6 rounded skeleton-shimmer" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="h-32 rounded-xl skeleton-shimmer" />
            <div className="h-32 rounded-xl skeleton-shimmer" />
          </div>
        </div>
      )}

      {/* Generated Lesson */}
      {!isGenerating && currentLesson && (
        <LessonView
          lesson={currentLesson}
          isSaved={isSaved}
          isFavorite={isFavorite}
          onSaveLesson={onSaveLesson}
          onToggleFavorite={onToggleFavorite}
          onRegenerateDifficulty={(nextDiff) =>
            onGenerate({
              topic: currentLesson.topic,
              subject: currentLesson.subject,
              level: currentLesson.level,
              difficulty: nextDiff,
              style: currentLesson.style,
            })
          }
          onQuizComplete={onQuizComplete}
          isRegenerating={isGenerating}
        />
      )}

      {/* Empty State */}
      {!isGenerating && !currentLesson && !error && (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Ready when you are
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-md mx-auto">
            Enter any science, math, or computer science topic above. You will get clear explanations, structured visuals, equations, flashcards, and an interactive quiz.
          </p>
        </div>
      )}
    </div>
  );
}
