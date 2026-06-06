/* ═══════════════════════════════════════════════════
   FITNESS ZONE GYM — script.js
   ═══════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Loader ── */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('done');
      setTimeout(() => loader.remove(), 600);
      triggerHeroCounters();
    }, 1500);
  });

  /* ── Nav scroll effect ── */
  const nav = document.getElementById('nav');
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 30);
    backTop.classList.toggle('visible', window.scrollY > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── Mobile nav ── */
  const burger   = document.getElementById('navBurger');
  const navLinks = document.getElementById('navLinks');
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      burger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* ── Back to top ── */
  const backTop = document.getElementById('backTop');
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ── Scroll reveal ── */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  document.querySelectorAll('.reveal-up').forEach(el => revealObserver.observe(el));

  /* ── Counter animation ── */
  function animateCounter(el, duration) {
    const target  = parseFloat(el.dataset.target);
    const decimal = el.dataset.decimal || '';
    const start   = performance.now();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3);
      const current  = target * ease;

      if (decimal) {
        el.textContent = (current + parseFloat(decimal) * ease).toFixed(1).replace(/\.0$/, '');
      } else {
        el.textContent = Math.floor(current);
      }

      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = decimal ? (target + parseFloat(decimal)) : target;
    }
    requestAnimationFrame(step);
  }

  /* Counters in stats section — triggered on viewport entry */
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.counter').forEach(c => animateCounter(c, 1800));
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );
  const statsSection = document.getElementById('stats');
  if (statsSection) counterObserver.observe(statsSection);

  /* Hero stat counters — triggered after loader */
  function triggerHeroCounters() {
    document.querySelectorAll('.hero__stat-num').forEach(el => animateCounter(el, 1600));
  }

  /* ── Testimonials Carousel ── */
  const track       = document.getElementById('testimonialsTrack');
  const dotsWrapper = document.getElementById('testimonialsDots');
  const prevBtn     = document.getElementById('testPrev');
  const nextBtn     = document.getElementById('testNext');

  if (track) {
    const cards    = Array.from(track.children);
    let current    = 0;
    let perView    = getPerView();
    let maxIndex   = cards.length - perView;
    let autoTimer  = null;

    function getPerView() {
      if (window.innerWidth < 768) return 1;
      if (window.innerWidth < 1024) return 2;
      return 3;
    }

    function buildDots() {
      dotsWrapper.innerHTML = '';
      const count = Math.max(1, cards.length - perView + 1);
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('button');
        dot.className = 'testimonials__dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => goTo(i));
        dotsWrapper.appendChild(dot);
      }
    }

    function updateDots() {
      dotsWrapper.querySelectorAll('.testimonials__dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }

    function getCardWidth() {
      if (cards.length === 0) return 0;
      const style    = getComputedStyle(track);
      const gap      = parseFloat(style.gap || '24');
      const totalGap = gap * (perView - 1);
      return (track.parentElement.offsetWidth - totalGap) / perView;
    }

    function goTo(idx) {
      maxIndex  = cards.length - perView;
      current   = Math.max(0, Math.min(idx, maxIndex));
      const cw  = getCardWidth();
      const gap = parseFloat(getComputedStyle(track).gap || '24');
      track.style.transform = `translateX(-${current * (cw + gap)}px)`;
      updateDots();
    }

    function next() { goTo(current >= maxIndex ? 0 : current + 1); }
    function prev() { goTo(current <= 0 ? maxIndex : current - 1); }

    nextBtn.addEventListener('click', () => { next(); resetAuto(); });
    prevBtn.addEventListener('click', () => { prev(); resetAuto(); });

    function startAuto() { autoTimer = setInterval(next, 4500); }
    function resetAuto() { clearInterval(autoTimer); startAuto(); }

    function init() {
      perView  = getPerView();
      maxIndex = cards.length - perView;
      buildDots();
      goTo(0);
      startAuto();
    }

    /* Touch/swipe support */
    let touchStartX = 0;
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const delta = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(delta) > 40) {
        delta > 0 ? next() : prev();
        resetAuto();
      }
    });

    /* Pause on hover */
    track.parentElement.addEventListener('mouseenter', () => clearInterval(autoTimer));
    track.parentElement.addEventListener('mouseleave', startAuto);

    /* Resize */
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(init, 200);
    });

    init();
  }

  /* ── Parallax on hero orbs ── */
  const orbs = document.querySelectorAll('.hero__orb');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    orbs.forEach((orb, i) => {
      const speed = 0.15 + i * 0.05;
      orb.style.transform = `translate(0, ${scrollY * speed}px)`;
    });
  }, { passive: true });

  /* ── Nav active link highlight on scroll ── */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav__link');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navAnchors.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { threshold: 0.4 }
  );
  sections.forEach(s => sectionObserver.observe(s));

  /* ── Gallery hover tilt ── */
  document.querySelectorAll('.gallery__inner').forEach(item => {
    item.addEventListener('mousemove', (e) => {
      const rect   = item.getBoundingClientRect();
      const x      = (e.clientX - rect.left) / rect.width  - 0.5;
      const y      = (e.clientY - rect.top)  / rect.height - 0.5;
      item.style.transform = `scale(1.03) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    item.addEventListener('mouseleave', () => {
      item.style.transform = '';
    });
  });

  /* ── Plan card hover glow cursor ── */
  document.querySelectorAll('.plan-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x    = e.clientX - rect.left;
      const y    = e.clientY - rect.top;
      card.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(165,207,131,.06), transparent 60%), var(--c-surface-2)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.background = '';
    });
  });

  /* ── Smooth anchor scrolling with nav offset ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH   = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'));
      const offset = target.getBoundingClientRect().top + window.scrollY - navH - 20;
      window.scrollTo({ top: offset, behavior: 'smooth' });
    });
  });

  /* ── Why card stagger on appear ── */
  const whyCards = document.querySelectorAll('.why__card');
  const whyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const i = Array.from(whyCards).indexOf(entry.target);
          entry.target.style.transitionDelay = `${i * 80}ms`;
          entry.target.classList.add('visible');
          whyObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  whyCards.forEach(c => { c.classList.add('reveal-up'); whyObserver.observe(c); });

  /* ── Animate nav logo mark on load ── */
  const logoMark = document.querySelector('.nav__logo-mark');
  if (logoMark) {
    logoMark.style.transition = 'transform .3s ease, box-shadow .3s ease';
    const navLogo = document.querySelector('.nav__logo');
    navLogo.addEventListener('mouseenter', () => {
      logoMark.style.transform = 'rotate(-8deg) scale(1.1)';
    });
    navLogo.addEventListener('mouseleave', () => {
      logoMark.style.transform = '';
    });
  }

  /* ── Service card icon micro-interaction ── */
  document.querySelectorAll('.service-card').forEach(card => {
    const icon = card.querySelector('.service-card__icon');
    card.addEventListener('mouseenter', () => {
      icon.style.transform = 'rotate(-6deg) scale(1.1)';
    });
    card.addEventListener('mouseleave', () => {
      icon.style.transform = '';
    });
  });

})();
