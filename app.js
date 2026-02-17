/**
 * Singapore Family Trip Guide — Wink Capsule Hostel Downtown
 * Today's Plan, sticky nav, scroll animations, MRT route info
 */

(function () {
  'use strict';

  // ----- DOM refs -----
  const scrollProgress = document.getElementById('scrollProgress');
  const navMenu = document.getElementById('navMenu');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.querySelectorAll('.nav-link');
  const navBottomBtns = document.querySelectorAll('.nav-bottom-btn');
  const backTop = document.getElementById('backTop');
  const stickyDayLabel = document.getElementById('stickyDayLabel');
  const daySections = document.querySelectorAll('.day-section');
  const startPlanBtn = document.getElementById('startPlanBtn');
  const todayPlanBtn = document.getElementById('todayPlanBtn');
  const mrtMapBtn = document.getElementById('mrtMapBtn');
  const mrtMapOverlay = document.getElementById('mrtMapOverlay');
  const mrtMapOverlayBackdrop = document.getElementById('mrtMapOverlayBackdrop');
  const mrtMapOverlayClose = document.getElementById('mrtMapOverlayClose');
  const todayOverlay = document.getElementById('todayOverlay');
  const todayOverlayBackdrop = document.getElementById('todayOverlayBackdrop');
  const todayOverlayClose = document.getElementById('todayOverlayClose');
  const todayOverlayTitle = document.getElementById('todayOverlayTitle');
  const todayOverlayContent = document.getElementById('todayOverlayContent');
  const suggestionsTrack = document.getElementById('suggestionsTrack');
  const suggestionsDots = document.getElementById('suggestionsDots');

  let currentDay = 1;

  // Trip dates: Sep 7–13, 2026
  const tripStart = new Date(2026, 8, 7);
  function getTodayTripDay() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    tripStart.setHours(0, 0, 0, 0);
    const diff = Math.floor((today - tripStart) / (24 * 60 * 60 * 1000));
    if (diff < 0) return 1;
    if (diff > 6) return 7;
    return diff + 1;
  }

  // ----- Scroll progress -----
  function onScroll() {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h > 0 ? (window.scrollY / h) * 100 : 0;
    scrollProgress.style.transform = `scaleX(${p / 100})`;

    backTop.classList.toggle('visible', window.scrollY > 400);

    let activeDay = 1;
    const top = window.scrollY + 120;
    daySections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      const sectionTop = rect.top + window.scrollY;
      if (top >= sectionTop) activeDay = parseInt(sec.dataset.day, 10) || activeDay;
    });
    currentDay = activeDay;

    const activeSection = document.querySelector('.day-section.visible');
    const label = activeSection ? activeSection.querySelector('.day-title')?.textContent : '';
    if (label && window.scrollY > 400) {
      stickyDayLabel.textContent = label;
      stickyDayLabel.classList.add('visible');
    } else {
      stickyDayLabel.classList.remove('visible');
    }

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      const id = href?.replace('#', '');
      const el = id ? document.getElementById(id) : null;
      link.classList.toggle('active', el && el.getBoundingClientRect().top <= 150);
    });

    navBottomBtns.forEach((btn) => {
      const day = btn.dataset.day;
      btn.classList.toggle('active', day ? parseInt(day, 10) === currentDay : false);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', onScroll);

  // ----- Back to top -----
  backTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ----- Nav: smooth scroll & mobile toggle -----
  function goToSection(selector) {
    const el = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    navMenu.classList.remove('open');
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      goToSection(link.getAttribute('href'));
    });
  });

  navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('open');
  });

  navBottomBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const day = btn.dataset.day;
      const href = btn.getAttribute('href');
      if (day) {
        e.preventDefault();
        goToSection('#day-' + day);
      } else if (href) {
        e.preventDefault();
        goToSection(href);
      }
    });
  });

  startPlanBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const day = getTodayTripDay();
    goToSection('#day-' + day);
  });

  // ----- Section visibility (scroll reveal) -----
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    },
    { rootMargin: '-50px 0px -80px 0px', threshold: 0.1 }
  );
  daySections.forEach((sec) => observer.observe(sec));

  // ----- Today's Plan overlay -----
  function openTodayOverlay() {
    const day = getTodayTripDay();
    const section = document.getElementById('day-' + day);
    if (!section) return;
    todayOverlayTitle.textContent = 'Day ' + day + ' — Today\'s Plan';
    const timeline = section.querySelector('.timeline');
    todayOverlayContent.innerHTML = timeline ? timeline.innerHTML : '<p>No activities for today.</p>';
    todayOverlay.classList.add('active');
  }

  function closeTodayOverlay() {
    todayOverlay.classList.remove('active');
  }

  todayPlanBtn.addEventListener('click', openTodayOverlay);
  todayOverlayBackdrop.addEventListener('click', closeTodayOverlay);
  todayOverlayClose.addEventListener('click', closeTodayOverlay);

  // ----- Singapore MRT Map overlay -----
  function openMrtMapOverlay() {
    if (mrtMapOverlay) {
      mrtMapOverlay.classList.add('active');
      mrtMapOverlay.setAttribute('aria-hidden', 'false');
    }
  }
  function closeMrtMapOverlay() {
    if (mrtMapOverlay) {
      mrtMapOverlay.classList.remove('active');
      mrtMapOverlay.setAttribute('aria-hidden', 'true');
    }
  }
  if (mrtMapBtn) mrtMapBtn.addEventListener('click', openMrtMapOverlay);
  if (mrtMapOverlayBackdrop) mrtMapOverlayBackdrop.addEventListener('click', closeMrtMapOverlay);
  if (mrtMapOverlayClose) mrtMapOverlayClose.addEventListener('click', closeMrtMapOverlay);

  // ----- Suggestions: swipe + dots -----
  const cards = document.querySelectorAll('.suggestion-card');
  const numCards = cards.length;
  for (let i = 0; i < numCards; i++) {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', 'Go to suggestion ' + (i + 1));
    dot.addEventListener('click', () => {
      const card = cards[i];
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
      suggestionsDots.querySelectorAll('.dot').forEach((d, j) => d.classList.toggle('active', j === i));
    });
    suggestionsDots.appendChild(dot);
  }

  suggestionsTrack.addEventListener('scroll', () => {
    const index = Math.round(suggestionsTrack.scrollLeft / (280 + 16));
    suggestionsDots.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === index));
  });

  // ----- Lightbox for media thumbs -----
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  document.body.addEventListener('click', (e) => {
    const thumb = e.target.closest('.media-thumb');
    if (thumb) {
      e.preventDefault();
      const src = thumb.dataset.src || thumb.querySelector('img')?.src;
      const alt = thumb.dataset.alt || thumb.querySelector('img')?.alt || '';
      if (src) {
        lightboxImg.src = src;
        lightboxImg.alt = alt;
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
      }
    }
  });
  lightboxClose.addEventListener('click', () => {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
  });
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      lightbox.classList.remove('active');
      lightbox.setAttribute('aria-hidden', 'true');
    }
  });
})();
