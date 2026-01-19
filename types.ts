export enum QuestionType {
  MultipleChoice = 'multiple_choice',
  FillBlank = 'fill_blank',
  Correction = 'correction'
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options?: string[]; // For MultipleChoice
  context?: string; // Optional context for the question
}

export interface TestSession {
  id: string;
  questions: Question[];
  createdAt: number;
}

export interface QuestionResult {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
  grammarTopic: string; // The specific rule, e.g., "Third Conditional"
}

export interface TestResult {
  id: string;
  sessionId: string;
  timestamp: number;
  score: number; // 0-100
  maxScore: number;
  levelEstimate: string; // A1, A2, B1, B2, C1, C2
  results: QuestionResult[];
  overallFeedback: string;
  identifiedWeaknesses: string[];
}

export interface UserProfile {
  currentLevel: string;
  history: TestResult[];
  weaknesses: string[];
}

export interface DeepDiveContent {
  topic: string;
  definition: string;
  examples: { correct: string; incorrect: string; reason: string }[];
  proTip: string;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export type AppView = 'dashboard' | 'test' | 'results' | 'history';