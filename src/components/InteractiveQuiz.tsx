import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../types/lesson';

interface InteractiveQuizProps {
  title: string;
  questions: QuizQuestion[];
  onComplete?: (correct: number, total: number) => void;
}

export function InteractiveQuiz({ title, questions, onComplete }: InteractiveQuizProps) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!questions || questions.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 text-sm text-slate-600 dark:text-slate-400">
        No quiz questions available for this lesson yet.
      </div>
    );
  }

  const answeredCount = Object.keys(selected).length;
  const correctCount = questions.reduce(
    (acc, q) => acc + (selected[q.id] === q.correctIndex ? 1 : 0),
    0,
  );
  const percentage = Math.round((correctCount / questions.length) * 100);

  const handleSelect = (qId: string, optionIdx: number) => {
    if (submitted) return;
    setSelected((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
    onComplete?.(correctCount, questions.length);
  };

  const handleReset = () => {
    setSelected({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {answeredCount} of {questions.length} answered
          </p>
        </div>
        {submitted && (
          <div className="flex items-center gap-3 text-sm font-medium tabular-nums">
            <span className="text-indigo-700 dark:text-indigo-300">
              Score: {correctCount}/{questions.length} ({percentage}%)
            </span>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retake
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const userPick = selected[q.id];
          const isAnswered = userPick !== undefined;
          const isCorrect = userPick === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5"
            >
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3 leading-snug">
                <span className="text-indigo-600 dark:text-indigo-400 mr-1.5 tabular-nums">
                  Q{qIdx + 1}.
                </span>
                {q.question}
              </p>

              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt, optIdx) => {
                  const picked = userPick === optIdx;
                  const showCorrect = submitted && optIdx === q.correctIndex;
                  const showWrong = submitted && picked && !isCorrect;
                  const instantRight = !submitted && isAnswered && picked && optIdx === q.correctIndex;
                  const instantWrong = !submitted && isAnswered && picked && optIdx !== q.correctIndex;

                  let style =
                    'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 hover:border-indigo-400 dark:hover:border-indigo-600 text-slate-800 dark:text-slate-200';
                  if (showCorrect || instantRight) {
                    style =
                      'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                  } else if (showWrong || instantWrong) {
                    style =
                      'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                  } else if (picked) {
                    style =
                      'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200';
                  }

                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelect(q.id, optIdx)}
                      disabled={submitted}
                      className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-semibold mt-0.5 shrink-0">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span>{opt}</span>
                      </span>
                      {(showCorrect || instantRight) && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      {(showWrong || instantWrong) && (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {(isAnswered || submitted) && (
                <div
                  className={`mt-3 rounded-lg px-4 py-3 text-xs leading-relaxed border ${
                    isCorrect
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="font-semibold mr-1">
                    {isCorrect ? 'Correct.' : `Answer: ${String.fromCharCode(65 + q.correctIndex)}.`}
                  </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="flex items-center justify-between gap-4 pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select an option to see instant feedback, then finish to save your score.
          </p>
          <button
            onClick={handleSubmit}
            disabled={answeredCount === 0}
            className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Finish & Save Score
          </button>
        </div>
      )}
    </div>
  );
}
