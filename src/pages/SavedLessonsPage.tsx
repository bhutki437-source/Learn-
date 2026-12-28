import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Bookmark,
  BookOpen,
  LogIn,
  Trash2,
} from 'lucide-react';
import type { AppPage, SavedLessonRecord, UserProfileRecord } from '../types/lesson';

interface SavedLessonsPageProps {
  user: User | null;
  profile: UserProfileRecord | null;
  lessons: SavedLessonRecord[];
  onSignIn: () => void;
  onOpenLesson: (lesson: SavedLessonRecord) => void;
  onToggleFavorite: (lesson: SavedLessonRecord) => void;
  onDeleteLesson: (lesson: SavedLessonRecord) => void;
  onNavigate: (page: AppPage) => void;
}

export function SavedLessonsPage({
  user,
  profile,
  lessons,
  onSignIn,
  onOpenLesson,
  onToggleFavorite,
  onDeleteLesson,
  onNavigate,
}: SavedLessonsPageProps) {
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');

  const visibleLessons =
    filter === 'favorites' ? lessons.filter((l) => l.isFavorite) : lessons;

  const avgScore =
    profile && profile.totalQuizQuestions > 0
      ? Math.round((profile.totalQuizCorrect / profile.totalQuizQuestions) * 100)
      : (() => {
          const graded = lessons.filter((l) => l.quizCompleted && l.quizScore !== undefined);
          if (!graded.length) return null;
          return Math.round(graded.reduce((a, b) => a + (b.quizScore || 0), 0) / graded.length);
        })();

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Saved Lessons
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">
            {user
              ? `Synced to your account (${user.displayName || 'Student'}).`
              : 'Stored on this device. Sign in to sync across devices.'}
          </p>
        </div>

        {!user && (
          <button
            onClick={onSignIn}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Sign in with Google
          </button>
        )}
      </div>

      {/* Learning Progress Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Saved lessons</div>
          <div className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {lessons.length}
          </div>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Favorited topics</div>
          <div className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {lessons.filter((l) => l.isFavorite).length}
          </div>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Average quiz accuracy</div>
          <div className="font-display text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1 tabular-nums">
            {avgScore !== null ? `${avgScore}%` : '—'}
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
            filter === 'all'
              ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          All Lessons ({lessons.length})
        </button>
        <button
          onClick={() => setFilter('favorites')}
          className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
            filter === 'favorites'
              ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Favorites ({lessons.filter((l) => l.isFavorite).length})
        </button>
      </div>

      {visibleLessons.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-3">
          <BookOpen className="w-9 h-9 text-slate-400 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {filter === 'favorites' ? 'No favorite lessons yet' : 'Your study library is empty'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Generate a lesson and click Save Lesson to keep it organized here for exam revision.
          </p>
          <button
            onClick={() => onNavigate('generator')}
            className="mt-2 inline-flex items-center px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
          >
            Generate your first lesson
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleLessons.map((lesson) => (
            <div
              key={lesson.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="truncate">
                    <span className="font-medium text-indigo-600 dark:text-indigo-400">
                      {lesson.subject}
                    </span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {lesson.difficulty}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onToggleFavorite(lesson)}
                      aria-label={lesson.isFavorite ? 'Remove favorite' : 'Add favorite'}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        lesson.isFavorite
                          ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60'
                          : 'text-slate-400 hover:text-indigo-600'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={lesson.isFavorite ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      onClick={() => onDeleteLesson(lesson)}
                      aria-label="Delete lesson"
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => onOpenLesson(lesson)}
                  className="text-left block w-full cursor-pointer group"
                >
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {lesson.topic}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {lesson.summary}
                  </p>
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>
                  {lesson.quizCompleted && lesson.quizScore !== undefined
                    ? `Quiz score: ${lesson.quizScore}%`
                    : `${lesson.level}`}
                </span>
                <button
                  onClick={() => onOpenLesson(lesson)}
                  className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Open lesson
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
