import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  DifficultyLevel,
  ExplanationStyle,
  GeneratedLesson,
  LearningLevel,
  QuizAttemptRecord,
  SavedLessonRecord,
  ScienceSubject,
  UserPreferences,
  UserProfileRecord,
} from '../types/lesson';

const LOCAL_LESSONS_KEY = 'scilearn_local_lessons_v1';
const LOCAL_ATTEMPTS_KEY = 'scilearn_local_attempts_v1';
const LOCAL_PREFS_KEY = 'scilearn_local_prefs_v1';

const DEFAULT_PREFS: UserPreferences = {
  preferredSubject: 'General Science',
  preferredLevel: 'High School',
  preferredStyle: 'Simple',
};

function clampString(val: unknown, max: number, fallback = ''): string {
  const s = typeof val === 'string' ? val.trim() : fallback;
  return s.slice(0, max);
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `id_${Date.now()}`;
}

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function loadLocalPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(LOCAL_PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      preferredSubject: parsed.preferredSubject || DEFAULT_PREFS.preferredSubject,
      preferredLevel: parsed.preferredLevel || DEFAULT_PREFS.preferredLevel,
      preferredStyle: parsed.preferredStyle || DEFAULT_PREFS.preferredStyle,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveLocalPreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota failures
  }
}

export function loadLocalLessons(): SavedLessonRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_LESSONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalLessons(lessons: SavedLessonRecord[]): void {
  try {
    localStorage.setItem(LOCAL_LESSONS_KEY, JSON.stringify(lessons.slice(0, 30)));
  } catch {
    // ignore
  }
}

export function loadLocalAttempts(): QuizAttemptRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalAttempts(attempts: QuizAttemptRecord[]): void {
  try {
    localStorage.setItem(LOCAL_ATTEMPTS_KEY, JSON.stringify(attempts.slice(0, 50)));
  } catch {
    // ignore
  }
}

