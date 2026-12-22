import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Download, ExternalLink, Info, RefreshCw, RotateCcw, ShieldAlert, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { Input, Select, Switch } from '@/components/ui/inputs';
import { useForgeStore } from '@/stores/forgeStore';
import { useUiStore } from '@/stores/uiStore';
import { EDITOR_THEMES, type EditorThemeId } from '@/lib/monaco';
import { CompilerSettingsStatus } from '@/components/feedback/CompilerReadiness';
import { APP_NAME, APP_REPO_URL, APP_STAGE, APP_VERSION } from '@/lib/appInfo';
import { backupFileName, parseBackup, serialiseBackup } from '@/services/persistence/transfer';
import { checkForUpdates, type UpdateCheckResult } from '@/services/updates/updateCheck';
import type { CppStandard, ProgressState, ThemeMode } from '@/types';

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-mist-100">{label}</p>
        {hint ? <p className="mt-0.5 text-xs leading-5 text-mist-500">{hint}</p> : null}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const profile = useForgeStore((s) => s.profile);
  const settings = useForgeStore((s) => s.settings);
  const updateSettings = useForgeStore((s) => s.updateSettings);
  const updateProfile = useForgeStore((s) => s.updateProfile);
  const resetAll = useForgeStore((s) => s.resetAll);
  const replaceState = useForgeStore((s) => s.replaceState);
  const [name, setName] = useState(profile?.displayName ?? '');
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<ProgressState | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateResult, setUpdateResult] = useState<UpdateCheckResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    setUpdateResult(null);
    try {
      setUpdateResult(await checkForUpdates());
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleExport = () => {
    const json = serialiseBackup(useForgeStore.getState());
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = backupFileName();
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleFilePicked = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setImportError(null);
    let text: string;
    try {
      text = await file.text();
    } catch {
      setImportError('Could not read that file.');
      return;
    }
    const result = parseBackup(text);
    if (!result.ok) {
      setImportError(result.error);
      return;
    }
    setPendingImport(result.snapshot);
  };

  const confirmImport = () => {
    if (!pendingImport) return;
    const importedName = pendingImport.profile?.displayName ?? 'Learner';
    replaceState(pendingImport);
    setPendingImport(null);
    onClose();
    useUiStore.getState().notify({
      kind: 'info',
      title: 'Progress imported',
      description: `Loaded the backup for ${importedName}.`,
    });
  };

  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setName(profile?.displayName ?? '');
      setConfirmReset(false);
      setImportError(null);
      setPendingImport(null);
      setCheckingUpdate(false);
      setUpdateResult(null);
    }
  }

  return (
    <>
    <Modal open={open} onClose={onClose} title="Settings" size="lg">
      <div className="divide-y divide-white/[0.06]">
        <section className="pb-3">
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">Appearance</h3>
          <Row label="Theme" hint="Dark is the default. Light mode brightens the whole workspace; the code editor switches to its light theme (Forge Light).">
            <Select
              aria-label="Theme"
              className="w-40"
              value={settings.theme}
              onChange={(event) => updateSettings({ theme: event.target.value as ThemeMode })}
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </Select>
          </Row>
        </section>

        <section className="py-3">
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">Profile</h3>
          <label className="block text-sm font-medium text-mist-100" htmlFor="settings-name">
            Display name
          </label>
          <div className="mt-1.5 flex gap-2">
            <Input
              id="settings-name"
              value={name}
              maxLength={32}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
            />
            <Button
              variant="secondary"
              disabled={!name.trim() || name.trim() === profile?.displayName}
              onClick={() => updateProfile({ displayName: name.trim() })}
            >
              Save
            </Button>
          </div>
          <p className="mt-2 text-xs text-mist-500">
            Local mode: your profile and progress live in this browser only. No account, no server.
          </p>
        </section>

        <section className="py-3">
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">Coding environment</h3>
          <Row label="Editor font size" hint="12–20 px">
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="icon-sm"
                aria-label="Decrease font size"
                onClick={() => updateSettings({ editorFontSize: Math.max(12, settings.editorFontSize - 1) })}
              >
                −
              </Button>
              <span className="w-9 text-center font-mono text-sm tabular-nums text-mist-100">
                {settings.editorFontSize}
              </span>
              <Button
                variant="secondary"
                size="icon-sm"
                aria-label="Increase font size"
                onClick={() => updateSettings({ editorFontSize: Math.min(20, settings.editorFontSize + 1) })}
              >
                +
              </Button>
            </div>
          </Row>
          <Row label="Editor theme">
            <Select
              aria-label="Editor theme"
              className="w-40"
              value={settings.editorTheme}
              onChange={(event) => updateSettings({ editorTheme: event.target.value as EditorThemeId })}
            >
              {EDITOR_THEMES.map((theme) => (
                <option key={theme.id} value={theme.id}>
                  {theme.label}
                </option>
              ))}
            </Select>
          </Row>
          <Row label="Default C++ standard" hint="Used for new code. Both C++17 and C++20 compile on the runner.">
            <Select
              aria-label="Default C++ standard"
              className="w-40"
              value={settings.defaultStandard}
              onChange={(event) => updateSettings({ defaultStandard: event.target.value as CppStandard })}
            >
              <option value="cpp20">C++20 (default)</option>
              <option value="cpp17">C++17</option>
            </Select>
          </Row>
          <Row label="Reduce motion" hint="Also follows your system preference.">
            <Switch
              label="Reduce motion"
              checked={settings.reduceMotion}
              onChange={(value) => updateSettings({ reduceMotion: value })}
            />
          </Row>
        </section>

        <section className="py-3">
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">C++ runner</h3>
          {open ? <CompilerSettingsStatus /> : null}
        </section>

        <section className="pt-3">
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">Data</h3>
          <div className="mb-4 rounded-xl border border-white/[0.07] bg-ink-900/50 p-3.5">
            <p className="text-sm font-medium text-mist-100">Backup</p>
            <p className="mt-0.5 text-xs leading-5 text-mist-500">
              Save all progress to a JSON file, or load a saved file back. Importing replaces everything in this
              browser.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={handleExport}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export progress
              </Button>
              <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Import progress
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                aria-label="Import progress backup file"
                tabIndex={-1}
                onChange={handleFilePicked}
              />
            </div>
            {importError ? (
              <p role="alert" className="mt-2 text-xs leading-5 text-rose-300">
                {importError}
              </p>
            ) : null}
          </div>
          {confirmReset ? (
            <div className="rounded-xl border border-rose-400/30 bg-rose-400/[0.06] p-3.5">
              <p className="flex items-center gap-2 text-sm font-semibold text-rose-200">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                Reset everything?
              </p>
              <p className="mt-1 text-xs leading-5 text-mist-400">
                This deletes your XP, streak, lesson progress, submissions, flashcard schedule and custom cards from
                this browser. It cannot be undone.
              </p>
              <div className="mt-3 flex gap-2">
                <Button variant="danger" size="sm" onClick={() => resetAll()}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Yes, reset all progress
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setConfirmReset(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs leading-5 text-mist-500">
                <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-lime-400" aria-hidden="true" />
                Progress saves automatically after every action.
              </p>
              <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset progress
              </Button>
            </div>
          )}
        </section>

        <section className="pt-3">
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">About</h3>
          <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-3.5">
            <p className="flex items-center gap-2 text-sm font-medium text-mist-100">
              <Info className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              {APP_NAME} {APP_VERSION}
              <span className="rounded-md border border-amber-400/25 bg-amber-400/[0.08] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-300">
                {APP_STAGE}
              </span>
            </p>
            <p className="mt-1.5 text-xs leading-5 text-mist-400">
              This is an early beta. Features and saved progress formats may change before version 1.0. Back up your
              progress before you update, and report bugs on GitHub.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <a
                href={`${APP_REPO_URL}/issues`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-cyan-300 underline underline-offset-2"
              >
                Report a bug
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <Link
                to="/accessibility"
                onClick={onClose}
                className="text-cyan-300 underline underline-offset-2"
              >
                Accessibility statement
              </Link>
              <span className="text-mist-500">MIT License</span>
            </div>
            <div className="mt-3 border-t border-white/[0.07] pt-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-mist-100">Updates</p>
                  <p className="mt-0.5 text-xs leading-5 text-mist-500">
                    FORGE checks GitHub for a newer version when it starts and when you press the button. No personal
                    data is sent.
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={handleCheckUpdate} disabled={checkingUpdate}>
                  <RefreshCw className={checkingUpdate ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} aria-hidden="true" />
                  {checkingUpdate ? 'Checking…' : 'Check for updates'}
                </Button>
              </div>
              {updateResult ? (
                <div className="mt-2 text-xs leading-5" role="status">
                  {updateResult.status === 'available' ? (
                    <p className="text-mist-200">
                      <span className="font-medium text-mist-50">FORGE {updateResult.release.version} is available.</span>{' '}
                      <a
                        href={updateResult.download.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-cyan-300 underline underline-offset-2"
                      >
                        {updateResult.download.label}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>{' '}
                      <a
                        href={updateResult.release.htmlUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-cyan-300 underline underline-offset-2"
                      >
                        Release notes
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </p>
                  ) : updateResult.status === 'current' ? (
                    <p className="text-mist-300">You have the latest version ({APP_VERSION}).</p>
                  ) : (
                    <p className="text-rose-300" role="alert">
                      {updateResult.message}
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </div>
      </Modal>
      <Modal open={pendingImport !== null} onClose={() => setPendingImport(null)} title="Import progress?" size="sm">
        <p className="text-sm leading-6 text-mist-300">
          This replaces all current progress in this browser, including XP, streak, lessons and saved code.
          {pendingImport?.profile ? (
            <>
              {' '}
              The backup belongs to <span className="font-medium text-mist-100">{pendingImport.profile.displayName}</span>.
            </>
          ) : null}
        </p>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setPendingImport(null)}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={confirmImport}>
            Import progress
          </Button>
        </div>
      </Modal>
    </>
  );
}
