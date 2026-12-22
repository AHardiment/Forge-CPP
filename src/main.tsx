import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './styles/index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// Desktop (Electron) window: the app draws its own top bar under the native window buttons.
if (typeof navigator !== 'undefined' && navigator.userAgent.includes('Electron')) {
  document.documentElement.classList.add('is-desktop');
  if (navigator.userAgent.includes('Mac')) document.documentElement.classList.add('is-mac');
}

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element #root was not found.');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
