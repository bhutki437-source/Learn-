import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { auth, googleProvider } from './lib/firebase';
import { generateLessonApi } from './lib/api';
import {
  deleteCloudLesson,
  ensureUserProfile,
  fetchCloudLessons,
  fetchCloudQuizAttempts,
  loadLocalAttempts,
  loadLocalLessons,
  loadLocalPreferences,
  recordCloudQuizAttempt,
  saveCloudLesson,
  saveLocalAttempts,
  saveLocalLessons,
  saveLocalPreferences,
  toggleCloudFavorite,
  updateCloudLessonQuizScore,
  updateCloudPreferences,
} from './lib/storage';
import type {
  AppPage,
  DifficultyLevel,
  ExplanationStyle,
  GeneratedLesson,
  LearningLevel,
  QuizAttemptRecord,
  SavedLessonRecord,
  ScienceSubject,
  UserPreferences,
  UserProfileRecord,
} from './types/lesson';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { GeneratorPage } from './pages/GeneratorPage';
import { SavedLessonsPage } from './pages/SavedLessonsPage';
import { QuizCenterPage } from './pages/QuizCenterPage';
import { AboutPage } from './pages/AboutPage';

const THEME_STORAGE_KEY = 'scilearn_theme_v1';

interface ToastMessage {
  kind: 'success' | 'error';
  text: string;
}

