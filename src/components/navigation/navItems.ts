import {
  BookMarked,
  BookOpen,
  ClipboardCheck,
  Code2,
  FlaskConical,
  Layers,
  LayoutDashboard,
  Map,
  Swords,
  TrendingUp,
  Waypoints,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  description: string;
  end?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard, description: 'Your learning overview', end: true },
  { to: '/path', label: 'Learning Path', shortLabel: 'Path', icon: Map, description: 'Curriculum map and skill tree' },
  { to: '/lessons', label: 'Lessons', shortLabel: 'Lessons', icon: BookOpen, description: 'Interactive lessons' },
  { to: '/challenges', label: 'Challenges', shortLabel: 'Code', icon: Code2, description: 'Coding problem library' },
  { to: '/dsa', label: 'Data Structures & Algorithms', shortLabel: 'DSA', icon: Waypoints, description: 'Structures, algorithms and when to use them' },
  { to: '/lab', label: 'Visual Lab', shortLabel: 'Lab', icon: FlaskConical, description: 'Interactive visualisations' },
  { to: '/arena', label: 'Practice Arena', shortLabel: 'Arena', icon: Swords, description: 'Targeted practice and boss challenges' },
  { to: '/flashcards', label: 'Flashcards & Revision', shortLabel: 'Cards', icon: Layers, description: 'Spaced repetition revision' },
  { to: '/assessments', label: 'Mock Assessments', shortLabel: 'Tests', icon: ClipboardCheck, description: 'Timed assessment simulator' },
  { to: '/progress', label: 'Progress & Analytics', shortLabel: 'Stats', icon: TrendingUp, description: 'Mastery, activity and achievements' },
  { to: '/reference', label: 'Reference Library', shortLabel: 'Ref', icon: BookMarked, description: 'C++ quick reference' },
];

export const MOBILE_PRIMARY_PATHS = ['/', '/path', '/lessons', '/challenges'];
