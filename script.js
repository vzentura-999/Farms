// Enable progressive reveal styles immediately when JS is active
document.documentElement.classList.add('js-enabled');

// Tailwind Custom Configuration
if (typeof tailwind !== 'undefined') {
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          royal: {
            DEFAULT: '#0B2D71',
            light: '#103A8C',
            dark: '#071E4D',
          },
          bluish: '#F0F5FF',
          gold: {
            DEFAULT: '#D4AF37',
            light: '#E5B94C',
            soft: '#FBF5E1',
          },
          leaf: {
            DEFAULT: '#2E7D32',
            light: '#43A047',
            soft: '#EDF7ED',
          },
        },
        fontFamily: {
          sans: ['Inter', 'Noto Sans Malayalam', 'sans-serif'],
          display: ['Poppins', 'Noto Sans Malayalam', 'sans-serif'],
        },
        boxShadow: {
          'soft-blue': '0 10px 30px -10px rgba(11, 45, 113, 0.12)',
          'gold-glow': '0 8px 24px -6px rgba(212, 175, 55, 0.35)',
        }
      }
    }
  };
}

// Smooth Bilingual English / Malayalam Toggle with micro-fade
function toggleLanguage() {
  const body = document.body;
  const html = document.documentElement;
  body.classList.add('lang-switching');

  window.setTimeout(() => {
    const switchingToMl = body.classList.contains('lang-en');
    if (switchingToMl) {
      body.classList.remove('lang-en');
      body.classList.add('lang-ml');
      html.setAttribute('lang', 'ml');
    } else {
      body.classList.remove('lang-ml');
      body.classList.add('lang-en');
      html.setAttribute('lang', 'en');
    }

    // Keep lightbox caption synced if open
    updateLightboxCaption();

    try {
      localStorage.setItem('ekatha-lang', switchingToMl ? 'ml' : 'en');
    } catch (_) {
      // Ignore storage errors in restricted contexts
    }

    window.requestAnimationFrame(() => {
      body.classList.remove('lang-switching');
    });
  }, 120);
}

// Mobile Navigation Menu Controls
function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  const btn = document.getElementById('mobile-menu-btn');
  const isOpen = menu.style.maxHeight && menu.style.maxHeight !== '0px';
  if (isOpen) {
    menu.style.maxHeight = '0px';
    menu.style.opacity = '0';
    if (btn) btn.setAttribute('aria-expanded', 'false');
  } else {
    menu.style.maxHeight = menu.scrollHeight + 'px';
    menu.style.opacity = '1';
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }
}

function closeMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  const btn = document.getElementById('mobile-menu-btn');
  menu.style.maxHeight = '0px';
  menu.style.opacity = '0';
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

// Gallery Lightbox State
let lightboxItems = [];
let currentLightboxIndex = 0;

function updateLightboxCaption() {
  const captionEl = document.getElementById('lightbox-caption');
  if (!captionEl || !lightboxItems.length) return;
  const item = lightboxItems[currentLightboxIndex];
  const isMl = document.body.classList.contains('lang-ml');
  captionEl.textContent = isMl
    ? (item.dataset.captionMl || item.dataset.captionEn || '')
    : (item.dataset.captionEn || '');
}

function openLightbox(index) {
  const modal = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  if (!modal || !img || !lightboxItems.length) return;

  currentLightboxIndex = (index + lightboxItems.length) % lightboxItems.length;
  const target = lightboxItems[currentLightboxIndex];
  const sourceImg = target.querySelector('img');
  if (sourceImg) {
    img.src = sourceImg.currentSrc || sourceImg.src;
    img.alt = sourceImg.alt || '';
  }
  updateLightboxCaption();
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const modal = document.getElementById('lightbox');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function stepLightbox(direction) {
  openLightbox(currentLightboxIndex + direction);
}

// Animated Number Counter (easeOutCubic)
function animateCounter(el) {
  if (el.dataset.counted === 'true') return;
  el.dataset.counted = 'true';

  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || '';
  if (Number.isNaN(target)) return;

  const prefersReduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    el.textContent = target.toLocaleString('en-US') + suffix;
    return;
  }

  const duration = 1500;
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(eased * target);
    el.textContent = value.toLocaleString('en-US') + suffix;
    if (progress < 1) {
      window.requestAnimationFrame(tick);
    } else {
      el.textContent = target.toLocaleString('en-US') + suffix;
    }
  }

  window.requestAnimationFrame(tick);
}

// Initialize interactive enhancements on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  // Restore saved language preference if present
  try {
    const savedLang = localStorage.getItem('ekatha-lang');
    if (savedLang === 'ml') {
      document.body.classList.remove('lang-en');
      document.body.classList.add('lang-ml');
      document.documentElement.setAttribute('lang', 'ml');
    }
  } catch (_) {
    // Ignore storage errors
  }

  // 1. Scroll Progress Bar, Header State, Hero Parallax & Back-to-Top
  const progressBar = document.getElementById('scroll-progress');
  const header = document.querySelector('header.site-header');
  const heroBgWrap = document.querySelector('.hero-bg-wrap');
  const backToTopBtn = document.getElementById('back-to-top');
  const prefersReduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let ticking = false;
  function updateOnScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      const pct = docHeight > 0 ? Math.min((scrollY / docHeight) * 100, 100) : 0;
      progressBar.style.width = pct + '%';
    }
    if (header) {
      header.classList.toggle('header-scrolled', scrollY > 30);
    }
    if (heroBgWrap && !prefersReduced && scrollY < 900) {
      heroBgWrap.style.transform = `translate3d(0, ${(scrollY * 0.22).toFixed(1)}px, 0)`;
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', scrollY > 420);
    }
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateOnScroll);
      ticking = true;
    }
  }, { passive: true });
  updateOnScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 2. Scroll-Reveal Animations & Counters via IntersectionObserver
  const revealElements = document.querySelectorAll('.reveal');
  const counterElements = document.querySelectorAll('[data-count]');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach((el) => revealObserver.observe(el));

    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counterElements.forEach((el) => counterObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    counterElements.forEach((el) => animateCounter(el));
  }

  // 3. Active Desktop Navigation Link Spy
  const navLinks = document.querySelectorAll('header nav a.nav-link');
  const sections = document.querySelectorAll('section[id]');

  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    const spyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-38% 0px -52% 0px', threshold: 0 });

    sections.forEach((sec) => spyObserver.observe(sec));
  }

  // 4. Interactive Spotlight Glow on Welfare Cards
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  });

  // 5. Gallery Lightbox Setup
  lightboxItems = Array.from(document.querySelectorAll('.gallery-card'));
  lightboxItems.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  const lightboxModal = document.getElementById('lightbox');
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    const modal = document.getElementById('lightbox');
    if (!modal || !modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') stepLightbox(1);
    if (e.key === 'ArrowLeft') stepLightbox(-1);
  });
});
