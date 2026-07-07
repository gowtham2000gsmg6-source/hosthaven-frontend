/* =========================================================
   HOSTHAVEN THEME FX
   Custom magnetic cursor + ambient particle mesh background
   + accordion/tab helpers + skeleton loader utilities
   ========================================================= */
(function () {
  'use strict';

  const isTouch = window.matchMedia('(hover: none)').matches;

  /* ---------------- Custom magnetic cursor ---------------- */
  function initCursor() {
    if (isTouch) return;

    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let ringX = mouseX, ringY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    });

    window.addEventListener('mouseleave', () => document.body.classList.add('cursor-hidden'));
    window.addEventListener('mouseenter', () => document.body.classList.remove('cursor-hidden'));
    window.addEventListener('mousedown', () => ring.classList.add('clicking'));
    window.addEventListener('mouseup', () => ring.classList.remove('clicking'));

    function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateRing);
    }
    animateRing();

    const magneticSelector = 'a, button, .listing-card, .stat-card, input, select, textarea, .tab-btn, .accordion-header, .star, [role="button"]';

    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest(magneticSelector);
      if (target) ring.classList.add('magnetic');
    });
    document.addEventListener('mouseout', (e) => {
      const target = e.target.closest(magneticSelector);
      if (target) ring.classList.remove('magnetic');
    });
  }

  /* ---------------- Ambient particle mesh background ---------------- */
  function initParticleMesh() {
    const canvas = document.createElement('canvas');
    canvas.id = 'bg-mesh-canvas';
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');

    let w, h, particles;
    let mouse = { x: null, y: null };
    const COUNT = Math.min(70, Math.floor((window.innerWidth * window.innerHeight) / 18000));
    const colors = ['rgba(255,255,255,', 'rgba(229,231,235,', 'rgba(156,163,175,', 'rgba(255,255,255,'];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function makeParticles() {
      particles = [];
      for (let i = 0; i < COUNT; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          r: Math.random() * 1.6 + 0.6,
          color: colors[i % colors.length]
        });
      }
    }
    makeParticles();

    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

    function step() {
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        // gentle drift
        p.x += p.vx;
        p.y += p.vy;

        // mouse reaction — subtle repulsion
        if (mouse.x !== null) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            const force = (140 - dist) / 140;
            p.x += (dx / dist) * force * 1.1;
            p.y += (dy / dist) * force * 1.1;
          }
        }

        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + '0.55)';
        ctx.fill();
      }

      // connective mesh lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(255,255,255,${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(step);
    }
    step();
  }

  /* ---------------- Static mesh glow orbs (behind glass panels) ---------------- */
  function initMeshGlow() {
    if (document.querySelector('.mesh-glow-layer')) return;
    const layer = document.createElement('div');
    layer.className = 'mesh-glow-layer';
    layer.innerHTML = '<span></span><span></span><span></span><span></span>';
    document.body.prepend(layer);
  }

  /* ---------------- Scroll-driven parallax ---------------- */
  function initParallax() {
    const layers = document.querySelectorAll('[data-parallax]');
    const glowSpans = document.querySelectorAll('.mesh-glow-layer span');
    let ticking = false;

    function update() {
      const y = window.scrollY;
      layers.forEach(el => {
        const speed = parseFloat(el.dataset.parallax) || 0.2;
        el.style.transform = `translateY(${y * speed}px)`;
      });
      glowSpans.forEach((el, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        el.style.transform = `translateY(${y * 0.06 * dir}px)`;
      });
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
  }

  /* ---------------- Accordion helper ---------------- */
  // Usage: give a container class="accordion" with children class="accordion-item"
  // each containing .accordion-header and .accordion-body. Auto-wires toggle.
  function initAccordions() {
    document.addEventListener('click', (e) => {
      const header = e.target.closest('.accordion-header');
      if (!header) return;
      const item = header.closest('.accordion-item');
      if (!item) return;
      const parent = item.closest('.accordion');
      if (parent && parent.dataset.exclusive === 'true') {
        parent.querySelectorAll('.accordion-item.open').forEach(el => {
          if (el !== item) el.classList.remove('open');
        });
      }
      item.classList.toggle('open');
    });
  }

  /* ---------------- Tabs helper ---------------- */
  // Usage: container class="tabs" with children class="tab-btn" data-tab="id"
  // and sibling panels class="tab-panel" data-tab-panel="id"
  function initTabs() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      const tabs = btn.closest('.tabs');
      if (!tabs) return;
      const targetId = btn.dataset.tab;
      tabs.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      const panelGroup = tabs.dataset.panelGroup ? document.querySelector(`[data-panel-group-id="${tabs.dataset.panelGroup}"]`) : document.body;
      panelGroup.querySelectorAll(`[data-tab-panel]`).forEach(panel => {
        panel.classList.toggle('hidden', panel.dataset.tabPanel !== targetId);
      });
    });
  }

  /* ---------------- Skeleton loader utility ---------------- */
  // window.ThemeFX.skeletonCards(container, count) renders shimmering placeholder cards
  window.ThemeFX = window.ThemeFX || {};
  window.ThemeFX.skeletonCards = function (container, count = 6) {
    if (!container) return;
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `
        <div class="listing-card">
          <div class="skeleton skeleton-card"></div>
          <div class="listing-card-body">
            <div class="skeleton skeleton-text" style="width:70%"></div>
            <div class="skeleton skeleton-text short"></div>
            <div class="skeleton skeleton-text" style="width:50%;margin-top:.75rem"></div>
          </div>
        </div>`;
    }
    container.innerHTML = html;
  };
  window.ThemeFX.skeletonStats = function (container, count = 4) {
    if (!container) return;
    let html = '';
    for (let i = 0; i < count; i++) html += `<div class="skeleton skeleton-stat"></div>`;
    container.innerHTML = html;
  };
  window.ThemeFX.progressBar = function (percent = 70) {
    return `<div class="progress-bar"><div class="progress-bar-fill" style="--progress:${percent}%"></div></div>`;
  };

  /* ---------------- Init on DOM ready ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initMeshGlow();
    initCursor();
    initParticleMesh();
    initAccordions();
    initTabs();
    initParallax();
  });
})();
