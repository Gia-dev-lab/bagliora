/**
 * Bagliora — Manifesto di Ottavia
 * Le parole si illuminano progressivamente durante lo scroll.
 */

import { prefersReducedMotion } from './core.js';

export function initManifesto() {
  const container = document.getElementById('manifesto-copy');
  if (!container) return;

  const rawWords = [
    { text: 'Il', accent: false },
    { text: 'tuo', accent: false },
    { text: 'biondo', accent: true },
    { text: 'non', accent: false },
    { text: 'è', accent: false },
    { text: 'giallo', accent: true },
    { text: 'per', accent: false },
    { text: 'colpa', accent: false },
    { text: 'tua.', accent: false },
    { text: 'È', accent: false },
    { text: 'una', accent: false },
    { text: 'questione', accent: false },
    { text: 'di', accent: false },
    { text: 'sottotono,', accent: true },
    { text: 'ossidante', accent: false },
    { text: 'sbagliato', accent: false },
    { text: 'e', accent: false },
    { text: 'fretta.', accent: false },
    { text: 'Da', accent: false },
    { text: 'Bagliora', accent: true },
    { text: 'ascoltiamo', accent: false },
    { text: 'prima', accent: false },
    { text: 'la', accent: false },
    { text: 'storia', accent: false },
    { text: 'del', accent: false },
    { text: 'capello,', accent: false },
    { text: 'poi', accent: false },
    { text: 'scriviamo', accent: false },
    { text: 'la', accent: false },
    { text: 'formula', accent: true },
    { text: 'davanti', accent: false },
    { text: 'a', accent: false },
    { text: 'te.', accent: false },
  ];

  container.innerHTML = rawWords
    .map(
      (w, idx) =>
        `<span class="manifesto-word${w.accent ? ' is-accent' : ''}${prefersReducedMotion() ? ' is-lit' : ''}" data-word-idx="${idx}">${w.text}</span>`
    )
    .join(' ');

  if (prefersReducedMotion()) return;

  const words = Array.from(container.querySelectorAll('.manifesto-word'));

  const updateProgress = () => {
    const rect = container.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    // 0 when top enters 82% of viewport, 1 when bottom reaches 42%
    const start = vh * 0.85;
    const end = vh * 0.32;
    const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end + rect.height * 0.45)));
    const litCount = Math.round(progress * words.length);
    words.forEach((el, i) => {
      el.classList.toggle('is-lit', i < litCount);
    });
  };

  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
}
