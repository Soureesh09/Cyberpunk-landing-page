/* ============================================
   NEXUS CYBORG — JavaScript Engine (Upgraded)
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ========================
    // Scroll Progress Bar
    // ========================
    const progressBar = document.getElementById('scroll-progress');
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        if (progressBar) progressBar.style.width = pct + '%';
    }, { passive: true });

    // ========================
    // Particle Grid Canvas
    // ========================
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animFrameId;
    let mouse = { x: null, y: null, radius: 160 };

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', () => { resizeCanvas(); initParticles(); }, { passive: true });

    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    window.addEventListener('mouseout', () => { mouse.x = null; mouse.y = null; });

    const COLORS = ['0,255,255', '189,147,249', '0,128,255'];

    class Particle {
        constructor() { this.reset(true); }

        reset(randomY = false) {
            this.x = Math.random() * canvas.width;
            this.y = randomY ? Math.random() * canvas.height : canvas.height + 10;
            this.size = Math.random() * 1.8 + 0.4;
            this.speedX = (Math.random() - 0.5) * 0.35;
            this.speedY = -(Math.random() * 0.4 + 0.1);
            this.baseOpacity = Math.random() * 0.45 + 0.1;
            this.opacity = this.baseOpacity;
            this.colorIdx = Math.floor(Math.random() * COLORS.length);
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            if (mouse.x != null) {
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    const force = (mouse.radius - dist) / mouse.radius;
                    this.x -= dx * force * 0.025;
                    this.y -= dy * force * 0.025;
                    this.opacity = Math.min(0.85, this.opacity + 0.06);
                } else {
                    this.opacity += (this.baseOpacity - this.opacity) * 0.05;
                }
            }

            if (this.x < -5) this.x = canvas.width + 5;
            if (this.x > canvas.width + 5) this.x = -5;
            if (this.y < -10) this.reset(false);
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${COLORS[this.colorIdx]}, ${this.opacity})`;
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        const count = Math.min(Math.floor((canvas.width * canvas.height) / 7000), 220);
        for (let i = 0; i < count; i++) particles.push(new Particle());
    }
    initParticles();

    function connectParticles() {
        const maxDist = 130;
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = dx * dx + dy * dy;
                if (dist < maxDist * maxDist) {
                    const d = Math.sqrt(dist);
                    const opacity = (1 - d / maxDist) * 0.14;
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(0,255,255,${opacity})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        connectParticles();
        animFrameId = requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // ========================
    // Navbar Scroll Effect
    // ========================
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const cur = window.pageYOffset;
        navbar.classList.toggle('scrolled', cur > 80);
        lastScroll = cur;
    }, { passive: true });

    // Active nav link on scroll
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(sec => {
            if (window.pageYOffset >= sec.offsetTop - 200) current = sec.id;
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.dataset.section === current);
        });
    }, { passive: true });

    // ========================
    // Mobile Navigation
    // ========================
    const navToggle = document.getElementById('nav-toggle');
    const navLinksContainer = document.getElementById('nav-links');

    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('open');
        navLinksContainer.classList.toggle('open');
    });

    navLinksContainer.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('open');
            navLinksContainer.classList.remove('open');
        });
    });

    // ========================
    // Typing Effect
    // ========================
    const typedTextEl = document.getElementById('typed-text');
    const phrases = [
        'Welcome to the next chapter of human evolution.',
        'Your body. Your rules. Our tech.',
        'Thousands have already jacked in.',
        'The future isn\'t something you wait for — it\'s something you build.',
        'Ready to push past your limits?',
    ];
    let phraseIndex = 0, charIndex = 0, isDeleting = false, typeSpeed = 50;

    function typeEffect() {
        const cur = phrases[phraseIndex];
        if (isDeleting) {
            typedTextEl.textContent = cur.substring(0, --charIndex);
            typeSpeed = 22;
        } else {
            typedTextEl.textContent = cur.substring(0, ++charIndex);
            typeSpeed = 48;
        }
        if (!isDeleting && charIndex === cur.length) { typeSpeed = 2200; isDeleting = true; }
        else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            typeSpeed = 500;
        }
        setTimeout(typeEffect, typeSpeed);
    }
    typeEffect();

    // ========================
    // Scroll Animations (Intersection Observer)
    // ========================
    const pendingTimeouts = new WeakMap();

    const animObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = parseInt(entry.target.dataset.animDelay) || 0;
                const id = setTimeout(() => {
                    entry.target.classList.add('anim-visible');
                    pendingTimeouts.delete(entry.target);
                }, delay);
                pendingTimeouts.set(entry.target, id);
            } else {
                if (pendingTimeouts.has(entry.target)) {
                    clearTimeout(pendingTimeouts.get(entry.target));
                    pendingTimeouts.delete(entry.target);
                }
                entry.target.classList.remove('anim-visible');
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('[data-anim]').forEach(el => {
        const parent = el.parentElement;
        if (parent) {
            const siblings = Array.from(parent.querySelectorAll(':scope > [data-anim]'));
            const idx = siblings.indexOf(el);
            if (idx > 0) el.dataset.animDelay = idx * 150;
        }
        animObserver.observe(el);
    });

    // ========================
    // Stat Ring Animation
    // ========================
    const statObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) { animateStatRings(); statObserver.unobserve(entry.target); }
        });
    }, { threshold: 0.3 });

    const statsSection = document.getElementById('stats');
    if (statsSection) statObserver.observe(statsSection);

    function animateStatRings() {
        document.querySelectorAll('.stat-ring-progress').forEach(ring => {
            const progress = ring.getAttribute('data-progress');
            const circumference = 339.29;
            const offset = circumference - (progress / 100) * circumference;
            setTimeout(() => {
                ring.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(0.16, 1, 0.3, 1)';
                ring.style.strokeDashoffset = offset;
            }, 200);
        });
    }

    // ========================
    // Counter Animation
    // ========================
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounters(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.counter, .hero-stat-value').forEach(el => counterObserver.observe(el));

    function animateCounters(el) {
        const target = parseFloat(el.getAttribute('data-target'));
        const isDecimal = target % 1 !== 0;
        const duration = 1800;
        const start = performance.now();
        (function tick(now) {
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = isDecimal
                ? (eased * target).toFixed(1)
                : Math.floor(eased * target).toLocaleString();
            if (t < 1) requestAnimationFrame(tick);
        })(start);
    }

    // ========================
    // Card Tilt Effect (upgraded)
    // ========================
    document.querySelectorAll('[data-tilt]').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const cx = rect.width / 2, cy = rect.height / 2;
            const rotX = ((y - cy) / cy) * -6;
            const rotY = ((x - cx) / cx) * 6;
            card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.025, 1.025, 1.025)`;
            const glow = card.querySelector('.card-glow');
            if (glow) {
                glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(0,255,255,0.18), transparent 65%)`;
                glow.style.opacity = '1';
            }
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)';
            const glow = card.querySelector('.card-glow');
            if (glow) glow.style.opacity = '0';
        });

        card.style.transition = 'transform 0.15s ease, box-shadow 0.4s ease';
        card.addEventListener('mouseenter', () => {
            card.style.transition = 'transform 0.08s ease, box-shadow 0.4s ease';
        });
        card.addEventListener('mouseleave', () => {
            card.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1), box-shadow 0.4s ease';
        });
    });

    // ========================
    // Registration Form
    // ========================
    const registerForm = document.getElementById('register-form');
    const formMessage = document.getElementById('form-message');

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const firstName = document.getElementById('reg-first-name').value.trim();
            const lastName  = document.getElementById('reg-last-name').value.trim();
            const email     = document.getElementById('reg-email').value.trim();

            if (!firstName || !lastName || !email) {
                formMessage.textContent = '> ERROR: Please fill in all required fields.';
                formMessage.className = 'form-message error';
                return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                formMessage.textContent = '> ERROR: Please enter a valid email address.';
                formMessage.className = 'form-message error';
                return;
            }
            formMessage.textContent = `> WELCOME, ${firstName.toUpperCase()}. YOU'RE IN. CHECK YOUR EMAIL FOR NEXT STEPS.`;
            formMessage.className = 'form-message success';
            registerForm.reset();
            setTimeout(() => { formMessage.textContent = ''; formMessage.className = 'form-message'; }, 6000);
        });
    }

    // ========================
    // Uptime Counter
    // ========================
    const uptimeEl = document.getElementById('uptime');
    const startTime = Date.now();
    setInterval(() => {
        const e = Date.now() - startTime;
        const h = String(Math.floor(e / 3600000)).padStart(2,'0');
        const m = String(Math.floor((e % 3600000) / 60000)).padStart(2,'0');
        const s = String(Math.floor((e % 60000) / 1000)).padStart(2,'0');
        if (uptimeEl) uptimeEl.textContent = `${h}:${m}:${s}`;
    }, 1000);

    // ========================
    // Smooth Scroll
    // ========================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                window.scrollTo({
                    top: target.getBoundingClientRect().top + window.pageYOffset - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ========================
    // Cinematic Random Glitch (hero text)
    // ========================
    function triggerGlitch() {
        const els = document.querySelectorAll('.hero .glitch');
        const el = els[Math.floor(Math.random() * els.length)];
        if (el) {
            el.style.animation = 'none';
            void el.offsetHeight;
            el.style.animation = '';
        }
        setTimeout(triggerGlitch, Math.random() * 7000 + 4000);
    }
    setTimeout(triggerGlitch, 3500);

    // ========================
    // Hide Scroll Indicator
    // ========================
    const scrollIndicator = document.getElementById('scroll-indicator');
    window.addEventListener('scroll', () => {
        if (scrollIndicator) {
            scrollIndicator.style.opacity = window.pageYOffset > 200 ? '0' : '1';
            scrollIndicator.style.pointerEvents = window.pageYOffset > 200 ? 'none' : 'auto';
        }
    }, { passive: true });

    // ========================
    // Parallax — Throttled with rAF
    // ========================
    const parallaxHeaders = document.querySelectorAll('.section-header');
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const wh = window.innerHeight;
                parallaxHeaders.forEach(header => {
                    const rect = header.getBoundingClientRect();
                    if (rect.top < wh && rect.bottom > 0) {
                        const shift = ((wh - rect.top) / (wh + rect.height) - 0.5) * -18;
                        header.style.transform = `translateY(${shift}px)`;
                    }
                });
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    // ========================
    // Magnetic Button Effect
    // ========================
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const dx = (e.clientX - rect.left - rect.width  / 2) * 0.2;
            const dy = (e.clientY - rect.top  - rect.height / 2) * 0.2;
            btn.style.transform = `translateY(-3px) translate(${dx}px, ${dy}px) scale(1.01)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });

    // ========================
    // HUD Corner Decoration on Feature Cards
    // Add corner brackets dynamically
    // ========================
    document.querySelectorAll('.feature-card').forEach(card => {
        ['tl','br'].forEach(corner => {
            const el = document.createElement('div');
            el.className = `hud-corner hud-corner-${corner}`;
            card.appendChild(el);
        });
    });

});
