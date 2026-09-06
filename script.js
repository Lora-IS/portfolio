/* ═══════════════════════════════════════════════
   LURA AL-MEHTHEL — Portfolio Script
   Bilingual (AR/EN) · Dark/Light · Animations
═══════════════════════════════════════════════ */

'use strict';

/* ── CV FILE CONFIG ───────────────────────────
   Replace these filenames with your actual CV files
   when hosting. Place them in the same folder as index.html
─────────────────────────────────────────────── */
const CV_CONFIG = {
  en: {
    filename: 'Lura_Al_Mehthel_CV.pdf'
  },
  ar: {
    filename: 'Lura_Al_Mehthel_CV.pdf'
  }
};

/* ── STATE ────────────────────────────────────── */
let currentLang = 'en';
let currentTheme = 'dark';

/* ── INIT ─────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initLang();
  initNav();
  initReveal();
  initCounters();
  initCanvas();
  initCvButtons();
  initFormPlaceholders();
  initMobileMenu();
  initFormSubmit();
});

emailjs.init({
  publicKey: "ICGuLcO30t3ek_kwS",
});
/* ── THEME ────────────────────────────────────── */
function initTheme() {
  const saved = localStorage.getItem('lura-theme') || 'dark';
  setTheme(saved, false);
}

function setTheme(theme, save = true) {
  currentTheme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  if (save) localStorage.setItem('lura-theme', theme);
}

document.getElementById('themeToggle')?.addEventListener('click', () => {
  setTheme(currentTheme === 'dark' ? 'light' : 'dark');
});

/* ── LANGUAGE ─────────────────────────────────── */
function initLang() {
  const saved = localStorage.getItem('lura-lang') || 'en';
  setLang(saved, false);
}

function setLang(lang, save = true) {
  currentLang = lang;
  const html = document.documentElement;
  html.setAttribute('data-lang', lang);
  html.setAttribute('lang', lang);
  html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  if (save) localStorage.setItem('lura-lang', lang);

  // Swap text content for all [data-en] / [data-ar] elements
  document.querySelectorAll('[data-en]').forEach(el => {
    const text = el.getAttribute(`data-${lang}`);
    if (text) el.textContent = text;
  });

  // Update input placeholders
  updatePlaceholders(lang);

  // Update CV button hrefs
  updateCvLinks(lang);

  // Re-apply nav active states
  updateNavLinks(lang);
}

function updatePlaceholders(lang) {
  document.querySelectorAll('[data-ph-en]').forEach(el => {
    const ph = el.getAttribute(`data-ph-${lang}`);
    if (ph) el.placeholder = ph;
  });
}

function updateNavLinks(lang) {
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    const text = a.getAttribute(`data-${lang}`);
    if (text) a.textContent = text;
  });
}

document.getElementById('langToggle')?.addEventListener('click', () => {
  setLang(currentLang === 'en' ? 'ar' : 'en');
});

// Also hook mobile menu links to close menu on click
document.querySelectorAll('.mobile-menu a').forEach(a => {
  a.addEventListener('click', closeMobileMenu);
});
document.querySelectorAll('.nav-links a').forEach(a => {
  a.addEventListener('click', () => {
    document.querySelectorAll('.nav-links a').forEach(x => x.classList.remove('active'));
    a.classList.add('active');
  });
});

/* ── CV DOWNLOAD ──────────────────────────────── */
function initCvButtons() {
  updateCvLinks(currentLang);
}

function updateCvLinks(lang) {
  const config = CV_CONFIG[lang];
  const cvButtons = document.querySelectorAll('#downloadCvHero, #downloadCvAbout');

  cvButtons.forEach(btn => {
    btn.setAttribute('href', config.filename);

    // احذف خاصية download
    btn.removeAttribute('download');
  });
}

/* ── NAV ──────────────────────────────────────── */
function initNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 20) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    lastScroll = y;
  }, { passive: true });

  // Active section highlight
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.35 });
  sections.forEach(s => observer.observe(s));
}

/* ── MOBILE MENU ──────────────────────────────── */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  hamburger?.addEventListener('click', toggleMobileMenu);
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  menu?.classList.toggle('open');
}
function closeMobileMenu() {
  document.getElementById('mobileMenu')?.classList.remove('open');
}

/* ── REVEAL ───────────────────────────────────── */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  els.forEach(el => obs.observe(el));

  // Hero reveals immediately on load with stagger
  document.querySelectorAll('.hero .reveal').forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 150 + i * 120);
  });
}

