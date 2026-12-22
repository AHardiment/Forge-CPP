import { Modal } from '@/components/ui/dialog';
import { Kbd } from '@/components/ui/tooltip';

interface Shortcut {
  keys: string[];
  label: string;
}

interface ShortcutGroup {
  title: string;
  shortcuts: Shortcut[];
}

/** Every row below maps to a listener that really exists in the app. */
const GROUPS: ShortcutGroup[] = [
  {
    title: 'Everywhere',
    shortcuts: [
      { keys: ['?'], label: 'Open this shortcut sheet' },
      { keys: ['Esc'], label: 'Close a dialog or this sheet' },
      { keys: ['/'], label: 'Focus the search field on the Reference page' },
    ],
  },
  {
    title: 'Code editor',
    shortcuts: [
      { keys: ['⌘', '↵'], label: 'Run the sample tests (Ctrl+Enter on Windows and Linux)' },
      { keys: ['⇧', '⌘', '↵'], label: 'Submit against every test (Ctrl+Shift+Enter on Windows and Linux)' },
      { keys: ['⇧', '⌘', 'E'], label: 'Explain the selected code (Ctrl+Shift+E on Windows and Linux)' },
    ],
  },
  {
    title: 'Flashcard review',
    shortcuts: [
      { keys: ['Space'], label: 'Reveal the answer' },
      { keys: ['Enter'], label: 'Reveal the answer' },
      { keys: ['1'], label: 'Rate the card Again' },
      { keys: ['2'], label: 'Rate the card Hard' },
      { keys: ['3'], label: 'Rate the card Good' },
      { keys: ['4'], label: 'Rate the card Easy' },
    ],
  },
  {
    title: 'Panels',
    shortcuts: [
      { keys: ['←', '→'], label: 'Resize the problem and editor panels (focus the divider first)' },
    ],
  },
];

/**
 * Calm reference sheet for the keyboard shortcuts the app implements.
 * Opens from the `?` key or the button in the top bar.
 */
export function ShortcutSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Keyboard shortcuts" size="md">
      <div className="space-y-5">
        {GROUPS.map((group) => (
          <section key={group.title}>
            <h3 className="mb-2 text-xs font-medium text-mist-500">{group.title}</h3>
            <ul className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-ink-900/50">
              {group.shortcuts.map((shortcut) => (
                <li
                  key={`${group.title}-${shortcut.label}-${shortcut.keys.join('')}`}
                  className="flex items-start justify-between gap-4 px-3.5 py-2.5"
                >
                  <span className="text-sm leading-5 text-mist-200">{shortcut.label}</span>
                  <span className="flex shrink-0 items-center gap-1 pt-0.5">
                    {shortcut.keys.map((key, index) => (
                      <Kbd key={`${key}-${index}`}>{key}</Kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-xs leading-5 text-mist-500">
          Press <Kbd>?</Kbd> anywhere outside a text field to open this sheet. Press <Kbd>Esc</Kbd> to close it.
        </p>
      </div>
    </Modal>
  );
}
