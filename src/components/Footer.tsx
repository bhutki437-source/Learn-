import type { User } from 'firebase/auth';
import { LogIn, LogOut, Moon, Sun } from 'lucide-react';
import type { AppPage } from '../types/lesson';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Footer({
  onNavigate,
  isDark,
  onToggleTheme,
  user,
  onSignIn,
  onSignOut,
}: FooterProps) {
  const go = (page: AppPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-200 dark:border-slate-800">
          <div className="md:col-span-5 space-y-3">
            <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
              SciLearn AI
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              Structured science lessons, visual diagrams, mathematical equations, and interactive practice tailored to how you learn.
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Platform
            </h3>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-slate-600 dark:text-slate-400">
              <button onClick={() => go('home')} className="text-left hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                Home
              </button>
              <button onClick={() => go('explore')} className="text-left hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                Explore Topics
              </button>
              <button onClick={() => go('generator')} className="text-left hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                Lesson Generator
              </button>
              <button onClick={() => go('saved')} className="text-left hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                My Saved Lessons
              </button>
              <button onClick={() => go('quiz')} className="text-left hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                Quiz Center
              </button>
              <button onClick={() => go('about')} className="text-left hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                About Us
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Account & Appearance
            </h3>
            <div className="flex flex-col items-start gap-2.5 text-sm">
              {user ? (
                <button
                  onClick={onSignOut}
                  className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out ({user.displayName?.split(' ')[0] || 'Student'})
                </button>
              ) : (
                <button
                  onClick={onSignIn}
                  className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-medium hover:underline cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  Sign in to sync lessons
                </button>
              )}
              <button
                onClick={onToggleTheme}
                className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {isDark ? 'Light mode' : 'Dark mode'}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>SciLearn AI — Learn Anything Easily.</span>
          <span>Educational summaries should be cross-checked with your course syllabus when preparing for exams.</span>
        </div>
      </div>
    </footer>
  );
}
