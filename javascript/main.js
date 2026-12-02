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
 * 5. Partial HTML Loader Helper (for multi-page HTTP usage)
 * ============================================================================
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileNav();
  initStaticFormGuards();
  initPartialIncludes();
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

  const setDrawerState = (isOpen) => {
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    drawer.hidden = !isOpen;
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
 * 5. Partial HTML Loader Helper
 * Optional helper for secondary pages that use `data-partial="partials/..."`
 * when served over HTTP/HTTPS. Skips silently on `file://` protocol.
 */
async function initPartialIncludes() {
  const targets = document.querySelectorAll('[data-partial]');
  if (!targets.length || window.location.protocol === 'file:') return;

  await Promise.all(
    Array.from(targets).map(async (container) => {
      const partialPath = container.getAttribute('data-partial');
      if (!partialPath) return;

      try {
        const response = await fetch(partialPath);
        if (!response.ok) return;
        container.innerHTML = await response.text();
      } catch (error) {
        console.warn(`Unable to load partial: ${partialPath}`, error);
      }
    })
  );
}
