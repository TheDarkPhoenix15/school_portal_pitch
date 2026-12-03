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
  initActiveNavLinks();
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
