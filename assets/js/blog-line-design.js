/**
 * Enhanced Automatic Line Design System for Blog Detail Pages
 * Optimized for performance, accessibility, and maintainability
 * @version 2.0.0
 */

class BlogLineDesign {
  constructor(options = {}) {
    this.config = {
      targetSelectors: ['#blogContent article', '#blogContent .prose', '#blogContent .blog-content'],
      lineTypes: {
        h2: ['h2-gradient-line', 'h2-elegant-divider', 'h2-modern-separator'],
        default: ['elegant-divider', 'section-divider', 'gradient-line']
      },
      animationDelay: 100,
      debounceDelay: 50,
      maxRetries: 3,
      ...options
    };
    
    this.observer = null;
    this.debounceTimer = null;
    this.isInitialized = false;
    
    this.init();
  }

  init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup());
    } else {
      this.setup();
    }
  }

  setup() {
    try {
      const content = this.getContentContainer();
      if (!content) {
        this.retrySetup();
        return;
      }

      this.setupIntersectionObserver();
      this.setupMutationObserver();
      this.addAutomaticLines();
      this.isInitialized = true;
      
    } catch (error) {
      console.error('[BlogLineDesign] Setup failed:', error);
    }
  }

  retrySetup() {
    let attempts = 0;
    const retry = () => {
      attempts++;
      if (attempts <= this.config.maxRetries && !this.isInitialized) {
        setTimeout(() => this.setup(), attempts * 500);
      }
    };
    retry();
  }

  getContentContainer() {
    return this.config.targetSelectors
      .map(selector => document.querySelector(selector))
      .find(element => element !== null);
  }

  setupIntersectionObserver() {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, { threshold: 0.1 });

    this.intersectionObserver = observer;
  }

  setupMutationObserver() {
    const content = this.getContentContainer();
    if (!content) return;

    this.observer = new MutationObserver((mutations) => {
      const hasRelevantChanges = mutations.some(mutation => 
        mutation.type === 'childList' && 
        Array.from(mutation.addedNodes).some(node => 
          node.nodeType === 1 && (node.matches('h2') || node.querySelector('h2'))
        )
      );

      if (hasRelevantChanges) {
        this.debounce(() => this.addAutomaticLines(), this.config.debounceDelay);
      }
    });

    this.observer.observe(content, {
      childList: true,
      subtree: true,
      attributes: false
    });
  }

  debounce(func, delay) {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(func, delay);
  }

  addAutomaticLines() {
    const content = this.getContentContainer();
    if (!content) return;

    this.removeExistingLines();
    this.addH2Lines(content);
    this.enhanceContent(content);
  }

  addH2Lines(content) {
    const h2Elements = content.querySelectorAll('h2');
    
    h2Elements.forEach((h2, index) => {
      if (this.shouldSkipH2(h2, index)) return;

      const lineContainer = this.createLineContainer(h2, index);
      this.insertLineWithAnimation(h2, lineContainer);
      
      if (this.intersectionObserver) {
        this.intersectionObserver.observe(lineContainer);
      }
    });
  }

  shouldSkipH2(h2, index) {
    return index === 0 && h2.closest('header, .hero, .banner');
  }

  createLineContainer(h2, index) {
    const container = document.createElement('div');
    container.className = `line-container line-${index + 1}`;
    container.setAttribute('data-line-for', `h2-${index + 1}`);
    container.setAttribute('aria-hidden', 'true');
    
    const line = document.createElement('div');
    line.className = this.getLineTypeForH2(index);
    container.appendChild(line);
    
    return container;
  }

  getLineTypeForH2(index) {
    const types = this.config.lineTypes.h2;
    return types[index % types.length];
  }

  insertLineWithAnimation(target, container) {
    requestAnimationFrame(() => {
      target.parentNode.insertBefore(container, target.nextSibling);
      setTimeout(() => container.classList.add('visible'), 50);
    });
  }

  enhanceContent(content) {
    const paragraphs = content.querySelectorAll('p + p');
    paragraphs.forEach((p, index) => {
      if (index % 3 === 0) {
        p.classList.add('enhanced-paragraph');
      }
    });
  }

  createElement(tag, className, attributes = {}) {
    const element = document.createElement(tag);
    element.className = className;
    
    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
    
    return element;
  }

  refreshLines() {
    if (!this.isInitialized) {
      console.warn('[BlogLineDesign] Not initialized yet');
      return;
    }
    this.addAutomaticLines();
  }

  removeExistingLines() {
    const existingLines = document.querySelectorAll('.line-container, .elegant-divider, .h2-line');
    existingLines.forEach(line => line.remove());
  }

  addCustomLine(selector, type = 'h2-gradient-line') {
    const target = document.querySelector(selector);
    if (!target) {
      console.warn(`[BlogLineDesign] Target not found: ${selector}`);
      return;
    }

    const line = this.createElement('div', type, { 'aria-hidden': 'true' });
    target.parentNode.insertBefore(line, target.nextSibling);
  }

  destroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
    if (this.intersectionObserver) {
      this.intersectionObserver.disconnect();
    }
    this.removeExistingLines();
    this.isInitialized = false;
  }
}

// Initialize with default configuration
const blogLineDesign = new BlogLineDesign();

// Enhanced API for global use
window.BlogLineDesign = {
  refresh: () => blogLineDesign.refreshLines(),
  addLine: (selector, type) => blogLineDesign.addCustomLine(selector, type),
  destroy: () => blogLineDesign.destroy(),
  isReady: () => blogLineDesign.isInitialized
};

// Auto-refresh on route changes (for SPA)
if ('navigation' in window) {
  window.addEventListener('navigate', () => {
    setTimeout(() => blogLineDesign.refreshLines(), 100);
  });
}