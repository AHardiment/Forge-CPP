import {
  Award,
  BookOpen,
  Brain,
  CalendarCheck,
  CheckCircle2,
  Cpu,
  Flame,
  GitBranch,
  Layers,
  Library,
  Pointer,
  Repeat,
  Rocket,
  Star,
  Target,
  Terminal,
  Timer,
  Trophy,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  Award,
  BookOpen,
  Brain,
  CalendarCheck,
  CheckCircle2,
  Cpu,
  Flame,
  GitBranch,
  Layers,
  Library,
  Pointer,
  Repeat,
  Rocket,
  Star,
  Target,
  Terminal,
  Timer,
  Trophy,
  Workflow,
  Zap,
};

/** Resolve an achievement icon key to a Lucide icon. */
export function AchievementIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Award;
  return <Icon className={className} aria-hidden="true" />;
}
