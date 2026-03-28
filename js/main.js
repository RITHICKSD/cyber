/* ========================================
   CYBERX — MAIN JAVASCRIPT
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* ---- Theme Toggle ---- */
  const themeToggle = document.querySelector('.theme-toggle');
  const htmlEl = document.documentElement;
  
  // Check for saved theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    htmlEl.classList.add('light-theme');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      htmlEl.classList.toggle('light-theme');
      const theme = htmlEl.classList.contains('light-theme') ? 'light' : 'dark';
      localStorage.setItem('theme', theme);
      
      // Update Matrix Canvas if it exists
      if (typeof updateMatrixColors === 'function') {
        updateMatrixColors();
      }
    });
  }

  /* ---- Preloader ---- */
  const preloader = document.querySelector('.preloader');
  if (preloader) {
    setTimeout(() => preloader.classList.add('hidden'), 1800);
  }

  /* ---- Header Scroll ---- */
  const header = document.querySelector('.header');
  const backToTop = document.querySelector('.back-to-top');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 50);
    if (backToTop) backToTop.classList.toggle('visible', y > 600);
  });

  /* ---- Back to Top ---- */
  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---- Mobile Menu Toggle ---- */
  const mobileToggle = document.querySelector('.mobile-toggle');
  const nav = document.querySelector('.nav');
  if (mobileToggle && nav) {
    mobileToggle.addEventListener('click', () => {
      mobileToggle.classList.toggle('active');
      nav.classList.toggle('active');
      document.body.style.overflow = nav.classList.contains('active') ? 'hidden' : '';
    });
    nav.querySelectorAll('.nav-links > li > a').forEach(link => {
      link.addEventListener('click', () => {
        // Only close if it's NOT a dropdown parent
        if (window.innerWidth <= 991 && !link.nextElementSibling?.classList.contains('dropdown-menu')) {
          mobileToggle.classList.remove('active');
          nav.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
    });
    
    // Also handle closing when clicking links INSIDE the dropdown
    nav.querySelectorAll('.dropdown-menu a').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 991) {
          mobileToggle.classList.remove('active');
          nav.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
    });
  }

  /* ---- Header Dropdowns (Click Support for Tablets) ---- */
  const navItems = document.querySelectorAll('.nav-links > li');
  navItems.forEach(item => {
    const parentLink = item.querySelector('a');
    const dropdown = item.querySelector('.dropdown-menu');

    if (dropdown && parentLink) {
      parentLink.addEventListener('click', (e) => {
        // Prevent navigation for items with dropdowns
        e.preventDefault();
        
        // Toggle the clicked dropdown
        const isOpen = item.classList.contains('dropdown-open');
        
        // Close other open dropdowns first for a clean experience
        navItems.forEach(other => {
          if (other !== item) other.classList.remove('dropdown-open');
        });
        
        item.classList.toggle('dropdown-open');
      });
    }
  });

  // Close dropdowns when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-links > li')) {
      navItems.forEach(item => item.classList.remove('dropdown-open'));
    }
  });

  /* ---- RTL / LTR Toggle ---- */
  document.querySelectorAll('.dir-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const html = document.documentElement;
      html.dir = html.dir === 'rtl' ? 'ltr' : 'rtl';
    });
  });

  /* ---- Scroll Reveal (Intersection Observer) ---- */
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  if (revealElements.length) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), index * 80);
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
    revealElements.forEach(el => revealObserver.observe(el));
  }

  /* ---- Counter Animation ---- */
  const counters = document.querySelectorAll('.counter-value');
  if (counters.length) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-count'));
          const suffix = el.getAttribute('data-suffix') || '';
          let start = 0;
          const duration = 2000;
          const startTime = performance.now();
          const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const current = Math.floor(ease(progress) * target);
            el.textContent = current.toLocaleString() + suffix;
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
          counterObserver.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => counterObserver.observe(c));
  }

  /* ---- Typing Text Effect ---- */
  const typingEls = document.querySelectorAll('.typing-text');
  typingEls.forEach(el => {
    const words = JSON.parse(el.getAttribute('data-words') || '[]');
    if (!words.length) return;
    let wordIdx = 0, charIdx = 0, deleting = false;
    const type = () => {
      const current = words[wordIdx];
      el.textContent = deleting ? current.substring(0, charIdx--) : current.substring(0, charIdx++);
      if (!deleting && charIdx > current.length) {
        setTimeout(() => { deleting = true; type(); }, 1500);
        return;
      }
      if (deleting && charIdx < 0) {
        deleting = false;
        wordIdx = (wordIdx + 1) % words.length;
        setTimeout(type, 400);
        return;
      }
      setTimeout(type, deleting ? 50 : 100);
    };
    setTimeout(type, 1000);
  });

  /* ---- Parallax Scrolling ---- */
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (parallaxEls.length) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      parallaxEls.forEach(el => {
        const speed = parseFloat(el.getAttribute('data-parallax')) || 0.3;
        el.style.transform = `translateY(${y * speed}px)`;
      });
    });
  }

  /* ---- Particle Generator ---- */
  document.querySelectorAll('.particles-container').forEach(container => {
    const count = parseInt(container.getAttribute('data-count')) || 20;
    const colors = ['#00f0ff', '#7b2ff7', '#00ff88', '#ff3860'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.classList.add('particle');
      const size = Math.random() * 4 + 1;
      p.style.cssText = `
        width: ${size}px; height: ${size}px;
        left: ${Math.random() * 100}%;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        animation-duration: ${Math.random() * 15 + 10}s;
        animation-delay: ${Math.random() * 10}s;
        opacity: ${Math.random() * 0.5 + 0.2};
      `;
      container.appendChild(p);
    }
  });

  /* ---- Tilt Card Effect ---- */
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateY(0) rotateX(0)';
    });
  });

  /* ---- Smooth Anchor Scrolling ---- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const headerOffset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 80;
        const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ---- Matrix Rain Canvas ---- */
  const canvas = document.getElementById('matrixCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    const chars = 'CYBERX01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
    const fontSize = 14;
    let columns = Math.floor(canvas.width / fontSize);
    let drops = Array(columns).fill(1);
    const draw = () => {
      const isLight = document.documentElement.classList.contains('light-theme');
      ctx.fillStyle = isLight ? 'rgba(240, 242, 245, 0.05)' : 'rgba(3, 0, 20, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = isLight ? '#7b2ff7' : '#00f0ff';
      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    };

    window.updateMatrixColors = () => {
      // Colors are updated in the draw call
    };
    setInterval(draw, 50);
    window.addEventListener('resize', () => {
      columns = Math.floor(canvas.width / fontSize);
      drops = Array(columns).fill(1);
    });
  }

  /* ---- Progress Bar Animation ---- */
  const progressBars = document.querySelectorAll('.progress-fill');
  if (progressBars.length) {
    const progressObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const width = bar.getAttribute('data-width');
          if (width) bar.style.width = width;
          progressObserver.unobserve(bar);
        }
      });
    }, { threshold: 0.5 });
    progressBars.forEach(bar => progressObserver.observe(bar));
  }

  /* ---- Tabs ---- */
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      const parent = btn.closest('section');
      parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      parent.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById(tabId);
      if (target) target.classList.add('active');
    });
  });

  /* ---- Accordion (FAQ) ---- */
  document.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.parentElement;
      const isActive = item.classList.contains('active');
      item.closest('.faq-list').querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
      if (!isActive) item.classList.add('active');
    });
  });

  /* ---- Cursor Glow ---- */
  if (window.innerWidth > 1024) {
    const glow = document.createElement('div');
    glow.classList.add('cursor-glow');
    document.body.appendChild(glow);
    document.addEventListener('mousemove', e => {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    });
  }

  /* ---- Stagger Animation Helper ---- */
  function staggerAnimation(selector, className = 'visible', delay = 100) {
    const elements = document.querySelectorAll(selector);
    elements.forEach((el, i) => {
      setTimeout(() => el.classList.add(className), i * delay);
    });
  }

});
