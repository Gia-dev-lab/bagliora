/**
 * Bagliora — Metodo in 4 tappe (Desktop pinned scrollytelling / Mobile swipe)
 */

import { METHOD_STEPS } from './data.js';

const SVGS = [
  `<svg class="method-svg" viewBox="0 0 220 140" aria-hidden="true">
     <circle cx="110" cy="70" r="46" />
     <line x1="25" y1="70" x2="195" y2="70" />
     <circle cx="110" cy="70" r="10" />
   </svg>`,
  `<svg class="method-svg" viewBox="0 0 220 140" aria-hidden="true">
     <path d="M40 105 L180 105 M110 25 L110 105 M65 55 L155 55" />
     <circle cx="65" cy="80" r="16" />
     <circle cx="155" cy="80" r="16" />
   </svg>`,
  `<svg class="method-svg" viewBox="0 0 220 140" aria-hidden="true">
     <path d="M30 95 Q75 25 110 70 T190 45" />
     <path d="M30 112 Q85 45 120 85 T190 62" />
   </svg>`,
  `<svg class="method-svg" viewBox="0 0 220 140" aria-hidden="true">
     <rect x="45" y="25" width="130" height="90" stroke="var(--accent-on-dark)" fill="none" stroke-width="1.5" />
     <line x1="65" y1="52" x2="155" y2="52" />
     <line x1="65" y1="74" x2="135" y2="74" />
     <line x1="65" y1="96" x2="115" y2="96" />
   </svg>`,
];

export function initMethod() {
  const root = document.getElementById('method-app');
  if (!root) return;

  root.innerHTML = `
    <div class="method-desktop-grid">
      <aside class="method-sticky-visual" id="method-visual-box" aria-live="polite">
        <span class="font-mono-tech" style="color:var(--accent-on-dark);" id="method-visual-step">Tappa 01 / 04</span>
        <div class="method-photo-frame">
          <img id="method-visual-img" src="${METHOD_STEPS[0].photoUrl}" alt="${METHOD_STEPS[0].photoAlt}" width="800" height="533" loading="lazy" decoding="async" />
        </div>
        <div id="method-svg-slot" style="margin-block:1rem; display:none;">${SVGS[0]}</div>
        <h3 class="font-display" id="method-visual-title" style="font-size:var(--text-xl); margin:0;">${METHOD_STEPS[0].title}</h3>
      </aside>

      <div class="method-steps-track" role="region" aria-label="Le 4 tappe del metodo Bagliora">
        ${METHOD_STEPS.map(
          (m, idx) => `
          <article class="method-step-card${idx === 0 ? ' is-active' : ''}" data-method-idx="${idx}">
            <div class="method-mobile-photo">
              <img src="${m.photoUrl}" alt="${m.photoAlt}" width="800" height="533" loading="lazy" decoding="async" />
            </div>
            <span class="font-mono-tech" style="color:var(--accent-on-dark);">Tappa ${m.step}</span>
            <h3 class="font-display" style="font-size:var(--text-xl); margin:0.35rem 0 0.25rem;">${m.title}</h3>
            <p class="font-mono-tech" style="margin:0 0 0.75rem; color:color-mix(in oklch, var(--crema) 70%, transparent);">${m.subtitle}</p>
            <p style="margin:0; font-size:var(--text-base); color:color-mix(in oklch, var(--crema) 88%, transparent); max-width:44ch;">${m.body}</p>
          </article>`
        ).join('')}
      </div>
    </div>
  `;

  const cards = Array.from(root.querySelectorAll('.method-step-card'));
  const stepLabel = root.querySelector('#method-visual-step');
  const titleLabel = root.querySelector('#method-visual-title');
  const imgEl = root.querySelector('#method-visual-img');

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const idx = Number(entry.target.dataset.methodIdx);
        cards.forEach((c, i) => c.classList.toggle('is-active', i === idx));
        if (stepLabel) stepLabel.textContent = `Tappa ${METHOD_STEPS[idx].step} / 04`;
        if (titleLabel) titleLabel.textContent = METHOD_STEPS[idx].title;
        if (imgEl && METHOD_STEPS[idx].photoUrl) {
          imgEl.src = METHOD_STEPS[idx].photoUrl;
          imgEl.alt = METHOD_STEPS[idx].photoAlt;
        }
      });
    },
    { rootMargin: '-15% 0px -65% 0px', threshold: 0.1 }
  );

  cards.forEach((c) => io.observe(c));
}
