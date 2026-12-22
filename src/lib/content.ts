import {
  Blocks,
  Box,
  Bug,
  Compass,
  Layers,
  Library,
  Lightbulb,
  MemoryStick,
  Network,
  Split,
  Target,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { Accent, Difficulty, FlashcardKind, Module } from '@/types';

export type Tone = 'neutral' | 'cyan' | 'lime' | 'amber' | 'rose' | 'violet' | 'sky';

export const DIFFICULTY_META: Record<Difficulty, { label: string; tone: Tone; order: number }> = {
  beginner: { label: 'Beginner', tone: 'lime', order: 0 },
  easy: { label: 'Easy', tone: 'cyan', order: 1 },
  intermediate: { label: 'Intermediate', tone: 'amber', order: 2 },
  advanced: { label: 'Advanced', tone: 'rose', order: 3 },
  expert: { label: 'Expert', tone: 'violet', order: 4 },
};

export const ACCENT_TEXT: Record<Accent, string> = {
  cyan: 'text-cyan-300',
  lime: 'text-lime-300',
  amber: 'text-amber-300',
  violet: 'text-violet-300',
  rose: 'text-rose-300',
  sky: 'text-sky-400',
};

export const ACCENT_BG_SOFT: Record<Accent, string> = {
  cyan: 'bg-cyan-400/10 border-cyan-400/25',
  lime: 'bg-lime-400/10 border-lime-400/25',
  amber: 'bg-amber-400/10 border-amber-400/25',
  violet: 'bg-violet-400/10 border-violet-400/25',
  rose: 'bg-rose-400/10 border-rose-400/25',
  sky: 'bg-sky-400/10 border-sky-400/25',
};

export const ACCENT_GRADIENT: Record<Accent, string> = {
  cyan: 'from-cyan-400 to-cyan-500',
  lime: 'from-lime-400 to-lime-500',
  amber: 'from-amber-400 to-amber-500',
  violet: 'from-violet-400 to-violet-500',
  rose: 'from-rose-400 to-rose-500',
  sky: 'from-sky-400 to-sky-500',
};

export const ACCENT_HEX: Record<Accent, string> = {
  cyan: '#22d3ee',
  lime: '#a3e635',
  amber: '#fbbf24',
  violet: '#a78bfa',
  rose: '#fb7185',
  sky: '#38bdf8',
};

export const MODULE_ICONS: Record<Module['icon'], LucideIcon> = {
  spark: Lightbulb,
  split: Split,
  blocks: Blocks,
  layers: Layers,
  memory: MemoryStick,
  cube: Box,
  zap: Zap,
  library: Library,
  tree: Network,
  compass: Compass,
  bug: Bug,
  target: Target,
};

export const FLASHCARD_KIND_META: Record<FlashcardKind, { label: string; tone: Tone; blurb: string }> = {
  definition: { label: 'Concept', tone: 'cyan', blurb: 'Explain the idea in your own words.' },
  predict: { label: 'Predict output', tone: 'amber', blurb: 'Run the program in your head first.' },
  bug: { label: 'Find the bug', tone: 'rose', blurb: 'Spot the mistake and say how to fix it.' },
  complete: { label: 'Complete the code', tone: 'lime', blurb: 'Fill the gap with correct C++.' },
  pattern: { label: 'Pattern recognition', tone: 'violet', blurb: 'Name the technique and why it fits.' },
  complexity: { label: 'Complexity', tone: 'sky', blurb: 'Give time and space complexity with a reason.' },
};

export const STEP_KIND_LABEL: Record<string, string> = {
  hook: 'Hook',
  concept: 'Concept',
  demo: 'Explore',
  predict: 'Predict',
  guided: 'Guided practice',
  challenge: 'Challenge',
  check: 'Knowledge check',
};

export function stepKindTone(kind: string): Tone {
  switch (kind) {
    case 'hook':
      return 'violet';
    case 'concept':
      return 'cyan';
    case 'demo':
      return 'sky';
    case 'predict':
      return 'amber';
    case 'guided':
      return 'lime';
    case 'challenge':
      return 'lime';
    case 'check':
      return 'rose';
    default:
      return 'neutral';
  }
}
