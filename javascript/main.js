/**
 * ============================================================================
 * DAMTEK INTERNATIONAL SCHOOLS - MAIN JAVASCRIPT
 * ----------------------------------------------------------------------------
 * Base template UI behaviors (no portal/backend functionality yet).
 *
 * Sections:
 * 1. Initialization
 * 2. Header Scroll State
 * 3. Mobile & Tablet Navigation Drawer
 * 4. Static Template Form Guard
 * 5. Active dynamic nav-link switcher
 * 6. Light Glassmorphic Modal Controller
 * ============================================================================
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileNav();
  initStaticFormGuards();
  initActiveNavLinks();
  initModals();
});

/**
 * 2. Header Scroll State
 * Adds a subtle shadow to the sticky glassmorphic header after scrolling.
 */
function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const updateScrollState = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  updateScrollState();
  window.addEventListener('scroll', updateScrollState, { passive: true });
}

/**
 * 3. Mobile & Tablet Navigation Drawer
 * Handles toggling, closing on link click, Escape key, and desktop resize.
 */
function initMobileNav() {
  const toggleBtn = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!toggleBtn || !drawer) return;

  let drawerAnimation = null;
  const setDrawerState = (isOpen) => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (drawerAnimation) {
      drawerAnimation.cancel();
      drawerAnimation = null;
    }

    toggleBtn.setAttribute('aria-expanded', String(isOpen));

    if (prefersReducedMotion || typeof drawer.animate !== 'function') {
      drawer.hidden = !isOpen;
      return;
    }

    if (isOpen) {
      drawer.hidden = false;
      drawerAnimation = drawer.animate(
        [
          { height: '0px', opacity: 0, transform: 'translateY(-8px)' },
          { height: `${drawer.scrollHeight}px`, opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 220, easing: 'ease-out' }
      );
      drawerAnimation.onfinish = () => {
        drawerAnimation = null;
      };
    } else if (!drawer.hidden) {
      const currentHeight = `${drawer.getBoundingClientRect().height}px`;
      drawerAnimation = drawer.animate(
        [
          { height: currentHeight, opacity: 1, transform: 'translateY(0)' },
          { height: '0px', opacity: 0, transform: 'translateY(-8px)' },
        ],
        { duration: 180, easing: 'ease-in' }
      );
      drawerAnimation.onfinish = () => {
        drawer.hidden = true;
        drawerAnimation = null;
      };
    }
  };

  toggleBtn.addEventListener('click', () => {
    const isCurrentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setDrawerState(!isCurrentlyOpen);
  });

  // Close drawer when any mobile link is selected
  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawerState(false));
  });

  // Close drawer on Escape key press
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !drawer.hidden) {
      setDrawerState(false);
      toggleBtn.focus();
    }
  });

  // Ensure drawer resets if viewport expands past tablet breakpoint
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024 && !drawer.hidden) {
      setDrawerState(false);
    }
  });
}

/**
 * 4. Static Template Form Guard
 * Prevents default page reloads on placeholder template forms until
 * interactive submission logic is added in future steps.
 */
function initStaticFormGuards() {
  const templateForms = document.querySelectorAll('.inquiry-form, .newsletter-form');

  templateForms.forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
    });
  });
}


/**
 * 5. Active dynamic nav-link switcher. Changes as user scrolls
 */
