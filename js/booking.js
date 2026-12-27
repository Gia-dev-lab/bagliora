/**
 * Bagliora — Prenotazione in 3 passi (servizio, collaboratrice, giorno/ora)
 * Calcolo durata automatico, slot simulati, predisposizione Cal.com / Google Calendar e invio WhatsApp/mailto.
 */

import { SERVICES, TEAM, SALON } from './data.js';
import { initCore } from './core.js';

const SIMULATED_SLOTS = ['09:30', '10:30', '11:45', '14:00', '15:30', '16:45', '17:30'];

function formatEndTime(startHHMM, durationMin) {
  const [h, m] = startHHMM.split(':').map(Number);
  const total = h * 60 + m + durationMin;
  const endH = String(Math.floor(total / 60) % 24).padStart(2, '0');
  const endM = String(total % 60).padStart(2, '0');
  return `${endH}:${endM}`;
}

function getNextOpenDays(count = 6) {
  const days = [];
  const d = new Date();
  while (days.length < count) {
    d.setDate(d.getDate() + 1);
    const dow = d.getDay(); // 0 Sun, 1 Mon closed
    if (dow === 0 || dow === 1) continue;
    days.push({
      iso: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' }),
    });
  }
  return days;
}

function initBooking() {
  const root = document.getElementById('booking-app');
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const preService = params.get('service');
  const preStylist = params.get('stylist');
  const preNote = params.get('note') || '';

  const openDays = getNextOpenDays(6);

  const state = {
    serviceId: SERVICES.some((s) => s.id === preService) ? preService : SERVICES[0].id,
    stylistId: TEAM.some((t) => t.id === preStylist) ? preStylist : 'any',
    dateIso: openDays[0].iso,
    time: SIMULATED_SLOTS[1],
    clientName: '',
    clientPhone: '',
    notes: preNote,
  };

  const renderSummary = () => {
    const svc = SERVICES.find((s) => s.id === state.serviceId) || SERVICES[0];
    const stylist = state.stylistId === 'any'
      ? { name: 'Prima disponibile' }
      : TEAM.find((t) => t.id === state.stylistId) || { name: 'Ottavia' };
    const dayObj = openDays.find((d) => d.iso === state.dateIso) || openDays[0];
    const endTime = formatEndTime(state.time, svc.durationMin);

    const summaryEl = root.querySelector('#booking-summary');
    if (!summaryEl) return;

    const msg = `Ciao Ottavia! Vorrei prenotare da Bagliora:\n• Servizio: ${svc.name} (da € ${svc.priceFrom})\n• Con: ${stylist.name}\n• Data e ora: ${dayObj.label} alle ${state.time} (fine stimata ${endTime})\n• Nome: ${state.clientName || 'Da confermare'}\n• Note: ${state.notes || 'Nessuna'}`;
    const waHref = `https://wa.me/${SALON.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    const mailHref = `mailto:${SALON.email}?subject=${encodeURIComponent(`Richiesta appuntamento Bagliora — ${svc.name}`)}&body=${encodeURIComponent(msg)}`;

    summaryEl.innerHTML = `
      <span class="font-mono-tech" style="color:var(--accent-deep);">Riepilogo Appuntamento</span>
      <h2 class="font-display" style="font-size:var(--text-xl); margin:0.35rem 0 1rem; line-height:1.08;">${svc.name}</h2>
      <div class="sheet-row"><span class="font-mono-tech">Collaboratrice</span><span>${stylist.name}</span></div>
      <div class="sheet-row"><span class="font-mono-tech">Giorno &amp; Ora</span><span>${dayObj.label} · ${state.time} – ${endTime}</span></div>
      <div class="sheet-row"><span class="font-mono-tech">Durata calcolata</span><span>${svc.durationMin} min</span></div>
      <div class="sheet-row" style="border-bottom:none;"><span class="font-mono-tech">Tariffa</span><strong style="font-family:var(--font-display); font-size:1.6rem;">da € ${svc.priceFrom}</strong></div>

      <div style="margin-top:1.25rem; display:flex; flex-direction:column; gap:0.7rem;">
        <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn-editorial btn-editorial--primary" style="justify-content:center;">
          <span>Invia richiesta su WhatsApp</span>
          <span aria-hidden="true">↗</span>
        </a>
        <a href="${mailHref}" class="btn-editorial" style="justify-content:center;">
          <span>Invia via Email</span>
        </a>
        <p class="font-mono-tech" style="margin:0.25rem 0 0; color:var(--ink-muted); font-size:0.7rem;">
          Slot simulati in attesa di sincronizzazione Cal.com / Google Calendar. Conferma scritta entro 2h lavorative.
        </p>
      </div>
    `;
  };

  root.innerHTML = `
    <div class="booking-grid">
      <div>
        <!-- Step 1: Servizio -->
        <div class="booking-step">
          <label for="bk-service" class="font-mono-tech" style="color:var(--accent-deep);">01 · Scegli il servizio</label>
          <select id="bk-service" style="width:100%; margin-top:0.6rem; padding:0.85rem; font-family:var(--font-sans); font-size:var(--text-base); background:var(--bg); border:1px solid var(--hairline); color:var(--ink);">
            ${SERVICES.map(
              (s) => `<option value="${s.id}" ${s.id === state.serviceId ? 'selected' : ''}>${s.name} — ${s.durationMin} min · da € ${s.priceFrom}</option>`
            ).join('')}
          </select>
        </div>

        <!-- Step 2: Collaboratrice -->
        <div class="booking-step">
          <span class="font-mono-tech" style="color:var(--accent-deep);">02 · Con chi vuoi lavorare</span>
          <div class="history-list" role="group" aria-label="Seleziona collaboratrice">
            <button type="button" class="slot-btn" data-stylist="any" aria-pressed="${state.stylistId === 'any'}">Prima disponibile</button>
            ${TEAM.map(
              (t) => `<button type="button" class="slot-btn" data-stylist="${t.id}" aria-pressed="${state.stylistId === t.id}">${t.name} (${t.role.split('&')[0].trim()})</button>`
            ).join('')}
          </div>
        </div>

        <!-- Step 3: Giorno e Ora -->
        <div class="booking-step">
          <span class="font-mono-tech" style="color:var(--accent-deep);">03 · Giorno &amp; Orario (Martedì–Sabato)</span>
          <div class="slot-grid" role="group" aria-label="Seleziona giorno">
            ${openDays
              .map(
                (d) => `<button type="button" class="slot-btn" data-date="${d.iso}" aria-pressed="${d.iso === state.dateIso}">${d.label}</button>`
              )
              .join('')}
          </div>
          <div class="slot-grid" style="margin-top:1rem;" role="group" aria-label="Seleziona orario">
            ${SIMULATED_SLOTS.map(
              (slot) => `<button type="button" class="slot-btn" data-time="${slot}" aria-pressed="${slot === state.time}">${slot}</button>`
            ).join('')}
          </div>
        </div>

        <!-- Dati contatto -->
        <div class="booking-step">
          <span class="font-mono-tech" style="color:var(--accent-deep);">I tuoi dati &amp; Note dal Colour Lab</span>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.85rem; margin-top:0.75rem;">
            <div>
              <label for="bk-name" class="font-mono-tech" style="display:block; margin-bottom:0.35rem;">Nome</label>
              <input id="bk-name" type="text" autocomplete="given-name" placeholder="Es. Marta" style="width:100%; padding:0.75rem; border:1px solid var(--hairline); background:var(--bg); color:var(--ink);" />
            </div>
            <div>
              <label for="bk-phone" class="font-mono-tech" style="display:block; margin-bottom:0.35rem;">Telefono</label>
              <input id="bk-phone" type="tel" autocomplete="tel" placeholder="+39 340..." style="width:100%; padding:0.75rem; border:1px solid var(--hairline); background:var(--bg); color:var(--ink);" />
            </div>
          </div>
          <div style="margin-top:0.85rem;">
            <label for="bk-notes" class="font-mono-tech" style="display:block; margin-bottom:0.35rem;">Storia del capello / Richieste</label>
            <textarea id="bk-notes" rows="3" style="width:100%; padding:0.75rem; border:1px solid var(--hairline); background:var(--bg); color:var(--ink); font-family:var(--font-sans);">${state.notes}</textarea>
          </div>
        </div>
      </div>

      <aside id="booking-summary" class="colour-sheet" aria-live="polite"></aside>
    </div>
  `;

  root.querySelector('#bk-service')?.addEventListener('change', (e) => {
    state.serviceId = e.target.value;
    renderSummary();
  });

  root.querySelectorAll('[data-stylist]').forEach((b) => {
    b.addEventListener('click', () => {
      state.stylistId = b.dataset.stylist;
      root.querySelectorAll('[data-stylist]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.stylist === state.stylistId)));
      renderSummary();
    });
  });

  root.querySelectorAll('[data-date]').forEach((b) => {
    b.addEventListener('click', () => {
      state.dateIso = b.dataset.date;
      root.querySelectorAll('[data-date]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.date === state.dateIso)));
      renderSummary();
    });
  });

  root.querySelectorAll('[data-time]').forEach((b) => {
    b.addEventListener('click', () => {
      state.time = b.dataset.time;
      root.querySelectorAll('[data-time]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.time === state.time)));
      renderSummary();
    });
  });

  root.querySelector('#bk-name')?.addEventListener('input', (e) => {
    state.clientName = e.target.value;
    renderSummary();
  });

  root.querySelector('#bk-notes')?.addEventListener('input', (e) => {
    state.notes = e.target.value;
    renderSummary();
  });

  renderSummary();
}

document.addEventListener('DOMContentLoaded', () => {
  initCore();
  initBooking();
});
