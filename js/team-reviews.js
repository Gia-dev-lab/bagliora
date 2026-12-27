/**
 * Bagliora — Team, Voci dalla Poltrona (Recensioni) & Footer interattivo
 */

import { TEAM, REVIEWS, SALON } from './data.js';
import { prefersReducedMotion } from './core.js';

export function initTeam() {
  const root = document.getElementById('team-app');
  if (!root) return;

  root.innerHTML = `
    <div class="team-grid">
      ${TEAM.map(
        (m, idx) => `
        <article class="team-card${idx % 2 === 1 ? ' team-card--offset' : ''}">
          <div class="team-photo has-photo" data-photo="team-${m.id}">
            <img
              class="photo-media"
              src="${m.photoUrl}"
              alt="${m.photoAlt}"
              width="${m.photoWidth || 800}"
              height="${m.photoHeight || 1000}"
              loading="lazy"
              decoding="async"
              style="object-position:${m.photoPosition || '50% 25%'};"
            />
            <span class="photo-tag">${m.photoLabel}</span>
            <span class="photo-caption">${m.role}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:baseline; gap:1rem;">
            <h3 class="font-display" style="font-size:var(--text-xl); margin:0;">${m.name}</h3>
            <span class="font-mono-tech" style="color:var(--accent-deep);">${m.experience}</span>
          </div>
          <p class="font-mono-tech" style="margin:0; color:var(--ink-muted);">${m.specialty}</p>
          <p style="margin:0; color:var(--ink); max-width:44ch;">${m.note}</p>
          <div>
            <a href="./prenota.html?stylist=${m.id}" class="btn-editorial" style="padding:0.55rem 1rem;">
              <span>Prenota con ${m.name}</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </article>`
      ).join('')}
    </div>
  `;
}

export function initReviews() {
  const root = document.getElementById('reviews-app');
  if (!root) return;

  root.innerHTML = `
    <div class="reviews-masonry">
      ${REVIEWS.map(
        (r) => `
        <article class="swatch-review">
          <div class="swatch-review-cap" style="background:${r.swatch};">
            <span class="font-mono-tech" style="background:rgba(27,18,16,0.72); padding:0.15rem 0.45rem;">${r.levelCode}</span>
            <span class="font-mono-tech" style="background:rgba(27,18,16,0.72); padding:0.15rem 0.45rem;">${r.serviceName}</span>
          </div>
          <div class="swatch-review-body">
            <p style="margin:0; font-size:var(--text-sm); line-height:1.55;">“${r.quote}”</p>
            <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--hairline); padding-top:0.75rem;">
              <strong style="font-family:var(--font-display); font-size:1.25rem; font-weight:400;">${r.author}</strong>
              <a href="./prenota.html?service=${r.serviceId}" class="font-mono-tech" style="color:var(--accent-deep); text-decoration:none;">Provalo →</a>
            </div>
          </div>
        </article>`
      ).join('')}
    </div>
  `;
}

export function initInteractiveFooter() {
  const word = document.getElementById('footer-giant-word');
  if (!word || prefersReducedMotion()) return;

  const chars = word.textContent.trim().split('');
  word.innerHTML = chars.map((ch) => `<span>${ch}</span>`).join('');
  const spans = Array.from(word.querySelectorAll('span'));

  word.addEventListener('pointermove', (e) => {
    const rect = word.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    spans.forEach((sp) => {
      const sRect = sp.getBoundingClientRect();
      const center = sRect.left - rect.left + sRect.width / 2;
      const dist = Math.abs(relX - center);
      const influence = Math.max(0, 1 - dist / 180);
      sp.style.transform = `translateY(${(-influence * 14).toFixed(1)}px)`;
      sp.style.color = influence > 0.35 ? 'var(--accent-on-dark)' : 'var(--crema)';
    });
  });

  word.addEventListener('pointerleave', () => {
    spans.forEach((sp) => {
      sp.style.transform = 'translateY(0)';
      sp.style.color = 'var(--crema)';
    });
  });

  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const hoursList = document.getElementById('salon-hours-list');
  if (hoursList) {
    hoursList.innerHTML = SALON.hours
      .map(
        (h) => `
        <div style="display:flex; justify-content:space-between; padding-block:0.6rem; border-bottom:1px solid var(--hairline);">
          <span class="font-mono-tech">${h.day}</span>
          <span>${h.time}</span>
        </div>`
      )
      .join('');
  }
}