function initActiveNavLinks() {
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sectionLinks = navLinks
    .map((link) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#') || href.length < 2) return null;

      let sectionId = href.slice(1);
      try {
        sectionId = decodeURIComponent(sectionId);
      } catch (error) {
        // Keep the original fragment if it is not valid encoded text.
      }

      const section = document.getElementById(sectionId);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if (!sectionLinks.length) return;

  const navContainer = sectionLinks[0].link.closest('nav') || sectionLinks[0].link.parentElement;
  const indicatorLinks = sectionLinks.filter(({ link }) => navContainer.contains(link));
  let indicator = null;

  if (indicatorLinks.length) {
    if (window.getComputedStyle(navContainer).position === 'static') {
      navContainer.style.position = 'relative';
    }

    indicator = document.createElement('span');
    indicator.setAttribute('aria-hidden', 'true');
    Object.assign(indicator.style, {
      position: 'absolute',
      top: '1.5px',
      left: '0',
      height: '2px',
      borderRadius: '5px',
      backgroundColor: '#cb30ac',
      pointerEvents: 'none',
      transition: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'none'
        : 'transform 300ms ease, width 300ms ease',
      willChange: 'transform, width',
    });
    navContainer.appendChild(indicator);
  }

  let activeSectionLink = null;

  const setActiveLink = (active) => {
    if (!active) return;

    if (active !== activeSectionLink) {
      activeSectionLink = active;
      navLinks.forEach((link) => {
        const isActive = link.getAttribute('href') === active.link.getAttribute('href');
        link.classList.toggle('is-active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    if (indicator && navContainer.contains(active.link)) {
      const linkRect = active.link.getBoundingClientRect();
      const containerRect = navContainer.getBoundingClientRect();
      const x = linkRect.left - containerRect.left + navContainer.scrollLeft;
      const y = linkRect.bottom - containerRect.top + navContainer.scrollTop - 2;
      indicator.style.width = `${linkRect.width}px`;
      indicator.style.transform = `translate(${x}px, ${y}px)`;
    }
  };

  const updateActiveLink = () => {
    const threshold = window.innerHeight * 0.35;
    let active = sectionLinks[0];

    sectionLinks.forEach((item) => {
      if (item.section.getBoundingClientRect().top <= threshold) active = item;
    });

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      active = sectionLinks[sectionLinks.length - 1];
    }

    setActiveLink(active);
  };

  updateActiveLink();
  window.addEventListener('scroll', updateActiveLink, { passive: true });
  window.addEventListener('resize', updateActiveLink);
}

/**
 * 6. Light Glassmorphic Modal Controller
 * Manages opening, switching, backdrop/Escape closing, and scroll locking
 * for all `[data-modal-open]` triggers and `.modal-backdrop` dialogs.
 */
function initModals() {
  const modalBackdrops = document.querySelectorAll('.modal-backdrop');
  if (!modalBackdrops.length) return;

  let activeModal = null;
  let lastTrigger = null;
  const closeTimers = new WeakMap();

  const closeModal = (modal, restoreFocus = true) => {
    if (!modal || modal.hidden) return;

    modal.classList.remove('is-open');
    document.body.classList.remove('has-modal-open');

    const existingTimer = closeTimers.get(modal);
    if (existingTimer) window.clearTimeout(existingTimer);

    const finalizeHide = () => {
      modal.hidden = true;
      closeTimers.delete(modal);
    };

    // Wait briefly for CSS opacity transition unless reduced motion is preferred
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finalizeHide();
    } else {
      closeTimers.set(modal, window.setTimeout(finalizeHide, 220));
    }

    if (activeModal === modal) {
      activeModal = null;
    }

    if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  const openModal = (modalId, triggerEl = null) => {
    const targetModal = document.getElementById(modalId);
    if (!targetModal) return;

    const pendingTimer = closeTimers.get(targetModal);
    if (pendingTimer) {
      window.clearTimeout(pendingTimer);
      closeTimers.delete(targetModal);
    }

    // Close any currently visible modal before opening the next (e.g., guide -> inquiry)
    if (activeModal && activeModal !== targetModal) {
      activeModal.classList.remove('is-open');
      activeModal.hidden = true;
    } else if (triggerEl) {
      lastTrigger = triggerEl;
    }

    targetModal.hidden = false;
    document.body.classList.add('has-modal-open');
    activeModal = targetModal;

    // Trigger transition on the next animation frame
    window.requestAnimationFrame(() => {
      targetModal.classList.add('is-open');
    });

    const closeBtn = targetModal.querySelector('[data-modal-close]');
    if (closeBtn) {
      closeBtn.focus();
    }
  };

  // Bind modal open triggers (including CTA links inside other modals)
  document.addEventListener('click', (event) => {
    const openTrigger = event.target.closest('[data-modal-open]');
    if (openTrigger) {
      event.preventDefault();
      const modalId = openTrigger.getAttribute('data-modal-open');
      openModal(modalId, openTrigger);
      return;
    }

    const closeTrigger = event.target.closest('[data-modal-close]');
    if (closeTrigger) {
      const parentModal = closeTrigger.closest('.modal-backdrop');
      closeModal(parentModal);
      return;
    }

    // Close when clicking the backdrop outside .modal-dialog
    if (event.target.classList.contains('modal-backdrop')) {
      closeModal(event.target);
    }
  });

  // Close active modal on Escape key
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeModal) {
      closeModal(activeModal);
    }
  });
}

