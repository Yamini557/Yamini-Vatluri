/* ============================================================
   RAJESH VATLURI — Portfolio JS
   - Theme toggle (dark/light + localStorage persistence)
   - Navbar scroll shrink + active link highlight
   - Hamburger menu open/close
   - Scroll reveal animations (IntersectionObserver)
   - Staggered card animations
   ============================================================ */
// const mobile = "+91 6302069187";
// document.getElementById("mobile").textContent = mobile;

(function () {
  'use strict';

  const html        = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const navbar      = document.getElementById('navbar');
  const hamburger   = document.getElementById('hamburger');
  const navLinks    = document.getElementById('navLinks');

  /* ---- 1. Theme ---- */
  const savedTheme = localStorage.getItem('rv-theme') || 'dark';
  html.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('rv-theme', next);
  });

  /* ---- 2. Navbar scroll shrink ---- */
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  /* ---- 3. Active nav link ---- */
  const sections   = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => {
          const matches = a.getAttribute('href') === '#' + id;
          a.classList.toggle('active', matches);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach(s => sectionObserver.observe(s));

  /* ---- 4. Hamburger menu ---- */
  function closeMenu() {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-label', 'Open menu');
  }
  window.closeMenu = closeMenu; // expose for onclick=""

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });

  // Close menu on outside tap
  document.addEventListener('click', e => {
    if (!navbar.contains(e.target)) closeMenu();
  });

  /* ---- 5. Scroll reveal ---- */
  const fadeEls = document.querySelectorAll('.fade-in');

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Small natural stagger without JS delay
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  fadeEls.forEach(el => revealObserver.observe(el));

  /* ---- 6. Stagger skill cards ---- */
  document.querySelectorAll('.skill-card').forEach((card, i) => {
    card.style.transitionDelay = (i * 0.08) + 's';
  });

  /* ---- 7. Stagger creative cards ---- */
  document.querySelectorAll('.creative-card').forEach((card, i) => {
    card.style.transitionDelay = (i * 0.1) + 's';
  });

  /* ---- 8. Stagger stats ---- */
  document.querySelectorAll('.stat').forEach((s, i) => {
    s.style.transitionDelay = (i * 0.1) + 's';
  });

  /* ---- 9. Hero name entrance animation ---- */
  const heroLeft = document.querySelector('.hero-left');
  if (heroLeft) {
    heroLeft.style.opacity = '0';
    heroLeft.style.transform = 'translateY(32px)';
    heroLeft.style.transition = 'opacity .8s ease, transform .8s ease';
    requestAnimationFrame(() => {
      setTimeout(() => {
        heroLeft.style.opacity = '1';
        heroLeft.style.transform = 'translateY(0)';
      }, 100);
    });
  }

  const heroPhoto = document.querySelector('.hero-photo-wrap');
  if (heroPhoto) {
    heroPhoto.style.opacity = '0';
    heroPhoto.style.transform = 'scale(.9)';
    heroPhoto.style.transition = 'opacity .8s ease .25s, transform .8s ease .25s';
    requestAnimationFrame(() => {
      setTimeout(() => {
        heroPhoto.style.opacity = '1';
        heroPhoto.style.transform = 'scale(1)';
      }, 100);
    });
  }

  const heroRight = document.querySelector('.hero-right');
  if (heroRight) {
    heroRight.style.opacity = '0';
    heroRight.style.transform = 'translateY(32px)';
    heroRight.style.transition = 'opacity .8s ease .4s, transform .8s ease .4s';
    requestAnimationFrame(() => {
      setTimeout(() => {
        heroRight.style.opacity = '1';
        heroRight.style.transform = 'translateY(0)';
      }, 100);
    });
  }

})();

/* ============================================================
   COMMENT FORM HANDLER
   Submits to /api/comment (Cloudflare Pages Function), which
   stores in D1 and optionally emails you (toggle-controlled
   from the dashboard). Client-side validation mirrors the
   stricter server-side check so users get instant feedback.
   ============================================================ */
(function () {
  const form = document.getElementById('commentForm');
  if (!form) return;

  const statusEl = document.getElementById('commentStatus');
  const submitBtn = document.getElementById('commentSubmitBtn');

  // Requires: localpart@domainlabel.extension (e.g. name@example.com)
  const strictEmailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,24}$/;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('commentName').value.trim();
    const email = document.getElementById('commentEmail').value.trim();
    const comment = document.getElementById('commentText').value.trim();
    const website = document.getElementById('website').value; // honeypot

    if (!name || !email || !comment) {
      showStatus('Please fill in all required fields.', 'error');
      return;
    }

    if (!strictEmailRegex.test(email)) {
      showStatus('Please enter a valid email address (e.g. name@example.com).', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    showStatus('', '');

    try {
      const res = await fetch('/api/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, comment, website }),
      });
      const data = await res.json();

      if (data.success) {
        showStatus('Thanks! Your comment has been submitted.', 'success');
        form.reset();
      } else {
        showStatus(data.error || 'Something went wrong. Please try again.', 'error');
      }
    } catch (err) {
      showStatus('Network error. Please try again later.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Comment';
    }
  });

  function showStatus(msg, type) {
    statusEl.textContent = msg;
    statusEl.className = 'comment-status' + (type ? ' ' + type : '');
  }
})();

/* ============================================================
   PAGE VIEW TRACKING
   Fires once per page load. Records device type, browser, OS,
   and approximate location (via Cloudflare edge geolocation) —
   no personal identity, no IP storage, no GPS permission prompt.
   Fails silently if the request doesn't go through, so it never
   affects the visitor's experience.
   ============================================================ */
(async function () {
  let browser = "Unknown";

  if (navigator.brave && await navigator.brave.isBrave()) {
    browser = "Brave";
  } else {
    const ua = navigator.userAgent;

    if (ua.includes("Edg/")) browser = "Edge";
    else if (ua.includes("Firefox")) browser = "Firefox";
    else if (ua.includes("OPR/")) browser = "Opera";
    else if (ua.includes("Chrome")) browser = "Chrome";
    else if (ua.includes("Safari")) browser = "Safari";
  }

  fetch("/api/track", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ browser })
  }).catch(() => {});
})();
