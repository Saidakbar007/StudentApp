import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

registerSW({ immediate: true });

// Pauses every infinite CSS animation (bear breathing, decorative floats) while the tab is in the
// background — see the html[data-tab-hidden] rule in index.css.
const syncTabHidden = () => {
  document.documentElement.dataset.tabHidden = document.hidden ? 'true' : 'false';
};
syncTabHidden();
document.addEventListener('visibilitychange', syncTabHidden);

// registerType: 'autoUpdate' activates a new service worker in the background without asking, but
// an already-open tab keeps running its OLD in-memory JS until it reloads — so a deployed bugfix
// can silently fail to reach a student who already has the PWA open. Reload once, automatically,
// the moment the new worker actually takes control.
if ('serviceWorker' in navigator) {
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
