import { useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Lightbulb,
  Loader2,
  MessageSquareText,
  RefreshCw,
} from 'lucide-react';
import type {
  DifficultyLevel,
  GeneratedLesson,
  QuickActionResult,
  QuickActionType,
} from '../types/lesson';
import { DIFFICULTY_LEVELS } from '../types/lesson';
import { runQuickActionApi } from '../lib/api';
import { downloadLessonPdf, formatLessonAsText } from '../lib/pdf';
import { MathFormula, RichScienceText } from './MathText';
import {
  ComparisonTable,
  FormulaCardGrid,
  ProcessFlowchart,
  StructuredDiagram,
} from './VisualDiagrams';
import { InteractiveQuiz } from './InteractiveQuiz';
import { TeacherChat } from './TeacherChat';

interface LessonViewProps {
  lesson: GeneratedLesson;
  isFavorite: boolean;
  isSaved: boolean;
  onToggleFavorite: () => void;
  onSaveLesson: () => void;
  onRegenerateDifficulty: (difficulty: DifficultyLevel) => void;
  onQuizComplete: (correct: number, total: number) => void;
  isRegenerating: boolean;
}

const SECTION_LINKS = [
  { id: 'sec-intro', label: '1. Introduction' },
  { id: 'sec-def', label: '2. Definition' },
  { id: 'sec-basics', label: '3. Basic Concepts' },
  { id: 'sec-detailed', label: '4. Detailed Guide' },
  { id: 'sec-how', label: '5. How It Works' },
  { id: 'sec-visuals', label: 'Visuals & Equations' },
  { id: 'sec-types', label: '6. Classifications' },
  { id: 'sec-components', label: '7. Components' },
  { id: 'sec-apps', label: '8. Applications' },
  { id: 'sec-examples', label: '9. Examples' },
  { id: 'sec-proscons', label: '10. Pros & Cons' },
  { id: 'sec-facts', label: '11. Key Facts' },
  { id: 'sec-summary', label: '12. Summary' },
  { id: 'sec-terms', label: '13. Key Terms' },
  { id: 'sec-faq', label: '14. FAQs' },
  { id: 'sec-quiz', label: '15. Quiz' },
];

