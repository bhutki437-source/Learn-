export type ScienceSubject =
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'Mathematics'
  | 'Computer Science'
  | 'General Science';

export type LearningLevel = 'School' | 'High School' | 'Beginner' | 'Advanced';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type ExplanationStyle = 'Simple' | 'Detailed' | 'Exam Preparation';

export type AppPage =
  | 'home'
  | 'explore'
  | 'generator'
  | 'saved'
  | 'quiz'
  | 'about';

export type QuickActionType = 'explain_more' | 'eli10' | 'examples' | 'summarize';

export interface BasicConcept {
  title: string;
  explanation: string;
}

export interface ProcessStep {
  stepNumber: number;
  title: string;
  description: string;
}

export interface ClassificationItem {
  category: string;
  description: string;
  example: string;
}

export interface ComponentItem {
  name: string;
  role: string;
  analogy?: string;
}

export interface KeyTermItem {
  term: string;
  definition: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface FormulaItem {
  title: string;
  latex: string;
  description: string;
  variables: { symbol: string; meaning: string }[];
}

export interface FlowchartNode {
  id: string;
  label: string;
  detail: string;
  stage?: string;
}

export interface FlowchartData {
  title: string;
  caption: string;
  steps: FlowchartNode[];
}

export interface DiagramLayer {
  name: string;
  role: string;
  location: string;
}

export interface DiagramData {
  title: string;
  subtitle: string;
  kind: 'structure' | 'system' | 'hierarchy' | 'cycle';
  parts: DiagramLayer[];
}

export interface ComparisonTableData {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface GeneratedLesson {
  id: string;
  topic: string;
  subject: ScienceSubject;
  level: LearningLevel;
  difficulty: DifficultyLevel;
  style: ExplanationStyle;
  introduction: string;
  definition: string;
  basicConcepts: BasicConcept[];
  detailedExplanation: string;
  howItWorks: ProcessStep[];
  typesAndClassifications: ClassificationItem[];
  importantComponents: ComponentItem[];
  realLifeApplications: string[];
  scientificExamples: string[];
  advantagesAndDisadvantages: {
    applicable: boolean;
    advantages: string[];
    disadvantages: string[];
  };
  importantFacts: string[];
  summary: string;
  keyTerms: KeyTermItem[];
  faqs: FaqItem[];
  quiz: QuizQuestion[];
  formulas: FormulaItem[];
  flowchart?: FlowchartData | null;
  diagram?: DiagramData | null;
  comparisonTable?: ComparisonTableData | null;
  uncertaintyNote?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SavedLessonRecord extends GeneratedLesson {
  ownerId: string;
  isFavorite: boolean;
  quizCompleted: boolean;
  quizScore?: number;
  source: 'cloud' | 'local';
}

export interface QuizAttemptRecord {
  id: string;
  ownerId: string;
  lessonId: string;
  topic: string;
  subject: ScienceSubject;
  difficulty: DifficultyLevel;
  correctCount: number;
  totalCount: number;
  percentage: number;
  createdAt: string;
}

export interface UserPreferences {
  preferredSubject: ScienceSubject;
  preferredLevel: LearningLevel;
  preferredStyle: ExplanationStyle;
}

export interface UserProfileRecord extends UserPreferences {
  uid: string;
  displayName: string;
  photoURL?: string;
  lessonsGenerated: number;
  quizzesCompleted: number;
  totalQuizCorrect: number;
  totalQuizQuestions: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface QuickActionResult {
  action: QuickActionType;
  title: string;
  content: string;
  highlights: string[];
  formulas: { label: string; latex: string }[];
}

export const SCIENCE_SUBJECTS: ScienceSubject[] = [
  'General Science',
  'Physics',
  'Chemistry',
  'Biology',
  'Mathematics',
  'Computer Science',
];

export const LEARNING_LEVELS: LearningLevel[] = [
  'School',
  'High School',
  'Beginner',
  'Advanced',
];

export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const EXPLANATION_STYLES: ExplanationStyle[] = [
  'Simple',
  'Detailed',
  'Exam Preparation',
];
