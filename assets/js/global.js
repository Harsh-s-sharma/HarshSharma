// Utility Functions
const utils = {
    // Enhanced throttle with proper timing and cleanup
    throttle: (func, limit) => {
        let timeoutId;
        let lastRun = 0;
        
        return function (...args) {
            const context = this;
            const now = Date.now();
            
            if (lastRun && now < lastRun + limit) {
                clearTimeout(timeoutId);
                timeoutId = setTimeout(() => {
                    lastRun = now;
                    func.apply(context, args);
                }, limit);
            } else {
                lastRun = now;
                func.apply(context, args);
            }
        };
    },

    // Optimized viewport check with margin support
    isInViewport: (element, margin = 0) => {
        const rect = element.getBoundingClientRect();
        const viewHeight = window.innerHeight || document.documentElement.clientHeight;
        const viewWidth = window.innerWidth || document.documentElement.clientWidth;
        
        return (
            rect.top >= -margin &&
            rect.left >= -margin &&
            rect.bottom <= viewHeight + margin &&
            rect.right <= viewWidth + margin
        );
    }
};

// Enhanced Back to Top functionality
class BackToTop {
    constructor(options = {}) {
        this.button = document.getElementById('backToTop');
        this.scrollThreshold = options.threshold || 300;
        this.isVisible = false;
        this.isScrolling = false;
        
        if (this.button) {
            this.init();
        }
    }

    init() {
        // Enhanced initial styles
        Object.assign(this.button.style, {
            display: 'none',
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: '999',
            opacity: '0',
            transition: 'opacity 0.3s ease-in-out, transform 0.3s ease-in-out',
            cursor: 'pointer',
            userSelect: 'none'
        });

        // Optimized event listeners
        const throttledToggle = utils.throttle(this.toggleVisibility.bind(this), 100);
        window.addEventListener('scroll', throttledToggle, { passive: true });
        window.addEventListener('resize', throttledToggle, { passive: true });
        this.button.addEventListener('click', this.scrollToTop.bind(this));
    }

    toggleVisibility() {
        const shouldBeVisible = window.scrollY > this.scrollThreshold;
        
        if (shouldBeVisible !== this.isVisible) {
            this.isVisible = shouldBeVisible;
            
            if (shouldBeVisible) {
                this.button.style.display = 'block';
                requestAnimationFrame(() => {
                    this.button.style.opacity = '1';
                    this.button.style.transform = 'translateY(0) scale(1)';
                });
            } else {
                this.button.style.opacity = '0';
                this.button.style.transform = 'translateY(10px) scale(0.95)';
                setTimeout(() => {
                    if (!this.isVisible) {
                        this.button.style.display = 'none';
                    }
                }, 300);
            }
        }
    }

    scrollToTop(e) {
        e.preventDefault();
        
        if (this.isScrolling) return;
        this.isScrolling = true;

        if ('scrollBehavior' in document.documentElement.style) {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            
            // Reset scrolling state after animation
            setTimeout(() => {
                this.isScrolling = false;
            }, 1000);
        } else {
            // Enhanced fallback animation
            const duration = 800;
            const start = window.scrollY;
            const startTime = performance.now();

            const animate = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Easing function for smoother animation
                const easeProgress = 1 - Math.pow(1 - progress, 3);
                
                window.scrollTo(0, start * (1 - easeProgress));

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    this.isScrolling = false;
                }
            };

            requestAnimationFrame(animate);
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Back to Top with custom options
    new BackToTop({
        threshold: 300
    });
    
    // Set current year in footer
    const yearElement = document.getElementById('currentYear');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
});