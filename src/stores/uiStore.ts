import { create } from 'zustand';

export type NotificationKind = 'xp' | 'achievement' | 'level-up' | 'info' | 'break';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  description?: string;
  /** Achievement icon key (see components/feedback/achievementIcons.ts). */
  icon?: string;
  xp?: number;
}

interface UiStore {
  /** Hides navigation chrome while the learner is deep in a lesson or test. */
  focusMode: boolean;
  setFocusMode: (value: boolean) => void;
  toggleFocusMode: () => void;
  /** Mobile navigation sheet. */
  navOpen: boolean;
  setNavOpen: (value: boolean) => void;
  notifications: AppNotification[];
  notify: (notification: Omit<AppNotification, 'id'>) => void;
  dismissNotification: (id: string) => void;
}

let notificationCounter = 0;

export const useUiStore = create<UiStore>((set) => ({
  focusMode: false,
  setFocusMode: (value) => set({ focusMode: value }),
  toggleFocusMode: () => set((s) => ({ focusMode: !s.focusMode })),
  navOpen: false,
  setNavOpen: (value) => set({ navOpen: value }),
  notifications: [],
  notify: (notification) =>
    set((s) => ({
      notifications: [
        ...s.notifications.slice(-3),
        { ...notification, id: `n-${Date.now()}-${notificationCounter++}` },
      ],
    })),
  dismissNotification: (id) => set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),
}));
