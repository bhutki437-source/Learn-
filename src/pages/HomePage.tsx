import { useState } from 'react';
import { ArrowRight, BookOpen, Clock, Search } from 'lucide-react';
import {
  HERO_IMAGE_PATH,
  POPULAR_TOPICS,
  SUBJECT_COLLECTIONS,
} from '../data/topics';
import type {
  AppPage,
  SavedLessonRecord,
  ScienceSubject,
  UserPreferences,
} from '../types/lesson';

interface HomePageProps {
  preferences: UserPreferences;
  recentLessons: SavedLessonRecord[];
  onGenerateTopic: (topic: string, subject?: ScienceSubject) => void;
  onOpenSavedLesson: (lesson: SavedLessonRecord) => void;
  onNavigate: (page: AppPage, subjectFilter?: ScienceSubject) => void;
}

function SubjectCardVisual({ subject, image }: { subject: ScienceSubject; image?: string }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (image && !imgFailed) {
    return (
      <div className="aspect-[4/3] w-full overflow-hidden rounded-t-xl bg-slate-100 dark:bg-slate-800">
        <img
          src={image}
          alt={`${subject} study illustration`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full rounded-t-xl bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-800 dark:via-indigo-950/60 dark:to-purple-950/40 flex items-center justify-center p-6 overflow-hidden">
      <svg viewBox="0 0 180 120" className="w-full h-full max-w-[180px]" aria-hidden="true">
        {subject === 'Biology' && (
          <g fill="none" stroke="currentColor" strokeWidth="1.5" className="text-indigo-500/60 dark:text-indigo-300/60">
            <ellipse cx="90" cy="60" rx="58" ry="38" />
            <ellipse cx="90" cy="60" rx="34" ry="22" className="text-violet-500/70 dark:text-violet-300/70" />
            <circle cx="90" cy="60" r="9" className="fill-indigo-500/25 stroke-indigo-600/70" />
            <circle cx="52" cy="48" r="5" />
            <circle cx="128" cy="70" r="6" />
          </g>
        )}
        {subject === 'Computer Science' && (
          <g fill="none" stroke="currentColor" strokeWidth="1.5" className="text-blue-600/60 dark:text-blue-300/60">
            <line x1="40" y1="30" x2="90" y2="60" />
            <line x1="40" y1="90" x2="90" y2="60" />
            <line x1="90" y1="60" x2="140" y2="32" />
            <line x1="90" y1="60" x2="140" y2="88" />
            <line x1="90" y1="24" x2="90" y2="96" strokeDasharray="3 3" />
            <circle cx="40" cy="30" r="7" className="fill-white dark:fill-slate-900" />
            <circle cx="40" cy="90" r="7" className="fill-white dark:fill-slate-900" />
            <circle cx="90" cy="60" r="10" className="fill-indigo-600/20 stroke-indigo-600" />
            <circle cx="140" cy="32" r="7" className="fill-white dark:fill-slate-900" />
            <circle cx="140" cy="88" r="7" className="fill-white dark:fill-slate-900" />
          </g>
        )}
        {subject !== 'Biology' && subject !== 'Computer Science' && (
          <g fill="none" stroke="currentColor" strokeWidth="1.5" className="text-purple-500/60 dark:text-purple-300/60">
            <circle cx="90" cy="60" r="42" strokeDasharray="4 4" />
            <ellipse cx="90" cy="60" rx="58" ry="18" transform="rotate(-18 90 60)" />
            <ellipse cx="90" cy="60" rx="58" ry="18" transform="rotate(24 90 60)" className="text-blue-500/60" />
            <circle cx="90" cy="60" r="8" className="fill-indigo-500/25 stroke-indigo-600" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function HomePage({
  preferences,
  recentLessons,
  onGenerateTopic,
  onOpenSavedLesson,
  onNavigate,
}: HomePageProps) {
  const [query, setQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (cleaned.length < 2) return;
    onGenerateTopic(cleaned, preferences.preferredSubject);
  };

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-3">
              SciLearn AI · {preferences.preferredLevel} · {preferences.preferredStyle} mode
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1] [text-wrap:balance]">
              Understand Anything. Learn Everything.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Your personal AI science teacher. Explore any topic and turn complex concepts into simple knowledge.
            </p>

            {/* Primary Search & Generate Box */}
            <form
              onSubmit={handleSubmit}
              className="mt-8 flex flex-col sm:flex-row gap-3 max-w-2xl"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="What do you want to learn today?"
                  aria-label="Science topic to learn"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <button
                type="submit"
                disabled={query.trim().length < 2}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 dark:disabled:bg-indigo-900/60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                Generate Lesson
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick sample links */}
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span>Try:</span>
              {['Photosynthesis', 'Black Holes', 'Ohm’s Law', 'DNA Replication'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => onGenerateTopic(sample)}
                  className="text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 underline underline-offset-2 decoration-slate-300 dark:decoration-slate-700 hover:decoration-indigo-500 transition-colors cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {/* Right studio photograph */}
          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100 dark:from-slate-800 dark:to-indigo-950">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Optical glass prism refracting blue and violet light"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-10 text-indigo-600/40 dark:text-indigo-300/40">
                <BookOpen className="w-20 h-20" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Suggested Popular Science Topics */}
      <section>
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Popular Science Topics
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Click any topic to generate a structured 15-section lesson with equations and a quiz.
            </p>
          </div>
          <button
            onClick={() => onNavigate('explore')}
            className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Explore all
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {POPULAR_TOPICS.map((topic) => (
            <button
              key={topic.title}
              onClick={() => onGenerateTopic(topic.title, topic.subject)}
              className="group text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 p-5 transition-colors flex flex-col justify-between gap-4 cursor-pointer"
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
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {topic.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {topic.description}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                Start lesson
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recently Studied Topics */}
      <section>
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Recently Studied
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Pick up where you left off or revisit saved summaries and quizzes.
            </p>
          </div>
          {recentLessons.length > 0 && (
            <button
              onClick={() => onNavigate('saved')}
              className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View library
            </button>
          )}
        </div>

        {recentLessons.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 p-8 sm:p-10 text-center">
            <Clock className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              No lessons studied yet
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Search any topic above or choose one of the popular science lessons to build your personal study library.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recentLessons.slice(0, 3).map((lesson) => (
              <button
                key={lesson.id}
                onClick={() => onOpenSavedLesson(lesson)}
                className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 p-5 transition-colors flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                    <span className="font-medium text-indigo-600 dark:text-indigo-400">
                      {lesson.subject}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.difficulty}</span>
                    {lesson.isFavorite && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Saved</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white line-clamp-1">
                    {lesson.topic}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {lesson.summary}
                  </p>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {lesson.quizCompleted && lesson.quizScore !== undefined
                    ? `Quiz score: ${lesson.quizScore}%`
                    : 'Quiz pending'}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Browse by Subject */}
      <section>
        <div className="mb-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Browse by Subject
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Structured curricula spanning core science, mathematics, and computing.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SUBJECT_COLLECTIONS.slice(0, 3).map((item) => (
            <button
              key={item.subject}
              onClick={() => onNavigate('explore', item.subject)}
              className="group text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 overflow-hidden transition-colors cursor-pointer"
            >
              <SubjectCardVisual subject={item.subject} image={item.image} />
              <div className="p-5">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  {item.subject}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  {item.tagline}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                  {item.keyAreas.join(' · ')}
                </p>
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {SUBJECT_COLLECTIONS.slice(3).map((item) => (
            <button
              key={item.subject}
              onClick={() => onNavigate('explore', item.subject)}
              className="group text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 overflow-hidden transition-colors cursor-pointer"
            >
              <SubjectCardVisual subject={item.subject} image={item.image} />
              <div className="p-5">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  {item.subject}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  {item.tagline}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                  {item.keyAreas.join(' · ')}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
