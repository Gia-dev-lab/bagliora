/**
 * Bagliora — Servizi come carta del menu tipografica con anteprima animata
 */

import { SERVICES } from './data.js';

export function initServicesMenu() {
  const root = document.getElementById('services-app');
  if (!root) return;

  let activeId = SERVICES[0].id;

  const renderPreview = (svc) => {
    const panel = root.querySelector('#service-preview-panel');
    if (!panel) return;
    panel.classList.remove('is-animating');
    void panel.offsetWidth; // trigger CSS sheen animation
    panel.classList.add('is-animating');

    panel.innerHTML = `
      <div class="service-preview-swatch" style="background:${svc.swatch}">
        ${
          svc.previewImg
            ? `<img class="service-preview-img" src="${svc.previewImg}" alt="${svc.previewAlt || svc.name}" width="800" height="533" loading="lazy" decoding="async" />`
            : ''
        }
        <span class="photo-tag" style="position:absolute; bottom:0.75rem; left:0.75rem; right:0.75rem; width:fit-content; z-index:2;">${svc.code} · ${svc.techTag}</span>
      </div>
      <div>
        <h3 class="font-display" style="font-size:var(--text-xl); margin:0 0 0.4rem; line-height:1.05;">${svc.name}</h3>
        <p style="margin:0; font-size:var(--text-sm); color:var(--ink-muted);">${svc.summary}</p>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--hairline); padding-top:0.85rem;">
        <span class="font-mono-tech">Durata ~ ${svc.durationMin} min</span>
        <strong style="font-family:var(--font-display); font-size:1.5rem;">da € ${svc.priceFrom}</strong>
      </div>
      <a href="./prenota.html?service=${svc.id}" class="btn-editorial btn-editorial--primary" style="justify-content:center;">
        <span>Prenota questo servizio</span>
        <span aria-hidden="true">→</span>
      </a>
    `;
  };

  root.innerHTML = `
    <div class="services-layout">
      <div role="list" aria-label="Menu servizi Bagliora">
        ${SERVICES.map(
          (s) => `
          <div class="service-row${s.id === activeId ? ' is-active' : ''}" role="listitem" tabindex="0" data-svc-id="${s.id}">
            <span class="font-mono-tech" style="color:var(--ink-muted);">${s.code}</span>
            <div>
              <h3 class="service-name">${s.name}</h3>
              <span class="font-mono-tech" style="color:var(--accent-deep);">${s.techTag} · ${s.durationMin} min</span>
            </div>
            <div style="text-align:right;">
              <span class="font-mono-tech" style="color:var(--ink-muted);">da</span>
              <strong style="font-family:var(--font-display); font-size:1.5rem; margin-left:0.25rem;">€ ${s.priceFrom}</strong>
            </div>
          </div>`
        ).join('')}
      </div>

      <aside id="service-preview-panel" class="service-preview-panel" aria-live="polite"></aside>
    </div>
  `;

  renderPreview(SERVICES[0]);

  root.querySelectorAll('.service-row').forEach((row) => {
    const activate = () => {
      activeId = row.dataset.svcId;
      root.querySelectorAll('.service-row').forEach((r) =>
        r.classList.toggle('is-active', r.dataset.svcId === activeId)
      );
      const svc = SERVICES.find((s) => s.id === activeId);
      if (svc) renderPreview(svc);
    };

    row.addEventListener('mouseenter', activate);
    row.addEventListener('focus', activate);
    row.addEventListener('click', activate);
  });
}
