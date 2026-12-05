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

  // Contact / Book a Demo form handler — sends directly to slyteshakeer@gmail.com
  const demoForm = document.getElementById('enterprise-contact-form');
  const formStatus = document.getElementById('contact-form-status');
  if (demoForm && formStatus) {
    const planParam = new URLSearchParams(window.location.search).get('plan');
    const inquirySelect = demoForm.querySelector('#contact-type');
    const notesEl = demoForm.querySelector('#contact-notes');
    if (planParam && inquirySelect) {
      if (planParam === 'custom' || planParam === 'enterprise') {
        inquirySelect.value = 'Enterprise Enquiries';
      }
      if (notesEl && !notesEl.value) {
        notesEl.value = `Interested in the ${planParam.toUpperCase()} plan.`;
      }
    }

    demoForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = demoForm.querySelector('button[type="submit"]');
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

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }
      formStatus.textContent = 'Submitting your request...';
      formStatus.style.color = '#93c5fd';

      const subject = `[SLYTE ${inquiryType}] ${company || name}`;
      const mailtoHref =
        `mailto:slyteshakeer@gmail.com?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(`Name: ${name}\nCompany: ${company}\nWork Email: ${email}\nEnquiry Type: ${inquiryType}\n\nNotes:\n${notes}`)}`;

      try {
        const res = await fetch('https://formsubmit.co/ajax/slyteshakeer@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            name,
            company: company || 'N/A',
            email,
            inquiry_type: inquiryType,
            notes: notes || 'N/A',
            _subject: subject,
            _replyto: email
          })
        });

        const result = await res.json().catch(() => ({}));
        if (!res.ok || result.success === 'false' || result.success === false) {
          const msg = String(result.message || '');
          if (msg.toLowerCase().includes('activation')) {
            formStatus.innerHTML =
              `Form activation pending: please click the <strong>Activate Form</strong> link sent to <strong>slyteshakeer@gmail.com</strong> (one-time setup), then submit again.`;
            formStatus.style.color = '#fcd34d';
            return;
          }
          throw new Error(msg || 'Direct submission unavailable');
        }

        formStatus.innerHTML =
          `Thank you! Your request has been sent directly to <strong>slyteshakeer@gmail.com</strong>.`;
        formStatus.style.color = '#6ee7b7';
        demoForm.reset();
      } catch (err) {
        formStatus.innerHTML =
          `Could not send automatically right now. Please email <a href="${mailtoHref}" style="color:#67e8f9;text-decoration:underline;">slyteshakeer@gmail.com</a> directly.`;
        formStatus.style.color = '#fca5a5';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Request';
        }
      }
    });
  }

  // Interactive Demo links navigate directly to demo/ (works on desktop & mobile via upload or guided camera).
})();
