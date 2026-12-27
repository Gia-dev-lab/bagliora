/**
 * Bagliora — Slider Prima/Dopo accessibile (drag + tastiera) per i 6 casi
 */

import { CASES } from './data.js';

export function initBeforeAfter() {
  const root = document.getElementById('before-after-app');
  if (!root) return;

  let activeIndex = 0;
  let splitPos = 50;

  const render = () => {
    const item = CASES[activeIndex];
    root.innerHTML = `
      <div class="ba-tabs" role="tablist" aria-label="Casi Prima e Dopo">
        ${CASES.map(
          (c, i) => `
          <button type="button" class="ba-tab" role="tab" aria-selected="${i === activeIndex}" data-case-idx="${i}">
            0${i + 1} · ${c.title.split(' ').slice(0, 3).join(' ')}…
          </button>`
        ).join('')}
      </div>

      <div class="ba-stage" style="--ba-pos:${splitPos}%; --ba-before:${item.beforeHex}; --ba-after:${item.afterHex};">
        <div class="ba-layer ba-layer--before">
          <img
            class="ba-img"
            src="${item.photoUrl}"
            alt="Prima: ${item.title}"
            width="${item.photoWidth || 800}"
            height="${item.photoHeight || 600}"
            loading="lazy"
            decoding="async"
            style="object-position:${item.photoPosition || '50% 25%'}; filter:${item.beforeFilter || 'none'};"
          />
          <div class="ba-scrim" aria-hidden="true"></div>
          <span class="photo-tag" style="color:var(--bruno);">PRIMA · ${item.beforeLabel}</span>
          <div class="ba-copy" style="max-width:34ch;">
            <span class="font-mono-tech">${item.clientAge}</span>
            <h3 class="font-display" style="font-size:var(--text-xl); margin:0.25rem 0 0;">${item.title}</h3>
          </div>
        </div>

        <div class="ba-layer ba-layer--after" aria-hidden="true">
          <img
            class="ba-img"
            src="${item.photoUrl}"
            alt=""
            width="${item.photoWidth || 800}"
            height="${item.photoHeight || 600}"
            loading="lazy"
            decoding="async"
            style="object-position:${item.photoPosition || '50% 25%'}; filter:${item.afterFilter || 'none'};"
          />
          <div class="ba-scrim" aria-hidden="true"></div>
          <span class="photo-tag" style="color:var(--bruno); align-self:flex-end;">DOPO · ${item.afterLabel}</span>
          <div class="ba-copy" style="align-self:flex-end; text-align:right; max-width:32ch;">
            <span class="font-mono-tech">Risultato Bagliora · Luce naturale</span>
            <p class="font-display" style="font-size:var(--text-lg); font-style:italic; margin:0.25rem 0 0;">${item.finalPrice} · ${item.duration}</p>
          </div>
        </div>

        <div class="ba-divider">
          <div class="ba-handle" aria-hidden="true">↔</div>
        </div>

        <input
          type="range"
          class="ba-range-input"
          min="5"
          max="95"
          value="${splitPos}"
          aria-label="Confronta prima e dopo per ${item.title}. Usa le frecce sinistra e destra."
        />
      </div>

      <div class="ba-tech-grid">
        <div class="ba-tech-cell">
          <strong>Partenza</strong>
          <span>${item.startLevel}</span>
        </div>
        <div class="ba-tech-cell">
          <strong>Passaggi eseguiti</strong>
          <span>${item.steps}</span>
        </div>
        <div class="ba-tech-cell">
          <strong>Formula tecnica</strong>
          <span class="font-mono-tech" style="text-transform:none;">${item.formula}</span>
        </div>
        <div class="ba-tech-cell">
          <strong>Durata &amp; Prezzo finale</strong>
          <span>${item.duration} · <strong>${item.finalPrice}</strong></span>
        </div>
      </div>
    `;

    const range = root.querySelector('.ba-range-input');
    const stage = root.querySelector('.ba-stage');
    range?.addEventListener('input', (e) => {
      splitPos = Number(e.target.value);
      stage?.style.setProperty('--ba-pos', `${splitPos}%`);
    });

    root.querySelectorAll('[data-case-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeIndex = Number(btn.dataset.caseIdx);
        splitPos = 50;
        render();
      });
    });
  };

  render();
}
