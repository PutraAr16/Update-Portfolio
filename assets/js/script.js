/* ==========================================================================
   DWI PUTRA ARDIANSYAH — PORTFOLIO INTERACTIONS
   Zero idle rAF loops · IntersectionObserver scroll spy · WCAG keyboard nav
   ========================================================================== */

(() => {
  'use strict';

  const root = document.documentElement;
  const header = document.getElementById('siteHeader');
  const backToTop = document.getElementById('backToTop');

  /* ==========================
     1. THEME TOGGLE (Carbon Dark / Paper Light)
     ========================== */
  const themeToggle = document.getElementById('themeToggle');
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
      if (metaTheme) metaTheme.setAttribute('content', '#f5f3ee');
    } else {
      root.removeAttribute('data-theme');
      if (metaTheme) metaTheme.setAttribute('content', '#0b0d10');
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next =
        root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try {
        localStorage.setItem('portfolio-theme', next);
      } catch {}
    });
  }

  /* ==========================
     2. ACCESSIBLE MOBILE DRAWER
     ========================== */
  const navToggle = document.getElementById('navToggle');
  const navDrawer = document.getElementById('navDrawer');
  const navBackdrop = document.getElementById('navBackdrop');

  function setDrawerOpen(open) {
    if (!navToggle || !navDrawer || !navBackdrop) return;
    navDrawer.classList.toggle('open', open);
    navBackdrop.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute(
      'aria-label',
      open ? 'Close navigation menu' : 'Open navigation menu'
    );
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (navToggle && navDrawer && navBackdrop) {
    navToggle.addEventListener('click', () => {
      const isOpen = navDrawer.classList.contains('open');
      setDrawerOpen(!isOpen);
    });

    navBackdrop.addEventListener('click', () => setDrawerOpen(false));

    navDrawer.addEventListener('click', (e) => {
      if (e.target.closest('a')) setDrawerOpen(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navDrawer.classList.contains('open')) {
        setDrawerOpen(false);
        navToggle.focus();
      }
    });
  }

  /* ==========================
     3. HEADER ELEVATION, BACK TO TOP & DETERMINISTIC SCROLL SPY
     ========================== */
  const navLinks = Array.from(document.querySelectorAll('.nav-list .nav-link'));
  const heroSection = document.getElementById('hero');
  const observedSections = [
    heroSection,
    ...navLinks.map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? document.getElementById(id) : null;
    }),
  ].filter(Boolean);

  let scrollTicking = false;

  function updateScrollState() {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 24);
    if (backToTop) backToTop.classList.toggle('show', y > 480);

    if (observedSections.length) {
      const atBottom =
        y + window.innerHeight >= document.documentElement.scrollHeight - 4;
      const offsetLine = (header ? header.offsetHeight : 72) + 40;
      let activeId = 'hero';

      if (atBottom) {
        activeId = observedSections[observedSections.length - 1].id;
      } else {
        for (const sec of observedSections) {
          if (sec.getBoundingClientRect().top <= offsetLine) {
            activeId = sec.id;
          }
        }
      }

      const activeHref = activeId === 'hero' ? '' : `#${activeId}`;
      navLinks.forEach((link) => {
        link.classList.toggle(
          'active',
          Boolean(activeHref) && link.getAttribute('href') === activeHref
        );
      });
    }

    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollState);
      }
    },
    { passive: true }
  );
  window.addEventListener('hashchange', updateScrollState);
  window.addEventListener('scrollend', updateScrollState, { passive: true });
  updateScrollState();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* ==========================
     5. ONE-SHOT PROGRESSIVE REVEAL (Replaces AOS Library)
     ========================== */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  function revealInViewport() {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.15 && rect.bottom > -100) {
        el.classList.add('is-visible');
      }
    });
  }

  if (prefersReduced || !('IntersectionObserver' in window) || location.hash) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.01 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
    revealInViewport();
    window.addEventListener('hashchange', () => {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    });
  }

  /* ==========================
     6. HERO CONSOLE TABS (WAI-ARIA Keyboard Navigable)
     ========================== */
  const tabList = document.querySelector('.console-tabs');
  if (tabList) {
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));

    function activateTab(nextTab) {
      tabs.forEach((tab) => {
        const selected = tab === nextTab;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        const panelId = tab.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (panel) panel.hidden = !selected;
      });
    }

    tabs.forEach((tab, idx) => {
      tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const next = tabs[(idx + dir + tabs.length) % tabs.length];
          activateTab(next);
          next.focus();
        }
      });
    });
  }

  /* ==========================
     7. ONE-CLICK COPY TO CLIPBOARD
     ========================== */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      const labelEl = btn.querySelector('span') || btn;
      const original = labelEl.textContent;

      try {
        await navigator.clipboard.writeText(value);
        labelEl.textContent = 'Copied';
        btn.classList.add('copied');
      } catch {
        labelEl.textContent = value;
      }

      setTimeout(() => {
        labelEl.textContent = original;
        btn.classList.remove('copied');
      }, 2000);
    });
  });

  /* ==========================
     8. CAPABILITIES DOMAIN FILTER
     ========================== */
  const skillsFilter = document.getElementById('skillsFilter');
  const skillsGrid = document.getElementById('skillsGrid');
  const skillsCount = document.getElementById('skillsCount');

  if (skillsFilter && skillsGrid) {
    const domainCards = Array.from(
      skillsGrid.querySelectorAll('.stack-domain')
    );

    skillsFilter.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      const filter = btn.getAttribute('data-filter');

      skillsFilter.querySelectorAll('.filter-btn').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });

      let visibleDomains = 0;
      let visibleItems = 0;

      domainCards.forEach((card) => {
        const match =
          filter === 'all' || card.getAttribute('data-category') === filter;
        card.hidden = !match;
        card.classList.toggle('is-single', match && filter !== 'all');
        if (match) {
          visibleDomains++;
          visibleItems += card.querySelectorAll('.skill-chip').length;
          card.classList.add('is-visible');
        }
      });

      if (skillsCount) {
        skillsCount.textContent = `${visibleDomains} ${
          visibleDomains === 1 ? 'domain' : 'domains'
        } · ${visibleItems} capabilities`;
      }
    });
  }

  /* ==========================
     9. CONTACT FORM (Google Apps Script — Preserves JSON Contract)
     ========================== */
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('contactSubmitBtn');
  const submitLabel = document.getElementById('submitBtnLabel');
  const formStatus = document.getElementById('formStatus');

  const FORM_ENDPOINT =
    'https://script.google.com/macros/s/AKfycbxwjEpvg-f5uKOR3SoodE6RwqLu8nYcVufXuzM9K4hWSTErAGj34_W-8AZNAKnQMns/exec';

  function showFormStatus(type, message) {
    if (!formStatus) return;
    formStatus.className = `form-status show ${type}`;
    formStatus.textContent = message;
  }

  if (contactForm && submitBtn) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        showFormStatus(
          'error',
          'Please fill in your name, a valid email address, subject, and message.'
        );
        return;
      }

      submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Sending…';
      if (formStatus) formStatus.className = 'form-status';

      const payload = {
        name: document.getElementById('contactName').value.trim(),
        email: document.getElementById('contactEmail').value.trim(),
        subject: document.getElementById('contactSubject').value.trim(),
        message: document.getElementById('contactMessage').value.trim(),
      };

      try {
        await fetch(FORM_ENDPOINT, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        contactForm.reset();
        showFormStatus(
          'success',
          'Message sent successfully. Thank you — I will respond shortly.'
        );
      } catch (err) {
        console.error('Contact form submission failed:', err);
        showFormStatus(
          'error',
          'Unable to send right now. Please email putraardiansyah1610@gmail.com directly.'
        );
      } finally {
        submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = 'Send Message';
      }
    });
  }
})();
