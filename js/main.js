/**
 * @file
 * Main JavaScript file for the Tailwind theme.
 */

((Drupal) => {
  'use strict';


  /**
   * Smooth scroll to anchor links with header offset.
   */
  Drupal.behaviors.smoothScroll = {
    attach: (context, settings) => {
      const HEADER_OFFSET = 64;

      // Find all anchor links in the context
      const links = context.querySelectorAll('a[href*="#"]');

      links.forEach((link) => {
        // Skip if already processed
        if (link.dataset.smoothScrollAttached) {
          return;
        }
        link.dataset.smoothScrollAttached = 'true';

        link.addEventListener('click', (e) => {
          let href = link.getAttribute('href');
          if (!href) return;

          // Handle Drupal internal: scheme links (e.g., "internal:#about")
          if (href.startsWith('internal:')) {
            href = href.replace('internal:', '');
          }

          // Only handle same-page anchors (starts with # or is relative path)
          const hashIndex = href.indexOf('#');
          if (hashIndex === -1) return;

          // Skip if it's an external URL with hash
          if (hashIndex > 0 && (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('//'))) {
            return;
          }

          // Extract the hash part
          const hash = href.substring(hashIndex);
          if (hash === '#' || hash === '#/') return;

          // Extract target ID (remove # and any trailing slash)
          const targetId = hash.substring(1).replace(/\/$/, '');
          if (!targetId) return;

          const targetElement = document.getElementById(targetId);
          if (!targetElement) return;

          e.preventDefault();
          e.stopPropagation();

          const { top } = targetElement.getBoundingClientRect();
          const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
          const targetPosition = top + scrollTop - HEADER_OFFSET;

          // Update URL hash for browser history
          if (window.history && window.history.pushState) {
            window.history.pushState(null, '', hash);
          } else {
            window.location.hash = hash;
          }

          window.scrollTo({
            top: Math.max(0, targetPosition),
            behavior: 'smooth'
          });
        });
      });
    }
  };

  /**
   * Auto-collapse status messages after 5 seconds with smooth animation.
   */
  Drupal.behaviors.statusMessages = {
    attach: (context, settings) => {
      const messageContainers = context.querySelectorAll('.status-message-container:not([data-auto-collapse-attached])');

      if (messageContainers.length === 0) {
        return;
      }

      messageContainers.forEach((container) => {
        // Mark as attached to prevent duplicate processing
        container.setAttribute('data-auto-collapse-attached', 'true');

        const message = container.querySelector('.status-message');
        if (!message) {
          return;
        }

        // Store original height for smooth collapse
        const originalHeight = container.scrollHeight;
        container.style.maxHeight = `${originalHeight}px`;
        container.style.opacity = '1';

        // Collapse function
        const collapse = () => {
          container.style.maxHeight = '0';
          container.style.opacity = '0';
          container.style.marginBottom = '0';
          container.style.paddingTop = '0';
          container.style.paddingBottom = '0';

          // Remove from DOM after animation completes
          setTimeout(() => {
            if (container.parentNode) {
              container.style.display = 'none';
            }
          }, 500); // Match transition duration
        };

        // Auto-collapse after 5 seconds
        setTimeout(collapse, 5000);
      });
    }
  };

})(Drupal);
