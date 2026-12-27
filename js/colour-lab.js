/**
 * Bagliora — Colour Lab interattivo (3 passi + scheda tecnica + AR locale opzionale)
 */

import { HAIR_LEVELS, SERVICES } from './data.js';

const DESIRED_TONES = [
  {
    id: 'miele-freddo',
    name: 'Miele Sabbiato',
    swatch: '#CBB195',
    targetLevel: 8,
    serviceId: 'bagliora-balayage',
    note: 'Riflesso sabbia-miele pulito, zero giallo paglia.',
  },
  {
    id: 'rame-terracotta',
    name: 'Rame Terracotta',
    swatch: '#C4693A',
    targetLevel: 7,
    serviceId: 'rame-editoriale',
    note: 'Rame speziato calibrato su sottotono caldo o neutro.',
  },
  {
    id: 'espresso-cacao',
    name: 'Espresso 3D',
    swatch: '#493126',
    targetLevel: 5,
    serviceId: 'castano-tridimensionale',
    note: 'Profondità caffè con micro-luce nocciola interna.',
  },
  {
    id: 'vaniglia-luce',
    name: 'Vaniglia Chiara',
    swatch: '#EAD3AC',
    targetLevel: 9,
    serviceId: 'bagliora-balayage',
    note: 'Biondo luminoso a manutenzione morbida.',
  },
  {
    id: 'gloss-neutro',
    name: 'Gloss Lucidante',
    swatch: '#9D734E',
    targetLevel: 6,
    serviceId: 'gloss-acido',
    note: 'Bagno di luce a pH acido per spegnere riflessi sgraditi.',
  },
];

const HISTORIES = [
  { id: 'vergine', label: 'Capello naturale (vergine)', extraMin: 0, extraPrice: 0, caution: null },
  { id: 'salone', label: 'Tinta in salone negli ultimi 12 mesi', extraMin: 20, extraPrice: 15, caution: 'Valuteremo il test ciocca sulle punte.' },
  { id: 'casa', label: 'Tinta da casa / box / hennè', extraMin: 45, extraPrice: 35, caution: 'Con pigmenti domestici o hennè il risultato richiede spesso 2 sedute graduali per salvare la fibra.' },
  { id: 'decolorato', label: 'Decolorazioni ripetute / sensibilizzato', extraMin: 30, extraPrice: 25, caution: 'Consigliamo chelazione e ricostruzione molecolare prima di toccare il colore.' },
];

