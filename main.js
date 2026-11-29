/**
 * SLYTE — AI Garment Intelligence
 * Shared UI interactions (Navigation, Tabs, Code Copy, Scroll Reveal, Demo Form)
 */

(function () {
  // Mobile nav toggle
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Highlight active nav link
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // Code language tab switcher
  document.querySelectorAll('[data-tab-group]').forEach((group) => {
    const tabs = group.querySelectorAll('[data-tab]');
    const panels = group.querySelectorAll('[data-panel]');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        panels.forEach((p) => {
          p.style.display = p.getAttribute('data-panel') === target ? 'block' : 'none';
        });
      });
    });
  });

  // Copy buttons
  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-copy-target');
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      try {
        await navigator.clipboard.writeText(targetEl.textContent.trim());
        const prev = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.textContent = prev;
        }, 1600);
      } catch (_) {
        btn.textContent = 'Select & Copy';
      }
    });
  });

  // Contact / Book a Demo form handler
  const demoForm = document.getElementById('enterprise-contact-form');
  const formStatus = document.getElementById('contact-form-status');
  if (demoForm && formStatus) {
    demoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(demoForm);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const company = String(data.get('company') || '').trim();
      const inquiryType = String(data.get('inquiry_type') || 'Book a Demo');
      const notes = String(data.get('notes') || '').trim();

      if (!name || !email) {
        formStatus.textContent = 'Please provide your name and work email.';
        formStatus.style.color = '#fca5a5';
        return;
      }

      const subject = encodeURIComponent(`[SLYTE ${inquiryType}] ${company || name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nCompany: ${company}\nWork Email: ${email}\nEnquiry Type: ${inquiryType}\n\nNotes:\n${notes}`
      );

      formStatus.innerHTML =
        `Request prepared for <strong>contact@slyte.in</strong>. ` +
        `<a href="mailto:contact@slyte.in?subject=${subject}&body=${body}" style="color:#67e8f9;text-decoration:underline;">Click here to send via your email client</a>.`;
      formStatus.style.color = '#6ee7b7';
      demoForm.reset();
    });
  }
})();
