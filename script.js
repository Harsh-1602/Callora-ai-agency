/* ═══════════════════════════════════════════════════════════════════════
   CALLORA — Kinetic Brutalist Animations
   GSAP + ScrollTrigger | Emil Kowalski motion principles
   ═══════════════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger);

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Scroll Progress Bar ──
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.appendChild(progressBar);

  window.addEventListener('scroll', () => {
    const scrollTop = document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (scrollHeight > 0) {
      progressBar.style.width = (scrollTop / scrollHeight * 100) + '%';
    }
  }, { passive: true });

  // ── Navbar scroll state ──
  const nav = document.getElementById('nav');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const current = window.pageYOffset;
    nav.classList.toggle('scrolled', current > 60);
    lastScroll = current;
  }, { passive: true });

  // ── Mobile Menu ──
  const burger = document.getElementById('navBurger');
  const overlay = document.getElementById('mobileOverlay');

  burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    overlay.classList.toggle('active');
    document.body.style.overflow = overlay.classList.contains('active') ? 'hidden' : '';
  });

  document.querySelectorAll('.mobile-overlay__link, .mobile-overlay__cta').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('active');
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // ── Smooth scroll for anchor links ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  if (prefersReducedMotion) {
    // Show everything immediately
    document.querySelectorAll('[data-animate]').forEach(el => {
      el.classList.add('visible');
    });
    return; // Skip all animations
  }

  // ═══════════════════════════════════════════
  // GSAP ANIMATIONS
  // ═══════════════════════════════════════════

  // ── Hero: Title animation (word-level for reliability) ──
  const heroTitle = document.getElementById('heroTitle');
  if (heroTitle) {
    // Simple fade-in from below with clip reveal
    heroTitle.style.opacity = '0';
    heroTitle.style.transform = 'translateY(40px)';
    
    gsap.to(heroTitle, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      delay: 0.2,
    });
  }

  // ── Hero: Badge, subtitle, actions, stats ──
  gsap.to('.hero__badge', {
    opacity: 1, y: 0, duration: 0.6,
    ease: 'power3.out', delay: 0.1,
  });

  gsap.to('.hero__sub', {
    opacity: 1, y: 0, duration: 0.6,
    ease: 'power3.out', delay: 0.8,
  });

  gsap.to('.hero__actions', {
    opacity: 1, y: 0, duration: 0.6,
    ease: 'power3.out', delay: 1.0,
  });

  gsap.to('.hero__stats', {
    opacity: 1, y: 0, duration: 0.6,
    ease: 'power3.out', delay: 1.2,
  });

  // ── Counter animation for stats ──
  const animateCounter = (element, target, duration = 2) => {
    gsap.fromTo(element, { textContent: 0 }, {
      textContent: target,
      duration: duration,
      ease: 'power2.out',
      snap: { textContent: 1 },
      scrollTrigger: {
        trigger: element,
        start: 'top 80%',
        once: true,
      },
    });
  };

  document.querySelectorAll('[data-count]').forEach(el => {
    animateCounter(el, parseInt(el.dataset.count, 10));
  });

  // ── Scroll-triggered fade-up animations ──
  // Using Intersection Observer for performance (Emil's approach: CSS transitions > GSAP for simple reveals)
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.1,
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || '0', 10);

        setTimeout(() => {
          el.classList.add('visible');
        }, delay);

        revealObserver.unobserve(el);
      }
    });
  }, observerOptions);

  // Observe all non-hero [data-animate] elements
  document.querySelectorAll('[data-animate]').forEach(el => {
    // Skip hero elements (already animated via GSAP)
    if (el.closest('.hero')) return;
    revealObserver.observe(el);
  });

  // ── Case study card hover tilt (spring-like) ──
  document.querySelectorAll('.case-card__mockup').forEach(card => {
    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    let rafId;

    const lerp = (start, end, factor) => start + (end - start) * factor;

    const update = () => {
      currentX = lerp(currentX, targetX, 0.08);
      currentY = lerp(currentY, targetY, 0.08);
      card.style.transform = `perspective(600px) rotateX(${currentY}deg) rotateY(${currentX}deg)`;

      if (Math.abs(currentX - targetX) > 0.01 || Math.abs(currentY - targetY) > 0.01) {
        rafId = requestAnimationFrame(update);
      }
    };

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      targetX = x * 8;
      targetY = y * -8;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    });

    card.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    });
  });

  // ── Process timeline fill on scroll ──
  const processSection = document.querySelector('.process__timeline');
  const lineFill = document.getElementById('processLineFill');

  if (processSection && lineFill) {
    ScrollTrigger.create({
      trigger: processSection,
      start: 'top 60%',
      end: 'bottom 40%',
      scrub: true,
      onUpdate: (self) => {
        lineFill.style.height = (self.progress * 100) + '%';
      },
    });
  }

  // ── Process step markers: accent border on scroll ──
  document.querySelectorAll('.process-step__marker').forEach((marker, i) => {
    ScrollTrigger.create({
      trigger: marker,
      start: 'top 60%',
      onEnter: () => {
        marker.style.background = 'var(--accent)';
        marker.querySelector('.process-step__num').style.color = 'var(--accent-fg)';
      },
    });
  });

  // ── Service cards: stagger reveal with GSAP ──
  gsap.utils.toArray('.service-card').forEach((card, i) => {
    gsap.from(card, {
      y: 40,
      opacity: 0,
      duration: 0.5,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 85%',
        once: true,
      },
      delay: i * 0.1,
    });
  });

  // ── Bar chart animation inside case study ──
  document.querySelectorAll('.case-card__ui-chart').forEach(chart => {
    const bars = chart.querySelectorAll('.bar');
    ScrollTrigger.create({
      trigger: chart,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        bars.forEach((bar, i) => {
          bar.style.transition = `height 0.8s cubic-bezier(0.23,1,0.32,1) ${i * 0.15}s`;
        });
      },
    });
  });

  // ── Magnetic button effect (Emil Kowalski: spring-based mouse interactions) ──
  document.querySelectorAll('.btn--primary, .nav__cta').forEach(btn => {
    let bounds;

    btn.addEventListener('mouseenter', () => {
      bounds = btn.getBoundingClientRect();
    });

    btn.addEventListener('mousemove', (e) => {
      if (!bounds) return;
      const x = e.clientX - bounds.left - bounds.width / 2;
      const y = e.clientY - bounds.top - bounds.height / 2;
      // Subtle magnetic pull (decorative, so spring-like smoothing)
      gsap.to(btn, {
        x: x * 0.15,
        y: y * 0.15,
        duration: 0.3,
        ease: 'power2.out',
      });
    });

    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, {
        x: 0, y: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.5)',
      });
    });
  });

  // ── Contact form interaction ──
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      submitBtn.innerHTML = `
        <span style="display:inline-flex;align-items:center;gap:8px">
          Sending...
        </span>
      `;
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.7';

      // Simulate submission (replace with real endpoint)
      setTimeout(() => {
        submitBtn.innerHTML = `
          <span style="display:inline-flex;align-items:center;gap:8px">
            ✓ Sent!
          </span>
        `;
        submitBtn.style.background = '#10B981';
        submitBtn.style.borderColor = '#10B981';

        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
          submitBtn.style.opacity = '1';
          submitBtn.style.background = '';
          submitBtn.style.borderColor = '';
          form.reset();
        }, 2000);
      }, 1500);
    });
  }

  // ── Creative thumbs hover animation ──
  document.querySelectorAll('.creative-thumb').forEach((thumb, i) => {
    thumb.addEventListener('mouseenter', () => {
      gsap.to(thumb, {
        scale: 1.08,
        rotation: (i % 2 === 0 ? 2 : -2),
        duration: 0.3,
        ease: 'power2.out',
      });
    });
    thumb.addEventListener('mouseleave', () => {
      gsap.to(thumb, {
        scale: 1,
        rotation: 0,
        duration: 0.4,
        ease: 'elastic.out(1, 0.5)',
      });
    });
  });

  // ── Parallax on hero grid ──
  gsap.to('.hero::before', {
    yPercent: 30,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

});