export function initColourLab() {
  const root = document.getElementById('colour-lab-app');
  if (!root) return;

  let state = {
    level: 5,
    toneId: 'rame-terracotta',
    historyId: 'salone',
    arStream: null,
  };

  const updateOutput = () => {
    const startObj = HAIR_LEVELS.find((l) => l.level === state.level) || HAIR_LEVELS[4];
    const toneObj = DESIRED_TONES.find((t) => t.id === state.toneId) || DESIRED_TONES[1];
    const histObj = HISTORIES.find((h) => h.id === state.historyId) || HISTORIES[1];
    const svc = SERVICES.find((s) => s.id === toneObj.serviceId) || SERVICES[1];

    const delta = toneObj.targetLevel - state.level;
    let stepsText = '1) Diagnosi luce neutra · 2) Gloss acido mirato · 3) Piega naturale';
    let oxidantText = 'Ossidante 1.8% – 3%';
    let sessionsNote = 'Realizzabile in 1 seduta.';

    if (delta >= 4) {
      stepsText = '1) Chelazione metalli · 2) Schiaritura graduale a mano libera · 3) Tonalizzazione acida';
      oxidantText = 'Ossidante 4.5% – 6% + Protettore legami';
      sessionsNote = state.historyId === 'casa' || delta >= 5
        ? 'Salto importante: consigliamo 2 sedute a distanza di 5 settimane per non stressare la fibra.'
        : 'Realizzabile in 1 seduta lunga con ricostruzione inclusa.';
    } else if (delta >= 2) {
      stepsText = '1) Pulizia o schiaritura dolce · 2) Applicazione formula su misura · 3) Sigillatura pH acido';
      oxidantText = 'Ossidante 6% calibrato';
    }

    const estDuration = svc.durationMin + histObj.extraMin;
    const estPrice = svc.priceFrom + histObj.extraPrice;
    const hours = Math.floor(estDuration / 60);
    const mins = estDuration % 60;
    const durationLabel = mins ? `${hours}h ${mins}m` : `${hours}h`;

    const bookingParams = new URLSearchParams({
      service: svc.id,
      note: `Colour Lab: Partenza L${startObj.level} (${startObj.name}) → ${toneObj.name} · Storia: ${histObj.label}`,
    }).toString();

    const swatchEl = root.querySelector('#lab-start-swatch');
    const labelEl = root.querySelector('#lab-start-label');
    if (swatchEl) swatchEl.style.background = startObj.hex;
    if (labelEl) labelEl.textContent = `Livello ${startObj.level} · ${startObj.name}`;

    const sheetEl = root.querySelector('#lab-colour-sheet');
    if (sheetEl) {
      sheetEl.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
          <span class="font-mono-tech" style="color:var(--accent-deep);">Scheda Colore · Previsione</span>
          <span class="font-mono-tech">${svc.code}</span>
        </div>

        <h3 class="font-display" style="font-size:var(--text-xl); margin:0 0 0.5rem; line-height:1.05;">
          ${toneObj.name} su base ${startObj.level}
        </h3>
        <p style="margin:0 0 1.25rem; font-size:var(--text-sm); color:var(--ink-muted);">
          ${toneObj.note} ${histObj.caution ? histObj.caution : ''}
        </p>

        <div class="sheet-row">
          <span class="font-mono-tech">Risultato probabile</span>
          <span style="text-align:right; max-width:26ch;">${sessionsNote}</span>
        </div>
        <div class="sheet-row">
          <span class="font-mono-tech">Passaggi necessari</span>
          <span style="text-align:right; max-width:28ch;">${stepsText}</span>
        </div>
        <div class="sheet-row">
          <span class="font-mono-tech">Chimica stimata</span>
          <span>${oxidantText}</span>
        </div>
        <div class="sheet-row">
          <span class="font-mono-tech">Durata stimata</span>
          <span>~ ${durationLabel}</span>
        </div>
        <div class="sheet-row" style="border-bottom:none;">
          <span class="font-mono-tech">Investimento</span>
          <strong style="font-family:var(--font-display); font-size:1.65rem;">da € ${estPrice}</strong>
        </div>

        <div style="margin-top:1.5rem; display:flex; flex-direction:column; gap:0.75rem;">
          <a href="./prenota.html?${bookingParams}" class="btn-editorial btn-editorial--primary" style="justify-content:center;" data-magnetic>
            <span>Prenota con questa scheda</span>
            <span aria-hidden="true">→</span>
          </a>
          <span class="font-mono-tech" style="text-align:center; color:var(--ink-muted);">
            Prezzo confermato per iscritto dopo il test ciocca
          </span>
        </div>
      `;
    }
  };

  root.innerHTML = `
    <div class="lab-grid">
      <div>
        <div class="lab-step-card">
          <label for="lab-level-range" class="font-mono-tech" style="color:var(--accent-on-dark);">
            01 · Livello di partenza (Scala 1–10)
          </label>
          <input id="lab-level-range" class="lab-range" type="range" min="1" max="10" step="1" value="${state.level}" />
          <div class="lab-swatch-preview">
            <span id="lab-start-swatch" class="lab-swatch-chip" aria-hidden="true"></span>
            <div>
              <div id="lab-start-label" class="font-mono-tech"></div>
              <div style="font-size:var(--text-sm); color:color-mix(in oklch, var(--crema) 78%, transparent);">
                Guarda la tua ricrescita vicino alla finestra, non le punte.
              </div>
            </div>
          </div>
        </div>

        <div class="lab-step-card">
          <span class="font-mono-tech" style="color:var(--accent-on-dark);">02 · Tonalità desiderata</span>
          <div class="lab-tone-grid" role="group" aria-label="Scegli tonalità desiderata">
            ${DESIRED_TONES.map(
              (t) => `
              <button type="button" class="tone-btn" data-tone="${t.id}" aria-pressed="${t.id === state.toneId}">
                <span class="tone-btn-bar" style="background:${t.swatch}"></span>
                <span style="font-weight:500; font-size:var(--text-sm);">${t.name}</span>
                <span class="font-mono-tech" style="opacity:0.78;">Liv. ${t.targetLevel}</span>
              </button>`
            ).join('')}
          </div>
        </div>

        <div class="lab-step-card">
          <span class="font-mono-tech" style="color:var(--accent-on-dark);">03 · Storia del capello</span>
          <div class="history-list" role="group" aria-label="Storia del capello">
            ${HISTORIES.map(
              (h) => `
              <button type="button" class="history-btn" data-history="${h.id}" aria-pressed="${h.id === state.historyId}">
                ${h.label}
              </button>`
            ).join('')}
          </div>
        </div>

        <div class="ar-stage">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.75rem;">
            <div>
              <span class="font-mono-tech" style="color:var(--accent-on-dark);">Opzionale · Prova Riflesso AR Locale</span>
              <p style="margin:0.25rem 0 0; font-size:var(--text-sm); color:color-mix(in oklch, var(--crema) 82%, transparent);">
                Elaborazione 100% sul tuo dispositivo: nessuna immagine esce dal browser.
              </p>
            </div>
            <button type="button" class="btn-editorial" style="border-color:var(--crema); color:var(--crema);" command="show-modal" commandfor="ar-consent-dialog">
              Attiva camera locale
            </button>
          </div>
          <div id="ar-preview-container" class="ar-canvas-wrap" hidden>
            <video id="ar-video" autoplay playsinline muted></video>
            <canvas id="ar-overlay"></canvas>
          </div>
        </div>
      </div>

      <aside id="lab-colour-sheet" class="colour-sheet" aria-live="polite"></aside>
    </div>
  `;

  root.querySelector('#lab-level-range')?.addEventListener('input', (e) => {
    state.level = Number(e.target.value);
    updateOutput();
  });

  root.querySelectorAll('[data-tone]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.toneId = btn.dataset.tone;
      root.querySelectorAll('[data-tone]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.tone === state.toneId))
      );
      updateOutput();
    });
  });

  root.querySelectorAll('[data-history]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.historyId = btn.dataset.history;
      root.querySelectorAll('[data-history]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.history === state.historyId))
      );
      updateOutput();
    });
  });

  updateOutput();

  // Explicit AR camera consent dialog handling
  const arDialog = document.getElementById('ar-consent-dialog');
  if (arDialog) {
    arDialog.addEventListener('close', async () => {
      const choice = arDialog.returnValue;
      arDialog.returnValue = '';
      if (choice !== 'allow') return;

      const wrap = document.getElementById('ar-preview-container');
      const video = document.getElementById('ar-video');
      const canvas = document.getElementById('ar-overlay');
      if (!wrap || !video || !canvas) return;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        state.arStream = stream;
        video.srcObject = stream;
        wrap.hidden = false;

        const ctx = canvas.getContext('2d');
        const drawOverlay = () => {
          if (!state.arStream) return;
          canvas.width = video.videoWidth || 420;
          canvas.height = video.videoHeight || 315;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const toneObj = DESIRED_TONES.find((t) => t.id === state.toneId) || DESIRED_TONES[1];
          // Soft local tonal veil on upper hair region (100% client-side)
          const grad = ctx.createRadialGradient(
            canvas.width * 0.5,
            canvas.height * 0.28,
            canvas.width * 0.12,
            canvas.width * 0.5,
            canvas.height * 0.45,
            canvas.width * 0.55
          );
          grad.addColorStop(0, `${toneObj.swatch}66`);
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          requestAnimationFrame(drawOverlay);
        };
        video.addEventListener('loadedmetadata', drawOverlay, { once: true });
      } catch {
        wrap.hidden = false;
        wrap.innerHTML = `<p class="font-mono-tech" style="padding:1rem; color:var(--crema);">Fotocamera non disponibile o permesso negato.</p>`;
      }
    });
  }
}
