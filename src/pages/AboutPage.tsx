import type { AppPage } from '../types/lesson';

export function AboutPage({ onNavigate }: { onNavigate: (page: AppPage) => void }) {
  return (
    <div className="max-w-4xl space-y-12 animate-fade-in">
      <section className="space-y-4">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
          About SciLearn AI
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
          SciLearn AI is designed to make science clear, approachable, and deeply structured for students at every level — from middle school introductions to advanced university preparation.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-2">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            01. Structured Clarity
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Every lesson follows a 15-section academic framework — moving from plain-language introduction and definitions through mechanisms, examples, key terms, FAQs, and practice quizzes.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-2">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            02. Accurate Visuals
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Rather than generating misleading raster graphics with garbled labels, lessons present structured process flowcharts, labeled component schematics, comparison tables, and crisp mathematical equations.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-2">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            03. Active Learning
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Switch difficulty on demand, request simpler analogies, ask follow-up questions in the integrated teacher chat, save favorite topics, and export formatted PDF study guides.
          </p>
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-3">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Educational Reliability & Transparency
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          SciLearn AI is instructed to explain technical terminology immediately when introduced, pair abstract principles with concrete examples, and note clearly when a scientific question remains actively researched or uncertain. For formal exams and lab work, always cross-check definitions and equations with your textbook or instructor.
        </p>
        <div className="pt-3">
          <button
            onClick={() => onNavigate('generator')}
            className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Start a Lesson
          </button>
        </div>
      </section>
    </div>
  );
}
