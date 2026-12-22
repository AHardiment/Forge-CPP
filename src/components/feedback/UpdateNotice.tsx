import { useEffect, useState } from 'react';
import { ArrowUpCircle, ExternalLink, X } from 'lucide-react';
import { APP_VERSION } from '@/lib/appInfo';
import { buttonVariants } from '@/components/ui/button';
import { checkForUpdates, type UpdateCheckResult } from '@/services/updates/updateCheck';
import { cn } from '@/lib/utils';

const DISMISS_KEY = 'forge:update-dismissed:v1';

/**
 * Startup update notice. It asks the local server once for the newest GitHub
 * release and shows a banner only when that release is newer than this build.
 * A dismissed release stays hidden until the next release is published.
 */
export function UpdateNotice() {
  const [result, setResult] = useState<UpdateCheckResult | null>(null);
  const [dismissedTag, setDismissedTag] = useState<string>(() => {
    try {
      return window.localStorage.getItem(DISMISS_KEY) ?? '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    let active = true;
    checkForUpdates()
      .then((outcome) => {
        if (active) setResult(outcome);
      })
      .catch(() => {
        // Startup checks fail silently. The user can check again from Settings.
      });
    return () => {
      active = false;
    };
  }, []);

  if (result?.status !== 'available') return null;
  if (dismissedTag === result.release.tag) return null;

  const { release, download } = result;
  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, release.tag);
    } catch {
      // Storage can be full or blocked; the notice still closes for this session.
    }
    setDismissedTag(release.tag);
  };

  return (
    <div
      role="status"
      className="mb-6 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-cyan-400/25 bg-cyan-400/[0.07] p-4"
    >
      <div className="flex min-w-0 items-start gap-3">
        <ArrowUpCircle className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-mist-50">
            FORGE {release.version} is available. You have {APP_VERSION}.
          </p>
          <p className="mt-1 text-xs leading-5 text-mist-300">
            Download the new version from GitHub and install it over this one. Your progress stays in this browser.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <a
              href={download.url}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: 'primary', size: 'sm' }), 'no-underline')}
            >
              {download.label}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            {download.assetName ? (
              <a
                href={release.htmlUrl}
                target="_blank"
                rel="noreferrer"
                className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }), 'no-underline')}
              >
                Release notes
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label={`Dismiss notice for FORGE ${release.version}`}
        className={cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'shrink-0')}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
