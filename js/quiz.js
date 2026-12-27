/**
 * Bagliora — Quiz "Che capello hai?" in 5 domande con link WhatsApp precompilato
 */

import { QUIZ_QUESTIONS, SALON } from './data.js';

const PROFILES = {
  vergine: {
    title: 'Tela Vergine Pronta per Luce Naturale',
    advice: 'Hai una fibra sana e reattiva. Possiamo lavorare con ossidanti bassi (4.5%–6%) e ottenere riflessi multidimensionali senza compromettere la lucentezza.',
    suggestedService: 'bagliora-balayage',
  },
  tinto: {
    title: 'Colore Stratificato da Ri-equilibrare',
    advice: 'Il colore precedente ha saturato alcune zone. Prima di schiarire facciamo una pulizia dolce o un gloss acido per ridare trasparenza.',
    suggestedService: 'gloss-acido',
  },
  sensibilizzato: {
    title: 'Fibra Sensibilizzata: Prima Riparazione, Poi Colore',
    advice: 'Niente schiariture aggressive oggi: partiamo da chelazione dei metalli e ricostruzione molecolare, poi tonalizziamo a pH acido.',
    suggestedService: 'ricostruzione-legami',
  },
  correzione: {
    title: 'Missione Neutralizzazione Sottotono',
    advice: 'Il riflesso giallo o arancione non è colpa tua: dipende dal fondo di schiaritura. Con una diagnosi cromatica e un gloss calibrato lo spegniamo in una seduta.',
    suggestedService: 'correzione-colore',
  },
};

export function initQuiz() {
  const root = document.getElementById('quiz-app');
  if (!root) return;

  let step = 0;
  const answers = [];

  const render = () => {
    if (step >= QUIZ_QUESTIONS.length) {
      const counts = answers.reduce((acc, val) => {
        acc[val] = (acc[val] || 0) + 1;
        return acc;
      }, {});
      const profileKey = ['sensibilizzato', 'correzione', 'tinto', 'vergine'].find((k) => counts[k] > 0) || 'tinto';
      const profile = PROFILES[profileKey];

      const waText = encodeURIComponent(
        `Ciao Ottavia! Ho fatto il quiz su Bagliora. Il mio profilo è "${profile.title}". Vorrei prenotare una consulenza in San Salvario.`
      );
      const waUrl = `https://wa.me/${SALON.whatsappNumber}?text=${waText}`;

      root.innerHTML = `
        <div class="quiz-card">
          <span class="font-mono-tech" style="color:var(--accent-deep);">Risultato Quiz · Profilo Fibra</span>
          <h3 class="font-display" style="font-size:var(--text-xl); margin:0.4rem 0 0.75rem;">${profile.title}</h3>
          <p style="margin:0 0 1.5rem; color:var(--ink-muted); max-width:54ch;">${profile.advice}</p>

          <div style="display:flex; flex-wrap:wrap; gap:0.85rem; align-items:center;">
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn-editorial btn-editorial--primary">
              <span>Invia profilo su WhatsApp</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a href="./prenota.html?service=${profile.suggestedService}" class="btn-editorial">
              <span>Prenota percorso consigliato</span>
            </a>
            <button type="button" class="font-mono-tech" id="quiz-restart" style="background:none; border:none; color:var(--ink-muted); cursor:pointer; text-decoration:underline;">
              Rifai il quiz
            </button>
          </div>
        </div>
      `;

      root.querySelector('#quiz-restart')?.addEventListener('click', () => {
        step = 0;
        answers.length = 0;
        render();
      });
      return;
    }

    const q = QUIZ_QUESTIONS[step];
    const pct = Math.round(((step + 1) / QUIZ_QUESTIONS.length) * 100);

    root.innerHTML = `
      <div class="quiz-card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
          <span class="font-mono-tech" style="color:var(--accent-deep);">Domanda 0${step + 1} / 0${QUIZ_QUESTIONS.length}</span>
          ${step > 0 ? `<button type="button" id="quiz-back" class="font-mono-tech" style="background:none; border:none; cursor:pointer; color:var(--ink-muted);">← Indietro</button>` : ''}
        </div>
        <div class="quiz-progress-bar" aria-hidden="true">
          <div class="quiz-progress-fill" style="width:${pct}%"></div>
        </div>

        <h3 class="font-display" style="font-size:var(--text-xl); margin:0; line-height:1.12;">${q.question}</h3>

        <div class="quiz-options">
          ${q.options
            .map(
              (opt, idx) => `
            <button type="button" class="quiz-option-btn" data-opt-idx="${idx}">
              <span>${opt.label}</span>
              <span class="font-mono-tech" aria-hidden="true">→</span>
            </button>`
            )
            .join('')}
        </div>
      </div>
    `;

    root.querySelector('#quiz-back')?.addEventListener('click', () => {
      if (step > 0) {
        step -= 1;
        answers.pop();
        render();
      }
    });

    root.querySelectorAll('[data-opt-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.optIdx);
        answers.push(q.options[idx].score);
        step += 1;
        render();
      });
    });
  };

  render();
}
