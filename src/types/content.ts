/**
 * Core content domain models for FORGE.
 * Educational content is plain, strongly typed data. UI renders it; it never
 * embeds markup or behaviour.
 */

export type CppStandard = 'cpp17' | 'cpp20';
export type Difficulty = 'beginner' | 'easy' | 'intermediate' | 'advanced' | 'expert';

export type ExerciseKind =
  | 'program'
  | 'complete'
  | 'fix'
  | 'predict'
  | 'explain'
  | 'optimise'
  | 'debug'
  | 'choose-structure';

export type Accent = 'cyan' | 'lime' | 'amber' | 'violet' | 'rose' | 'sky';
export type StepKind = 'hook' | 'concept' | 'demo' | 'predict' | 'guided' | 'challenge' | 'check';

/** One stdin/stdout test case for a full-program exercise. */
export interface TestCase {
  id: string;
  name?: string;
  /** Raw standard input. Use "" for no input. */
  input: string;
  /** Expected standard output. Compared after trimming trailing whitespace on each line. */
  expectedOutput: string;
  /** Hidden tests are run on submit but never shown in full. */
  hidden?: boolean;
  explanation?: string;
}

export interface CodingExercise {
  id: string;
  title: string;
  kind?: ExerciseKind;
  /** Markdown problem statement. */
  prompt: string;
  /** Full starter program (should compile as-is or with the learner's edits). */
  starterCode: string;
  /** Reference solution. Must pass every test case. */
  solution: string;
  /** 3–4 progressive hints: concept → approach → algorithm → pseudocode. */
  hints: string[];
  /** Markdown explanation shown after a good attempt. */
  explanation: string;
  tests: TestCase[];
  standard?: CppStandard;
  timeLimitMs?: number;
  memoryLimitMb?: number;
  xp?: number;
}

/* ------------------------------------------------------------------ */
/* Interactive demo widgets                                            */
/* ------------------------------------------------------------------ */

export type DemoSpec =
  | { widget: 'compilePipeline' }
  | { widget: 'types' }
  | { widget: 'arithmetic'; a?: number; b?: number }
  | { widget: 'conversion'; value?: number }
  | { widget: 'logic' }
  | { widget: 'branch'; kind: 'grade' | 'sign' | 'year'; value?: number }
  | {
      widget: 'loop';
      mode: 'count' | 'sum' | 'product' | 'fizzbuzz' | 'digits';
      from?: number;
      to?: number;
      step?: number;
      n?: number;
    }
  | { widget: 'callStack'; fn: 'factorial' | 'fibonacci' | 'sumTo'; n?: number }
  | { widget: 'passBy'; fn: 'increment' | 'swap' | 'append' }
  | { widget: 'arrayIndex'; values?: number[] }
  | { widget: 'vectorOps'; initial?: number[] }
  | { widget: 'memory'; scenario: 'basic' | 'array' | 'dangling' | 'unique' | 'shared' | 'copy' };

/* ------------------------------------------------------------------ */
/* Quiz + lesson steps                                                 */
/* ------------------------------------------------------------------ */

export interface QuizQuestion {
  id: string;
  question: string;
  code?: string;
  options: string[];
  correctIndex: number;
  /** Why the correct answer is right. */
  explanation: string;
  /** Optional misconception feedback, keyed by option index (wrong options). */
  optionFeedback?: Record<number, string>;
}

export interface Callout {
  tone: 'tip' | 'warning' | 'insight' | 'pitfall';
  title?: string;
  body: string;
}

export type LessonStep =
  | {
      id: string;
      kind: 'hook';
      title?: string;
      /** Markdown. */
      body: string;
      question?: string;
      code?: string;
    }
  | {
      id: string;
      kind: 'concept';
      title: string;
      /** Markdown. Keep paragraphs short. */
      body: string;
      code?: string;
      caption?: string;
      callout?: Callout;
    }
  | {
      id: string;
      kind: 'demo';
      title: string;
      body?: string;
      demo: DemoSpec;
    }
  | {
      id: string;
      kind: 'predict';
      title?: string;
      prompt?: string;
      code: string;
      options: string[];
      correctIndex: number;
      explanation: string;
      optionFeedback?: Record<number, string>;
    }
  | {
      id: string;
      kind: 'guided';
      title: string;
      /** Markdown task brief. */
      prompt: string;
      starterCode: string;
      solution: string;
      hints: string[];
      explanation: string;
      tests: TestCase[];
      xp?: number;
    }
  | {
      id: string;
      kind: 'challenge';
      title: string;
      prompt: string;
      starterCode: string;
      solution: string;
      hints: string[];
      explanation: string;
      tests: TestCase[];
      xp?: number;
      standard?: CppStandard;
    }
  | {
      id: string;
      kind: 'check';
      title?: string;
      questions: QuizQuestion[];
    };

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  xp: number;
  objectives: string[];
  /** Canonical topic ids (see src/data/topics.ts) this lesson provides evidence for. */
  concepts: string[];
  /** A single lesson is 8–14 focused steps. */
  steps: LessonStep[];
}