export function LessonView({
  lesson,
  isFavorite,
  isSaved,
  onToggleFavorite,
  onSaveLesson,
  onRegenerateDifficulty,
  onQuizComplete,
  isRegenerating,
}: LessonViewProps) {
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [actionLoading, setActionLoading] = useState<QuickActionType | null>(null);
  const [actionError, setActionError] = useState('');
  const [actionResult, setActionResult] = useState<QuickActionResult | null>(null);
  const [showMobileChat, setShowMobileChat] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatLessonAsText(lesson));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleQuickAction = async (action: QuickActionType) => {
    setActionLoading(action);
    setActionError('');
    try {
      const result = await runQuickActionApi({
        action,
        topic: lesson.topic,
        subject: lesson.subject,
        level: lesson.level,
        context: `${lesson.definition}\n${lesson.summary}`,
      });
      setActionResult(result);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to run this helper right now.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="animate-fade-in space-y-8">
      {/* Lesson Header Card */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mb-3">
          <span className="font-medium text-indigo-600 dark:text-indigo-400">{lesson.subject}</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.level}</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.difficulty}</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.style} style</span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
          {lesson.topic}
        </h1>

        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base mt-3 max-w-3xl leading-relaxed">
          {lesson.summary}
        </p>

        {/* Action Bar */}
        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          {/* Difficulty Switcher */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Difficulty:
            </span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {DIFFICULTY_LEVELS.map((diff) => {
                const active = lesson.difficulty === diff;
                return (
                  <button
                    key={diff}
                    onClick={() => !active && onRegenerateDifficulty(diff)}
                    disabled={isRegenerating}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
                      active
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {diff}
                  </button>
                );
              })}
            </div>
            {isRegenerating && (
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600 dark:text-indigo-400" />
            )}
          </div>

          {/* Save, Copy, PDF controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={isSaved ? onToggleFavorite : onSaveLesson}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isFavorite
                  ? 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700'
                  : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
              }`}
            >
              {isFavorite ? (
                <BookmarkCheck className="w-3.5 h-3.5" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" />
              )}
              {isFavorite ? 'Favorited' : isSaved ? 'Favorite' : 'Save Lesson'}
            </button>

            <button
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>

            <button
              onClick={() => downloadLessonPdf(lesson)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download PDF
            </button>
          </div>
        </div>

        {/* Interactive Learning Mode Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'explain_more', label: 'Explain More' },
              { id: 'eli10', label: "Explain Like I'm 10" },
              { id: 'examples', label: 'Give Me Examples' },
              { id: 'summarize', label: 'Summarize This Topic' },
            ] as { id: QuickActionType; label: string }[]
          ).map((btn) => (
            <button
              key={btn.id}
              onClick={() => void handleQuickAction(btn.id)}
              disabled={actionLoading !== null}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 border ${
                actionResult?.action === btn.id
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
                  : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
              }`}
            >
              {actionLoading === btn.id && <Loader2 className="w-3 h-3 animate-spin" />}
              {btn.label}
            </button>
          ))}

          <button
            onClick={() => setShowMobileChat((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            Ask AI Teacher
          </button>
        </div>

        {actionError && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-4 py-2.5 text-xs text-rose-800 dark:text-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {actionError}
          </div>
        )}

        {actionResult && (
          <div className="mt-5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/70 p-5 animate-fade-in">
            <div className="flex items-start justify-between gap-4 mb-2">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <h3 className="font-display text-sm font-semibold text-indigo-950 dark:text-indigo-100">
                  {actionResult.title}
                </h3>
              </div>
              <button
                onClick={() => setActionResult(null)}
                className="text-xs text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              <RichScienceText text={actionResult.content} />
            </p>
            {actionResult.highlights?.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {actionResult.highlights.map((h, i) => (
                  <li key={i}>
                    <RichScienceText text={h} />
                  </li>
                ))}
              </ul>
            )}
            {actionResult.formulas?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-3">
                {actionResult.formulas.map((f, i) => (
                  <div
                    key={i}
                    className="rounded-lg bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 px-3 py-2 text-xs"
                  >
                    <div className="text-slate-500 dark:text-slate-400 mb-1">{f.label}</div>
                    <MathFormula latex={f.latex} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {showMobileChat && (
        <div className="lg:hidden">
          <TeacherChat
            topic={lesson.topic}
            subject={lesson.subject}
            level={lesson.level}
            lessonSummary={lesson.summary}
          />
        </div>
      )}

      {/* Main 2-column reading layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: 15-Section Structured Lesson Content */}
        <article className="lg:col-span-8 space-y-6 min-w-0">
          {/* Quick horizontal jump bar on smaller screens */}
          <div className="lg:hidden flex gap-2 overflow-x-auto pb-2">
            {SECTION_LINKS.slice(0, 8).map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                {item.label}
              </a>
            ))}
          </div>

          {lesson.uncertaintyNote && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/30 p-4 text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Scientific note: </span>
                {lesson.uncertaintyNote}
              </div>
            </div>
          )}

          {/* 1. Introduction */}
          <section id="sec-intro" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-3">
              01. Introduction
            </h2>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line max-w-[70ch]">
              <RichScienceText text={lesson.introduction} />
            </p>
          </section>

          {/* 2. Definition */}
          <section id="sec-def" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-3">
              02. Definition
            </h2>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
              <RichScienceText text={lesson.definition} />
            </div>
          </section>

          {/* 3. Basic Concepts */}
          <section id="sec-basics" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">
              03. Basic Concepts
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {lesson.basicConcepts.map((concept, idx) => (
                <div key={idx} className={idx === 0 ? 'pb-4' : 'py-4 last:pb-0'}>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    {concept.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    <RichScienceText text={concept.explanation} />
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Detailed Explanation */}
          <section id="sec-detailed" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-3">
              04. Detailed Explanation
            </h2>
            <div className="text-slate-700 dark:text-slate-300 leading-relaxed space-y-3 whitespace-pre-line max-w-[72ch]">
              <RichScienceText text={lesson.detailedExplanation} />
            </div>
          </section>

          {/* 5. How It Works */}
          <section id="sec-how" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">
              05. How It Works
            </h2>
            <ol className="space-y-4">
              {lesson.howItWorks.map((step, idx) => (
                <li key={idx} className="flex items-start gap-4">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                    {step.stepNumber || idx + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      <RichScienceText text={step.description} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Visual Learning: Equations, Flowchart, Structured Diagram, Comparison Table */}
          <section id="sec-visuals" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Visual Learning & Equations
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Structured schematics, process flows, equations, and comparisons to reinforce intuition.
              </p>
            </div>

            {lesson.formulas?.length > 0 && <FormulaCardGrid formulas={lesson.formulas} />}
            <ProcessFlowchart data={lesson.flowchart} />
            <StructuredDiagram data={lesson.diagram} />
            <ComparisonTable data={lesson.comparisonTable} />
          </section>

          {/* 6. Types and Classifications */}
          <section id="sec-types" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">
              06. Types and Classifications
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {lesson.typesAndClassifications.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4"
                >
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.category}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                  <p className="text-xs text-indigo-700 dark:text-indigo-400 mt-2">
                    Example: {item.example}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 7. Important Components */}
          <section id="sec-components" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">
              07. Important Components
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {lesson.importantComponents.map((comp, idx) => (
                <div key={idx} className={idx === 0 ? 'pb-3.5' : 'py-3.5 last:pb-0'}>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {comp.name}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {comp.role}
                  </p>
                  {comp.analogy && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 italic">
                      Analogy: {comp.analogy}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 8. Real-Life Applications */}
          <section id="sec-apps" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-3">
              08. Real-Life Applications
            </h2>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5 leading-relaxed">
              {lesson.realLifeApplications.map((app, idx) => (
                <li key={idx}>
                  <RichScienceText text={app} />
                </li>
              ))}
            </ul>
          </section>

          {/* 9. Scientific Examples */}
          <section id="sec-examples" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-3">
              09. Scientific Examples
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5 leading-relaxed">
              {lesson.scientificExamples.map((ex, idx) => (
                <li key={idx}>
                  <RichScienceText text={ex} />
                </li>
              ))}
            </ul>
          </section>

          {/* 10. Advantages and Disadvantages */}
          <section id="sec-proscons" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-3">
              10. Advantages and Disadvantages
            </h2>
            {lesson.advantagesAndDisadvantages?.applicable ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/60 p-4">
                  <h3 className="text-sm font-semibold text-emerald-900 dark:text-emerald-200 mb-2">
                    Advantages
                  </h3>
                  <ul className="space-y-1.5 text-sm text-emerald-950/90 dark:text-emerald-100/90 list-disc pl-4">
                    {lesson.advantagesAndDisadvantages.advantages.map((a, idx) => (
                      <li key={idx}>{a}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                    Limitations & Trade-offs
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {lesson.advantagesAndDisadvantages.disadvantages.map((d, idx) => (
                      <li key={idx}>{d}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Because this topic describes a fundamental natural principle rather than a chosen technology or method, traditional advantages and disadvantages do not directly apply.
              </p>
            )}
          </section>

          {/* 11. Important Facts */}
          <section id="sec-facts" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-3">
              11. Important Facts
            </h2>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5 leading-relaxed">
              {lesson.importantFacts.map((fact, idx) => (
                <li key={idx}>
                  <RichScienceText text={fact} />
                </li>
              ))}
            </ul>
          </section>

          {/* 12. Summary */}
          <section id="sec-summary" className="scroll-mt-24 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/25 border border-indigo-200 dark:border-indigo-900/60 p-6">
            <h2 className="font-display text-lg font-semibold text-indigo-950 dark:text-indigo-100 mb-2.5">
              12. Summary
            </h2>
            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
              <RichScienceText text={lesson.summary} />
            </p>
          </section>

          {/* 13. Key Terms */}
          <section id="sec-terms" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">
              13. Key Terms
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {lesson.keyTerms.map((kt, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5"
                >
                  <dt className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                    {kt.term}
                  </dt>
                  <dd className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {kt.definition}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* 14. Frequently Asked Questions */}
          <section id="sec-faq" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">
              14. Frequently Asked Questions
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {lesson.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0">
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left py-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100 cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed pt-1 pb-2">
                        <RichScienceText text={faq.answer} />
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 15. Test Your Knowledge */}
          <section id="sec-quiz" className="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                15. Test Your Knowledge
              </h2>
              <button
                onClick={() => onRegenerateDifficulty(lesson.difficulty)}
                disabled={isRegenerating}
                className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh lesson
              </button>
            </div>
            <InteractiveQuiz
              title={`${lesson.topic} Quiz (${lesson.difficulty})`}
              questions={lesson.quiz}
              onComplete={onQuizComplete}
            />
          </section>
        </article>

        {/* Right sticky sidebar: Outline + Ask AI Teacher */}
        <aside className="hidden lg:flex lg:col-span-4 flex-col gap-6 sticky top-24">
          <TeacherChat
            topic={lesson.topic}
            subject={lesson.subject}
            level={lesson.level}
            lessonSummary={lesson.summary}
          />

          <nav
            aria-label="Lesson outline"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
          >
            <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Lesson Sections
            </h3>
            <ul className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs">
              {SECTION_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className="block text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 truncate py-0.5 transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  );
}
