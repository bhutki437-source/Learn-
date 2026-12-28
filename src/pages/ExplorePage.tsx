import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { EXPLORE_TOPICS } from '../data/topics';
import { DIFFICULTY_LEVELS, SCIENCE_SUBJECTS, type DifficultyLevel, type ScienceSubject } from '../types/lesson';

interface ExplorePageProps {
  initialSubject?: ScienceSubject | 'All';
  onGenerateTopic: (topic: string, subject: ScienceSubject, difficulty: DifficultyLevel) => void;
}

export function ExplorePage({ initialSubject = 'All', onGenerateTopic }: ExplorePageProps) {
  const [selectedSubject, setSelectedSubject] = useState<ScienceSubject | 'All'>(initialSubject);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'All'>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXPLORE_TOPICS.filter((t) => {
      if (selectedSubject !== 'All' && t.subject !== selectedSubject) return false;
      if (selectedDifficulty !== 'All' && t.defaultDifficulty !== selectedDifficulty) return false;
      if (q && !`${t.title} ${t.description} ${t.subject}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [selectedSubject, selectedDifficulty, search]);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          Explore Topics
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base leading-relaxed">
          Browse curated topics across six disciplines, or search any concept to generate a custom lesson immediately.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter topics by keyword..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(['All', ...SCIENCE_SUBJECTS] as const).map((subj) => (
              <button
                key={subj}
                onClick={() => setSelectedSubject(subj)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedSubject === subj
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(['All', ...DIFFICULTY_LEVELS] as const).map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedDifficulty === diff
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Topic Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No curated topic matches &ldquo;{search}&rdquo;.
          </p>
          {search.trim().length >= 2 && (
            <button
              onClick={() =>
                onGenerateTopic(
                  search.trim(),
                  selectedSubject === 'All' ? 'General Science' : selectedSubject,
                  selectedDifficulty === 'All' ? 'Intermediate' : selectedDifficulty,
                )
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
            >
              Generate custom lesson for &ldquo;{search.trim()}&rdquo;
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((topic) => (
            <button
              key={`${topic.subject}-${topic.title}`}
              onClick={() =>
                onGenerateTopic(topic.title, topic.subject, topic.defaultDifficulty)
              }
              className="group text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span className="font-medium text-indigo-600 dark:text-indigo-400">
                    {topic.subject}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{topic.defaultDifficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span>{topic.estimatedTime}</span>
                </div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {topic.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {topic.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                Open lesson
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
