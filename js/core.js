/**
 * Bagliora — Core UI, Lenis smooth scroll, cursor, magnetic buttons, GDPR banner
 */

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initCore() {
  initHeader();
  initLogoSpark();
  initCookieBanner();
  initMobileNavDialog();

  if (!prefersReducedMotion()) {
    initLenis();
    initCustomCursor();
    initMagneticButtons();
    initTitleSheenFallback();
  }
}

function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const update = () => {
    const scrolled = window.scrollY > 40 || header.dataset.solid === 'true';
    header.classList.toggle('is-scrolled', scrolled);
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
}

function initLogoSpark() {
  const heroLogo = document.querySelector('.brand-logo');
  if (!heroLogo) return;
  requestAnimationFrame(() => {
    setTimeout(() => heroLogo.classList.add('is-lit'), 280);
  });
}

async function initLenis() {
  try {
    const { default: Lenis } = await import(
      'https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm'
    );
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    window.__baglioraLenis = lenis;

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  } catch {
    // Fallback silenzioso a scroll nativo se CDN non raggiungibile
  }
}

function initCustomCursor() {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  const cursor = document.createElement('div');
  cursor.className = 'custom-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cursor);

  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;

  window.addEventListener(
    'pointermove',
    (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const hoverEl = e.target?.closest('a, button, input, select, [data-magnetic]');
      cursor.classList.toggle('is-hovering', Boolean(hoverEl));
    },
    { passive: true }
  );

  function tick() {
    currentX += (targetX - currentX) * 0.18;
    currentY += (targetY - currentY) * 0.18;
    const size = cursor.classList.contains('is-hovering') ? 19 : 7;
    cursor.style.transform = `translate3d(${currentX - size}px, ${currentY - size}px, 0)`;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function initMagneticButtons() {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  const items = document.querySelectorAll('[data-magnetic]');
  items.forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = 'translate3d(0, 0, 0)';
    });
  });
}

function initTitleSheenFallback() {
  const supportsTimeline = CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');
  if (supportsTimeline) return;

  const titles = document.querySelectorAll('.title-sheen');
  if (!titles.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.transition = '--sheen-pos 1.1s cubic-bezier(0.22, 1, 0.36, 1)';
          entry.target.style.setProperty('--sheen-pos', '115%');
        }
      });
    },
    { threshold: 0.35 }
  );

  titles.forEach((t) => io.observe(t));
}

function initMobileNavDialog() {
  const dialog = document.getElementById('mobile-nav-dialog');
  if (!dialog) return;

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });

  dialog.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      dialog.close();
    });
  });
}

function initCookieBanner() {
  const banner = document.getElementById('cookie-banner');
  if (!banner) return;

  const saved = localStorage.getItem('bagliora_consent');
  if (saved) {
    banner.hidden = true;
    return;
  }

  banner.hidden = false;
  banner.querySelector('[data-consent="accept"]')?.addEventListener('click', () => {
    localStorage.setItem('bagliora_consent', JSON.stringify({ analytics: true, date: new Date().toISOString() }));
    banner.hidden = true;
  });
  banner.querySelector('[data-consent="essential"]')?.addEventListener('click', () => {
    localStorage.setItem('bagliora_consent', JSON.stringify({ analytics: false, date: new Date().toISOString() }));
    banner.hidden = true;
  });
}
