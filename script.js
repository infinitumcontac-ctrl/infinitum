// Infinitum — Interacciones y animaciones
(function () {
  'use strict';

  function init() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Año dinámico ---------- */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---------- Hero: clase loaded al cargar ---------- */
    const hero = document.getElementById('hero');
    if (hero) {
      requestAnimationFrame(function () {
        setTimeout(function () { hero.classList.add('loaded'); }, 80);
      });
    }

    /* ---------- Header: cambio al hacer scroll ---------- */
    const header = document.getElementById('header');
    function onScrollHeader() {
      if (!header) return;
      if (window.scrollY > window.innerHeight * 0.65) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }
    window.addEventListener('scroll', onScrollHeader, { passive: true });
    onScrollHeader();

    /* ---------- Menú móvil ---------- */
    const burger = document.getElementById('burger');
    const mobileMenu = document.getElementById('mobileMenu');
    if (burger && mobileMenu) {
      burger.addEventListener('click', function () {
        const open = mobileMenu.classList.toggle('open');
        burger.classList.toggle('open', open);
        document.body.style.overflow = open ? 'hidden' : '';
      });
      mobileMenu.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          mobileMenu.classList.remove('open');
          burger.classList.remove('open');
          document.body.style.overflow = '';
        });
      });
    }

    /* ---------- Scroll reveal (IntersectionObserver) ---------- */
    const revealEls = document.querySelectorAll('.reveal, .reveal-img');
    if (!reduceMotion && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          if (el.classList.contains('reveal')) {
            el.style.transition = 'opacity .9s cubic-bezier(.16,1,.3,1), transform .9s cubic-bezier(.16,1,.3,1)';
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
          } else if (el.classList.contains('reveal-img')) {
            el.style.transition = 'clip-path 1s cubic-bezier(.16,1,.3,1)';
            el.style.clipPath = 'inset(0 0 0 0)';
            el.style.webkitClipPath = 'inset(0 0 0 0)';
          }
          io.unobserve(el);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) {
        el.style.opacity = '1';
        el.style.transform = 'none';
        el.style.clipPath = 'none';
        el.style.webkitClipPath = 'none';
      });
    }

    /* ---------- Carrusel de servicios ---------- */
    const svcCarousel = document.getElementById('svcCarousel');
    const prevSvc = document.getElementById('prevSvc');
    const nextSvc = document.getElementById('nextSvc');

    function getCardStep(carousel) {
      const card = carousel.querySelector('.card, .fcard');
      if (!card) return 300;
      const style = getComputedStyle(carousel);
      const gap = parseFloat(style.gap) || 0;
      return card.getBoundingClientRect().width + gap;
    }

    if (svcCarousel && prevSvc && nextSvc) {
      const originals = Array.from(svcCarousel.querySelectorAll('.card'));

      /* Clones al inicio y al final para repetir el carrusel sin fin */
      const beforeFrag = document.createDocumentFragment();
      originals.forEach(function (card) {
        const clone = card.cloneNode(true);
        clone.classList.remove('reveal');
        clone.setAttribute('aria-hidden', 'true');
        beforeFrag.appendChild(clone);
      });
      svcCarousel.insertBefore(beforeFrag, svcCarousel.firstChild);

      const afterFrag = document.createDocumentFragment();
      originals.forEach(function (card) {
        const clone = card.cloneNode(true);
        clone.classList.remove('reveal');
        clone.setAttribute('aria-hidden', 'true');
        afterFrag.appendChild(clone);
      });
      svcCarousel.appendChild(afterFrag);

      let setWidth = 0;

      function measureSet() {
        const card = svcCarousel.querySelector('.card');
        if (!card) return 0;
        const gap = parseFloat(getComputedStyle(svcCarousel).gap) || 0;
        return originals.length * (card.getBoundingClientRect().width + gap);
      }

      function placeAtSet() {
        if (!setWidth) return;
        svcCarousel.style.scrollSnapType = 'none';
        svcCarousel.scrollLeft = setWidth;
        void svcCarousel.offsetWidth;
        svcCarousel.style.scrollSnapType = '';
      }

      function normalizeLoop() {
        if (!setWidth) return;
        if (svcCarousel.scrollLeft >= setWidth * 2 - 1) {
          svcCarousel.style.scrollSnapType = 'none';
          svcCarousel.scrollLeft -= setWidth;
          void svcCarousel.offsetWidth;
          svcCarousel.style.scrollSnapType = '';
        } else if (svcCarousel.scrollLeft <= 1) {
          svcCarousel.style.scrollSnapType = 'none';
          svcCarousel.scrollLeft += setWidth;
          void svcCarousel.offsetWidth;
          svcCarousel.style.scrollSnapType = '';
        }
      }

      setWidth = measureSet();
      placeAtSet();

      svcCarousel.addEventListener('scroll', normalizeLoop, { passive: true });

      /* La rueda vertical debe hacer scroll en la pagina, no mover el carrusel */
      svcCarousel.addEventListener('wheel', function (e) {
        if (e.ctrlKey) return;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          const unit = e.deltaMode === 1 ? 40 : (e.deltaMode === 2 ? window.innerHeight : 1);
          window.scrollBy(0, e.deltaY * unit);
        }
      }, { passive: false });

      let resizeTimer;
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          const nextWidth = measureSet();
          if (Math.abs(nextWidth - setWidth) > 1) {
            setWidth = nextWidth;
            placeAtSet();
          }
        }, 150);
      });

      prevSvc.addEventListener('click', function () {
        svcCarousel.scrollBy({ left: -getCardStep(svcCarousel), behavior: reduceMotion ? 'auto' : 'smooth' });
      });
      nextSvc.addEventListener('click', function () {
        svcCarousel.scrollBy({ left: getCardStep(svcCarousel), behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }

    /* ---------- Slider de casos destacados ---------- */
    const featuredSlider = document.getElementById('featuredSlider');
    const featuredDots = document.getElementById('featuredDots');
    if (featuredSlider) {
      const cards = Array.from(featuredSlider.querySelectorAll('.fcard'));
      const dots = featuredDots ? Array.from(featuredDots.querySelectorAll('.dot-btn')) : [];

      let activeIndex = 0;

      function setActive(index) {
        activeIndex = index;
        cards.forEach(function (c, i) { c.classList.toggle('is-active', i === index); });
        dots.forEach(function (d, i) { d.classList.toggle('is-active', i === index); });
      }

      function goTo(index) {
        const card = cards[index];
        if (!card) return;
        setActive(index);
        featuredSlider.scrollTo({
          left: card.offsetLeft - (featuredSlider.clientWidth - card.offsetWidth) / 2,
          behavior: reduceMotion ? 'auto' : 'smooth'
        });
      }

      let scrollTimeout;
      featuredSlider.addEventListener('scroll', function () {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(function () {
          const center = featuredSlider.scrollLeft + featuredSlider.clientWidth / 2;
          let closest = 0;
          let minDist = Infinity;
          cards.forEach(function (c, i) {
            const cardCenter = c.offsetLeft + c.offsetWidth / 2;
            const dist = Math.abs(cardCenter - center);
            if (dist < minDist) { minDist = dist; closest = i; }
          });
          if (closest !== activeIndex) setActive(closest);
        }, 120);
      }, { passive: true });

      dots.forEach(function (dot, i) {
        dot.addEventListener('click', function () {
          if (cards[i]) {
            goTo(i);
            restartAutoplay();
          }
        });
      });

      /* Reproducción automática: avanza cada 5 segundos en bucle */
      let autoplayTimer = null;
      const AUTOPLAY_DELAY = 5000;
      let isPaused = false;

      function stopAutoplay() {
        if (autoplayTimer) {
          clearInterval(autoplayTimer);
          autoplayTimer = null;
        }
      }

      function startAutoplay() {
        if (reduceMotion || isPaused || autoplayTimer) return;
        autoplayTimer = setInterval(function () {
          goTo((activeIndex + 1) % cards.length);
        }, AUTOPLAY_DELAY);
      }

      function restartAutoplay() {
        stopAutoplay();
        startAutoplay();
      }

      if (!reduceMotion) {
        startAutoplay();

        featuredSlider.addEventListener('pointerenter', function () {
          isPaused = true;
          stopAutoplay();
        });
        featuredSlider.addEventListener('pointerleave', function () {
          isPaused = false;
          startAutoplay();
        });
        featuredSlider.addEventListener('focusin', function () {
          isPaused = true;
          stopAutoplay();
        });
        featuredSlider.addEventListener('focusout', function () {
          isPaused = false;
          startAutoplay();
        });
        document.addEventListener('visibilitychange', function () {
          if (document.hidden) {
            stopAutoplay();
          } else if (!isPaused) {
            startAutoplay();
          }
        });
      }

      setActive(0);
    }

    /* ---------- FAQ acordeón ---------- */
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(function (item) {
      const q = item.querySelector('.faq-q');
      if (!q) return;
      q.addEventListener('click', function () {
        const isOpen = item.classList.contains('open');
        faqItems.forEach(function (other) { other.classList.remove('open'); });
        if (!isOpen) item.classList.add('open');
      });
    });

    /* ---------- Parallax suave en Hero e Impact ---------- */
    const heroBg = document.getElementById('heroBg');
    const impactBg = document.getElementById('impactBg');
    const impactEl = document.querySelector('.impact');

    if (!reduceMotion) {
      let ticking = false;

      function onScrollParallax() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          // Hero parallax
          if (hero && heroBg) {
            const rect = hero.getBoundingClientRect();
            if (rect.bottom > 0 && rect.top < window.innerHeight) {
              const progress = Math.min(Math.max(-rect.top / rect.height, 0), 1);
              heroBg.style.transform = 'translate3d(0,' + (progress * 60) + 'px,0) scale(1.04)';
            }
          }
          // Impact parallax
          if (impactEl && impactBg) {
            const rect = impactEl.getBoundingClientRect();
            if (rect.bottom > 0 && rect.top < window.innerHeight) {
              const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
              const clamped = Math.min(Math.max(progress, 0), 1);
              impactBg.style.transform = 'translate3d(0,' + ((clamped - 0.5) * -50) + 'px,0) scale(1.06)';
            }
          }
          ticking = false;
        });
      }

      window.addEventListener('scroll', onScrollParallax, { passive: true });
      onScrollParallax();
    }

    /* ---------- Mouse parallax sutil en Hero ---------- */
    if (hero && heroBg && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
      let mx = 0, my = 0, tx = 0, ty = 0;
      let rafId;

      function animateMouse() {
        tx += (mx - tx) * 0.06;
        ty += (my - ty) * 0.06;
        if (heroBg) {
          heroBg.style.setProperty('--mx', (tx * 8).toFixed(2) + 'px');
          heroBg.style.setProperty('--my', (ty * 8).toFixed(2) + 'px');
        }
        rafId = requestAnimationFrame(animateMouse);
      }

      hero.addEventListener('mousemove', function (e) {
        const rect = hero.getBoundingClientRect();
        mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        my = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      });

      hero.addEventListener('mouseleave', function () {
        mx = 0; my = 0;
      });

      animateMouse();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();