/* ── COUNTERS ─────────────────────────────────── */
function initCounters() {
  const nums = document.querySelectorAll('.stat-num[data-target]');
  if (!nums.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  nums.forEach(n => obs.observe(n));
}

function animateCounter(el) {
  const target = parseFloat(el.getAttribute('data-target'));
  const isDecimal = target % 1 !== 0;
  const duration = 1800;
  const start = performance.now();

  function step(ts) {
    const progress = Math.min((ts - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const val = eased * target;
    el.textContent = isDecimal ? val.toFixed(2) : Math.floor(val);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = isDecimal ? target.toFixed(2) : target;
  }
  requestAnimationFrame(step);
}

/* ── HERO CANVAS ──────────────────────────────── */
function initCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let particles = [];
  let raf;

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    buildParticles();
  }

  function buildParticles() {
    particles = [];
    const count = Math.floor((canvas.width * canvas.height) / 12000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.5,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        alpha: Math.random() * 0.5 + 0.1,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const alpha = (1 - dist / 120) * 0.15;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(56,189,248,${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    // Draw dots
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(56,189,248,${p.alpha})`;
      ctx.fill();

      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    });

    raf = requestAnimationFrame(draw);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);
  resize();
  draw();
}

/* ── FORM PLACEHOLDERS ────────────────────────── */
function initFormPlaceholders() {
  updatePlaceholders(currentLang);
}

/* ── FORM SUBMIT ──────────────────────────────── */
function initFormSubmit() {
  const form = document.getElementById('contactForm');
  if (!form) return;
}

async function handleFormSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');

  const original = btn.innerHTML;

  const name = form.querySelector('input[type="text"]').value;
  const email = form.querySelector('input[type="email"]').value;
  const subject = form.querySelectorAll('input[type="text"]')[1].value;
  const message = form.querySelector('textarea').value;

  btn.disabled = true;
  btn.innerHTML = currentLang === 'ar'
    ? '<span>جاري الإرسال...</span>'
    : '<span>Sending...</span>';
  console.log({
    from_name: name,
    from_email: email,
    subject: subject,
    message: message
  });
  try {
    const response = await emailjs.send(
      "service_3j8l10l",
      "template_owoleef",
      {
        from_name: name,
        from_email: email,
        subject: subject,
        message: message
      }
    );

    console.log("EmailJS Response:", response);


    btn.innerHTML = currentLang === 'ar'
      ? '<span>تم الإرسال بنجاح!</span>'
      : '<span>Message Sent!</span>';

    form.reset();

  } catch (error) {
    console.error("EmailJS Error:", error);

    btn.innerHTML = currentLang === 'ar'
      ? '<span>فشل الإرسال</span>'
      : '<span>Failed to Send</span>';
  }

  setTimeout(() => {
    btn.innerHTML = original;
    btn.disabled = false;
  }, 3000);
}

/* ── ACTIVE NAV STYLE ─────────────────────────── */
const activeNavStyle = document.createElement('style');
activeNavStyle.textContent = `.nav-links a.active { color: var(--accent); background: var(--accent-muted); }`;
document.head.appendChild(activeNavStyle);

/* ── SMOOTH ANCHOR SCROLLING ──────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const navHeight = document.getElementById('nav')?.offsetHeight || 68;
    const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
    window.scrollTo({ top, behavior: 'smooth' });
    closeMobileMenu();
  });
});

/* ── CV DOWNLOAD FEEDBACK ─────────────────────── */
document.querySelectorAll('#downloadCvHero, #downloadCvAbout').forEach(btn => {
  btn.addEventListener('click', function (e) {
    // Visual pulse feedback
    this.style.transform = 'scale(0.97)';
    setTimeout(() => this.style.transform = '', 150);

    // If the CV file doesn't exist yet, show a friendly notice
    const href = this.getAttribute('href');
    if (!href || href === '#') {
      e.preventDefault();
      showCvNotice();
    }
  });
});

function showCvNotice() {
  const isAr = currentLang === 'ar';
  const msg = isAr
    ? 'ملف السيرة الذاتية سيكون متاحًا قريبًا. تواصل معي عبر LinkedIn للحصول على نسخة.'
    : 'CV file will be available soon. Connect on LinkedIn to request a copy.';

  const toast = document.createElement('div');
  toast.className = 'cv-toast';
  toast.textContent = msg;
  toast.style.cssText = `
    position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%);
    background: #1E3A5F; color: #38BDF8;
    border: 1px solid rgba(56,189,248,0.3);
    padding: 0.875rem 1.5rem; border-radius: 12px;
    font-size: 0.875rem; font-weight: 500;
    box-shadow: 0 8px 32px rgba(0,0,0,0.4);
    z-index: 9999; max-width: 90vw; text-align: center;
    font-family: ${isAr ? "'Noto Kufi Arabic', sans-serif" : "'Inter', sans-serif"};
    animation: toastIn 0.3s cubic-bezier(0.23,1,0.32,1);
  `;

  const kf = document.createElement('style');
  kf.textContent = `@keyframes toastIn { from { opacity:0; transform: translateX(-50%) translateY(16px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }`;
  document.head.appendChild(kf);
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4500);
}
