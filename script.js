/**
 * Boss Lady African Braiding Salon
 * Main JavaScript — Vanilla JS, no dependencies
 */

(function () {
  'use strict';

  /* ─────────────────────────────────────────
     UTILITY
  ───────────────────────────────────────── */
  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.from((scope || document).querySelectorAll(selector));
  }

  function onDOMReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else {
      fn();
    }
  }

  /* ─────────────────────────────────────────
     STICKY HEADER — add .scrolled on scroll
  ───────────────────────────────────────── */
  function initStickyHeader() {
    var header = $('#siteHeader');
    if (!header) return;

    var threshold = 50;

    function onScroll() {
      if (window.scrollY > threshold) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run once on load
  }

  /* ─────────────────────────────────────────
     MOBILE NAVIGATION
  ───────────────────────────────────────── */
  function initMobileNav() {
    var hamburger = $('#hamburger');
    var nav = $('#mainNav');
    var overlay = $('#mobileOverlay');

    if (!hamburger || !nav || !overlay) return;

    function openNav() {
      nav.classList.add('open');
      overlay.classList.add('active');
      overlay.removeAttribute('aria-hidden');
      hamburger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    function closeNav() {
      nav.classList.remove('open');
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden', 'true');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    function toggleNav() {
      if (nav.classList.contains('open')) {
        closeNav();
      } else {
        openNav();
      }
    }

    hamburger.addEventListener('click', toggleNav);
    overlay.addEventListener('click', closeNav);

    // Close nav when a nav link is clicked
    $$('.nav-link', nav).forEach(function (link) {
      link.addEventListener('click', closeNav);
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeNav();
        hamburger.focus();
      }
    });

    // Close nav when viewport becomes desktop width
    var mq = window.matchMedia('(min-width: 900px)');
    function handleBreakpoint(e) {
      if (e.matches) closeNav();
    }
    if (mq.addEventListener) {
      mq.addEventListener('change', handleBreakpoint);
    } else {
      // fallback for older browsers
      mq.addListener(handleBreakpoint);
    }
  }

  /* ─────────────────────────────────────────
     INTERSECTION OBSERVER — REVEAL ANIMATIONS
  ───────────────────────────────────────── */
  function initRevealAnimations() {
    var elements = $$('.reveal');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
      // Fallback: show all immediately
      elements.forEach(function (el) {
        el.classList.add('visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            // Stagger siblings within the same parent
            var siblings = $$('.reveal', entry.target.parentElement);
            var index = siblings.indexOf(entry.target);

            var delay = index * 80; // ms per item
            setTimeout(function () {
              entry.target.classList.add('visible');
            }, delay);

            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ─────────────────────────────────────────
     COUNTER ANIMATION — STATS BAR
  ───────────────────────────────────────── */
  function initCounters() {
    var counters = $$('[data-target]');
    if (!counters.length) return;

    if (!('IntersectionObserver' in window)) {
      counters.forEach(function (el) {
        var target = parseFloat(el.getAttribute('data-target'));
        var suffix = el.getAttribute('data-suffix') || '';
        el.textContent = target + suffix;
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach(function (el) {
      observer.observe(el);
    });
  }

  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-target'));
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1800; // ms
    var steps = 60;
    var interval = duration / steps;
    var current = 0;
    var increment = target / steps;

    // For integers vs decimals
    var isDecimal = String(target).includes('.');

    var timer = setInterval(function () {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = isDecimal
        ? current.toFixed(1) + suffix
        : Math.round(current) + suffix;
    }, interval);
  }

  /* ─────────────────────────────────────────
     LAZY IMAGE LOADING — IntersectionObserver
  ───────────────────────────────────────── */
  function initLazyImages() {
    var lazyImgs = $$('img.lazy');
    if (!lazyImgs.length) return;

    if (!('IntersectionObserver' in window)) {
      // Fallback: load all immediately
      lazyImgs.forEach(loadImage);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            loadImage(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '200px 0px', // pre-load 200px before visible
        threshold: 0,
      }
    );

    lazyImgs.forEach(function (img) {
      observer.observe(img);
    });
  }

  function loadImage(img) {
    var src = img.getAttribute('data-src');
    if (!src) return;

    img.src = src;
    img.removeAttribute('data-src');

    img.addEventListener('load', function () {
      img.classList.add('loaded');
    });

    img.addEventListener('error', function () {
      // On error, still fade in to avoid blank space
      img.classList.add('loaded');
    });
  }

  /* ─────────────────────────────────────────
     SMOOTH SCROLL — nav links & internal hrefs
  ───────────────────────────────────────── */
  function initSmoothScroll() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;

      var targetId = link.getAttribute('href');
      if (targetId === '#') return;

      var target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      var headerH = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
        10
      ) || 80;

      var top =
        target.getBoundingClientRect().top +
        window.scrollY -
        headerH;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: 'smooth',
      });
    });
  }

  /* ─────────────────────────────────────────
     SCROLL-TO-TOP BUTTON
  ───────────────────────────────────────── */
  function initScrollTop() {
    var btn = $('#scrollTop');
    if (!btn) return;

    var threshold = 400;

    function updateBtn() {
      if (window.scrollY > threshold) {
        btn.hidden = false;
      } else {
        btn.hidden = true;
      }
    }

    window.addEventListener('scroll', updateBtn, { passive: true });

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    updateBtn(); // initial check
  }

  /* ─────────────────────────────────────────
     ACTIVE NAV LINK — highlight on scroll
  ───────────────────────────────────────── */
  function initActiveNav() {
    var navLinks = $$('.nav-link[href^="#"]');
    var sections = navLinks
      .map(function (link) {
        var id = link.getAttribute('href').slice(1);
        return document.getElementById(id);
      })
      .filter(Boolean);

    if (!sections.length) return;

    var headerH = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
      10
    ) || 80;

    function updateActive() {
      var scrollY = window.scrollY + headerH + 40;

      var currentSection = null;
      sections.forEach(function (section) {
        if (section.offsetTop <= scrollY) {
          currentSection = section;
        }
      });

      navLinks.forEach(function (link) {
        link.classList.remove('active');
      });

      if (currentSection) {
        var activeLink = navLinks.find(function (link) {
          return link.getAttribute('href') === '#' + currentSection.id;
        });
        if (activeLink) {
          activeLink.classList.add('active');
        }
      }
    }

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
  }

  /* ─────────────────────────────────────────
     FOOTER YEAR — set current year
  ───────────────────────────────────────── */
  function initFooterYear() {
    var el = $('#currentYear');
    if (el) {
      el.textContent = new Date().getFullYear();
    }
  }

  /* ─────────────────────────────────────────
     GALLERY KEYBOARD NAVIGATION
  ───────────────────────────────────────── */
  function initGallery() {
    var items = $$('.gallery-item[tabindex="0"]');
    items.forEach(function (item) {
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          // Toggle overlay visibility on keyboard activation
          var overlay = item.querySelector('.gallery-overlay');
          if (overlay) {
            overlay.style.opacity = overlay.style.opacity === '1' ? '' : '1';
          }
        }
      });
    });
  }

  /* ─────────────────────────────────────────
     SERVICE CARD — entrance stagger override
    (cards inside .services-grid stagger by column)
  ───────────────────────────────────────── */
  function initServiceCards() {
    var cards = $$('.service-card.reveal');
    if (!('IntersectionObserver' in window)) return;

    // Assign individual transition delays for staggered entrance
    cards.forEach(function (card, i) {
      card.style.transitionDelay = i * 60 + 'ms';
    });
  }

  /* ─────────────────────────────────────────
     TESTIMONIAL CARDS — highlight on hover via
     JS for better cross-browser support
  ───────────────────────────────────────── */
  function initTestimonials() {
    var cards = $$('.testimonial-card');
    cards.forEach(function (card) {
      card.addEventListener('mouseenter', function () {
        cards.forEach(function (c) {
          if (c !== card) c.style.opacity = '0.6';
        });
      });
      card.addEventListener('mouseleave', function () {
        cards.forEach(function (c) {
          c.style.opacity = '';
        });
      });
    });
  }

  /* ─────────────────────────────────────────
     PERFORMANCE: Defer non-critical hero badge
     star pulse animation until after paint
  ───────────────────────────────────────── */
  function initHeroBadge() {
    var badge = $('.hero-badge');
    if (!badge) return;
    // Already handled via CSS animation-delay, nothing extra needed
  }

  /* ─────────────────────────────────────────
     PHONE LINK — add tel: tracking hint
    (purely cosmetic console log for debugging)
  ───────────────────────────────────────── */
  function initPhoneLinks() {
    $$('a[href^="tel:"]').forEach(function (link) {
      link.addEventListener('click', function () {
        // Analytics hook point — replace with your actual tracking
        if (typeof gtag === 'function') {
          gtag('event', 'phone_call_click', {
            event_category: 'engagement',
            event_label: 'Boss Lady Braiding Salon',
          });
        }
      });
    });
  }

  /* ─────────────────────────────────────────
     INIT — run everything
  ───────────────────────────────────────── */
  onDOMReady(function () {
    initStickyHeader();
    initMobileNav();
    initSmoothScroll();
    initScrollTop();
    initActiveNav();
    initFooterYear();
    initLazyImages();
    initCounters();
    initRevealAnimations();
    initServiceCards();
    initGallery();
    initTestimonials();
    initHeroBadge();
    initPhoneLinks();
  });
})();
