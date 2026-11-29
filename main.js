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

  // Interactive Demo Launcher:
  // - If WebXR immersive-ar is supported -> navigate to demo/?autostart=1 to start camera scan
  // - If on Desktop PC / iOS / unsupported -> show pop-up notice on the same screen
  function ensureCompatModal() {
    let modal = document.getElementById('ar-compat-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'ar-compat-modal';
    modal.className = 'slyte-modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'ar-compat-modal-title');
    modal.innerHTML = `
      <div class="slyte-modal-card">
        <div class="slyte-modal-header">
          <div class="slyte-modal-title-wrap">
            <h3 id="ar-compat-modal-title" class="slyte-modal-title">AR Camera Scan Not Supported on Desktop PC</h3>
            <span class="slyte-modal-badge">Notice</span>
          </div>
          <button type="button" id="ar-compat-close" class="slyte-modal-close" aria-label="Close notice">&times;</button>
        </div>
        <p id="ar-compat-modal-desc" class="slyte-modal-body">
          Desktop browsers lack native AR camera spatial tracking. Native AR requires <strong>Google Chrome on Android</strong> with ARCore.<br><br>
          You can test all measurements right now using our <strong>Interactive 3D Simulator</strong> below.
        </p>
        <div class="slyte-modal-actions">
          <a id="ar-compat-launch-sim" href="demo/?simulator=1" class="btn btn-teal btn-sm">Launch 3D Simulator</a>
          <button type="button" id="ar-compat-dismiss" class="btn btn-secondary btn-sm">Dismiss</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const close = () => modal.classList.remove('open');
    modal.querySelector('#ar-compat-close').addEventListener('click', close);
    modal.querySelector('#ar-compat-dismiss').addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) close();
    });

    return modal;
  }

  async function isNativeARSupported() {
    if (!window.isSecureContext || !('xr' in navigator)) return false;
    try {
      return await navigator.xr.isSessionSupported('immersive-ar');
    } catch (_) {
      return false;
    }
  }

  document.querySelectorAll('a[href="demo/"], a[href="demo/index.html"]').forEach((link) => {
    link.addEventListener('click', async (e) => {
      e.preventDefault();
      const supported = await isNativeARSupported();
      if (supported) {
        window.location.href = 'demo/?autostart=1';
        return;
      }

      const modal = ensureCompatModal();
      const titleEl = modal.querySelector('#ar-compat-modal-title');
      const descEl = modal.querySelector('#ar-compat-modal-desc');
      const isIOS =
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const isDesktop = !/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );

      if (isIOS) {
        titleEl.textContent = 'AR Camera Scan Not Supported on iPhone';
        descEl.innerHTML =
          'iOS Safari does not support WebXR <code>immersive-ar</code> camera tracking. Native AR requires <strong>Google Chrome on Android</strong> with ARCore.<br><br>You can test all measurements right now using our <strong>Interactive 3D Simulator</strong> below.';
      } else if (isDesktop) {
        titleEl.textContent = 'AR Camera Scan Not Supported on Desktop PC';
        descEl.innerHTML =
          'Desktop browsers lack native AR camera spatial tracking. Native AR requires <strong>Google Chrome on Android</strong> with ARCore.<br><br>You can test all measurements right now using our <strong>Interactive 3D Simulator</strong> below.';
      } else {
        titleEl.textContent = 'AR Camera Scan Not Available on this Device';
        descEl.innerHTML =
          'This browser does not support native AR camera spatial tracking. Native AR requires <strong>Google Chrome on Android</strong> with ARCore.<br><br>You can test all measurements right now using our <strong>Interactive 3D Simulator</strong> below.';
      }

      modal.classList.add('open');
    });
  });
})();
