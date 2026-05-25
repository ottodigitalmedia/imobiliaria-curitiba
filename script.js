/* ===========================
   ALTÍSSIMO IMÓVEIS — script.js
   Sem dependências externas
   =========================== */

'use strict';

/* ─── 1. YEAR ─────────────────────────────────────────────────────────── */
(function() {
  const y = new Date().getFullYear();
  document.querySelectorAll('#year, .year-span').forEach(el => el.textContent = y);
})();


/* ─── 2. NAV: scroll + mobile toggle ─────────────────────────────────── */
(function() {
  const nav    = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links  = document.getElementById('navLinks');
  if (!nav) return;

  // Scroll → scrolled class
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // init

  // Mobile hamburger
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    // Close on link click
    links.querySelectorAll('.nav__link').forEach(a => {
      a.addEventListener('click', () => {
        links.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }
})();


/* ─── 3. LAZY IMAGES (Intersection Observer) ─────────────────────────── */
(function() {
  const lazyImgs = document.querySelectorAll('img.lazy');
  if (!lazyImgs.length) return;

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
          img.addEventListener('error', () => img.classList.add('loaded'), { once: true });
        }
        obs.unobserve(img);
      });
    }, { rootMargin: '200px 0px' });

    lazyImgs.forEach(img => obs.observe(img));
  } else {
    // Fallback: load all
    lazyImgs.forEach(img => {
      if (img.dataset.src) img.src = img.dataset.src;
      img.classList.add('loaded');
    });
  }
})();


/* ─── 4. REVEAL ON SCROLL ─────────────────────────────────────────────── */
(function() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (!entry.isIntersecting) return;
        // Stagger delay within the same parent group
        const delay = Math.min(i * 60, 300);
        entry.target.style.transitionDelay = delay + 'ms';
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => obs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }
})();


/* ─── 5. COUNTER ANIMATION ────────────────────────────────────────────── */
(function() {
  const counters = document.querySelectorAll('.stat__num[data-target]');
  if (!counters.length) return;

  let started = false;

  const runCounters = () => {
    if (started) return;
    started = true;

    counters.forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      const duration = 1600;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        // Ease out
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) {
        runCounters();
        obs.disconnect();
      }
    }, { threshold: 0.3 });
    counters.forEach(el => obs.observe(el));
  } else {
    runCounters();
  }
})();


/* ─── 6. CONTACT FORM ──────────────────────────────────────────────────── */
(function() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const successMsg = document.getElementById('formSuccess');
  const submitBtn  = document.getElementById('submitBtn');

  const validate = (input) => {
    const val = input.value.trim();
    if (input.required && !val) return false;
    if (input.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return false;
    return true;
  };

  // Live validation
  form.querySelectorAll('.form__input').forEach(input => {
    input.addEventListener('blur', () => {
      input.classList.toggle('error', !validate(input));
    });
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        input.classList.toggle('error', !validate(input));
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    form.querySelectorAll('.form__input').forEach(input => {
      const ok = validate(input);
      input.classList.toggle('error', !ok);
      if (!ok) valid = false;
    });

    if (!valid) {
      const firstErr = form.querySelector('.error');
      if (firstErr) firstErr.focus();
      return;
    }

    // Simulate submission (replace with real endpoint / Formspree etc.)
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    setTimeout(() => {
      form.reset();
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar mensagem';
      if (successMsg) {
        successMsg.hidden = false;
        successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setTimeout(() => { successMsg.hidden = true; }, 6000);
      }
    }, 1400);
  });
})();


/* ─── 7. PHONE MASK ─────────────────────────────────────────────────────── */
(function() {
  const phone = document.getElementById('phone');
  if (!phone) return;

  phone.addEventListener('input', () => {
    let v = phone.value.replace(/\D/g, '').substring(0, 11);
    if (v.length > 10) {
      v = v.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    } else if (v.length > 6) {
      v = v.replace(/^(\d{2})(\d{4})(\d*)$/, '($1) $2-$3');
    } else if (v.length > 2) {
      v = v.replace(/^(\d{2})(\d*)$/, '($1) $2');
    }
    phone.value = v;
  });
})();
