/* =================================================================
   CALLORA — GSAP Animations, Sticky Steps, Dynamic Interactions
   ================================================================= */

document.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(ScrollTrigger);

    // ─── Scroll Progress Bar ───
    const prog = document.createElement('div');
    prog.className = 'scroll-progress';
    document.body.appendChild(prog);
    window.addEventListener('scroll', () => {
        const s = document.documentElement.scrollTop;
        const h = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        prog.style.width = (s / h * 100) + '%';
    });

    // ─── Cursor Glow ───
    const glow = document.getElementById('cursorGlow');
    let mx = 0, my = 0, gx = 0, gy = 0;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
    (function raf() {
        gx += (mx - gx) * 0.07;
        gy += (my - gy) * 0.07;
        glow.style.left = gx + 'px';
        glow.style.top = gy + 'px';
        requestAnimationFrame(raf);
    })();

    // ─── Navbar ───
    const nav = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.pageYOffset > 50);
    });

    // ─── Mobile Menu ───
    const toggle = document.getElementById('navToggle');
    const mMenu = document.getElementById('mobileMenu');
    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        mMenu.classList.toggle('active');
        document.body.style.overflow = mMenu.classList.contains('active') ? 'hidden' : '';
    });
    document.querySelectorAll('.mobile-link').forEach(l => {
        l.addEventListener('click', () => {
            toggle.classList.remove('active');
            mMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // ─── Smooth Scroll ───
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', function (e) {
            e.preventDefault();
            const t = document.querySelector(this.getAttribute('href'));
            if (t) {
                window.scrollTo({ top: t.offsetTop - 80, behavior: 'smooth' });
            }
        });
    });

    // ─── GSAP: Hero entrance ───
    const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTL
        .from('.hero-badge', { y: 30, opacity: 0, duration: 0.8, delay: 0.3 })
        .from('.hero-title .line', { y: 50, opacity: 0, duration: 0.9, stagger: 0.12 }, '-=0.5')
        .from('.hero-subtitle', { y: 30, opacity: 0, duration: 0.7 }, '-=0.5')
        .from('.hero-ctas', { y: 30, opacity: 0, duration: 0.7 }, '-=0.4')
        .from('.hero-stat', { y: 40, opacity: 0, duration: 0.8, stagger: 0.15 }, '-=0.4')
        .from('.scroll-cue', { opacity: 0, duration: 1 }, '-=0.3');

    // ─── GSAP: Section reveals ───
    const revealSections = [
        '.logos-section',
        '.mission',
        '.section-header',
        '.problem-card',
        '.bento-card',
        '.who-card',
        '.proof-card',
        '.cta-inner',
    ];

    revealSections.forEach(sel => {
        gsap.utils.toArray(sel).forEach((el, i) => {
            gsap.from(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none none',
                },
                y: 50,
                opacity: 0,
                duration: 0.9,
                delay: i * 0.08,
                ease: 'power3.out',
            });
        });
    });

    // ─── GSAP: Mission text words ───
    const missionText = document.querySelector('.mission-text');
    if (missionText) {
        gsap.from('.mission-text', {
            scrollTrigger: { trigger: '.mission', start: 'top 75%' },
            y: 40, opacity: 0, duration: 1, ease: 'power3.out'
        });
        gsap.from('.mission-orb', {
            scrollTrigger: { trigger: '.mission', start: 'top 75%' },
            scale: 0.5, opacity: 0, duration: 1.2, delay: 0.3, ease: 'elastic.out(1, 0.5)'
        });
    }

    // ─── GSAP: Orb rotation parallax ───
    gsap.to('.orb-gradient', {
        rotation: 360,
        duration: 20,
        repeat: -1,
        ease: 'none',
    });

    // ─── Counter Animation ───
    function animateCounters() {
        document.querySelectorAll('.stat-num[data-count]').forEach(el => {
            const target = parseInt(el.dataset.count);
            const dur = 2200;
            const start = performance.now();
            (function tick(now) {
                const p = Math.min((now - start) / dur, 1);
                const eased = 1 - Math.pow(1 - p, 3);
                el.textContent = Math.floor(eased * target).toLocaleString();
                if (p < 1) requestAnimationFrame(tick);
            })(start);
        });
    }

    // Trigger counters when hero stats in view
    ScrollTrigger.create({
        trigger: '.hero-stats',
        start: 'top 80%',
        onEnter: animateCounters,
        once: true,
    });

    // ─── GSAP: Sticky Step Cards (overlay on scroll) ───
    const isDesktop = window.innerWidth > 768;
    
    if (isDesktop) {
        const cards = gsap.utils.toArray('.step-card');
        const tabs = gsap.utils.toArray('.step-tab');
        
        // Each card gets slightly more offset so they stack
        cards.forEach((card, i) => {
            // Scale down previous cards as next ones come in
            ScrollTrigger.create({
                trigger: card,
                start: 'top 100px',
                end: 'bottom 100px',
                onEnter: () => {
                    // Activate tab
                    tabs.forEach(t => t.classList.remove('active'));
                    if (tabs[i]) tabs[i].classList.add('active');
                    
                    // Scale down previous cards
                    cards.forEach((c, j) => {
                        if (j < i) {
                            gsap.to(c, {
                                scale: 0.95 - (i - j - 1) * 0.02,
                                opacity: 0.5 - (i - j - 1) * 0.15,
                                duration: 0.4,
                                ease: 'power2.out'
                            });
                        }
                    });
                },
                onLeaveBack: () => {
                    // Restore previous card
                    if (i > 0) {
                        tabs.forEach(t => t.classList.remove('active'));
                        if (tabs[i - 1]) tabs[i - 1].classList.add('active');
                        
                        gsap.to(cards[i - 1], {
                            scale: 1,
                            opacity: 1,
                            duration: 0.4,
                            ease: 'power2.out'
                        });
                    }
                }
            });
        });

        // Card entrance animations
        cards.forEach((card, i) => {
            gsap.from(card, {
                scrollTrigger: {
                    trigger: card,
                    start: 'top 90%',
                    toggleActions: 'play none none none',
                },
                y: 60,
                opacity: 0,
                duration: 0.8,
                ease: 'power3.out',
            });
        });
    }

    // Tab clicks scroll to corresponding card
    document.querySelectorAll('.step-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const idx = tab.dataset.step;
            const card = document.querySelector(`.step-card[data-idx="${idx}"]`);
            if (card) {
                window.scrollTo({ top: card.offsetTop - 90, behavior: 'smooth' });
            }
        });
    });

    // ─── Card Tilt Effect ───
    document.querySelectorAll('.glass-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            const tiltX = (y - 0.5) * 4;
            const tiltY = (0.5 - x) * 4;
            card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // ─── Magnetic Buttons ───
    document.querySelectorAll('.btn-glow, .nav-cta').forEach(btn => {
        btn.addEventListener('mousemove', e => {
            const r = btn.getBoundingClientRect();
            const x = e.clientX - r.left - r.width / 2;
            const y = e.clientY - r.top - r.height / 2;
            btn.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
        });
        btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });

    // ─── Parallax Hero Orbs ───
    window.addEventListener('scroll', () => {
        const s = window.pageYOffset;
        if (s < window.innerHeight * 1.5) {
            document.querySelectorAll('.hero-orb').forEach((orb, i) => {
                const speed = [0.3, 0.2, 0.15][i] || 0.2;
                orb.style.transform = `translateY(${s * speed}px)`;
            });
        }
    });

    // ─── Active nav link on scroll ───
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        const y = window.pageYOffset + 150;
        sections.forEach(sec => {
            const top = sec.offsetTop;
            const h = sec.offsetHeight;
            const id = sec.getAttribute('id');
            document.querySelectorAll('.nav-link').forEach(link => {
                if (link.getAttribute('href') === '#' + id) {
                    link.classList.toggle('active', y >= top && y < top + h);
                }
            });
        });
    });

    // ─── Stat auto-increment (live feel) ───
    setInterval(() => {
        const el = document.querySelector('.stat-num[data-count="2847"]');
        if (el && el.textContent !== '0') {
            const c = parseInt(el.textContent.replace(/,/g, ''));
            el.textContent = (c + Math.floor(Math.random() * 3 + 1)).toLocaleString();
        }
    }, 4000);
});
