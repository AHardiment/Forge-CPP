import { app, BrowserWindow } from 'electron';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startDesktopServer } from '../dist-server/desktopServer.mjs';

/**
 * Automated accessibility audit with axe-core on the built app.
 *
 * Usage: npm run build && npm run test:a11y
 * Needs a graphical session or offscreen Electron (runs on macOS, Windows and
 * Linux with a display). It is a scan aid, not a full WCAG audit.
 */

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const ROUTES = [
  ['/', 'Dashboard'],
  ['/path', 'Learning path'],
  ['/lessons', 'Lesson library'],
  ['/challenges', 'Challenge library'],
  ['/dsa', 'DSA hub'],
  ['/lab', 'Visual lab hub'],
  ['/arena', 'Practice arena'],
  ['/flashcards', 'Flashcards'],
  ['/assessments', 'Assessments'],
  ['/progress', 'Progress'],
  ['/reference', 'Reference'],
  ['/accessibility', 'Accessibility statement'],
];

const baseState = {
  version: 1,
  profile: {
    id: 'local-a11y',
    displayName: 'Alex',
    createdAt: new Date('2026-12-01T10:00:00Z').toISOString(),
    goal: 'Learn C++ properly',
    dailyGoalMinutes: 30,
  },
  xp: 240,
  lessons: {},
  problems: {},
  submissions: [],
  assessments: [],
  flashcards: {},
  customCards: [],
  achievements: {},
  activity: {},
  topicEvidence: {},
  streak: { current: 3, longest: 5, lastActiveDate: null },
  sessions: [],
  settings: {
    theme: 'dark',
    editorFontSize: 14,
    editorTheme: 'forge-dark',
    defaultStandard: 'cpp20',
    dailyGoalXp: 40,
    soundEnabled: false,
    reduceMotion: false,
  },
  daily: null,
  drafts: {},
  savedCode: {},
  notes: {},
  activeSession: null,
};

const seedState = (theme) => ({ ...baseState, settings: { ...baseState.settings, theme } });

const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'forge-a11y-'));
app.setPath('userData', userData);
app.commandLine.appendSwitch('force-renderer-accessibility');

function collect(results, url) {
  const violations = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.length,
    targets: v.nodes.slice(0, 3).map((n) => ({
      target: n.target.join(' '),
      summary: (n.failureSummary ?? '').split('\n').slice(0, 3).join(' '),
    })),
  }));
  return { url, violationCount: violations.length, violations };
}

app.whenReady().then(async () => {
  const server = await startDesktopServer(root);
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    show: false,
    webPreferences: { offscreen: true },
  });
  const consoleErrors = [];
  win.webContents.on('console-message', (_event, level, message) => {
    if (level >= 3) consoleErrors.push(message);
  });

  const report = [];
  const runAxe = () =>
    win.webContents.executeJavaScript(
      `axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } })`,
    );

  for (const theme of ['dark', 'light']) {
    await win.loadURL(server.url);
    await win.webContents.executeJavaScript(
      `localStorage.setItem('forge:progress:v1', ${JSON.stringify(JSON.stringify({ state: seedState(theme), version: 1 }))})`,
    );
    for (const [route, label] of ROUTES) {
      await win.loadURL(server.url.replace(/\/$/, '') + route);
      await new Promise((resolve) => setTimeout(resolve, 1200));
      try {
        await win.webContents.executeJavaScript(axeSource);
      } catch (error) {
        report.push({ url: route, label: `${label} (${theme})`, error: String(error) });
        continue;
      }
      const results = await runAxe();
      report.push({ label: `${label} (${theme})`, ...collect(results, route) });
    }

    // Dialog scan: open Settings from the dashboard.
    await win.loadURL(server.url);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await win.webContents.executeJavaScript(
      `document.querySelector('button[aria-label="Open settings"]')?.click()`,
    );
    await new Promise((resolve) => setTimeout(resolve, 500));
    await win.webContents.executeJavaScript(axeSource);
    const dialogResults = await runAxe();
    report.push({ label: `Settings dialog (${theme})`, ...collect(dialogResults, '/ (settings dialog)') });
  }

  // Onboarding scan with no profile.
  await win.webContents.executeJavaScript(`localStorage.clear()`);
  await win.loadURL(server.url);
  await new Promise((resolve) => setTimeout(resolve, 1200));
  await win.webContents.executeJavaScript(axeSource);
  const onboardingResults = await runAxe();
  report.push({ label: 'Onboarding', ...collect(onboardingResults, '/ (onboarding)') });

  const total = report.reduce((sum, item) => sum + (item.violationCount ?? 0), 0);
  console.log(JSON.stringify({ totalViolations: total, consoleErrors, report }, null, 2));

  server.close();
  fs.rmSync(userData, { recursive: true, force: true });
  app.exit(total === 0 ? 0 : 1);
});
