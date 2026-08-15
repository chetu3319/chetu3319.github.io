(function () {
  'use strict';

  /* ============================================================
     Spatial Grid Canvas — perspective AR-floor effect
     ============================================================ */
  function initCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let w, h, raf, t = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function isDarkMode() {
      const th = document.documentElement.dataset.theme;
      if (th === 'dark') return true;
      if (th === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    function colors() {
      return isDarkMode()
        ? { grid: 'rgba(82,196,168,0.075)', dot: 'rgba(82,196,168,0.5)' }
        : { grid: 'rgba(26,158,132,0.065)', dot: 'rgba(26,158,132,0.45)' };
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const c = colors();

      /* Vanishing point — upper-centre */
      const vx = w * 0.5;
      const vy = h * 0.40;

      ctx.lineWidth = 0.6;
      ctx.strokeStyle = c.grid;

      /* Vertical perspective lines radiating from VP */
      const numV = 14;
      for (let i = 0; i <= numV; i++) {
        const ratio = i / numV;           /* 0→1 */
        const angle = -0.52 + ratio * 1.04; /* -0.52→+0.52 */
        const endX = vx + angle * w * 1.85;
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(endX, h);
        ctx.stroke();
      }

      /* Horizontal grid lines, scrolling toward viewer */
      const numH = 15;
      const speed = 0.007;
      for (let i = 0; i < numH; i++) {
        const raw  = ((i / numH) + t * speed) % 1;
        const ease = raw * raw;          /* quadratic: lines cluster at horizon */
        const y    = vy + (h - vy) * ease;
        const half = 0.06 + ease * 1.05; /* spread grows as line nears viewer */
        ctx.beginPath();
        ctx.moveTo(Math.max(0, vx - w * half), y);
        ctx.lineTo(Math.min(w, vx + w * half), y);
        ctx.stroke();
      }

      /* Vanishing-point marker */
      const grd = ctx.createRadialGradient(vx, vy, 0, vx, vy, 90);
      const dotBase = c.dot.replace(')', ', ');
      grd.addColorStop(0, c.dot.replace(/[\d.]+\)$/, '0.10)'));
      grd.addColorStop(1, c.dot.replace(/[\d.]+\)$/, '0)'));
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(vx, vy, 90, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = c.dot;
      ctx.beginPath();
      ctx.arc(vx, vy, 2, 0, Math.PI * 2);
      ctx.fill();

      t++;
      raf = requestAnimationFrame(draw);
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    resize();
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      /* Draw once, static */
      draw();
      cancelAnimationFrame(raf);
    } else {
      draw();
    }
  }

  /* ============================================================
     Scroll-reveal for project cards
     ============================================================ */
  function initReveal() {
    const els = document.querySelectorAll('[data-reveal]');
    if (!els.length || !('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('revealed'));
      return;
    }
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          /* Staggered delay via index stored on element */
          const delay = Number(entry.target.dataset.revealDelay || 0);
          setTimeout(() => entry.target.classList.add('revealed'), delay);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    els.forEach(el => obs.observe(el));
  }

  /* ============================================================
     Assign stagger delays to grid cards
     ============================================================ */
  function staggerCards() {
    const cards = document.querySelectorAll('.project-card');
    cards.forEach((card, i) => {
      card.dataset.revealDelay = String(Math.min(i % 3, 2) * 80);
    });
  }

  /* ============================================================
     GIF hover — load gif on mouseenter, unload on mouseleave
     so the animation always restarts from frame 1
     ============================================================ */
  function initGifHover() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.project-card.has-gif').forEach(function (card) {
      var gifEl = card.querySelector('.card-gif');
      if (!gifEl || !gifEl.dataset.src) return;
      card.addEventListener('mouseenter', function () {
        gifEl.src = gifEl.dataset.src;
      });
      card.addEventListener('mouseleave', function () {
        gifEl.src = '';
      });
    });
  }

  /* ============================================================
     Init
     ============================================================ */
  document.addEventListener('DOMContentLoaded', function () {
    initCanvas();
    staggerCards();
    initReveal();
    initGifHover();
  });
})();