function buildLessonDocPayload(lesson: GeneratedLesson, ownerId: string, isFavorite: boolean) {
  const adv = lesson.advantagesAndDisadvantages || {
    applicable: false,
    advantages: [],
    disadvantages: [],
  };

  return {
    ownerId,
    topic: clampString(lesson.topic, 200, 'Untitled Lesson'),
    subject: lesson.subject,
    level: lesson.level,
    difficulty: lesson.difficulty,
    style: lesson.style,
    isFavorite,
    quizCompleted: false,
    introduction: clampString(lesson.introduction, 6000),
    definition: clampString(lesson.definition, 3000),
    basicConcepts: (lesson.basicConcepts || []).slice(0, 20),
    detailedExplanation: clampString(lesson.detailedExplanation, 12000),
    howItWorks: (lesson.howItWorks || []).slice(0, 20),
    typesAndClassifications: (lesson.typesAndClassifications || []).slice(0, 20),
    importantComponents: (lesson.importantComponents || []).slice(0, 20),
    realLifeApplications: (lesson.realLifeApplications || []).slice(0, 20),
    scientificExamples: (lesson.scientificExamples || []).slice(0, 20),
    advantagesAndDisadvantages: {
      applicable: Boolean(adv.applicable),
      advantages: Array.isArray(adv.advantages) ? adv.advantages.slice(0, 15) : [],
      disadvantages: Array.isArray(adv.disadvantages) ? adv.disadvantages.slice(0, 15) : [],
    },
    importantFacts: (lesson.importantFacts || []).slice(0, 20),
    summary: clampString(lesson.summary, 4000),
    keyTerms: (lesson.keyTerms || []).slice(0, 30),
    faqs: (lesson.faqs || []).slice(0, 20),
    quiz: (lesson.quiz || []).slice(0, 15),
    formulas: (lesson.formulas || []).slice(0, 15),
    ...(lesson.flowchart ? { flowchart: lesson.flowchart } : {}),
    ...(lesson.diagram ? { diagram: lesson.diagram } : {}),
    ...(lesson.comparisonTable ? { comparisonTable: lesson.comparisonTable } : {}),
    uncertaintyNote: clampString(lesson.uncertaintyNote || '', 2000),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export async function ensureUserProfile(user: User): Promise<UserProfileRecord> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: user.uid,
        displayName: String(data.displayName || user.displayName || 'Student'),
        photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
        preferredSubject: (data.preferredSubject || 'General Science') as ScienceSubject,
        preferredLevel: (data.preferredLevel || 'High School') as LearningLevel,
        preferredStyle: (data.preferredStyle || 'Simple') as ExplanationStyle,
        lessonsGenerated: Number(data.lessonsGenerated || 0),
        quizzesCompleted: Number(data.quizzesCompleted || 0),
        totalQuizCorrect: Number(data.totalQuizCorrect || 0),
        totalQuizQuestions: Number(data.totalQuizQuestions || 0),
      };
    }

    const localPrefs = loadLocalPreferences();
    const displayName = clampString(user.displayName || user.email?.split('@')[0] || 'Student', 120, 'Student');
    const payload = {
      uid: user.uid,
      displayName,
      ...(user.photoURL ? { photoURL: clampString(user.photoURL, 500) } : {}),
      preferredSubject: localPrefs.preferredSubject,
      preferredLevel: localPrefs.preferredLevel,
      preferredStyle: localPrefs.preferredStyle,
      lessonsGenerated: 0,
      quizzesCompleted: 0,
      totalQuizCorrect: 0,
      totalQuizQuestions: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return {
      uid: user.uid,
      displayName,
      photoURL: user.photoURL || undefined,
      ...localPrefs,
      lessonsGenerated: 0,
      quizzesCompleted: 0,
      totalQuizCorrect: 0,
      totalQuizQuestions: 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateCloudPreferences(
  userId: string,
  prefs: UserPreferences,
): Promise<void> {
  const path = `users/${userId}`;
  try {
    await updateDoc(doc(db, 'users', userId), {
      preferredSubject: prefs.preferredSubject,
      preferredLevel: prefs.preferredLevel,
      preferredStyle: prefs.preferredStyle,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchCloudLessons(userId: string): Promise<SavedLessonRecord[]> {
  const path = `users/${userId}/lessons`;
  try {
    const q = query(
      collection(db, 'users', userId, 'lessons'),
      where('ownerId', '==', userId),
      orderBy('updatedAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || userId),
        topic: String(data.topic || ''),
        subject: (data.subject || 'General Science') as ScienceSubject,
        level: (data.level || 'High School') as LearningLevel,
        difficulty: (data.difficulty || 'Intermediate') as DifficultyLevel,
        style: (data.style || 'Simple') as ExplanationStyle,
        isFavorite: Boolean(data.isFavorite),
        quizCompleted: Boolean(data.quizCompleted),
        quizScore: typeof data.quizScore === 'number' ? data.quizScore : undefined,
        introduction: String(data.introduction || ''),
        definition: String(data.definition || ''),
        basicConcepts: Array.isArray(data.basicConcepts) ? data.basicConcepts : [],
        detailedExplanation: String(data.detailedExplanation || ''),
        howItWorks: Array.isArray(data.howItWorks) ? data.howItWorks : [],
        typesAndClassifications: Array.isArray(data.typesAndClassifications) ? data.typesAndClassifications : [],
        importantComponents: Array.isArray(data.importantComponents) ? data.importantComponents : [],
        realLifeApplications: Array.isArray(data.realLifeApplications) ? data.realLifeApplications : [],
        scientificExamples: Array.isArray(data.scientificExamples) ? data.scientificExamples : [],
        advantagesAndDisadvantages: data.advantagesAndDisadvantages || {
          applicable: false,
          advantages: [],
          disadvantages: [],
        },
        importantFacts: Array.isArray(data.importantFacts) ? data.importantFacts : [],
        summary: String(data.summary || ''),
        keyTerms: Array.isArray(data.keyTerms) ? data.keyTerms : [],
        faqs: Array.isArray(data.faqs) ? data.faqs : [],
        quiz: Array.isArray(data.quiz) ? data.quiz : [],
        formulas: Array.isArray(data.formulas) ? data.formulas : [],
        flowchart: data.flowchart || null,
        diagram: data.diagram || null,
        comparisonTable: data.comparisonTable || null,
        uncertaintyNote: typeof data.uncertaintyNote === 'string' ? data.uncertaintyNote : '',
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
        source: 'cloud',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCloudLesson(
  userId: string,
  lesson: GeneratedLesson,
  isFavorite: boolean,
  currentLessonsGenerated?: number,
): Promise<SavedLessonRecord> {
  const safeId = sanitizeId(lesson.id);
  const path = `users/${userId}/lessons/${safeId}`;
  try {
    const payload = buildLessonDocPayload(lesson, userId, isFavorite);
    await setDoc(doc(db, 'users', userId, 'lessons', safeId), payload);

    if (typeof currentLessonsGenerated === 'number') {
      await updateDoc(doc(db, 'users', userId), {
        lessonsGenerated: Math.min(currentLessonsGenerated + 1, 100000),
        updatedAt: serverTimestamp(),
      });
    }

    const nowIso = new Date().toISOString();
    return {
      ...lesson,
      id: safeId,
      ownerId: userId,
      isFavorite,
      quizCompleted: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      source: 'cloud',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleCloudFavorite(
  userId: string,
  lessonId: string,
  isFavorite: boolean,
): Promise<void> {
  const safeId = sanitizeId(lessonId);
  const path = `users/${userId}/lessons/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', userId, 'lessons', safeId), {
      isFavorite,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCloudLessonQuizScore(
  userId: string,
  lessonId: string,
  quizScore: number,
): Promise<void> {
  const safeId = sanitizeId(lessonId);
  const path = `users/${userId}/lessons/${safeId}`;
  const clampedScore = Math.max(0, Math.min(100, Math.round(quizScore)));
  try {
    await updateDoc(doc(db, 'users', userId, 'lessons', safeId), {
      quizCompleted: true,
      quizScore: clampedScore,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudLesson(userId: string, lessonId: string): Promise<void> {
  const safeId = sanitizeId(lessonId);
  const path = `users/${userId}/lessons/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'lessons', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCloudQuizAttempts(userId: string): Promise<QuizAttemptRecord[]> {
  const path = `users/${userId}/quizAttempts`;
  try {
    const q = query(
      collection(db, 'users', userId, 'quizAttempts'),
      where('ownerId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || userId),
        lessonId: String(data.lessonId || 'standalone'),
        topic: String(data.topic || ''),
        subject: (data.subject || 'General Science') as ScienceSubject,
        difficulty: (data.difficulty || 'Intermediate') as DifficultyLevel,
        correctCount: Number(data.correctCount || 0),
        totalCount: Number(data.totalCount || 1),
        percentage: Number(data.percentage || 0),
        createdAt: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordCloudQuizAttempt(
  userId: string,
  attempt: Omit<QuizAttemptRecord, 'id' | 'ownerId' | 'createdAt'>,
  profile: UserProfileRecord,
): Promise<QuizAttemptRecord> {
  const attemptId = sanitizeId(`att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const path = `users/${userId}/quizAttempts/${attemptId}`;
  const totalCount = Math.max(1, Math.min(50, Math.round(attempt.totalCount)));
  const correctCount = Math.max(0, Math.min(totalCount, Math.round(attempt.correctCount)));
  const percentage = Math.round((correctCount / totalCount) * 100);

  try {
    await setDoc(doc(db, 'users', userId, 'quizAttempts', attemptId), {
      ownerId: userId,
      lessonId: clampString(attempt.lessonId, 128, 'standalone'),
      topic: clampString(attempt.topic, 200, 'Science Quiz'),
      subject: attempt.subject,
      difficulty: attempt.difficulty,
      correctCount,
      totalCount,
      percentage,
      createdAt: serverTimestamp(),
    });

    await updateDoc(doc(db, 'users', userId), {
      quizzesCompleted: Math.min(profile.quizzesCompleted + 1, 100000),
      totalQuizCorrect: Math.min(profile.totalQuizCorrect + correctCount, 1000000),
      totalQuizQuestions: Math.min(profile.totalQuizQuestions + totalCount, 1000000),
      updatedAt: serverTimestamp(),
    });

    return {
      id: attemptId,
      ownerId: userId,
      lessonId: attempt.lessonId,
      topic: attempt.topic,
      subject: attempt.subject,
      difficulty: attempt.difficulty,
      correctCount,
      totalCount,
      percentage,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
