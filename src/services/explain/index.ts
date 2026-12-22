import type { ExplainInput, ExplainResult } from '@/types';

/** Ask the local `/api/explain` endpoint to explain a code selection. */
export async function requestExplain(input: ExplainInput): Promise<ExplainResult> {
  try {
    const response = await fetch('/api/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!response.ok) {
      return {
        ok: false,
        code: 'network_error',
        error: `The explain service returned HTTP ${response.status}. Start the app with "npm run dev" and try again.`,
      };
    }
    return (await response.json()) as ExplainResult;
  } catch {
    return {
      ok: false,
      code: 'network_error',
      error:
        'The explain service is unreachable. Start the app with "npm run dev" (or "npm run preview" after a build) and try again.',
    };
  }
}
