/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_EXECUTION_MODE?: 'local' | 'judge0';
  readonly VITE_JUDGE0_URL?: string;
  readonly VITE_JUDGE0_KEY?: string;
  readonly VITE_JUDGE0_HOST?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