function SciLearnApp() {
  const [page, setPage] = useState<AppPage>('home');
  const [exploreSubject, setExploreSubject] = useState<ScienceSubject | 'All'>('All');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadLocalPreferences());
  const [lessons, setLessons] = useState<SavedLessonRecord[]>(() => loadLocalLessons());
  const [attempts, setAttempts] = useState<QuizAttemptRecord[]>(() => loadLocalAttempts());

  const [currentLesson, setCurrentLesson] = useState<GeneratedLesson | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  }, []);

  // Sync Tailwind v4 .dark class on documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Auth listener & Firestore hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setProfile(null);
        setLessons(loadLocalLessons());
        setAttempts(loadLocalAttempts());
        setPreferences(loadLocalPreferences());
        return;
      }

      try {
        const userProf = await ensureUserProfile(nextUser);
        setProfile(userProf);
        setPreferences({
          preferredSubject: userProf.preferredSubject,
          preferredLevel: userProf.preferredLevel,
          preferredStyle: userProf.preferredStyle,
        });

        const [cloudLessons, cloudAttempts] = await Promise.all([
          fetchCloudLessons(nextUser.uid),
          fetchCloudQuizAttempts(nextUser.uid),
        ]);
        setLessons(cloudLessons);
        setAttempts(cloudAttempts);
      } catch (err) {
        console.error('Failed to sync cloud profile:', err);
        showToast('error', 'Could not sync your cloud library right now. Showing local lessons.');
      }
    });
    return unsub;
  }, [showToast]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('success', 'Signed in. Your lessons and quiz scores now sync to the cloud.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('error', 'Sign-in could not be completed. Please try again.');
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast('success', 'Signed out.');
    } catch {
      showToast('error', 'Unable to sign out right now.');
    }
  };

  const handleNavigate = (nextPage: AppPage, subjectFilter?: ScienceSubject) => {
    if (nextPage === 'explore') {
      setExploreSubject(subjectFilter || 'All');
    }
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdatePreferences = (nextPrefs: UserPreferences) => {
    setPreferences(nextPrefs);
    saveLocalPreferences(nextPrefs);
    if (user && profile) {
      setProfile({ ...profile, ...nextPrefs });
      void updateCloudPreferences(user.uid, nextPrefs).catch(() => {
        showToast('error', 'Could not update cloud preferences.');
      });
    }
  };

  const persistLesson = async (
    lesson: GeneratedLesson,
    isFavorite: boolean,
  ): Promise<SavedLessonRecord> => {
    if (user && profile) {
      const saved = await saveCloudLesson(user.uid, lesson, isFavorite, profile.lessonsGenerated);
      setProfile((prev) =>
        prev ? { ...prev, lessonsGenerated: prev.lessonsGenerated + 1 } : prev,
      );
      setLessons((prev) => [saved, ...prev.filter((l) => l.id !== saved.id)]);
      return saved;
    }

    const record: SavedLessonRecord = {
      ...lesson,
      ownerId: 'local',
      isFavorite,
      quizCompleted: false,
      source: 'local',
    };
    setLessons((prev) => {
      const next = [record, ...prev.filter((l) => l.id !== record.id)].slice(0, 30);
      saveLocalLessons(next);
      return next;
    });
    return record;
  };

  const handleGenerateLesson = async (params: {
    topic: string;
    subject: ScienceSubject;
    level: LearningLevel;
    difficulty: DifficultyLevel;
    style: ExplanationStyle;
  }) => {
    setPage('generator');
    setIsGenerating(true);
    setGenerationError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const generated = await generateLessonApi(params);
      setCurrentLesson(generated);
      // Automatically record in recently studied history
      const saved = await persistLesson(generated, false);
      setCurrentLesson(saved);
    } catch (err) {
      setGenerationError(
        err instanceof Error ? err.message : 'Unable to generate this lesson right now.',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveCurrentLesson = async () => {
    if (!currentLesson) return;
    try {
      const existing = lessons.find((l) => l.id === currentLesson.id);
      if (existing) {
        await handleToggleFavorite(existing);
        return;
      }
      const saved = await persistLesson(currentLesson, true);
      setCurrentLesson(saved);
      showToast('success', 'Lesson saved to favorites.');
    } catch {
      showToast('error', 'Failed to save lesson.');
    }
  };

  const handleToggleFavorite = async (target: SavedLessonRecord) => {
    const nextFav = !target.isFavorite;
    setLessons((prev) => {
      const updated = prev.map((l) => (l.id === target.id ? { ...l, isFavorite: nextFav } : l));
      if (!user) saveLocalLessons(updated);
      return updated;
    });

    if (user) {
      try {
        await toggleCloudFavorite(user.uid, target.id, nextFav);
      } catch {
        // Revert on error
        setLessons((prev) =>
          prev.map((l) => (l.id === target.id ? { ...l, isFavorite: target.isFavorite } : l)),
        );
        showToast('error', 'Could not update favorite status.');
        return;
      }
    }
    showToast('success', nextFav ? 'Added to favorites.' : 'Removed from favorites.');
  };

  const handleDeleteLesson = async (target: SavedLessonRecord) => {
    setLessons((prev) => {
      const next = prev.filter((l) => l.id !== target.id);
      if (!user) saveLocalLessons(next);
      return next;
    });
    if (currentLesson?.id === target.id) {
      setCurrentLesson(null);
    }

    if (user) {
      try {
        await deleteCloudLesson(user.uid, target.id);
      } catch {
        showToast('error', 'Could not delete lesson from cloud.');
        return;
      }
    }
    showToast('success', 'Lesson removed from library.');
  };

  const handleRecordQuizAttempt = async (payload: {
    lessonId: string;
    topic: string;
    subject: ScienceSubject;
    difficulty: DifficultyLevel;
    correctCount: number;
    totalCount: number;
    percentage: number;
  }) => {
    if (user && profile) {
      try {
        const created = await recordCloudQuizAttempt(user.uid, payload, profile);
        setAttempts((prev) => [created, ...prev]);
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                quizzesCompleted: prev.quizzesCompleted + 1,
                totalQuizCorrect: prev.totalQuizCorrect + payload.correctCount,
                totalQuizQuestions: prev.totalQuizQuestions + payload.totalCount,
              }
            : prev,
        );
        if (payload.lessonId !== 'standalone') {
          await updateCloudLessonQuizScore(user.uid, payload.lessonId, payload.percentage);
          setLessons((prev) =>
            prev.map((l) =>
              l.id === payload.lessonId
                ? { ...l, quizCompleted: true, quizScore: payload.percentage }
                : l,
            ),
          );
        }
        showToast('success', `Quiz score saved (${payload.percentage}%).`);
        return;
      } catch {
        showToast('error', 'Could not sync quiz score to cloud.');
      }
    }

    const localAttempt: QuizAttemptRecord = {
      id: `att_${Date.now()}`,
      ownerId: 'local',
      ...payload,
      createdAt: new Date().toISOString(),
    };
    setAttempts((prev) => {
      const next = [localAttempt, ...prev].slice(0, 50);
      saveLocalAttempts(next);
      return next;
    });
    if (payload.lessonId !== 'standalone') {
      setLessons((prev) => {
        const next = prev.map((l) =>
          l.id === payload.lessonId
            ? { ...l, quizCompleted: true, quizScore: payload.percentage }
            : l,
        );
        saveLocalLessons(next);
        return next;
      });
    }
    showToast('success', `Quiz score saved (${payload.percentage}%).`);
  };

  const currentSavedRecord = currentLesson
    ? lessons.find((l) => l.id === currentLesson.id) || null
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar
        currentPage={page}
        onNavigate={(p) => handleNavigate(p)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {page === 'home' && (
          <HomePage
            preferences={preferences}
            recentLessons={lessons}
            onGenerateTopic={(topic, subject) =>
              void handleGenerateLesson({
                topic,
                subject: subject || preferences.preferredSubject,
                level: preferences.preferredLevel,
                difficulty: 'Intermediate',
                style: preferences.preferredStyle,
              })
            }
            onOpenSavedLesson={(lesson) => {
              setCurrentLesson(lesson);
              setPage('generator');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigate={handleNavigate}
          />
        )}

        {page === 'explore' && (
          <ExplorePage
            initialSubject={exploreSubject}
            onGenerateTopic={(topic, subject, difficulty) =>
              void handleGenerateLesson({
                topic,
                subject,
                level: preferences.preferredLevel,
                difficulty,
                style: preferences.preferredStyle,
              })
            }
          />
        )}

        {page === 'generator' && (
          <GeneratorPage
            preferences={preferences}
            currentLesson={currentLesson}
            isGenerating={isGenerating}
            error={generationError}
            isSaved={Boolean(currentSavedRecord)}
            isFavorite={Boolean(currentSavedRecord?.isFavorite)}
            onGenerate={(params) => void handleGenerateLesson(params)}
            onUpdatePreferences={handleUpdatePreferences}
            onSaveLesson={() => void handleSaveCurrentLesson()}
            onToggleFavorite={() =>
              currentSavedRecord && void handleToggleFavorite(currentSavedRecord)
            }
            onQuizComplete={(correct, total) => {
              if (!currentLesson) return;
              void handleRecordQuizAttempt({
                lessonId: currentLesson.id,
                topic: currentLesson.topic,
                subject: currentLesson.subject,
                difficulty: currentLesson.difficulty,
                correctCount: correct,
                totalCount: total,
                percentage: Math.round((correct / total) * 100),
              });
            }}
          />
        )}

        {page === 'saved' && (
          <SavedLessonsPage
            user={user}
            profile={profile}
            lessons={lessons}
            onSignIn={() => void handleSignIn()}
            onOpenLesson={(lesson) => {
              setCurrentLesson(lesson);
              setPage('generator');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onToggleFavorite={(lesson) => void handleToggleFavorite(lesson)}
            onDeleteLesson={(lesson) => void handleDeleteLesson(lesson)}
            onNavigate={(p) => handleNavigate(p)}
          />
        )}

        {page === 'quiz' && (
          <QuizCenterPage
            attempts={attempts}
            onRecordAttempt={(payload) => void handleRecordQuizAttempt(payload)}
          />
        )}

        {page === 'about' && <AboutPage onNavigate={(p) => handleNavigate(p)} />}
      </main>

      <Footer
        onNavigate={(p) => handleNavigate(p)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        user={user}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
      />

      {/* Non-blocking status toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-fade-in">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ${
              toast.kind === 'success'
                ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                : 'bg-rose-50 dark:bg-rose-950 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100'
            }`}
          >
            {toast.kind === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            )}
            <span>{toast.text}</span>
            <button
              onClick={() => setToast(null)}
              aria-label="Dismiss message"
              className="ml-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SciLearnApp />
    </ErrorBoundary>
  );
}