/* ------------------------------------------------------------------ */
/* Problems (challenges / arena / assessments)                         */
/* ------------------------------------------------------------------ */

export interface Problem {
  id: string;
  title: string;
  difficulty: Difficulty;
  /** Canonical topic ids from src/data/topics.ts. */
  topics: string[];
  /** Free-form technique tags, e.g. "two pointers". */
  techniques: string[];
  estimatedMinutes: number;
  /** XP for first solve. 10–120. */
  xp: number;
  /** Markdown. State the problem clearly, no solution spoilers. */
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: { input: string; output: string; explanation?: string }[];
  edgeCases: string[];
  starterCode: string;
  solution: string;
  /** Markdown walkthrough of the approach, invariants and why it works. */
  solutionExplanation: string;
  complexity: { time: string; space: string };
  hints: string[];
  /** 4–7 tests; at least 2 must be hidden. First tests are public examples. */
  tests: TestCase[];
  /** Optional: id of the DSA visualisation that fits this problem. */
  visualisation?: string;
  /** When true, used only inside assessments and hidden from the library. */
  assessmentOnly?: boolean;
  /** Optional execution overrides. */
  standard?: CppStandard;
  timeLimitMs?: number;
  memoryLimitMb?: number;
}

/* ------------------------------------------------------------------ */
/* Curriculum structure                                                */
/* ------------------------------------------------------------------ */

export interface ModuleTopic {
  id: string;
  title: string;
  summary: string;
}

export interface Module {
  id: string;
  number: number;
  title: string;
  tagline: string;
  description: string;
  accent: Accent;
  /** Key understood by the icon registry in the UI. */
  icon: 'spark' | 'split' | 'blocks' | 'layers' | 'memory' | 'cube' | 'zap' | 'library' | 'tree' | 'compass' | 'bug' | 'target';
  objectives: string[];
  topics: ModuleTopic[];
  /** Empty for planned modules. */
  lessonIds: string[];
  assessmentId?: string;
  prerequisites: string[];
  estimatedHours: number;
  status: 'complete' | 'planned';
  revisionPoints: string[];
}

/* ------------------------------------------------------------------ */
/* Assessments                                                         */
/* ------------------------------------------------------------------ */

export interface Assessment {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  difficulty: Difficulty;
  kind: 'mock' | 'module';
  moduleId?: string;
  /** References to Problem ids (library or assessmentOnly). */
  problemIds: string[];
  xp: number;
  /** Percentage needed to pass. Defaults to 60. */
  passScore?: number;
}

/* ------------------------------------------------------------------ */
/* Flashcards                                                          */
/* ------------------------------------------------------------------ */

export type FlashcardKind = 'definition' | 'predict' | 'bug' | 'complete' | 'pattern' | 'complexity';

export interface FlashcardSeed {
  id: string;
  /** Question / prompt. Markdown allowed. */
  front: string;
  /** Model answer. Markdown allowed. */
  back: string;
  kind: FlashcardKind;
  /** Canonical topic ids for weakness tracking. */
  topicIds: string[];
  lessonId?: string;
  /** Optional code shown on the front. */
  code?: string;
  /** Optional multiple-choice self-check. */
  choices?: { options: string[]; correctIndex: number };
}

/* ------------------------------------------------------------------ */
/* Reference library                                                   */
/* ------------------------------------------------------------------ */

export type ReferenceCategory =
  | 'Syntax & Basics'
  | 'Control Flow'
  | 'Functions'
  | 'Memory'
  | 'Object-Oriented'
  | 'Modern C++'
  | 'STL Containers'
  | 'STL Algorithms'
  | 'Complexity'
  | 'Patterns';

export interface ReferenceEntry {
  id: string;
  title: string;
  category: ReferenceCategory;
  summary: string;
  syntax?: string;
  code: string;
  mistakes?: string[];
  useCases?: string[];
  tags: string[];
  /** Standard where the feature became available, e.g. "C++17", "C++20". */
  since?: string;
}
