import { initCore } from './core.js';
import { initHeroWebGL } from './hero-webgl.js';
import { initManifesto } from './manifesto.js';
import { initColourLab } from './colour-lab.js';
import { initBeforeAfter } from './before-after.js';
import { initQuiz } from './quiz.js';
import { initServicesMenu } from './services.js';
import { initMethod } from './method.js';
import { initTeam, initReviews, initInteractiveFooter } from './team-reviews.js';
import { HAIR_LEVELS } from './data.js';

function renderHeroLevelStrip() {
  const strip = document.getElementById('hero-level-scale');
  if (!strip) return;
  strip.innerHTML = HAIR_LEVELS.map(
    (l) =>
      `<span class="level-chip" title="Livello ${l.level}: ${l.name}"><i style="background:${l.hex}"></i><span>${l.level}</span></span>`
  ).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  initCore();
  renderHeroLevelStrip();
  initHeroWebGL();
  initManifesto();
  initColourLab();
  initBeforeAfter();
  initQuiz();
  initServicesMenu();
  initMethod();
  initTeam();
  initReviews();
  initInteractiveFooter();
});
