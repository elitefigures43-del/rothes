/* ═══════════════════════════════════════════════════════════════════
   ROTHES DAIRY FARM — INTERACTIVE 3D MOTION ENGINE
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice =
    window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  /* ─── 0. DARK THEME INITIALIZATION & TOGGLE ──────────────────── */
  const THEME_KEY = 'rothes-theme';
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
    document.querySelectorAll('.r3d-theme-toggle').forEach(function (btn) {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.innerHTML =
        theme === 'dark'
          ? '<span aria-hidden="true">☀️</span>'
          : '<span aria-hidden="true">🌙</span>';
    });
  }

  (function initEarlyTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (e) {}
    applyTheme(saved || 'dark');
  })();

  function mountThemeToggle() {
    if (document.querySelector('.r3d-theme-toggle')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'r3d-theme-toggle';
    btn.setAttribute('aria-label', 'Toggle dark or light theme');

    var navRight =
      document.querySelector('.simple-nav-right') ||
      document.querySelector('.nav-right');

    if (navRight) {
      var burger = navRight.querySelector('.hamburger');
      if (burger) {
        navRight.insertBefore(btn, burger);
      } else {
        navRight.appendChild(btn);
      }
    } else {
      btn.classList.add('r3d-theme-floating');
      document.body.appendChild(btn);
    }

    btn.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme') || 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');
  }

  if (prefersReduced) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        mountThemeToggle();
        initProduct3DSlider();
      });
    } else {
      mountThemeToggle();
      initProduct3DSlider();
    }
    return;
  }

  /* ─── 1. INTERACTIVE 3D TILT + SPECULAR GLARE ────────────────── */
  function initTiltCards() {
    if (isTouchDevice) return;

    const selectors = [
      '.service-card',
      '.why-item',
      '.benefit-card',
      '.testimonial-card',
      '.blog-card',
      '.product-card',
      '.stat-item',
      '.funfact-item',
      '.whatwedo-feature',
      '.hero-img-wrap',
      '.story-video-block',
      '.mvv-card',
      '.team-card'
    ];

    const cards = document.querySelectorAll(selectors.join(','));
    cards.forEach(function (card) {
      if (card.dataset.r3dBound) return;
      card.dataset.r3dBound = '1';
      card.classList.add('r3d-tilt-card');

      // Add specular glare layer if card doesn't already have one
      if (!card.querySelector('.r3d-glare')) {
        const glare = document.createElement('div');
        glare.className = 'r3d-glare';
        glare.setAttribute('aria-hidden', 'true');
        card.appendChild(glare);
      }

      const isLarge =
        card.classList.contains('story-video-block') ||
        card.classList.contains('hero-img-wrap');
      const maxTilt = isLarge ? 6 : 11;
      const liftZ = isLarge ? 8 : 14;

      let targetRx = 0;
      let targetRy = 0;
      let currentRx = 0;
      let currentRy = 0;
      let hovering = false;
      let rafId = null;

      function animate() {
        const ease = 0.14;
        currentRx += (targetRx - currentRx) * ease;
        currentRy += (targetRy - currentRy) * ease;

        const scale = hovering ? 1.02 : 1;
        const z = hovering ? liftZ : 0;

        card.style.transform =
          'perspective(1100px) rotateX(' +
          currentRx.toFixed(2) +
          'deg) rotateY(' +
          currentRy.toFixed(2) +
          'deg) translateZ(' +
          z +
          'px) scale3d(' +
          scale +
          ',' +
          scale +
          ',1)';

        if (
          hovering ||
          Math.abs(currentRx) > 0.05 ||
          Math.abs(currentRy) > 0.05
        ) {
          rafId = requestAnimationFrame(animate);
        } else {
          card.style.transform = '';
          rafId = null;
        }
      }

      card.addEventListener('mouseenter', function () {
        hovering = true;
        card.classList.add('r3d-active');
        if (!rafId) rafId = requestAnimationFrame(animate);
      });

      card.addEventListener('mousemove', function (e) {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;

        targetRy = (nx - 0.5) * (maxTilt * 2);
        targetRx = (0.5 - ny) * (maxTilt * 2);

        card.style.setProperty('--r3d-gx', (nx * 100).toFixed(1) + '%');
        card.style.setProperty('--r3d-gy', (ny * 100).toFixed(1) + '%');
      });

      card.addEventListener('mouseleave', function () {
        hovering = false;
        targetRx = 0;
        targetRy = 0;
        card.classList.remove('r3d-active');
        if (!rafId) rafId = requestAnimationFrame(animate);
      });
    });
  }

  /* ─── 3. HERO 3D MOUSE PARALLAX ──────────────────────────────── */
  function initHeroParallax() {
    if (isTouchDevice) return;
    const hero = document.querySelector('.hero');
    if (!hero) return;

    hero.addEventListener('mousemove', function (e) {
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      const activeSlide = hero.querySelector('.hero-slide.active') || hero;
      const text = activeSlide.querySelector('.hero-text');
      const img = activeSlide.querySelector('.hero-image');

      if (text) {
        text.style.transform =
          'translate3d(' +
          (nx * 16).toFixed(1) +
          'px, ' +
          (ny * 12).toFixed(1) +
          'px, 24px)';
      }
      if (img) {
        img.style.transform =
          'translate3d(' +
          (-nx * 24).toFixed(1) +
          'px, ' +
          (-ny * 18).toFixed(1) +
          'px, 40px)';
      }
    });

    hero.addEventListener('mouseleave', function () {
      hero.querySelectorAll('.hero-text, .hero-image').forEach(function (el) {
        el.style.transform = '';
      });
    });
  }

  /* ─── 4. SCROLL-LINKED 3D PERSPECTIVE PIVOT ──────────────────── */
  function initScroll3D() {
    const targets = document.querySelectorAll('.story-video-block, .about-img-wrap, .whatwedo-img');
    if (!targets.length) return;

    let ticking = false;
    function update() {
      ticking = false;
      const vh = window.innerHeight || 800;
      targets.forEach(function (el) {
        if (el.classList.contains('r3d-active')) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;

        const centerOffset = (rect.top + rect.height / 2 - vh / 2) / (vh / 2);
        const clamped = Math.max(-1, Math.min(1, centerOffset));
        const rx = clamped * 7;
        el.style.transform =
          'perspective(1200px) rotateX(' + rx.toFixed(2) + 'deg)';
      });
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
  }

  /* ─── 5. 3D PRODUCT COVERFLOW SLIDER ─────────────────────────── */
  function initProduct3DSlider() {
    var slider = document.getElementById('r3d-product-slider');
    if (!slider) return;

    var slides = Array.prototype.slice.call(slider.querySelectorAll('.r3d-slide'));
    if (!slides.length) return;

    var prevBtn = slider.querySelector('[data-r3d-prev]');
    var nextBtn = slider.querySelector('[data-r3d-next]');
    var dotsWrap = slider.querySelector('[data-r3d-dots]');
    var stage = slider.querySelector('.r3d-stage');

    var active = 0;
    var total = slides.length;
    var autoTimer = null;

    // Build dots
    var dots = [];
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      slides.forEach(function (_, idx) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'r3d-dot' + (idx === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Show product ' + (idx + 1));
        dot.addEventListener('click', function () {
          goTo(idx);
          restartAuto();
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    function getOffset(idx) {
      var diff = idx - active;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      return diff;
    }

    function render() {
      var compact = window.innerWidth < 768;
      var stepX = compact ? 185 : 275;

      slides.forEach(function (slide, idx) {
        var offset = getOffset(idx);
        var abs = Math.abs(offset);

        slide.classList.toggle('is-center', offset === 0);

        if (abs > 2) {
          slide.style.opacity = '0';
          slide.style.pointerEvents = 'none';
          slide.style.zIndex = '0';
          slide.style.transform =
            'translate3d(' +
            offset * stepX +
            'px, 0, -280px) rotateY(' +
            (offset > 0 ? -52 : 52) +
            'deg) scale(0.65)';
          return;
        }

        var tx = offset * stepX;
        var tz = offset === 0 ? 90 : abs === 1 ? -95 : -210;
        var ry = offset === 0 ? 0 : offset > 0 ? (abs === 1 ? -32 : -46) : abs === 1 ? 32 : 46;
        var scale = offset === 0 ? 1.05 : abs === 1 ? 0.86 : 0.72;
        var opacity = offset === 0 ? 1 : abs === 1 ? 0.84 : 0.52;

        slide.style.opacity = String(opacity);
        slide.style.pointerEvents = 'auto';
        slide.style.zIndex = String(10 - abs);
        slide.style.filter = offset === 0 ? 'none' : 'brightness(0.86)';
        slide.style.transform =
          'translate3d(' +
          tx +
          'px, 0, ' +
          tz +
          'px) rotateY(' +
          ry +
          'deg) scale(' +
          scale +
          ')';
      });

      dots.forEach(function (dot, idx) {
        dot.classList.toggle('active', idx === active);
      });
    }

    function goTo(idx) {
      active = ((idx % total) + total) % total;
      render();
    }

    function next() {
      goTo(active + 1);
    }

    function prev() {
      goTo(active - 1);
    }

    function restartAuto() {
      clearInterval(autoTimer);
      if (!prefersReduced) {
        autoTimer = setInterval(next, 4200);
      }
    }

    slides.forEach(function (slide, idx) {
      slide.addEventListener('click', function (e) {
        if (idx !== active) {
          e.preventDefault();
          goTo(idx);
          restartAuto();
        }
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        prev();
        restartAuto();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        next();
        restartAuto();
      });
    }

    if (stage) {
      stage.addEventListener('mouseenter', function () {
        clearInterval(autoTimer);
      });
      stage.addEventListener('mouseleave', restartAuto);

      var startX = 0;
      stage.addEventListener(
        'touchstart',
        function (e) {
          startX = e.changedTouches[0].screenX;
        },
        { passive: true }
      );
      stage.addEventListener(
        'touchend',
        function (e) {
          var dx = startX - e.changedTouches[0].screenX;
          if (dx > 45) {
            next();
            restartAuto();
          } else if (dx < -45) {
            prev();
            restartAuto();
          }
        },
        { passive: true }
      );
    }

    window.addEventListener('resize', render);
    render();
    restartAuto();
  }

  /* ─── 6. ANIMATED LOGO CREST ON PRODUCT SLIDER ───────────────── */
  function mountSliderLogos() {
    var productHeader = document.querySelector('.r3d-products-header');
    if (productHeader && !productHeader.querySelector('.r3d-slider-logo-crest')) {
      var sliderCrest = document.createElement('div');
      sliderCrest.className = 'r3d-slider-logo-crest';
      sliderCrest.setAttribute('aria-hidden', 'true');
      sliderCrest.innerHTML = '<img src="logo.png" alt="Rothes A Dairy Farm" />';
      productHeader.insertBefore(sliderCrest, productHeader.firstChild);
    }
  }

  /* ─── INIT ON DOM READY ──────────────────────────────────────── */
  function init() {
    mountThemeToggle();
    mountSliderLogos();
    initTiltCards();
    initHeroParallax();
    initScroll3D();
    initProduct3DSlider();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
